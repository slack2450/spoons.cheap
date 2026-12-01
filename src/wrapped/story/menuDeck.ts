import type { IconicDrink, WrappedPub } from '../types';
import { classifyRarestDrink, type DrinkCategory } from './rarestDrinkArt';
import { resolveDrink } from './drinkAliases';

type Serving = { name: string; price?: number; units?: number; ppu?: number; currency?: string };
export type MenuCard = Serving & { key: string; pubs: number | null; category: DrinkCategory };

type Highlights = Pick<WrappedPub, 'rarest' | 'rarestList' | 'u2Pints' | 'u3Pints' | 'u4Doubles' | 'best' | 'bestByCat'>;

// Each snapshot row stores [display name, pub count, price, units, price per unit].
type SnapshotRow = [string, number, number, number, number];
const cachedMenus = new Map<string, MenuCard[]>();
const pendingMenus = new Map<string, Promise<MenuCard[]>>();

export function getCachedWrappedMenu(ref: string) {
  return cachedMenus.get(ref);
}

async function fetchMenu(ref: string) {
  const response = await fetch('/wrapped-menus/' + encodeURIComponent(ref) + '.json');
  if (!response.ok) throw new Error('Wrapped menu unavailable');
  const rows: SnapshotRow[] = await response.json();
  const cards = rows.map(([name, pubs, price, units, ppu]) => ({
    key: name, name, pubs, price, units, ppu, category: classifyRarestDrink(name),
  }));
  cachedMenus.set(ref, cards);
  return cards;
}

export async function loadWrappedMenu(ref: string, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const cached = cachedMenus.get(ref);
  if (cached) return cached;
  let pending = pendingMenus.get(ref);
  if (!pending) {
    pending = fetchMenu(ref).finally(() => pendingMenus.delete(ref));
    pendingMenus.set(ref, pending);
  }
  // Unmounting one consumer must allow another to finish the same request.
  const cards = await pending;
  signal?.throwIfAborted();
  return cards;
}

export function prefetchWrappedMenu(ref: string) {
  void loadWrappedMenu(ref).catch(() => { /* Opening the ledger retries a failed prefetch. */ });
}

export function buildWrappedHighlights(pub: Highlights, iconicDrinks: readonly Pick<IconicDrink, 'name' | 'pubs'>[] = [], drinkPubCounts?: Record<string, number>) {
  const counts = new Map(iconicDrinks.map(drink => [resolveDrink(drink.name).key, drink.pubs]));
  const rare = [...(pub.rarestList ?? []), ...(pub.rarest ? [pub.rarest] : [])];
  for (const drink of rare) counts.set(resolveDrink(drink.name).key, drink.pubs);
  for (const [key, pubs] of Object.entries(drinkPubCounts ?? {})) counts.set(key, pubs);
  const servings: Serving[] = [
    ...rare,
    ...Object.values(pub.bestByCat ?? {}),
    ...(pub.best ? [pub.best] : []),
    ...[...pub.u2Pints, ...pub.u3Pints, ...pub.u4Doubles].map(({ n, p }) => ({ name: n, price: p })),
  ];
  const cards = new Map<string, MenuCard>();
  for (const serving of servings) {
    const { key, name } = resolveDrink(serving.name);
    const existing = cards.get(key);
    const price = serving.price ?? Infinity;
    if (existing && price >= (existing.price ?? Infinity)) {
      if (price !== existing.price || (serving.units ?? 0) <= (existing.units ?? 0)) continue;
    }
    cards.set(key, { ...serving, key, name, category: classifyRarestDrink(name), pubs: counts.get(key) ?? null });
  }
  return Array.from(cards.values()).sort((a, b) =>
    (a.pubs ?? Infinity) - (b.pubs ?? Infinity) || a.name.localeCompare(b.name));
}
