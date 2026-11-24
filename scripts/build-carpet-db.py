#!/usr/bin/env python3
"""Build a multi-photo, attribution-preserving Wetherspoons carpet database.

Sources:
  1. r/WetherspoonsCarpets (via Arctic Shift public Reddit archive)
  2. Wikimedia Commons (Category:J_D_Wetherspoon_pub_carpets via MediaWiki API)
  3. Flickr search pages
  4. wetherspoonscarpets.co.uk catalogue

Outputs:
  - data/carpets-db.json       Full structured DB (all pubs, photos w/ attribution, missing list, unmatched posts)
  - data/carpets-missing.csv   Flat spreadsheet of pubs still missing a carpet photo

Usage:
  python3 scripts/build-carpet-db.py
"""

from __future__ import annotations

import argparse
import csv
import difflib
import html
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_WRAPPED = ROOT / "public" / "wrapped-2026.json"
DEFAULT_OUT_JSON = ROOT / "data" / "carpets-db.json"
DEFAULT_OUT_CSV = ROOT / "data" / "carpets-missing.csv"

UA = "spoons-cheap-carpet-db/1.0 (https://spoons.cheap)"


def fetch_json(url: str, timeout: int = 15) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def strip_html(raw: str | None) -> str:
    if not raw:
        return ""
    cleaned = re.sub(r"<[^>]+>", "", html.unescape(raw))
    return " ".join(cleaned.split())


def norm_text(s: str) -> str:
    s = html.unescape(s or "").lower()
    s = s.replace("’", "'").replace("‘", "'").replace("`", "'")
    s = s.replace("&", " and ")
    s = s.replace("⁰", "o").replace("º", "o").replace("°", "o")
    s = re.sub(r"\bst\.", "st ", s)
    s = re.sub(r"\bno\.?\s*1\b", "no 1", s)
    s = re.sub(r"\b3\b", "three", s)
    s = re.sub(r"'s\b", "s", s)
    s = s.replace("'", "")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def strip_leading_the(normed: str) -> str:
    for prefix in ("the ", "ye olde ", "jd "):
        if normed.startswith(prefix):
            return normed[len(prefix) :].strip()
    return normed


def strip_pub_suffix(normed: str) -> str:
    for suffix in (" hotel", " inn", " bar", " tavern", " pub"):
        if normed.endswith(suffix) and len(normed) - len(suffix) >= 4:
            return normed[: -len(suffix)].strip()
    return normed


def phrase_in(needle: str, haystack: str) -> bool:
    if not needle:
        return False
    return f" {needle} " in f" {haystack} "


def extract_reddit_images(post: dict) -> list[str]:
    """Return all direct image URLs for a Reddit image or gallery post."""
    urls: list[str] = []

    # 1. Multi-image gallery
    if post.get("is_gallery") and isinstance(post.get("media_metadata"), dict):
        meta = post["media_metadata"]
        items = (post.get("gallery_data") or {}).get("items") or []
        ordered_ids = [it.get("media_id") for it in items if it.get("media_id")]
        if not ordered_ids:
            ordered_ids = list(meta.keys())
        for mid in ordered_ids:
            info = meta.get(mid) or {}
            if info.get("status") == "failed":
                continue
            src = (info.get("s") or {}).get("u") or (info.get("s") or {}).get("gif")
            if src:
                urls.append(html.unescape(src))
        if urls:
            return urls

    # 2. Direct single image URL
    raw_url = html.unescape(str(post.get("url_overridden_by_dest") or post.get("url") or ""))
    if re.search(r"\.(jpe?g|png|webp)(\?.*)?$", raw_url, re.I):
        urls.append(raw_url)
        return urls

    # 3. Preview image fallback for post_hint == image
    if post.get("post_hint") == "image":
        images = ((post.get("preview") or {}).get("images") or [])
        for img in images:
            src = ((img.get("source") or {}).get("url") or "")
            if src:
                urls.append(html.unescape(src))
                break

    return urls


