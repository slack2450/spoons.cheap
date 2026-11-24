#!/usr/bin/env python3
"""Download all carpet images listed in data/carpets-db.json, validate & deduplicate them.

- Saves files under data/carpet-images/<venueRef>/<safe_id>.<ext>
- Validates every image with Pillow (drops 404s, HTML pages, and Reddit deleted placeholders)
- Deduplicates per pub using exact SHA-256 and 64-bit perceptual dHash (Hamming <= 4)
- Updates data/carpets-db.json with localPath, sha256, dhash, bytes, width, height
- Recomputes missingPubs and rewrites data/carpets-missing.csv

Usage:
  python3 scripts/download-carpet-images.py
"""

from __future__ import annotations

import argparse
import concurrent.futures
import csv
import hashlib
import io
import json
import re
import time
import urllib.error
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = ROOT / "data" / "carpets-db.json"
DEFAULT_IMG_DIR = ROOT / "data" / "carpet-images"
DEFAULT_MISSING_CSV = ROOT / "data" / "carpets-missing.csv"

UA = "Mozilla/5.0 (compatible; spoons-cheap-carpet-archiver/1.0; +https://spoons.cheap)"


def safe_filename(photo_id: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9._-]+", "_", photo_id).strip("_")
    return s[:96] or "img"


def compute_dhash(img: Image.Image) -> int:
    gray = ImageOps.exif_transpose(img).convert("L").resize((9, 8), Image.Resampling.LANCZOS)
    px = list(gray.getdata())
    bits = 0
    for row in range(8):
        base = row * 9
        for col in range(8):
            bits = (bits << 1) | (1 if px[base + col] > px[base + col + 1] else 0)
    return bits


