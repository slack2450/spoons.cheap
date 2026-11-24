import { motion } from 'framer-motion';
import { BuzzBallzTrioIllustration, EspressoMartiniIllustration } from './ShiftsIllustrations';

/**
 * National context: what joined and left menus in 2026.
 * Editorial copy: hand-written from the dataset's newDrinks / goneDrinks / spiritCuts, so re-check
 * it whenever public/wrapped-2026.json is regenerated.
 */
export function ShiftsSlide() {
  return (
    <div className="space-y-4 text-white">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-pink-200 uppercase">
          2026 Menu Shake-Up
        </p>
        <h3 className="mt-1 text-3xl leading-[1.03] font-bold tracking-tight">
          What took over, and what got axed.
        </h3>
      </div>

      <motion.div
        initial={{ rotate: -2, y: 12, opacity: 0 }}
        animate={{ rotate: -1, y: 0, opacity: 1 }}
        transition={{ duration: 0.28 }}
        className="flex items-center justify-between gap-3 rounded-2xl bg-lime px-4 py-3.5 text-[#0b1b14] shadow-[6px_6px_0_rgba(0,0,0,0.3)]"
      >
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-70">
            In · Hit 760+ pubs
          </div>
          <div className="mt-1 text-2xl leading-tight font-bold">BuzzBallz</div>
          <div className="mt-0.5 text-xs font-bold opacity-70">0 → 763 pubs</div>
        </div>
        <BuzzBallzTrioIllustration className="h-auto w-32 shrink-0 sm:w-36" />
      </motion.div>

      <motion.div
        initial={{ rotate: 2, y: 12, opacity: 0 }}
        animate={{ rotate: 1, y: 0, opacity: 1 }}
        transition={{ duration: 0.28, delay: 0.08 }}
        className="flex items-center justify-between gap-3 rounded-2xl bg-[#180611] px-4 py-3.5 text-cream shadow-[6px_6px_0_rgba(0,0,0,0.28)]"
      >
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold tracking-[0.2em] text-pink-300 uppercase">
            Axed from menus
          </div>
          <div className="mt-1 text-2xl leading-tight font-bold text-cream/90 line-through decoration-pink-400 decoration-2">
            Espresso Martini
          </div>
          <div className="mt-0.5 text-xs font-bold text-cream/70">735 → 4 pubs</div>
        </div>
        <EspressoMartiniIllustration className="h-auto w-24 shrink-0 sm:w-28" />
      </motion.div>

      <div className="rounded-2xl bg-[#fffdf7] px-4 py-3.5 text-[#17231d] shadow-lg">
        <div className="text-[10px] font-bold tracking-[0.18em] text-[#db2777] uppercase">
          2026 Plot Twist
        </div>
        <p className="mt-1 text-sm leading-snug font-bold">
          Double Jameson actually got £2 cheaper, from{' '}
          <span className="line-through opacity-55">£5.67</span> down to{' '}
          <span className="rounded bg-lime px-1.5 py-0.5 text-[#0b1b14]">£3.60</span>.
        </p>
      </div>
    </div>
  );
}
