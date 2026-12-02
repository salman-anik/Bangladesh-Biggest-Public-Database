"""
09_collect_more_institutes.py
1. Collects all remaining HSC, College, Technical College, Technical School,
   Alim/Fazil Madrasah, Medical College, and University URLs from sohopathi.com
   not already in data_cache/sohopathi_done_urls.txt.
2. Scrapes:
   - All exam result tables (HSC, Alim, SSC, JSC, Dakhil, JDC, etc.)
   - Annual Student / Teacher / Employee / Student:Teacher Ratio tables
   - Admission Seats & Min GPA tables (Session, Shift, Version, Group, Min GPA, Seats)
   - Rich metadata (established date, recognition, shift, medium, groups offered)
"""
import asyncio
import aiohttp
import json
import os
import re
import time
from bs4 import BeautifulSoup

API_BASE = "https://www.sohopathi.com/wp-json/wp/v2/posts"
DONE_SSC_FILE = "data_cache/sohopathi_done_urls.txt"
MORE_URLS_FILE = "data_cache/sohopathi_more_urls.jsonl"
MORE_RES_FILE = "data_cache/sohopathi_more_results.jsonl"
MORE_DONE_FILE = "data_cache/sohopathi_more_done.txt"

CONCURRENCY = 25

def clean_int(s):
    if not s:
        return None
    s = re.sub(r"[^\d]", "", s)
    return int(s) if s else None

def clean_float(s):
    if not s:
        return None
    s = s.replace("%", "").replace(",", "").strip()
    if s in ("-", "", "N/A", "na"):
        return None
    try:
        return float(s)
    except ValueError:
        return None

def parse_rich_page(html, url, title):
    soup = BeautifulSoup(html, "lxml")

    # EIIN
    eiin = None
    m = re.search(r"EIIN\s*(?:Number|No|:)?\s*</[^>]+>\s*<[^>]+>\s*(\d{5,6})", html, re.I)
    if not m:
        m = re.search(r"EIIN[^0-9]{0,40}(\d{6})", html, re.I)
    if m:
        eiin = m.group(1).strip()

    est = None
    m_est = re.search(r"Established[^0-9]{0,40}((?:18|19|20)\d{2})", html, re.I)
    if m_est:
        est = m_est.group(1)

    results = []
    admission_seats = []
    annual_stats = []
    board_found = None

    for tbl in soup.find_all("table"):
        rows = tbl.find_all("tr")
        if not rows:
            continue
        headers = [th.get_text(strip=True).lower() for th in rows[0].find_all(["th", "td"])]

        # 1. Exam result table
        if "year" in headers and "appeared" in headers:
            exam_type = "UNKNOWN"
            prev_vals = [x.get_text(strip=True) for x in tbl.find_all_previous(class_="summary-heading-item-value", limit=4)]
            for v in prev_vals:
                if not re.match(r"^\d{4}\s*-\s*\d{4}$", v) and v:
                    exam_type = v
                    break

            for r in rows[1:]:
                cols = [td.get_text(strip=True) for td in r.find_all(["th", "td"])]
                if not cols or cols[0].lower() == "total":
                    continue
                yr = clean_int(cols[0])
                if not yr or yr < 1990 or yr > 2030:
                    continue
                board = cols[1] if len(cols) > 1 else None
                if board and not board_found:
                    board_found = board
                results.append({
                    "exam_type": exam_type,
                    "year": yr,
                    "board": board,
                    "appeared": clean_int(cols[2]) if len(cols) > 2 else None,
                    "passed": clean_int(cols[3]) if len(cols) > 3 else None,
                    "failed": clean_int(cols[4]) if len(cols) > 4 else None,
                    "gpa5_count": clean_int(cols[5]) if len(cols) > 5 else None,
                    "pass_rate": clean_float(cols[6]) if len(cols) > 6 else None,
                    "gpa5_rate": clean_float(cols[7]) if len(cols) > 7 else None,
                    "national_rank": clean_int(cols[8]) if len(cols) > 8 else None,
                    "board_rank": clean_int(cols[9]) if len(cols) > 9 else None,
                    "district_rank": clean_int(cols[10]) if len(cols) > 10 else None,
                })

        # 2. Admission seats table
        elif "session" in headers and "seats" in headers:
            for r in rows[1:]:
                cols = [td.get_text(strip=True) for td in r.find_all(["th", "td"])]
                if len(cols) >= 7:
                    admission_seats.append({
                        "session": cols[0],
                        "shift": cols[1],
                        "version": cols[2],
                        "group_name": cols[3],
                        "min_gpa": clean_float(cols[4]),
                        "own_gpa": clean_float(cols[5]),
                        "seats": clean_int(cols[6]),
                    })

        # 3. Annual Teacher / Employee / Student table
        elif "year" in headers and "teacher" in headers and "student" in headers:
            for r in rows[1:]:
                cols = [td.get_text(strip=True) for td in r.find_all(["th", "td"])]
                if len(cols) >= 4:
                    yr = clean_int(cols[0])
                    if yr:
                        annual_stats.append({
                            "year": yr,
                            "teachers": clean_int(cols[1]),
                            "employees": clean_int(cols[2]),
                            "students": clean_int(cols[3]),
                            "student_teacher_ratio": cols[4] if len(cols) > 4 else None,
                        })

    return {
        "url": url,
        "title": title,
        "eiin": eiin,
        "board": board_found,
        "established_year": est,
        "results": results,
        "admission_seats": admission_seats,
        "annual_stats": annual_stats,
    }

