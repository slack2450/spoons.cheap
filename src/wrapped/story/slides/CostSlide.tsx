import { formatGBP, formatPintRiseNote, formatSignedGBP, formatSignedPct } from '../../helpers';
import type { WrappedMeta, WrappedPub } from '../../types';
import { CountUp } from '../CountUp';

export function CostSlide({ pub, meta }: { pub: WrappedPub; meta: WrappedMeta }) {
  const { roundDiff, roundBefore, roundCost } = pub;
  const round = typeof roundDiff === 'number' && typeof roundBefore === 'number' && roundCost !== null;
  const comparisons = [
    { label: 'Carling', pct: 0 }, { label: 'Typical UK Spoons', pct: meta.nationalYoyPct },
    { label: 'Your local', pct: pub.yoyPct }, { label: 'House wine', pct: 9.5 },
  ];
  return (
    <section className="ws-stack">
      <header>
        <p className="ws-label">The cost of living hit</p>
        <h2 className="ws-hero-stat">{round ? formatSignedGBP(roundDiff) : pub.yoyPct !== null
          ? <CountUp value={pub.yoyPct} decimals={1} prefix={pub.yoyPct > 0 ? '+' : ''} suffix="%" /> : 'New'}</h2>
        <p className="ws-lead">{round ? 'on the same four-pint round.' : formatPintRiseNote(pub.yoyPct)}</p>
      </header>
      {round && <div className="ws-ticket ws-before-after">
        <div><p className="ws-label">2025</p><b>{formatGBP(roundBefore)}</b></div>
        <span aria-hidden="true">→</span>
        <div><p className="ws-label">2026</p><b><CountUp from={roundBefore} value={roundCost} prefix="£" decimals={2} delay={180} /></b></div>
      </div>}
      <div className="ws-paper ws-sequence">
        {pub.priceMoves?.length ? <table className="ws-table">
          <thead><tr><th>At the bar</th><th>2025</th><th>2026</th></tr></thead>
          <tbody className="ws-sequence">{pub.priceMoves.map(move => <tr key={move.n}>
            <td>{move.n}</td><td>{formatGBP(move.b)}</td><td>{formatGBP(move.a)}</td>
          </tr>)}</tbody>
        </table> : <>
          <p className="ws-paper-label">Year-on-year change</p>
          {comparisons.map(({ label, pct }) => <div className="ws-line" key={label}><span>{label}</span><b>{formatSignedPct(pct)}</b></div>)}
        </>}
      </div>
    </section>
  );
}
