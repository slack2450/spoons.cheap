import type { Address, Venue } from '../api/types';

export type Coordinates = NonNullable<Address['location']>;

export function isCoordinates(value: unknown): value is Coordinates {
  return typeof value === 'object' && value !== null
    && 'latitude' in value && typeof value.latitude === 'number' && Math.abs(value.latitude) <= 90
    && 'longitude' in value && typeof value.longitude === 'number' && Math.abs(value.longitude) <= 180;
}

export function distanceMiles(a: Coordinates, b: Coordinates): number {
  const radians = Math.PI / 180;
  const h = Math.sin((b.latitude - a.latitude) * radians / 2) ** 2
    + Math.cos(a.latitude * radians) * Math.cos(b.latitude * radians)
    * Math.sin((b.longitude - a.longitude) * radians / 2) ** 2;
  return 3958.76 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function formatMiles(miles: number): string {
  if (miles < 0.1) return '< 0.1 mi';
  return miles.toFixed(miles < 10 ? 1 : 0) + ' mi';
}

export function venuesByDistance(venues: Venue[], coords: Coordinates | null) {
  const rows = venues.map(pub => ({
    pub,
    miles: coords && pub.address.location ? distanceMiles(coords, pub.address.location) : null,
  }));
  return coords ? rows.sort((a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity)) : rows;
}
