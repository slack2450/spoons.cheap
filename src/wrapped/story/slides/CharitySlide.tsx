import { track } from '../../../lib/analytics';
import type { SyntheticEvent } from 'react';
import { formatGBP } from '../../helpers';
import type { WrappedPub } from '../../types';

export const JUSTGIVING_URL = 'https://justgiving.com/page/spoons-cheap';

function stopStoryGesture(event: SyntheticEvent) {
  event.stopPropagation();
}

export function CharitySlide({ pub }: { pub: WrappedPub }) {
  const pint = pub.cheapestPint;
  const donation = pint ? `a ${formatGBP(pint.price)} pint` : 'a pint';

  return (
    <article className="ws-charity-note">
      <header className="ws-charity-letterhead">
        <span className="font-brand">Spoons.cheap</span>
        <span className="font-mono text-[9px]">WRAPPED 2026</span>
      </header>
      <h2>
        Buy an <span className="whitespace-nowrap">under-18</span> a pint
        <br />
        (legally)
      </h2>
      <p>Okay, not literally. Spoons.cheap is free and ad-free, so if Wrapped gave you a laugh, consider donating the price of a {pint?.name || 'pint'}{pint && ` (${formatGBP(pint.price)})`} to Young Lives vs Cancer.</p>
      <p>Every year they give 20,000+ free nights in Homes from Home near cancer hospitals and support 6,900+ young people and families in the UK.</p>
      <a
        className="ws-charity-donate"
        href={JUSTGIVING_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={event => { stopStoryGesture(event); track('outbound_click', { target: 'justgiving', source: 'charity_slide', pub_ref: pub.ref, pint_price: pub.cheapestPint?.price ?? null }, { instant: true }); }}
        onPointerDown={stopStoryGesture}
        onPointerUp={stopStoryGesture}
        onTouchStart={stopStoryGesture}
        onTouchEnd={stopStoryGesture}
      >
        Donate {donation} on JustGiving ↗
      </a>
      <div className="ws-charity-signature">Cheers · Spoons.cheap</div>
      <div className="ws-charity-trust">Independent fan site · 100% goes to Young Lives vs Cancer via JustGiving</div>
    </article>
  );
}
