# Data scripts

Python scripts that produce the static data behind Spoons Wrapped. None of them run as part of `npm run build`; you run them by hand and commit what they write.

They need Python 3.10+. The carpet scripts also need Pillow.

## What produces what

| Output | Written by |
|---|---|
| `public/wrapped-2026.json` | `build-wrapped-data.py`, then `sync-carpets-to-wrapped.py` |
| `public/carpets/*.svg` | `sync-carpets-to-wrapped.py` (copies of `data/carpet-patterns/`) |
| `data/carpets-db.json`, `data/carpets-missing.csv` | `build-carpet-db.py`, `download-carpet-images.py`, and the one-off passes in `carpet-sourcing/` |
| `data/carpet-images/` (git-ignored, about 2 GB) | `download-carpet-images.py` |
| `data/carpet-patterns/*.svg` | Drawn per pub by following `CARPET_VECTORIZATION_PLAYBOOK.md`. No script generates them |
| `data/drink-aliases.json` | Edited by hand, using `audit-drink-aliases.py` to find candidates |

## Rebuilding the Wrapped dataset

```sh
python3 scripts/build-wrapped-data.py --export-dir /path/to/export --venues /path/to/venues.json
python3 scripts/sync-carpets-to-wrapped.py
```

Run both, in that order. `build-wrapped-data.py` rewrites `public/wrapped-2026.json` from scratch and knows nothing about carpets, so every pub loses its `carpet` / `noCarpet` fields until `sync-carpets-to-wrapped.py` adds them back.

- `--export-dir` is a price-history export containing `names.json`, `series.csv`, `pu_c.csv` and `pu_d.csv`. `--venues` is the venue list JSON. Always pass both: the built-in defaults point at a temporary directory on one machine.
- Drink names that differ only in spelling are merged using `data/drink-aliases.json`. To look for new duplicates, run `python3 scripts/audit-drink-aliases.py --export-dir /path/to/export` and add reviewed groups to that file. The audit only prints suggestions.
- The TypeScript shape of the output lives in `src/wrapped/types.ts`. Change the two together.
- Some slide copy is written by hand from the data. The root README lists what to re-check after a rebuild.

## Carpets

1. `build-carpet-db.py` builds `data/carpets-db.json`: every pub from the Wrapped dataset, matched to carpet photos from r/WetherspoonsCarpets, Wikimedia Commons, Flickr and wetherspoonscarpets.co.uk, with attribution.
2. `download-carpet-images.py` downloads those photos to `data/carpet-images/`, drops broken ones, removes duplicates and records hashes and sizes back into the database.
3. Each pub's carpet is redrawn as a seamless SVG tile in `data/carpet-patterns/{venueRef}.svg`, following `CARPET_VECTORIZATION_PLAYBOOK.md`. The pub's `tilePattern` entry in `carpets-db.json` records the tile size, palette and source photos.
4. `sync-carpets-to-wrapped.py` publishes the result: it copies the SVGs to `public/carpets/` and updates `public/wrapped-2026.json`. It is safe to re-run at any time.

Pubs confirmed to have no carpet are marked `noCarpet` in `carpets-db.json`, and the sync passes that through to the app.

`data/carpet-photos/` holds a few photos supplied directly rather than scraped.

### `carpet-sourcing/` (one-off passes)

These filled the gaps after the main sources ran out. They are kept as a record of where photos came from, and are not part of the repeatable pipeline.

| Script | What it did |
|---|---|
| `fetch-jdw-sheets.py`, `merge-jdw-carpets.py` | Built contact sheets from jdwetherspoon.com gallery photos, then merged the hand-picked ones into the database |
| `fetch-bing-interior-sheets.py`, `merge-bing-carpets.py` | The same, using Bing image search for interior photos |
| `hunt-final-28.py` | Last sweep for the final 28 pubs |

Each pair has a manual step in the middle: someone looks at the contact sheets and writes a `selected.json`. The working directories for those sheets are hard-coded near the top of each script, so change them before re-running one.
