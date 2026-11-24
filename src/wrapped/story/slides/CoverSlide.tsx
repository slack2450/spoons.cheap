import type { WrappedPub } from '../../types';

/** Opening poster: the pub's name over its own carpet. */
export function CoverSlide({ pub }: { pub: WrappedPub }) {
  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-lime/45 bg-lime/15 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-lime uppercase">
        <span aria-hidden="true">🎄</span>
        <span>Spoons Wrapped 2026</span>
      </div>

      <div className="border-l-[3px] border-lime pl-4">
        <p className="text-base font-medium text-cream/70">Your year at</p>
        <h1 className="mt-1.5 text-[clamp(2.5rem,11vw,3.3rem)] leading-[1.02] font-bold tracking-tight text-cream">
          {pub.name}
        </h1>
        <p className="mt-3 text-sm font-bold tracking-wide text-lime uppercase">
          {pub.town}
          {pub.postcode ? ` · ${pub.postcode}` : ''}
        </p>
      </div>

      <p className="pt-2 text-base leading-relaxed text-cream/75">
        Let’s see if your local is a proper bargain, or quietly mugging you off.
      </p>
    </div>
  );
}
