"""
07_package_dataset_formats.py
Creates a well-organized `dataset/` directory with data in multiple formats:
  - dataset/csv/
  - dataset/excel/
  - dataset/json/
  - dataset/parquet/
  - dataset/sqlite/
"""
import os
import shutil
import sqlite3
import time
import pandas as pd

DB_PATH = "bangladesh_education_research.db"
EXPORT_DIR = "exports"
DATASET_DIR = "dataset"

def link_or_copy(src, dst):
    if os.path.exists(dst):
        os.remove(dst)
    try:
        os.link(src, dst)
    except OSError:
        shutil.copy2(src, dst)

def write_excel(df, path, sheet_name="data"):
    with pd.ExcelWriter(path, engine="xlsxwriter") as writer:
        df.to_excel(writer, sheet_name=sheet_name[:31], index=False)

def main():
    t0 = time.time()
    subdirs = [
        "csv",
        "excel",
        "excel/teachers_by_division",
        "json",
        "parquet",
        "sqlite",
    ]
    for sd in subdirs:
        os.makedirs(os.path.join(DATASET_DIR, sd), exist_ok=True)

    # 1. Link Parquet & SQLite (zero extra disk space via NTFS hardlink)
    print("1. Linking Parquet & SQLite files...")
    for fname in os.listdir(EXPORT_DIR):
        src = os.path.join(EXPORT_DIR, fname)
        if fname.endswith(".parquet"):
            link_or_copy(src, os.path.join(DATASET_DIR, "parquet", fname))
        elif fname.endswith(".csv"):
            link_or_copy(src, os.path.join(DATASET_DIR, "csv", fname))
    link_or_copy(DB_PATH, os.path.join(DATASET_DIR, "sqlite", DB_PATH))

    # 2. Load core DataFrames from Parquet (fast)
    print("2. Loading DataFrames for Excel & JSON exports...")
    df_inst = pd.read_parquet(os.path.join(EXPORT_DIR, "institutions.parquet"))
    df_prof = pd.read_parquet(os.path.join(EXPORT_DIR, "school_full_profile.parquet"))
    df_dist = pd.read_parquet(os.path.join(EXPORT_DIR, "district_summary.parquet"))
    df_res = pd.read_parquet(os.path.join(EXPORT_DIR, "exam_results.parquet"))
    df_ml = pd.read_parquet(os.path.join(EXPORT_DIR, "ml_exam_panel_features_targets.parquet"))

    # 3. Export JSON & JSONL
    print("3. Exporting JSON & JSONL...")
    df_dist.to_json(os.path.join(DATASET_DIR, "json", "district_summary.json"), orient="records", indent=2, force_ascii=False)
    df_inst.to_json(os.path.join(DATASET_DIR, "json", "institutions.json"), orient="records", force_ascii=False)
    df_prof.to_json(os.path.join(DATASET_DIR, "json", "school_full_profile.json"), orient="records", force_ascii=False)
    df_res.to_json(os.path.join(DATASET_DIR, "json", "exam_results.jsonl"), orient="records", lines=True, force_ascii=False)
    df_ml.to_json(os.path.join(DATASET_DIR, "json", "ml_exam_panel_features_targets.jsonl"), orient="records", lines=True, force_ascii=False)

    # 4. Export Excel (.xlsx)
    print("4. Exporting Excel (.xlsx) workbooks...")
    write_excel(df_dist, os.path.join(DATASET_DIR, "excel", "district_summary.xlsx"), "district_summary")
    write_excel(df_inst, os.path.join(DATASET_DIR, "excel", "institutions.xlsx"), "institutions")
    write_excel(df_prof, os.path.join(DATASET_DIR, "excel", "school_full_profile.xlsx"), "school_full_profile")

    write_excel(df_res[df_res["exam_type"] == "SSC"], os.path.join(DATASET_DIR, "excel", "exam_results_SSC.xlsx"), "SSC")
    write_excel(df_res[df_res["exam_type"] == "JSC"], os.path.join(DATASET_DIR, "excel", "exam_results_JSC.xlsx"), "JSC")

    with pd.ExcelWriter(os.path.join(DATASET_DIR, "excel", "exam_results_Dakhil_JDC.xlsx"), engine="xlsxwriter") as w:
        df_res[df_res["exam_type"] == "Dakhil"].to_excel(w, sheet_name="Dakhil", index=False)
        df_res[df_res["exam_type"] == "JDC"].to_excel(w, sheet_name="JDC", index=False)

    with pd.ExcelWriter(os.path.join(DATASET_DIR, "excel", "exam_results_HSC_Alim.xlsx"), engine="xlsxwriter") as w:
        df_res[df_res["exam_type"] == "HSC"].to_excel(w, sheet_name="HSC", index=False)
        df_res[df_res["exam_type"] == "Alim"].to_excel(w, sheet_name="Alim", index=False)

    write_excel(df_ml[df_ml["exam_type"] == "SSC"], os.path.join(DATASET_DIR, "excel", "ml_SSC_features_targets.xlsx"), "ML_SSC")
    write_excel(df_ml[df_ml["exam_type"] == "JSC"], os.path.join(DATASET_DIR, "excel", "ml_JSC_features_targets.xlsx"), "ML_JSC")

    # 5. Deduplicated unique teachers for CSV, JSONL, and division-split Excel
    print("5. Building unique teachers exports (CSV, JSONL, Excel by division)...")
    conn = sqlite3.connect(DB_PATH)
    df_t = pd.read_sql_query("""
        SELECT institution_uid, eiin, teacher_name, designation, institution_name,
               institution_type, division, district, upazila,
               first_joining_date, date_of_birth, MAX(year) AS latest_year
        FROM teachers
        GROUP BY institution_uid, teacher_name, date_of_birth
    """, conn)
    conn.close()
    print(f"   Unique teachers: {len(df_t):,}")

    df_t.to_csv(os.path.join(DATASET_DIR, "csv", "teachers_unique.csv"), index=False, encoding="utf-8-sig")
    df_t.to_json(os.path.join(DATASET_DIR, "json", "teachers_unique.jsonl"), orient="records", lines=True, force_ascii=False)

    df_t["div_clean"] = df_t["division"].fillna("Unknown").replace("", "Unknown")
    for div_name, grp in df_t.groupby("div_clean"):
        safe_div = "".join(c if c.isalnum() or c in ("_", "-") else "_" for c in str(div_name))
        out_xlsx = os.path.join(DATASET_DIR, "excel", "teachers_by_division", f"teachers_{safe_div}.xlsx")
        write_excel(grp.drop(columns=["div_clean"]), out_xlsx, safe_div)
        print(f"   Excel {out_xlsx}: {len(grp):,} rows")

    print(f"All formats packaged into `{DATASET_DIR}/` in {time.time()-t0:.1f}s!")

if __name__ == "__main__":
    main()
