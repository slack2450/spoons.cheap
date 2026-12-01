#!/usr/bin/env python3
"""Pre-compute real UK driving routes from all 776 Wrapped pubs to #1 cheapest Spoons (The Bourtree, Hawick).

Outputs compact JSON at public/wrapped-routes.json:
{
  "destRef": "7530",
  "routes": {
    "<pubRef>": {
      "m": 239,            # real driving miles
      "t": 276,            # real driving minutes
      "r": "M6",           # longest motorway / A-road ref (optional)
      "p": [[lat, lng], ...] # simplified GPS polyline (3 decimal places)
    }
  }
}
"""
from __future__ import annotations

import concurrent.futures
import json
import re
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WRAPPED_JSON = ROOT / "public" / "wrapped-2026.json"
OUT_JSON = ROOT / "public" / "wrapped-routes.json"
OSRM_BASE = "https://router.project-osrm.org/route/v1/driving"


def pick_primary_road(steps: list[dict]) -> str | None:
    totals: dict[str, float] = {}
    for step in steps:
        raw_ref = (step.get("ref") or "").strip()
        dist = float(step.get("distance") or 0)
        if not raw_ref or dist <= 0:
            continue
        # First ref token, normalize "M6 Toll" -> "M6"
        first = raw_ref.split(";")[0].strip()
        m = re.match(r"^([AM]\d+(?:\(M\))?)", first)
        if not m:
            continue
        code = m.group(1)
        # Prefer motorways & primary A-roads slightly when close
        weight = dist * (1.25 if code.startswith("M") else 1.0)
        totals[code] = totals.get(code, 0.0) + weight
    if not totals:
        return None
    return max(totals.items(), key=lambda kv: kv[1])[0]


def fetch_one(pub: dict, dest: dict) -> tuple[str, dict | None]:
    ref = str(pub["ref"])
    lat, lng = pub.get("lat"), pub.get("lng")
    dlat, dlng = dest.get("lat"), dest.get("lng")
    if lat is None or lng is None or dlat is None or dlng is None:
        return ref, None
    if ref == str(dest["ref"]):
        return ref, {"m": 0, "t": 0, "p": [[round(dlat, 3), round(dlng, 3)]]}

    url = (
        f"{OSRM_BASE}/{lng:.5f},{lat:.5f};{dlng:.5f},{dlat:.5f}"
        "?overview=simplified&geometries=geojson&steps=true"
    )
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "spoons.cheap-wrapped-builder/1.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
            routes = payload.get("routes") or []
            if not routes:
                return ref, None
            r = routes[0]
            miles = max(1, round(float(r["distance"]) / 1609.344))
            mins = max(1, round(float(r["duration"]) / 60.0))
            coords = r.get("geometry", {}).get("coordinates") or []
            # Subsample to at most 42 points while preserving endpoints
            if len(coords) > 42:
                step = (len(coords) - 1) / 41.0
                coords = [coords[round(i * step)] for i in range(42)]
            pts = [[round(c[1], 3), round(c[0], 3)] for c in coords]
            steps = (r.get("legs") or [{}])[0].get("steps") or []
            road = pick_primary_road(steps)
            rec: dict = {"m": miles, "t": mins, "p": pts}
            if road:
                rec["r"] = road
            return ref, rec
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            time.sleep(0.8 * (attempt + 1))
    return ref, None


def main() -> None:
    data = json.loads(WRAPPED_JSON.read_text(encoding="utf-8"))
    pubs = data["pubs"]
    dest_ref = str(data["cheapestPubs"][0]["ref"])
    dest = next(p for p in pubs if str(p["ref"]) == dest_ref)

    existing: dict[str, dict] = {}
    if OUT_JSON.exists():
        prev = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        if prev.get("destRef") == dest_ref:
            existing = prev.get("routes", {})

    todo = [p for p in pubs if str(p["ref"]) not in existing and p.get("lat") is not None]
    print(f"Destination: {dest['name']} ({dest['town']}, ref {dest_ref}). Cached: {len(existing)}, To fetch: {len(todo)}")

    done = 0
    failed = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        futures = [pool.submit(fetch_one, p, dest) for p in todo]
        for fut in concurrent.futures.as_completed(futures):
            ref, rec = fut.result()
            if rec is not None:
                existing[ref] = rec
            else:
                failed += 1
            done += 1
            if done % 50 == 0 or done == len(todo):
                OUT_JSON.write_text(
                    json.dumps({"destRef": dest_ref, "routes": existing}, separators=(",", ":")),
                    encoding="utf-8",
                )
                print(f"Progress: {done}/{len(todo)} (total saved: {len(existing)}, failed: {failed})", flush=True)

    OUT_JSON.write_text(
        json.dumps({"destRef": dest_ref, "routes": existing}, separators=(",", ":")),
        encoding="utf-8",
    )
    size_kb = OUT_JSON.stat().st_size / 1024
    print(f"Finished! Saved {len(existing)} routes ({failed} failed) to {OUT_JSON} ({size_kb:.1f} KiB)")


if __name__ == "__main__":
    main()
