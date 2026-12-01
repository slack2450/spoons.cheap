import { track } from '../../lib/analytics';
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type SyntheticEvent } from 'react';
import { tilt } from './cardTilt';
import { formatMoney } from '../../lib/money';
import type { IconicDrink, WrappedPub } from '../types';
import { buildWrappedHighlights, getCachedWrappedMenu, loadWrappedMenu, type MenuCard } from './menuDeck';
import { drinkArtLabels, type DrinkCategory } from './rarestDrinkArt';
import { RarestDrinkEngraving } from './RarestDrinkEngraving';

const rowPitch = 80;
const filters: Record<DrinkCategory, string> = {
  lager: 'Lager', ale: 'Ale & IPA', stout: 'Stout', cider: 'Cider', spirits: 'Spirits', wine: 'Wine', cocktail: 'Cocktails',
};
function stop(e: SyntheticEvent) { e.stopPropagation(); }

const DeckArt = memo(function DeckArt({ prefix }: { prefix: string }) {
  return <svg width="0" height="0" aria-hidden="true" className="absolute"><defs>
      {(Object.keys(filters) as DrinkCategory[]).map(category => <symbol id={prefix + category} key={category} viewBox="0 0 260 164">
        <RarestDrinkEngraving category={category} />
      </symbol>)}
    </defs></svg>;
});

type DisplayCard = MenuCard & { rank: number; tier: string; money?: string; unitPrice?: string; unitLabel?: string };

function tierFor(card: MenuCard) {
  if (card.pubs == null) return 'Wrapped highlight';
  if (card.pubs === 1) return '1 of 1';
  if (card.pubs <= 10) return 'Ultra Rare';
  if (card.pubs <= 80) return 'Rare Find';
  if (card.pubs <= 200) return 'Uncommon';
  return card.pubs <= 400 ? 'Local Regular' : 'House Staple';
}

function ArtWindow({ card, prefix }: { card: MenuCard; prefix: string }) {
  return <span className="ledger-art"><svg viewBox="0 0 260 164" aria-hidden="true">
    <use href={'#' + prefix + card.category} /></svg></span>;
}

const LedgerRow = memo(function LedgerRow({ card, prefix, totalPubs, onOpen }: {
  card: DisplayCard; prefix: string; totalPubs: number; onOpen: (button: HTMLButtonElement, key: string) => void;
}) {
  return <button className="ledger-row" style={{height: rowPitch}} data-tier={card.tier}
            data-category={card.category} onClick={e => onOpen(e.currentTarget, card.key)}>
            <b className="ledger-rank">#{String(card.rank).padStart(2, '0')}</b>
            <ArtWindow card={card} prefix={prefix} />
            <span className="ledger-detail"><strong>{card.name}</strong>
              <small>{[filters[card.category], card.money, card.unitLabel].filter(Boolean).join(' · ')}</small></span>
            <span className="ledger-stats"><span className="ledger-pill">{card.tier}</span>
              {card.pubs != null && <><span className="ledger-bar"><i style={{width: Math.min(100, card.pubs / totalPubs * 100) + '%'}} /></span>
                <small>{card.pubs}/{totalPubs} pubs</small></>}</span>
          </button>;
});

const Card = memo(function Card({ card, totalPubs, prefix }: { card: DisplayCard; totalPubs: number; prefix: string }) {
  const { category, pubs, money, unitLabel, unitPrice } = card;
  const rarity = card.tier;

  return <span className="ws-pull-face deck-face" data-category={category} data-tier={rarity}>
    <span className="ws-pull-art"><svg aria-hidden="true" viewBox="0 0 260 164"><use href={'#' + prefix + category} /></svg>
      <strong className="deck-rarity">{rarity}</strong></span>
    <span className="ws-pull-meta"><span>{drinkArtLabels[category]}</span>
      {money && <strong>{money}</strong>}</span>
    <strong className="deck-name">{card.name}</strong>
    {pubs != null && <small>{pubs} of {totalPubs} pubs in the UK</small>}
    {money && <small>{[unitLabel, unitPrice].filter(Boolean).join(' · ')}</small>}
  </span>;
});

