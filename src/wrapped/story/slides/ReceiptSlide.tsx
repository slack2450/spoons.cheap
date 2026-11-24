import { motion } from 'framer-motion';
import { formatGBP } from '../../helpers';
import type { RoundSummary, WrappedPub } from '../../types';
import { CountUp } from '../CountUp';
import { STORY_EASE } from '../motion';

/** The benchmark round. Must match the drinks build-wrapped-data.py sums into `roundCost`. */
const ROUND_LINES = [
  { label: '1× PINT PERONI', drinkKey: 'peroni' },
  { label: '1× PINT MADRI', drinkKey: 'madri' },
  { label: '1× PINT CARLING', drinkKey: 'carling' },
  { label: '1× PINT STOWFORD', drinkKey: 'stowford' },
];

/** Thermal till receipt for the standard 4-pint round. */
export function ReceiptSlide({
  pub,
  roundSummary,
  fallbackPrice,
}: {
  pub: WrappedPub;
  roundSummary: RoundSummary | null;
  /** Shown as the total when the pub doesn't stock the full round. */
  fallbackPrice: number | undefined;
}) {
  return (
    <div className="space-y-5 text-[#14110b]">
      <p className="text-center text-xs font-bold tracking-[0.2em] uppercase opacity-70">
        Your 4-Pint Round Receipt
      </p>

      <motion.div
        initial={{ rotate: 3, y: 18, opacity: 0 }}
        animate={{ rotate: -1, y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: STORY_EASE }}
        className="mx-auto w-full max-w-[335px] rounded-xl bg-[#fffdf7] p-5 font-mono text-[#17231d] shadow-[0_22px_40px_rgba(0,0,0,0.28)]"
      >
        <div className="border-b border-dashed border-[#17231d]/30 pb-3 text-center">
          <div className="text-[11px] font-bold tracking-widest uppercase">{pub.name}</div>
          <div className="text-[10px] opacity-60">{pub.town.toUpperCase()} · 2026 RECEIPT</div>
        </div>

        <div className="space-y-2 border-b border-dashed border-[#17231d]/30 py-3.5 text-xs">
          {ROUND_LINES.map(({ label, drinkKey }) => (
            <div key={label} className="flex justify-between">
              <span>{label}</span>
              <span className="font-bold">{formatGBP(pub.drinks[drinkKey])}</span>
            </div>
          ))}
        </div>

        <div className="flex items-baseline justify-between pt-3.5">
          <span className="text-xs font-bold tracking-wider uppercase">ROUND TOTAL</span>
          <span className="text-3xl font-bold tracking-tight">
            {pub.roundCost !== null ? (
              <CountUp value={pub.roundCost} decimals={2} prefix="£" />
            ) : (
              formatGBP(fallbackPrice)
            )}
          </span>
        </div>

        {pub.roundCost !== null && roundSummary && (
          <div className="mt-3.5 rounded-lg bg-[#17231d]/7 px-3 py-2 text-center font-sans text-xs font-bold text-[#17231d]">
            {pub.roundCost < roundSummary.maxPrice - 0.1
              ? `£${(roundSummary.maxPrice - pub.roundCost).toFixed(2)} cheaper than Westminster (${formatGBP(roundSummary.maxPrice)})`
              : `Britain’s priciest 4-pint round (+£${(pub.roundCost - roundSummary.minPrice).toFixed(2)} vs Oswestry)`}
          </div>
        )}
      </motion.div>

      {pub.roundCost !== null && roundSummary && (
        <p className="mx-auto max-w-xs text-center text-sm font-bold text-[#14110b]/85">
          {pub.roundCost <= 14.5
            ? 'That saving vs London pays for almost 5 extra pints of Stowford.'
            : pub.roundCost >= 20
              ? 'You could almost buy two rounds up north for that.'
              : `A typical UK Spoons charges ${formatGBP(roundSummary.medianPrice)} for this round.`}
        </p>
      )}
    </div>
  );
}
