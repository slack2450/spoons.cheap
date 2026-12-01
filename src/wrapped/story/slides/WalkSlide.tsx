import { formatDistance } from '../../helpers';
import type { WrappedPub } from '../../types';

export function WalkSlide({ pub, onSelectPubRef }: {
  pub: WrappedPub;
  onSelectPubRef: (ref: string) => void;
}) {
  const other = pub.cheaperNear ?? pub.pricierNear;
  if (!other) return null;

  return (
    <section className="ws-stack">
      <header>
        <p className="ws-label">The walk-a-bit hack</p>
        <h2>{pub.cheaperNear ? `Walk a bit. Save ${other.pctDiff}%.` : 'Might as well stay here'}</h2>
      </header>
      <div className="ws-paper">
        <p className="ws-paper-label">Nearby Spoons</p>
        <div className="ws-stop"><b>{pub.name}</b><small>{pub.town}</small></div>
        <p className="ws-distance"><span aria-hidden="true" className="ws-walk-route" />{pub.cheaperNear && `${other.walkMin} min walk · `}{formatDistance(other.distM)} away</p>
        <div className="ws-stop"><b>{other.name}</b><small>{other.town}</small></div>
      </div>
      <div className="ws-ticket ws-walk-note">
        {pub.cheaperNear ? <>
          <p>Prices are <b>{other.pctDiff}% lower</b> at {other.name}.</p>
          <button type="button" className="ws-link" onClick={() => onSelectPubRef(other.ref)}>Check out {other.name} →</button>
        </> : <p>{other.name} charges <b>{other.pctDiff}% more</b> than your local.</p>}
      </div>
    </section>
  );
}
