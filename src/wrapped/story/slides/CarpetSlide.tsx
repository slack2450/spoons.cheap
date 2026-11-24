import { useMemo } from 'react';
import { buildCarpetCollectorProfile, buildCarpetSwatches, spoonsCarpetsUrl } from '../../carpetHelpers';
import type { PubCarpet, WrappedMeta, WrappedPub } from '../../types';

/**
 * Collector card for the pub's own Axminster carpet. The carpet itself is drawn full-bleed by
 * StoryBackdrop; "Admire Full-Screen" hides this card so nothing covers it.
 */
export function CarpetSlide({
  pubRef,
  carpet,
  inspecting,
  onInspectingChange,
  downloadingWallpaper,
  onDownloadWallpaper,
}: {
  pubRef: string;
  carpet: PubCarpet;
  inspecting: boolean;
  onInspectingChange: (inspecting: boolean) => void;
  downloadingWallpaper: boolean;
  onDownloadWallpaper: () => void;
}) {
  const carpetSwatches = useMemo(() => buildCarpetSwatches(carpet.colors, 6), [carpet]);
  const carpetProfile = useMemo(() => buildCarpetCollectorProfile(carpet), [carpet]);

  return (
    <div className="space-y-3.5 text-white">
      {inspecting ? (
        <div className="flex min-h-[380px] flex-col items-center justify-end pb-4">
          <button
            type="button"
            onClick={() => onInspectingChange(false)}
            className="cursor-pointer rounded-full border border-white/25 bg-black/65 px-4 py-2 text-xs font-bold text-cream backdrop-blur-md transition hover:bg-black/80"
          >
            Tap anywhere to show details
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            <span className="inline-flex items-center rounded-full border border-amber-300/65 bg-amber-400/20 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-amber-200 uppercase backdrop-blur-md">
              {carpetProfile.rarityBadge}
            </span>
            <h2 className="text-[clamp(2rem,8.8vw,2.65rem)] leading-[1.0] font-bold tracking-tight text-cream">
              770+ carpets.
              <br />
              <span className="text-lime">This one is yours.</span>
            </h2>
          </div>

          <div className="space-y-3 rounded-3xl border border-amber-300/35 bg-gradient-to-br from-[#0a1711]/88 via-[#08130e]/85 to-[#160e20]/85 p-4 shadow-2xl backdrop-blur-md">
            {/* 3-column collector trading-card spec strip */}
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-xl border border-amber-300/20 bg-amber-400/10 px-2 py-1.5">
                <div className="text-[9px] font-bold tracking-[0.14em] text-amber-200/75 uppercase">
                  Edition
                </div>
                <div className="mt-0.5 text-xs font-bold text-amber-200">
                  {carpetProfile.editionLabel}
                </div>
              </div>
              <div className="rounded-xl border border-white/12 bg-white/[0.06] px-2 py-1.5">
                <div className="text-[9px] font-bold tracking-[0.14em] text-cream/55 uppercase">
                  Loom
                </div>
                <div className="mt-0.5 text-xs font-bold text-cream">
                  {carpetProfile.yarnCountLabel}
                </div>
              </div>
              <div className="rounded-xl border border-white/12 bg-white/[0.06] px-2 py-1.5">
                <div className="text-[9px] font-bold tracking-[0.14em] text-cream/55 uppercase">
                  Vibe
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-lime">
                  {carpetProfile.chaosLabel}
                </div>
              </div>
            </div>

            {carpet.label && (
              <div>
                <div className="text-[10px] font-bold tracking-[0.18em] text-cream/55 uppercase">
                  Axminster Pattern
                </div>
                <div className="mt-0.5 text-sm leading-snug font-bold text-cream">
                  {carpet.label}
                </div>
              </div>
            )}

            {carpetSwatches.length > 0 && (
              <div>
                <div className="text-[10px] font-bold tracking-[0.18em] text-cream/55 uppercase">
                  Official Yarn Palette
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {carpetSwatches.map((swatch) => (
                    <div
                      key={swatch.hex}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-1.5"
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/35 shadow-inner"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="truncate text-[11px] font-semibold text-cream/90">
                        {swatch.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-[11px] leading-relaxed text-cream/72">
              Custom-woven in Axminster for up to <strong className="text-amber-200">£30,000</strong>. No
              other pub on Earth has this exact floor.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={downloadingWallpaper}
              onClick={onDownloadWallpaper}
              className="cursor-pointer rounded-2xl bg-lime px-3 py-3 text-xs font-bold text-forest shadow-lg transition hover:brightness-105 disabled:opacity-60"
            >
              {downloadingWallpaper ? 'Saving…' : 'Save Wallpaper'}
            </button>
            <button
              type="button"
              onClick={() => onInspectingChange(true)}
              className="cursor-pointer rounded-2xl border border-white/25 bg-black/55 px-3 py-3 text-xs font-bold text-cream backdrop-blur-md transition hover:bg-black/75"
            >
              Admire Full-Screen
            </button>
          </div>

          <a
            href={spoonsCarpetsUrl(pubRef)}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-[11px] font-semibold text-cream/75 underline decoration-cream/35 underline-offset-4 transition hover:text-lime hover:decoration-lime"
          >
            Inspect on spoonscarpets.com ↗
          </a>
        </>
      )}
    </div>
  );
}

/** Shown instead of CarpetSlide for the handful of pubs confirmed to have no carpet at all. */
export function NoCarpetSlide({ pub, meta }: { pub: WrappedPub; meta: WrappedMeta }) {
  return (
    <div className="space-y-4 text-white">
      <div className="space-y-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
        <span className="inline-flex items-center rounded-full border border-amber-300/65 bg-amber-400/20 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-amber-200 uppercase backdrop-blur-md">
          ◆ Ultra Rare · Only {meta.noCarpetCount ?? 8} Carpet-Free Spoons in the UK
        </span>
        <h2 className="text-[clamp(2rem,8.8vw,2.75rem)] leading-[1.0] font-bold tracking-tight text-cream">
          No carpet here.
          <br />
          <span className="text-amber-300">Bare floors only.</span>
        </h2>
      </div>

      <div className="space-y-3.5 rounded-3xl border border-amber-300/30 bg-[#140d08]/85 p-5 shadow-2xl backdrop-blur-md">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-xl border border-amber-300/25 bg-amber-400/12 px-2 py-1.5">
            <div className="text-[9px] font-bold tracking-[0.14em] text-amber-200/75 uppercase">Club</div>
            <div className="mt-0.5 text-xs font-bold text-amber-200">
              {meta.noCarpetCount ?? 8} of {meta.pubCount}
            </div>
          </div>
          <div className="rounded-xl border border-white/12 bg-white/[0.06] px-2 py-1.5">
            <div className="text-[9px] font-bold tracking-[0.14em] text-cream/55 uppercase">Surface</div>
            <div className="mt-0.5 truncate text-xs font-bold text-cream">
              {pub.floor?.material ?? 'Timber & Tile'}
            </div>
          </div>
          <div className="rounded-xl border border-white/12 bg-white/[0.06] px-2 py-1.5">
            <div className="text-[9px] font-bold tracking-[0.14em] text-cream/55 uppercase">Status</div>
            <div className="mt-0.5 text-xs font-bold text-lime">Carpet Rebel</div>
          </div>
        </div>

        {pub.noCarpetNote && (
          <div>
            <div className="text-[10px] font-bold tracking-[0.18em] text-cream/55 uppercase">
              Floor Report
            </div>
            <p className="mt-1 text-sm leading-relaxed font-semibold text-cream/92">
              {pub.noCarpetNote}
            </p>
          </div>
        )}

        <p className="text-xs leading-relaxed text-cream/70">
          {meta.carpetCount ?? 768} UK Wetherspoons have custom Axminster carpets. Your local is one of
          the tiny 1% that went completely carpet-free.
        </p>
      </div>

      <a
        href={spoonsCarpetsUrl(pub.ref)}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-center text-[11px] font-semibold text-cream/75 underline decoration-cream/35 underline-offset-4 transition hover:text-lime hover:decoration-lime"
      >
        Inspect floor on spoonscarpets.com ↗
      </a>
    </div>
  );
}
