import { afterEach, expect, it, vi } from 'vitest';
import { computeRoadTrip } from '../helpers';
import { makePub } from '../testFixtures';
import { resolveRoadTrip, prefetchRoadTripRoutes } from './roadTripRoutes';

const origin = { lat: 52.5, lng: -1.8 };
const pub = makePub({ ref: 'start', ...origin, drinks: { carling: 2.63 } });
const dest = makePub({ ref: 'end', lat: 55.4, lng: -2.8, drinks: { carling: 1.99 } });
const base = computeRoadTrip(origin.lat, origin.lng, pub, dest)!;
const p: [number, number][] = [[52.5,-1.8],[55.4,-2.8]];
const atlas = { destRef: 'end', routes: { start: { m: 239, t: 276, r: 'M6', p } } };

afterEach(() => vi.unstubAllGlobals());

it('replaces the estimates and recalculates the fuel and pint costs', () => {
  expect(resolveRoadTrip(pub, origin, false, [], base, atlas)).toMatchObject({
    roadMiles: 239, driveMinutes: 276, driveLabel: '4h 36m', primaryRoad: 'M6',
    polyline: p, roundTripFuelGBP: 86, breakEvenPints: 135,
  });
  expect(resolveRoadTrip(pub, origin, false, [], { ...base, savingPerPint: .04 }, atlas).breakEvenPints).toBeNull();
});

it('connects distant GPS fixes to the nearest pub and preserves cached coordinates', () => {
  const gps = { lat: 52.55, lng: -1.8 };
  const pubs = [dest, pub];
  expect(resolveRoadTrip(dest, gps, true, pubs, base, atlas).polyline).toEqual([[gps.lat,gps.lng], ...p]);
  expect(resolveRoadTrip(dest, origin, true, pubs, base, atlas).polyline).toBe(p);
});

it('preserves the estimate for absent routes, changed destinations and arrivals', () => {
  for (const data of [null, { ...atlas, routes: {} }, { ...atlas, destRef: 'other' }]) {
    expect(resolveRoadTrip(pub, origin, false, [], base, data)).toBe(base);
  }
  const arrival = { ...base, alreadyThere: true };
  expect(resolveRoadTrip(pub, origin, false, [], arrival, atlas)).toBe(arrival);
});

it('retries after a failed fetch and shares a successful request', async () => {
  const fetcher = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(Response.json(atlas));
  vi.stubGlobal('fetch', fetcher);
  expect(await prefetchRoadTripRoutes()).toBeNull();
  const pending = prefetchRoadTripRoutes();
  expect(prefetchRoadTripRoutes()).toBe(pending);
  expect(await pending).toEqual(atlas);
  expect(prefetchRoadTripRoutes()).toBe(pending);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
