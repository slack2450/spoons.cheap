import { motion } from 'framer-motion';
import { TIER_INFO, formatPriceVsNormal } from '../../helpers';
import type { WrappedPub } from '../../types';

/** The pub's tier persona, stamped on cream paper. */
export function VibeSlide({ pub }: { pub: WrappedPub }) {
  const tier = TIER_INFO[pub.tier];

  return (
    <div className="space-y-6 text-[#10251d]">
      <p className="text-xs font-bold tracking-[0.2em] uppercase opacity-55">Your Local’s 2026 Vibe</p>

      <motion.div
        initial={{ rotate: -6, scale: 0.88, opacity: 0 }}
        animate={{ rotate: -2, scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 250, damping: 18 }}
        className="inline-block rounded-2xl border-[3px] border-[#10251d] px-5 py-4 shadow-[7px_7px_0_#10251d]"
        style={{ backgroundColor: tier.color }}
      >
        <div className="text-[10px] font-bold tracking-[0.22em] text-[#0b1b14]/70 uppercase">
          2026 Official Stamp
        </div>
        <div className="mt-1 text-3xl leading-none font-bold tracking-tight text-[#0b1b14] uppercase">
          {tier.label}
        </div>
      </motion.div>

      <p className="text-xl leading-snug font-bold text-[#10251d]">{tier.tagline}</p>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-[#10251d] px-4 py-2 text-xs font-bold text-lime">
          {formatPriceVsNormal(pub.index)}
        </span>
        <span className="inline-flex items-center rounded-full border border-[#10251d]/25 bg-white/60 px-3.5 py-2 text-xs font-bold text-[#10251d]">
          {pub.menuSize} drinks on tap &amp; behind the bar
        </span>
      </div>
    </div>
  );
}