function CardInspector({ cards, index, totalPubs, prefix, step }: {
  cards: DisplayCard[]; index: number; totalPubs: number; prefix: string;
  step: (direction: number) => void;
}) {
  const activeSlot = useRef<HTMLDivElement>(null);
  const suppressClick = useRef(false);
  const gesture = useRef<{ id: number; x: number; y: number; time: number } | null>(null);
  const [offset, setOffset] = useState(0);

  function release(e: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== e.pointerId) return;
    gesture.current = null;
    setOffset(0);
    const dx = e.clientX - start.x;
    const distance = Math.abs(dx);
    if (e.type === 'pointerup' && distance > Math.abs(e.clientY - start.y) &&
        (distance >= 56 || (distance >= 16 && distance / Math.max(1, e.timeStamp - start.time) >= 0.55))) {
      suppressClick.current = true;
      step(-Math.sign(dx));
    }
  }

  const style = { '--index': index, '--drag-x': offset + 'px' } as CSSProperties;
  return <div className="deck-inspect" style={style}>
    <div className="deck-stage" data-dragging={offset !== 0}
      onClickCapture={e => { if (suppressClick.current) stop(e); }}
      onPointerDown={e => {
        stop(e);
        if (!e.isPrimary || e.button !== 0) return;
        if (activeSlot.current) delete activeSlot.current.dataset.tracking;
        suppressClick.current = false;
        gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp };
        (e.target instanceof Element ? e.target.closest('button') ?? e.currentTarget : e.currentTarget).setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        stop(e);
        const start = gesture.current;
        if (start?.id !== e.pointerId) return;
        const dx = e.clientX - start.x;
        const atEdge = dx > 0 ? index === 0 : index === cards.length - 1;
        setOffset(Math.abs(dx) >= Math.abs(e.clientY - start.y) ? dx * (atEdge ? 0.2 : 1) : 0);
      }}
      onPointerUp={e => { stop(e); release(e); }} onPointerCancel={release} onLostPointerCapture={release}>
      <div className="deck-stage-cards">
        {[-1, 0, 1].map(direction => {
          const position = index + direction;
          const card = cards[position];
          return card && <div key={card.key} ref={direction === 0 ? activeSlot : undefined}
            className={direction === 0 ? 'deck-slot ws-pull' : 'deck-slot'} data-active={direction === 0}
            onPointerMove={direction === 0 ? e => {
              if (e.pointerType === 'mouse' && !gesture.current && offset === 0) tilt(e);
            } : undefined}
            onPointerLeave={e => { delete e.currentTarget.dataset.tracking; }}
            style={{ gridColumn: position + 1 }}>
            <Card card={card} prefix={prefix} totalPubs={totalPubs} />
            {direction !== 0 && <button className="deck-peek" tabIndex={-1}
              aria-label={`Show card ${card.rank}, ${card.name}`} onClick={() => step(direction)} />}
          </div>;
        })}
      </div>
    </div>
    <nav aria-label="Browse cards"><button disabled={!index} onClick={() => step(-1)}><span>←</span> Previous</button>
      <small aria-live="polite">{index + 1} / {cards.length}</small>
      <button disabled={index + 1 === cards.length} onClick={() => step(1)}>Next <span>→</span></button></nav>
  </div>;
}

