import type { PubTier, WrappedPub } from './types';

export type TierInfo = {
  /** Short persona name, e.g. "Proper Spoons". */
  label: string;
  /** Shouty headline verdict, e.g. "PROPER BARGAIN". */
  verdict: string;
  tagline: string;
  /** Accent hex used for badges, map dots and the share card. */
  color: string;
};

export const TIER_INFO: Record<PubTier, TierInfo> = {
  rebel: {
    label: 'Proper Spoons',
    verdict: 'PROPER BARGAIN',
    tagline: 'Cheap pints, cheap rounds, zero nonsense. Never leave this town.',
    color: '#2dd4bf',
  },
  national: {
    label: 'Textbook Spoons',
    verdict: 'FAIR PLAY',
    tagline: 'Exactly what a Wetherspoons is meant to cost. No London tax, no rip-off.',
    color: '#d9ff4f',
  },
  above: {
    label: 'Posh Spoons',
    verdict: 'A BIT STEEP',
    tagline: 'Charging city-centre money for the exact same carpet.',
    color: '#fbbf24',
  },
  london: {
    label: 'Commuter Tax',
    verdict: 'MUGGED OFF',
    tagline: 'You’re paying extra just for being near a train station.',
    color: '#ff6b4a',
  },
  airport: {
    label: 'Terminal Robbery',
    verdict: 'DAYLIGHT ROBBERY',
    tagline: 'Holiday hasn’t even started and your wallet’s already crying.',
    color: '#f472b6',
  },
};

export function formatSignedGBP(delta: number | null | undefined): string {
  if (typeof delta !== 'number' || !Number.isFinite(delta)) return 'N/A';
  if (Math.abs(delta) < 0.005) return '£0';
  const sign = delta > 0 ? '+' : '-';
  const abs = Math.abs(delta);
  if (abs < 1) return `${sign}${Math.round(abs * 100)}p`;
  return `${sign}£${abs.toFixed(2)}`;
}

