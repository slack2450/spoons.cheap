import type { WrappedPub } from './types';

/** A typical mid-table pub for tests; pass overrides for the fields a test cares about. */
export function makePub(overrides: Partial<WrappedPub> = {}): WrappedPub {
  return {
    ref: '100',
    name: 'The Test Arms',
    town: 'Testville',
    county: 'Testshire',
    postcode: 'TE1 1ST',
    lat: 51.5,
    lng: -0.1,
    index: 1.0,
    pintsIndex: 1.0,
    rank: 295,
    strictlyCheaper: 294,
    strictlyPricier: 323,
    tiedCount: 159,
    cheaperThanPct: 42,
    pricierThanPct: 38,
    tier: 'national',
    yoyPct: 5.4,
    menuSize: 185,
    menuRank: 240,
    sub2: true,
    cheapestPint: { name: 'Stowford Press', price: 1.99, units: 2.56 },
    u2Count: 4,
    u2Pints: [{ n: 'Stowford Press', p: 1.99 }],
    u3Count: 8,
    u3Pints: [{ n: 'Stowford Press', p: 1.99 }, { n: 'Carling', p: 2.99 }],
    u4DblCount: 16,
    u4Doubles: [{ n: 'Jameson', p: 3.6 }],
    roundCost: 14.11,
    best: { name: 'Stowford Press', price: 1.99, units: 2.56, ppu: 0.78 },
    drinks: { guinness: 3.99, carling: 2.99 },
    ...overrides,
  };
}
