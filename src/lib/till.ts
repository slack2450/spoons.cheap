import { MENU_STATUS_STEPS } from './menuLoading';

/** The brass nameplate lands first; the till slot slides out from under it after this. */
export const TILL_SLOT_AT_MS = 300;

/** Earliest moment the loading tape starts to feed out of the slot. */
export const TILL_TAPE_AT_MS = 430;

/**
 * How a finished load is shown. "deal" places the content straight onto the
 * carpet (cached and near-instant pubs). "print" runs it out of the till slot
 * and tears off whatever loading tape has been fed.
 */
export type TillHandoff = 'deal' | 'print';

export function tillHandoff(elapsedMs: number): TillHandoff {
  return Number.isFinite(elapsedMs) && elapsedMs >= TILL_SLOT_AT_MS ? 'print' : 'deal';
}

/** When status line `index` is fed out. The first waits for the slot; the rest follow the status copy. */
export function tillLineAt(index: number): number {
  return Math.max(MENU_STATUS_STEPS[index].at, TILL_TAPE_AT_MS);
}
