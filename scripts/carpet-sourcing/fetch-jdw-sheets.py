#!/usr/bin/env python3
"""Fetch official gallery photos from jdwetherspoon.com for missing pubs and build contact sheets.

Outputs:
  - /tmp/jdw-sheets/sheet_<ref>.jpg   4x3 labeled contact sheets for visual carpet selection
  - /tmp/jdw-sheets/manifest.json     Mapping of ref -> {name, town, pageUrl, sheetPath, photos: {num: url}}
"""

from __future__ import annotations

import concurrent.futures
import csv
import io
import json
import re
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
MISSING_CSV = ROOT / "data" / "carpets-missing.csv"
OUT_DIR = Path("/tmp/jdw-sheets")
OUT_DIR.mkdir(parents=True, exist_ok=True)

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36"


def fetch_text(url: str, timeout: int = 15) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", errors="replace")


def fetch_bytes(url: str, timeout: int = 15) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def norm(s: str) -> str:
    s = s.lower().replace("’", "'").replace("‘", "'").replace("&", " and ")
    s = re.sub(r"'s\b", "s", s).replace("'", "")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def match_sitemap_url(pub: dict, slug_map: list[tuple[str, str]]) -> str | None:
    pn = norm(pub["name"].split(",", 1)[0])
    pn_no_the = pn[4:] if pn.startswith("the ") else pn
    pt = norm(pub["town"])
    # 1. Both name and town in slug
    for slug_norm, url in slug_map:
        if f" {pn_no_the} " in f" {slug_norm} " and pt and f" {pt} " in f" {slug_norm} ":
            return url
    # 2. Exact unique name in slug
    hits = [url for slug_norm, url in slug_map if f" {pn_no_the} " in f" {slug_norm} "]
    if len(hits) == 1:
        return hits[0]
    # 3. Fallback: try full name with locality
    full_n = norm(pub["name"])
    full_no_the = full_n[4:] if full_n.startswith("the ") else full_n
    for slug_norm, url in slug_map:
        if f" {full_no_the} " in f" {slug_norm} ":
            return url
    return None


def build_sheet_for_pub(pub: dict, page_url: str) -> dict | None:
    ref = pub["ref"]
    try:
        h = fetch_text(page_url, timeout=15)
    except Exception:
        return None

    # Find all gallery photos for this venueRef (e.g. /1345_1-800x748.jpg or /6390_51-800x748.jpg)
    pat = rf'https://www\.jdwetherspoon\.com/wp-content/uploads/[^"\'\s]+/{re.escape(ref)}_(\d+)(?:-(\d+)x(\d+))?\.(?:jpg|jpeg|png)'
    by_num: dict[int, tuple[int, str]] = {}
    for m in re.finditer(pat, h, re.I):
        url = m.group(0)
        num = int(m.group(1))
        w = int(m.group(2)) if m.group(2) else 1600
        # Prefer 800px size (fast & crisp) over 300px thumbnails or 22MB raws; fallback to full if no 800
        prio = 3 if 700 <= w <= 1200 else (2 if w > 1200 else 1)
        prev = by_num.get(num)
        if prev is None or prio > prev[0]:
            by_num[num] = (prio, url)

    if not by_num:
        return None

    ordered_nums = sorted(by_num.keys())[:12]
    photos_map: dict[str, str] = {}
    thumbs: list[tuple[int, Image.Image]] = []

    for num in ordered_nums:
        img_url = by_num[num][1]
        try:
            raw = fetch_bytes(img_url, timeout=15)
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            im.thumbnail((240, 240))
            # Pad to 240x240 cell
            cell = Image.new("RGB", (240, 240), (14, 18, 16))
            cell.paste(im, ((240 - im.width) // 2, (240 - im.height) // 2))
            d = ImageDraw.Draw(cell)
            d.rectangle([0, 0, 56, 24], fill=(0, 0, 0))
            d.text((7, 5), f"#{num}", fill=(217, 255, 79))
            thumbs.append((num, cell))
            photos_map[str(num)] = img_url
        except Exception:
            continue

    if not thumbs:
        return None

    cols = 4
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 240, rows * 240), (14, 18, 16))
    for i, (_, cell) in enumerate(thumbs):
        sheet.paste(cell, ((i % cols) * 240, (i // cols) * 240))

    sheet_path = OUT_DIR / f"sheet_{ref}.jpg"
    sheet.save(sheet_path, format="JPEG", quality=80)
    return {
        "ref": ref,
        "name": pub["name"],
        "town": pub["town"],
        "pageUrl": page_url,
        "sheetPath": str(sheet_path),
        "photos": photos_map,
    }


def main() -> None:
    with MISSING_CSV.open(encoding="utf-8") as f:
        missing = list(csv.DictReader(f))

    sm = fetch_text("https://www.jdwetherspoon.com/pubs-sitemap.xml")
    locs = re.findall(r"<loc>(https://www\.jdwetherspoon\.com/pubs/[^<]+)</loc>", sm)
    slug_map = [(norm(u.rstrip("/").rsplit("/", 1)[-1]), u) for u in locs]
    print(f"Loaded {len(locs)} official pub URLs from jdwetherspoon.com sitemap")

    matched_pairs: list[tuple[dict, str]] = []
    for pub in missing:
        u = match_sitemap_url(pub, slug_map)
        if u:
            matched_pairs.append((pub, u))
    print(f"Matched {len(matched_pairs)}/{len(missing)} missing pubs to official jdwetherspoon.com pages")

    manifest: dict[str, dict] = {}
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(build_sheet_for_pub, pub, url) for pub, url in matched_pairs]
        for fut in concurrent.futures.as_completed(futs):
            done += 1
            res = fut.result()
            if res:
                manifest[res["ref"]] = res
            if done % 50 == 0 or done == len(matched_pairs):
                print(f"  progress: {done}/{len(matched_pairs)} (sheets built={len(manifest)})", flush=True)

    mpath = OUT_DIR / "manifest.json"
    mpath.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {mpath} with {len(manifest)} contact sheets!")


if __name__ == "__main__":
    main()
