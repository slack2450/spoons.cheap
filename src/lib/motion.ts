/** Web Animations helpers for the pub screen choreography. */

export const EASE_EXPO = 'cubic-bezier(.16,1,.3,1)';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export type Spring = { samples: number[]; duration: number };

/**
 * A damped spring from 0 to 1, sampled at 60Hz so it can be handed to the
 * compositor as plain keyframes. Mass is 1.
 */
export function spring(stiffness: number, damping: number): Spring {
  const dt = 1 / 240;
  const samples = [0];
  let position = 0;
  let velocity = 0;
  let sinceSample = 0;
  for (let time = 0; time < 1.6; time += dt) {
    velocity += (-stiffness * (position - 1) - damping * velocity) * dt;
    position += velocity * dt;
    sinceSample += dt;
    if (sinceSample >= 1 / 60 - 1e-9) {
      samples.push(position);
      sinceSample = 0;
    }
    if (Math.abs(position - 1) < 0.001 && Math.abs(velocity) < 0.02) break;
  }
  samples.push(1);
  return { samples, duration: Math.round(((samples.length - 1) * 1000) / 60) };
}

export const SPRINGS = {
  land: spring(300, 22),
  snap: spring(460, 32),
  soft: spring(360, 27),
  pop: spring(520, 20),
};

export const translateY = (y: number) => `translate3d(0,${y.toFixed(2)}px,0)`;

/**
 * A thermal printer line feed between two vertical offsets: short ticks of
 * about 9.5px with a brief hold between them.
 */
export function feedKeyframes(from: number, to: number, tickMs: number): { keyframes: Keyframe[]; duration: number } {
  const distance = to - from;
  const ticks = Math.max(1, Math.round(Math.abs(distance) / 9.5));
  const keyframes: Keyframe[] = [];
  for (let tick = 0; tick < ticks; tick += 1) {
    keyframes.push({ offset: tick / ticks, transform: translateY(from + (distance * tick) / ticks), easing: 'cubic-bezier(.3,.7,.3,1)' });
    keyframes.push({ offset: (tick + 0.62) / ticks, transform: translateY(from + (distance * (tick + 1)) / ticks), easing: 'linear' });
  }
  keyframes.push({ offset: 1, transform: translateY(to) });
  return { keyframes, duration: ticks * tickMs };
}

/**
 * Plays an animation whose resting state already lives in CSS or inline style
 * (fill is "backwards"), so skipping it is always safe. Under reduced motion it
 * is skipped and the new state simply swaps in.
 */
export function play(
  element: Element | null | undefined,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {},
): Animation | null {
  if (!element || typeof element.animate !== 'function' || prefersReducedMotion()) return null;
  return element.animate(keyframes, { duration: 300, easing: 'linear', fill: 'backwards', ...options });
}

/** Animations and timers owned by one component, cancelled together on unmount. */
export class MotionScope {
  private animations = new Set<Animation>();
  private timers = new Set<number>();

  play(element: Element | null | undefined, keyframes: Keyframe[], options?: KeyframeAnimationOptions): Animation | null {
    const animation = play(element, keyframes, options);
    if (animation) {
      const forget = () => { this.animations.delete(animation); };
      this.animations.add(animation);
      animation.finished.then(forget, forget);
    }
    return animation;
  }

  spring(
    element: Element | null | undefined,
    frame: (progress: number) => Keyframe,
    curve: Spring,
    options?: KeyframeAnimationOptions,
  ): Animation | null {
    return this.play(element, curve.samples.map(frame), { duration: curve.duration, ...options });
  }

  after(delayMs: number, callback: () => void): void {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      callback();
    }, delayMs);
    this.timers.add(timer);
  }

  cancel(): void {
    for (const animation of this.animations) animation.cancel();
    this.animations.clear();
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
  }
}
