import { WrappedTicketArt } from '../../../components/WrappedTicketArt';
import type { WrappedPub } from '../../types';

export function CoverSlide({ pub }: { pub: WrappedPub }) {
  return (
    <section className="ws-cover">
      <div className="ws-cover-ticket" role="img" aria-label="Spoons.cheap Wrapped 2026">
        <WrappedTicketArt showArrow={false} />
      </div>
      <div className="ws-plaque ws-nameplate">
        <p className="ws-label">Your year at</p>
        <h1>{pub.name}</h1>
        <svg className="ws-ornament" viewBox="0 0 103 9" aria-hidden="true">
          <path d="M0 4.5h45m13 0h45M47 4.5l4.5-4 4.5 4-4.5 4z" fill="none" stroke="currentColor" />
        </svg>
        <p className="ws-label">{pub.town}{pub.postcode && ` · ${pub.postcode}`}</p>
      </div>
      <p className="ws-cover-note">Let’s see if your local is a proper bargain, or quietly mugging you off.</p>
    </section>
  );
}
