import { motion } from 'framer-motion';
import { TIER_INFO, formatPriceVsNormal } from '../../helpers';
import type { PubTier, WrappedMeta, WrappedPub } from '../../types';
import { STORY_EASE } from '../motion';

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
  const tier = TIER_INFO[pub.tier];
  const fromTopDearest = pub.strictlyPricier + 1;
  const tierHistogram = TIER_BARS.map((bar) => ({ ...bar, count: meta.tierCounts[bar.key] ?? 0 }));
  const maxTierCount = Math.max(1, ...tierHistogram.map((b) => b.count));

  return (
    <div className="space-y-5 text-[#0b1b14]">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-65">
          Compared to {meta.pubCount} UK Spoons
        </p>

        <div className="mt-2 text-[clamp(3.1rem,14vw,4.3rem)] leading-[0.94] font-bold tracking-[-0.04em]">
          {pub.rank === 1
            ? '#1 CHEAPEST'
            : pub.tier === 'rebel' && pub.rank <= 25
              ? `#${pub.rank} CHEAPEST`
              : fromTopDearest <= 10
                ? `#${fromTopDearest} PRICIEST`
                : tier.verdict}
        </div>

        <p className="mt-2.5 text-xl leading-snug font-bold">
          {pub.tier === 'rebel'
            ? `Cheaper than ${pub.cheaperThanPct}% of Spoons in the UK.`
            : pub.tier === 'national'
              ? `Classic Spoons prices, cheaper than ${pub.cheaperThanPct}% of UK pubs.`
              : `Pricier than ${pub.pricierThanPct}% of Spoons in the UK.`}
        </p>
      </div>

      {/* Animated 5-tier UK bell curve with plain-English labels */}
      <div className="rounded-2xl bg-[#0b1b14]/10 p-3.5 backdrop-blur-xs">
        <div className="grid grid-cols-5 items-end gap-2 pt-4">
          {tierHistogram.map((bar) => {
            const active = bar.key === pub.tier;
            const h = Math.max(18, Math.round((bar.count / maxTierCount) * 84));
            return (
              <div key={bar.key} className="flex flex-col items-center">
                {active && (
                  <span className="mb-1.5 rounded-full bg-[#0b1b14] px-2 py-0.5 text-[9px] font-bold tracking-wider text-lime uppercase">
                    You
                  </span>
                )}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{ duration: 0.45, ease: STORY_EASE }}
                  className={`w-full rounded-t-lg ${active ? 'bg-[#0b1b14]' : 'bg-[#0b1b14]/25'}`}
                />
                <div className="mt-1.5 text-[11px] font-bold">{bar.count}</div>
                <div className="truncate text-[9px] font-semibold opacity-75">{bar.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-sm font-semibold opacity-80">{formatPriceVsNormal(pub.index)}.</p>
    </div>
  );
}
