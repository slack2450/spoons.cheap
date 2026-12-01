#!/usr/bin/env python3
"""Final sweep for the last 28 missing pubs:
1. Recover any already-fetched posts in carpets-db.json's unmatchedPosts (spelling variants)
2. Build broader Bing Images contact sheets (pub / wetherspoons / tripadvisor / carpet) for the rest
"""

from __future__ import annotations

import concurrent.futures
import csv
import hashlib
import html
import io
import json
import re
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
DB_PATH = ROOT / "data" / "carpets-db.json"
IMG_DIR = ROOT / "data" / "carpet-images"
MISSING_CSV = ROOT / "data" / "carpets-missing.csv"
OUT_DIR = Path("/home/joss/.t3/scratch/2026-11-21-can-you-look-at-my-1c86dee5/final28-sheets")
OUT_DIR.mkdir(parents=True, exist_ok=True)

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)

# Explicit spelling-variant patterns from our own unmatchedPosts queue
UNMATCHED_RULES: list[tuple[str, list[str]]] = [
    ("559", ["van dyke forum", "van dyck forum"]),
    ("6583", ["the beehive", "beehive gatwick"]),
    ("238", ["the sun, in redhill", "the sun, redhill", "sun redhill"]),
    ("656", ["brightwater", "bright water"]),
    ("6907", ["wg grace", "w g grace", "w.g. grace"]),
    ("456", ["robert fitzharding", "fitzharding"]),
    ("7649", ["star light", "starlight"]),
    ("2173", ["goodman's field", "goodmans field"]),
    ("2145", ["bear and ragged", "bear & ragged"]),
    ("1204", ["robert the bruce"]),
    ("750", ["ivor davies"]),
    ("6428", ["mount stuart"]),
    ("302", ["tanners hall"]),
    ("7923", ["conister arms"]),
    ("1017", ["observatory"]),
    ("7609", ["sanctuary bar"]),
    ("2936", ["navigator"]),
    ("2809", ["great central"]),
    ("2422", ["gold cape"]),
    ("7905", ["luther"]),
    ("154", ["nonsuch"]),
    ("4469", ["william morris"]),
    ("479", ["oxted inn"]),
    ("1249", ["julian huxley"]),
    ("6256", ["denmead queen"]),
    ("1795", ["henry bessemer"]),
    ("5731", ["ivy house"]),
    ("609", ["kingswood colliers"]),
]

BLOCKED_DOMAINS = (
    "bbc.com", "bbc.co.uk", "ladbible.com", "theguardian.com", "independent.co.uk",
    "dailymail.co.uk", "dailystar.co.uk", "thesun.co.uk", "mirror.co.uk",
    "express.co.uk", "metro.co.uk", "standard.co.uk", "timeout.com",
    "buzzfeed.com", "boredpanda.com", "sharecast.com", "shutterstock.com",
    "alamy.com", "gettyimages.", "istockphoto.com", "dreamstime.com", "123rf.com",
)


def compute_dhash(img: Image.Image) -> int:
    gray = ImageOps.exif_transpose(img).convert("L").resize((9, 8), Image.Resampling.LANCZOS)
    px = list(gray.getdata())
    bits = 0
    for row in range(8):
        base = row * 9
        for col in range(8):
            bits = (bits << 1) | (1 if px[base + col] > px[base + col + 1] else 0)
    return bits


