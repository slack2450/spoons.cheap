import { CountUp } from '../CountUp';
import { BuzzBallzTrioIllustration, EspressoMartiniIllustration } from './ShiftsIllustrations';

/**
 * National context: what joined and left menus in 2026.
 * Editorial copy: hand-written from the dataset's newDrinks / goneDrinks / spiritCuts, so re-check
 * it whenever public/wrapped-2026.json is regenerated.
 */
export function ShiftsSlide() {
  return (
    <div className="ws-stack ws-shifts">
      <header>
        <p className="ws-label">
          2026 Menu Shake-Up
        </p>
        <h2>
          What took over, and what got axed.
        </h2>
      </header>

      <div className="ws-ticket ws-shift-item">
        <div className="min-w-0 flex-1">
          <div className="ws-label">
            In · Hit 760+ pubs
          </div>
          <div className="ws-shift-name">BuzzBallz</div>
          <div className="mt-0.5 text-xs font-bold opacity-70">0 → <CountUp value={763} delay={140} /> pubs</div>
        </div>
        <BuzzBallzTrioIllustration className="h-auto w-32 shrink-0 sm:w-36" />
      </div>

      <div className="ws-plaque ws-shift-item">
        <div className="min-w-0 flex-1">
          <div className="ws-label">
            Axed from menus
          </div>
          <div className="ws-shift-name text-cream/90 line-through decoration-1">
            Espresso Martini
          </div>
          <div className="mt-0.5 text-xs font-bold text-cream/70">735 → 4 pubs</div>
        </div>
        <EspressoMartiniIllustration className="h-auto w-24 shrink-0 sm:w-28" />
      </div>

      <div className="ws-paper">
        <div className="ws-paper-label">
          2026 Plot Twist
        </div>
        <p className="mt-1 text-sm leading-snug font-bold">
          Double Jameson actually got £2 cheaper, from{' '}
          <span className="ws-strike opacity-55">£5.67</span> down to{' '}
          <span className="underline underline-offset-2">£3.60</span>.
        </p>
      </div>
    </div>
  );
}
