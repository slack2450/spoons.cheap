import { motion } from 'framer-motion';
import { formatGBP } from '../../helpers';
import type { BestDrinkCategory, WrappedPub } from '../../types';

const BANG_CATS: { id: BestDrinkCategory; emoji: string; label: string; blurb: string }[] = [
  { id: 'beer', emoji: '🍺', label: 'Beer', blurb: 'Most bang for your buck on beer tap here.' },
  { id: 'cider', emoji: '🍏', label: 'Cider', blurb: 'Cheapest way to get a proper cider buzz here.' },
  { id: 'wine', emoji: '🍷', label: 'Wine', blurb: 'Best value glass of wine behind the bar here.' },
  { id: 'shots', emoji: '🥃', label: 'Shots', blurb: 'Best value shot for the strength here.' },
];

/** Best value drink per category, with a beer / cider / wine / shots switcher. */
export function BangSlide({
  pub,
  category,
  onCategoryChange,
}: {
  pub: WrappedPub;
  category: BestDrinkCategory;
  onCategoryChange: (category: BestDrinkCategory) => void;
}) {
  const catMeta = BANG_CATS.find((c) => c.id === category) ?? BANG_CATS[0];
  const pick = pub.bestByCat?.[category] ?? (category === 'cider' ? pub.best : undefined);

  return (
    <div className="space-y-5 text-cream">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-lime uppercase">
          Best Bang for Your Buck
        </p>
        <p className="mt-1 text-sm text-cream/65">Pick what you actually drink:</p>
      </div>

      {/* 4-way category pill switcher (Beer · Cider · Wine · Shots) */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-black/35 p-1">
        {BANG_CATS.map((cat) => {
          const available = Boolean(pub.bestByCat?.[cat.id]);
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              disabled={!available}
              onClick={() => onCategoryChange(cat.id)}
              className={`cursor-pointer rounded-xl py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-35 ${
                active
                  ? 'bg-lime text-forest shadow-sm'
                  : 'text-cream/80 hover:bg-white/10'
              }`}
            >
              <span className="block text-base leading-none" aria-hidden="true">
                {cat.emoji}
              </span>
              <span className="mt-1 block text-[11px]">{cat.label}</span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={`${pub.ref}-${category}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-3xl border border-lime/30 bg-black/35 p-5 backdrop-blur-xs"
      >
        {pick ? (
          <>
            <div className="text-[clamp(3.6rem,16vw,4.8rem)] leading-[0.92] font-bold tracking-[-0.04em] text-lime">
              {formatGBP(pick.price)}
            </div>
            <div className="mt-2.5 text-xl font-bold text-cream">{pick.name}</div>
            <div className="mt-0.5 text-xs font-semibold tracking-wider text-lime/80 uppercase">
              {pick.serving ?? 'Pint'}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-cream/75">{catMeta.blurb}</p>
          </>
        ) : (
          <p className="text-sm text-cream/75">Not stocked on the menu at this pub.</p>
        )}
      </motion.div>

      <p className="text-xs text-cream/55">
        Out of <strong className="text-cream/85">{pub.menuSize} drinks</strong> behind the bar at{' '}
        {pub.name}.
      </p>
    </div>
  );
}
