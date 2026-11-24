#!/usr/bin/env python3
"""Sync carpet & hard-floor metadata from ../spoonscarpets-data into public/wrapped-2026.json.

Reads the canonical catalog at ../spoonscarpets-data/data/carpets.json (plus SVG <title>
labels from ../spoonscarpets-data/patterns/) and enriches each matching pub in
public/wrapped-2026.json without duplicating any SVG files into spoons.cheap.
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
DATA_REPO = REPO.parent / "spoonscarpets-data"
CATALOG_PATH = DATA_REPO / "data" / "carpets.json"
PATTERNS_DIR = DATA_REPO / "patterns"
WRAPPED_JSON_PATH = REPO / "public" / "wrapped-2026.json"

GENERIC_LABELS = {
    "axminster carpet repeat",
    "wetherspoon carpet",
    "wetherspoons carpet",
    "wetherspoon carpet (seamless tile)",
    "carpet repeat",
    "seamless tile",
    "landing carpet repeat",
}


def extract_carpet_label(svg_path: Path) -> str | None:
    try:
        head = svg_path.read_text(encoding="utf-8", errors="ignore")[:4000]
    except OSError:
        return None

    m = re.search(r"<title>(.*?)</title>", head, re.DOTALL | re.IGNORECASE)
    if not m:
        return None

    raw = html.unescape(re.sub(r"\s+", " ", m.group(1)).strip())
    parts = re.split(r"\s+[—–-]\s+", raw, maxsplit=1)
    label = parts[1].strip() if len(parts) == 2 else raw
    label = re.sub(r"\s*\(seamless tile\)\s*$", "", label, flags=re.IGNORECASE).strip()

    if not label or label.lower() in GENERIC_LABELS:
        return None

    return label[0].upper() + label[1:]


def main() -> None:
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    wrapped = json.loads(WRAPPED_JSON_PATH.read_text(encoding="utf-8"))

    carpet_by_ref: dict[str, dict] = {}
    no_carpet_by_ref: dict[str, tuple[str, dict | None]] = {}

    for pub in catalog.get("pubs", []):
        ref = str(pub["ref"])
        if pub.get("noCarpet"):
            raw_note = (pub.get("noCarpetNote") or "Confirmed carpet-free: wood or tile flooring throughout.").strip()
            clean_note = re.sub(r"\s*[—–]\s*", ": ", raw_note)
            fl = pub.get("floor")
            floor_entry: dict | None = None
            if fl:
                fl_colors = [c for c in (fl.get("colors") or []) if isinstance(c, str) and re.match(r"^#[0-9a-fA-F]{6}$", c)]
                floor_entry = {
                    "w": int(fl.get("width") or 512),
                    "h": int(fl.get("height") or 512),
                    "colors": fl_colors[:6],
                }
                if fl.get("material"):
                    floor_entry["material"] = str(fl["material"]).strip()
            no_carpet_by_ref[ref] = (clean_note, floor_entry)
            continue

        pat = pub.get("pattern")
        if not pat:
            continue
        colors = [c for c in (pat.get("colors") or []) if isinstance(c, str) and re.match(r"^#[0-9a-fA-F]{6}$", c)]
        entry: dict = {
            "w": int(pat.get("width") or 600),
            "h": int(pat.get("height") or 600),
            "colors": colors[:6],
        }
        svg_path = PATTERNS_DIR / f"{ref}.svg"
        if svg_path.exists():
            label = extract_carpet_label(svg_path)
            if label:
                entry["label"] = label
        carpet_by_ref[ref] = entry

    matched = 0
    no_carpet_matched = 0
    floors_matched = 0
    for pub in wrapped.get("pubs", []):
        ref = str(pub["ref"])
        if ref in carpet_by_ref:
            pub["carpet"] = carpet_by_ref[ref]
            pub.pop("noCarpet", None)
            pub.pop("noCarpetNote", None)
            pub.pop("floor", None)
            matched += 1
        elif ref in no_carpet_by_ref:
            clean_note, floor_entry = no_carpet_by_ref[ref]
            pub.pop("carpet", None)
            pub["noCarpet"] = True
            pub["noCarpetNote"] = clean_note
            if floor_entry:
                pub["floor"] = floor_entry
                floors_matched += 1
            else:
                pub.pop("floor", None)
            no_carpet_matched += 1
        else:
            pub.pop("carpet", None)
            pub.pop("noCarpet", None)
            pub.pop("noCarpetNote", None)
            pub.pop("floor", None)

    wrapped.setdefault("meta", {})["carpetCount"] = matched
    wrapped["meta"]["noCarpetCount"] = no_carpet_matched

    tmp = WRAPPED_JSON_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(wrapped, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    tmp.replace(WRAPPED_JSON_PATH)

    print(
        f"Synced from {CATALOG_PATH} -> "
        f"{matched}/{len(wrapped.get('pubs', []))} with carpets, "
        f"{no_carpet_matched} carpet-free ({floors_matched} with photo-matched floor SVGs)."
    )


if __name__ == "__main__":
    main()
