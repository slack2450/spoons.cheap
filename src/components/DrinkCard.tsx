import { AnimatePresence } from 'framer-motion';
import { memo, useId, useRef, useState, type MouseEvent } from 'react';
import type { Drink, Venue } from '../api/types';
import { PriceRange, usePriceHistory } from '../hooks/usePriceHistory';
import { formatMoney } from '../lib/money';
import { play } from '../lib/motion';
import { PriceHistory } from './PriceHistory';

type Props = { drink: Drink; position: number; pub: Venue; winner?: boolean; byPrice?: boolean };

export const DrinkCard = memo(function DrinkCard({ drink, position, pub, winner, byPrice }: Props) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<PriceRange>('7d');
  const ink = useRef<HTMLSpanElement>(null);
  const historyId = useId();
  const history = usePriceHistory(pub, drink, open, range);
  const unitPrice = drink.currency === 'GBP' && drink.ppu < 1
    ? `${(drink.ppu * 100).toFixed(1)}p`
    : formatMoney(drink.ppu, drink.currency, 3);
  const menuPrice = formatMoney(drink.price, drink.currency);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const opening = !open;
    setOpen(opening);

    const layer = ink.current;
    const row = layer?.parentElement;
    if (!layer || !row) return;
    layer.getAnimations().forEach((animation) => animation.cancel());
    if (!opening) {
      play(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out' });
      return;
    }
    // Ink floods out from the fingertip (or the middle of the row for keyboard use).
    const box = row.getBoundingClientRect();
    const byKeyboard = event.detail === 0;
    const x = byKeyboard ? box.width / 2 : event.clientX - box.left;
    const y = byKeyboard ? box.height / 2 : event.clientY - box.top;
    const radius = Math.hypot(box.width, box.height + 320) + 24;
    play(layer, [
      { clipPath: `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` },
      { clipPath: `circle(${radius.toFixed(0)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)` },
    ], { duration: 440, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  return (
    <article className="pub-drink" data-open={open} data-winner={winner}>
      <span ref={ink} className="pub-ink" aria-hidden="true" />
      <button className="pub-drink-toggle" onClick={toggle} aria-expanded={open} aria-controls={open ? historyId : undefined}>
        <span className={winner ? 'pub-rank pub-medal' : 'pub-rank'}>
          {winner && <svg aria-hidden="true" width="16" height="11" viewBox="0 0 18 12"><path d="m1 2 4.5 3L9 0l3.5 5L17 2l-2 8H3Z" fill="currentColor" /></svg>}
          #{String(position + 1).padStart(2, '0')}
          {winner && <span className="pub-medal-sheen" aria-hidden="true" />}
        </span>
        <span className="min-w-0">
          <strong className="pub-drink-name">{drink.name}</strong>
          <small>{byPrice ? `${unitPrice} / unit` : menuPrice} · {drink.units.toFixed(2)} units</small>
        </span>
        <span className="pub-price"><strong>{byPrice ? menuPrice : unitPrice}</strong><small>{byPrice ? 'menu price' : '/ unit'}</small></span>
      </button>
      <AnimatePresence initial={false}>
        {open && <PriceHistory key="history" id={historyId} currency={drink.currency} range={range} onRangeChange={setRange} {...history} />}
      </AnimatePresence>
    </article>
  );
});
