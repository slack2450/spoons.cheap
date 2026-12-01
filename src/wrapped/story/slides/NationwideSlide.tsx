import type { WrappedMeta } from '../../types';

export function NationwideSlide({ meta }: { meta: WrappedMeta }) {
  return (
    <section className="ws-stack ws-nationwide">
      <header><p className="ws-label">Meanwhile across the UK</p><h2>Same chain.<br />Different bills.</h2></header>
      <div className="ws-ticket">
        <p className="ws-label">Cheapest pint in the UK</p>
        <p className="ws-price">99p</p><h3>Ruddles Best</h3>
        <p className="ws-aside">The Society Rooms · Macclesfield</p>
      </div>
      <p className="ws-duel">Nearly 8× the price</p>
      <div className="ws-paper">
        <p className="ws-label">Priciest pint in the UK</p>
        <p className="ws-price">£7.79</p><h3>Peroni</h3>
        <p className="ws-aside">The Moon Under Water · Westminster</p>
      </div>
      <div className="ws-national-note">
        <p><b>{meta.carling5Count} pubs</b> charge £5 or more for Carling.</p>
        <p>Median Carling costs <b>£1 more</b> in Manchester than in Liverpool.</p>
      </div>
    </section>
  );
}
