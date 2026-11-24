import { TIER_INFO, formatGBP, formatPriceVsNormal, formatRankBadge, formatSignedGBP, formatSignedPct } from '../../helpers';
import type { WrappedPub } from '../../types';
import type { ShareBackground } from '../types';
import type { ShareActions } from '../useShareActions';

/**
 * Final slide: an on-screen preview of the share card plus download / share / copy actions.
 * The downloadable PNG itself is drawn separately in shareCardCanvas.ts.
 */
export function ShareSlide({
  pub,
  background,
  onBackgroundChange,
  actions,
  onOpenExplore,
}: {
  pub: WrappedPub;
  background: ShareBackground;
  onBackgroundChange: (background: ShareBackground) => void;
  actions: ShareActions;
  onOpenExplore: () => void;
}) {
  const tier = TIER_INFO[pub.tier];
  const rankBadge = formatRankBadge(pub);

  return (
    <div className="space-y-3">
      <div
        className={`rounded-3xl border p-5 backdrop-blur-md ${
          pub.carpet && background === 'carpet'
            ? 'border-white/25 bg-[#08130e]/82 shadow-2xl'
            : 'border-lime/40 bg-black/45'
        }`}
      >
        <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.16em] uppercase">
          <span className="text-lime">Spoons Wrapped 2026</span>
          <span style={{ color: tier.color }}>{tier.label}</span>
        </div>

        <div className="mt-2.5 text-2xl leading-tight font-bold text-cream">{pub.name}</div>
        <div className="text-xs text-cream/60">{pub.town}</div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-white/8 p-3">
            <div className="text-[10px] font-semibold text-cream/55 uppercase">Verdict</div>
            <div className="mt-0.5 text-lg font-bold" style={{ color: tier.color }}>
              {rankBadge.primary}
            </div>
            <div className="truncate text-[10px] text-cream/65">{rankBadge.caption}</div>
          </div>
          <div className="rounded-2xl bg-white/8 p-3">
            <div className="text-[10px] font-semibold text-cream/55 uppercase">4-Pint Round</div>
            <div className="mt-0.5 text-2xl font-bold text-cream">{formatGBP(pub.roundCost)}</div>
          </div>
          <div className="rounded-2xl bg-white/8 p-3">
            <div className="text-[10px] font-semibold text-cream/55 uppercase">Pints Under £2</div>
            <div className={`mt-0.5 text-lg font-bold ${pub.u2Count > 0 ? 'text-lime' : 'text-orange-300'}`}>
              {pub.u2Count > 0 ? `${pub.u2Count} still alive` : 'None left 💀'}
            </div>
          </div>
          <div className="rounded-2xl bg-white/8 p-3">
            <div className="text-[10px] font-semibold text-cream/55 uppercase">Cost of Living</div>
            <div className="mt-0.5 text-lg font-bold text-lime">
              {typeof pub.roundDiff === 'number'
                ? `${formatSignedGBP(pub.roundDiff)} / rnd`
                : formatSignedPct(pub.yoyPct)}
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 text-[11px] font-bold text-lime">
          <span>spoons.cheap/wrapped</span>
          {pub.carpet && background === 'carpet' ? (
            <span className="rounded-full border border-amber-300/45 bg-amber-400/15 px-2 py-0.5 text-[9px] tracking-wider text-amber-200 uppercase">
              ✦ 1 of 1 Carpet
            </span>
          ) : (
            <span className="text-cream/60">{formatPriceVsNormal(pub.index)}</span>
          )}
        </div>
      </div>

      {pub.carpet && (
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/15 bg-black/50 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => onBackgroundChange('carpet')}
            className={`cursor-pointer rounded-xl py-1.5 text-[11px] font-bold transition ${
              background === 'carpet'
                ? 'bg-lime text-forest shadow-sm'
                : 'text-cream/75 hover:text-cream'
            }`}
          >
            My Local’s Carpet
          </button>
          <button
            type="button"
            onClick={() => onBackgroundChange('classic')}
            className={`cursor-pointer rounded-xl py-1.5 text-[11px] font-bold transition ${
              background === 'classic'
                ? 'bg-lime text-forest shadow-sm'
                : 'text-cream/75 hover:text-cream'
            }`}
          >
            Classic Green
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={actions.downloading}
        onClick={actions.downloadStoryPng}
        className="w-full cursor-pointer rounded-2xl bg-lime py-3.5 text-sm font-bold text-forest shadow-lg transition hover:brightness-105 disabled:opacity-60"
      >
        {actions.downloading ? 'Rendering Story PNG…' : 'Download 9:16 Story PNG'}
      </button>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={actions.shareNatively}
          className="cursor-pointer rounded-xl border border-white/15 bg-white/8 py-2.5 text-xs font-bold text-cream hover:bg-white/15"
        >
          Share
        </button>
        <button
          type="button"
          onClick={actions.copyReceipt}
          className="cursor-pointer rounded-xl border border-white/15 bg-white/8 py-2.5 text-xs font-bold text-cream hover:bg-white/15"
        >
          {actions.copiedReceipt ? 'Copied ✓' : 'Receipt'}
        </button>
        <button
          type="button"
          onClick={actions.copyLink}
          className="cursor-pointer rounded-xl border border-white/15 bg-white/8 py-2.5 text-xs font-bold text-cream hover:bg-white/15"
        >
          {actions.copiedLink ? 'Copied ✓' : 'Copy Link'}
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenExplore}
        className="w-full cursor-pointer pt-1 text-center text-xs font-semibold text-cream/70 underline underline-offset-4 hover:text-lime"
      >
        Explore UK Map, City Rivalries &amp; Spoons Battle →
      </button>
    </div>
  );
}