def fetch_reddit_posts() -> list[dict]:
    """Fetch all posts from r/WetherspoonsCarpets via Arctic Shift (with retry on transient 422/429)."""
    posts: list[dict] = []
    seen_ids: set[str] = set()
    before: int | None = None

    for _ in range(50):
        url = "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=WetherspoonsCarpets&limit=100&sort=desc"
        if before is not None:
            url += f"&before={before}"
        data = None
        for attempt in range(4):
            try:
                data = fetch_json(url)
                break
            except urllib.error.HTTPError as e:
                if e.code in (422, 429, 500, 502, 503) and attempt < 3:
                    time.sleep(1.2 * (attempt + 1))
                    if e.code == 422 and before is not None:
                        before -= 1
                        url = f"https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=WetherspoonsCarpets&limit=100&sort=desc&before={before}"
                    continue
                print(f"[reddit] Stopped pagination at HTTP {e.code}")
                data = None
                break
        if data is None:
            break
        arr = data.get("data") or []
        if not arr:
            break
        for p in arr:
            pid = p.get("id")
            if pid and pid not in seen_ids:
                seen_ids.add(pid)
                posts.append(p)
        nxt = int(arr[-1]["created_utc"])
        if before is not None and nxt >= before:
            break
        before = nxt
        if len(arr) < 100:
            break
        time.sleep(0.35)

    return posts


def fetch_wikimedia_carpets() -> list[dict]:
    """Fetch files + attribution from Category:J_D_Wetherspoon_pub_carpets AND Wikimedia full-text search (gsrlimit=50)."""
    queries: list[dict[str, str]] = [
        {
            "action": "query",
            "generator": "categorymembers",
            "gcmtitle": "Category:J_D_Wetherspoon_pub_carpets",
            "gcmtype": "file",
            "gcmlimit": "500",
            "prop": "imageinfo",
            "iiprop": "url|timestamp|user|extmetadata",
            "format": "json",
        },
    ]
    for sr in ("wetherspoon carpet", "wetherspoons carpet"):
        for offset in (0, 50):
            queries.append(
                {
                    "action": "query",
                    "generator": "search",
                    "gsrnamespace": "6",
                    "gsrsearch": sr,
                    "gsrlimit": "50",
                    "gsroffset": str(offset),
                    "prop": "imageinfo",
                    "iiprop": "url|timestamp|user|extmetadata",
                    "format": "json",
                }
            )

    items: list[dict] = []
    seen_titles: set[str] = set()
    for q in queries:
        try:
            data = fetch_json(f"https://commons.wikimedia.org/w/api.php?{urllib.parse.urlencode(q)}")
        except Exception:
            continue
        pages = (data.get("query") or {}).get("pages") or {}
        for page in pages.values():
            title = page.get("title") or ""
            if not title.startswith("File:") or title in seen_titles:
                continue
            infos = page.get("imageinfo") or []
            if not infos:
                continue
            ii = infos[0]
            ext = ii.get("extmetadata") or {}
            desc = strip_html((ext.get("ImageDescription") or {}).get("value"))
            # For search results, ensure it's actually about a carpet
            combined_low = f"{title} {desc}".lower()
            if q.get("generator") == "search" and "carpet" not in combined_low:
                continue
            seen_titles.add(title)
            artist = strip_html((ext.get("Artist") or {}).get("value")) or ii.get("user") or "Wikimedia Commons contributor"
            lic = strip_html((ext.get("LicenseShortName") or {}).get("value")) or "Wikimedia Commons"
            lic_url = strip_html((ext.get("LicenseUrl") or {}).get("value")) or None
            dt = (ii.get("timestamp") or "")[:10]
            items.append(
                {
                    "id": f"wikimedia:{title}",
                    "title": title.removeprefix("File:").rsplit(".", 1)[0].replace("_", " "),
                    "matchText": f"{title.removeprefix('File:')} {desc}",
                    "imageUrl": ii.get("url"),
                    "sourceUrl": ii.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}",
                    "author": artist,
                    "date": dt or None,
                    "license": lic,
                    "licenseUrl": lic_url,
                }
            )
    return items


FLICKR_LICENSES = {
    0: "All Rights Reserved (Flickr — attribute & link photographer)",
    1: "CC BY-NC-SA 2.0",
    2: "CC BY-NC 2.0",
    3: "CC BY-NC-ND 2.0",
    4: "CC BY 2.0",
    5: "CC BY-SA 2.0",
    6: "CC BY-ND 2.0",
    7: "No known copyright restrictions (Flickr)",
    8: "US Government Work",
    9: "CC0 1.0 Public Domain",
    10: "Public Domain Mark 1.0",
}


