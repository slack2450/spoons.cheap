import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { MENU_STATUS_STEPS, menuLoadingProgress } from '../lib/menuLoading';
import { EASE_EXPO, MotionScope, SPRINGS, feedKeyframes, prefersReducedMotion, translateY } from '../lib/motion';
import { TILL_SLOT_AT_MS, tillLineAt, type TillHandoff } from '../lib/till';
import { MenuLoadingState, MenuLoadingStatus } from './MenuLoadingState';

type Props = {
  loading: boolean;
  /** How to show the result once loading ends. See `tillHandoff`. */
  handoff: TillHandoff | null;
  pubName: string;
  /** The receipt (Best Value or a bar notice) that the till delivers. */
  children: ReactNode;
};

/**
 * loading:  the slot is open and the loading tape feeds out line by line.
 * printing: the result bursts out of the slot and the loading tape tears off.
 * dealt:    the result was placed straight down (cached or near-instant load).
 * settled:  the till has closed and the receipt lies in normal flow.
 */
type Stage = 'loading' | 'printing' | 'dealt' | 'settled';

const BURST_MS = 380;
const BURST_DELAY_MS = 30;
/** Fraction of the burst at which the receipt hits its stop. */
const BURST_STOP = 0.72;
const FLECK_COLOURS = ['#e5e8a7', '#cdbb5c', '#d9ff4f', '#fff6dd', '#b9ab69'];

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const currentY = (element: Element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42;

/**
 * The pub nameplate doubles as a till. While the menu loads a slot opens under
 * it and prints a status tape; when the menu arrives the real receipt runs out
 * of the same slot and the loading tape is torn off.
 */
export function Till({ loading, handoff, pubName, children }: Props): JSX.Element {
  const root = useRef<HTMLDivElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const stub = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const led = useRef<HTMLElement>(null);
  const flash = useRef<HTMLSpanElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const restY = useRef(0);
  const stubHeight = useRef(0);
  const startedAt = useRef(0);
  const [motion] = useState(() => new MotionScope());

  const [printed, setPrinted] = useState(0);
  const [slotOpen, setSlotOpen] = useState(false);
  const [stage, setStage] = useState<Stage>(loading ? 'loading' : 'settled');
  const [wasLoading, setWasLoading] = useState(loading);
  if (loading !== wasLoading) {
    setWasLoading(loading);
    if (loading) {
      setStage('loading');
      setPrinted(0);
      setSlotOpen(false);
    } else if (handoff === 'print') {
      setStage('printing');
      setSlotOpen(true);
    } else {
      setStage('dealt');
    }
  }

  useEffect(() => () => motion.cancel(), [motion]);

  // The loading clock: open the slot, then feed one status line per step.
  useEffect(() => {
    if (stage !== 'loading') return;
    startedAt.current = performance.now();
    const timers = [
      window.setTimeout(() => setSlotOpen(true), TILL_SLOT_AT_MS),
      ...MENU_STATUS_STEPS.map((_, index) => window.setTimeout(() => setPrinted(index + 1), tillLineAt(index))),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [stage]);

  // Slot slides out from under the plate and its light starts tracking the load.
  useLayoutEffect(() => {
    if (stage !== 'loading' || !slotOpen) return;
    motion.play(slot.current, [{ transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 220, easing: EASE_EXPO });
    const elapsed = performance.now() - startedAt.current;
    const frames: Keyframe[] = [];
    for (let ahead = 0; ahead <= 40_000; ahead += 100) {
      frames.push({ transform: `scaleX(${menuLoadingProgress(elapsed + ahead).toFixed(4)})` });
    }
    motion.play(led.current, frames, { duration: 40_000, fill: 'both' });
  }, [stage, slotOpen, motion]);

  // Each new status line is added at the top of the tape, next to the slot. Start the tape
  // that much higher and feed it down, so the line prints its way out and pushes the rest along.
  useLayoutEffect(() => {
    if (stage !== 'loading') return;
    const tapeEl = tape.current;
    const stubEl = stub.current;
    if (!tapeEl || !stubEl) return;

    const exit = slotExit(root.current);
    const height = stubEl.offsetHeight;
    const grown = height - stubHeight.current;
    stubHeight.current = height;
    // Nothing printed yet: the whole tape waits above the slot. After that its top edge stays tucked just inside.
    const target = Math.round(printed === 0 ? exit - 13 - (stubEl.offsetTop + height) : exit - 5 - stubEl.offsetTop);
    const from = restY.current - grown;
    restY.current = target;
    tapeEl.style.transform = translateY(target);
    if (printed === 0) return;

    if (prefersReducedMotion() && led.current) {
      // No running light: step it along with the printed status instead.
      led.current.style.transform = `scaleX(${menuLoadingProgress(MENU_STATUS_STEPS[printed - 1].at + 600).toFixed(4)})`;
    }
    const feed = feedKeyframes(from, target, printed === 1 ? 40 : 50);
    motion.play(tapeEl, feed.keyframes, { duration: feed.duration });
    // The hanging paper sways a touch each time the head feeds.
    motion.play(stubEl, [
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(.55deg)', offset: 0.3 },
      { transform: 'rotate(-.25deg)', offset: 0.66 },
      { transform: 'rotate(0deg)' },
    ], { duration: feed.duration + 300, easing: 'ease-out' });
  }, [stage, printed, motion]);

  // Handoff: deliver the receipt.
  useLayoutEffect(() => {
    if (stage !== 'printing' && stage !== 'dealt') return;
    const tapeEl = tape.current;
    if (!tapeEl) return;
    const medal = tapeEl.querySelector<HTMLElement>('.pub-medal');

    if (stage === 'dealt') {
      restY.current = 0;
      tapeEl.style.transform = '';
      motion.spring(tapeEl, (p) => ({ transform: `translateY(${(20 * (1 - p)).toFixed(2)}px)`, opacity: clamp01(p * 3) }), SPRINGS.snap);
      stampMedal(motion, medal, tapeEl, fx.current, 210);
      return;
    }

    // The receipt has just been mounted above the loading tape, so start it that much higher.
    const stubEl = stub.current;
    const height = tapeEl.offsetHeight;
    const from = stubEl ? currentY(tapeEl) - height : slotExit(root.current) - 13 - height;
    tapeEl.getAnimations().forEach((animation) => animation.cancel());
    restY.current = 0;
    tapeEl.style.transform = '';
    const y = (progress: number) => translateY(from * (1 - progress));

    // Burst print at printer speed (#03, #02, then #01), a hair of overshoot, then rest clear of the plate.
    motion.play(tapeEl, [
      { transform: y(0), easing: 'cubic-bezier(.35,.1,.7,.95)' },
      { offset: BURST_STOP, transform: y(1.016), easing: 'ease-in-out' },
      { offset: 0.88, transform: y(0.996), easing: 'ease-out' },
      { transform: y(1) },
    ], { duration: BURST_MS, delay: BURST_DELAY_MS });

    // The loading tape tears along the perforation, hinges on its right corner and drops away
    // underneath the search bar and menu that are about to land.
    if (stubEl) {
      stubEl.getAnimations().forEach((animation) => animation.cancel());
      stubEl.style.transformOrigin = '100% 0';
      stubEl.style.opacity = '0';
      motion.play(stubEl, [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.5,0,1,.6)' },
        { transform: 'translate(-4px,30px) rotate(-5deg)', opacity: 1, offset: 0.4, easing: 'cubic-bezier(.4,0,1,.7)' },
        { transform: 'translate(-24px,230px) rotate(-16deg)', opacity: 0 },
      ], { duration: 460, delay: BURST_DELAY_MS + 50 });
    }

    // Status light: jump to full and flash lime, then the slot slides back up into the plate.
    const ledEl = led.current;
    if (ledEl) {
      const lit = getComputedStyle(ledEl).transform;
      ledEl.getAnimations().forEach((animation) => animation.cancel());
      ledEl.style.transform = 'scaleX(1)';
      motion.play(ledEl, [{ transform: lit === 'none' ? 'scaleX(.4)' : lit }, { transform: 'scaleX(1)' }], { duration: 150, easing: 'ease-out' });
    }
    motion.play(flash.current, [{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], { duration: 520, delay: 60 });
    if (slot.current) {
      slot.current.style.visibility = 'hidden';
      motion.play(slot.current, [
        { transform: 'none', visibility: 'visible' },
        { transform: 'translateY(-10px)', visibility: 'visible' },
      ], { duration: 220, delay: BURST_DELAY_MS + BURST_MS, easing: 'cubic-bezier(.5,0,.8,.4)' });
    }

    stampMedal(motion, medal, tapeEl, fx.current, BURST_DELAY_MS + BURST_MS * BURST_STOP + 40);
    motion.after(prefersReducedMotion() ? 0 : 1050, () => setStage('settled'));
  }, [stage, motion]);

  const busy = stage === 'loading' || stage === 'printing';
  const showStub = stage === 'loading' || (stage === 'printing' && printed > 0);

  return (
    <div className="till" ref={root}>
      {stage === 'loading' && <MenuLoadingStatus pubName={pubName} printed={printed} />}
      {busy && (
        <div className="till-slot" ref={slot} data-open={slotOpen} aria-hidden="true">
          <span className="till-led"><i ref={led} /></span>
          <span className="till-led-flash" ref={flash} />
        </div>
      )}
      <div className="till-bay" data-stage={stage}>
        <div className="till-tape" ref={tape}>
          {children}
          {showStub && <MenuLoadingState ref={stub} printed={printed} />}
        </div>
        <div className="till-fx" ref={fx} aria-hidden="true" />
      </div>
    </div>
  );
}

/** Where paper leaves the slot, relative to the top of the bay (the receipt's resting place). */
function slotExit(root: HTMLElement | null): number {
  const gap = root ? Number.parseFloat(getComputedStyle(root).getPropertyValue('--till-gap')) : Number.NaN;
  return 8 - (Number.isFinite(gap) ? gap : 18);
}

/** Stamps the gold #01 medal onto the receipt, landing `impactMs` from now. */
function stampMedal(
  motion: MotionScope,
  medal: HTMLElement | null,
  tapeEl: HTMLElement,
  fx: HTMLElement | null,
  impactMs: number,
): void {
  if (!medal || prefersReducedMotion()) return;
  const duration = 380;
  const impactAt = 0.44;
  motion.play(medal, [
    { opacity: 0, transform: 'scale(2.7) rotate(-26deg)', easing: 'cubic-bezier(.6,0,1,.7)' },
    { opacity: 1, transform: 'scale(2.1) rotate(-18deg)', offset: 0.16, easing: 'cubic-bezier(.6,0,1,.7)' },
    { opacity: 1, transform: 'scale(.84) rotate(0deg)', offset: impactAt, easing: 'ease-out' },
    { opacity: 1, transform: 'scale(1.12) rotate(0deg)', offset: 0.64, easing: 'ease-in-out' },
    { opacity: 1, transform: 'scale(.97) rotate(0deg)', offset: 0.82, easing: 'ease-in-out' },
    { opacity: 1, transform: 'none' },
  ], { duration, delay: Math.max(0, impactMs - duration * impactAt) });
  motion.play(medal.querySelector('.pub-medal-sheen'), [
    { transform: 'translateX(-70%)' },
    { transform: 'translateX(70%)' },
  ], { duration: 620, delay: impactMs + 180, easing: 'ease-in-out' });

  motion.after(impactMs, () => {
    const receipt = medal.closest('.pub-receipt');
    if (!fx || !fx.parentElement || !receipt || !medal.isConnected) return;

    // A gold ring and a few flecks fly off the stamp, drawn on a layer above the receipt.
    const medalBox = medal.getBoundingClientRect();
    const bayBox = fx.parentElement.getBoundingClientRect();
    fx.style.transform = `translate(${(medalBox.left + medalBox.width / 2 - bayBox.left).toFixed(1)}px,${(medalBox.top + medalBox.height / 2 - bayBox.top).toFixed(1)}px)`;
    fx.replaceChildren();
    const ring = document.createElement('i');
    ring.className = 'till-ring';
    fx.append(ring);
    motion.play(ring, [{ transform: 'scale(.7)', opacity: 0.95 }, { transform: 'scale(2.3)', opacity: 0 }], { duration: 460, easing: EASE_EXPO, fill: 'both' });
    for (let i = 0; i < 10; i += 1) {
      const fleck = document.createElement('i');
      fleck.className = 'till-fleck';
      fleck.style.background = FLECK_COLOURS[i % FLECK_COLOURS.length];
      const angle = (i / 10) * Math.PI * 2 + 0.4;
      const reach = 24 + ((i * 37) % 17);
      const x = Math.cos(angle) * reach;
      const y = Math.sin(angle) * reach;
      fx.append(fleck);
      motion.play(fleck, [
        { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' },
        { transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${90 + i * 40}deg) scale(1)`, opacity: 1, offset: 0.55, easing: 'ease-in' },
        { transform: `translate(${(x * 1.12).toFixed(1)}px,${(y * 1.12 + 12).toFixed(1)}px) rotate(${160 + i * 40}deg) scale(.4)`, opacity: 0 },
      ], { duration: 520, fill: 'both' });
    }
    motion.after(600, () => fx.replaceChildren());

    // The paper takes the hit and the winning price kicks.
    motion.play(receipt, [
      { transform: 'none' },
      { transform: 'translateY(2px)', offset: 0.25, easing: 'ease-out' },
      { transform: 'none' },
    ], { duration: 200 });
    motion.spring(tapeEl.querySelector('.pub-drink[data-winner=true] .pub-price strong'), (p) => ({ transform: `scale(${(1.16 - 0.16 * p).toFixed(4)})` }), SPRINGS.pop);
  });
}
