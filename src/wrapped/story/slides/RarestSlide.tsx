import { track, pubProps } from '../../../lib/analytics';
import { useEffect, useState, type SyntheticEvent } from 'react';
import { MenuDeckOverlay } from '../MenuDeckOverlay';
import { prefetchWrappedMenu } from '../menuDeck';
import { tilt } from '../cardTilt';
import type { IconicDrink, RarestDrink, WrappedPub } from '../../types';
import { classifyRarestDrink, drinkArtLabels } from '../rarestDrinkArt';
import { RarestDrinkEngraving } from '../RarestDrinkEngraving';

function stop(event: SyntheticEvent) { event.stopPropagation(); }

function rarity(r: RarestDrink, total: number, exclusives: number) {
  if (r.pubs === 1) {
    const more = exclusives - 1;
    return {
      tier: 'exclusive', badge: '✦ 1 of 1 · UK Exclusive',
      verdict: more > 0
        ? `The only Spoons in the UK pouring this, plus ${more} more 1-of-1 exclusive${more === 1 ? '' : 's'} behind the bar.`
        : 'The only Spoons in the UK pouring this drink right now.',
    };
  }
  if (r.pubs <= 10) {
    return {
      tier: 'ultra', badge: `◆ Ultra Rare · Only ${r.pubs} Spoons in the UK`,
      verdict: `Shared with just ${r.pubs - 1} other Spoons in the UK${r.others.length ? ', including ' + r.others.join(' & ') : ''}.`,
    };
  }
  const count = `${r.pubs} of ${total} Spoons`;
  if (r.pubs <= 80) {
    return {
      tier: 'rare', badge: `● Rare Find · ${count}`,
      verdict: `A proper local sleeper: fewer than ${Math.floor(r.pubs * 100 / total) + 1}% of Spoons in the UK stock it.`,
    };
  }
  if (r.pubs <= 200) {
    return {
      tier: 'rare', badge: `● Rare Pour · ${count}`,
      verdict: `Off the beaten tap: only about ${Math.max(1, Math.round(r.pubs * 100 / total))}% of Spoons in the UK pour it.`,
    };
  }
  return {
    tier: 'rare', badge: `● Local Pick · ${count}`,
    verdict: `Still beats the national lineup: poured in ${r.pubs} of ${total} Spoons in the UK.`,
  };
}

export function RarestSlide({ runId, pub, rarest, totalPubs, iconicDrinks, drinkPubCounts }: { runId: string;
  pub: WrappedPub;
  rarest: RarestDrink;
  totalPubs: number;
  drinkPubCounts?: Record<string, number>;
  iconicDrinks: IconicDrink[];
}) {
  const [deckOpen, setDeckOpen] = useState(false);
  useEffect(() => { prefetchWrappedMenu(pub.ref); }, [pub.ref]);
  const { tier, badge, verdict } = rarity(rarest, totalPubs, pub.exclusiveCount ?? 0);
  const category = classifyRarestDrink(rarest.name);
  const runnersUp = (pub.rarestList ?? []).slice(1, 3).filter(item => item.pubs <= 150);

  return (
    <section className="ws-stack ws-rarest" data-rarity={tier} data-has-runners={runnersUp.length > 0}>
      <header><p className="ws-label">Your secret stash</p><h2>The collector’s cut.</h2></header>
      <div className="ws-pull" onPointerMove={tilt}
        onPointerLeave={event => { delete event.currentTarget.dataset.tracking; }}>
        <div className="ws-pull-flip">
          <div className="ws-pull-back" aria-hidden="true">
            <div>
              <span>WRAPPED 2026</span>
              <strong>Spoons.cheap</strong>
              <span>EST. 2021</span>
            </div>
          </div>
          <article className="ws-pull-face">
            <div className="ws-pull-art"><RarestDrinkEngraving category={category} /></div>
            <div className="ws-pull-meta">
              <span>{drinkArtLabels[category]}</span>
              <strong>{badge}</strong>
            </div>
            <h3>{rarest.name}</h3>
            <p>{verdict}</p>
          </article>
        </div>
      </div>
      <div className="ws-scarcity-tray" onPointerDown={stop} onPointerUp={stop}
        onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop} onClick={stop}>
        {runnersUp.length > 0 && <p className="ws-tray-label">Also rare behind the bar</p>}
        {runnersUp.map((item, index) => {
          const tierLabel = item.pubs === 1 ? '1 of 1' : item.pubs <= 10 ? 'Ultra Rare' : item.pubs <= 80 ? 'Rare' : 'Uncommon';
          return <button key={item.name} type="button" className="ws-tray-row" data-tier={tierLabel}
            aria-haspopup="dialog" onClick={() => { track('ledger_opened', { run_id: runId, ...pubProps(pub), trigger: 'runner_up' }); setDeckOpen(true); }}>
            <span className="ws-tray-rank">#0{index + 2}</span>
            <span className="ws-tray-emblem"><RarestDrinkEngraving category={classifyRarestDrink(item.name)} /></span>
            <strong>{item.name.replace(/—/g, '–')}</strong>
            <span className="ws-tray-stats"><b>{tierLabel}</b><span>{item.pubs}/{totalPubs}</span>
              <span className="ledger-bar" aria-hidden="true"><i style={{ width: item.pubs / totalPubs * 100 + '%' }} /></span>
            </span>
          </button>;
        })}
        <button type="button" className="ws-menu-trigger" aria-haspopup="dialog" onClick={() => { track('ledger_opened', { run_id: runId, ...pubProps(pub), trigger: 'explore_button' }); setDeckOpen(true); }}>
          Explore all drinks on the menu <span aria-hidden="true">↗</span>
        </button>
      </div>
      {deckOpen && <MenuDeckOverlay runId={runId} key={pub.ref} drinkPubCounts={drinkPubCounts} iconicDrinks={iconicDrinks} pub={pub} totalPubs={totalPubs} onClose={() => setDeckOpen(false)} />}
    </section>
  );
}