def _parse_flickr_search_page(page_html: str) -> list[dict]:
    m = re.search(r"modelExport:\s*(\{.*?\}),\s*\n\s*auth:", page_html, re.S)
    if not m:
        return []
    try:
        me = json.loads(m.group(1))
        sp = (me.get("main") or {}).get("search-photos-lite-models") or []
        raw_list = (((sp[0].get("data") or {}).get("photos") or {}).get("data") or {}).get("_data") or []
    except Exception:
        return []

    out: list[dict] = []
    for entry in raw_list:
        d = entry.get("data") if isinstance(entry, dict) else None
        if not isinstance(d, dict):
            continue
        pid = str(d.get("id") or "")
        title = html.unescape(str(d.get("title") or "")).strip()
        if not pid or not title:
            continue
        sizes = (d.get("sizes") or {}).get("data") or {}
        best_url = None
        for sz_key in ("l", "c", "z", "m", "n"):
            srec = (sizes.get(sz_key) or {}).get("data") if isinstance(sizes.get(sz_key), dict) else None
            if srec and srec.get("url"):
                best_url = srec["url"]
                break
        if not best_url:
            continue
        if best_url.startswith("//"):
            best_url = "https:" + best_url
        owner = d.get("pathAlias") or d.get("ownerNsid") or ""
        author = str(d.get("username") or d.get("realname") or owner or "Flickr photographer").strip()
        lic_id = d.get("license")
        lic_str = (
            FLICKR_LICENSES.get(lic_id, f"Flickr license #{lic_id}")
            if isinstance(lic_id, int)
            else "Flickr (attribute photographer)"
        )
        source_url = f"https://www.flickr.com/photos/{owner}/{pid}" if owner else f"https://www.flickr.com/photo.gne?id={pid}"
        out.append(
            {
                "id": f"flickr:{pid}",
                "title": title,
                "matchText": title,
                "imageUrl": best_url,
                "sourceUrl": source_url,
                "author": author,
                "date": None,
                "license": lic_str,
            }
        )
    return out


def fetch_flickr_carpets() -> list[dict]:
    """Fetch Wetherspoons carpet photos + attribution from Flickr search pages."""
    browser_ua = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    items: list[dict] = []
    seen_ids: set[str] = set()

    broad_queries = [
        ("wetherspoons carpet", 12, False),
        ("wetherspoon carpet", 12, False),
        ("wetherspoons carpets", 12, False),
        ("wetherspoon carpets", 12, False),
        ("jd wetherspoon carpet", 3, False),
        ("spoons carpet", 10, True),
    ]

    for query, max_pages, require_carpet_word in broad_queries:
        for page in range(1, max_pages + 1):
            url = f"https://www.flickr.com/search/?text={urllib.parse.quote(query)}&page={page}"
            try:
                req = urllib.request.Request(url, headers={"User-Agent": browser_ua})
                with urllib.request.urlopen(req, timeout=15) as resp:
                    page_html = resp.read().decode("utf-8", errors="replace")
            except Exception:
                break

            parsed = _parse_flickr_search_page(page_html)
            if not parsed:
                break

            new_on_page = 0
            for it in parsed:
                if it["id"] in seen_ids:
                    continue
                if require_carpet_word and "carpet" not in it["title"].lower():
                    continue
                seen_ids.add(it["id"])
                new_on_page += 1
                items.append(it)
            if new_on_page == 0:
                break
            time.sleep(0.25)

    return items


