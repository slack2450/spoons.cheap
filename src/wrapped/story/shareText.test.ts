import { describe, expect, it } from 'vitest';
import { makePub } from '../testFixtures';
import { buildReceiptText, buildShareCaption, pubSlug, wrappedPubUrl } from './shareText';

describe('share text', () => {
  it('builds deep links and filename slugs', () => {
    expect(wrappedPubUrl('https://spoons.cheap', '70')).toBe('https://spoons.cheap/wrapped/70');
    expect(pubSlug('The Moon Under Water, Westminster')).toBe('the-moon-under-water-westminster');
    expect(pubSlug("  J.J. Moon's!  ")).toBe('j-j-moon-s');
  });

  it('writes a one-line caption with the tier persona and rank headline', () => {
    expect(buildShareCaption(makePub(), 776)).toBe(
      'The Test Arms (Testville) got "Textbook Spoons" on Spoons Wrapped 2026: Classic Spoons prices, cheaper than 42% of pubs.',
    );
  });

  it('builds the clipboard receipt and drops lines the pub has no data for', () => {
    const url = 'https://spoons.cheap/wrapped/100';
    expect(buildReceiptText(makePub(), 776, url).split('\n')).toEqual([
      '🍺 SPOONS WRAPPED 2026 · The Test Arms (Testville)',
      '🎭 Textbook Spoons: Normal Spoons prices',
      '🏆 Classic Spoons prices, cheaper than 42% of pubs',
      '💸 Cost of living hit: +5.4% over the last year',
      '🍻 Pints under £2: 4 still alive (from £1.99)',
      '🧾 4-pint round: £14.11',
      url,
    ]);

    const sparse = makePub({ yoyPct: null, roundCost: null, u2Count: 0 });
    const lines = buildReceiptText(sparse, 776, url).split('\n');
    expect(lines).toHaveLength(5);
    expect(lines).toContain('🍻 Pints under £2: None left 💀');
  });

  it('adds the walk hack when a cheaper pub is nearby', () => {
    const pub = makePub({
      cheaperNear: { ref: '2', name: 'The Other Arms', town: 'Testville', distM: 400, walkMin: 5, pctDiff: 8 },
    });
    expect(buildReceiptText(pub, 776, 'u')).toContain('🚶 Walk 5 mins to The Other Arms to save 8%');
  });
});
