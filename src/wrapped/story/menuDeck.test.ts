import { afterEach, expect, it, vi } from 'vitest';
import { normalizeDrinkName } from './drinkAliases';
import { buildWrappedHighlights, loadWrappedMenu, getCachedWrappedMenu, prefetchWrappedMenu } from './menuDeck';

const pub = {
  rarest: { name: 'Bell’s', pubs: 1, others: [] },
  rarestList: [{ name: 'Rare ale', pubs: 3 }],
  best: { name: 'Strongbow', units: 2.5, price: 2.4, ppu: 0.96 },
  u2Pints: [{ n: 'Bud Light', p: 1.99 }], u3Pints: [{ n: 'Strongbow', p: 2.4 }],
  u4Doubles: [{ n: 'Vodka', p: 3.5 }],
};

afterEach(() => vi.unstubAllGlobals());

it('shares a prefetch with the opener and keeps the exact snapshot order and counts', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json([['Rampur', 25, 3.99, 1, 3.99], ['Ale', 200, 2, 2, 1]]));
  vi.stubGlobal('fetch', fetch);
  prefetchWrappedMenu('168');
  const cards = await loadWrappedMenu('168');
  expect(fetch.mock.calls).toEqual([['/wrapped-menus/168.json']]);
  expect(cards.map(c => [c.name, c.pubs])).toEqual([['Rampur', 25], ['Ale', 200]]);
  expect(cards[0]).toMatchObject({ price: 3.99, units: 1, ppu: 3.99 });
  expect(getCachedWrappedMenu('168')).toBe(cards);
  expect(await loadWrappedMenu('168')).toBe(cards);
});

it('retries failed loads and preserves shared requests when a caller aborts', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json([['Ale', 2, 3, 2, 1.5]])));
  await expect(loadWrappedMenu('2')).rejects.toThrow();
  const controller = new AbortController();
  const abandoned = loadWrappedMenu('2', controller.signal);
  controller.abort();
  await expect(abandoned).rejects.toThrow();
  expect(await loadWrappedMenu('2')).toHaveLength(1);
});

it('combines Wrapped highlights offline, retaining units at equal prices', () => {
  const cards = buildWrappedHighlights(pub);
  expect(cards.map(c => c.name)).toEqual(['Bell’s', 'Rare ale', 'Bud Light', 'Strongbow', 'Vodka']);
  expect(cards[3]).toMatchObject(pub.best);
});

it.each([
  ["  Bŕos. / (Brös) [BROS] & Lʼété’s  ", 'brothers brothers brothers and letes'],
  ['A-B‐C‑D‒E–F—G:H,I', 'a b c d e f g h i'],
  ['Straße ς ﬀ Ａ Brosnan Ωbros bros2', 'strasse σ ff a brosnan ωbros bros2'],
  ['X―Y  किक  Bros\u0085Co', 'x―y किक brothers co'],
])('matches Python norm_base for %s', (name, key) => {
  expect(normalizeDrinkName(name)).toBe(key);
});
