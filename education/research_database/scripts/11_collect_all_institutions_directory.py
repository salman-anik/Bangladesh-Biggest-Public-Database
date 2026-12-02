"""
11_collect_all_institutions_directory.py
Fetches the complete directory of all ~119,678 educational institutions in Bangladesh
from sohopathi.com WP-JSON API, merges with existing 40,972 institutions and 185 universities
in bangladesh_education_research.db, and exports a clean, arranged master directory
(`all_educational_institutions`) in Excel, CSV, JSONL, Parquet, and SQLite.
"""
import asyncio
import aiohttp
import html as html_lib
import json
import os
import re
import sqlite3
import time
import pandas as pd

API_BASE = "https://www.sohopathi.com/wp-json/wp/v2"
DB_PATH = "bangladesh_education_research.db"
CACHE_FILE = "data_cache/sohopathi_all_institutes_api.jsonl"
DATASET_DIR = "dataset"

def norm_name(s):
    if not s or not isinstance(s, str):
        return ""
    s = html_lib.unescape(s).upper()
    s = re.sub(r"[^A-Z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

async def fetch_tax(session, kind):
    res = {}
    page = 1
    while True:
        url = f"{API_BASE}/{kind}?per_page=100&page={page}"
        async with session.get(url, timeout=aiohttp.ClientTimeout(total=25)) as r:
            if r.status != 200:
                break
            arr = await r.json()
            if not arr:
                break
            for it in arr:
                res[it["id"]] = it["name"]
            total_pages = int(r.headers.get("X-WP-TotalPages", 1))
            if page >= total_pages:
                break
            page += 1
    return res

async def fetch_posts_page(session, sem, page, retries=4):
    url = f"{API_BASE}/posts?per_page=100&page={page}&_fields=id,slug,title,link,categories,tags"
    for att in range(retries):
        async with sem:
            try:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=30)) as r:
                    if r.status == 200:
                        return await r.json()
                    elif r.status in (429, 500, 502, 503, 504):
                        await asyncio.sleep(1.5 * (att + 1))
                    else:
                        return []
            except Exception:
                await asyncio.sleep(1.0 * (att + 1))
    return []

async def collect_api():
    t0 = time.time()
    os.makedirs("data_cache", exist_ok=True)
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    connector = aiohttp.TCPConnector(limit=20)

    async with aiohttp.ClientSession(headers=headers, connector=connector) as session:
        cat_map = await fetch_tax(session, "categories")
        tag_map = await fetch_tax(session, "tags")
        print(f"Loaded {len(cat_map)} categories and {len(tag_map)} tags.", flush=True)

        async with session.get(f"{API_BASE}/posts?per_page=1&_fields=id") as r:
            total = int(r.headers.get("X-WP-Total", 0))
            total_pages = (total + 99) // 100
        print(f"Total institutions on sohopathi.com: {total:,} ({total_pages} API pages)", flush=True)

        sem = asyncio.Semaphore(15)
        tasks = [fetch_posts_page(session, sem, p) for p in range(1, total_pages + 1)]
        all_items = {}
        done = 0
        for coro in asyncio.as_completed(tasks):
            arr = await coro
            for it in arr:
                all_items[it["id"]] = it
            done += 1
            if done % 150 == 0 or done == total_pages:
                print(f"API Progress: {done}/{total_pages} pages ({len(all_items):,} unique records)...", flush=True)

    with open(CACHE_FILE, "w", encoding="utf-8") as fp:
        for it in all_items.values():
            cats = [cat_map.get(c, str(c)) for c in it.get("categories", [])]
            tags = [tag_map.get(t, str(t)) for t in it.get("tags", [])]
            title = html_lib.unescape(it["title"]["rendered"] if isinstance(it.get("title"), dict) else (it.get("title") or "")).strip()
            fp.write(json.dumps({
                "wp_id": it["id"],
                "slug": it["slug"],
                "name": title,
                "url": it["link"],
                "categories": cats,
                "tags": tags,
            }, ensure_ascii=False) + "\n")
    print(f"Saved {len(all_items):,} API records in {time.time()-t0:.1f}s", flush=True)

