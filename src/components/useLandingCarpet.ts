import { track } from '../lib/analytics';
import { animate, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { carpetTileSize, carpetTileUrl } from '../wrapped/carpetHelpers';
import type { WrappedDataset } from '../wrapped/types';

type LandingCarpet = {
  ref: string;
  name: string;
  town: string;
  tileSize: string;
};

/** 20 hand-picked dark, rich, low-noise pub carpets for initial homepage load. */
const CURATED_DARK_CARPETS: LandingCarpet[] = [
  { ref: '6165', name: 'The Boot Inn', town: 'Burnley', tileSize: '210px 210px' },
  { ref: '2201', name: 'The Thomas Lloyd', town: 'Warwick', tileSize: '220px 176px' },
  { ref: '1789', name: 'The Kings Highway', town: 'Inverness', tileSize: '204px 216px' },
  { ref: '2861', name: 'The William Aylmer', town: 'Harlow', tileSize: '224px 192px' },
  { ref: '7188', name: 'The Steel Foundry', town: 'Sheffield', tileSize: '220px 220px' },
  { ref: '5801', name: 'The John Fairweather', town: 'Cambuslang', tileSize: '200px 200px' },
  { ref: '282', name: 'The Counting House', town: 'Glasgow', tileSize: '196px 196px' },
  { ref: '371', name: 'The Standing Order', town: 'Edinburgh', tileSize: '220px 220px' },
  { ref: '6006', name: 'The John Francis Basset', town: 'Camborne', tileSize: '200px 200px' },
  { ref: '797', name: 'The Muckle Cross', town: 'Elgin', tileSize: '180px 180px' },
  { ref: '1058', name: 'The Drabbet Smock', town: 'Haverhill', tileSize: '190px 190px' },
  { ref: '7111', name: 'The Dairyman', town: 'Brentwood', tileSize: '190px 190px' },
  { ref: '5428', name: 'The Cross Keys', town: 'Peterhead', tileSize: '200px 200px' },
  { ref: '754', name: 'The Ernest Willows', town: 'Cardiff', tileSize: '200px 200px' },
  { ref: '6970', name: 'The Limes', town: 'Fakenham', tileSize: '196px 196px' },
  { ref: '7498', name: 'The Barrel Vault', town: 'Camden', tileSize: '220px 220px' },
  { ref: '1725', name: 'The Wheatsheaf Inn', town: 'Wisbech', tileSize: '220px 176px' },
  { ref: '2396', name: 'The Spirit Merchant', town: 'Newtownards', tileSize: '200px 200px' },
  { ref: '4055', name: 'The Ivory Peg', town: 'Chelmsford', tileSize: '220px 220px' },
  { ref: '7286', name: 'Rose & Crown', town: 'Maldon', tileSize: '220px 188px' },
];

let allCarpetsPromise: Promise<LandingCarpet[]> | null = null;

function loadAllCarpets(): Promise<LandingCarpet[]> {
  if (!allCarpetsPromise) {
    allCarpetsPromise = fetch('/wrapped-2026.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<WrappedDataset>;
      })
      .then((data) => {
        const list: LandingCarpet[] = [];
        for (const pub of data.pubs) {
          if (!pub.carpet) continue;
          const size = carpetTileSize(pub.carpet, 210);
          list.push({
            ref: pub.ref,
            name: pub.name,
            town: pub.town,
            tileSize: `${size.width}px ${size.height}px`,
          });
        }
        return list.length > 0 ? list : CURATED_DARK_CARPETS;
      })
      .catch(() => {
        allCarpetsPromise = null;
        return CURATED_DARK_CARPETS;
      });
  }
  return allCarpetsPromise;
}

function pickRandomCarpet(pool: LandingCarpet[], excludeRef?: string): LandingCarpet {
  if (pool.length <= 1) return pool[0] ?? CURATED_DARK_CARPETS[0];
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if (excludeRef && pick.ref === excludeRef) {
    const idx = pool.findIndex((c) => c.ref === excludeRef);
    pick = pool[(idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
  }
  return pick;
}

function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, 2500);
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().then(done, done);
    } else {
      img.onload = done;
      img.onerror = done;
    }
  });
}

let currentCarpet: LandingCarpet | undefined;

export function useLandingCarpet(surface: 'home' | 'wrapped_picker' = 'home') {
  const [activeCarpet, setActiveCarpet] = useState<LandingCarpet>(() =>
    currentCarpet ?? pickRandomCarpet(CURATED_DARK_CARPETS),
  );
  const [shuffling, setShuffling] = useState(false);
  const [spin, setSpin] = useState({ turns: 0, loading: false });

  const count = useRef(0);
  const mountedRef = useRef(true);
  const rollAnimRef = useRef<ReturnType<typeof animate> | null>(null);
  const floorProgress = useMotionValue(1);

  // Moving the clip up/down and counter-moving its contents keeps each laid tile pinned to the floor.
  const edgeY = useTransform(floorProgress, [0, 1], ['-100%', '0%']);
  const surfaceY = useTransform(floorProgress, [0, 1], ['100%', '0%']);
  const rollScale = useTransform(floorProgress, (p) => Math.pow(Math.max(0, 1 - p), 0.45));
  const rollShadowOpacity = useTransform(floorProgress, [0, 0.85, 1], [1, 0.9, 0]);
  const rollBarOpacity = useTransform(floorProgress, [0, 0.96, 1], [1, 1, 0]);
  const rollTextureY = useTransform(floorProgress, [0, 1], [0, -180]);

  const activeTileUrl = carpetTileUrl(activeCarpet.ref);
  const floorTexture = {
    backgroundImage: `url("${activeTileUrl}")`,
    backgroundSize: activeCarpet.tileSize,
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      rollAnimRef.current?.stop();
    };
  }, []);

  useEffect(() => { currentCarpet = activeCarpet; }, [activeCarpet]);

  function animateFloor(target: 0 | 1, duration: number): Promise<void> {
    rollAnimRef.current?.stop();
    return new Promise((resolve) => {
      const controls = animate(floorProgress, target, {
        duration,
        ease: [0.42, 0, 0.28, 1],
        onComplete: resolve,
      });
      rollAnimRef.current = controls;
    });
  }

  async function shuffleRandomCarpet() {
    if (shuffling) return;
    setSpin(({ turns }) => ({ turns: turns + 1, loading: false }));
    setShuffling(true);
    try {
      const nextCarpetPromise = loadAllCarpets().then(async (pool) => {
        const next = pickRandomCarpet(pool, activeCarpet.ref);
        track('carpet_shuffled', { surface, carpet_ref: next.ref, count: ++count.current });
        await preloadImage(carpetTileUrl(next.ref));
        return next;
      });

      if (prefersReducedMotion()) {
        const next = await nextCarpetPromise;
        if (!mountedRef.current) return;
        setActiveCarpet(next);
        floorProgress.set(1);
        return;
      }

      // Roll the current carpet up while the next carpet pattern loads & decodes.
      const [next] = await Promise.all([nextCarpetPromise, animateFloor(0, 0.78)]);
      if (!mountedRef.current) return;

      setActiveCarpet(next);
      // Brief beat at the top so the swap registers cleanly before unrolling down.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 60));
      if (!mountedRef.current) return;

      await animateFloor(1, 1.05);
    } finally {
      if (mountedRef.current) setShuffling(false);
    }
  }

  return { surface, activeCarpet, activeTileUrl, shuffling, spin, setSpin, shuffleRandomCarpet, floorTexture, edgeY, surfaceY, rollScale, rollShadowOpacity, rollBarOpacity, rollTextureY };
}
