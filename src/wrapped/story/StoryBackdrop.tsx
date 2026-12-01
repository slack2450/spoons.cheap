import { BeerBackdrop } from './BeerBackdrop';
import { CarpetPattern } from '../CarpetPattern';
import type { WrappedPub } from '../types';
import type { ShareBackground, SlideKind } from './types';

export function StoryBackdrop({ kind, pub, shareBackground, inspectingCarpet }: {
  kind: SlideKind;
  pub: WrappedPub;
  shareBackground: ShareBackground;
  inspectingCarpet: boolean;
}) {
  if (kind === 'receipt') return <BeerBackdrop />;
  if (kind === 'carpet' && !pub.carpet && !pub.floor) {
    return <div aria-hidden="true" className="ws-timber" />;
  }
  if (!['cover', 'carpet', 'bang', 'share'].includes(kind)) return null;
  const floor = kind === 'carpet' && !pub.carpet;
  const classic = kind === 'share' && shareBackground === 'classic';
  return (
    <>
      <CarpetPattern
        pubRef={pub.ref}
        carpet={classic ? undefined : floor ? pub.floor : pub.carpet}
        kind={floor ? 'floor' : 'carpet'}
        tileWidth={kind === 'carpet' ? 275 : kind === 'cover' ? 228 : 205}
        className="ws-floor absolute inset-0"
      />
      <div aria-hidden="true" className="ws-scrim" data-inspecting={inspectingCarpet} />
      {kind === 'share' && (
        <div className="ws-confetti" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{
              left: `${(7 + i * 37) % 100}%`, top: `${(12 + i * 17) % 84}%`,
              animationDelay: `${0.15 + (i % 4) * 0.06}s`,
            }} />
          ))}
        </div>
      )}
    </>
  );
}
