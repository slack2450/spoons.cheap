import { useSyncExternalStore } from 'react';

/** Keep JS motion in step with the CSS media query, including live changes. */
const preference = typeof window === 'undefined' ? null : window.matchMedia?.('(prefers-reduced-motion: reduce)');
function subscribe(onChange: () => void) {
  preference?.addEventListener('change', onChange);
  return () => preference?.removeEventListener('change', onChange);
}
export function useStoryReducedMotion() {
  return useSyncExternalStore(subscribe, () => preference?.matches ?? true, () => true);
}

export const STORY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const TICKET_SPRING = { type: 'spring', stiffness: 480, damping: 29, mass: 0.8 } as const;
