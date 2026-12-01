/** Timing for the pub menu loading state. Pure functions so they can be unit tested. */

/** The bar never claims to be finished: it eases toward this ceiling and stays moving. */
export const MENU_PROGRESS_CEILING = 0.92;

const FAST_SHARE = 0.4;
const FAST_TAU_MS = 450;
const SLOW_SHARE = MENU_PROGRESS_CEILING - FAST_SHARE;
const SLOW_TAU_MS = 4000;

/**
 * Smooth, strictly increasing progress for a wait of unknown length.
 * Two exponentials: a brisk one reaches about 50% by 1.2s, a slow one
 * carries it to about 87% by 9s and on toward the 92% ceiling.
 */
export function menuLoadingProgress(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
  return FAST_SHARE * (1 - Math.exp(-elapsedMs / FAST_TAU_MS))
    + SLOW_SHARE * (1 - Math.exp(-elapsedMs / SLOW_TAU_MS));
}

export const MENU_STATUS_STEPS = [
  { at: 0, text: 'Checking the taps…' },
  { at: 1400, text: 'Reading the live menu…' },
  { at: 3000, text: 'Crunching pence per unit…' },
  { at: 4600, text: 'Ranking the best value first…' },
  { at: 6200, text: 'Wetherspoon’s live menu is taking a moment…' },
  { at: 11000, text: 'Still pouring. Nearly there…' },
] as const;

/** Elapsed time after which the wait counts as slow and is announced to screen readers. */
export const MENU_SLOW_AFTER_MS = 6200;

/** Index of the status line to show. Advances once and never loops back. */
export function menuStatusIndex(elapsedMs: number): number {
  let index = 0;
  for (let i = 1; i < MENU_STATUS_STEPS.length; i += 1) {
    if (elapsedMs >= MENU_STATUS_STEPS[i].at) index = i;
  }
  return index;
}
