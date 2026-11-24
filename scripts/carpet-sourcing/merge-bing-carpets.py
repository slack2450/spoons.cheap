#!/usr/bin/env python3
"""Download and merge visually-verified Bing interior carpet photos into data/carpets-db.json."""

from __future__ import annotations

import concurrent.futures
import csv
import hashlib
import io
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
DB_PATH = ROOT / "data" / "carpets-db.json"
IMG_DIR = ROOT / "data" / "carpet-images"
MISSING_CSV = ROOT / "data" / "carpets-missing.csv"
SHEETS_DIR = Path("/home/joss/.t3/scratch/2026-11-21-can-you-look-at-my-1c86dee5/bing-sheets")
MANIFEST_PATH = SHEETS_DIR / "manifest.json"
SELECTED_PATH = SHEETS_DIR / "selected.json"

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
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


def download_one(ref: str, num: int, cand: dict) -> tuple[str, int, dict | None]:
    pub_dir = IMG_DIR / ref
    pub_dir.mkdir(parents=True, exist_ok=True)
    out_path = pub_dir / f"bingint_{ref}_{num}.jpg"
    try:
        if out_path.exists() and out_path.stat().st_size > 1024:
            raw = out_path.read_bytes()
        else:
            req = urllib.request.Request(cand["murl"], headers={"User-Agent": UA, "Referer": cand["purl"]})
            raw = urllib.request.urlopen(req, timeout=15).read()
            out_path.write_bytes(raw)
        with Image.open(io.BytesIO(raw)) as im:
            w, h = im.size
            dh = compute_dhash(im)
        sha = hashlib.sha256(raw).hexdigest()
        return ref, num, {
            "localPath": out_path.relative_to(ROOT).as_posix(),
            "sha256": sha,
            "dhash": f"{dh:016x}",
            "bytes": len(raw),
            "width": w,
            "height": h,
        }
    except Exception:
        return ref, num, None


def main() -> None:
    db = json.loads(DB_PATH.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    selected = json.loads(SELECTED_PATH.read_text(encoding="utf-8"))

    tasks: list[tuple[str, int, dict]] = []
    for ref, nums in selected.items():
        m = manifest.get(ref)
        if not m:
            continue
        for num in nums:
            cand = m["photos"].get(str(num))
            if cand:
                tasks.append((ref, int(num), cand))

    print(f"Downloading {len(tasks)} visually-verified Bing interior carpet photos...")
    by_ref: dict[str, list[tuple[int, dict, dict]]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(download_one, r, n, c): c for r, n, c in tasks}
        for fut in concurrent.futures.as_completed(futs):
            cand = futs[fut]
            ref, num, meta = fut.result()
            if meta:
                by_ref.setdefault(ref, []).append((num, cand, meta))

    added_photos = 0
    newly_covered = 0
    missing_pubs: list[dict] = []
    total_photos = 0
    multi_photo_pubs = 0
    total_bytes = 0

    for pub in db["pubs"]:
        ref = pub["ref"]
        had_before = len(pub["photos"]) > 0
        existing_ids = {ph["id"] for ph in pub["photos"]}
        existing_shas = {ph.get("sha256") for ph in pub["photos"] if ph.get("sha256")}

        for num, cand, meta in sorted(by_ref.get(ref, []), key=lambda x: x[0]):
            pid = f"bingint:{ref}_{num}"
            if pid in existing_ids or meta["sha256"] in existing_shas:
                continue
            existing_ids.add(pid)
            existing_shas.add(meta["sha256"])
            host = cand["host"]
            pub["photos"].append(
                {
                    "id": pid,
                    "source": "web",
                    "imageUrl": cand["murl"],
                    "sourceUrl": cand["purl"],
                    "author": host,
                    "title": cand["title"],
                    "date": None,
                    "license": f"Interior photo from {host} (attribute & link source)",
                    "matchConfidence": "bing_interior_vision_verified",
                    **meta,
                }
            )
            added_photos += 1

        if not had_before and len(pub["photos"]) > 0:
            newly_covered += 1

        pub["photoCount"] = len(pub["photos"])
        total_photos += len(pub["photos"])
        if len(pub["photos"]) >= 2:
            multi_photo_pubs += 1
        for ph in pub["photos"]:
            total_bytes += ph.get("bytes", 0)
        if not pub["photos"]:
            missing_pubs.append(
                {
                    "ref": pub["ref"],
                    "name": pub["name"],
                    "town": pub["town"],
                    "county": pub.get("county", ""),
                    "postcode": pub.get("postcode", ""),
                }
            )

    covered = len(db["pubs"]) - len(missing_pubs)
    db["missingPubs"] = missing_pubs
    db["meta"]["downloadedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    db["meta"]["coveredPubs"] = covered
    db["meta"]["missingPubs"] = len(missing_pubs)
    db["meta"]["coveragePct"] = round(covered / max(1, len(db["pubs"])) * 100, 1)
    db["meta"]["totalPhotos"] = total_photos
    db["meta"]["multiPhotoPubs"] = multi_photo_pubs
    db["meta"]["totalImageBytes"] = total_bytes
    db["meta"]["sources"]["bingInteriorVision"] = {
        "sheetsReviewed": len(manifest),
        "newlyCoveredPubs": newly_covered,
        "photosAdded": added_photos,
    }

    DB_PATH.write_text(json.dumps(db, indent=2, ensure_ascii=False), encoding="utf-8")
    with MISSING_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["ref", "name", "town", "county", "postcode"])
        w.writeheader()
        w.writerows(missing_pubs)

    print(f"Added {added_photos} verified Bing interior carpet photos across {newly_covered} newly covered pubs!")
    print(f"NEW TOTAL: {covered}/{len(db['pubs'])} pubs ({db['meta']['coveragePct']}%), {total_photos} photos ({total_bytes / (1024*1024):.1f} MB), {len(missing_pubs)} missing")


if __name__ == "__main__":
    main()