def build_master_directory():
    t0 = time.time()
    conn = sqlite3.connect(DB_PATH)
    df_inst = pd.read_sql_query("""
        SELECT institution_uid, eiin, name, name_bn, institute_type, education_level,
               division, district, upazila, address, post_office, mobiles, email,
               management, is_mpo, institute_for_whom, geographical_position,
               area_status, board, established_year, sohopathi_url
        FROM institutions
    """, conn)
    df_univ = pd.read_sql_query("SELECT name, category, website, location, established FROM universities", conn)

    url_to_idx = {}
    name_to_idx = {}
    for idx, row in df_inst.iterrows():
        if row["sohopathi_url"]:
            url_to_idx[row["sohopathi_url"]] = idx
        nn = norm_name(row["name"])
        if nn:
            name_to_idx.setdefault(nn, []).append(idx)

    # Enrich existing rows with sohopathi categories/tags & add all remaining institutions
    cat_col = [""] * len(df_inst)
    tags_col = [""] * len(df_inst)
    extra_rows = []
    matched_url = 0
    matched_name = 0

    with open(CACHE_FILE, "r", encoding="utf-8") as fp:
        for line in fp:
            d = json.loads(line)
            u = d["url"]
            cats_str = ", ".join(d["categories"])
            tags_str = ", ".join(d["tags"])

            idx = url_to_idx.get(u)
            if idx is not None:
                matched_url += 1
                cat_col[idx] = cats_str
                tags_col[idx] = tags_str
                continue

            cands = name_to_idx.get(norm_name(d["name"]), [])
            if len(cands) == 1:
                matched_name += 1
                i0 = cands[0]
                if not cat_col[i0]:
                    cat_col[i0] = cats_str
                    tags_col[i0] = tags_str
                if not df_inst.at[i0, "sohopathi_url"]:
                    df_inst.at[i0, "sohopathi_url"] = u
                continue

            # New institution not in existing 40,972
            primary_cat = d["categories"][0] if d["categories"] else "Institute"
            extra_rows.append({
                "institution_uid": f"SOHO-WP-{d['wp_id']}",
                "eiin": None,
                "name": d["name"],
                "name_bn": None,
                "institute_type": primary_cat.upper(),
                "education_level": primary_cat,
                "division": None,
                "district": None,
                "upazila": None,
                "address": None,
                "post_office": None,
                "mobiles": None,
                "email": None,
                "management": None,
                "is_mpo": None,
                "institute_for_whom": None,
                "geographical_position": None,
                "area_status": None,
                "board": None,
                "established_year": None,
                "sohopathi_url": u,
                "sohopathi_categories": cats_str,
                "sohopathi_tags": tags_str,
            })

    df_inst["sohopathi_categories"] = cat_col
    df_inst["sohopathi_tags"] = tags_col

    df_extra = pd.DataFrame(extra_rows)
    df_all = pd.concat([df_inst, df_extra], ignore_index=True)

    # Also ensure any university from universities table not matched is included
    existing_names = set(df_all["name"].dropna().map(norm_name))
    univ_extra = []
    for _, urow in df_univ.iterrows():
        if norm_name(urow["name"]) not in existing_names:
            univ_extra.append({
                "institution_uid": f"UNIV-{len(univ_extra)+1}",
                "eiin": None,
                "name": urow["name"],
                "name_bn": None,
                "institute_type": f"{str(urow['category']).upper()} UNIVERSITY",
                "education_level": "University",
                "division": None,
                "district": None,
                "upazila": None,
                "address": urow["location"],
                "post_office": None,
                "mobiles": None,
                "email": None,
                "management": str(urow["category"]).upper(),
                "is_mpo": "NO",
                "institute_for_whom": "CO-EDUCATION",
                "geographical_position": None,
                "area_status": None,
                "board": "UGC",
                "established_year": urow["established"],
                "sohopathi_url": urow["website"],
                "sohopathi_categories": "University",
                "sohopathi_tags": str(urow["category"]),
            })
    if univ_extra:
        df_all = pd.concat([df_all, pd.DataFrame(univ_extra)], ignore_index=True)

    df_all = df_all.sort_values(["division", "district", "institute_type", "name"], na_position="last").reset_index(drop=True)
    print(f"Master directory built: {len(df_all):,} total institutions! (matched_url={matched_url:,}, matched_name={matched_name:,}, added_from_web={len(extra_rows):,}, univ_added={len(univ_extra)})", flush=True)

    df_all.to_sql("all_educational_institutions", conn, if_exists="replace", index=False)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_all_inst_type ON all_educational_institutions(institute_type);")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_all_inst_div_dist ON all_educational_institutions(division, district);")
    conn.commit()
    conn.close()

    # Export to dataset/
    pq_out = os.path.join(DATASET_DIR, "parquet", "all_educational_institutions.parquet")
    csv_out = os.path.join(DATASET_DIR, "csv", "all_educational_institutions.csv")
    json_out = os.path.join(DATASET_DIR, "json", "all_educational_institutions.jsonl")
    xlsx_out = os.path.join(DATASET_DIR, "excel", "all_educational_institutions.xlsx")

    df_all.to_parquet(pq_out, index=False)
    df_all.to_csv(csv_out, index=False, encoding="utf-8-sig")
    df_all.to_json(json_out, orient="records", lines=True, force_ascii=False)

    print(f"Writing Excel workbook {xlsx_out}...", flush=True)
    with pd.ExcelWriter(xlsx_out, engine="xlsxwriter") as writer:
        sheet = "All_Institutions"
        df_all.to_excel(writer, sheet_name=sheet, index=False, startrow=1, header=False)
        wb = writer.book
        ws = writer.sheets[sheet]
        h_fmt = wb.add_format({"bold": True, "font_name": "Calibri", "font_size": 11, "align": "left", "valign": "vcenter", "bottom": 1})
        ws.set_row(0, 22)
        ws.freeze_panes(1, 0)
        ws.autofilter(0, 0, len(df_all), len(df_all.columns) - 1)
        sample = df_all.head(1000)
        for ci, cn in enumerate(df_all.columns):
            ws.write(0, ci, cn, h_fmt)
            ml = sample[cn].astype(str).str.len().max() if len(sample) > 0 else 0
            if pd.isna(ml): ml = 0
            ws.set_column(ci, ci, max(len(cn) + 3, min(int(ml) + 2, 45)))

    print(f"Exported all formats in {time.time()-t0:.1f}s!", flush=True)

if __name__ == "__main__":
    if not os.path.exists(CACHE_FILE):
        asyncio.run(collect_api())
    build_master_directory()
