"""
06_build_ml_dataset.py
Builds a clean, ML/research-ready Features + Targets dataset from bangladesh_education_research.db:
  - exports/ml_exam_panel_features_targets.parquet & .csv
    (one row per institution_uid + exam_type + year)
  - Also stores table `ml_exam_panel` in bangladesh_education_research.db
  - Also writes exports/FEATURE_DICTIONARY.md documenting every feature & target.
"""
import json
import os
import re
import sqlite3
import time
import numpy as np
import pandas as pd

DB_PATH = "bangladesh_education_research.db"
URLS_JSONL = "data_cache/sohopathi_urls.jsonl"
DATASET_DIR = "dataset"

def parse_year(series):
    """Extract 4-digit year from YYYY-MM-DD or similar strings."""
    s = series.astype(str).str.extract(r"((?:19|20)\d{2})", expand=False)
    return pd.to_numeric(s, errors="coerce")

def main():
    t0 = time.time()
    for sd in ("parquet", "csv", "json", "excel"):
        os.makedirs(os.path.join(DATASET_DIR, sd), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)

    # Load stream availability flags from sohopathi_urls.jsonl
    url_flags = {}
    if os.path.exists(URLS_JSONL):
        with open(URLS_JSONL, "r", encoding="utf-8") as fp:
            for line in fp:
                d = json.loads(line)
                tags = set(d.get("tags", []))
                url_flags[d["link"]] = (
                    1 if 680 in tags else 0,
                    1 if 682 in tags else 0,
                    1 if 681 in tags else 0,
                )

    print("Loading institutions...")
    inst_df = pd.read_sql_query("""
        SELECT
            institution_uid, eiin, name, institute_type, education_level,
            division, district, upazila, management, is_mpo,
            institute_for_whom, geographical_position, area_status,
            board, established_year, sohopathi_url
        FROM institutions
    """, conn)
    inst_df["established_year_num"] = pd.to_numeric(inst_df["established_year"], errors="coerce")
    inst_df["has_science_group"] = inst_df["sohopathi_url"].map(lambda u: url_flags.get(u, (0, 0, 0))[0]).fillna(0).astype(int)
    inst_df["has_humanities_group"] = inst_df["sohopathi_url"].map(lambda u: url_flags.get(u, (0, 0, 0))[1]).fillna(0).astype(int)
    inst_df["has_business_studies_group"] = inst_df["sohopathi_url"].map(lambda u: url_flags.get(u, (0, 0, 0))[2]).fillna(0).astype(int)

    print("Loading exam_results...")
    res_df = pd.read_sql_query("""
        SELECT
            institution_uid, eiin, exam_type, year, board AS result_board,
            appeared, passed, failed, gpa5_count, pass_rate, gpa5_rate,
            national_rank, board_rank, district_rank
        FROM exam_results
        WHERE appeared IS NOT NULL AND appeared > 0
    """, conn)
    print(f"Loaded {len(res_df):,} exam result rows.")

    print("Loading teachers and computing per-school demographics...")
    # Load only needed columns for memory efficiency across ~4M rows
    teach_df = pd.read_sql_query("""
        SELECT
            institution_uid, teacher_name, designation,
            first_joining_date, date_of_birth, year AS survey_year
        FROM teachers
        WHERE institution_uid IS NOT NULL
    """, conn)
    print(f"Loaded {len(teach_df):,} teacher rows.")

    # Deduplicate to unique teachers per school (keeping latest survey_year)
    teach_df["survey_year_num"] = pd.to_numeric(teach_df["survey_year"], errors="coerce").fillna(0)
    teach_df = teach_df.sort_values("survey_year_num", ascending=False)
    teach_df["person_key"] = (
        teach_df["institution_uid"].astype(str) + "|" +
        teach_df["teacher_name"].fillna("").str.upper().str.strip() + "|" +
        teach_df["date_of_birth"].fillna("").str.strip()
    )
    teach_unique = teach_df.drop_duplicates(subset=["person_key"]).copy()
    del teach_df
    print(f"Unique teachers across schools: {len(teach_unique):,}")

    teach_unique["birth_year"] = parse_year(teach_unique["date_of_birth"])
    teach_unique["join_year"] = parse_year(teach_unique["first_joining_date"])
    # Clean implausible years
    teach_unique.loc[(teach_unique["birth_year"] < 1930) | (teach_unique["birth_year"] > 2008), "birth_year"] = np.nan
    teach_unique.loc[(teach_unique["join_year"] < 1950) | (teach_unique["join_year"] > 2026), "join_year"] = np.nan

    desig = teach_unique["designation"].fillna("").str.upper()
    teach_unique["is_non_teaching"] = desig.str.contains(r"3RD CLASS|4TH CLASS|EMPLOYEE|MLSS|PEON|GUARD|AYAH|SWEEPER|LIBRARIAN|CLERK|OFFICE", regex=True).astype(int)
    teach_unique["is_teaching"] = (1 - teach_unique["is_non_teaching"]).astype(int)
    teach_unique["is_head"] = desig.str.contains(r"HEADMASTER|HEAD MASTER|PRINCIPAL|SUPERINTENDENT|SUPER", regex=True).astype(int)
    teach_unique["is_math"] = desig.str.contains(r"MATHEMATICS|\bMATH\b", regex=True).astype(int)
    teach_unique["is_english"] = desig.str.contains(r"ENGLISH", regex=True).astype(int)
    teach_unique["is_science"] = desig.str.contains(r"SCIENCE|PHYSICS|CHEMISTRY|BIOLOGY", regex=True).astype(int)
    teach_unique["is_bangla"] = desig.str.contains(r"BANGLA|BENGALI", regex=True).astype(int)
    teach_unique["is_ict"] = desig.str.contains(r"COMPUTER|\bICT\b", regex=True).astype(int)
    teach_unique["is_religion"] = desig.str.contains(r"ISLAM|MOULAVI|HINDU|BUDD|CHRISTIAN|RELIGION", regex=True).astype(int)
    teach_unique["is_commerce"] = desig.str.contains(r"COMMERCE|BUSINESS|ACCOUNTING", regex=True).astype(int)
    teach_unique["is_physical"] = desig.str.contains(r"PHYSICAL", regex=True).astype(int)

    # Aggregate school-level teacher features (invariant + year-independent birth/join stats)
    t_agg = teach_unique.groupby("institution_uid").agg(
        total_staff_count=("person_key", "count"),
        teaching_staff_count=("is_teaching", "sum"),
        non_teaching_staff_count=("is_non_teaching", "sum"),
        mean_birth_year=("birth_year", "mean"),
        min_birth_year=("birth_year", "min"),
        max_birth_year=("birth_year", "max"),
        std_birth_year=("birth_year", "std"),
        mean_join_year=("join_year", "mean"),
        min_join_year=("join_year", "min"),
        has_headmaster=("is_head", "max"),
        math_teacher_count=("is_math", "sum"),
        english_teacher_count=("is_english", "sum"),
        science_teacher_count=("is_science", "sum"),
        bangla_teacher_count=("is_bangla", "sum"),
        ict_teacher_count=("is_ict", "sum"),
        religion_teacher_count=("is_religion", "sum"),
        commerce_teacher_count=("is_commerce", "sum"),
        physical_edu_teacher_count=("is_physical", "sum"),
    ).reset_index()

    # Headmaster birth/join year
    heads = teach_unique[teach_unique["is_head"] == 1].groupby("institution_uid").agg(
        head_birth_year=("birth_year", "first"),
        head_join_year=("join_year", "first"),
    ).reset_index()
    t_agg = t_agg.merge(heads, on="institution_uid", how="left")

    # Age distribution buckets relative to 2024 baseline + exact exam-year age later
    # Compute historical lag features in exam_results
    res_df = res_df.sort_values(["institution_uid", "exam_type", "year"])
    res_df["prev_year_appeared"] = res_df.groupby(["institution_uid", "exam_type"])["appeared"].shift(1)
    res_df["prev_year_pass_rate"] = res_df.groupby(["institution_uid", "exam_type"])["pass_rate"].shift(1)
    res_df["prev_year_gpa5_rate"] = res_df.groupby(["institution_uid", "exam_type"])["gpa5_rate"].shift(1)

    # School's JSC average performance (useful feature when modeling SSC)
    jsc_avg = res_df[res_df["exam_type"].isin(["JSC", "JDC"])].groupby("institution_uid").agg(
        school_jsc_avg_pass_rate=("pass_rate", "mean"),
        school_jsc_avg_gpa5_rate=("gpa5_rate", "mean"),
        school_jsc_avg_appeared=("appeared", "mean"),
    ).reset_index()

    # Merge everything into ML panel
    df = res_df.merge(inst_df, on="institution_uid", how="left", suffixes=("", "_inst"))
    df = df.merge(t_agg, on="institution_uid", how="left")
    df = df.merge(jsc_avg, on="institution_uid", how="left")

    # Dynamic features computed at exam `year`
    df["board_final"] = df["result_board"].fillna(df["board"])
    df["school_age_at_exam"] = np.where(
        df["established_year_num"].notna() & (df["year"] >= df["established_year_num"]),
        df["year"] - df["established_year_num"],
        np.nan,
    )
    df["teacher_avg_age_at_exam"] = np.where(df["mean_birth_year"].notna(), df["year"] - df["mean_birth_year"], np.nan)
    df["teacher_min_age_at_exam"] = np.where(df["max_birth_year"].notna(), df["year"] - df["max_birth_year"], np.nan)
    df["teacher_max_age_at_exam"] = np.where(df["min_birth_year"].notna(), df["year"] - df["min_birth_year"], np.nan)
    df["teacher_std_age"] = df["std_birth_year"]
    df["teacher_avg_tenure_at_exam"] = np.where(df["mean_join_year"].notna() & (df["year"] >= df["mean_join_year"]), df["year"] - df["mean_join_year"], np.nan)
    df["teacher_max_tenure_at_exam"] = np.where(df["min_join_year"].notna() & (df["year"] >= df["min_join_year"]), df["year"] - df["min_join_year"], np.nan)
    df["headmaster_age_at_exam"] = np.where(df["head_birth_year"].notna(), df["year"] - df["head_birth_year"], np.nan)
    df["headmaster_tenure_at_exam"] = np.where(df["head_join_year"].notna() & (df["year"] >= df["head_join_year"]), df["year"] - df["head_join_year"], np.nan)

    df["student_to_teaching_staff_ratio"] = np.where(
        df["teaching_staff_count"].fillna(0) > 0,
        df["appeared"] / df["teaching_staff_count"],
        np.nan,
    )
    df["student_to_total_staff_ratio"] = np.where(
        df["total_staff_count"].fillna(0) > 0,
        df["appeared"] / df["total_staff_count"],
        np.nan,
    )

    # Select & order columns cleanly: Identifiers -> Features -> Targets
    feature_target_cols = [
        # Identifiers
        "institution_uid", "eiin", "name", "exam_type", "year", "board_final",
        # School & Location Features
        "division", "district", "upazila", "institute_type", "education_level",
        "management", "is_mpo", "institute_for_whom", "geographical_position",
        "area_status", "established_year_num", "school_age_at_exam",
        "has_science_group", "has_humanities_group", "has_business_studies_group",
        # Student / Examinee & Historical Features
        "appeared", "prev_year_appeared", "prev_year_pass_rate", "prev_year_gpa5_rate",
        "school_jsc_avg_appeared", "school_jsc_avg_pass_rate", "school_jsc_avg_gpa5_rate",
        # Teacher & Staff Features
        "total_staff_count", "teaching_staff_count", "non_teaching_staff_count",
        "student_to_teaching_staff_ratio", "student_to_total_staff_ratio",
        "teacher_avg_age_at_exam", "teacher_min_age_at_exam", "teacher_max_age_at_exam", "teacher_std_age",
        "teacher_avg_tenure_at_exam", "teacher_max_tenure_at_exam",
        "has_headmaster", "headmaster_age_at_exam", "headmaster_tenure_at_exam",
        "math_teacher_count", "english_teacher_count", "science_teacher_count",
        "bangla_teacher_count", "ict_teacher_count", "religion_teacher_count",
        "commerce_teacher_count", "physical_edu_teacher_count",
        # Targets
        "pass_rate", "gpa5_rate", "passed", "failed", "gpa5_count",
        "national_rank", "board_rank", "district_rank",
    ]
    ml_df = df[feature_target_cols].rename(columns={
        "board_final": "board",
        "established_year_num": "established_year",
        "appeared": "student_appeared_count",
        "pass_rate": "target_pass_rate",
        "gpa5_rate": "target_gpa5_rate",
        "passed": "target_passed_count",
        "failed": "target_failed_count",
        "gpa5_count": "target_gpa5_count",
        "national_rank": "target_national_rank",
        "board_rank": "target_board_rank",
        "district_rank": "target_district_rank",
    })

    # Round float columns for clean CSVs
    float_cols = ml_df.select_dtypes(include=["float64", "float32"]).columns
    ml_df[float_cols] = ml_df[float_cols].round(3)

    pq_out = os.path.join(DATASET_DIR, "parquet", "ml_exam_panel_features_targets.parquet")
    csv_out = os.path.join(DATASET_DIR, "csv", "ml_exam_panel_features_targets.csv")
    json_out = os.path.join(DATASET_DIR, "json", "ml_exam_panel_features_targets.jsonl")
    xlsx_out = os.path.join(DATASET_DIR, "excel", "ml_exam_panel_features_targets.xlsx")

    ml_df.to_parquet(pq_out, index=False)
    ml_df.to_csv(csv_out, index=False, encoding="utf-8-sig")
    ml_df.to_json(json_out, orient="records", lines=True, force_ascii=False)

    # Also save into SQLite
    ml_df.to_sql("ml_exam_panel", conn, if_exists="replace", index=False)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_ml_exam_yr ON ml_exam_panel(exam_type, year);")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_ml_div_dist ON ml_exam_panel(division, district);")
    conn.commit()
    conn.close()

    print(f"Writing unified Excel workbook {xlsx_out} ({len(ml_df):,} rows)...", flush=True)
    with pd.ExcelWriter(xlsx_out, engine="xlsxwriter", engine_kwargs={"options": {"constant_memory": True}}) as writer:
        sheet = "ML_Exam_Panel"
        ml_df.to_excel(writer, sheet_name=sheet, index=False, startrow=1, header=False)
        wb = writer.book
        ws = writer.sheets[sheet]
        h_fmt = wb.add_format({"bold": True, "font_name": "Calibri", "font_size": 11, "align": "left", "valign": "vcenter", "bottom": 1})
        ws.set_row(0, 22)
        ws.freeze_panes(1, 0)
        sample = ml_df.head(1000)
        for ci, cn in enumerate(ml_df.columns):
            ws.write(0, ci, cn, h_fmt)
            ml = sample[cn].astype(str).str.len().max() if len(sample) > 0 else 0
            if pd.isna(ml): ml = 0
            ws.set_column(ci, ci, max(len(cn) + 3, min(int(ml) + 2, 45)))

    print(f"Saved unified ML Features+Targets dataset: {len(ml_df):,} rows, {len(ml_df.columns)} columns in {time.time()-t0:.1f}s")
    print(f"  Parquet: {pq_out}")
    print(f"  CSV:     {csv_out}")
    print(f"  JSONL:   {json_out}")
    print(f"  Excel:   {xlsx_out}")

if __name__ == "__main__":
    main()