async def fetch_api_query(session, sem, query):
    items = []
    async with session.get(f"{API_BASE}?{query}&per_page=1&_fields=id", timeout=aiohttp.ClientTimeout(total=20)) as r:
        total = int(r.headers.get("X-WP-Total", 0))
        pages = (total + 99) // 100
    print(f"Query [{query}]: {total} items ({pages} pages)", flush=True)

    async def get_p(p):
        url = f"{API_BASE}?{query}&per_page=100&page={p}&_fields=id,slug,title,link,categories,tags"
        for att in range(3):
            async with sem:
                try:
                    async with session.get(url, timeout=aiohttp.ClientTimeout(total=25)) as resp:
                        if resp.status == 200:
                            return await resp.json()
                        await asyncio.sleep(1.5 * (att + 1))
                except Exception:
                    await asyncio.sleep(1.0 * (att + 1))
        return []

    res = await asyncio.gather(*[get_p(p) for p in range(1, pages + 1)])
    for chunk in res:
        items.extend(chunk)
    return items

async def fetch_one_page(session, sem, item, retries=3):
    url = item["link"]
    for att in range(retries):
        async with sem:
            try:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=25)) as resp:
                    if resp.status == 200:
                        html = await resp.text(errors="ignore")
                        return parse_rich_page(html, url, item.get("title", ""))
                    elif resp.status in (429, 500, 502, 503, 504):
                        await asyncio.sleep(1.5 * (att + 1))
                    else:
                        return {"url": url, "title": item.get("title", ""), "eiin": None, "results": [], "admission_seats": [], "annual_stats": []}
            except Exception:
                await asyncio.sleep(1.0 * (att + 1))
    return None

async def main():
    t0 = time.time()
    os.makedirs("data_cache", exist_ok=True)
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    connector = aiohttp.TCPConnector(limit=CONCURRENCY)
    sem = asyncio.Semaphore(CONCURRENCY)

    existing_done = set()
    for f in (DONE_SSC_FILE, MORE_DONE_FILE):
        if os.path.exists(f):
            with open(f, "r", encoding="utf-8") as fp:
                existing_done.update(line.strip() for line in fp if line.strip())

    async with aiohttp.ClientSession(headers=headers, connector=connector) as session:
        queries = [
            "tags=691",                        # HSC (9,326)
            "categories=748,758,756,755,753,750,749",  # College, Tech College, Tech School, Alim, Fazil, Medical, Univ
        ]
        all_items = {}
        for q in queries:
            arr = await fetch_api_query(session, sem, q)
            for it in arr:
                link = it["link"]
                if link not in existing_done and link not in all_items:
                    all_items[link] = {
                        "id": it["id"],
                        "slug": it["slug"],
                        "title": it["title"]["rendered"] if isinstance(it.get("title"), dict) else it.get("title"),
                        "link": link,
                        "categories": it.get("categories", []),
                        "tags": it.get("tags", []),
                    }

        todo = list(all_items.values())
        print(f"New unique institutions to fetch (not in SSC/JSC batch): {len(todo):,}", flush=True)
        with open(MORE_URLS_FILE, "w", encoding="utf-8") as fp:
            for it in todo:
                fp.write(json.dumps(it, ensure_ascii=False) + "\n")

        if not todo:
            return

        out_fp = open(MORE_RES_FILE, "a", encoding="utf-8")
        done_fp = open(MORE_DONE_FILE, "a", encoding="utf-8")
        completed = 0
        batch_size = 300
        for i in range(0, len(todo), batch_size):
            chunk = todo[i:i + batch_size]
            res_list = await asyncio.gather(*[fetch_one_page(session, sem, it) for it in chunk])
            for rec in res_list:
                if rec:
                    out_fp.write(json.dumps(rec, ensure_ascii=False) + "\n")
                    done_fp.write(rec["url"] + "\n")
                    completed += 1
            out_fp.flush()
            done_fp.flush()
            elapsed = time.time() - t0
            rate = completed / elapsed if elapsed > 0 else 0
            print(f"Progress: {completed:,}/{len(todo):,} | {rate:.1f} pages/s", flush=True)
        out_fp.close()
        done_fp.close()
    print(f"Finished {completed:,} additional institutions in {time.time()-t0:.1f}s!", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
