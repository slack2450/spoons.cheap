import { useLayoutEffect, useRef } from 'react';
import { useStoryReducedMotion } from '../motion';
import { animateReceipt } from '../receiptTear';
import { formatGBP } from '../../helpers';
import type { RoundSummary, WrappedPub } from '../../types';
import { CountUp } from '../CountUp';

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
  const paper = useRef<HTMLDivElement>(null);
  const reduced = useStoryReducedMotion();
  useLayoutEffect(() => {
    const sheet = paper.current;
    if (!sheet || reduced) return;
    sheet.style.transform = 'translateY(calc(-100% - 5px))';
    let stopPrint: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      stopPrint = animateReceipt(sheet, null);
    }, 170);
    return () => {
      window.clearTimeout(timer);
      stopPrint?.();
      sheet.style.transform = '';
    };
  }, [reduced]);

  return (
    <div className="ws-stack ws-receipt">
      <p className="ws-label text-center">
        Your 4-Pint Round Receipt
      </p>

      <div className="ws-printer">
        <div aria-hidden="true" className="ws-tear-bar" />
        <div className="ws-print-stage">
          <div ref={paper} className="ws-paper ws-sale-slip">
            <div className="border-b border-dashed border-[#ad9f81] pb-3 text-center">
              <div className="ws-slip-name">{pub.name}</div>
              <div className="text-[10px] opacity-60">{pub.town.toUpperCase()} · 2026 RECEIPT</div>
            </div>

            <div className="space-y-2 border-b border-dashed border-[#ad9f81] py-3.5 text-xs">
              {ROUND_LINES.map(({ label, drinkKey }) => (
                <div key={label} className="flex justify-between">
                  <span>{label}</span>
                  <span className="font-bold">{formatGBP(pub.drinks[drinkKey])}</span>
                </div>
              ))}
            </div>

            <div className="flex items-baseline justify-between pt-3.5">
              <span className="text-xs font-bold tracking-wider uppercase">ROUND TOTAL</span>
              <span className="ws-round-total">
                {pub.roundCost !== null ? (
                  <CountUp value={pub.roundCost} decimals={2} prefix="£" delay={660} />
                ) : (
                  formatGBP(fallbackPrice)
                )}
              </span>
            </div>

            {pub.roundCost !== null && roundSummary && (
              <div className="ws-foot text-center">
                {pub.roundCost < roundSummary.maxPrice - 0.1
                  ? `£${(roundSummary.maxPrice - pub.roundCost).toFixed(2)} cheaper than Westminster (${formatGBP(roundSummary.maxPrice)})`
                  : `Britain’s priciest 4-pint round (+£${(pub.roundCost - roundSummary.minPrice).toFixed(2)} vs Oswestry)`}
              </div>
            )}
          </div>
        </div>
      </div>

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
