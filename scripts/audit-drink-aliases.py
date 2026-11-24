#!/usr/bin/env python3
"""Audit the complete name export and show candidates with recorded alcohol units.

The default compares every drink at <=25 current ranked pubs to the whole
catalogue. --list-rare also lists drinks without candidates. --all-pairs
includes comparisons between common drinks and between historical-only names.
No suggestion changes the alias database.
"""
from __future__ import annotations

import argparse
import csv
import json
from collections import defaultdict
from datetime import date, timedelta
from difflib import SequenceMatcher
from itertools import combinations
from pathlib import Path
from runpy import run_path

REPO = Path(__file__).resolve().parent.parent
# The build script owns the production normalizer and collision checks.
builder = run_path(str(REPO / "scripts/build-wrapped-data.py"))
norm_base = builder["norm_base"]
load_alias_map = builder["load_alias_map"]
DEFAULT_EXP = builder["DEFAULT_SCRATCH"] / "exp"


def candidate(a: str, b: str, aw: set[str], bw: set[str]) -> str | None:
    """Permissive review heuristics, including short, reordered and joined words."""
    if aw == bw:
        return "same words"
    if aw <= bw or bw <= aw:
        return "shorter name"
    if len(aw & bw) >= 2 and min(len(aw - bw), len(bw - aw)) <= 1:
        return "shared words"
    if a.replace(" ", "") == b.replace(" ", ""):
        return "word spacing"
    if abs(len(a) - len(b)) <= 8:
        # quick_ratio is an upper bound; distant strings need no alignment.
        matcher = SequenceMatcher(None, a, b)
        if matcher.quick_ratio() >= 0.84 and matcher.ratio() >= 0.84:
            return "similar spelling"
    return None


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--export-dir", type=Path, default=DEFAULT_EXP)
    ap.add_argument("--wrapped", type=Path, default=REPO / "public/wrapped-2026.json")
    ap.add_argument("--max-rare", type=int, default=25, help="inclusive current pub count")
    ap.add_argument("--list-rare", action="store_true")
    ap.add_argument("--all-pairs", action="store_true")
    args = ap.parse_args()

    aliases, display = load_alias_map()
    raw = json.loads((args.export_dir / "names.json").read_text())
    keys = {}
    for raw_id, name in raw.items():
        if raw_id.startswith("p") and name.strip():
            key = norm_base(name)
            key = aliases.get(key, key)
            keys[raw_id[1:]] = key
            display.setdefault(key, name.strip())

    wrapped = json.loads(args.wrapped.read_text())
    ranked = {str(p["ref"]) for p in wrapped["pubs"]}
    latest = date.fromisoformat(wrapped["meta"]["latestDate"])
    cutoff = (latest - timedelta(days=5)).isoformat()
    active = set()
    ids = set()
    venues = defaultdict(set)
    current = defaultdict(set)
    units = defaultdict(set)

    for table in ("series", "changes"):
        with (args.export_dir / f"{table}.csv").open(newline="") as f:
            for row in csv.DictReader(f):
                pid, vid = row["productId"], row["venueId"]
                ids.add(pid)
                if pid in keys:
                    venues[keys[pid]].add(vid)
                    if table == "series" and vid in ranked and row["last"] >= cutoff:
                        active.add((vid, pid))

    for table in ("pu_a", "pu_b", "pu_c", "pu_d"):
        with (args.export_dir / f"{table}.csv").open(newline="") as f:
            # All four price/unit files are headerless in the supplied export.
            for vid, pid, day, price, unit in csv.reader(f):
                if pid == "productId":
                    continue
                ids.add(pid)
                if pid not in keys:
                    continue
                key = keys[pid]
                venues[key].add(vid)
                units[key].add(round(float(unit), 4))
                # Mirror the builder's November active series and priced window.
                if (table in ("pu_c", "pu_d") and day >= "2026-08-12"
                        and (vid, pid) in active and float(price) > 0 and float(unit) > 0):
                    current[key].add(vid)

    catalogue = sorted(set(keys.values()))
    rare = {k for k in catalogue if 0 < len(current[k]) <= args.max_rare}
    def describe(key: str) -> str:
        values = ", ".join(f"{v:g}" for v in sorted(units[key])) or "unknown"
        return (f"{display[key]} [{len(current[key])} current, "
                f"{len(venues[key])} historical, units {values}]")

    print(f"{len(keys)} named product IDs, {len(ids - keys.keys())} unnamed export IDs.")
    print(f"{len(catalogue)} canonical drinks. {len(rare)} at 1–{args.max_rare} of "
          f"{len(ranked)} current ranked pubs, including "
          f"{sum(len(current[k]) == 1 for k in rare)} exclusives.")
    if args.list_rare:
        print("\nAll qualifying current drinks:")
        for key in sorted(rare, key=lambda k: (len(current[k]), k)):
            print(describe(key))

    print("\nCandidate pairs for manual review:")
    word_sets = {k: set(k.replace("$umo", "sumo").split()) for k in catalogue}
    for a, b in combinations(catalogue, 2):
        if not args.all_pairs and a not in rare and b not in rare:
            continue
        reason = candidate(a, b, word_sets[a], word_sets[b])
        if reason:
            print(f"{reason}: {describe(a)} <-> {describe(b)}")


if __name__ == "__main__":
    main()
