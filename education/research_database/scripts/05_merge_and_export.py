"""
05_merge_and_export.py
Merges data_cache/sohopathi_results.jsonl into bangladesh_education_research.db,
creates research views & indexes, and exports clean Parquet & CSV datasets to exports/.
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
RESULTS_JSONL = "data_cache/sohopathi_results.jsonl"
EXPORT_DIR = "exports"

def norm_name(s):
    if not s:
        return ""
    s = html_lib.unescape(s).upper()
    s = re.sub(r"[^A-Z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def main():
    t0 = time.time()
    os.makedirs(EXPORT_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("PRAGMA journal_mode=WAL;")
    cur.execute("PRAGMA synchronous=NORMAL;")

    # Recreate exam_results with UNIQUE(institution_uid, exam_type, year, board)
    cur.execute("DROP TABLE IF EXISTS exam_results;")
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
        UNIQUE(institution_uid, exam_type, year, board)
    );
    """)

    # Build EIIN -> institution_uid map and normalized name -> (uid, eiin) map
    eiin_map = {}
    name_map = {}
    for uid, eiin, name in cur.execute("SELECT institution_uid, eiin, name FROM institutions"):
        if eiin:
            eiin_map[str(eiin).strip()] = uid
        nn = norm_name(name)
        if nn:
            name_map.setdefault(nn, []).append((uid, eiin))

    print(f"Loaded {len(eiin_map):,} existing EIINs and {len(name_map):,} unique normalized names.")

    res_batch = []
    inst_updates = []
    new_insts = []
    seen_new_uids = set()
    matched_by_eiin = 0
    matched_by_name = 0
    created_new = 0

    with open(RESULTS_JSONL, "r", encoding="utf-8") as fp:
        for line in fp:
            line = line.strip()
            if not line:
                continue
            rec = json.loads(line)
            eiin = str(rec.get("eiin") or "").strip() or None
            title = html_lib.unescape(rec.get("title") or "").strip()
            url = rec.get("url") or ""

            uid = None
            if eiin and eiin in eiin_map:
                uid = eiin_map[eiin]
                matched_by_eiin += 1
            elif not eiin:
                candidates = name_map.get(norm_name(title), [])
                if len(candidates) == 1:
                    uid, eiin = candidates[0]
                    matched_by_name += 1

            if not uid:
                uid = f"EIIN-{eiin}" if eiin else f"SOHO-{hashlib.md5(url.encode('utf-8')).hexdigest()[:12]}"
                if uid not in seen_new_uids:
                    seen_new_uids.add(uid)
                    if eiin:
                        eiin_map[eiin] = uid
                    created_new += 1
                    new_insts.append((
                        uid, eiin, title, None, None, None,
                        None, None, None, None, None, None, None,
                        None, None, None, None, None,
                        rec.get("board"), rec.get("established_year"), url,
                        None, json.dumps(["sohopathi"]), "sohopathi.com"
                    ))
            else:
                inst_updates.append((
                    rec.get("board"),
                    rec.get("established_year"),
                    url,
                    uid
                ))

            for r in rec.get("results") or []:
                res_batch.append((
                    uid,
                    eiin,
                    r.get("exam_type"),
                    r.get("year"),
                    r.get("board"),
                    r.get("appeared"),
                    r.get("passed"),
                    r.get("failed"),
                    r.get("gpa5_count"),
                    r.get("pass_rate"),
                    r.get("gpa5_rate"),
                    r.get("national_rank"),
                    r.get("board_rank"),
                    r.get("district_rank"),
                    rec.get("url"),
                ))

            if len(res_batch) >= 10000:
                cur.executemany("""
                    INSERT OR IGNORE INTO exam_results
                    (institution_uid, eiin, exam_type, year, board, appeared, passed, failed,
                     gpa5_count, pass_rate, gpa5_rate, national_rank, board_rank, district_rank, source_url)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                """, res_batch)
                res_batch.clear()

    if res_batch:
        cur.executemany("""
            INSERT OR IGNORE INTO exam_results
            (institution_uid, eiin, exam_type, year, board, appeared, passed, failed,
             gpa5_count, pass_rate, gpa5_rate, national_rank, board_rank, district_rank, source_url)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, res_batch)
        res_batch.clear()

    if new_insts:
        cur.executemany("""
            INSERT OR IGNORE INTO institutions VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, new_insts)
        print(f"Added {len(new_insts):,} additional institutions discovered from sohopathi.com.")

    if inst_updates:
        cur.executemany("""
            UPDATE institutions
            SET board = COALESCE(board, ?),
                established_year = COALESCE(established_year, ?),
                sohopathi_url = COALESCE(sohopathi_url, ?)
            WHERE institution_uid = ?
        """, inst_updates)
        print(f"Enriched {len(inst_updates):,} institutions with board/established_year/url.")

    conn.commit()

    # Indexes on exam_results
    print("Creating exam_results indexes and research views...")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_res_uid ON exam_results(institution_uid);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_res_eiin ON exam_results(eiin);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_res_exam_yr ON exam_results(exam_type, year);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_res_board ON exam_results(board);")

    # Create Research Views
    cur.execute("DROP VIEW IF EXISTS v_school_full_profile;")
    cur.execute("""
    CREATE VIEW v_school_full_profile AS
    SELECT
        i.*,
        COALESCE(t.total_teacher_records, 0) AS total_teacher_records,
        COALESCE(t.unique_teachers, 0) AS unique_teachers,
        t.latest_teacher_year,
        ssc.ssc_years_count,
        ssc.ssc_total_appeared,
        ssc.ssc_total_passed,
        ssc.ssc_total_gpa5,
        ROUND(ssc.ssc_avg_pass_rate, 2) AS ssc_avg_pass_rate,
        ssc.ssc_latest_year,
        ssc.ssc_latest_pass_rate,
        ssc.ssc_latest_national_rank,
        jsc.jsc_years_count,
        jsc.jsc_total_appeared,
        jsc.jsc_total_passed,
        jsc.jsc_total_gpa5,
        ROUND(jsc.jsc_avg_pass_rate, 2) AS jsc_avg_pass_rate,
        jsc.jsc_latest_year,
        jsc.jsc_latest_pass_rate
    FROM institutions i
    LEFT JOIN (
        SELECT
            institution_uid,
            COUNT(*) AS total_teacher_records,
            COUNT(DISTINCT teacher_name || '|' || COALESCE(date_of_birth, '')) AS unique_teachers,
            MAX(year) AS latest_teacher_year
        FROM teachers
        GROUP BY institution_uid
    ) t ON i.institution_uid = t.institution_uid
    LEFT JOIN (
        SELECT
            institution_uid,
            COUNT(*) AS ssc_years_count,
            SUM(appeared) AS ssc_total_appeared,
            SUM(passed) AS ssc_total_passed,
            SUM(gpa5_count) AS ssc_total_gpa5,
            AVG(pass_rate) AS ssc_avg_pass_rate,
            MAX(year) AS ssc_latest_year,
            MAX(CASE WHEN year = (SELECT MAX(e2.year) FROM exam_results e2 WHERE e2.institution_uid = exam_results.institution_uid AND e2.exam_type = 'SSC') THEN pass_rate END) AS ssc_latest_pass_rate,
            MIN(CASE WHEN year = (SELECT MAX(e2.year) FROM exam_results e2 WHERE e2.institution_uid = exam_results.institution_uid AND e2.exam_type = 'SSC') THEN national_rank END) AS ssc_latest_national_rank
        FROM exam_results
        WHERE exam_type IN ('SSC', 'Dakhil', 'SSC (Vocational)')
        GROUP BY institution_uid
    ) ssc ON i.institution_uid = ssc.institution_uid
    LEFT JOIN (
        SELECT
            institution_uid,
            COUNT(*) AS jsc_years_count,
            SUM(appeared) AS jsc_total_appeared,
            SUM(passed) AS jsc_total_passed,
            SUM(gpa5_count) AS jsc_total_gpa5,
            AVG(pass_rate) AS jsc_avg_pass_rate,
            MAX(year) AS jsc_latest_year,
            MAX(CASE WHEN year = (SELECT MAX(e2.year) FROM exam_results e2 WHERE e2.institution_uid = exam_results.institution_uid AND e2.exam_type = 'JSC') THEN pass_rate END) AS jsc_latest_pass_rate
        FROM exam_results
        WHERE exam_type IN ('JSC', 'JDC')
        GROUP BY institution_uid
    ) jsc ON i.institution_uid = jsc.institution_uid;
    """)

    cur.execute("DROP VIEW IF EXISTS v_district_summary;")
    cur.execute("""
    CREATE VIEW v_district_summary AS
    SELECT
        division,
        district,
        COUNT(*) AS total_institutions,
        SUM(CASE WHEN ssc_years_count > 0 THEN 1 ELSE 0 END) AS institutions_with_ssc,
        SUM(CASE WHEN jsc_years_count > 0 THEN 1 ELSE 0 END) AS institutions_with_jsc,
        SUM(unique_teachers) AS total_unique_teachers,
        ROUND(AVG(ssc_avg_pass_rate), 2) AS avg_ssc_pass_rate,
        ROUND(AVG(jsc_avg_pass_rate), 2) AS avg_jsc_pass_rate,
        SUM(ssc_total_gpa5) AS total_ssc_gpa5,
        SUM(jsc_total_gpa5) AS total_jsc_gpa5
    FROM v_school_full_profile
    GROUP BY division, district
    ORDER BY division, district;
    """)
    conn.commit()

    # Export Parquet & CSV files
    print("Exporting tables to exports/ (Parquet + CSV)...")
    for name, query, do_csv in [
        ("institutions", "SELECT * FROM institutions", True),
        ("exam_results", "SELECT * FROM exam_results", True),
        ("school_full_profile", "SELECT * FROM v_school_full_profile", True),
        ("district_summary", "SELECT * FROM v_district_summary", True),
        ("teachers", "SELECT * FROM teachers", False),
    ]:
        df = pd.read_sql_query(query, conn)
        pq_path = os.path.join(EXPORT_DIR, f"{name}.parquet")
        df.to_parquet(pq_path, index=False)
        print(f"  Exported {pq_path}: {len(df):,} rows")
        if do_csv:
            csv_path = os.path.join(EXPORT_DIR, f"{name}.csv")
            df.to_csv(csv_path, index=False, encoding="utf-8-sig")
            print(f"  Exported {csv_path}: {len(df):,} rows")

    # Summary stats
    res_cnt = cur.execute("SELECT COUNT(*) FROM exam_results").fetchone()[0]
    by_exam = cur.execute("SELECT exam_type, COUNT(*), MIN(year), MAX(year) FROM exam_results GROUP BY exam_type ORDER BY COUNT(*) DESC").fetchall()
    print(f"\nMerge & export completed in {time.time()-t0:.1f}s!")
    print(f"Total exam_results rows: {res_cnt:,}")
    for row in by_exam:
        print(f"  {row[0]}: {row[1]:,} rows ({row[2]}-{row[3]})")

    conn.close()

if __name__ == "__main__":
    main()
