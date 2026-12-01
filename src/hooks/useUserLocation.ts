import { useCallback, useEffect, useRef, useState } from 'react';
import { isCoordinates, type Coordinates } from '../lib/distance';

type Position = { coords: Coordinates; timestamp: number };
type Status = 'idle' | 'locating' | 'granted' | 'denied' | 'unavailable';
const key = 'pub-finder-position';
const maximumAge = 300_000;
const blocked = 'Location blocked. Allow it in your browser, or search by pub name.';

function fresh(timestamp: number) {
  const age = Date.now() - timestamp;
  return age >= 0 && age < maximumAge;
}

function readPosition(): Position | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    return isCoordinates(saved?.coords) && typeof saved.timestamp === 'number' && fresh(saved.timestamp) ? saved : null;
  } catch { return null; }
}

function save(position: Position | null) {
  try {
    if (position) sessionStorage.setItem(key, JSON.stringify(position));
    else sessionStorage.removeItem(key);
  } catch { /* Storage is optional. */ }
}

export function useUserLocation() {
  const [position, setPosition] = useState(readPosition);
  const [status, setStatus] = useState<Status>(position ? 'granted' : 'idle');
  const [error, setError] = useState<string | null>(null);
  const current = useRef(position);
  const version = useRef(0);
  const pending = useRef<Promise<'granted' | 'denied' | 'unavailable'> | null>(null);

  const remember = useCallback((next: Position | null) => {
    current.current = next;
    setPosition(next);
    save(next);
  }, []);

  const locate = useCallback((refresh: boolean) => {
    if (pending.current) return pending.current;
    if (!refresh && current.current && fresh(current.current.timestamp)) return Promise.resolve('granted' as const);
    if (!('geolocation' in navigator) || !navigator.geolocation) {
      remember(null);
      setStatus('unavailable');
      setError('Location unavailable in this browser. Search by pub name instead.');
      return Promise.resolve('unavailable' as const);
    }
    const id = ++version.current;
    setError(null);
    if (!current.current) setStatus('locating');
    const result = new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 10000, maximumAge });
    }).then(({ coords, timestamp }) => {
      if (id !== version.current) return 'unavailable' as const;
      remember({ coords: { latitude: coords.latitude, longitude: coords.longitude }, timestamp });
      setStatus('granted');
      return 'granted' as const;
    }).catch(cause => {
      if (id !== version.current) return 'unavailable' as const;
      const denied = cause?.code === 1;
      remember(null);
      setStatus(denied ? 'denied' : 'unavailable');
      setError(denied ? blocked : 'Location unavailable. Try again, or search by pub name.');
      return denied ? 'denied' as const : 'unavailable' as const;
    }).finally(() => {
      if (id === version.current) pending.current = null;
    });
    pending.current = result;
    return result;
  }, [remember]);

  useEffect(() => {
    let active = true;
    let permission: PermissionStatus | undefined;
    function invalidate() {
      ++version.current;
      pending.current = null;
    }
    async function observe() {
      try {
        const result = await navigator.permissions?.query({ name: 'geolocation' });
        if (!active || !result) return;
        permission = result;
        function sync(initial = false) {
          if (result.state === 'granted') { void locate(true); return; }
          if (initial && result.state === 'prompt') return;
          invalidate();
          remember(null);
          setStatus(result.state === 'denied' ? 'denied' : 'idle');
          setError(!initial && result.state === 'denied' ? blocked : null);
        }
        result.onchange = () => sync();
        sync(true);
      } catch { /* Browsers without permission queries still support explicit requests. */ }
    }
    void observe();
    return () => {
      active = false;
      if (permission) permission.onchange = null;
      invalidate();
    };
  }, [locate, remember]);

  return { coords: position?.coords ?? null, status, error, requestLocation: () => locate(false), dismissError: () => setError(null) };
}
