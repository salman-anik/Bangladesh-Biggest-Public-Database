"""
03_fetch_ssc_jsc_results.py
Concurrently fetches all 32,454 SSC/JSC institution pages from sohopathi.com,
parses EIIN, Board, and all exam result tables (JSC, JDC, SSC, Dakhil, HSC, Alim, etc.),
and writes results incrementally to data_cache/sohopathi_results.jsonl (resumable).
"""
import asyncio
import aiohttp
import json
import os
import re
import time
from bs4 import BeautifulSoup

URLS_FILE = "data_cache/sohopathi_urls.jsonl"
OUT_FILE = "data_cache/sohopathi_results.jsonl"
DONE_FILE = "data_cache/sohopathi_done_urls.txt"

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

def parse_page(html, url, title):
    soup = BeautifulSoup(html, "lxml")

    # Extract EIIN
    eiin = None
    m = re.search(r"EIIN\s*(?:Number|No|:)?\s*</[^>]+>\s*<[^>]+>\s*(\d{5,6})", html, re.I)
    if not m:
        m = re.search(r"EIIN[^0-9]{0,40}(\d{6})", html, re.I)
    if m:
        eiin = m.group(1).strip()

    # Extract established year if present
    est = None
    m_est = re.search(r"Established[^0-9]{0,40}((?:18|19|20)\d{2})", html, re.I)
    if m_est:
        est = m_est.group(1)

    results = []
    board_found = None

    for tbl in soup.find_all("table"):
        rows = tbl.find_all("tr")
        if not rows:
            continue
        headers = [th.get_text(strip=True).lower() for th in rows[0].find_all(["th", "td"])]
        if "year" not in headers or "appeared" not in headers:
            continue

        # Identify exam type from preceding summary-heading-item-value elements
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

    return {
        "url": url,
        "title": title,
        "eiin": eiin,
        "board": board_found,
        "established_year": est,
        "results": results,
    }

async def fetch_one(session, sem, item, retries=3):
    url = item["link"]
    for attempt in range(retries):
        async with sem:
            try:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=25)) as resp:
                    if resp.status == 200:
                        html = await resp.text(errors="ignore")
                        return parse_page(html, url, item.get("title", ""))
                    elif resp.status in (429, 500, 502, 503, 504):
                        await asyncio.sleep(1.5 * (attempt + 1))
                    else:
                        return {"url": url, "title": item.get("title", ""), "eiin": None, "board": None, "established_year": None, "results": [], "error": f"HTTP {resp.status}"}
            except Exception as e:
                if attempt == retries - 1:
                    return {"url": url, "title": item.get("title", ""), "eiin": None, "board": None, "established_year": None, "results": [], "error": str(e)}
                await asyncio.sleep(1.0 * (attempt + 1))
    return None

async def main():
    t0 = time.time()
    done_urls = set()
    if os.path.exists(DONE_FILE):
        with open(DONE_FILE, "r", encoding="utf-8") as fp:
            done_urls = set(line.strip() for line in fp if line.strip())

    items = []
    with open(URLS_FILE, "r", encoding="utf-8") as fp:
        for line in fp:
            obj = json.loads(line)
            if obj["link"] not in done_urls:
                items.append(obj)

    print(f"Already done: {len(done_urls):,}. Remaining to fetch: {len(items):,}", flush=True)
    if not items:
        print("Nothing left to fetch!", flush=True)
        return

    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    connector = aiohttp.TCPConnector(limit=CONCURRENCY)
    sem = asyncio.Semaphore(CONCURRENCY)

    out_fp = open(OUT_FILE, "a", encoding="utf-8")
    done_fp = open(DONE_FILE, "a", encoding="utf-8")

    completed = 0
    with_results = 0
    batch_size = 500

    async with aiohttp.ClientSession(headers=headers, connector=connector) as session:
        for i in range(0, len(items), batch_size):
            chunk = items[i:i + batch_size]
            tasks = [fetch_one(session, sem, it) for it in chunk]
            res_list = await asyncio.gather(*tasks)
            for rec in res_list:
                if rec:
                    out_fp.write(json.dumps(rec, ensure_ascii=False) + "\n")
                    done_fp.write(rec["url"] + "\n")
                    completed += 1
                    if rec.get("results"):
                        with_results += 1
            out_fp.flush()
            done_fp.flush()
            elapsed = time.time() - t0
            rate = completed / elapsed if elapsed > 0 else 0
            eta = (len(items) - completed) / rate if rate > 0 else 0
            print(f"Progress: {completed:,}/{len(items):,} ({with_results:,} with results) | {rate:.1f} pages/s | ETA: {eta/60:.1f} min", flush=True)

    out_fp.close()
    done_fp.close()
    print(f"Finished {completed:,} pages in {time.time()-t0:.1f}s!", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
