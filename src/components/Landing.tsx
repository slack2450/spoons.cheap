import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Venue } from '../api/types';

import { useUserLocation } from '../hooks/useUserLocation';
import { Search } from '../Search';
import { prefersReducedMotion } from '../lib/motion';
import { carpetTileSize, carpetTileUrl, spoonsCarpetsUrl } from '../wrapped/carpetHelpers';
import type { WrappedDataset } from '../wrapped/types';
import { Brand } from './Brand';
import { ChristmasAmbience } from './ChristmasAmbience';
import { WrappedTicketArt } from './WrappedTicketArt';

import '../landing.css';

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

type LandingProps = {
  pubs: Venue[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (pub: Venue | null) => void;
  onOpenWrapped: () => void;
};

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

export function Landing({ pubs, loading, error, onRetry, onSelect, onOpenWrapped }: LandingProps) {
  const location = useUserLocation();
  const [searchActive, setSearchActive] = useState(false);
  const [creditVisible, setCreditVisible] = useState(true);
  const [activeCarpet, setActiveCarpet] = useState<LandingCarpet>(() =>
    pickRandomCarpet(CURATED_DARK_CARPETS),
  );
  const [shuffling, setShuffling] = useState(false);
  const [spin, setSpin] = useState({ turns: 0, loading: false });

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

  useEffect(() => {
    if (searchActive) {
      setCreditVisible(false);
      return;
    }

    const revealTimer = window.setTimeout(() => setCreditVisible(true), 600);
    return () => window.clearTimeout(revealTimer);
  }, [searchActive]);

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

  return (
    <section className="landing" data-search-active={searchActive}>
      <div aria-hidden="true" className="landing-floor">
        <motion.div className="landing-floor-clip" style={{ y: edgeY }}>
          <motion.div className="landing-floor-surface" style={{ ...floorTexture, y: surfaceY }} />
          <motion.div
            className="landing-floor-shadow"
            style={{ scaleY: rollScale, opacity: rollShadowOpacity }}
          />
          <motion.div
            className="landing-floor-roll"
            style={{ scaleY: rollScale, opacity: rollBarOpacity }}
          >
            <motion.div
              className="landing-floor-roll-texture"
              style={{ ...floorTexture, y: rollTextureY }}
            />
            <div className="landing-floor-roll-sheen" />
          </motion.div>
        </motion.div>
      </div>
      <div className="landing-shade" aria-hidden="true" />
      <ChristmasAmbience />

      <div className="landing-column">
        <header className="landing-sign">
          <div className="landing-sign-face">
            <span className="landing-screws" aria-hidden="true"><i /><i /><i /><i /></span>
            <Brand component="h1" festive />
            <svg aria-hidden="true" className="landing-diamond" viewBox="0 0 107 9" fill="currentColor">
              <path d="M0 4.5 43 4v1zm107 0L64 4v1zM49 4.5 53.5 1l4.5 3.5L53.5 8z" />
            </svg>
          </div>
        </header>

        <div className="landing-receipt">
          <div className="landing-receipt-heading">
            <label htmlFor="pub-finder">Pub finder</label>
            <span className={location.coords ? 'nearest-heading' : undefined}>{location.coords ? 'Nearest first' : `${pubs.length || 776} pubs`}</span>
          </div>
          <Search
            location={location}
            options={pubs}
            loading={loading}
            value={null}
            onChange={onSelect}
            onOpen={() => setSearchActive(true)}
            onClose={() => setSearchActive(false)}
          />
          {error && (
            <div className="landing-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={onRetry}>Try again</button>
            </div>
          )}
        </div>

        <div className="landing-actions">
          <button className="landing-ticket" type="button" onClick={onOpenWrapped} aria-label="Spoons.cheap Wrapped 2026">
            <WrappedTicketArt />
          </button>

          <div className="landing-carpet">
            <a href={spoonsCarpetsUrl(activeCarpet.ref)} target="_blank" rel="noopener noreferrer">
              <span className="landing-swatch" aria-hidden="true" style={{ backgroundImage: `url("${activeTileUrl}")` }} />
              <span className="landing-carpet-label">
                <span className="landing-kicker">Spoons Carpets</span>
                <strong aria-live="polite">{activeCarpet.name} · {activeCarpet.town}</strong>
                <span className="landing-source">spoonscarpets.com ↗</span>
              </span>
            </a>
            <button
              className="landing-shuffle"
              type="button"
              onClick={() => void shuffleRandomCarpet()}
              disabled={shuffling}
              title="Shuffle carpet"
              aria-label={`Shuffle carpet (currently ${activeCarpet.name})`}
            >
              <span className="landing-shuffle-ring" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24" width="20" height="20" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  data-loading-spin={spin.loading}
                  style={{ '--shuffle-angle': `${spin.turns}turn` } as CSSProperties}
                  onTransitionEnd={(event) => {
                    if (event.propertyName === 'transform' && shuffling) {
                      setSpin(({ turns }) => ({ turns: turns + 1, loading: true }));
                    }
                  }}
                >
                  <path d="M4 10a8.25 8.25 0 0 1 14-4l2 2m0-5v5h-5M20 14a8.25 8.25 0 0 1-14 4l-2-2m0 5v-5h5" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>

      <footer className="landing-credit" data-animate={!searchActive && creditVisible} data-hidden={searchActive || !creditVisible}>
        Made with <span className="credit-beer">🍺</span> &amp; <span className="credit-heart">❤️</span> by Joss
      </footer>
    </section>
  );
}
