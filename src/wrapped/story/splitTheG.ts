import { track } from '../../lib/analytics';
import { useRef, useCallback, useEffect, useState } from 'react';
import { carpetTileUrl, floorTileUrl } from '../carpetHelpers';
import type { WrappedPub } from '../types';

/**
 * Split the G is a self-contained mini-game served as a static page from
 * public/easter-egg/split-the-g/index.html and embedded in an iframe (see SplitTheGOverlay).
 *
 * Contract with that page:
 *  - query params: embed=1, v (cache-buster), ref / name / town (the pub), and
 *    tileUrl / carpetRef / w / h / colors / label (which SVG tile to play on);
 *  - it posts `{ type: 'close-split-g' }` to the parent window when the player quits.
 */
const SPLIT_THE_G_PATH = '/easter-egg/split-the-g/index.html';

/** Bump when the game page changes so browsers don't serve a stale cached copy. */
const SPLIT_THE_G_VERSION = '6';

/** Carpet the game is played on when the pub has no vectorized carpet or floor of its own. */
const FALLBACK_CARPET = {
  ref: '5779',
  w: '600',
  h: '444',
  colors: '#5e6e7c,#7a3933,#cd3b3e,#d2a54b',
  label: 'Classic Axminster carpet',
};

const SHAKE_THRESHOLD = 22; // m/s², including gravity (~9.8 at rest)
const SHAKE_COOLDOWN_MS = 1400;

export function buildSplitTheGUrl(pub: Pick<WrappedPub, 'ref' | 'name' | 'town' | 'carpet' | 'floor'>): string {
  const params = new URLSearchParams({
    embed: '1',
    v: SPLIT_THE_G_VERSION,
    ref: pub.ref,
    name: pub.name,
    town: pub.town,
  });
  if (pub.carpet) {
    params.set('carpetRef', pub.ref);
    params.set('tileUrl', carpetTileUrl(pub.ref));
    params.set('w', String(pub.carpet.w));
    params.set('h', String(pub.carpet.h));
    if (pub.carpet.colors.length > 0) params.set('colors', pub.carpet.colors.join(','));
    if (pub.carpet.label) params.set('label', pub.carpet.label);
  } else if (pub.floor) {
    params.set('carpetRef', pub.ref);
    params.set('tileUrl', floorTileUrl(pub.ref));
    params.set('w', String(pub.floor.w));
    params.set('h', String(pub.floor.h));
    if (pub.floor.colors.length > 0) params.set('colors', pub.floor.colors.join(','));
    if (pub.floor.material) params.set('label', pub.floor.material);
  } else {
    params.set('carpetRef', FALLBACK_CARPET.ref);
    params.set('tileUrl', carpetTileUrl(FALLBACK_CARPET.ref));
    params.set('w', FALLBACK_CARPET.w);
    params.set('h', FALLBACK_CARPET.h);
    params.set('colors', FALLBACK_CARPET.colors);
    params.set('label', FALLBACK_CARPET.label);
  }
  return `${SPLIT_THE_G_PATH}?${params.toString()}`;
}

/**
 * Open/close state for the Split the G overlay. It opens from the header button or by shaking
 * the phone, and closes itself when the game posts `close-split-g`.
 */
export function useSplitTheG(runId: string) {
  const [open, setOpen] = useState(false);

  const session = useRef<{ trigger: 'button' | 'shake'; started: number } | null>(null);
  const show = useCallback((trigger: 'button' | 'shake') => {
    if (session.current) return;
    session.current = { trigger, started: Date.now() };
    track('split_g_opened', { run_id: runId, trigger });
    setOpen(true);
  }, [runId]);
  const close = useCallback(() => {
    if (!session.current) return;
    track('split_g_closed', { run_id: runId, trigger: session.current.trigger, duration_s: (Date.now() - session.current.started) / 1000 });
    session.current = null;
    setOpen(false);
  }, [runId]);
  useEffect(() => {
    let lastShake = 0;
    function onMotion(e: DeviceMotionEvent) {
      const acc = e.accelerationIncludingGravity ?? e.acceleration;
      if (!acc) return;
      const mag = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0);
      if (mag > SHAKE_THRESHOLD && performance.now() - lastShake > SHAKE_COOLDOWN_MS) {
        lastShake = performance.now();
        show('shake');
      }
    }
    function onMessage(e: MessageEvent) {
      if (e.data && typeof e.data === 'object' && e.data.type === 'close-split-g') {
        close();
      }
    }
    window.addEventListener('devicemotion', onMotion);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('devicemotion', onMotion);
      window.removeEventListener('message', onMessage);
    };
  }, [close, show]);

  /** Call from a tap handler: iOS Safari only grants motion access inside a user gesture. */
  const openFromTap = useCallback(() => {
    const dme = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    if (dme && typeof dme.requestPermission === 'function') {
      dme.requestPermission().catch(() => {});
    }
    show('button');
  }, [show]);



  return { open, openFromTap, close };
}
