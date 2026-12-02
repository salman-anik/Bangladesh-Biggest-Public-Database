"""
08_create_ssc_folder.py
Creates `SSC/` folder with a professionally formatted single-sheet Excel workbook
(`ssc_prediction_dataset.xlsx`) where full headers are clearly visible, color-coded
by group (Identifiers / Features / Targets), frozen, and auto-filtered, plus CSV/Parquet.
"""
import json
import os
import sqlite3
import time
import pandas as pd

SRC_PARQUET = "exports/ml_exam_panel_features_targets.parquet"
URLS_JSONL = "data_cache/sohopathi_urls.jsonl"
DB_PATH = "bangladesh_education_research.db"
OUT_DIR = "SSC"

ID_COLS = {"institution_uid", "eiin", "name", "exam_type", "year", "board"}

def main():
    t0 = time.time()
    os.makedirs(OUT_DIR, exist_ok=True)

    # Load group availability flags from sohopathi_urls.jsonl via institution sohopathi_url
    url_flags = {}
    with open(URLS_JSONL, "r", encoding="utf-8") as fp:
        for line in fp:
            d = json.loads(line)
            tags = set(d.get("tags", []))
            url_flags[d["link"]] = (
                1 if 680 in tags else 0,  # SSC Science
                1 if 682 in tags else 0,  # SSC Humanities
                1 if 681 in tags else 0,  # SSC Business Studies
            )

    conn = sqlite3.connect(DB_PATH)
    uid_url_df = pd.read_sql_query(
        "SELECT institution_uid, sohopathi_url FROM institutions WHERE sohopathi_url IS NOT NULL",
        conn,
    )
    conn.close()

    uid_url_df["has_science_group"] = uid_url_df["sohopathi_url"].map(lambda u: url_flags.get(u, (0, 0, 0))[0])
    uid_url_df["has_humanities_group"] = uid_url_df["sohopathi_url"].map(lambda u: url_flags.get(u, (0, 0, 0))[1])
    uid_url_df["has_business_studies_group"] = uid_url_df["sohopathi_url"].map(lambda u: url_flags.get(u, (0, 0, 0))[2])
    uid_flags_df = uid_url_df[["institution_uid", "has_science_group", "has_humanities_group", "has_business_studies_group"]]

    df = pd.read_parquet(SRC_PARQUET)
    ssc = df[df["exam_type"].isin(["SSC", "Dakhil"])].copy()
    ssc = ssc.merge(uid_flags_df, on="institution_uid", how="left")
    for c in ["has_science_group", "has_humanities_group", "has_business_studies_group"]:
        ssc[c] = ssc[c].fillna(0).astype(int)

    # Place the 3 group columns right before target_ columns
    target_cols = [c for c in ssc.columns if c.startswith("target_")]
    other_cols = [c for c in ssc.columns if not c.startswith("target_") and c not in ("has_science_group", "has_humanities_group", "has_business_studies_group")]
    ssc = ssc[other_cols + ["has_science_group", "has_humanities_group", "has_business_studies_group"] + target_cols]

    ssc = ssc.sort_values(["exam_type", "year", "division", "district", "eiin"]).reset_index(drop=True)

    print(f"SSC + Dakhil (Madrasah) rows: {len(ssc):,}, columns: {len(ssc.columns)}")

    xlsx_path = os.path.join(OUT_DIR, "ssc_prediction_dataset_formatted.xlsx")
    final_xlsx_path = os.path.join(OUT_DIR, "ssc_prediction_dataset.xlsx")
    csv_path = os.path.join(OUT_DIR, "ssc_prediction_dataset.csv")
    pq_path = os.path.join(OUT_DIR, "ssc_prediction_dataset.parquet")

    ssc.to_parquet(pq_path, index=False)
    ssc.to_csv(csv_path, index=False, encoding="utf-8-sig")

    print(f"Writing formatted single-sheet Excel workbook to {xlsx_path}...")
    with pd.ExcelWriter(xlsx_path, engine="xlsxwriter") as writer:
        sheet_name = "SSC_Prediction_Dataset"
        ssc.to_excel(writer, sheet_name=sheet_name, index=False, startrow=1, header=False)

        wb = writer.book
        ws = writer.sheets[sheet_name]

        header_fmt = wb.add_format({
            "bold": True,
            "font_name": "Calibri",
            "font_size": 11,
            "align": "left",
            "valign": "vcenter",
            "bottom": 1,
        })

        ws.set_row(0, 22)
        ws.freeze_panes(1, 0)
        ws.autofilter(0, 0, len(ssc), len(ssc.columns) - 1)

        sample = ssc.head(2000)
        for col_idx, col_name in enumerate(ssc.columns):
            ws.write(0, col_idx, col_name, header_fmt)

            # Fit both full header text and content cleanly
            max_data_len = sample[col_name].astype(str).str.len().max() if len(sample) > 0 else 0
            if pd.isna(max_data_len):
                max_data_len = 0
            col_width = max(len(col_name) + 3, min(int(max_data_len) + 2, 50))
            ws.set_column(col_idx, col_idx, col_width)

    print(f"Done in {time.time()-t0:.1f}s!")
    print(f"  Excel: {xlsx_path} ({os.path.getsize(xlsx_path)/(1024*1024):.2f} MB)")
    try:
        os.replace(xlsx_path, final_xlsx_path)
        print(f"  Replaced {final_xlsx_path} cleanly.")
    except PermissionError:
        print(f"  Note: {final_xlsx_path} is open in Excel, so formatted file was saved as {xlsx_path}.")

if __name__ == "__main__":
    main()
