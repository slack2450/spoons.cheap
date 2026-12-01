import { pubTownLabel } from '../helpers';
import type { WrappedPub } from '../types';
import type { SlideKind } from './types';

/** Segmented progress bar, pub title, Split the G button and "Change pub". */
export function StoryHeader({
  pub,
  slides,
  activeIndex,
  onGoTo,
  onOpenSplitTheG,
  onChangePub,
}: {
  pub: WrappedPub;
  slides: SlideKind[];
  activeIndex: number;
  onGoTo: (index: number) => void;
  onOpenSplitTheG: () => void;
  onChangePub: () => void;
}) {
  return (
    <div className="ws-header">
      <div className="flex gap-1">
        {slides.map((kind, idx) => (
          <button
            key={kind}
            type="button"
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => onGoTo(idx)}
            aria-current={idx === activeIndex ? 'step' : undefined}
            className="ws-progress"
          >
            <span data-filled={idx <= activeIndex} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="mt-1 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold">{pub.name}</div>
          <div className="text-[11px] font-medium opacity-80">
            {pubTownLabel(pub)}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSplitTheG}
            aria-label="Split the G Easter egg"
            title="Split the G (or shake your phone!)"
            className="ws-pill ws-glass"
          >
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="m4.5 3 1.9 14h7.2l1.9-14zM5.2 7.4c3-1.7 6.5 1.3 9.6-.4" /></svg>
          </button>
          <button
            type="button"
            onClick={onChangePub}
            className="ws-pill"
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
  onGoTo,
}: {
  activeIndex: number;
  totalSlides: number;
  onGoTo: (index: number) => void;
}) {
  return (
    <div className="ws-footer">
      <button
        type="button"
        disabled={activeIndex === 0}
        onClick={() => onGoTo(activeIndex - 1)}
        className="disabled:invisible opacity-80"
      >
        ← Back
      </button>

      {activeIndex < totalSlides - 1 ? (
        <button
          type="button"
          onClick={() => onGoTo(activeIndex + 1)}
          className="font-bold"
        >
          Tap to continue →
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onGoTo(0)}
          className="font-bold"
        >
          Replay ↺
        </button>
      )}
    </div>
  );
}