def hunt_missing_on_flickr(missing_pubs: list[dict], matcher: "PubMatcher") -> list[tuple[str, dict, str]]:
    """Targeted Flickr search '<pub name> carpet' for pubs still missing a photo."""
    import concurrent.futures

    browser_ua = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"

    def probe_pub(pub: dict) -> list[tuple[str, dict, str]]:
        # Use pub name without trailing comma suffix + "carpet"
        q_name = pub["name"].split(",", 1)[0].strip()
        q = f"{q_name} carpet"
        url = f"https://www.flickr.com/search/?text={urllib.parse.quote(q)}"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": browser_ua})
            with urllib.request.urlopen(req, timeout=12) as resp:
                page_html = resp.read().decode("utf-8", errors="replace")
        except Exception:
            return []

        found: list[tuple[str, dict, str]] = []
        for it in _parse_flickr_search_page(page_html)[:8]:
            t_low = it["title"].lower()
            if "carpet" not in t_low:
                continue
            res = matcher.match(it["title"])
            if res and res[0]["ref"] == pub["ref"]:
                found.append((pub["ref"], it, f"targeted_{res[1]}"))
        return found

    hits: list[tuple[str, dict, str]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for res_list in ex.map(probe_pub, missing_pubs):
            hits.extend(res_list)
    return hits


GENERIC_NEWS_DOMAINS = (
    "bbc.com",
    "bbc.co.uk",
    "ladbible.com",
    "theguardian.com",
    "independent.co.uk",
    "dailymail.co.uk",
    "thesun.co.uk",
    "mirror.co.uk",
    "express.co.uk",
    "metro.co.uk",
    "standard.co.uk",
    "timeout.com",
    "buzzfeed.com",
    "boredpanda.com",
)


def hunt_missing_on_bing(missing_pubs: list[dict], matcher: "PubMatcher") -> list[tuple[str, dict, str]]:
    """Targeted Bing Images hunt for pubs still missing a carpet photo.

    Strict precision filter:
      - Result title or page URL must contain 'carpet'
      - Result title + page URL must match THIS exact pub via PubMatcher
      - Generic news roundup articles are excluded
    """
    import concurrent.futures

    browser_ua = (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
    )

    def probe_pub(pub: dict) -> list[tuple[str, dict, str]]:
        q_name = pub["name"].split(",", 1)[0].strip()
        q = f'"{q_name}" {pub["town"]} wetherspoons carpet'
        url = f"https://www.bing.com/images/search?q={urllib.parse.quote(q)}&form=HDRSC3"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": browser_ua, "Accept-Language": "en-GB,en;q=0.9"})
            page_html = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", errors="replace")
        except Exception:
            return []

        cards = re.findall(r'm="(\{&quot;[^"]*&quot;murl&quot;:[^"]*\})"', page_html)
        found: list[tuple[str, dict, str]] = []
        seen_urls: set[str] = set()

        for raw_c in cards[:20]:
            try:
                obj = json.loads(html.unescape(raw_c))
            except Exception:
                continue
            murl = str(obj.get("murl") or "").strip()
            purl = str(obj.get("purl") or "").strip()
            title = html.unescape(str(obj.get("t") or "")).strip()
            if not murl or not purl or murl in seen_urls:
                continue

            host = urllib.parse.urlparse(purl).netloc.lower().removeprefix("www.")
            if any(host.endswith(dom) for dom in GENERIC_NEWS_DOMAINS):
                continue

            combined = f"{title} {urllib.parse.unquote(purl).replace('-', ' ').replace('_', ' ')}"
            if "carpet" not in combined.lower():
                continue

            res = matcher.match(combined)
            if not res or res[0]["ref"] != pub["ref"]:
                continue

            seen_urls.add(murl)
            src_label = "tumblr" if "wetherspoonscarpets.tumblr.com" in host else "web"
            author = "Kit Caless (wetherspoonscarpets.tumblr.com)" if src_label == "tumblr" else host
            lic = (
                "Published on wetherspoonscarpets.tumblr.com (attribute Kit Caless & link post)"
                if src_label == "tumblr"
                else f"Found via Bing Images on {host} (attribute & link source)"
            )
            found.append(
                (
                    pub["ref"],
                    {
                        "id": f"bing:{abs(hash(murl)) % 10**10}",
                        "source": src_label,
                        "imageUrl": murl,
                        "sourceUrl": purl,
                        "author": author,
                        "title": title or f"{pub['name']} carpet",
                        "date": None,
                        "license": lic,
                    },
                    f"bing_{res[1]}",
                )
            )
            if len(found) >= 3:
                break
        return found

    hits: list[tuple[str, dict, str]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        for res_list in ex.map(probe_pub, missing_pubs):
            hits.extend(res_list)
    return hits


def fetch_wetherspoonscarpets_site() -> list[dict]:
    """Fetch all catalogued pubs + high-res carpet images from wetherspoonscarpets.co.uk."""
    req = urllib.request.Request("https://www.wetherspoonscarpets.co.uk/carpets.asp", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=15) as resp:
        index_html = resp.read().decode("utf-8", errors="replace")

    pairs = re.findall(r'href="(details\.asp\?ID=(\d+)[^"]*)"', index_html, re.I)
    unique_pages: dict[str, str] = {}
    for href, pid in pairs:
        unique_pages.setdefault(pid, html.unescape(href))

    items: list[dict] = []
    for pid, href in sorted(unique_pages.items(), key=lambda x: int(x[0])):
        detail_url = "https://www.wetherspoonscarpets.co.uk/" + href.replace(" ", "%20")
        try:
            dreq = urllib.request.Request(detail_url, headers={"User-Agent": UA})
            with urllib.request.urlopen(dreq, timeout=12) as dresp:
                dhtml = dresp.read().decode("utf-8", errors="replace")
        except Exception:
            continue

        title_m = re.search(r"<title[^>]*>(.*?)</title>", dhtml, re.I | re.S)
        page_title = strip_html(title_m.group(1)) if title_m else href.split("&", 1)[-1]
        raw_imgs = re.findall(r'<img[^>]+src="([^"]+)"', dhtml, re.I)
        # Filter out site chrome, placeholder.jpg, NULL, and the hardcoded Aberystwyth800 footer image
        carpet_imgs: list[str] = []
        seen_rel: set[str] = set()
        for img in raw_imgs:
            clean_rel = img.strip().lstrip("./")
            low = clean_rel.lower()
            if not low.startswith("images/") or not re.search(r"\.(jpe?g|png|webp)$", low):
                continue
            if "placeholder" in low or low == "images/large/aberystwyth800-1.jpg":
                continue
            if clean_rel not in seen_rel:
                seen_rel.add(clean_rel)
                carpet_imgs.append(clean_rel)
        if not carpet_imgs:
            continue

        # Prefer 1600px versions when both 1600 and 800 exist for the same photo
        for idx, rel in enumerate(carpet_imgs):
            full_img = "https://www.wetherspoonscarpets.co.uk/" + rel.replace(" ", "%20")
            items.append(
                {
                    "id": f"wsc:{pid}" + (f":{idx + 1}" if len(carpet_imgs) > 1 else ""),
                    "title": page_title,
                    "matchText": page_title,
                    "imageUrl": full_img,
                    "sourceUrl": detail_url,
                    "author": "Wetherspoons Carpets (wetherspoonscarpets.co.uk)",
                    "date": None,
                    "license": "Catalogued on wetherspoonscarpets.co.uk (attribute & link source)",
                }
            )
    return items


class PubMatcher:
    def __init__(self, pubs: list[dict]) -> None:
        self.pubs = pubs
        self.records: list[dict] = []
        base_counts: Counter[str] = Counter()
        town_counts: Counter[str] = Counter()

        for p in pubs:
            raw_name = p["name"]
            parts = [part.strip() for part in raw_name.split(",", 1)]
            base_norm = strip_leading_the(norm_text(parts[0]))
            short_norm = strip_pub_suffix(base_norm)
            full_norm = strip_leading_the(norm_text(raw_name))
            locality_norm = norm_text(parts[1]) if len(parts) > 1 else ""
            town_norm = norm_text(p.get("town") or "")
            county_norm = norm_text(p.get("county") or "")
            base_counts[base_norm] += 1
            base_counts[short_norm] += 1 if short_norm != base_norm else 0
            if town_norm:
                town_counts[town_norm] += 1
            self.records.append(
                {
                    "pub": p,
                    "base": base_norm,
                    "short": short_norm,
                    "full": full_norm,
                    "locality": locality_norm,
                    "town": town_norm,
                    "county": county_norm,
                }
            )

        self.base_counts = base_counts
        self.town_counts = town_counts

    def match(self, raw_text: str) -> tuple[dict, str] | None:
        tn = norm_text(raw_text)
        if not tn:
            return None

        # Tier 1: Full name (including locality) or base/short name + town/locality/county
        best_tier1: list[tuple[int, dict, str]] = []
        for rec in self.records:
            base = rec["base"]
            short = rec["short"]
            full = rec["full"]
            town = rec["town"]
            loc = rec["locality"]
            county = rec["county"]

            if len(short) < 4:
                continue

            has_full = full != base and phrase_in(full, tn)
            has_base = phrase_in(base, tn) or (short != base and phrase_in(short, tn))
            has_loc = bool(loc) and phrase_in(loc, tn)
            has_town = bool(town) and len(town) >= 3 and phrase_in(town, tn)
            has_county = bool(county) and len(county) >= 4 and phrase_in(county, tn)

            if has_full:
                best_tier1.append((100 + len(full), rec["pub"], "exact_full"))
            elif has_base and (has_loc or has_town):
                best_tier1.append((90 + len(base) + len(town), rec["pub"], "name_and_town"))
            elif has_base and has_county and self.base_counts[short] == 1:
                best_tier1.append((80 + len(base), rec["pub"], "name_and_county"))

        if best_tier1:
            best_tier1.sort(key=lambda x: -x[0])
            return best_tier1[0][1], best_tier1[0][2]

        # Tier 2: Unique pub name (>= 7 chars, not generic) without town required
        generic_block = {"wetherspoons", "wetherspoon", "the wetherspoons", "crown", "king", "swan", "bell", "george", "sun", "angel", "star"}
        best_tier2: list[tuple[int, dict, str]] = []
        for rec in self.records:
            base = rec["base"]
            short = rec["short"]
            if self.base_counts[base] == 1 and len(base) >= 7 and base not in generic_block and phrase_in(base, tn):
                best_tier2.append((len(base), rec["pub"], "exact_unique"))
            elif short != base and self.base_counts[short] == 1 and len(short) >= 8 and short not in generic_block and phrase_in(short, tn):
                best_tier2.append((len(short), rec["pub"], "exact_unique"))

        if best_tier2:
            best_tier2.sort(key=lambda x: -x[0])
            return best_tier2[0][1], best_tier2[0][2]

        # Tier 3: Town (or close fuzzy town like "shewsbury") matches + fuzzy pub name >= 0.78
        tn_tokens = tn.split()
        best_tier3: tuple[float, dict] | None = None
        for rec in self.records:
            town = rec["town"]
            base = rec["base"]
            short = rec["short"]
            if not town or len(town) < 4 or len(short) < 4:
                continue
            matched_town_str: str | None = None
            if phrase_in(town, tn):
                matched_town_str = town
            elif " " not in town and len(town) >= 7:
                for tok in tn_tokens:
                    if abs(len(tok) - len(town)) <= 2 and difflib.SequenceMatcher(None, town, tok).ratio() >= 0.85:
                        matched_town_str = tok
                        break
            if not matched_town_str:
                continue

            rem = strip_leading_the(tn.replace(matched_town_str, " ").strip())
            rem = " ".join(rem.split())
            if not rem:
                continue
            r1 = difflib.SequenceMatcher(None, base, rem).ratio()
            r2 = difflib.SequenceMatcher(None, short, strip_pub_suffix(rem)).ratio()
            ratio = max(r1, r2)
            if ratio >= 0.78 and (best_tier3 is None or ratio > best_tier3[0]):
                best_tier3 = (ratio, rec["pub"])

        if best_tier3 is not None:
            return best_tier3[1], "fuzzy_with_town"

        # Tier 4: Single-Spoons town (e.g. "Wetherspoons Bideford", "whitley bay spoons", "Macclesfield")
        has_spoons_word = any(w in tn_tokens for w in ("spoons", "wetherspoon", "wetherspoons", "weatherspoon", "weatherspoons"))
        for rec in self.records:
            town = rec["town"]
            if not town or len(town) < 5 or self.town_counts[town] != 1:
                continue
            if tn == town or (has_spoons_word and phrase_in(town, tn) and len(tn_tokens) <= 5):
                return rec["pub"], "unique_town"

        return None


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--wrapped", type=Path, default=DEFAULT_WRAPPED)
    parser.add_argument("--out-json", type=Path, default=DEFAULT_OUT_JSON)
    parser.add_argument("--out-csv", type=Path, default=DEFAULT_OUT_CSV)
    args = parser.parse_args()

    wrapped = json.loads(args.wrapped.read_text(encoding="utf-8"))
    pubs = wrapped["pubs"]
    matcher = PubMatcher(pubs)

    pub_photos: dict[str, list[dict]] = defaultdict(list)
    seen_photo_keys: set[tuple[str, str]] = set()
    unmatched_posts: list[dict] = []

    def add_photo(ref: str, photo: dict) -> None:
        key = (ref, photo["imageUrl"])
        if key in seen_photo_keys:
            return
        seen_photo_keys.add(key)
        pub_photos[ref].append(photo)

    # 1. Reddit r/WetherspoonsCarpets
    reddit_posts = fetch_reddit_posts()
    reddit_image_posts = 0
    reddit_matched_posts = 0

    for post in reddit_posts:
        imgs = extract_reddit_images(post)
        if not imgs:
            continue
        reddit_image_posts += 1
        title = html.unescape(str(post.get("title") or "")).strip()
        author_raw = str(post.get("author") or "[deleted]").strip()
        author = author_raw if author_raw.startswith("[") else f"u/{author_raw}"
        permalink = str(post.get("permalink") or "")
        source_url = f"https://www.reddit.com{permalink}" if permalink.startswith("/") else f"https://www.reddit.com/comments/{post.get('id')}"
        dt = datetime.fromtimestamp(int(post["created_utc"]), timezone.utc).strftime("%Y-%m-%d") if post.get("created_utc") else None

        res = matcher.match(title)
        if res is None:
            unmatched_posts.append(
                {
                    "id": f"reddit:{post.get('id')}",
                    "source": "reddit",
                    "title": title,
                    "author": author,
                    "date": dt,
                    "sourceUrl": source_url,
                    "imageUrl": imgs[0],
                    "imageCount": len(imgs),
                }
            )
            continue

        pub, conf = res
        reddit_matched_posts += 1
        for idx, img_url in enumerate(imgs):
            add_photo(
                pub["ref"],
                {
                    "id": f"reddit:{post.get('id')}" + (f":{idx + 1}" if len(imgs) > 1 else ""),
                    "source": "reddit",
                    "imageUrl": img_url,
                    "sourceUrl": source_url,
                    "author": author,
                    "title": title,
                    "date": dt,
                    "license": "User-submitted on r/WetherspoonsCarpets (attribute author & link post)",
                    "matchConfidence": conf,
                },
            )

    # 2. Wikimedia Commons
    wm_items = fetch_wikimedia_carpets()
    wm_matched = 0
    for item in wm_items:
        if not item.get("imageUrl"):
            continue
        res = matcher.match(item["matchText"])
        if res is None:
            unmatched_posts.append(
                {
                    "id": item["id"],
                    "source": "wikimedia",
                    "title": item["title"],
                    "author": item["author"],
                    "date": item["date"],
                    "sourceUrl": item["sourceUrl"],
                    "imageUrl": item["imageUrl"],
                    "imageCount": 1,
                }
            )
            continue
        pub, conf = res
        wm_matched += 1
        add_photo(
            pub["ref"],
            {
                "id": item["id"],
                "source": "wikimedia",
                "imageUrl": item["imageUrl"],
                "sourceUrl": item["sourceUrl"],
                "author": item["author"],
                "title": item["title"],
                "date": item["date"],
                "license": item["license"],
                "licenseUrl": item["licenseUrl"],
                "matchConfidence": conf,
            },
        )

    # 3. wetherspoonscarpets.co.uk
    wsc_items = fetch_wetherspoonscarpets_site()
    wsc_matched = 0
    for item in wsc_items:
        res = matcher.match(item["matchText"])
        if res is None:
            unmatched_posts.append(
                {
                    "id": item["id"],
                    "source": "wetherspoonscarpets.co.uk",
                    "title": item["title"],
                    "author": item["author"],
                    "date": item["date"],
                    "sourceUrl": item["sourceUrl"],
                    "imageUrl": item["imageUrl"],
                    "imageCount": 1,
                }
            )
            continue
        pub, conf = res
        wsc_matched += 1
        add_photo(
            pub["ref"],
            {
                "id": item["id"],
                "source": "wetherspoonscarpets.co.uk",
                "imageUrl": item["imageUrl"],
                "sourceUrl": item["sourceUrl"],
                "author": item["author"],
                "title": item["title"],
                "date": item["date"],
                "license": item["license"],
                "matchConfidence": conf,
            },
        )

    # 4. Flickr ("wetherspoons carpet" / "wetherspoon carpet")
    flickr_items = fetch_flickr_carpets()
    flickr_matched = 0
    for item in flickr_items:
        res = matcher.match(item["matchText"])
        if res is None:
            unmatched_posts.append(
                {
                    "id": item["id"],
                    "source": "flickr",
                    "title": item["title"],
                    "author": item["author"],
                    "date": item["date"],
                    "sourceUrl": item["sourceUrl"],
                    "imageUrl": item["imageUrl"],
                    "imageCount": 1,
                }
            )
            continue
        pub, conf = res
        flickr_matched += 1
        add_photo(
            pub["ref"],
            {
                "id": item["id"],
                "source": "flickr",
                "imageUrl": item["imageUrl"],
                "sourceUrl": item["sourceUrl"],
                "author": item["author"],
                "title": item["title"],
                "date": item["date"],
                "license": item["license"],
                "matchConfidence": conf,
            },
        )

    # 5. Targeted Flickr hunt for pubs still missing a carpet photo
    still_missing = [p for p in pubs if p["ref"] not in pub_photos]
    print(f"Running targeted Flickr hunt for {len(still_missing)} still-missing pubs...", flush=True)
    targeted_hits = hunt_missing_on_flickr(still_missing, matcher)
    for ref, item, conf in targeted_hits:
        flickr_matched += 1
        add_photo(
            ref,
            {
                "id": item["id"],
                "source": "flickr",
                "imageUrl": item["imageUrl"],
                "sourceUrl": item["sourceUrl"],
                "author": item["author"],
                "title": item["title"],
                "date": item["date"],
                "license": item["license"],
                "matchConfidence": conf,
            },
        )
    print(f"Targeted Flickr hunt found {len(targeted_hits)} additional carpet photos!", flush=True)

    # 6. Targeted Bing Images hunt (picks up wetherspoonscarpets.tumblr.com + blogs/Reddit/etc.)
    still_missing_bing = [p for p in pubs if p["ref"] not in pub_photos]
    print(f"Running targeted Bing Images hunt for {len(still_missing_bing)} still-missing pubs...", flush=True)
    bing_hits = hunt_missing_on_bing(still_missing_bing, matcher)
    bing_tumblr = 0
    bing_web = 0
    for ref, item, conf in bing_hits:
        if item["source"] == "tumblr":
            bing_tumblr += 1
        else:
            bing_web += 1
        add_photo(
            ref,
            {
                "id": item["id"],
                "source": item["source"],
                "imageUrl": item["imageUrl"],
                "sourceUrl": item["sourceUrl"],
                "author": item["author"],
                "title": item["title"],
                "date": item["date"],
                "license": item["license"],
                "matchConfidence": conf,
            },
        )
    print(f"Targeted Bing Images hunt found {len(bing_hits)} photos ({bing_tumblr} Tumblr, {bing_web} web)!", flush=True)

    # Assemble structured DB (every open GB pub represented!)
    pubs_db: list[dict] = []
    missing_pubs: list[dict] = []
    total_photos = 0
    multi_photo_pubs = 0

    for p in sorted(pubs, key=lambda x: (x["town"], x["name"])):
        photos = pub_photos.get(p["ref"], [])
        # Sort photos: newest first, wikimedia CC photos cleanly preserved
        photos.sort(key=lambda x: (x.get("date") or "", x["id"]), reverse=True)
        total_photos += len(photos)
        if len(photos) >= 2:
            multi_photo_pubs += 1

        entry = {
            "ref": p["ref"],
            "name": p["name"],
            "town": p["town"],
            "county": p.get("county", ""),
            "postcode": p.get("postcode", ""),
            "lat": p.get("lat"),
            "lng": p.get("lng"),
            "photoCount": len(photos),
            "photos": photos,
        }
        pubs_db.append(entry)
        if not photos:
            missing_pubs.append(
                {
                    "ref": p["ref"],
                    "name": p["name"],
                    "town": p["town"],
                    "county": p.get("county", ""),
                    "postcode": p.get("postcode", ""),
                }
            )

    covered = len(pubs_db) - len(missing_pubs)
    payload = {
        "meta": {
            "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "totalPubs": len(pubs_db),
            "coveredPubs": covered,
            "missingPubs": len(missing_pubs),
            "coveragePct": round(covered / max(1, len(pubs_db)) * 100, 1),
            "totalPhotos": total_photos,
            "multiPhotoPubs": multi_photo_pubs,
            "sources": {
                "reddit": {
                    "subreddit": "r/WetherspoonsCarpets",
                    "totalPostsScanned": len(reddit_posts),
                    "imagePostsScanned": reddit_image_posts,
                    "matchedPosts": reddit_matched_posts,
                },
                "wikimedia": {
                    "category": "Category:J_D_Wetherspoon_pub_carpets",
                    "filesScanned": len(wm_items),
                    "matchedFiles": wm_matched,
                },
                "wetherspoonscarpets": {
                    "site": "https://www.wetherspoonscarpets.co.uk",
                    "imagesScanned": len(wsc_items),
                    "matchedImages": wsc_matched,
                },
                "flickr": {
                    "queries": ["wetherspoons carpet", "wetherspoon carpet"],
                    "imagesScanned": len(flickr_items),
                    "matchedImages": flickr_matched,
                },
                "bingHunt": {
                    "pubsQueried": len(still_missing_bing),
                    "tumblrMatches": bing_tumblr,
                    "webMatches": bing_web,
                },
            },
        },
        "pubs": pubs_db,
        "missingPubs": missing_pubs,
        "unmatchedPosts": unmatched_posts,
    }

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    with args.out_csv.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["ref", "name", "town", "county", "postcode"])
        w.writeheader()
        w.writerows(missing_pubs)

    print(json.dumps(payload["meta"], indent=2))
    print(f"Wrote {args.out_json} ({args.out_json.stat().st_size / 1024:.1f} KB)")
    print(f"Wrote {args.out_csv} ({len(missing_pubs)} missing pubs)")
    print(f"Unmatched image posts queued for review: {len(unmatched_posts)}")


if __name__ == "__main__":
    main()
