#!/usr/bin/env python3
"""Fetch pub-verified interior candidate photos from Bing Images for the remaining missing pubs
and build labeled 4x3 contact sheets inside the active workspace for visual carpet verification.
"""

from __future__ import annotations

import concurrent.futures
import csv
import html
import io
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
MISSING_CSV = ROOT / "data" / "carpets-missing.csv"
OUT_DIR = Path("/home/joss/.t3/scratch/2026-11-21-can-you-look-at-my-1c86dee5/bing-sheets")
OUT_DIR.mkdir(parents=True, exist_ok=True)

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)

BLOCKED_DOMAINS = (
    "bbc.com",
    "bbc.co.uk",
    "ladbible.com",
    "theguardian.com",
    "independent.co.uk",
    "dailymail.co.uk",
    "dailystar.co.uk",
    "thesun.co.uk",
    "mirror.co.uk",
    "express.co.uk",
    "metro.co.uk",
    "standard.co.uk",
    "timeout.com",
    "buzzfeed.com",
    "boredpanda.com",
    "sharecast.com",
    "shutterstock.com",
    "alamy.com",
    "gettyimages.",
    "istockphoto.com",
    "dreamstime.com",
    "123rf.com",
)


def norm(s: str) -> str:
    s = html.unescape(s or "").lower().replace("’", "'").replace("‘", "'").replace("&", " and ")
    s = re.sub(r"'s\b", "s", s).replace("'", "")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def matches_this_pub(pub: dict, text: str) -> bool:
    tn = norm(text)
    pn = norm(pub["name"].split(",", 1)[0])
    pn_no_the = pn[4:] if pn.startswith("the ") else pn
    pt = norm(pub["town"])
    if len(pn_no_the) < 4:
        return False
    has_name = f" {pn_no_the} " in f" {tn} "
    if not has_name:
        return False
    # For short/common pub names, require town too
    if len(pn_no_the) < 10 and pt and len(pt) >= 3:
        return f" {pt} " in f" {tn} "
    return True


def fetch_candidates_for_pub(pub: dict) -> dict | None:
    ref = pub["ref"]
    q_name = pub["name"].split(",", 1)[0].strip()
    queries = [
        f'"{q_name}" {pub["town"]} wetherspoons interior',
        f'"{q_name}" {pub["town"]} wetherspoon inside',
    ]

    candidates: list[dict] = []
    seen_murls: set[str] = set()

    for q in queries:
        if len(candidates) >= 12:
            break
        url = f"https://www.bing.com/images/search?q={urllib.parse.quote(q)}&form=HDRSC3"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-GB,en;q=0.9"})
            h = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", errors="replace")
        except Exception:
            continue

        cards = re.findall(r'm="(\{&quot;[^"]*&quot;murl&quot;:[^"]*\})"', h)
        for raw_c in cards[:28]:
            if len(candidates) >= 12:
                break
            try:
                obj = json.loads(html.unescape(raw_c))
            except Exception:
                continue
            murl = str(obj.get("murl") or "").strip()
            purl = str(obj.get("purl") or "").strip()
            title = html.unescape(str(obj.get("t") or "")).strip()
            if not murl or not purl or murl in seen_murls:
                continue
            host = urllib.parse.urlparse(purl).netloc.lower().removeprefix("www.")
            if any(b in host for b in BLOCKED_DOMAINS):
                continue
            combined = f"{title} {urllib.parse.unquote(purl).replace('-', ' ').replace('_', ' ')}"
            if not matches_this_pub(pub, combined):
                continue
            seen_murls.add(murl)
            candidates.append(
                {
                    "murl": murl,
                    "purl": purl,
                    "host": host,
                    "title": title or f"{pub['name']} ({pub['town']})",
                }
            )

    if not candidates:
        return None

    thumbs: list[tuple[int, Image.Image]] = []
    photos_map: dict[str, dict] = {}
    idx_num = 0
    for cand in candidates:
        try:
            req = urllib.request.Request(cand["murl"], headers={"User-Agent": UA, "Referer": cand["purl"]})
            raw = urllib.request.urlopen(req, timeout=10).read()
            if len(raw) < 4096:
                continue
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            if im.width < 220 or im.height < 180:
                continue
            idx_num += 1
            im.thumbnail((240, 240))
            cell = Image.new("RGB", (240, 240), (14, 18, 16))
            cell.paste(im, ((240 - im.width) // 2, (240 - im.height) // 2))
            d = ImageDraw.Draw(cell)
            d.rectangle([0, 0, 52, 24], fill=(0, 0, 0))
            d.text((7, 5), f"#{idx_num}", fill=(217, 255, 79))
            thumbs.append((idx_num, cell))
            photos_map[str(idx_num)] = cand
            if idx_num >= 12:
                break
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
        "sheetPath": str(sheet_path),
        "photos": photos_map,
    }


def main() -> None:
    with MISSING_CSV.open(encoding="utf-8") as f:
        missing = list(csv.DictReader(f))
    print(f"Fetching Bing interior candidates for {len(missing)} missing pubs...", flush=True)

    manifest: dict[str, dict] = {}
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(fetch_candidates_for_pub, p) for p in missing]
        for fut in concurrent.futures.as_completed(futs):
            done += 1
            res = fut.result()
            if res:
                manifest[res["ref"]] = res
            if done % 25 == 0 or done == len(missing):
                print(f"  progress: {done}/{len(missing)} (sheets built={len(manifest)})", flush=True)

    mpath = OUT_DIR / "manifest.json"
    mpath.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {mpath} with {len(manifest)} Bing interior contact sheets!")


if __name__ == "__main__":
    main()
