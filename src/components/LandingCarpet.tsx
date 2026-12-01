import { track } from '../lib/analytics';
import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { spoonsCarpetsUrl } from '../wrapped/carpetHelpers';
import type { useLandingCarpet } from './useLandingCarpet';

export function LandingCarpetFloor({ floorTexture, edgeY, surfaceY, rollScale, rollShadowOpacity, rollBarOpacity, rollTextureY }: ReturnType<typeof useLandingCarpet>) {
  return (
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
  );
}

export function LandingCarpetCard({ surface, activeCarpet, activeTileUrl, shuffling, spin, setSpin, shuffleRandomCarpet }: ReturnType<typeof useLandingCarpet>) {
  return (
    <div className="landing-carpet">
      <a onClick={() => track('outbound_click', { target: 'spoonscarpets', source: surface, pub_ref: activeCarpet.ref }, { instant: true })} href={spoonsCarpetsUrl(activeCarpet.ref)} target="_blank" rel="noopener noreferrer">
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
  );
}
