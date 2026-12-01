import { motion } from 'framer-motion';
import { TIER_INFO, formatPriceVsNormal } from '../../helpers';
import type { PubTier, WrappedMeta, WrappedPub } from '../../types';
import { CountUp } from '../CountUp';
import { TICKET_SPRING, useStoryReducedMotion } from '../motion';

/** Plain-English bar labels for the five price tiers, cheapest to dearest. */
const TIER_BARS: { key: PubTier; label: string }[] = [
  { key: 'rebel', label: 'Bargain' },
  { key: 'national', label: 'Normal' },
  { key: 'above', label: 'Steep' },
  { key: 'london', label: 'Rip-Off' },
  { key: 'airport', label: 'Airport' },
];

/** The headline verdict plus a five-bar histogram of where every UK pub sits. */
export function VerdictSlide({ pub, meta }: { pub: WrappedPub; meta: WrappedMeta }) {
  const reduced = useStoryReducedMotion();
  const tier = TIER_INFO[pub.tier];
  const fromTopDearest = pub.strictlyPricier + 1;
  const tierHistogram = TIER_BARS.map((bar) => ({ ...bar, count: meta.tierCounts[bar.key] ?? 0 }));
  const maxTierCount = Math.max(1, ...tierHistogram.map((b) => b.count));

  return (
    <div className="ws-stack">
      <div>
        <p className="ws-label">
          Compared to {meta.pubCount} UK Spoons
        </p>

        <h2 className="ws-verdict-title">
          {pub.rank === 1
            ? '#1 Cheapest'
            : pub.tier === 'rebel' && pub.rank <= 25
              ? `#${pub.rank} Cheapest`
              : fromTopDearest <= 10
                ? `#${fromTopDearest} Priciest`
                : tier.verdict.toLowerCase()}
        </h2>

        <p className="mt-2.5 text-xl leading-snug font-bold">
          {pub.tier === 'rebel'
            ? `Cheaper than ${pub.cheaperThanPct}% of Spoons in the UK.`
            : pub.tier === 'national'
              ? `Classic Spoons prices, cheaper than ${pub.cheaperThanPct}% of pubs in the UK.`
              : `Pricier than ${pub.pricierThanPct}% of Spoons in the UK.`}
        </p>
      </div>

      {/* Animated 5-tier UK bell curve with plain-English labels */}
      <div className="ws-histogram">
        <div className="grid grid-cols-5 items-end gap-2">
          {tierHistogram.map((bar, i) => {
            const active = bar.key === pub.tier;
            const h = Math.max(18, Math.round((bar.count / maxTierCount) * 84));
            return (
              <div key={bar.key} className="flex flex-col items-center">
                {active && (
                  <span className="ws-you mb-1.5 rounded-sm bg-[#203822] px-2 py-0.5 text-[9px] font-bold tracking-wider text-lime uppercase">
                    You
                  </span>
                )}
                <motion.div
                  style={{ height: h, originY: 1 }}
                  initial={reduced ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={reduced ? { duration: 0 } : { ...TICKET_SPRING, delay: i * 0.065 }}
                  className="ws-tier-bar" data-active={active}
                />
                <div className="mt-1.5 text-[11px] font-bold">{bar.count}</div>
                <div className="truncate text-[9px] font-semibold opacity-75">{bar.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ws-rank">
        <p><strong><CountUp value={pub.rank} prefix="#" /></strong> in the UK</p>
        <p>{formatPriceVsNormal(pub.index)}.</p>
      </div>
    </div>
  );
}