def norm(s: str) -> str:
    s = html.unescape(s or "").lower().replace("’", "'").replace("‘", "'").replace("&", " and ")
    s = re.sub(r"'s\b", "s", s).replace("'", "")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def download_photo(ref: str, pid_slug: str, url: str, referer: str | None = None) -> dict | None:
    pub_dir = IMG_DIR / ref
    pub_dir.mkdir(parents=True, exist_ok=True)
    out_path = pub_dir / f"{pid_slug}.jpg"
    try:
        hdrs = {"User-Agent": UA}
        if referer:
            hdrs["Referer"] = referer
        raw = urllib.request.urlopen(urllib.request.Request(url, headers=hdrs), timeout=15).read()
        if len(raw) < 2048:
            return None
        with Image.open(io.BytesIO(raw)) as im:
            im.verify()
        with Image.open(io.BytesIO(raw)) as im:
            w, h = im.size
            if w < 180 or h < 180:
                return None
            dh = compute_dhash(im)
        out_path.write_bytes(raw)
        return {
            "localPath": out_path.relative_to(ROOT).as_posix(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "dhash": f"{dh:016x}",
            "bytes": len(raw),
            "width": w,
            "height": h,
        }
    except Exception:
        return None


def fetch_broad_bing_sheet(pub: dict) -> dict | None:
    ref = pub["ref"]
    q_name = pub["name"].split(",", 1)[0].strip()
    town = pub["town"]
    queries = [
        f'"{q_name}" {town} carpet',
        f'"{q_name}" {town} wetherspoons',
        f'"{q_name}" {town} pub inside',
        f'site:tripadvisor.co.uk "{q_name}" {town}',
    ]
    cands: list[dict] = []
    seen: set[str] = set()
    pn_short = norm(q_name)
    pn_short = pn_short[4:] if pn_short.startswith("the ") else pn_short
    key_words = [w for w in pn_short.split() if len(w) >= 4]

    for q in queries:
        if len(cands) >= 16:
            break
        url = f"https://www.bing.com/images/search?q={urllib.parse.quote(q)}&form=HDRSC3"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-GB,en;q=0.9"})
            h = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", errors="replace")
        except Exception:
            continue
        cards = re.findall(r'm="(\{&quot;[^"]*&quot;murl&quot;:[^"]*\})"', h)
        for raw_c in cards[:25]:
            if len(cands) >= 16:
                break
            try:
                obj = json.loads(html.unescape(raw_c))
            except Exception:
                continue
            murl = str(obj.get("murl") or "").strip()
            purl = str(obj.get("purl") or "").strip()
            title = html.unescape(str(obj.get("t") or "")).strip()
            if not murl or not purl or murl in seen:
                continue
            host = urllib.parse.urlparse(purl).netloc.lower().removeprefix("www.")
            if any(b in host for b in BLOCKED_DOMAINS):
                continue
            comb = norm(f"{title} {urllib.parse.unquote(purl)}")
            # Require at least one distinctive pub keyword (or town + spoons)
            if key_words and not all(w in comb for w in key_words[:2]):
                continue
            seen.add(murl)
            cands.append({"murl": murl, "purl": purl, "host": host, "title": title or f"{q_name} ({town})"})

    thumbs: list[tuple[int, Image.Image]] = []
    photos_map: dict[str, dict] = {}
    idx_num = 0
    for cand in cands:
        try:
            raw = urllib.request.urlopen(
                urllib.request.Request(cand["murl"], headers={"User-Agent": UA, "Referer": cand["purl"]}),
                timeout=10,
            ).read()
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
    sp = OUT_DIR / f"sheet_{ref}.jpg"
    sheet.save(sp, format="JPEG", quality=80)
    return {"ref": ref, "name": pub["name"], "town": town, "sheetPath": str(sp), "photos": photos_map}


def main() -> None:
    db = json.loads(DB_PATH.read_text(encoding="utf-8"))
    pubs_by_ref = {p["ref"]: p for p in db["pubs"]}
    missing_refs = {p["ref"] for p in db["missingPubs"]}

    # Step 1: Recover spelling-variant matches from unmatchedPosts
    recovered = 0
    remaining_unmatched = []
    for u in db.get("unmatchedPosts", []):
        low_title = (u.get("title") or "").lower().replace("’", "'")
        matched_ref = None
        for ref, needles in UNMATCHED_RULES:
            if ref not in missing_refs:
                continue
            if any(nd in low_title for nd in needles):
                # Extra town check for short names like "sun", "observatory", "navigator", "ivy house"
                pub = pubs_by_ref[ref]
                if ref in ("238", "1017", "2936", "5731") and pub["town"].lower() not in low_title:
                    continue
                matched_ref = ref
                break
        if matched_ref and u.get("imageUrl"):
            slug = re.sub(r"[^a-zA-Z0-9._-]+", "_", u["id"])
            meta = download_photo(matched_ref, slug, u["imageUrl"], u.get("sourceUrl"))
            if meta:
                pub = pubs_by_ref[matched_ref]
                pub["photos"].append(
                    {
                        "id": u["id"],
                        "source": u["source"],
                        "imageUrl": u["imageUrl"],
                        "sourceUrl": u["sourceUrl"],
                        "author": u["author"],
                        "title": u["title"],
                        "date": u.get("date"),
                        "license": f"Recovered from {u['source']} (attribute author & link source)",
                        "matchConfidence": "recovered_variant",
                        **meta,
                    }
                )
                pub["photoCount"] = len(pub["photos"])
                recovered += 1
                print(f"Recovered from unmatchedPosts: {pub['name']} ({pub['town']}) <- {u['title']!r}")
                continue
        remaining_unmatched.append(u)

    db["unmatchedPosts"] = remaining_unmatched
    new_missing = [
        {"ref": p["ref"], "name": p["name"], "town": p["town"], "county": p.get("county", ""), "postcode": p.get("postcode", "")}
        for p in db["pubs"]
        if not p["photos"]
    ]
    covered = len(db["pubs"]) - len(new_missing)
    db["missingPubs"] = new_missing
    db["meta"]["coveredPubs"] = covered
    db["meta"]["missingPubs"] = len(new_missing)
    db["meta"]["coveragePct"] = round(covered / max(1, len(db["pubs"])) * 100, 1)
    db["meta"]["totalPhotos"] = sum(len(p["photos"]) for p in db["pubs"])
    db["meta"]["multiPhotoPubs"] = sum(1 for p in db["pubs"] if len(p["photos"]) >= 2)
    db["meta"]["totalImageBytes"] = sum(ph.get("bytes", 0) for p in db["pubs"] for ph in p["photos"])
    db["meta"]["downloadedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")

    DB_PATH.write_text(json.dumps(db, indent=2, ensure_ascii=False), encoding="utf-8")
    with MISSING_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["ref", "name", "town", "county", "postcode"])
        w.writeheader()
        w.writerows(new_missing)

    print(f"\nRecovered {recovered} photos from unmatchedPosts -> now {covered}/776 ({db['meta']['coveragePct']}%), {len(new_missing)} still missing!")

    # Step 2: Build broad Bing sheets for the remaining missing pubs
    manifest: dict[str, dict] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for res in ex.map(fetch_broad_bing_sheet, new_missing):
            if res:
                manifest[res["ref"]] = res

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Built {len(manifest)}/{len(new_missing)} broad Bing contact sheets in {OUT_DIR}")


if __name__ == "__main__":
    main()
