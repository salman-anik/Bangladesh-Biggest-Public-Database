"""
10_merge_universities_and_more.py
1. Loads all 185 Public, Private, and International Universities from
   _repo_edu/universities/all_universities.json into `universities` table.
2. Merges data_cache/sohopathi_more_results.jsonl (HSC, College, Tech, Alim, Medical, Univ)
   into `institutions`, `exam_results`, `admission_seats`, and `annual_student_teacher_stats`.
3. Exports the new/updated tables into `dataset/` (excel, csv, json, parquet, sqlite).
"""
import hashlib
import html as html_lib
import json
import os
import re
import sqlite3
import time
import pandas as pd

DB_PATH = "bangladesh_education_research.db"
MORE_JSONL = "data_cache/sohopathi_more_results.jsonl"
UNIV_JSON = "_repo_edu/universities/all_universities.json"
DATASET_DIR = "dataset"

def norm_name(s):
    if not s:
        return ""
    s = html_lib.unescape(s).upper()
    s = re.sub(r"[^A-Z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def write_excel(df, path, sheet_name="data"):
    with pd.ExcelWriter(path, engine="xlsxwriter") as writer:
        df.to_excel(writer, sheet_name=sheet_name[:31], index=False)

def main():
    t0 = time.time()
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("PRAGMA journal_mode=WAL;")
    cur.execute("PRAGMA synchronous=NORMAL;")

    # 1. Load Universities from _repo_edu/universities/all_universities.json
    print("1. Loading Universities...")
    with open(UNIV_JSON, "r", encoding="utf-8") as fp:
        univs = json.load(fp)

    u_rows = []
    for u in univs:
        det = u.get("details") or {}
        u_rows.append({
            "sl": u.get("sl"),
            "name": u.get("name"),
            "category": u.get("category"),  # public / private / international
            "website": u.get("website"),
            "detail_url": u.get("detail_url"),
            "vice_chancellor": det.get("vice_chancellor") or det.get("vc"),
            "established": det.get("established") or det.get("year_of_establishment"),
            "location": det.get("location") or det.get("address"),
            "details_json": json.dumps(det, ensure_ascii=False) if det else None,
        })
    df_univ = pd.DataFrame(u_rows)
    df_univ.to_sql("universities", conn, if_exists="replace", index=False)
    print(f"   Loaded {len(df_univ):,} universities ({df_univ['category'].value_counts().to_dict()}).")

    # 2. Create admission_seats & annual_student_teacher_stats tables
    cur.execute("""
    CREATE TABLE IF NOT EXISTS admission_seats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        institution_uid TEXT,
        eiin TEXT,
        session TEXT,
        shift TEXT,
        version TEXT,
        group_name TEXT,
        min_gpa REAL,
        own_gpa REAL,
        seats INTEGER,
        source_url TEXT,
        UNIQUE(institution_uid, session, shift, version, group_name)
    );
    """)
    cur.execute("""
    CREATE TABLE IF NOT EXISTS annual_student_teacher_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        institution_uid TEXT,
        eiin TEXT,
        year INTEGER,
        teachers INTEGER,
        employees INTEGER,
        students INTEGER,
        student_teacher_ratio TEXT,
        source_url TEXT,
        UNIQUE(institution_uid, year)
    );
    """)

    # 3. Merge sohopathi_more_results.jsonl
    eiin_map = {}
    name_map = {}
    for uid, eiin, name in cur.execute("SELECT institution_uid, eiin, name FROM institutions"):
        if eiin:
            eiin_map[str(eiin).strip()] = uid
        nn = norm_name(name)
        if nn:
            name_map.setdefault(nn, []).append((uid, eiin))

    new_insts = []
    res_batch = []
    seat_batch = []
    stat_batch = []
    seen_new_uids = set()

    if os.path.exists(MORE_JSONL):
        with open(MORE_JSONL, "r", encoding="utf-8") as fp:
            for line in fp:
                line = line.strip()
                if not line:
                    continue
                rec = json.loads(line)
                eiin = str(rec.get("eiin") or "").strip() or None
                title = html_lib.unescape(rec.get("title") or "").strip()
                url = rec.get("url") or ""

                uid = eiin_map.get(eiin) if eiin else None
                if not uid and not eiin:
                    cands = name_map.get(norm_name(title), [])
                    if len(cands) == 1:
                        uid, eiin = cands[0]
                if not uid:
                    uid = f"EIIN-{eiin}" if eiin else f"SOHO-{hashlib.md5(url.encode('utf-8')).hexdigest()[:12]}"
                    if uid not in seen_new_uids:
                        seen_new_uids.add(uid)
                        if eiin:
                            eiin_map[eiin] = uid
                        new_insts.append((
                            uid, eiin, title, None, None, None,
                            None, None, None, None, None, None, None,
                            None, None, None, None, None,
                            rec.get("board"), rec.get("established_year"), url,
                            None, json.dumps(["sohopathi"]), "sohopathi.com"
                        ))

                for r in rec.get("results") or []:
                    res_batch.append((
                        uid, eiin, r.get("exam_type"), r.get("year"), r.get("board"),
                        r.get("appeared"), r.get("passed"), r.get("failed"), r.get("gpa5_count"),
                        r.get("pass_rate"), r.get("gpa5_rate"), r.get("national_rank"),
                        r.get("board_rank"), r.get("district_rank"), url
                    ))
                for s in rec.get("admission_seats") or []:
                    seat_batch.append((
                        uid, eiin, s.get("session"), s.get("shift"), s.get("version"),
                        s.get("group_name"), s.get("min_gpa"), s.get("own_gpa"), s.get("seats"), url
                    ))
                for st in rec.get("annual_stats") or []:
                    stat_batch.append((
                        uid, eiin, st.get("year"), st.get("teachers"), st.get("employees"),
                        st.get("students"), st.get("student_teacher_ratio"), url
                    ))

    if new_insts:
        cur.executemany("INSERT OR IGNORE INTO institutions VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", new_insts)
    if res_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO exam_results
            (institution_uid, eiin, exam_type, year, board, appeared, passed, failed,
             gpa5_count, pass_rate, gpa5_rate, national_rank, board_rank, district_rank, source_url)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, res_batch)
    if seat_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO admission_seats
            (institution_uid, eiin, session, shift, version, group_name, min_gpa, own_gpa, seats, source_url)
            VALUES (?,?,?,?,?,?,?,?,?,?)
        """, seat_batch)
    if stat_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO annual_student_teacher_stats
            (institution_uid, eiin, year, teachers, employees, students, student_teacher_ratio, source_url)
            VALUES (?,?,?,?,?,?,?,?)
        """, stat_batch)

    conn.commit()
    print(f"   Added {len(new_insts):,} institutions, {len(res_batch):,} exam result rows, {len(seat_batch):,} admission seat rows, {len(stat_batch):,} annual stat rows.")

    # 4. Export universities, admission_seats, annual_student_teacher_stats, and updated exam_results / institutions
    print("4. Exporting updated tables to dataset/...")
    for tbl in ["universities", "admission_seats", "annual_student_teacher_stats", "institutions", "exam_results"]:
        df = pd.read_sql_query(f"SELECT * FROM {tbl}", conn)
        df.to_parquet(os.path.join(DATASET_DIR, "parquet", f"{tbl}.parquet"), index=False)
        df.to_csv(os.path.join(DATASET_DIR, "csv", f"{tbl}.csv"), index=False, encoding="utf-8-sig")
        if len(df) <= 100000:
            df.to_json(os.path.join(DATASET_DIR, "json", f"{tbl}.json"), orient="records", indent=2 if len(df) < 1000 else None, force_ascii=False)
            write_excel(df, os.path.join(DATASET_DIR, "excel", f"{tbl}.xlsx"), tbl)
        else:
            df.to_json(os.path.join(DATASET_DIR, "json", f"{tbl}.jsonl"), orient="records", lines=True, force_ascii=False)
        print(f"   Exported {tbl}: {len(df):,} rows")

    # Update HSC_Alim Excel with newly collected HSC/Alim rows
    df_res = pd.read_sql_query("SELECT * FROM exam_results WHERE exam_type IN ('HSC', 'Alim')", conn)
    with pd.ExcelWriter(os.path.join(DATASET_DIR, "excel", "exam_results_HSC_Alim.xlsx"), engine="xlsxwriter") as w:
        df_res[df_res["exam_type"] == "HSC"].to_excel(w, sheet_name="HSC", index=False)
        df_res[df_res["exam_type"] == "Alim"].to_excel(w, sheet_name="Alim", index=False)
    print(f"   Updated exam_results_HSC_Alim.xlsx ({len(df_res):,} rows)")

    # Print final summary
    for row in cur.execute("SELECT exam_type, COUNT(*), MIN(year), MAX(year) FROM exam_results GROUP BY exam_type ORDER BY COUNT(*) DESC"):
        print(f"   {row[0]}: {row[1]:,} rows ({row[2]}-{row[3]})")

    conn.close()
    print(f"Completed in {time.time()-t0:.1f}s!")

if __name__ == "__main__":
    main()
