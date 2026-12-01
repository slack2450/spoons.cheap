import { expect, it } from 'vitest';
import { distanceMiles, formatMiles, venuesByDistance } from './distance';
import { parseVenue } from '../api/client';

const origin = { latitude: 0, longitude: 0 };

it('computes great-circle distances in miles', () => {
  expect(distanceMiles(origin, origin)).toBe(0);
  expect(distanceMiles(origin, { latitude: 0, longitude: 1 })).toBeCloseTo(69.09, 2);
});

it.each([[0.09, '< 0.1 mi'], [0.22, '0.2 mi'], [9.41, '9.4 mi'], [12.2, '12 mi']] as const)(
  'formats %s miles', (miles, expected) => expect(formatMiles(miles)).toBe(expected),
);

it('ranks parsed venues and keeps missing coordinates last', () => {
  const venues = [undefined, { ...origin, longitude: 1 }, origin, null].map((location, id) =>
    parseVenue({ franchise: 'jdw', id, isClosed: false, name: 'Pub', venueRef: id, address: { location } }));
  expect(venuesByDistance(venues, origin).map(row => row.pub.id)).toEqual([2, 1, 0, 3]);
  expect(venuesByDistance(venues, null).map(row => row.pub.id)).toEqual([0, 1, 2, 3]);
});
