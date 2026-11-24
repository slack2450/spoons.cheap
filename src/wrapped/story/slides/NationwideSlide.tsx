import { motion } from 'framer-motion';
import type { WrappedMeta } from '../../types';

/**
 * National context: the cheapest vs priciest pint in Britain.
 * Editorial copy: the named pubs and prices are hand-written from the 2026 dataset, so re-check
 * them whenever public/wrapped-2026.json is regenerated.
 */
export function NationwideSlide({ meta }: { meta: WrappedMeta }) {
  return (
    <div className="space-y-4 text-white">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-blue-200 uppercase">
          Meanwhile Across Britain
        </p>
        <h3 className="mt-1 text-3xl leading-[1.03] font-bold tracking-tight">
          Same chain. Wildly different bills.
        </h3>
      </div>

      {/* Bold Duel Poster: 99p vs £7.79 */}
      <div className="relative space-y-2.5 pt-1">
        <motion.div
          initial={{ rotate: -3, x: -16, opacity: 0 }}
          animate={{ rotate: -1.5, x: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between gap-3 rounded-2xl bg-lime px-5 py-4 text-[#0b1b14] shadow-[0_14px_30px_rgba(0,0,0,0.28)]"
        >
          <div>
            <div className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-70">
              Cheapest Pint in the UK
            </div>
            <div className="mt-0.5 text-base font-bold leading-tight">Ruddles Best</div>
            <div className="text-xs font-semibold opacity-75">Macclesfield</div>
          </div>
          <div className="shrink-0 text-5xl leading-none font-bold tracking-tighter">99p</div>
        </motion.div>

        <div className="flex items-center justify-center">
          <span className="rounded-full bg-[#0b1b4d] px-3.5 py-1 text-[11px] font-bold tracking-widest text-blue-200 uppercase ring-1 ring-white/25">
            Nearly 8× the price
          </span>
        </div>

        <motion.div
          initial={{ rotate: 3, x: 16, opacity: 0 }}
          animate={{ rotate: 1.5, x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#ff5a36] px-5 py-4 text-white shadow-[0_14px_30px_rgba(0,0,0,0.28)]"
        >
          <div>
            <div className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-80">
              Priciest Pint in the UK
            </div>
            <div className="mt-0.5 text-base font-bold leading-tight">Peroni</div>
            <div className="text-xs font-semibold opacity-85">Westminster</div>
          </div>
          <div className="shrink-0 text-5xl leading-none font-bold tracking-tighter">£7.79</div>
        </motion.div>
      </div>

      {/* Clean non-truncating callout facts */}
      <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
        <div className="rounded-2xl bg-black/28 p-3.5">
          <div className="text-lg font-bold text-pink-300">{meta.carling5Count} pubs</div>
          <div className="mt-0.5 leading-snug text-white/85">
            charge £5+ for Carling (up to <strong>£6.69</strong> at Gatwick)
          </div>
        </div>
        <div className="rounded-2xl bg-black/28 p-3.5">
          <div className="text-lg font-bold text-amber-300">+£1 / pint</div>
          <div className="mt-0.5 leading-snug text-white/85">
            Manchester Spoons cost more than Liverpool
          </div>
        </div>
      </div>
    </div>
  );
}
