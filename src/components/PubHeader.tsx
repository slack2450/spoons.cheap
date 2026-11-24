import { Fragment, useLayoutEffect, useRef } from 'react';
import type { Venue } from '../api/types';
import { EASE_EXPO, MotionScope, SPRINGS, prefersReducedMotion } from '../lib/motion';
import { spoonsCarpetsUrl } from '../wrapped/carpetHelpers';
import { FestiveS } from './ChristmasAmbience';

type Props = { pub: Venue; floorUrl: string; onClose: () => void; onOpenWrapped: () => void };

const PLATE_SHADOW = 'inset 0 0 0 3px #192c23, inset 0 0 0 4px #8c8065';

export function PubHeader({ pub, floorUrl, onClose, onOpenWrapped }: Props) {
  const peek = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const location = [...new Set([pub.address.town, pub.address.county].filter(Boolean))].join(' · ');
  const words = pub.name.split(/\s+/).filter(Boolean);

  // Arrival: the brass plate is lowered onto the carpet, slightly askew, and settles.
  useLayoutEffect(() => {
    const plateEl = plate.current;
    if (!plateEl || prefersReducedMotion()) return;
    const motion = new MotionScope();
    const rise = [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }];

    Array.from(bar.current?.children ?? []).forEach((pill, index) => {
      motion.play(pill, [{ opacity: 0, transform: 'translateY(-9px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: index * 60, easing: EASE_EXPO });
    });
    motion.spring(plateEl, (p) => ({
      transform: `translateY(${(-30 * (1 - p)).toFixed(2)}px) rotate(${(-1.7 * (1 - p)).toFixed(3)}deg) scale(${(1 + 0.075 * (1 - p)).toFixed(4)})`,
      opacity: Math.min(1, p * 2.6),
    }), SPRINGS.land, { delay: 60 });
    // Its shadow starts wide and soft, then tightens as the plate touches down.
    motion.play(plateEl, [
      { boxShadow: `${PLATE_SHADOW}, 2px 34px 30px #0509074d` },
      { boxShadow: `${PLATE_SHADOW}, 1px 4px 8px #20171170` },
    ], { duration: 380, delay: 60, easing: 'ease-in' });
    motion.play(plateEl.querySelector('.pub-nameplate-glint i'), [
      { transform: 'translateX(-130%) skewX(-18deg)' },
      { transform: 'translateX(330%) skewX(-18deg)' },
    ], { duration: 720, delay: 300, easing: 'cubic-bezier(.4,0,.2,1)' });
    motion.play(plateEl.querySelector('.pub-kicker'), [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 220, easing: EASE_EXPO });
    plateEl.querySelectorAll('.pub-word > span').forEach((word, index) => {
      motion.play(word, [{ transform: 'translateY(108%) rotate(5deg)' }, { transform: 'none' }], { duration: 560, delay: 240 + Math.min(index, 5) * 60, easing: EASE_EXPO });
    });
    motion.play(plateEl.querySelector('.pub-hero-actions'), rise, { duration: 340, delay: 400, easing: EASE_EXPO });

    plateEl.dataset.arriving = 'true';
    motion.after(1200, () => { delete plateEl.dataset.arriving; });
    return () => {
      motion.cancel();
      delete plateEl.dataset.arriving;
    };
  }, []);

  return (
    <header className="pub-hero">
      <div ref={bar} className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="pub-brand-btn"
          onClick={onClose}
          aria-label="Back to Spoons.cheap home"
        >
          <span className="pub-brand-word">
            <FestiveS className="-top-[0.42em] -left-[0.09em] w-[1.05em]" />
            poons.cheap
          </span>
        </button>
        <button type="button" className="pub-pill" onClick={onClose}>
          <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 8H3m4-4L3 8l4 4" />
          </svg>
          <span>Change pub</span>
        </button>
      </div>
      <div className="pub-nameplate" ref={plate}>
        <span className="pub-nameplate-glint" aria-hidden="true"><i /></span>
        {location && <p className="pub-kicker">{location}</p>}
        <h1>
          {words.map((word, index) => (
            <Fragment key={index}>
              <span className="pub-word"><span>{word}</span></span>
              {index < words.length - 1 && ' '}
            </Fragment>
          ))}
        </h1>
        <div className="pub-hero-actions">
          <button onClick={() => peek.current?.showModal()}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6V1h5m4 0h5v5m0 4v5h-5m-4 0H1v-5" /></svg>
            View floor
          </button>
          <button onClick={onOpenWrapped}>This pub’s Wrapped 2026 ↗</button>
        </div>
      </div>
      <dialog ref={peek} aria-label={`Floor pattern at ${pub.name}`} className="pub-peek pub-floor" style={{ backgroundImage: `url("${floorUrl}")` }}>
        <div className="flex justify-between gap-3">
          <a className="pub-pill" href={spoonsCarpetsUrl(String(pub.venueRef))} target="_blank" rel="noreferrer">spoonscarpets.com ↗</a>
          <button className="pub-pill" onClick={() => peek.current?.close()}>Close</button>
        </div>
      </dialog>
    </header>
  );
}
