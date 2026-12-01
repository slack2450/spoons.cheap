import { distanceMiles, findNearestPub, roadTripFigures, type RoadTripEstimate } from '../helpers';
import type { WrappedPub } from '../types';
import type { LatLng } from './types';

type Point = [number, number];
type Routes = { destRef: string; routes: Record<string, { m: number; t: number; r?: string; p: Point[] }> };
export type AtlasTrip = RoadTripEstimate & { primaryRoad?: string; polyline?: Point[] };

let request: Promise<Routes | null> | undefined;

export function prefetchRoadTripRoutes() {
  request ??= fetch('/wrapped-routes.json')
    .then(async response => {
      if (!response.ok) throw new Error('Route atlas unavailable');
      return await response.json() as Routes;
    })
    .catch(() => {
      request = undefined;
      return null;
    });
  return request;
}

export function resolveRoadTrip(pub: WrappedPub, origin: LatLng, fromGps: boolean, allPubs: WrappedPub[],
  base: RoadTripEstimate, atlas: Routes | null): AtlasTrip {
  if (base.alreadyThere || atlas?.destRef !== base.dest.ref) return base;
  const start = fromGps ? findNearestPub(allPubs, origin.lat, origin.lng) : pub;
  const route = start && atlas.routes?.[start.ref];
  if (!route || !route.p?.length || !Number.isFinite(route.m) || !Number.isFinite(route.t)) return base;

  const connect = fromGps && start.lat !== null && start.lng !== null &&
    distanceMiles(origin.lat, origin.lng, start.lat, start.lng) > 1;
  const polyline: Point[] = connect ? [[origin.lat, origin.lng], ...route.p] : route.p;
  return { ...base, ...roadTripFigures(route.m, route.t, base.alreadyThere, base.savingPerPint),
    primaryRoad: route.r, polyline };
}
