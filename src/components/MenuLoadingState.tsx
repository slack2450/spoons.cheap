import { forwardRef } from 'react';
import { MENU_SLOW_AFTER_MS, MENU_STATUS_STEPS } from '../lib/menuLoading';

const pad = (value: number) => String(value).padStart(2, '0');

/** Newest line sits nearest the till slot, so the log is laid out last step first. */
const NEWEST_FIRST = MENU_STATUS_STEPS.map((_, index) => MENU_STATUS_STEPS.length - 1 - index);

/** Screen reader announcement for the menu load. `printed` is how many status lines have been fed out. */
export function MenuLoadingStatus({ pubName, printed }: { pubName: string; printed: number }): JSX.Element {
  const slow = MENU_STATUS_STEPS[Math.max(0, printed - 1)].at >= MENU_SLOW_AFTER_MS;
  return (
    <p className="sr-only" role="status">
      {slow
        ? `Still loading. Wetherspoon’s live menu for ${pubName} is taking a moment.`
        : `Loading the live menu for ${pubName}.`}
    </p>
  );
}

/**
 * The loading tape that the till feeds out from under the pub nameplate: one
 * status line per step, newest at the top. The Till slides the tape down by
 * the height of each new line as it is added.
 */
export const MenuLoadingState = forwardRef<HTMLDivElement, { printed: number }>(function MenuLoadingState({ printed }, ref) {
  const current = printed - 1;

  return (
    <div className="till-stub" ref={ref} aria-hidden="true">
      <div className="till-stub-paper">
        <ol className="till-log">
          {NEWEST_FIRST.filter((index) => index < printed).map((index) => (
            <li key={index} data-step={index} data-state={index < current ? 'done' : 'now'}>
              <span className="till-mark">
                <i />
                <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.2l3 3 6-7" /></svg>
              </span>
              <span className="till-text">
                {MENU_STATUS_STEPS[index].text.replace(/…$/, '')}
                <span className="till-dots"><i>.</i><i>.</i><i>.</i></span>
              </span>
            </li>
          ))}
        </ol>
        <div className="pub-sheet-heading till-stub-head">
          <span className="pub-print-title">
            <svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M3 1.5h10v15l-2.5-1.6L8 16.5l-2.5-1.6L3 16.5zM5.5 5.5h5M5.5 8.5h5" /></svg>
            Printing menu
          </span>
          <span>Step {pad(Math.max(1, printed))} / {pad(MENU_STATUS_STEPS.length)}</span>
        </div>
        <span className="till-sheen" />
      </div>
      <i className="till-stub-teeth" />
    </div>
  );
});