export function MenuDeckOverlay({ runId, pub, totalPubs, iconicDrinks, drinkPubCounts, onClose }: { runId: string; drinkPubCounts?: Record<string, number>; iconicDrinks: IconicDrink[]; pub: WrappedPub; totalPubs: number; onClose: () => void }) {
  const stats = useRef({ started: Date.now(), cards: new Set<string>(), filters: new Set<string>(), searched: false });
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const ledger = useRef<HTMLDivElement>(null);
  const prefix = useId();
  const [result, setResult] = useState<MenuCard[] | null | undefined>(() => getCachedWrappedMenu(pub.ref));
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    loadWrappedMenu(pub.ref, controller.signal).then(value => {
      if (!controller.signal.aborted) setResult(value);
    }).catch(() => { if (!controller.signal.aborted) setResult(null); });
    return () => controller.abort();
  }, [pub.ref]);
  const cards = useMemo(() => {
    const deck = result === null ? buildWrappedHighlights(pub, iconicDrinks, drinkPubCounts) : result ?? [];
    return deck.map((card, index) => ({
      rank: index + 1, tier: tierFor(card),
      ...card, name: card.name.replace(/—/g, '–'),
      money: card.price == null ? undefined : formatMoney(card.price, card.currency ?? 'GBP'),
      unitPrice: card.ppu == null ? undefined : formatMoney(card.ppu, card.currency ?? 'GBP') + '/unit',
      unitLabel: card.units == null ? undefined : card.units.toFixed(1) + (card.units.toFixed(1) === '1.0' ? ' unit' : ' units'),
    }));
  }, [pub, result, iconicDrinks, drinkPubCounts]);
  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    return cards.filter(c => (filter === 'All' || c.category === filter) && c.name.toLowerCase().includes(search));
  }, [cards, filter, query]);
  const podiumCount = filter === 'All' && !query.trim() ? visible.slice(0, 3).filter(c => c.pubs != null).length : 0;
  const index = visible.findIndex(card => card.key === selected);
  const inspecting = index >= 0;
  useLayoutEffect(() => {
    if (inspecting) close.current?.focus();
    else opener.current?.focus({ preventScroll: true });
  }, [inspecting]);
  const [firstRow, setFirstRow] = useState(0);
  function resetScroll() {
    grid.current?.scrollTo(0, 0);
    setFirstRow(0);
  }
  const rowCount = visible.length - podiumCount;
  const start = Math.min(Math.max(0, rowCount - 18), Math.max(0, Math.floor(firstRow / 4) * 4 - 2));
  const end = Math.min(rowCount, start + 18);
  const openCard = useCallback((button: HTMLButtonElement, key: string) => {
    opener.current = button;
    stats.current.cards.add(key);
    setSelected(key);
  }, []);
  function step(direction: number) {
    const next = visible[index + direction];
    if (!inspecting || !next) return;
    // Keep keyboard navigation inside the dialog when the focused button becomes disabled.
    if (!visible[index + direction * 2] && document.activeElement?.closest('.deck-inspect nav')) {
      close.current?.focus({ preventScroll: true });
    }
    stats.current.cards.add(next.key);
    setSelected(next.key);
  }
  function dismiss() {
    if (inspecting) setSelected(null);
    else {
      const { cards, filters, searched, started } = stats.current;
      track('ledger_closed', { run_id: runId, cards_viewed: cards.size, filters_used: filters.size, searched, duration_s: (Date.now() - started) / 1000 });
      onClose();
    }
  }
  return <dialog ref={dialog} className="ws-menu-deck" aria-label="The Scarcity Ledger"
    onCancel={e => { e.preventDefault(); dismiss(); }} onClick={stop} onPointerDown={stop} onPointerUp={stop}
    onTouchStart={stop} onTouchEnd={stop} onTouchMove={stop} onWheel={stop} onPointerMove={stop} onKeyDown={e => {
      stop(e);
      if (inspecting && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
    <DeckArt prefix={prefix} />
    <header className="deck-header"><div><small>{pub.name}{result !== undefined && ` · ${cards.length} drinks`}</small><h2>The Scarcity Ledger</h2></div>
      <button ref={close} aria-label={inspecting ? 'Back to menu cards' : 'Close menu deck'} onClick={dismiss}>
        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5" />
        </svg>
      </button></header>
    <div className="deck-tools" hidden={inspecting}>
      <div className="deck-search"><input type="search" aria-label="Search drinks" placeholder={result === undefined ? 'Search drinks…' : 'Search ' + cards.length + ' drinks…'}
        value={query} onChange={e => { resetScroll(); stats.current.searched ||= Boolean(e.target.value.trim()); setQuery(e.target.value); }} />
      </div>
      <div className="deck-chips">{Object.entries({ All: 'All', ...filters }).map(([key, label]) =>
        <button key={key} aria-pressed={filter === key} onClick={() => { resetScroll(); stats.current.filters.add(key); setFilter(key); }}>{label}</button>)}</div>
      {result === null && <small role="status">Showing Wrapped highlights.</small>}
    </div>
    <div className="deck-scroll" hidden={inspecting} ref={grid}
      onScroll={e => {
        setFirstRow(Math.floor((e.currentTarget.scrollTop - (ledger.current?.offsetTop ?? 0)) / rowPitch));
      }}>
      {podiumCount > 0 && <>
        <h3 className="ledger-heading">Rarest on the podium · {podiumCount}</h3>
        <div className="ledger-podium">{visible.slice(0, podiumCount).map(card =>
          <button key={card.key} data-tier={card.tier} data-category={card.category}
            onClick={e => openCard(e.currentTarget, card.key)}>
            <b className="podium-rank">#{card.rank}</b><span className="ledger-pill">{card.tier}</span>
            <ArtWindow card={card} prefix={prefix} />
            <small>{filters[card.category]}</small><strong>{card.name}</strong>
            <span className="podium-count">{card.pubs}/{totalPubs} pubs</span>
            {card.money && <b className="podium-price">{card.money}</b>}
          </button>)}</div>
      </>}
      {rowCount > 0 && <h3 className="ledger-heading">{podiumCount ? 'Ranked ledger' : 'Ranked results'}
        <span>{podiumCount ? '#' + String(podiumCount + 1).padStart(2, '0') + ' onwards' : rowCount}</span></h3>}
      <div ref={ledger} style={{paddingTop: start * rowPitch, paddingBottom: (rowCount - end) * rowPitch}}>
        {visible.slice(start + podiumCount, end + podiumCount).map(card =>
          <LedgerRow key={card.key} card={card} prefix={prefix} totalPubs={totalPubs} onOpen={openCard} />)}
      </div>{result !== undefined && !visible.length && <p>No drinks match your search.</p>}</div>
    {inspecting && <CardInspector cards={visible} index={index} step={step}
      prefix={prefix} totalPubs={totalPubs} />}
  </dialog>;
}
