"""
01_build_repo_db.py
Builds the core SQLite database (bangladesh_education_research.db) from
_repo_edu/education/ (40,003 institution JSONs + 64 district teacher JSONs).
"""
import glob
import json
import os
import sqlite3
import hashlib
import time

DB_PATH = "bangladesh_education_research.db"
BASE_DIR = "_repo_edu/education"

def make_uid(eiin, rel_path):
    if eiin and str(eiin).strip() and str(eiin).strip().lower() not in ("none", "null", "n/a", "0", ""):
        return f"EIIN-{str(eiin).strip()}"
    h = hashlib.md5(rel_path.encode("utf-8")).hexdigest()[:12]
    return f"NOEIIN-{h}"

def main():
    t0 = time.time()
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("PRAGMA journal_mode=WAL;")
    cur.execute("PRAGMA synchronous=NORMAL;")
    cur.execute("PRAGMA temp_store=MEMORY;")

    cur.execute("""
    CREATE TABLE institutions (
        institution_uid TEXT PRIMARY KEY,
        eiin TEXT,
        name TEXT,
        name_bn TEXT,
        institute_type TEXT,
        education_level TEXT,
        division TEXT,
        district TEXT,
        upazila TEXT,
        address TEXT,
        post_office TEXT,
        mobiles TEXT,
        email TEXT,
        management TEXT,
        is_mpo TEXT,
        institute_for_whom TEXT,
        geographical_position TEXT,
        area_status TEXT,
        board TEXT,
        established_year TEXT,
        sohopathi_url TEXT,
        survey_year INTEGER,
        sources TEXT,
        source_file TEXT
    );
    """)

    cur.execute("""
    CREATE TABLE teachers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        institution_uid TEXT,
        eiin TEXT,
        teacher_name TEXT,
        designation TEXT,
        institution_name TEXT,
        institution_type TEXT,
        division TEXT,
        district TEXT,
        upazila TEXT,
        first_joining_date TEXT,
        date_of_birth TEXT,
        year TEXT,
        source TEXT,
        UNIQUE(eiin, teacher_name, designation, first_joining_date, date_of_birth, year)
    );
    """)

    cur.execute("""
    CREATE TABLE exam_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        institution_uid TEXT,
        eiin TEXT,
        exam_type TEXT,
        year INTEGER,
        board TEXT,
        appeared INTEGER,
        passed INTEGER,
        failed INTEGER,
        gpa5_count INTEGER,
        pass_rate REAL,
        gpa5_rate REAL,
        national_rank INTEGER,
        board_rank INTEGER,
        district_rank INTEGER,
        source_url TEXT,
        UNIQUE(eiin, exam_type, year, board)
    );
    """)

    inst_files = glob.glob(os.path.join(BASE_DIR, "*", "*", "*", "*", "*.json"))
    print(f"Found {len(inst_files)} institution JSON files.")

    inst_batch = []
    teacher_batch = []
    seen_uids = set()
    eiin_to_uid = {}

    for idx, fpath in enumerate(inst_files, 1):
        rel = os.path.relpath(fpath, BASE_DIR).replace("\\", "/")
        try:
            with open(fpath, "r", encoding="utf-8") as fp:
                data = json.load(fp)
        except Exception as e:
            print(f"Error reading {fpath}: {e}")
            continue

        inst = data.get("institution") or {}
        eiin = str(data.get("eiin") or inst.get("eiin") or "").strip()
        if eiin.lower() in ("none", "null", "n/a", "0"):
            eiin = ""

        uid = make_uid(eiin, rel)
        # Handle rare duplicate EIIN across multiple files
        if uid in seen_uids:
            # Keep first, or if this one has more info, still don't crash
            pass
        else:
            seen_uids.add(uid)
            if eiin:
                eiin_to_uid[eiin] = uid

            mobiles = inst.get("mobiles") or []
            if isinstance(mobiles, list):
                mobiles_str = ", ".join(str(m) for m in mobiles if m)
            else:
                mobiles_str = str(mobiles)

            sources_val = inst.get("sources")
            sources_str = json.dumps(sources_val, ensure_ascii=False) if sources_val else None

            inst_batch.append((
                uid,
                eiin or None,
                inst.get("name"),
                inst.get("name_bn"),
                inst.get("institute_type"),
                inst.get("education_level"),
                inst.get("division"),
                inst.get("district"),
                inst.get("thana") or inst.get("upazila"),
                inst.get("address"),
                inst.get("post_office"),
                mobiles_str or None,
                inst.get("email"),
                inst.get("management"),
                inst.get("is_mpo"),
                inst.get("institute_for_whom"),
                inst.get("geographical_position"),
                inst.get("area_status"),
                None,  # board (enriched later)
                None,  # established_year (enriched later)
                None,  # sohopathi_url (enriched later)
                inst.get("survey_year"),
                sources_str,
                rel,
            ))

        for t in data.get("teachers") or []:
            t_eiin = str(t.get("eiin") or eiin or "").strip()
            teacher_batch.append((
                uid,
                t_eiin or None,
                (t.get("teacher_name") or "").strip(),
                (t.get("designation") or "").strip(),
                (t.get("institution_name") or inst.get("name") or "").strip(),
                (t.get("institution_type") or inst.get("institute_type") or "").strip(),
                (t.get("division") or inst.get("division") or "").strip(),
                (t.get("district") or inst.get("district") or "").strip(),
                (t.get("upazila") or inst.get("thana") or "").strip(),
                (t.get("first_joining_date") or "").strip(),
                (t.get("date_of_birth") or "").strip(),
                str(t.get("year") or "").strip(),
                "institution_json",
            ))

        if len(inst_batch) >= 2000:
            cur.executemany("""
                INSERT OR IGNORE INTO institutions VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, inst_batch)
            inst_batch.clear()
        if len(teacher_batch) >= 10000:
            cur.executemany("""
                INSERT OR IGNORE INTO teachers
                (institution_uid, eiin, teacher_name, designation, institution_name, institution_type,
                 division, district, upazila, first_joining_date, date_of_birth, year, source)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, teacher_batch)
            teacher_batch.clear()

        if idx % 10000 == 0:
            conn.commit()
            print(f"Processed {idx}/{len(inst_files)} institution files...")

    if inst_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO institutions VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, inst_batch)
    if teacher_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO teachers
            (institution_uid, eiin, teacher_name, designation, institution_name, institution_type,
             division, district, upazila, first_joining_date, date_of_birth, year, source)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, teacher_batch)
    teacher_batch.clear()
    conn.commit()

    # Now load teachers/*.json to ensure nothing is missed
    teacher_files = [
        f for f in glob.glob(os.path.join(BASE_DIR, "teachers", "*.json"))
        if not f.endswith("teachers_summary.json")
    ]
    print(f"Loading {len(teacher_files)} district teacher files...")
    for tf in teacher_files:
        with open(tf, "r", encoding="utf-8") as fp:
            arr = json.load(fp)
        for t in arr:
            t_eiin = str(t.get("eiin") or "").strip()
            uid = eiin_to_uid.get(t_eiin) or (f"EIIN-{t_eiin}" if t_eiin else None)
            teacher_batch.append((
                uid,
                t_eiin or None,
                (t.get("teacher_name") or "").strip(),
                (t.get("designation") or "").strip(),
                (t.get("institution_name") or "").strip(),
                (t.get("institution_type") or "").strip(),
                (t.get("division") or "").strip(),
                (t.get("district") or "").strip(),
                (t.get("upazila") or "").strip(),
                (t.get("first_joining_date") or "").strip(),
                (t.get("date_of_birth") or "").strip(),
                str(t.get("year") or "").strip(),
                "teachers_folder",
            ))
        if len(teacher_batch) >= 10000:
            cur.executemany("""
                INSERT OR IGNORE INTO teachers
                (institution_uid, eiin, teacher_name, designation, institution_name, institution_type,
                 division, district, upazila, first_joining_date, date_of_birth, year, source)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, teacher_batch)
            teacher_batch.clear()

    if teacher_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO teachers
            (institution_uid, eiin, teacher_name, designation, institution_name, institution_type,
             division, district, upazila, first_joining_date, date_of_birth, year, source)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, teacher_batch)
    conn.commit()

    # Create indexes
    print("Creating indexes...")
    cur.execute("CREATE INDEX idx_inst_eiin ON institutions(eiin);")
    cur.execute("CREATE INDEX idx_inst_div_dist ON institutions(division, district, upazila);")
    cur.execute("CREATE INDEX idx_inst_type ON institutions(institute_type);")
    cur.execute("CREATE INDEX idx_teach_uid ON teachers(institution_uid);")
    cur.execute("CREATE INDEX idx_teach_eiin ON teachers(eiin);")
    cur.execute("CREATE INDEX idx_teach_desig ON teachers(designation);")
    conn.commit()

    inst_cnt = cur.execute("SELECT COUNT(*) FROM institutions").fetchone()[0]
    teach_cnt = cur.execute("SELECT COUNT(*) FROM teachers").fetchone()[0]
    print(f"Done in {time.time()-t0:.1f}s! Institutions: {inst_cnt:,}, Teachers (deduplicated): {teach_cnt:,}")
    conn.close()

if __name__ == "__main__":
    main()