export function formatGBP(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'N/A';
  return `£${value.toFixed(2)}`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function formatSignedPct(pct: number | null | undefined): string {
  if (typeof pct !== 'number' || !Number.isFinite(pct)) return 'N/A';
  if (Math.abs(pct) < 0.05) return '0%';
  return `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

/** Human-friendly price comparison instead of nerdy "1.15x" multiplier */
export function formatPriceVsNormal(index: number): string {
  const diffPct = Math.round((index - 1) * 100);
  if (Math.abs(diffPct) <= 2) return 'Normal Spoons prices';
  if (diffPct >= 85) return 'Almost double normal prices';
  if (diffPct > 0) return `${diffPct}% pricier than normal`;
  return `${Math.abs(diffPct)}% cheaper than normal`;
}

export function formatShortPriceBadge(index: number): string {
  const diffPct = Math.round((index - 1) * 100);
  if (Math.abs(diffPct) <= 2) return 'Normal';
  if (diffPct >= 90) return '2× price';
  return `${diffPct > 0 ? '+' : ''}${diffPct}%`;
}

/** Translate a % rise into an intuitive "about Xp extra per pint" string */
export function formatPintRiseNote(yoyPct: number | null | undefined): string {
  if (typeof yoyPct !== 'number' || !Number.isFinite(yoyPct)) {
    return 'Typical Spoons prices rose about 20p on a £4 pint this year.';
  }
  const rawPence = 4 * yoyPct; // 400p × (yoyPct / 100)
  const pence = Math.round(rawPence / 5) * 5;
  if (yoyPct <= 1) return 'Prices barely budged here over the last year.';
  if (yoyPct >= 10) {
    return `Ouch, roughly +${pence}p extra on a £4 pint. Your local jumped up a pricing tier.`;
  }
  return `Roughly +${pence}p extra on a £4 pint compared to last year.`;
}

/** Town line for a pub, adding ", London" for London pubs listed under their borough. */
export function pubTownLabel(pub: Pick<WrappedPub, 'town' | 'isLondon'>): string {
  return pub.isLondon && !pub.town.toLowerCase().includes('london') ? `${pub.town}, London` : pub.town;
}

const EARTH_RADIUS_KM = 6371;
const EARTH_RADIUS_MILES = 3958.8;

/** Great-circle central angle (radians) between two points; multiply by an Earth radius for distance. */
function haversineAngle(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * Math.asin(Math.sqrt(a));
}

export function distanceMiles(lat1: number, lng1: number, lat2: number, lng2: number) {
  return EARTH_RADIUS_MILES * haversineAngle(lat1, lng1, lat2, lng2);
}

export type RoadTripEstimate = {
  dest: WrappedPub;
  roadMiles: number;
  driveMinutes: number;
  driveLabel: string;
  roundTripFuelGBP: number;
  savingPerPint: number;
  breakEvenPints: number | null;
  alreadyThere: boolean;
};

export function computeRoadTrip(
  fromLat: number,
  fromLng: number,
  currentPub: WrappedPub,
  cheapestPub: WrappedPub,
): RoadTripEstimate | null {
  if (cheapestPub.lat === null || cheapestPub.lng === null) return null;
  const straightMiles = distanceMiles(fromLat, fromLng, cheapestPub.lat, cheapestPub.lng);
  const alreadyThere = currentPub.ref === cheapestPub.ref || straightMiles < 3;

  const roadMiles = alreadyThere ? 0 : Math.max(1, Math.round(straightMiles * 1.24));
  const driveMinutes = alreadyThere ? 0 : Math.max(5, Math.round((roadMiles / 50) * 60));
  const myCarling = currentPub.drinks.carling ?? currentPub.drinks.peroni;
  const destCarling =
    currentPub.drinks.carling !== undefined ? cheapestPub.drinks.carling : cheapestPub.drinks.peroni;
  const savingPerPint =
    typeof myCarling === 'number' && typeof destCarling === 'number'
      ? Math.max(0, Number((myCarling - destCarling).toFixed(2)))
      : 0;

  return { dest: cheapestPub, alreadyThere, savingPerPint, ...roadTripFigures(roadMiles, driveMinutes, alreadyThere, savingPerPint) };
}

export function roadTripFigures(roadMiles: number, driveMinutes: number, alreadyThere: boolean, savingPerPint: number) {
  const hrs = Math.floor(driveMinutes / 60);
  const mins = driveMinutes % 60;
  const driveLabel =
    alreadyThere ? '0 mins' : hrs === 0 ? `${mins} mins` : mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;

  // ~18p/mile fuel cost × 2 for the round trip
  const roundTripFuelGBP = Math.max(1, Math.round(roadMiles * 0.36));

  const breakEvenPints = !alreadyThere && savingPerPint >= 0.05 ? Math.ceil(roundTripFuelGBP / savingPerPint) : null;

  return {
    roadMiles,
    driveMinutes,
    driveLabel,
    roundTripFuelGBP,
    breakEvenPints,
  };
}

export function findNearestPub(pubs: WrappedPub[], lat: number, lng: number): WrappedPub | null {
  let best: WrappedPub | null = null;
  let bestDist = Infinity;

  for (const pub of pubs) {
    if (pub.lat === null || pub.lng === null) continue;
    const dist = EARTH_RADIUS_KM * haversineAngle(lat, lng, pub.lat, pub.lng);
    if (dist < bestDist) {
      bestDist = dist;
      best = pub;
    }
  }
  return best;
}

export function describeRankHeadline(pub: WrappedPub, totalPubs: number): string {
  if (pub.rank === 1) {
    return 'The cheapest Spoons in the UK';
  }
  if (pub.tier === 'rebel' && pub.rank <= 25) {
    return `#${pub.rank} cheapest Spoons in the UK`;
  }
  if (pub.tier === 'rebel') {
    return `Cheaper than ${pub.cheaperThanPct}% of UK Spoons`;
  }
  if (pub.tiedCount >= 20) {
    return `Classic Spoons prices, cheaper than ${pub.cheaperThanPct}% of pubs`;
  }
  const fromTop = pub.strictlyPricier + 1;
  if (fromTop <= 25) {
    return `#${fromTop} most expensive Spoons in the UK`;
  }
  if (pub.pricierThanPct >= 75) {
    return `Pricier than ${pub.pricierThanPct}% of UK Spoons`;
  }
  if (pub.cheaperThanPct >= 20) {
    return `Cheaper than ${pub.cheaperThanPct}% of UK Spoons`;
  }
  return `Right in the middle of ${totalPubs} UK Spoons`;
}

export function formatRankBadge(pub: WrappedPub): { primary: string; caption: string } {
  if (pub.rank <= 25) {
    return { primary: `#${pub.rank}`, caption: 'cheapest in the UK' };
  }
  if (pub.tier === 'rebel') {
    return { primary: `Cheaper than ${pub.cheaperThanPct}%`, caption: 'proper bargain' };
  }
  if (pub.tiedCount >= 20) {
    if (pub.cheaperThanPct === 0) {
      return { primary: `Top ${Math.max(1, 100 - pub.pricierThanPct)}%`, caption: 'priciest UK Spoons' };
    }
    return { primary: `Beat ${pub.cheaperThanPct}%`, caption: 'of UK Spoons on price' };
  }
  const fromTop = pub.strictlyPricier + 1;
  if (fromTop <= 25) {
    return { primary: `#${fromTop}`, caption: 'most expensive in the UK' };
  }
  return { primary: `Top ${Math.max(1, 100 - pub.pricierThanPct)}%`, caption: 'priciest UK Spoons' };
}

export function pickDefaultDrinkKey(pub: WrappedPub, preferred: string): string {
  if (pub.drinks[preferred] !== undefined) return preferred;
  const order = ['guinness', 'carling', 'peroni', 'madri', 'stowford', 'corona', 'bud_light', 'ruddles', 'house_wine', 'jameson', 'gordons'];
  for (const key of order) {
    if (pub.drinks[key] !== undefined) return key;
  }
  const first = Object.keys(pub.drinks)[0];
  return first ?? 'carling';
}
