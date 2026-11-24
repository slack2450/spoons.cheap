import { ChristmasSnow } from '../../components/ChristmasAmbience';
import { CarpetPattern } from '../CarpetPattern';
import type { WrappedPub } from '../types';
import type { ShareBackground, SlideKind } from './types';

/**
 * Decorative layer behind the slide content: the pub's carpet, snow, or a per-slide motif.
 * Rendered outside the slide transition so backdrops swap instantly while content slides.
 */
export function StoryBackdrop({
  kind,
  pub,
  shareBackground,
  inspectingCarpet,
}: {
  kind: SlideKind;
  pub: WrappedPub;
  shareBackground: ShareBackground;
  /** Carpet slide only: lifts the dark scrim so the carpet can be admired full-screen. */
  inspectingCarpet: boolean;
}) {
  return (
    <>
      {(kind === 'cover' || kind === 'bang') && (
        <>
          <CarpetPattern
            pubRef={pub.ref}
            carpet={pub.carpet}
            tileWidth={170}
            className={`pointer-events-none absolute inset-0 ${pub.carpet ? 'opacity-28' : 'opacity-50'}`}
          />
          {pub.carpet && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a1c14]/70 via-[#0a1c14]/55 to-[#06110c]/85"
            />
          )}
        </>
      )}

      {kind === 'carpet' && pub.noCarpet && !pub.carpet && (
        pub.floor ? (
          <>
            <CarpetPattern
              pubRef={pub.ref}
              carpet={pub.floor}
              kind="floor"
              tileWidth={210}
              animate
              className="pointer-events-none absolute inset-0 opacity-95"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,10,6,0.74) 0%, rgba(16,10,6,0.38) 38%, rgba(16,10,6,0.48) 68%, rgba(16,10,6,0.84) 100%)',
              }}
            />
          </>
        ) : (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="bare-timber-planks" width="96" height="96" patternUnits="userSpaceOnUse">
                <rect width="96" height="96" fill="#2a1b11" />
                <path
                  d="M0 0 H96 M0 24 H96 M0 48 H96 M0 72 H96 M32 0 V24 M72 24 V48 M18 48 V72 M56 72 V96"
                  fill="none"
                  stroke="#0f0905"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                />
                <path
                  d="M4 12 H28 M40 12 H90 M8 36 H66 M78 36 H94 M24 60 H88 M6 84 H50"
                  fill="none"
                  stroke="#d9a166"
                  strokeOpacity="0.16"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#bare-timber-planks)" />
          </svg>
        )
      )}

      {kind === 'carpet' && pub.carpet && (
        <>
          <CarpetPattern
            pubRef={pub.ref}
            carpet={pub.carpet}
            tileWidth={210}
            animate
            className="pointer-events-none absolute inset-0 opacity-100"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
              inspectingCarpet ? 'opacity-15' : 'opacity-100'
            }`}
            style={{
              background:
                'linear-gradient(180deg, rgba(6,15,11,0.72) 0%, rgba(6,15,11,0.34) 36%, rgba(6,15,11,0.44) 68%, rgba(6,15,11,0.82) 100%)',
            }}
          />
        </>
      )}

      {kind === 'share' && (
        <>
          <CarpetPattern
            pubRef={shareBackground === 'carpet' ? pub.ref : undefined}
            carpet={shareBackground === 'carpet' ? pub.carpet : undefined}
            tileWidth={160}
            className={`pointer-events-none absolute inset-0 ${
              pub.carpet && shareBackground === 'carpet' ? 'opacity-85' : 'opacity-50'
            }`}
          />
          {pub.carpet && shareBackground === 'carpet' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07110d]/72 via-[#07110d]/48 to-[#07110d]/82"
            />
          )}
          <ChristmasSnow className="opacity-75" />
        </>
      )}

      {kind === 'cover' && (
        <>
          <ChristmasSnow />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -bottom-10 text-[240px] leading-none font-bold tracking-tighter text-lime/[0.07]"
          >
            26
          </div>
        </>
      )}

      {kind === 'verdict' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 430 820"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.11]"
        >
          <path d="M-40 580 L470 360 L470 460 L-40 680 Z" fill="#0b1b14" />
          <path d="M-40 710 L470 490 L470 550 L-40 770 Z" fill="#0b1b14" />
          <circle cx="380" cy="140" r="130" fill="none" stroke="#0b1b14" strokeWidth="26" />
        </svg>
      )}

      {kind === 'vibe' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: 'radial-gradient(#10251d 1.2px, transparent 1.2px)',
            backgroundSize: '18px 18px',
          }}
        />
      )}

      {kind === 'cheap' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #ffffff 0px, #ffffff 14px, transparent 14px, transparent 36px)',
          }}
        />
      )}

      {kind === 'receipt' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 430 820"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.1]"
        >
          <circle cx="60" cy="170" r="140" fill="#14110b" />
          <circle cx="390" cy="690" r="170" fill="#14110b" />
        </svg>
      )}

      {kind === 'nationwide' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 430 820"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
        >
          <path d="M-30 220 L460 90 L460 190 L-30 320 Z" fill="#ffffff" />
          <path d="M-30 570 L460 440 L460 520 L-30 650 Z" fill="#000000" />
        </svg>
      )}

      {kind === 'shifts' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1.3px, transparent 1.3px)',
            backgroundSize: '20px 20px',
          }}
        />
      )}
    </>
  );
}
