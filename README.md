# spoons.cheap

Browser client for finding Wetherspoons venues, comparing drinks by price per unit, and viewing price history. It also hosts **Spoons Wrapped 2026**, a tap-through story about each pub's prices and its carpet.

## Development

```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```

The development server runs on port 3000 and proxies `/price-api` to `https://api.spoons.cheap`. Node version is pinned in `.node-version`.

## How it fits together

There is no router library. `src/App.tsx` reads the URL itself and shows one of two apps:

| URL | What renders | Where the data comes from |
|---|---|---|
| `/` | Drink finder: pick a pub, see its drinks ranked by value and their price history | Live API (`src/api`, via `/price-api`) |
| `/wrapped`, `/wrapped/:venueRef` | Spoons Wrapped, loaded lazily as its own chunk | One static file, `public/wrapped-2026.json` |

Wrapped makes no API calls. Everything it shows is precomputed into `public/wrapped-2026.json` by the Python scripts in `scripts/` (see [scripts/README.md](scripts/README.md)).

```
src/
  App.tsx, Search.tsx, SearchResults.tsx   drink finder shell and routing
  api/  hooks/  lib/  components/          drink finder data access, viewport hooks, shared UI
  wrapped/                                 everything under /wrapped
public/
  wrapped-2026.json                        generated Wrapped dataset (do not edit by hand)
  carpets/{venueRef}.svg                   generated seamless carpet tiles, one per pub
  easter-egg/split-the-g/                  self-contained Split the G mini-game
  _redirects                               Cloudflare Pages SPA fallback so /wrapped/... deep links work
data/                                      source data for the carpets and drink-name aliases
scripts/                                   data pipeline (Python)
```

### Spoons Wrapped (`src/wrapped`)

`WrappedPage.tsx` loads the dataset and switches between three modes:

- **pick**: the entry poster with pub search, "use my location" and quick picks.
- **story**: `WrappedStory.tsx`, the full-screen slide story for one pub.
- **explore**: the deep-dive page made of `UkPriceMap`, `NationalReport`, `PubBattle` and `HigherLowerGame`.

Shared pieces: `types.ts` describes the dataset, `helpers.ts` holds tier copy, formatters and distance maths, and `carpetHelpers.ts` turns a carpet palette into names and colours.

The story is split so each file has one job:

| File | Job |
|---|---|
| `WrappedStory.tsx` | Navigation (tap, swipe, arrow keys, Space, Esc, progress bar) and the UI state that must outlive a single slide |
| `story/slideDeck.ts` | Which slides a pub gets (`buildSlideList`) and each slide's colours (`themeForSlide`) |
| `story/slides/*.tsx` | One component per slide. They take props and hold no navigation logic |
| `story/StoryBackdrop.tsx` | The decorative layer behind each slide: the pub's carpet, snow, or a motif |
| `story/StoryChrome.tsx` | Progress bar, pub title, header buttons and the footer controls |
| `story/useShareActions.ts`, `story/shareText.ts` | Download, native share and copy actions, and the text they produce |
| `shareCardCanvas.ts` | Draws the downloadable 1080×1920 share card and the carpet wallpaper on a canvas |
| `story/useDocumentThemeColors.ts` | Tints the iOS status bar and safe areas to match the active slide |

To add a slide: add its name to `SlideKind` in `story/types.ts`, place it in `buildSlideList`, give it a theme in `themeForSlide`, write the component in `story/slides/`, and add a `case` to `renderSlide` in `WrappedStory.tsx`. TypeScript flags any of those steps you miss.

### Carpets

Most pubs have a hand-vectorized, seamlessly tiling SVG of their real carpet.

1. Photos and attribution for every pub are collected in `data/carpets-db.json`.
2. Each carpet is redrawn as an SVG repeat in `data/carpet-patterns/{venueRef}.svg`, following `scripts/CARPET_VECTORIZATION_PLAYBOOK.md`.
3. `scripts/sync-carpets-to-wrapped.py` copies those SVGs to `public/carpets/` and writes a small `carpet` object (tile size, palette, label) onto each pub in `public/wrapped-2026.json`. Pubs confirmed to have no carpet get `noCarpet` instead.

In the app, `CarpetPattern.tsx` tiles `/carpets/{venueRef}.svg` as a CSS background, and falls back to a generic lattice when a pub has no carpet. The same tile is reused by the story backdrops, the share card, the wallpaper download and Split the G.

### Split the G (Easter egg)

A standalone mini-game in `public/easter-egg/split-the-g/index.html`. It is plain HTML with its own fonts and is not part of the React build.

The story opens it in an iframe overlay (`story/SplitTheGOverlay.tsx`) from the 🍺 button in the story header or by shaking the phone. `story/splitTheG.ts` documents the contract: the query parameters that tell the game which pub and carpet to use, and the `close-split-g` message the game posts when the player quits. Bump `SPLIT_THE_G_VERSION` there whenever the game page changes, so browsers fetch the new copy.

## After regenerating the Wrapped data

Some copy is written by hand from the 2026 numbers and does not update itself. Re-check it whenever `public/wrapped-2026.json` changes:

- `story/slides/NationwideSlide.tsx` and `ShiftsSlide.tsx`: every named pub, drink and price.
- `story/slides/ReceiptSlide.tsx`: "Westminster" and "Oswestry", and the £14.50 / £20 thresholds.
- `story/slides/RoadTripSlide.tsx`: the cheapest pub's Carling and cheapest-pint prices.
- `story/slides/CostSlide.tsx` and `CheapSlide.tsx`: the Carling and house wine reference bars, and "9 in 10".
- `story/slides/CarpetSlide.tsx`: "770+ carpets".
- `WrappedPage.tsx`: the quick-pick labels, "776 UK pubs" and "8-slide".
- `index.html`: the pub count in the meta descriptions.

## Deployment

The site is a static Vite build (`dist/`) served by Cloudflare Pages. `public/_redirects` sends unknown paths to `index.html` so `/wrapped/...` links load the app.
