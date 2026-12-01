import { useLayoutEffect, useRef } from 'react';
import { useStoryReducedMotion } from '../motion';
import { snapshotReceipt, animateReceipt } from '../receiptTear';
import { StoryTabs } from '../StoryTabs';
import { formatGBP } from '../../helpers';
import type { BargainItem, WrappedMeta, WrappedPub } from '../../types';
import type { BargainTab } from '../types';

type BargainBoard = {
  count: number;
  unitLabel: string;
  items: BargainItem[];
  emptyText: string;
  footer: string;
};

function bargainBoard(pub: WrappedPub, meta: WrappedMeta, tab: BargainTab): BargainBoard {
  switch (tab) {
    case 'u2':
      return {
        count: pub.u2Count,
        unitLabel: pub.u2Count === 1 ? 'pint under £2' : 'pints under £2',
        items: pub.u2Pints,
        emptyText: pub.cheapestPint
          ? `Not a single pint under £2 left here. Cheapest full pint is ${pub.cheapestPint.name} (${formatGBP(pub.cheapestPint.price)}).`
          : 'Not a single pint under £2 left here.',
        footer: `${meta.sub2PubCount} of ${meta.pubCount} Spoons in the UK have a pint under £2.`,
      };
    case 'u3':
      return {
        count: pub.u3Count,
        unitLabel: pub.u3Count === 1 ? 'pint under £3' : 'pints under £3',
        items: pub.u3Pints,
        emptyText: 'Zero full pints under £3 here. Ouch.',
        footer: 'Every proper full pint under three quid at your local.',
      };
    case 'u4':
      return {
        count: pub.u4DblCount,
        unitLabel: pub.u4DblCount === 1 ? 'double under £4' : 'doubles under £4',
        items: pub.u4Doubles,
        emptyText: 'Zero double spirits under £4 here.',
        footer: 'Proper 50ml doubles. Spoons slashed double prices back in September.',
      };
  }
}

export function CheapSlide({
  pub,
  meta,
  tab,
  onTabChange,
}: {
  pub: WrappedPub;
  meta: WrappedMeta;
  tab: BargainTab;
  onTabChange: (tab: BargainTab) => void;
}) {
  const board = bargainBoard(pub, meta, tab);
  const more = board.count - board.items.length;
  const paper = useRef<HTMLDivElement>(null);
  const outgoing = useRef<ReturnType<typeof snapshotReceipt>>(null);
  const stop = useRef<(() => void) | undefined>();
  const reduced = useStoryReducedMotion();

  useLayoutEffect(() => {
    const previous = outgoing.current;
    outgoing.current = null;
    if (reduced || !paper.current) return;
    stop.current = animateReceipt(paper.current, previous);
    return () => stop.current?.();
  }, [tab, reduced]);

  function select(next: BargainTab) {
    if (next === tab) return;
    stop.current?.();
    outgoing.current = !reduced && paper.current ? snapshotReceipt(paper.current) : null;
    onTabChange(next);
  }

  return (
    <section className="ws-stack">
      <header>
        <p className="ws-label">The bargain board</p>
        <h2>What’s still cheap?</h2>
      </header>
      <div className="ws-bargain-printer">
        <StoryTabs
          label="Bargain options"
          value={tab}
          onChange={select}
          options={[
            { id: 'u2', label: 'Pints < £2' },
            { id: 'u3', label: 'Pints < £3' },
            { id: 'u4', label: 'Doubles < £4' },
          ]}
        />
        <div aria-hidden="true" className="ws-tear-bar" />
        <div className="ws-print-stage">
          <div ref={paper} className="ws-paper ws-bargain-slip" key={tab}>
            <h3 className="ws-count">
              <strong>{board.count}</strong>
              <span>{board.unitLabel}</span>
            </h3>
            {board.items.length ? (
              <ul className="ws-sequence">
                {board.items.map((item) => (
                  <li className="ws-line" key={item.n}>
                    <span>{item.n}</span>
                    <strong>{formatGBP(item.p)}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{board.emptyText}</p>
            )}
            <p className="ws-foot">{more > 0 ? `Plus ${more} more on the menu.` : board.footer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