def hamming64(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def ext_from_format(fmt: str | None) -> str:
    f = (fmt or "").lower()
    if f in ("jpeg", "jpg"):
        return "jpg"
    if f in ("png", "webp", "gif"):
        return f
    return "jpg"


def fetch_one(ref: str, photo: dict, img_dir: Path) -> tuple[str, dict, dict | None, str | None]:
    """Download & validate one image. Returns (ref, photo, result_meta, error_str)."""
    url = photo.get("imageUrl") or ""
    if not url:
        return ref, photo, None, "missing_url"

    pub_dir = img_dir / ref
    stem = safe_filename(photo["id"])

    # Reuse already-downloaded file if present
    existing = list(pub_dir.glob(f"{stem}.*")) if pub_dir.exists() else []
    raw: bytes | None = None
    existing_path: Path | None = existing[0] if existing else None

    if existing_path and existing_path.stat().st_size > 0:
        raw = existing_path.read_bytes()
    else:
        headers = {"User-Agent": UA}
        if "redd.it" in url or "reddit.com" in url:
            headers["Referer"] = "https://www.reddit.com/"
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                raw = resp.read()
        except urllib.error.HTTPError as e:
            return ref, photo, None, f"http_{e.code}"
        except Exception as e:
            return ref, photo, None, f"net_{type(e).__name__}"

    if not raw or len(raw) < 1024:
        return ref, photo, None, "too_small"

    try:
        with Image.open(io.BytesIO(raw)) as im:
            im.verify()
        with Image.open(io.BytesIO(raw)) as im:
            fmt = im.format
            w, h = im.size
            if w < 160 or h < 160:
                return ref, photo, None, f"tiny_{w}x{h}"
            dh = compute_dhash(im)
    except Exception as e:
        return ref, photo, None, f"invalid_image_{type(e).__name__}"

    sha = hashlib.sha256(raw).hexdigest()
    ext = ext_from_format(fmt)
    pub_dir.mkdir(parents=True, exist_ok=True)
    out_path = existing_path if existing_path else (pub_dir / f"{stem}.{ext}")
    if not out_path.exists():
        out_path.write_bytes(raw)

    rel_path = out_path.relative_to(ROOT).as_posix()
    return (
        ref,
        photo,
        {
            "localPath": rel_path,
            "sha256": sha,
            "dhash": f"{dh:016x}",
            "dhashInt": dh,
            "bytes": len(raw),
            "width": w,
            "height": h,
        },
        None,
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", type=Path, default=DEFAULT_DB)
    parser.add_argument("--img-dir", type=Path, default=DEFAULT_IMG_DIR)
    parser.add_argument("--missing-csv", type=Path, default=DEFAULT_MISSING_CSV)
    parser.add_argument("--workers", type=int, default=8)
    args = parser.parse_args()

    db = json.loads(args.db.read_text(encoding="utf-8"))
    tasks: list[tuple[str, dict]] = []
    for pub in db["pubs"]:
        for ph in pub.get("photos", []):
            tasks.append((pub["ref"], ph))

    print(f"Downloading/verifying {len(tasks)} images (Wikimedia sequential to avoid 429, others {args.workers} workers)...")
    results_by_pub: dict[str, list[tuple[dict, dict]]] = {}
    failed: list[dict] = []
    err_counts: Counter[str] = Counter()

    wm_tasks = [(ref, ph) for ref, ph in tasks if "wikimedia.org" in (ph.get("imageUrl") or "")]
    fast_tasks = [(ref, ph) for ref, ph in tasks if "wikimedia.org" not in (ph.get("imageUrl") or "")]

    done_n = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = [ex.submit(fetch_one, ref, ph, args.img_dir) for ref, ph in fast_tasks]
        for fut in concurrent.futures.as_completed(futs):
            done_n += 1
            ref, ph, meta, err = fut.result()
            if err or meta is None:
                err_counts[err or "unknown"] += 1
                failed.append({"ref": ref, "id": ph["id"], "imageUrl": ph.get("imageUrl"), "error": err})
            else:
                results_by_pub.setdefault(ref, []).append((ph, meta))
            if done_n % 100 == 0 or done_n == len(fast_tasks):
                print(f"  fast progress: {done_n}/{len(fast_tasks)} (ok={done_n - len(failed)}, failed={len(failed)})")

    if wm_tasks:
        print(f"  downloading {len(wm_tasks)} Wikimedia images politely...")
        for idx, (ref, ph) in enumerate(wm_tasks, 1):
            pub_dir = args.img_dir / ref
            stem = safe_filename(ph["id"])
            already = bool(pub_dir.exists() and list(pub_dir.glob(f"{stem}.*")))
            ref, ph, meta, err = fetch_one(ref, ph, args.img_dir)
            if err == "http_429":
                time.sleep(3.0)
                ref, ph, meta, err = fetch_one(ref, ph, args.img_dir)
            if err or meta is None:
                err_counts[err or "unknown"] += 1
                failed.append({"ref": ref, "id": ph["id"], "imageUrl": ph.get("imageUrl"), "error": err})
            else:
                results_by_pub.setdefault(ref, []).append((ph, meta))
            if not already:
                time.sleep(0.9)

    # Detect any global placeholder image (identical SHA-256 appearing across >= 3 different pubs)
    sha_pubs: dict[str, set[str]] = {}
    for ref, items in results_by_pub.items():
        for _, meta in items:
            sha_pubs.setdefault(meta["sha256"], set()).add(ref)
    placeholder_shas = {sha for sha, refs in sha_pubs.items() if len(refs) >= 3}
    if placeholder_shas:
        print(f"Detected {len(placeholder_shas)} global placeholder hash(es) across >=3 pubs; filtering them out.")

    exact_dupes = 0
    near_dupes = 0
    placeholder_drops = 0
    total_bytes = 0
    total_photos = 0
    multi_photo_pubs = 0
    missing_pubs: list[dict] = []

    for pub in db["pubs"]:
        ref = pub["ref"]
        raw_items = results_by_pub.get(ref, [])
        # Prefer larger resolution, then newest date
        raw_items.sort(key=lambda x: (x[1]["width"] * x[1]["height"], x[0].get("date") or ""), reverse=True)

        kept: list[dict] = []
        seen_shas: set[str] = set()
        seen_dhashes: list[int] = []

        for ph, meta in raw_items:
            if meta["sha256"] in placeholder_shas:
                placeholder_drops += 1
                p_file = ROOT / meta["localPath"]
                if p_file.exists():
                    p_file.unlink()
                continue
            if meta["sha256"] in seen_shas:
                exact_dupes += 1
                p_file = ROOT / meta["localPath"]
                if p_file.exists():
                    p_file.unlink()
                continue
            dh_int = meta["dhashInt"]
            if any(hamming64(dh_int, prev) <= 4 for prev in seen_dhashes):
                near_dupes += 1
                p_file = ROOT / meta["localPath"]
                if p_file.exists():
                    p_file.unlink()
                continue

            seen_shas.add(meta["sha256"])
            seen_dhashes.append(dh_int)
            enriched = dict(ph)
            enriched["localPath"] = meta["localPath"]
            enriched["sha256"] = meta["sha256"]
            enriched["dhash"] = meta["dhash"]
            enriched["bytes"] = meta["bytes"]
            enriched["width"] = meta["width"]
            enriched["height"] = meta["height"]
            kept.append(enriched)
            total_bytes += meta["bytes"]

        kept.sort(key=lambda x: (x.get("date") or "", x["id"]), reverse=True)
        pub["photos"] = kept
        pub["photoCount"] = len(kept)
        total_photos += len(kept)
        if len(kept) >= 2:
            multi_photo_pubs += 1
        if not kept:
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
    db["failedDownloads"] = failed
    db["meta"]["downloadedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    db["meta"]["coveredPubs"] = covered
    db["meta"]["missingPubs"] = len(missing_pubs)
    db["meta"]["coveragePct"] = round(covered / max(1, len(db["pubs"])) * 100, 1)
    db["meta"]["totalPhotos"] = total_photos
    db["meta"]["multiPhotoPubs"] = multi_photo_pubs
    db["meta"]["totalImageBytes"] = total_bytes
    db["meta"]["dedup"] = {
        "exactDuplicatesRemoved": exact_dupes,
        "nearDuplicatesRemoved": near_dupes,
        "placeholdersRemoved": placeholder_drops,
        "failedDownloads": len(failed),
        "failureBreakdown": dict(err_counts),
    }

    args.db.write_text(json.dumps(db, indent=2, ensure_ascii=False), encoding="utf-8")
    with args.missing_csv.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["ref", "name", "town", "county", "postcode"])
        w.writeheader()
        w.writerows(missing_pubs)

    print("\n=== SUMMARY ===")
    print(f"Covered pubs: {covered}/{len(db['pubs'])} ({db['meta']['coveragePct']}%)")
    print(f"Missing pubs: {len(missing_pubs)}")
    print(f"Unique photos saved: {total_photos} ({total_bytes / (1024 * 1024):.1f} MB)")
    print(f"Multi-photo pubs: {multi_photo_pubs}")
    print(f"Exact dupes removed: {exact_dupes}, Near dupes removed: {near_dupes}, Placeholders removed: {placeholder_drops}")
    print(f"Failed downloads: {len(failed)} {dict(err_counts)}")


if __name__ == "__main__":
    main()
