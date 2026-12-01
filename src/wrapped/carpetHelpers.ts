import type { PubCarpet, PubFloor } from './types';

const CARPETS_ASSETS_BASE = (
  (import.meta.env?.VITE_CARPETS_ASSETS_URL as string | undefined) ||
  (import.meta.env?.PROD ? 'https://assets.spoonscarpets.com' : '/carpet-assets')
).replace(/\/$/, '');

export function carpetTileUrl(pubRef: string): string {
  return `${CARPETS_ASSETS_BASE}/patterns/${encodeURIComponent(pubRef)}.svg`;
}

export function floorTileUrl(pubRef: string): string {
  return `${CARPETS_ASSETS_BASE}/floors/${encodeURIComponent(pubRef)}.svg`;
}

export function spoonsCarpetsUrl(pubRef: string): string {
  return `https://spoonscarpets.com/?pub=${encodeURIComponent(pubRef)}`;
}

/** Carpet palettes come from extracted image data, so skip anything that isn't a full #rrggbb hex. */
function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace(/^#/, '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s: s * 100, l: l * 100 };
}

function hashHex(hex: string): number {
  let acc = 0;
  for (let i = 0; i < hex.length; i++) {
    acc = (acc * 31 + hex.charCodeAt(i)) >>> 0;
  }
  return acc;
}

function candidateShadeNames(hex: string): string[] {
  const { h, s, l } = hexToHsl(hex);

  if (l <= 14) return ['Guinness Black', 'Last Orders Charcoal', 'Midnight Slate'];
  if (l >= 86) return ['Pint Foam', 'Creamflow Ivory', 'Menu Cream'];
  if (s <= 14) {
    if (l < 38) return ['Pub Slate', 'Carpet Ash', 'Bar Stool Pewter'];
    if (l < 68) return ['Rainy High St', 'Pewter Wool', 'Weathered Stone'];
    return ['Oatmeal Weave', 'Warm Putty', 'Chalk Yarn'];
  }

  if (h < 15 || h >= 342) {
    if (l < 34) return ['Sticky Burgundy', 'Velvet Claret', 'Mulled Wine'];
    if (l < 58) return ['Axminster Crimson', 'Carpet Ruby', 'Pillarbox Wool'];
    return ['Rosé Blush', 'Terracotta Pile', 'Coral Yarn'];
  }
  if (h < 38) {
    if (l < 36) return ['Pub Oak', 'Mahogany Bar', 'Ale Mahogany'];
    if (l < 62) return ['Ruddles Amber', 'Spiced Copper', 'Rust Weave'];
    return ['Biscuit Wool', 'Sandstone Pile', 'Toasted Oat'];
  }
  if (h < 62) {
    if (l < 42) return ['Antique Brass', 'Olive Ochre', 'Dark Mustard'];
    if (l < 70) return ['Carling Gold', 'Taproom Ochre', 'Honey Yarn'];
    return ['Champagne Pile', 'Straw Weave', 'Buttercream'];
  }
  if (h < 155) {
    if (l < 30) return ['Snug Forest', 'Snooker Baize', 'Bottle Green'];
    if (l < 58) return ['Spoons Emerald', 'Moss Weave', 'Sage Pile'];
    return ['Mint Yarn', 'Pistachio Wool', 'Soft Lichen'];
  }
  if (h < 200) {
    if (l < 36) return ['2am Teal', 'Deep Petrol', 'Harbour Slate'];
    return ['Peacock Wool', 'Seafoam Pile', 'Lagoon Yarn'];
  }
  if (h < 258) {
    if (l < 30) return ['Axminster Navy', 'Midnight Blue', 'Carpet Indigo'];
    if (l < 58) return ['Royal Wool', 'Cobalt Pile', 'Cornflower Yarn'];
    return ['Powder Blue', 'Sky Weave', 'Periwinkle'];
  }
  if (h < 305) {
    if (l < 36) return ['Plum Velvet', 'Damson Pile', 'Aubergine Wool'];
    return ['Heather Yarn', 'Amethyst Weave', 'Lilac Wool'];
  }
  // 305–342 magenta/berry
  if (l < 40) return ['Berry Claret', 'Damson Wine', 'Mulberry Pile'];
  return ['Magenta Yarn', 'Orchid Weave', 'Rosewood'];
}

