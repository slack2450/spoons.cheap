import { describe, expect, it } from 'vitest';
import {
  computeRoadTrip,
  describeRankHeadline,
  findNearestPub,
  formatDistance,
  formatGBP,
  formatPintRiseNote,
  formatRankBadge,
  formatSignedPct,
  pickDefaultDrinkKey,
} from './helpers';
import { makePub } from './testFixtures';

describe('wrapped helpers', () => {
  it('formats money, distances, and signed percentages', () => {
    expect(formatGBP(3.99)).toBe('£3.99');
    expect(formatGBP(null)).toBe('N/A');
    expect(formatDistance(525)).toBe('530m');
    expect(formatDistance(1439)).toBe('1.4km');
    expect(formatSignedPct(17)).toBe('+17.0%');
    expect(formatSignedPct(-36.5)).toBe('-36.5%');
    expect(formatSignedPct(0)).toBe('0%');
  });

  it('finds the closest pub with coordinates', () => {
    const london = makePub({ ref: '1', name: 'London Pub', lat: 51.5074, lng: -0.1278 });
    const edinburgh = makePub({ ref: '2', name: 'Edinburgh Pub', lat: 55.9533, lng: -3.1883 });
    const noCoords = makePub({ ref: '3', name: 'No Coords', lat: null, lng: null });

    expect(findNearestPub([edinburgh, noCoords, london], 51.51, -0.12)?.ref).toBe('1');
    expect(findNearestPub([edinburgh, noCoords, london], 55.95, -3.19)?.ref).toBe('2');
    expect(findNearestPub([noCoords], 51.51, -0.12)).toBeNull();
  });

  it('picks a fallback drink key when the preferred drink is not stocked', () => {
    const pub = makePub({ drinks: { carling: 2.99, peroni: 4.83 } });
    expect(pickDefaultDrinkKey(pub, 'peroni')).toBe('peroni');
    expect(pickDefaultDrinkKey(pub, 'guinness')).toBe('carling');
  });

  it('describes tie-aware rank headlines and badges consistently across tiers', () => {
    const saltcoats = makePub({ tier: 'rebel', rank: 1, strictlyCheaper: 0, strictlyPricier: 775, tiedCount: 1 });
    expect(describeRankHeadline(saltcoats, 776)).toBe('The cheapest Spoons in the UK');
    expect(formatRankBadge(saltcoats).primary).toBe('#1');

    const national = makePub();
    expect(describeRankHeadline(national, 776)).toBe('Classic Spoons prices, cheaper than 42% of pubs');
    expect(formatRankBadge(national)).toEqual({ primary: 'Beat 42%', caption: 'of UK Spoons on price' });
    expect(formatRankBadge(makePub({ tiedCount: 20, cheaperThanPct: 0, pricierThanPct: 97 }))).toEqual({
      primary: 'Top 3%',
      caption: 'priciest UK Spoons',
    });

    const gatwick = makePub({
      tier: 'airport',
      index: 1.882,
      rank: 775,
      strictlyCheaper: 774,
      strictlyPricier: 0,
      tiedCount: 2,
      pricierThanPct: 100,
    });
    expect(describeRankHeadline(gatwick, 776)).toContain('#1 most expensive');
    expect(formatRankBadge(gatwick).primary).toBe('#1');

    const stAlbans = makePub({
      tier: 'above',
      index: 1.145,
      rank: 716,
      strictlyCheaper: 715,
      strictlyPricier: 56,
      tiedCount: 5,
      pricierThanPct: 92,
    });
    expect(describeRankHeadline(stAlbans, 776)).toBe('Pricier than 92% of UK Spoons');
    expect(formatRankBadge(stAlbans).primary).toBe('Top 8%');
  });

  it('estimates road trip time and break-even pints to the cheapest pub', () => {
    const hawick = makePub({
      ref: '1',
      name: 'The Bourtree',
      town: 'Hawick',
      lat: 55.424,
      lng: -2.788,
      drinks: { carling: 2.35 },
    });
    const westminster = makePub({
      ref: '70',
      name: 'The Moon Under Water',
      town: 'Westminster',
      lat: 51.51,
      lng: -0.13,
      drinks: { carling: 5.99 },
    });

    const trip = computeRoadTrip(51.51, -0.13, westminster, hawick);
    expect(trip).not.toBeNull();
    expect(trip!.alreadyThere).toBe(false);
    expect(trip!.roadMiles).toBeGreaterThan(280);
    expect(trip!.breakEvenPints).toBeGreaterThan(20);

    const same = computeRoadTrip(55.424, -2.788, hawick, hawick);
    expect(same?.alreadyThere).toBe(true);
    expect(same?.driveLabel).toBe('0 mins');
  });

  it('translates yearly percentage rises accurately into pence on a £4 pint', () => {
    expect(formatPintRiseNote(0)).toContain('barely budged');
    expect(formatPintRiseNote(5.4)).toContain('+20p');
    expect(formatPintRiseNote(17.0)).toContain('+70p');
    expect(formatPintRiseNote(17.0)).toContain('pricing tier');
  });
});
