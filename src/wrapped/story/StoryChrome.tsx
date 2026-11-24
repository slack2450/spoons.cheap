import { pubTownLabel } from '../helpers';
import type { WrappedPub } from '../types';
import type { SlideKind } from './types';

/** Story chrome sits on both light and dark slides, so its colours flip with the theme. */
function chromeClasses(isLight: boolean) {
  return {
    barBg: isLight ? 'bg-black/15' : 'bg-white/20',
    barFill: isLight ? 'bg-[#0b1b14]' : 'bg-white',
    chromeText: isLight ? 'text-[#0b1b14]' : 'text-white',
    chromeMuted: isLight ? 'text-[#0b1b14]/65' : 'text-white/65',
  };
}

/** Segmented progress bar, pub title, Split the G button and "Change pub". */
export function StoryHeader({
  pub,
  slides,
  activeIndex,
  isLight,
  onGoTo,
  onOpenSplitTheG,
  onChangePub,
}: {
  pub: WrappedPub;
  slides: SlideKind[];
  activeIndex: number;
  isLight: boolean;
  onGoTo: (index: number) => void;
  onOpenSplitTheG: () => void;
  onChangePub: () => void;
}) {
  const { barBg, barFill, chromeText, chromeMuted } = chromeClasses(isLight);

  return (
    <div className="relative z-20 px-4 pt-[calc(env(safe-area-inset-top)+18px)] sm:px-5 sm:pt-5">
      <div className="flex gap-1">
        {slides.map((kind, idx) => (
          <button
            key={kind}
            type="button"
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => onGoTo(idx)}
            className="flex-1 cursor-pointer py-1 focus-visible:outline-none"
          >
            <div className={`h-[3px] overflow-hidden rounded-full ${barBg}`}>
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  idx <= activeIndex ? `w-full ${barFill}` : 'w-0'
                }`}
              />
            </div>
          </button>
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className={`truncate text-xs font-bold ${chromeText}`}>{pub.name}</div>
          <div className={`truncate text-[11px] font-medium ${chromeMuted}`}>
            {pubTownLabel(pub)}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSplitTheG}
            aria-label="Split the G Easter egg"
            title="Split the G (or shake your phone!)"
            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs transition ${
              isLight
                ? 'bg-black/10 hover:bg-black/18'
                : 'bg-white/14 hover:bg-white/24'
            }`}
          >
            🍺
          </button>
          <button
            type="button"
            onClick={onChangePub}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
              isLight
                ? 'bg-black/10 text-[#0b1b14] hover:bg-black/18'
                : 'bg-white/14 text-white hover:bg-white/24'
            }`}
          >
            Change pub
          </button>
        </div>
      </div>
    </div>
  );
}

/** Back / continue / replay controls. */
export function StoryFooter({
  activeIndex,
  totalSlides,
  isLight,
  onGoTo,
}: {
  activeIndex: number;
  totalSlides: number;
  isLight: boolean;
  onGoTo: (index: number) => void;
}) {
  const { chromeText, chromeMuted } = chromeClasses(isLight);

  return (
    <div className="relative z-20 flex items-center justify-between px-6 pb-[max(18px,env(safe-area-inset-bottom))] text-xs font-semibold sm:pb-5">
      <button
        type="button"
        disabled={activeIndex === 0}
        onClick={() => onGoTo(activeIndex - 1)}
        className={`cursor-pointer transition disabled:opacity-0 ${chromeMuted} hover:opacity-100`}
      >
        ← Back
      </button>

      {activeIndex < totalSlides - 1 ? (
        <button
          type="button"
          onClick={() => onGoTo(activeIndex + 1)}
          className={`cursor-pointer font-bold transition ${chromeText}`}
        >
          Tap to continue →
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onGoTo(0)}
          className={`cursor-pointer font-bold transition ${chromeMuted} hover:text-lime`}
        >
          Replay ↺
        </button>
      )}
    </div>
  );
}
