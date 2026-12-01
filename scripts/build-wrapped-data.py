#!/usr/bin/env python3
"""Build public/wrapped-2026.json from spoons.cheap InfluxDB export CSVs.

Usage:
  python3 scripts/build-wrapped-data.py \
    --export-dir /path/to/exp \
    --venues /path/to/v.json \
    --out public/wrapped-2026.json
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import statistics
import unicodedata
from collections import Counter, defaultdict
from datetime import date, timedelta
from pathlib import Path

DEFAULT_SCRATCH = Path(
    "/tmp/claude-1000/-home-joss--t3-scratch-2026-11-21-can-you-look-at-my-1c86dee5"
    "/f5a53650-04bc-4925-8a6c-61febc15e59c/scratchpad"
)

# Curated iconic GB drinks: (key, productId, displayName, servingLabel, targetUnits)
ICONIC_DRINK_SPECS = [
    ("guinness", "10000000311", "Guinness", "Pint", 2.33),
    ("carling", "10000000292", "Carling", "Pint", 2.27),
    ("stowford", "10000009517", "Stowford Press", "Pint", 2.56),
    ("peroni", "10000145143", "Peroni", "Pint", 3.30),
    ("madri", "10000159034", "Madri", "Pint", 3.04),
    ("bud_light", "10000159192", "Bud Light", "Pint", 1.93),
    ("ruddles", "10000159193", "Ruddles Best", "Pint", 1.93),
    ("corona", "10000143486", "Corona Extra", "Pint", 2.56),
    ("house_wine", "10000001319", "House Pinot Grigio", "250ml Glass", 3.00),
    ("jameson", "10000000359", "Jameson", "Double", 2.00),
    ("gordons", "10000000353", "Gordon’s Gin", "Double", 1.88),
]

# Weighted CPI-style Spoons Basket for accurate, draught-aware pub ranking:
# 55% Draught Pints | 20% Spirits/Doubles | 12.5% Wine/Prosecco | 12.5% Craft/RTDs
BASKET_SPECS: dict[str, list[tuple[str, float, str]]] = {
    "pints": [
        ("10000000292", 2.27, "Carling"),
        ("10000003759", 2.27, "Coors"),
        ("10000004901", 2.16, "Carlsberg Pilsner"),
        ("10000159192", 1.93, "Bud Light"),
        ("10000009517", 2.56, "Stowford Press"),
        ("10000156945", 1.93, "Worthington’s Creamflow"),
        ("10000159193", 1.93, "Ruddles Best"),
        ("10000000311", 2.33, "Guinness"),
        ("10000159034", 3.04, "Madri"),
        ("10000145143", 3.30, "Peroni"),
        ("10000143486", 2.56, "Corona Extra"),
        ("10000020970", 3.04, "Birra Moretti"),
        ("10000143827", 3.25, "Heineken"),
        ("10000157199", 3.10, "Stella Unfiltered"),
        ("10000163256", 2.84, "San Miguel"),
        ("10000151173", 3.30, "Asahi"),
        ("10000000310", 2.56, "Strongbow"),
    ],
    "spirits": [
        ("10000000359", 2.00, "Jameson"),
        ("10000000353", 1.88, "Gordon’s"),
        ("10000159246", 1.75, "Gordon’s Pink"),
        ("10000000340", 2.00, "Bell’s"),
        ("10000000342", 2.00, "Bombay Sapphire"),
        ("10000000349", 2.00, "Glenfiddich"),
        ("10000160821", 1.88, "Captain Morgan White"),
        ("10000160842", 1.88, "Beefeater Blood Orange"),
        ("10000160838", 1.75, "Smirnoff Mango"),
        ("10000160839", 1.75, "Smirnoff Raspberry"),
    ],
    "wine": [
        ("10000001319", 3.00, "Coldwater Pinot Grigio"),
        ("10000000413", 3.00, "Coldwater Merlot"),
        ("10000144237", 2.90, "Coldwater Rosé"),
        ("10000000399", 9.00, "Villa Maria Sauvignon Blanc"),
        ("10000031106", 1.93, "Prosecco Glass"),
    ],
    "craft_rtd": [
        ("10000161654", 2.20, "BrewDog Hazy Jane"),
        ("10000161642", 2.02, "Camden Hells"),
        ("10000161655", 2.86, "BrewDog Elvis Juice"),
        ("10000017351", 2.00, "Kopparberg S&L"),
        ("10000091991", 2.00, "Kopparberg Mixed"),
        ("10000161309", 2.70, "BuzzBallz Lime"),
        ("10000000044", 1.49, "Corona Bottle"),
        ("10000139961", 2.56, "Budweiser"),
    ],
}

BASKET_WEIGHTS = {
    "pints": 0.55,
    "spirits": 0.20,
    "wine": 0.125,
    "craft_rtd": 0.125,
}

# Standard 4-pint Spoons round (almost every GB pub stocks all 4 as full pints)
ROUND_KEYS = ("peroni", "madri", "carling", "stowford")

# Verified full-pint draught beers & ciders with exact known pint alcohol units
# (prevents strong 6-7.5% craft half-pints at 1.7-2.1 units from ever being counted as pints!)
VERIFIED_PINT_SPECS = [
    ("10000159193", "Ruddles Best", 1.93),
    ("10000159192", "Bud Light", 1.93),
    ("10000009517", "Stowford Press", 2.56),
    ("10000156945", "Worthington’s Creamflow", 1.93),
    ("10000160470", "Thornbridge Jaipur", 3.35),
    ("10000004901", "Carlsberg Pilsner", 2.16),
    ("10000000292", "Carling", 2.27),
    ("10000003759", "Coors", 2.27),
    ("10000000311", "Guinness", 2.33),
    ("10000159034", "Madri", 3.04),
    ("10000145143", "Peroni", 3.30),
    ("10000143486", "Corona Extra", 2.56),
    ("10000000310", "Strongbow", 2.56),
    ("10000163256", "San Miguel", 2.84),
    ("10000000315", "Abbot Ale", 2.84),
    ("10000143827", "Heineken", 3.25),
    ("10000020970", "Birra Moretti", 3.04),
    ("10000157199", "Stella Unfiltered", 3.10),
    ("10000151173", "Asahi", 3.30),
]

# Additional draught pints matched by exact product name + pint unit range
VERIFIED_PINT_NAMES = {
    "worthington’s creamflow": (1.90, 2.15),
    "worthington's creamflow": (1.90, 2.15),
    "greene king ipa": (1.95, 2.20),
    "john smith’s extra smooth": (1.95, 2.20),
    "john smith's extra smooth": (1.95, 2.20),
    "tennent’s": (2.20, 2.40),
    "tennent's": (2.20, 2.40),
    "foster’s": (2.05, 2.35),
    "foster's": (2.05, 2.35),
    "carlsberg pilsner": (2.05, 2.30),
    "sharp’s doom bar": (2.15, 2.40),
    "sharp's doom bar": (2.15, 2.40),
}

# Verified 50ml double spirit brands (1.70..2.30 units = 50ml @ 34-46% ABV)
VERIFIED_DOUBLE_BRANDS = (
    ("jameson", "Jameson"),
    ("bell’s", "Bell’s"),
    ("bell's", "Bell’s"),
    ("johnnie walker black", "Johnnie Walker Black"),
    ("captain morgan", "Captain Morgan"),
    ("beefeater", "Beefeater Gin"),
    ("gordon’s", "Gordon’s Gin"),
    ("gordon's", "Gordon’s Gin"),
    ("smirnoff", "Smirnoff"),
    ("jose cuervo", "Jose Cuervo"),
    ("au vodka", "Au Vodka"),
    ("jack daniel", "Jack Daniel’s"),
    ("bacardi", "Bacardi"),
    ("absolut", "Absolut"),
    ("archers", "Archers"),
    ("famous grouse", "Famous Grouse"),
    ("southern comfort", "Southern Comfort"),
    ("disaronno", "Disaronno"),
    ("bombay sapphire", "Bombay Sapphire"),
    ("glenfiddich", "Glenfiddich"),
    ("xix vodka", "XIX Vodka"),
)

CIDER_PINT_LABELS = {"Stowford Press", "Strongbow"}

VERIFIED_CIDER_EXTRAS = {
    "kopparberg sweet vintage pear": ("Kopparberg Pear", "Bottle", 3.2, 3.8),
    "aspall cyder": ("Aspall Cyder", "Pint", 2.5, 3.1),
    "bulmers original": ("Bulmers Original", "Bottle", 2.1, 2.5),
    "strongbow dark fruit": ("Strongbow Dark Fruit", "Pint", 2.1, 2.5),
}

VERIFIED_WINE_SPECS = [
    ("10000001319", "Coldwater Pinot Grigio", "Large Glass", 2.7, 3.3),
    ("10000000413", "Coldwater Merlot", "Large Glass", 2.7, 3.3),
    ("10000000412", "Coldwater Chardonnay", "Large Glass", 2.7, 3.3),
    ("10000144237", "Coldwater Rosé", "Large Glass", 2.6, 3.3),
    ("10000031106", "Prosecco", "Glass", 1.7, 2.2),
    ("10000000399", "Villa Maria Sauv Blanc", "Bottle", 8.0, 10.0),
]

VERIFIED_SHOT_KEYWORDS = (
    ("jose cuervo", "Jose Cuervo Tequila"),
    ("limoncello", "Limoncello"),
    ("antica sambuca", "Antica Sambuca"),
    ("tequila rose", "Tequila Rose"),
    ("jägermeister", "Jägermeister"),
    ("jagermeister", "Jägermeister"),
    ("fireball", "Fireball"),
    ("sourz", "Sourz"),
    ("corky", "Corky’s"),
)

VERIFIED_PINT_IDS = {pid: (label, u) for pid, label, u in VERIFIED_PINT_SPECS}
VERIFIED_WINE_IDS = {pid: (label, srv, lo, hi) for pid, label, srv, lo, hi in VERIFIED_WINE_SPECS}


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6_371_000.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlng / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(a))


INNER_LONDON_AREAS = {"E", "EC", "N", "NW", "SE", "SW", "W", "WC"}
OUTER_LONDON_AREAS = {"BR", "CR", "DA", "EN", "HA", "IG", "KT", "RM", "SM", "TW", "UB"}


def postcode_area(postcode: str) -> str:
    head = postcode.strip().upper().split(" ")[0] if postcode else ""
    return "".join(ch for ch in head if ch.isalpha())


def is_london_pub(addr: dict, lat: float | None, lng: float | None) -> bool:
    pc = str(addr.get("postcode") or "")
    area = postcode_area(pc)
    if area in INNER_LONDON_AREAS:
        return True
    if area in OUTER_LONDON_AREAS and lat is not None and lng is not None:
        if 51.28 <= lat <= 51.70 and -0.53 <= lng <= 0.34:
            return True
    county = str(addr.get("county") or "").lower()
    town = str(addr.get("town") or "").lower()
    return "london" in county or "london" in town


def clean_town(addr: dict) -> str:
    return (addr.get("town") or addr.get("county") or "UK").strip()


def classify_tier(index: float, name: str) -> str:
    lower = name.lower()
    if index >= 1.65 or "airport" in lower:
        return "airport"
    if index >= 1.25:
        return "london"
    if index > 1.035:
        return "above"
    if index < 0.965:
        return "rebel"
    return "national"


def verified_double_label(name: str, units: float) -> str | None:
    if not (1.70 <= units <= 2.30):
        return None
    low = name.lower()
    if any(skip in low for skip in ("bottle", "pitcher", "jug", "can", "ice", "spritz", "cider", "ale", "ipa", "lager")):
        return None
    for needle, clean in VERIFIED_DOUBLE_BRANDS:
        if needle in low:
            # Keep flavour distinction for popular flavoured spirits, else concise brand name
            return name if len(name) <= 26 else clean
    return None


def verified_pint_label(pid: str, name: str, units: float) -> str | None:
    if pid in VERIFIED_PINT_IDS:
        label, target_u = VERIFIED_PINT_IDS[pid]
        if abs(units - target_u) <= 0.14:
            return label
        return None
    low = name.lower()
    if low in VERIFIED_PINT_NAMES:
        lo_u, hi_u = VERIFIED_PINT_NAMES[low]
        if lo_u <= units <= hi_u:
            return name
    return None


ALIASES_PATH = Path(__file__).resolve().parent.parent / "data" / "drink-aliases.json"


def norm_base(raw_name: str) -> str:
    """Fold typography only. Product descriptors, flavours and strength remain significant."""
    name = unicodedata.normalize("NFKD", raw_name.casefold())
    name = "".join(c for c in name if not unicodedata.combining(c))
    name = re.sub(r"['‘’ʼ]", "", name).replace("&", " and ")
    name = re.sub(r"[\-‐‑‒–—/:.,()\[\]]+", " ", name)
    name = re.sub(r"\bbros\b", "brothers", name)
    return " ".join(name.split())


def load_alias_map(path: Path = ALIASES_PATH) -> tuple[dict[str, str], dict[str, str]]:
    """Build a one-hop lookup. Each normalized spelling may belong to only one drink."""
    doc = json.loads(path.read_text(encoding="utf-8"))
    owner: dict[str, str] = {}
    display: dict[str, str] = {}
    for group in doc["groups"]:
        name = group["canonical"].strip()
        key = norm_base(name)
        if not key or key in display or not group["aliases"] or not group["reason"].strip():
            raise ValueError(f"Invalid or duplicate alias group: {name!r}")
        display[key] = name
        for spelling in [name, *group["aliases"]]:
            alias = norm_base(spelling)
            if not alias or owner.setdefault(alias, key) != key:
                raise ValueError(f"Conflicting or empty drink alias {spelling!r} in {name!r}")

    for decision in doc.get("reviewedSeparately", []):
        keys = [norm_base(name) for name in decision["names"]]
        if len({owner.get(key, key) for key in keys}) != len(keys):
            raise ValueError(f"Alias conflicts with reviewed distinction: {decision['names']}")
    return owner, display


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--export-dir", type=Path, default=DEFAULT_SCRATCH / "exp")
    parser.add_argument("--venues", type=Path, default=DEFAULT_SCRATCH / "v.json")
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "public" / "wrapped-2026.json",
    )
    parser.add_argument("--menus-dir", type=Path, default=Path(__file__).resolve().parent.parent / "public" / "wrapped-menus")
    parser.add_argument("--menus-only", action="store_true", help="Write only per-pub menu files")
    args = parser.parse_args()

    venues_raw = json.loads(args.venues.read_text(encoding="utf-8"))
    names = json.loads((args.export_dir / "names.json").read_text(encoding="utf-8"))

    def pname(pid: str) -> str:
        return str(names.get(f"p{pid}", pid)).strip()

    # Keep open Great Britain (GBP) venues only so EUR Republic of Ireland venues don't skew prices
    vmeta: dict[str, dict] = {}
    for v in venues_raw:
        ref = v.get("venueRef")
        if not ref or v.get("isClosed"):
            continue
        addr = v.get("address") or {}
        country = (addr.get("country") or {}).get("code")
        if country != "GB":
            continue
        vmeta[str(ref)] = v

    # Determine latest date in series.csv and active series within final 6 days
    max_date = "0000-00-00"
    series_rows: list[tuple[str, str, str, str]] = []
    with (args.export_dir / "series.csv").open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            d_last = row["last"]
            if d_last > max_date:
                max_date = d_last
            series_rows.append((row["venueId"], row["productId"], row["first"], d_last))

    max_dt = date.fromisoformat(max_date)
    active_cutoff = (max_dt - timedelta(days=5)).isoformat()
    active_now = {
        (vid, pid)
        for vid, pid, _, d_last in series_rows
        if d_last >= active_cutoff and vid in vmeta
    }

    # Parse Oct 2025 baseline (2025-10-11..13) and latest active 2026 price+units
    oct25: dict[tuple[str, str], tuple[str, float, float]] = {}
    now26: dict[tuple[str, str], tuple[str, float, float]] = {}

    for fn in ("pu_c.csv", "pu_d.csv"):
        path = args.export_dir / fn
        if not path.exists():
            continue
        with path.open(encoding="utf-8") as f:
            for line in f:
                parts = line.strip().split(",")
                if len(parts) < 5:
                    continue
                vid, pid, d, p_str, u_str = parts[:5]
                if vid not in vmeta:
                    continue
                try:
                    p = float(p_str)
                    u = float(u_str)
                except ValueError:
                    continue
                if p <= 0 or u <= 0:
                    continue
                k = (vid, pid)
                if "2025-10-11" <= d <= "2025-10-13":
                    cur = oct25.get(k)
                    if cur is None or d >= cur[0]:
                        oct25[k] = (d, p, u)
                elif d >= "2026-08-12" and k in active_now:
                    cur = now26.get(k)
                    if cur is None or d >= cur[0]:
                        now26[k] = (d, p, u)

    by_prod_now: dict[str, list[tuple[str, float, float]]] = defaultdict(list)
    for (vid, pid), (_, p, u) in now26.items():
        by_prod_now[pid].append((vid, p, u))

    # Compute modal units and national median for core products (>=250 GB pubs)
    prod_modal: dict[str, tuple[float, float]] = {}
    for pid, items in by_prod_now.items():
        if len(items) < 250:
            continue
        uc = Counter(round(u, 2) for _, _, u in items)
        mu = uc.most_common(1)[0][0]
        filt_p = [p for _, p, u in items if abs(round(u, 2) - mu) < 0.06]
        if len(filt_p) >= 250:
            prod_modal[pid] = (mu, statistics.median(filt_p))

    # Compute UK median for each Weighted Spoons CPI Basket item
    basket_medians: dict[tuple[str, str], tuple[float, float]] = {}
    for cat, specs in BASKET_SPECS.items():
        for pid, target_u, _ in specs:
            ps = [
                p
                for _, p, u in by_prod_now.get(pid, [])
                if abs(u - target_u) <= 0.14
            ]
            if len(ps) >= 200:
                basket_medians[(cat, pid)] = (target_u, statistics.median(ps))

    # Weighted CPI-style Spoons Basket index (55% Pints, 20% Spirits, 12.5% Wine, 12.5% Craft/RTD)
    pub_index_raw: dict[str, float] = {}
    pub_pints_index: dict[str, float] = {}
    for vid in vmeta:
        cat_vals: dict[str, float] = {}
        for cat in BASKET_WEIGHTS:
            rs = []
            for (c, pid), (target_u, med) in basket_medians.items():
                if c != cat:
                    continue
                rec = now26.get((vid, pid))
                if rec and abs(rec[2] - target_u) <= 0.14:
                    rs.append(rec[1] / med)
            if len(rs) >= 2:
                cat_vals[cat] = statistics.mean(rs)
        if "pints" in cat_vals and len(cat_vals) >= 3:
            wsum = sum(BASKET_WEIGHTS[c] for c in cat_vals)
            pub_index_raw[vid] = sum(cat_vals[c] * BASKET_WEIGHTS[c] for c in cat_vals) / wsum
            pub_pints_index[vid] = cat_vals["pints"]

    # Normalize so the UK median composite is exactly 1.000
    uk_basket_med = statistics.median(pub_index_raw.values()) if pub_index_raw else 1.0
    pub_index: dict[str, float] = {vid: val / uk_basket_med for vid, val in pub_index_raw.items()}

    # Like-for-like YoY change (Oct 2025 -> current 2026) per pub & per product (same units!)
    pub_yoy_vals: dict[str, list[float]] = defaultdict(list)
    prod_yoy_by_unit: dict[tuple[str, float], list[tuple[float, float, float]]] = defaultdict(list)
    all_yoy_vals: list[float] = []

    for k, (_, p2, u2) in now26.items():
        rec1 = oct25.get(k)
        if rec1 is None:
            continue
        _, p1, u1 = rec1
        if abs(u1 - u2) > 0.05:
            continue
        pct = (p2 - p1) / p1 * 100.0
        if pct < -60 or pct > 100:
            continue
        vid, pid = k
        pub_yoy_vals[vid].append(pct)
        prod_yoy_by_unit[(pid, round(u2, 1))].append((p1, p2, pct))
        all_yoy_vals.append(pct)

    pub_yoy_med: dict[str, float] = {
        vid: round(statistics.median(vals), 1)
        for vid, vals in pub_yoy_vals.items()
        if len(vals) >= 35
    }

    # Active drinks count per pub (menu size) + best-value by category (beer/cider/wine/shots) + bargains
    pub_menu_size: Counter[str] = Counter()
    pub_best_value: dict[str, dict] = {}
    pub_best_by_cat: dict[str, dict[str, dict]] = defaultdict(dict)
    pub_cheapest_pint: dict[str, dict] = {}
    pub_pints_map: dict[str, dict[str, float]] = defaultdict(dict)
    pub_doubles_map: dict[str, dict[str, float]] = defaultdict(dict)

    def update_cat_best(vid: str, cat: str, entry: dict) -> None:
        cur = pub_best_by_cat[vid].get(cat)
        if cur is None or entry["ppu"] < cur["ppu"] or (
            entry["ppu"] == cur["ppu"] and entry["price"] < cur["price"]
        ):
            pub_best_by_cat[vid][cat] = entry

    for (vid, pid), (_, p, u) in now26.items():
        if vid not in pub_index:
            continue
        pub_menu_size[vid] += 1
        nm = pname(pid)
        if nm == pid:
            continue
        low = nm.lower()
        ppu = round(p / u, 2)

        pint_label = verified_pint_label(pid, nm, u)
        if pint_label is not None:
            prev_p = pub_pints_map[vid].get(pint_label)
            if prev_p is None or p < prev_p:
                pub_pints_map[vid][pint_label] = round(p, 2)
            cur_p = pub_cheapest_pint.get(vid)
            if cur_p is None or p < cur_p["price"] or (p == cur_p["price"] and u > cur_p["units"]):
                pub_cheapest_pint[vid] = {
                    "name": pint_label,
                    "price": round(p, 2),
                    "units": round(u, 2),
                }
            entry = {
                "name": pint_label,
                "serving": "Pint",
                "price": round(p, 2),
                "units": round(u, 2),
                "ppu": ppu,
            }
            cur_b = pub_best_value.get(vid)
            if cur_b is None or entry["ppu"] < cur_b["ppu"]:
                pub_best_value[vid] = entry
            cat = "cider" if pint_label in CIDER_PINT_LABELS else "beer"
            update_cat_best(vid, cat, entry)

        if low in VERIFIED_CIDER_EXTRAS:
            c_lbl, c_srv, c_lo, c_hi = VERIFIED_CIDER_EXTRAS[low]
            if c_lo <= u <= c_hi:
                update_cat_best(
                    vid,
                    "cider",
                    {"name": c_lbl, "serving": c_srv, "price": round(p, 2), "units": round(u, 2), "ppu": ppu},
                )

        if pid in VERIFIED_WINE_IDS:
            w_lbl, w_srv, w_lo, w_hi = VERIFIED_WINE_IDS[pid]
            if w_lo <= u <= w_hi:
                update_cat_best(
                    vid,
                    "wine",
                    {"name": w_lbl, "serving": w_srv, "price": round(p, 2), "units": round(u, 2), "ppu": ppu},
                )

        # True 25ml shots (0.5..1.25 units)
        if 0.50 <= u <= 1.25 and "bottle" not in low and "pitcher" not in low:
            for needle, s_lbl in VERIFIED_SHOT_KEYWORDS:
                if needle in low:
                    update_cat_best(
                        vid,
                        "shots",
                        {"name": s_lbl, "serving": "Shot", "price": round(p, 2), "units": round(u, 2), "ppu": ppu},
                    )
                    break

        dbl_label = verified_double_label(nm, u)
        if dbl_label is not None:
            prev_d = pub_doubles_map[vid].get(dbl_label)
            if prev_d is None or p < prev_d:
                pub_doubles_map[vid][dbl_label] = round(p, 2)
            # Also track cheapest double as fallback for shots/spirits if a pub has no 25ml shot
            update_cat_best(
                vid,
                "double",
                {"name": dbl_label, "serving": "Double", "price": round(p, 2), "units": round(u, 2), "ppu": ppu},
            )

    # Iconic drinks summary + per-pub lookup (strictly matching targetUnits!) + Oct 25 baseline per pub
    iconic_drinks = []
    pub_iconic_prices: dict[str, dict[str, float]] = defaultdict(dict)
    pub_iconic_oct25: dict[str, dict[str, float]] = defaultdict(dict)

    for key, pid, label, serving, target_u in ICONIC_DRINK_SPECS:
        items = by_prod_now.get(pid, [])
        filt = [
            (p, vid)
            for vid, p, u in items
            if vid in pub_index and abs(u - target_u) <= 0.12
        ]
        if len(filt) < 150:
            continue
        filt.sort()
        lo_p, lo_v = filt[0]
        hi_p, hi_v = filt[-1]
        med_p = statistics.median(p for p, _ in filt)

        # Strictly same-serving YoY matching target_u!
        yoy_pairs = []
        for vid, p2, u2 in items:
            if vid not in pub_index or abs(u2 - target_u) > 0.12:
                continue
            rec1 = oct25.get((vid, pid))
            if rec1 and abs(rec1[2] - u2) <= 0.05:
                pub_iconic_oct25[vid][key] = round(rec1[1], 2)
                pct = (p2 - rec1[1]) / rec1[1] * 100.0
                if -60 <= pct <= 100:
                    yoy_pairs.append(pct)
        yoy_med = round(statistics.median(yoy_pairs), 1) if len(yoy_pairs) >= 100 else None

        for p, vid in filt:
            pub_iconic_prices[vid][key] = round(p, 2)

        iconic_drinks.append(
            {
                "key": key,
                "name": label,
                "serving": serving,
                "units": round(target_u, 2),
                "pubs": len(filt),
                "minPrice": round(lo_p, 2),
                "minPub": {
                    "ref": lo_v,
                    "name": vmeta[lo_v]["name"],
                    "town": clean_town(vmeta[lo_v]["address"]),
                },
                "medianPrice": round(med_p, 2),
                "maxPrice": round(hi_p, 2),
                "maxPub": {
                    "ref": hi_v,
                    "name": vmeta[hi_v]["name"],
                    "town": clean_town(vmeta[hi_v]["address"]),
                },
                "spread": round(hi_p - lo_p, 2),
                "ratio": round(hi_p / lo_p, 2),
                "yoyPct": yoy_med,
            }
        )

    # 4-pint round cost (Peroni + Madri + Carling + Stowford) now & in Oct 2025
    pub_round_cost: dict[str, float] = {}
    pub_round_before: dict[str, float] = {}
    for vid in pub_index:
        dmap = pub_iconic_prices.get(vid, {})
        bmap = pub_iconic_oct25.get(vid, {})
        if all(k in dmap for k in ROUND_KEYS):
            pub_round_cost[vid] = round(sum(dmap[k] for k in ROUND_KEYS), 2)
            if all(k in bmap for k in ROUND_KEYS):
                pub_round_before[vid] = round(sum(bmap[k] for k in ROUND_KEYS), 2)

    round_sorted = sorted(pub_round_cost.items(), key=lambda x: x[1])
    round_summary = None
    if round_sorted:
        lo_rv, lo_rp = round_sorted[0]
        hi_rv, hi_rp = round_sorted[-1]
        round_summary = {
            "drinks": ["Peroni", "Madri", "Carling", "Stowford Press"],
            "pubs": len(round_sorted),
            "minPrice": lo_rp,
            "minPub": {
                "ref": lo_rv,
                "name": vmeta[lo_rv]["name"],
                "town": clean_town(vmeta[lo_rv]["address"]),
            },
            "medianPrice": round(statistics.median(p for _, p in round_sorted), 2),
            "maxPrice": hi_rp,
            "maxPub": {
                "ref": hi_rv,
                "name": vmeta[hi_rv]["name"],
                "town": clean_town(vmeta[hi_rv]["address"]),
            },
        }

    aliases, canonical_disp = load_alias_map()

    def norm_drink_key(raw_name: str) -> str:
        key = norm_base(raw_name)
        return aliases.get(key, key)

    # Truly new / gone drinks by normalized name
    oct_by_name: dict[str, set[str]] = defaultdict(set)
    now_by_name: dict[str, set[str]] = defaultdict(set)
    disp_name: dict[str, str] = {}
    for vid, pid in oct25:
        nm = pname(pid)
        if nm != pid:
            lo = norm_drink_key(nm)
            oct_by_name[lo].add(vid)
            disp_name.setdefault(lo, canonical_disp.get(lo, nm))
    for vid, pid in now26:
        nm = pname(pid)
        if nm != pid:
            lo = norm_drink_key(nm)
            now_by_name[lo].add(vid)
            disp_name[lo] = canonical_disp.get(lo, nm)

    new_drinks = [
        {"name": disp_name[nm], "before": len(oct_by_name[nm]), "after": len(vs)}
        for nm, vs in now_by_name.items()
        if len(oct_by_name[nm]) <= 10 and len(vs) >= 200 and nm in disp_name
    ]
    new_drinks.sort(key=lambda x: -x["after"])

    gone_drinks = [
        {"name": disp_name[nm], "before": len(vs), "after": len(now_by_name[nm])}
        for nm, vs in oct_by_name.items()
        if len(vs) >= 200 and len(now_by_name[nm]) <= 10 and nm in disp_name
    ]
    gone_drinks.sort(key=lambda x: -x["before"])

    # Rank all GB pubs (rank 1 = cheapest)
    ranked_vids = sorted(
        pub_index.keys(),
        key=lambda vid: (pub_index[vid], pub_iconic_prices[vid].get("carling", 99.0), vmeta[vid]["name"]),
    )
    total_pubs = len(ranked_vids)

    # Menu size ranking (1 = biggest drinks menu)
    menu_ranked = sorted(ranked_vids, key=lambda v: (-pub_menu_size[v], vmeta[v]["name"]))
    menu_rank_map = {v: idx + 1 for idx, v in enumerate(menu_ranked)}

    # Rarest drinks across all ranked GB pubs (grouped by normalized drink name + data/drink-aliases.json)
    drink_pub_sets: dict[str, set[str]] = defaultdict(set)
    drink_disp: dict[str, str] = {}
    servings: dict[str, dict[str, tuple[float, float]]] = defaultdict(dict)
    ranked_set = set(ranked_vids)
    for (vid, pid), (_, price, units) in now26.items():
        if vid not in ranked_set:
            continue
        nm = pname(pid)
        if nm == pid:
            continue
        lo = norm_drink_key(nm)
        drink_pub_sets[lo].add(vid)
        if lo in canonical_disp:
            drink_disp[lo] = canonical_disp[lo]
        else:
            prev = drink_disp.get(lo)
            if prev is None or (" - " in prev and " - " not in nm):
                drink_disp[lo] = nm
        previous = servings[vid].get(lo)
        if previous is None or price < previous[0] or (price == previous[0] and units > previous[1]):
            servings[vid][lo] = (price, units)

    args.menus_dir.mkdir(parents=True, exist_ok=True)
    for vid in ranked_vids:
        rows = [
            [drink_disp[k], len(drink_pub_sets[k]), round(price, 2), round(units, 2), round(price / units, 2)]
            for k, (price, units) in servings[vid].items()
        ]
        rows.sort(key=lambda row: (row[1], row[0]))
        (args.menus_dir / f"{vid}.json").write_text(
            json.dumps(rows, ensure_ascii=False, separators=(",", ":"), allow_nan=False), encoding="utf-8"
        )
    print(f"Wrote {total_pubs} menus to {args.menus_dir}")
    if args.menus_only:
        return

    exclusive_drink_count = sum(1 for vs in drink_pub_sets.values() if len(vs) == 1)
    pub_rarest: dict[str, dict] = {}
    pub_rarest_list: dict[str, list[dict]] = {}
    pub_exclusive_count: Counter[str] = Counter()
    pub_exclusive_names: dict[str, list[str]] = defaultdict(list)

    for vid in ranked_vids:
        keys = servings[vid].keys()
        if not keys:
            continue
        scored = sorted(((len(drink_pub_sets[k]), drink_disp[k], k) for k in keys), key=lambda x: (x[0], x[1]))
        excls = [nm for cnt, nm, _ in scored if cnt == 1]
        pub_exclusive_count[vid] = len(excls)
        if excls:
            pub_exclusive_names[vid] = excls

        top_cnt, top_nm, top_k = scored[0]
        others: list[str] = []
        if 2 <= top_cnt <= 5:
            other_vids = sorted(
                (ov for ov in drink_pub_sets[top_k] if ov != vid),
                key=lambda ov: vmeta[ov]["name"],
            )
            for ov in other_vids[:2]:
                ov_town = clean_town(vmeta[ov]["address"])
                others.append(f"{vmeta[ov]['name']} ({ov_town})")

        pub_rarest[vid] = {
            "name": top_nm,
            "pubs": top_cnt,
            "others": others,
        }
        pub_rarest_list[vid] = [{"name": nm, "pubs": cnt} for cnt, nm, _ in scored[:3]]

    exclusive_pub_count = sum(1 for c in pub_exclusive_count.values() if c > 0)

    # Coordinates lookup
    coords: dict[str, tuple[float, float]] = {}
    for vid in ranked_vids:
        loc = (vmeta[vid].get("address") or {}).get("location") or {}
        lat, lng = loc.get("latitude"), loc.get("longitude")
        if isinstance(lat, (int, float)) and isinstance(lng, (int, float)):
            coords[vid] = (float(lat), float(lng))

    # Nearby cheaper / pricier hacks + national walk-hack pairs
    nearby_cheaper: dict[str, dict] = {}
    nearby_pricier: dict[str, dict] = {}
    walk_hacks_all: list[dict] = []

    for i, v1 in enumerate(ranked_vids):
        if v1 not in coords:
            continue
        lat1, lng1 = coords[v1]
        idx1 = pub_index[v1]
        best_cheap: tuple[float, dict] | None = None
        best_pricey: tuple[float, dict] | None = None

        for j, v2 in enumerate(ranked_vids):
            if i == j or v2 not in coords:
                continue
            lat2, lng2 = coords[v2]
            if abs(lat1 - lat2) > 0.08 or abs(lng1 - lng2) > 0.14:
                continue
            dist = haversine_m(lat1, lng1, lat2, lng2)
            if dist > 5000 or dist < 30:
                continue
            idx2 = pub_index[v2]

            if idx2 <= idx1 * 0.96:
                pct_save = round((1.0 - idx2 / idx1) * 100.0)
                score = dist / max(pct_save, 1)
                if best_cheap is None or score < best_cheap[0]:
                    best_cheap = (
                        score,
                        {
                            "ref": v2,
                            "name": vmeta[v2]["name"],
                            "town": clean_town(vmeta[v2]["address"]),
                            "distM": round(dist),
                            "walkMin": max(1, round(dist / 80.0)),
                            "pctDiff": pct_save,
                        },
                    )
            if idx2 >= idx1 * 1.05:
                pct_more = round((idx2 / idx1 - 1.0) * 100.0)
                score = dist / max(pct_more, 1)
                if best_pricey is None or score < best_pricey[0]:
                    best_pricey = (
                        score,
                        {
                            "ref": v2,
                            "name": vmeta[v2]["name"],
                            "town": clean_town(vmeta[v2]["address"]),
                            "distM": round(dist),
                            "walkMin": max(1, round(dist / 80.0)),
                            "pctDiff": pct_more,
                        },
                    )

            if i < j and dist <= 1500:
                lo_v, hi_v = (v1, v2) if idx1 < idx2 else (v2, v1)
                lo_i, hi_i = pub_index[lo_v], pub_index[hi_v]
                if hi_i / lo_i >= 1.10:
                    walk_hacks_all.append(
                        {
                            "distM": round(dist),
                            "walkMin": max(1, round(dist / 80.0)),
                            "pctPricier": round((hi_i / lo_i - 1.0) * 100.0),
                            "cheapRef": lo_v,
                            "cheapName": vmeta[lo_v]["name"],
                            "cheapTown": clean_town(vmeta[lo_v]["address"]),
                            "cheapIndex": round(lo_i, 2),
                            "priceyRef": hi_v,
                            "priceyName": vmeta[hi_v]["name"],
                            "priceyTown": clean_town(vmeta[hi_v]["address"]),
                            "priceyIndex": round(hi_i, 2),
                        }
                    )

        if best_cheap is not None:
            nearby_cheaper[v1] = best_cheap[1]
        if best_pricey is not None:
            nearby_pricier[v1] = best_pricey[1]

    walk_hacks_all.sort(key=lambda x: (-x["pctPricier"], x["distM"]))
    walk_hacks: list[dict] = []
    seen_pricey: Counter[str] = Counter()
    seen_cheap: Counter[str] = Counter()
    for wh in walk_hacks_all:
        if seen_pricey[wh["priceyRef"]] >= 1 or seen_cheap[wh["cheapRef"]] >= 2:
            continue
        seen_pricey[wh["priceyRef"]] += 1
        seen_cheap[wh["cheapRef"]] += 1
        walk_hacks.append(wh)
        if len(walk_hacks) >= 10:
            break

    # Build compact per-pub records
    tier_counts: Counter[str] = Counter()
    sub2_count = 0
    peroni5_count = 0
    carling5_pubs: list[dict] = []
    pubs_out = []

    for pos, vid in enumerate(ranked_vids):
        m = vmeta[vid]
        addr = m.get("address") or {}
        idx = pub_index[vid]
        tier = classify_tier(idx, m["name"])
        tier_counts[tier] += 1
        strictly_pricier = sum(1 for other in ranked_vids if pub_index[other] > idx + 0.002)
        strictly_cheaper = sum(1 for other in ranked_vids if pub_index[other] < idx - 0.002)
        tied_count = total_pubs - strictly_pricier - strictly_cheaper
        comp_rank = strictly_cheaper + 1
        cheaper_than_pct = round(strictly_pricier / max(total_pubs - 1, 1) * 100)
        pricier_than_pct = round(strictly_cheaper / max(total_pubs - 1, 1) * 100)
        lat, lng = coords.get(vid, (None, None))
        cheapest_pint = pub_cheapest_pint.get(vid)
        pints_sorted = sorted(pub_pints_map.get(vid, {}).items(), key=lambda x: (x[1], x[0]))
        u2_pints = [{"n": n, "p": pr} for n, pr in pints_sorted if pr < 2.0]
        u3_pints = [{"n": n, "p": pr} for n, pr in pints_sorted if pr < 3.0]
        dbls_sorted = sorted(pub_doubles_map.get(vid, {}).items(), key=lambda x: (x[1], x[0]))
        u4_doubles = [{"n": n, "p": pr} for n, pr in dbls_sorted if pr < 4.0]
        sub2_alive = len(u2_pints) > 0
        if sub2_alive:
            sub2_count += 1
        dmap = pub_iconic_prices.get(vid, {})
        if (dmap.get("peroni") or 0) >= 5.0:
            peroni5_count += 1
        if (dmap.get("carling") or 0) >= 5.0:
            carling5_pubs.append(
                {
                    "ref": vid,
                    "name": m["name"],
                    "town": clean_town(addr),
                    "carling": dmap["carling"],
                    "index": round(idx, 2),
                }
            )

        # Real local Then -> Now price tags & milestone for Slide 5 (Cost of Living Hit)
        bmap = pub_iconic_oct25.get(vid, {})
        move_labels = [
            ("guinness", "Guinness"),
            ("peroni", "Peroni"),
            ("house_wine", "House Wine"),
            ("carling", "Carling"),
            ("stowford", "Stowford Press"),
            ("madri", "Madri"),
            ("jameson", "Double Jameson"),
        ]
        all_moves = []
        move_by_key: dict[str, dict] = {}
        for mk, mlbl in move_labels:
            if mk in bmap and mk in dmap:
                mv = {"k": mk, "n": mlbl, "b": bmap[mk], "a": dmap[mk], "d": round(dmap[mk] - bmap[mk], 2)}
                all_moves.append(mv)
                move_by_key[mk] = mv

        selected_moves: list[dict] = []
        used_mk: set[str] = set()
        # 1. Pick top 2 risers (preferring Guinness/Peroni/House Wine on ties so £5 barrier milestones show right below!)
        tie_prio = {"guinness": 0, "peroni": 1, "house_wine": 2, "carling": 3, "stowford": 4, "madri": 5}
        risers_local = sorted(
            [mv for mv in all_moves if mv["d"] > 0],
            key=lambda x: (-x["d"], tie_prio.get(x["k"], 9)),
        )
        for mv in risers_local[:2]:
            selected_moves.append(mv)
            used_mk.add(mv["k"])
        # 2. Pick a frozen/classic staple (Carling or Stowford) to show what held steady (or jumped!)
        for staple_k in ("carling", "stowford", "peroni", "house_wine"):
            if len(selected_moves) >= 3:
                break
            if staple_k in move_by_key and staple_k not in used_mk:
                selected_moves.append(move_by_key[staple_k])
                used_mk.add(staple_k)
        # 3. Pick the silver-lining drop (Double Jameson!) if present, else next move
        if "jameson" in move_by_key and "jameson" not in used_mk and move_by_key["jameson"]["d"] < -0.2:
            selected_moves.append(move_by_key["jameson"])
            used_mk.add("jameson")
        for mv in all_moves:
            if len(selected_moves) >= 4:
                break
            if mv["k"] not in used_mk:
                selected_moves.append(mv)
                used_mk.add(mv["k"])

        r_now = pub_round_cost.get(vid)
        r_before = pub_round_before.get(vid)
        r_diff = round(r_now - r_before, 2) if (r_now is not None and r_before is not None) else None

        # Detect crisp local 2026 milestone
        cost_milestone: str | None = None
        if "carling" in move_by_key and move_by_key["carling"]["b"] < 5.0 <= move_by_key["carling"]["a"]:
            cost_milestone = "Carling broke the £5 pint barrier here in 2026."
        elif "guinness" in move_by_key and move_by_key["guinness"]["b"] < 5.0 <= move_by_key["guinness"]["a"]:
            cost_milestone = "Guinness broke the £5 pint barrier here in 2026."
        elif "peroni" in move_by_key and move_by_key["peroni"]["b"] < 5.0 <= move_by_key["peroni"]["a"]:
            cost_milestone = "Peroni broke the £5 pint barrier here in 2026."
        elif "stowford" in move_by_key and move_by_key["stowford"]["b"] < 2.0 <= move_by_key["stowford"]["a"]:
            cost_milestone = "Your local lost its £1.99 Stowford Press in 2026."
        elif "carling" in move_by_key and move_by_key["carling"]["d"] >= 0.40:
            cost_milestone = "Your local jumped up a pricing tier — even Carling went up."
        elif r_diff is not None and r_diff >= 1.50:
            cost_milestone = "One of Britain’s steepest cost-of-living hits this year."
        elif (
            "carling" in move_by_key
            and "stowford" in move_by_key
            and abs(move_by_key["carling"]["d"]) < 0.01
            and abs(move_by_key["stowford"]["d"]) < 0.01
        ):
            cost_milestone = "Survived 2026: Carling & Stowford didn’t go up a single penny here."
        elif r_diff is not None and r_diff <= 0.50:
            cost_milestone = "Held the line — barely a few extra coins on a round."

        rec: dict = {
            "ref": vid,
            "name": m["name"],
            "town": clean_town(addr),
            "county": (addr.get("county") or "").strip(),
            "postcode": (addr.get("postcode") or "").strip(),
            "isLondon": is_london_pub(addr, lat, lng),
            "lat": round(lat, 4) if lat is not None else None,
            "lng": round(lng, 4) if lng is not None else None,
            "index": round(idx, 3),
            "pintsIndex": round(pub_pints_index.get(vid, idx), 3),
            "rank": comp_rank,
            "strictlyCheaper": strictly_cheaper,
            "strictlyPricier": strictly_pricier,
            "tiedCount": tied_count,
            "cheaperThanPct": cheaper_than_pct,
            "pricierThanPct": pricier_than_pct,
            "tier": tier,
            "yoyPct": pub_yoy_med.get(vid),
            "menuSize": pub_menu_size[vid],
            "menuRank": menu_rank_map[vid],
            "sub2": sub2_alive,
            "cheapestPint": cheapest_pint,
            "u2Count": len(u2_pints),
            "u2Pints": u2_pints[:6],
            "u3Count": len(u3_pints),
            "u3Pints": u3_pints[:6],
            "u4DblCount": len(u4_doubles),
            "u4Doubles": u4_doubles[:6],
            "roundCost": r_now,
            "roundBefore": r_before,
            "roundDiff": r_diff,
            "costMilestone": cost_milestone,
            "priceMoves": [{"n": x["n"], "b": x["b"], "a": x["a"], "d": x["d"]} for x in selected_moves],
            "best": pub_best_value.get(vid),
            "bestByCat": {
                k: v
                for k, v in pub_best_by_cat.get(vid, {}).items()
                if k in ("beer", "cider", "wine", "shots")
            },
            "rarest": pub_rarest.get(vid),
            "rarestList": pub_rarest_list.get(vid, []),
            "exclusiveCount": pub_exclusive_count.get(vid, 0),
            "drinks": dmap,
        }
        if vid in nearby_cheaper:
            rec["cheaperNear"] = nearby_cheaper[vid]
        if vid in nearby_pricier:
            rec["pricierNear"] = nearby_pricier[vid]
        pubs_out.append(rec)

    carling5_pubs.sort(key=lambda x: (-x["carling"], -x["index"]))

    # City Rivalry League Table (cities/towns with >= 4 pubs, with Greater London properly grouped!)
    by_town: dict[str, list[dict]] = defaultdict(list)
    for p in pubs_out:
        if p.get("isLondon"):
            by_town["London"].append(p)
            if postcode_area(p.get("postcode", "")) in INNER_LONDON_AREAS:
                by_town["Inner London"].append(p)
        elif p["town"]:
            by_town[p["town"]].append(p)

    cities_out = []
    for town, items in by_town.items():
        if len(items) < 4:
            continue
        carlings = [p["drinks"]["carling"] for p in items if "carling" in p["drinks"]]
        guinnesses = [p["drinks"]["guinness"] for p in items if "guinness" in p["drinks"]]
        rounds = [p["roundCost"] for p in items if p["roundCost"] is not None]
        cities_out.append(
            {
                "city": town,
                "pubs": len(items),
                "medianIndex": round(statistics.median(p["index"] for p in items), 3),
                "minIndex": round(min(p["index"] for p in items), 2),
                "maxIndex": round(max(p["index"] for p in items), 2),
                "medianCarling": round(statistics.median(carlings), 2) if carlings else None,
                "medianGuinness": round(statistics.median(guinnesses), 2) if guinnesses else None,
                "medianRound": round(statistics.median(rounds), 2) if rounds else None,
                "cheapestRef": min(items, key=lambda x: x["index"])["ref"],
                "dearestRef": max(items, key=lambda x: x["index"])["ref"],
            }
        )
    cities_out.sort(key=lambda x: (-x["medianIndex"], -(x["medianCarling"] or 0), -x["pubs"]))

    # Biggest & smallest drinks menus + most 1-of-1 exclusive drinks
    biggest_menus = [
        {"ref": p["ref"], "name": p["name"], "town": p["town"], "menuSize": p["menuSize"], "index": p["index"]}
        for p in sorted(pubs_out, key=lambda x: (-x["menuSize"], x["name"]))[:8]
    ]
    smallest_menus = [
        {"ref": p["ref"], "name": p["name"], "town": p["town"], "menuSize": p["menuSize"], "index": p["index"]}
        for p in sorted(pubs_out, key=lambda x: (x["menuSize"], -x["index"]))[:8]
    ]
    rarest_pubs = [
        {
            "ref": p["ref"],
            "name": p["name"],
            "town": p["town"],
            "exclusives": p["exclusiveCount"],
            "sample": pub_exclusive_names.get(p["ref"], [])[:2],
        }
        for p in sorted(
            [p for p in pubs_out if p["exclusiveCount"] > 0],
            key=lambda x: (-x["exclusiveCount"], -x["menuSize"], x["name"]),
        )[:8]
    ]

    # Leaderboards
    cheapest_pubs = [
        {
            "ref": p["ref"],
            "name": p["name"],
            "town": p["town"],
            "index": p["index"],
            "guinness": p["drinks"].get("guinness"),
            "carling": p["drinks"].get("carling"),
            "roundCost": p["roundCost"],
        }
        for p in pubs_out[:10]
    ]
    dearest_pubs = [
        {
            "ref": p["ref"],
            "name": p["name"],
            "town": p["town"],
            "index": p["index"],
            "guinness": p["drinks"].get("guinness"),
            "carling": p["drinks"].get("carling"),
            "roundCost": p["roundCost"],
        }
        for p in reversed(pubs_out[-10:])
    ]

    biggest_hikers = [
        {
            "ref": p["ref"],
            "name": p["name"],
            "town": p["town"],
            "yoyPct": p["yoyPct"],
            "index": p["index"],
        }
        for p in sorted([p for p in pubs_out if p["yoyPct"] is not None], key=lambda x: -x["yoyPct"])[:10]
    ]

    # Spirit cuts (verified modal-unit drops >= 10%)
    spirit_cuts = []
    seen_cut_names: set[str] = set()
    for (pid, _u_bucket), pairs in prod_yoy_by_unit.items():
        if len(pairs) < 400:
            continue
        med_pct = statistics.median(x[2] for x in pairs)
        if med_pct <= -10.0:
            nm = pname(pid)
            if nm == pid or nm.lower() in seen_cut_names:
                continue
            seen_cut_names.add(nm.lower())
            spirit_cuts.append(
                {
                    "name": nm,
                    "before": round(statistics.median(x[0] for x in pairs), 2),
                    "after": round(statistics.median(x[1] for x in pairs), 2),
                    "pct": round(med_pct, 1),
                }
            )
    spirit_cuts.sort(key=lambda x: x["pct"])

    national_yoy_pct = round(statistics.median(all_yoy_vals), 1) if all_yoy_vals else 0.0

    payload = {
        "meta": {
            "year": 2026,
            "baselineWindow": "11–13 Oct 2025",
            "currentWindow": f"12 Aug – {max_dt.strftime('%d %b %Y').lstrip('0')}",
            "latestDate": max_date,
            "pubCount": total_pubs,
            "matchedYoyPubCount": len(pub_yoy_med),
            "nationalYoyPct": national_yoy_pct,
            "sub2PubCount": sub2_count,
            "peroni5Count": peroni5_count,
            "carling5Count": len(carling5_pubs),
            "exclusiveDrinkCount": exclusive_drink_count,
            "exclusivePubCount": exclusive_pub_count,
            "tierCounts": dict(tier_counts),
        },
        "roundSummary": round_summary,
        "drinkPubCounts": {k: len(vs) for k, vs in sorted(drink_pub_sets.items())},
        "iconicDrinks": iconic_drinks,
        "newDrinks": new_drinks[:12],
        "goneDrinks": gone_drinks[:10],
        "spiritCuts": spirit_cuts[:6],
        "cheapestPubs": cheapest_pubs,
        "dearestPubs": dearest_pubs,
        "biggestHikers": biggest_hikers,
        "walkHacks": walk_hacks,
        "cities": cities_out,
        "carling5Club": carling5_pubs,
        "biggestMenus": biggest_menus,
        "smallestMenus": smallest_menus,
        "rarestPubs": rarest_pubs,
        "pubs": pubs_out,
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    size_kb = args.out.stat().st_size / 1024
    print(f"Wrote {args.out} ({size_kb:.1f} KB)")
    print("Meta:", json.dumps(payload["meta"], indent=2))
    print("Round summary:", json.dumps(round_summary))
    print("Cities count:", len(cities_out))
    for d in iconic_drinks:
        print(f"  {d['key']:11s} {d['name']:20s}: £{d['minPrice']:.2f}..£{d['maxPrice']:.2f} (med £{d['medianPrice']:.2f}) | YoY {d['yoyPct']}%")


if __name__ == "__main__":
    main()