export type CarpetSwatch = {
  hex: string;
  name: string;
};

/** Turn a pub's extracted carpet hexes into a unique set of Spoons-themed shade names. */
export function buildCarpetSwatches(colors: string[], limit = 6): CarpetSwatch[] {
  const used = new Set<string>();
  const out: CarpetSwatch[] = [];

  for (const hex of colors) {
    if (out.length >= limit) break;
    if (!isHexColor(hex)) continue;
    const candidates = candidateShadeNames(hex);
    const startIdx = hashHex(hex) % candidates.length;
    let picked = candidates[startIdx];
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[(startIdx + i) % candidates.length];
      if (!used.has(candidate)) {
        picked = candidate;
        break;
      }
    }
    used.add(picked);
    out.push({ hex: hex.toLowerCase(), name: picked });
  }

  return out;
}

/** Pick the most vibrant mid-lightness color from the carpet for ambient glows & borders. */
export function pickCarpetAccent(colors: string[] | undefined, fallback = '#d9ff4f'): string {
  if (!colors || colors.length === 0) return fallback;
  let best = fallback;
  let bestScore = -1;
  for (const hex of colors) {
    if (!isHexColor(hex)) continue;
    const { s, l } = hexToHsl(hex);
    // Prefer saturated colors that aren't near-black or near-white
    const lightnessBonus = 1 - Math.abs(l - 54) / 54;
    const score = s * Math.max(0.15, lightnessBonus);
    if (score > bestScore) {
      bestScore = score;
      best = hex;
    }
  }
  return best;
}

/** Pick a deep harmonizing base hex from the carpet (clamped dark for readability). */
export function pickCarpetDark(colors: string[] | undefined, fallback = '#0b1812'): string {
  if (!colors || colors.length === 0) return fallback;
  let darkest = colors[0];
  let minL = 101;
  for (const hex of colors) {
    if (!isHexColor(hex)) continue;
    const { l } = hexToHsl(hex);
    if (l < minL) {
      minL = l;
      darkest = hex;
    }
  }
  if (!isHexColor(darkest)) return fallback;
  // Blend heavily toward #08120e so status bars and scrims stay deep and crisp
  const r = Math.round(parseInt(darkest.slice(1, 3), 16) * 0.28 + 8 * 0.72);
  const g = Math.round(parseInt(darkest.slice(3, 5), 16) * 0.28 + 18 * 0.72);
  const b = Math.round(parseInt(darkest.slice(5, 7), 16) * 0.28 + 14 * 0.72);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/** Compute proportional tile height for a given display tile width. */
export function carpetTileSize(carpet: PubCarpet | PubFloor, tileWidth: number): { width: number; height: number } {
  const ratio = carpet.w > 0 && carpet.h > 0 ? carpet.h / carpet.w : 1;
  return {
    width: Math.round(tileWidth),
    height: Math.max(40, Math.round(tileWidth * ratio)),
  };
}

export type CarpetCollectorProfile = {
  rarityBadge: string;
  chaosLabel: string;
  yarnCountLabel: string;
  editionLabel: string;
};

/** Compute collectible rarity / chaos specs for the "Your Carpet" slide. */
export function buildCarpetCollectorProfile(carpet: PubCarpet): CarpetCollectorProfile {
  let maxSat = 0;
  for (const hex of carpet.colors) {
    if (!isHexColor(hex)) continue;
    const { s, l } = hexToHsl(hex);
    if (l > 15 && l < 85 && s > maxSat) {
      maxSat = s;
    }
  }

  let chaosLabel: string;
  if (maxSat >= 65) chaosLabel = 'Fever Dream';
  else if (maxSat >= 50) chaosLabel = 'Peak Spoons';
  else if (maxSat >= 36) chaosLabel = 'Heritage Loom';
  else chaosLabel = 'Stealth Tweed';

  const yarnCount = carpet.colors.length;
  const yarnCountLabel = yarnCount > 0 ? `${yarnCount} Yarns` : 'Custom Weave';

  return {
    rarityBadge: '1 of 1 · UK Exclusive',
    chaosLabel,
    yarnCountLabel,
    editionLabel: '1 / 1',
  };
}
