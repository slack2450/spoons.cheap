import { motion } from 'framer-motion';
import { formatGBP, formatPintRiseNote, formatSignedGBP } from '../../helpers';
import type { WrappedMeta, WrappedPub } from '../../types';
import { CountUp } from '../CountUp';
import { STORY_EASE } from '../motion';

/**
 * Year-on-year hit: real then-vs-now price tags when the pub has matched price moves,
 * otherwise comparison bars against the national rise.
 */
export function CostSlide({ pub, meta }: { pub: WrappedPub; meta: WrappedMeta }) {
  // Editorial reference bars (Carling 0%, house wine +9.5%) are hand-picked from the 2026 dataset.
  const yoyBars = [
    { label: 'Carling (didn’t budge!)', pct: 0, accent: '#2dd4bf' },
    { label: 'Typical UK Spoons', pct: meta.nationalYoyPct, accent: '#a78bfa' },
    { label: 'Your Local', pct: pub.yoyPct ?? meta.nationalYoyPct, accent: '#d9ff4f', highlight: true },
    { label: 'House Wine (ouch)', pct: 9.5, accent: '#fb923c' },
  ];
  const maxBarPct = Math.max(10, ...yoyBars.map((b) => Math.abs(b.pct)));

  return (
    <div className="space-y-4 text-white">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-purple-300 uppercase">
          The Cost of Living Hit
        </p>
        <div className="mt-1 text-[clamp(3.8rem,17vw,5.1rem)] leading-[0.92] font-bold tracking-[-0.04em] text-lime">
          {typeof pub.roundDiff === 'number' ? (
            formatSignedGBP(pub.roundDiff)
          ) : pub.yoyPct !== null ? (
            <CountUp value={pub.yoyPct} decimals={1} prefix={pub.yoyPct > 0 ? '+' : ''} suffix="%" />
          ) : (
            'NEW'
          )}
        </div>
        <p className="mt-1.5 text-base font-bold text-white/95">
          {typeof pub.roundDiff === 'number' && typeof pub.roundBefore === 'number' && pub.roundCost !== null
            ? `extra on a 4-pint round (${formatGBP(pub.roundBefore)} → ${formatGBP(pub.roundCost)})`
            : formatPintRiseNote(pub.yoyPct)}
        </p>
      </div>

      {pub.costMilestone && (
        <div className="rounded-2xl border border-lime/35 bg-lime/12 px-4 py-2.5 text-xs leading-snug font-bold text-lime">
          ⚡ {pub.costMilestone}
        </div>
      )}

      {pub.priceMoves && pub.priceMoves.length > 0 ? (
        <div className="space-y-2 rounded-2xl border border-white/12 bg-black/30 p-3.5">
          {pub.priceMoves.map((mv) => {
            const unchanged = Math.abs(mv.d) < 0.005;
            const badgeCls =
              mv.d < -0.01
                ? 'bg-teal-400/20 text-teal-300'
                : unchanged
                  ? 'bg-lime/20 text-lime'
                  : mv.d >= 0.4
                    ? 'bg-orange-500/25 text-orange-300'
                    : 'bg-amber-400/20 text-amber-300';
            return (
              <div
                key={mv.n}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.05] px-3 py-2 text-xs"
              >
                <span className="font-bold text-white">{mv.n}</span>
                <div className="flex shrink-0 items-center gap-2">
                  {!unchanged && (
                    <span className="text-white/45 line-through">{formatGBP(mv.b)}</span>
                  )}
                  <span className="font-bold text-white">{formatGBP(mv.a)}</span>
                  <span className={`min-w-[46px] rounded-full px-2 py-0.5 text-center text-[11px] font-bold ${badgeCls}`}>
                    {formatSignedGBP(mv.d)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5 rounded-2xl border border-white/12 bg-black/25 p-4">
          {yoyBars.map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className={b.highlight ? 'text-lime' : 'text-purple-100/85'}>{b.label}</span>
                <span className={b.highlight ? 'text-lime' : 'text-white/90'}>
                  {b.pct > 0 ? `+${b.pct.toFixed(1)}%` : '£0 extra'}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(5, (Math.abs(b.pct) / maxBarPct) * 100)}%` }}
                  transition={{ duration: 0.5, ease: STORY_EASE }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: b.accent }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
