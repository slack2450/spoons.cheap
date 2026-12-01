import { describe, expect, it } from 'vitest';
import { makePub } from '../testFixtures';
import { buildSlideList, themeForSlide } from './slideDeck';

describe('buildSlideList', () => {
  it('gives a bare pub only the always-on slides', () => {
    expect(buildSlideList(makePub(), false)).toEqual([
      'cover',
      'verdict',
      'vibe',
      'cheap',
      'cost',
      'receipt',
      'bang',
      'nationwide',
      'shifts',
      'charity',
      'share',
    ]);
  });

  it('slots optional slides into their fixed positions', () => {
    const pub = makePub({
      carpet: { w: 600, h: 444, colors: ['#7a3933'] },
      rarest: { name: 'Odd Ale', pubs: 1, others: [] },
      cheaperNear: { ref: '2', name: 'The Other Arms', town: 'Testville', distM: 400, walkMin: 5, pctDiff: 8 },
    });
    expect(buildSlideList(pub, true)).toEqual([
      'cover',
      'verdict',
      'vibe',
      'carpet',
      'cheap',
      'cost',
      'receipt',
      'bang',
      'rarest',
      'walk',
      'roadtrip',
      'nationwide',
      'shifts',
      'charity',
      'share',
    ]);
  });

  it('keeps the road atlas at slide eleven when the pub has no walking comparison', () => {
    const pub = makePub({ noCarpet: true, rarest: { name: 'Odd Ale', pubs: 1, others: [] } });
    expect(buildSlideList(pub, true)[10]).toBe('roadtrip');
  });

  it('shows the carpet slide for confirmed carpet-free pubs too', () => {
    expect(buildSlideList(makePub({ noCarpet: true }), false)).toContain('carpet');
  });
});

describe('themeForSlide', () => {
  it('flags light slides so the chrome can switch to dark text', () => {
    const pub = makePub();
    expect(themeForSlide('verdict', pub).isLight).toBe(true);
    expect(themeForSlide('cover', pub).isLight).toBeUndefined();
  });

  it('takes the carpet slide colours from the carpet palette', () => {
    const pub = makePub({ carpet: { w: 600, h: 444, colors: ['#101820', '#cd3b3e'] } });
    const theme = themeForSlide('carpet', pub);
    expect(theme.ambient).toBe('#cd3b3e');
    expect(theme.topHex).toBe(theme.bottomHex);
    expect(theme.topHex).not.toBe('#0b1812');
  });

  it('uses the timber theme for carpet-free pubs', () => {
    expect(themeForSlide('carpet', makePub({ noCarpet: true })).topHex).toBe('#2c1c12');
  });

  it('turns the bargain slide red when no pint under £2 survives', () => {
    expect(themeForSlide('cheap', makePub({ sub2: true })).topHex).toBe('#0d9488');
    expect(themeForSlide('cheap', makePub({ sub2: false })).topHex).toBe('#e54826');
  });
});
