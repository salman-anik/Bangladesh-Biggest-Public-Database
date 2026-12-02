"""
02_collect_sohopathi_urls.py
Fetches all SSC/JSC institution URLs (tags 690, 689) from sohopathi.com WP REST API
into data_cache/sohopathi_urls.jsonl using async concurrent requests.
"""
import asyncio
import aiohttp
import json
import os
import time

OUT_FILE = "data_cache/sohopathi_urls.jsonl"
API_BASE = "https://www.sohopathi.com/wp-json/wp/v2/posts"

async def fetch_page(session, sem, page, retries=4):
    url = f"{API_BASE}?tags=690,689&per_page=100&page={page}&_fields=id,slug,title,link,categories,tags"
    for attempt in range(retries):
        async with sem:
            try:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=30)) as resp:
                    if resp.status == 200:
                        return await resp.json()
                    elif resp.status in (429, 500, 502, 503, 504):
                        await asyncio.sleep(1.5 * (attempt + 1))
                    else:
                        print(f"Page {page} status {resp.status}")
                        return []
            except Exception as e:
                if attempt == retries - 1:
                    print(f"Page {page} failed: {e}")
                await asyncio.sleep(1.0 * (attempt + 1))
    return []

async def main():
    t0 = time.time()
    os.makedirs("data_cache", exist_ok=True)
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    connector = aiohttp.TCPConnector(limit=20)
    async with aiohttp.ClientSession(headers=headers, connector=connector) as session:
        async with session.get(f"{API_BASE}?tags=690,689&per_page=1&_fields=id") as resp:
            total = int(resp.headers.get("X-WP-Total", 0))
            total_pages = (total + 99) // 100
        print(f"Total SSC/JSC posts: {total}, pages to fetch: {total_pages}")

        sem = asyncio.Semaphore(15)
        tasks = [fetch_page(session, sem, p) for p in range(1, total_pages + 1)]
        all_items = []
        done = 0
        for coro in asyncio.as_completed(tasks):
            items = await coro
            all_items.extend(items)
            done += 1
            if done % 50 == 0 or done == total_pages:
                print(f"Fetched {done}/{total_pages} API pages ({len(all_items)} records)...")

    # Deduplicate by id
    seen = {}
    for item in all_items:
        seen[item["id"]] = item

    with open(OUT_FILE, "w", encoding="utf-8") as fp:
        for item in seen.values():
            fp.write(json.dumps({
                "id": item["id"],
                "slug": item["slug"],
                "title": item["title"]["rendered"] if isinstance(item.get("title"), dict) else item.get("title"),
                "link": item["link"],
                "categories": item.get("categories", []),
                "tags": item.get("tags", []),
            }, ensure_ascii=False) + "\n")

    print(f"Saved {len(seen):,} unique institution URLs to {OUT_FILE} in {time.time()-t0:.1f}s")

if __name__ == "__main__":
    asyncio.run(main())
