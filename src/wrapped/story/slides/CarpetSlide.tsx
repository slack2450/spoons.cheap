import { track } from '../../../lib/analytics';
import { useEffect, useMemo, useRef } from 'react';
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

  const admireButton = useRef<HTMLButtonElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  const wasInspecting = useRef(false);
  useEffect(() => {
    if (inspecting) returnButton.current?.focus({ preventScroll: true });
    else if (wasInspecting.current) admireButton.current?.focus({ preventScroll: true });
    wasInspecting.current = inspecting;
  }, [inspecting]);

  return (
    <div className="ws-carpet-view" data-inspecting={inspecting}>
      {inspecting && (
        <div className="ws-inspect">
          <button type="button" ref={returnButton} onClick={() => onInspectingChange(false)}
            className="ws-action ws-secondary">
            Tap anywhere to show details
          </button>
        </div>
      )}
      <div className="ws-stack ws-carpet" ref={node => { if (node) node.inert = inspecting; }}>
        <div className="ws-carpet-heading">
          <span className="ws-edition">
            {carpetProfile.rarityBadge}
          </span>
          <h2>
            770+ carpets.
            <br />
            <span className="text-lime">This one is yours.</span>
          </h2>
        </div>

        <div className="ws-plaque ws-collector">
          {/* 3-column collector trading-card spec strip */}
          <div className="ws-specs">
            <div>
              <div className="ws-label">
                Edition
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#cebc92]">
                {carpetProfile.editionLabel}
              </div>
            </div>
            <div>
              <div className="ws-label">
                Loom
              </div>
              <div className="mt-0.5 text-xs font-bold text-cream">
                {carpetProfile.yarnCountLabel}
              </div>
            </div>
            <div>
              <div className="ws-label">
                Vibe
              </div>
              <div className="mt-0.5 text-xs font-bold text-lime">
                {carpetProfile.chaosLabel}
              </div>
            </div>
          </div>

          {carpet.label && (
            <div>
              <div className="ws-label">
                Axminster Pattern
              </div>
              <div className="mt-0.5 text-sm leading-snug font-bold text-cream">
                {carpet.label}
              </div>
            </div>
          )}

          {carpetSwatches.length > 0 && (
            <div>
              <div className="ws-label">
                Official Yarn Palette
              </div>
              <div className="ws-swatches ws-sequence">
                {carpetSwatches.map((swatch) => (
                  <div
                    key={swatch.hex}
                    className="flex items-center gap-2"
                  >
                    <span
                      className="h-3.5 w-4 shrink-0 rounded-xs border border-white/35"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="text-[11px] font-semibold text-cream/90">
                      {swatch.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-cream/72">
            Custom-woven in Axminster for up to <strong className="text-[#cebc92]">£30,000</strong>. No
            other pub on Earth has this exact floor.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={downloadingWallpaper}
            onClick={onDownloadWallpaper}
            className="ws-action"
          >
            {downloadingWallpaper ? 'Saving…' : 'Save Wallpaper'}
          </button>
          <button
            type="button"
            ref={admireButton}
            onClick={() => onInspectingChange(true)}
            className="ws-action ws-light-action"
          >
            Admire Full-Screen
          </button>
        </div>

        <a
          href={spoonsCarpetsUrl(pubRef)} onClick={() => track('outbound_click', { target: 'spoonscarpets', source: 'carpet_slide', pub_ref: pubRef }, { instant: true })}
          target="_blank"
          rel="noopener noreferrer"
          className="ws-link text-center"
        >
          Inspect on spoonscarpets.com ↗
        </a>
      </div>
    </div>
  );
}

/** Shown instead of CarpetSlide for the handful of pubs confirmed to have no carpet at all. */
export function NoCarpetSlide({ pub, meta }: { pub: WrappedPub; meta: WrappedMeta }) {
  return (
    <div className="ws-stack ws-carpet">
      <div className="ws-carpet-heading">
        <span className="ws-edition">
          Ultra rare · Only {meta.noCarpetCount ?? 8} Carpet-Free Spoons in the UK
        </span>
        <h2>
          No carpet here.
          <br />
          <span className="text-lime">Bare floors only.</span>
        </h2>
      </div>

      <div className="ws-plaque ws-collector">
        <div className="ws-specs">
          <div>
            <div className="ws-label">Club</div>
            <div className="mt-0.5 text-xs font-bold text-[#cebc92]">
              {meta.noCarpetCount ?? 8} of {meta.pubCount}
            </div>
          </div>
          <div>
            <div className="ws-label">Surface</div>
            <div className="mt-0.5 text-xs font-bold text-cream">
              {pub.floor?.material ?? 'Timber & Tile'}
            </div>
          </div>
          <div>
            <div className="ws-label">Status</div>
            <div className="mt-0.5 text-xs font-bold text-lime">Carpet Rebel</div>
          </div>
        </div>

        {pub.noCarpetNote && (
          <div>
            <div className="ws-label">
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
        href={spoonsCarpetsUrl(pub.ref)} onClick={() => track('outbound_click', { target: 'spoonscarpets', source: 'carpet_slide', pub_ref: pub.ref }, { instant: true })}
        target="_blank"
        rel="noopener noreferrer"
        className="ws-link text-center"
      >
        Inspect floor on spoonscarpets.com ↗
      </a>
    </div>
  );
}
