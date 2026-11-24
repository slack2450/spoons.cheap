import { formatDistance } from '../../helpers';
import type { WrappedPub } from '../../types';

/** Nearby-pub comparison: a cheaper Spoons within walking distance, or a brag if this one wins. */
export function WalkSlide({
  pub,
  onSelectPubRef,
}: {
  pub: WrappedPub;
  onSelectPubRef: (ref: string) => void;
}) {
  const { cheaperNear, pricierNear } = pub;

  return (
    <div className="space-y-5 text-cream">
      {cheaperNear ? (
        <>
          <p className="text-xs font-bold tracking-[0.2em] text-sky-300 uppercase">The Walk-A-Bit Hack</p>
          <div className="text-[clamp(3.6rem,16vw,4.8rem)] leading-[0.94] font-bold tracking-[-0.03em] text-lime">
            Save {cheaperNear.pctDiff}%
          </div>

          <div className="rounded-2xl border border-white/12 bg-black/35 p-4">
            <div className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full bg-orange-400" />
              <div className="min-w-0 text-sm font-semibold text-cream/75">{pub.name}</div>
            </div>
            <div className="my-1 ml-1.5 flex items-center gap-3 border-l-2 border-dashed border-lime/55 py-2.5 pl-4">
              <span className="rounded-full bg-lime/15 px-2.5 py-0.5 text-[11px] font-bold text-lime">
                🚶 {cheaperNear.walkMin} min walk · {formatDistance(cheaperNear.distM)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full bg-lime" />
              <div className="min-w-0 text-base font-bold text-cream">{cheaperNear.name}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectPubRef(cheaperNear.ref)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lime/40 bg-lime/12 px-4 py-2 text-xs font-bold text-lime hover:bg-lime/22"
          >
            Check out {cheaperNear.name} →
          </button>
        </>
      ) : pricierNear ? (
        <>
          <p className="text-xs font-bold tracking-[0.2em] text-teal-300 uppercase">Good Shout</p>
          <div className="text-[clamp(3.6rem,16vw,4.8rem)] leading-[0.94] font-bold tracking-[-0.03em] text-teal-300">
            Saved {pricierNear.pctDiff}%
          </div>
          <div className="rounded-2xl border border-teal-400/25 bg-black/35 p-4">
            <div className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full bg-teal-300" />
              <div className="text-base font-bold text-cream">{pub.name} (Smart choice)</div>
            </div>
            <div className="my-1 ml-1.5 border-l-2 border-dashed border-white/25 py-2 pl-4 text-xs text-cream/60">
              {formatDistance(pricierNear.distM)} away
            </div>
            <div className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full bg-orange-400" />
              <div className="text-sm font-semibold text-cream/75">
                {pricierNear.name} charges {pricierNear.pctDiff}% more
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
