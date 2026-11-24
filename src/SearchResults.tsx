import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { loadDrinks } from './api/client';
import type { Drink, DrinksUnavailableReason, Venue } from './api/types';

import { DrinkCard } from './components/DrinkCard';
import { Till } from './components/Till';
import { accessibleText } from './lib/accessibleColors';
import { EASE_EXPO, MotionScope, SPRINGS } from './lib/motion';
import { tillHandoff, type TillHandoff } from './lib/till';

const INITIAL_BATCH = 36;
const BATCH_STEP = 48;
/** Only the rows that can be on screen get an entrance, so 300 drink pubs stay smooth. */
const DEALT_ROWS = 10;

export default function SearchResults({ pub }: { pub: Venue }): JSX.Element | null {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unavailableReason, setUnavailableReason] = useState<DrinksUnavailableReason | null>(null);
  const [partial, setPartial] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [handoff, setHandoff] = useState<TillHandoff | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const partialRef = useRef<HTMLParagraphElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const [motion] = useState(() => new MotionScope());

  useEffect(() => {
    const controller = new AbortController();
    const startedAt = performance.now();

    setHandoff(null);
    setDrinks([]);
    setVisibleCount(INITIAL_BATCH);
    setError(null);
    setUnavailableReason(null);
    setPartial(false);
    setLoading(true);
    loadDrinks(pub.venueRef, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setDrinks(result.drinks);
        setPartial(result.status === 'available' && result.partial === true);
        if (result.status === 'unavailable') setUnavailableReason(result.reason);
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        console.error(`Failed to load drinks for ${pub.name}`, requestError);
        setError('We could not load this menu. The pub may not be taking app orders right now.');
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setHandoff(tillHandoff(performance.now() - startedAt));
        setLoading(false);
      });

    return () => controller.abort();
  }, [pub, retryCount]);

  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('value');
  const search = query.trim().toLowerCase();
  const matches = useMemo(() => {
    const filtered = drinks.filter(drink => drink.name.toLowerCase().includes(search));
    return filtered.sort((a, b) => sort === 'price' ? a.price - b.price || a.ppu - b.ppu : a.ppu - b.ppu);
  }, [drinks, search, sort]);
  const podiumCount = !search && sort === 'value' ? Math.min(3, matches.length) : 0;
  const hasMore = visibleCount < matches.length;
  const hasDrinks = drinks.length > 0;

  useEffect(() => () => motion.cancel(), [motion]);

  // The menu has arrived: deal the search bar and the printed menu onto the carpet under the receipt.
  useLayoutEffect(() => {
    if (!handoff || !hasDrinks) return;
    // A printed receipt takes a moment to clear the till, so the rest lands just behind it.
    const lead = handoff === 'print' ? 210 : 50;
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    motion.play(partialRef.current, fade, { duration: 300, delay: lead });
    motion.spring(toolsRef.current, (p) => ({
      transform: `translateY(${(26 * (1 - p)).toFixed(2)}px) scale(${(0.955 + 0.045 * p).toFixed(4)})`,
      opacity: Math.min(1, p * 3),
    }), SPRINGS.snap, { delay: lead });
    const menu = menuRef.current;
    motion.spring(menu, (p) => ({
      transform: `translateY(${(40 * (1 - p)).toFixed(2)}px) rotate(${(-1.3 * (1 - p)).toFixed(3)}deg)`,
      opacity: Math.min(1, p * 3),
    }), SPRINGS.soft, { delay: lead + 70 });
    motion.play(menu?.querySelector('.pub-sheet-heading'), fade, { duration: 240, delay: lead + 120 });
    Array.from(menu?.querySelectorAll(':scope > .pub-drink') ?? []).slice(0, DEALT_ROWS).forEach((row, index) => {
      motion.play(row, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: lead + 140 + index * 30, easing: EASE_EXPO });
    });
    motion.play(loadMoreRef.current, fade, { duration: 300, delay: lead + 410 });
  }, [handoff, hasDrinks, motion]);

  useEffect(() => {
    if (!hasMore || !loadMoreRef.current) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const el = loadMoreRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(prev + BATCH_STEP, matches.length));
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [matches.length, hasMore, visibleCount]);

  return (
    <section aria-label="Pub drinks">
      <Till loading={loading} handoff={handoff} pubName={pub.name}>
        {error && (
          <ResultMessage
            role="alert"
            kicker="Bar notice"
            badge="Connection issue"
            title="Menu unavailable"
            onRetry={() => setRetryCount((n) => n + 1)}
          >
            {error}
          </ResultMessage>
        )}
        {!loading && !error && !hasDrinks && (
          <ResultMessage
            kicker={unavailableReason === 'venue-closed' ? 'Last orders' : 'Bar notice'}
            badge="Live menu"
            title={unavailableReason === 'venue-closed' ? 'The bar is closed' : 'No drinks showing'}
            onRetry={() => setRetryCount((n) => n + 1)}
          >
            {unavailableReason
              ? unavailableMenuMessage(unavailableReason)
              : 'This pub has no drinks menu available at the moment.'}
          </ResultMessage>
        )}
        {podiumCount > 0 && (
          <section className="pub-receipt" aria-label="Best Value">
            <div className="pub-sheet-heading"><h2>Best Value</h2><span>Price per unit</span></div>
            {matches.slice(0, podiumCount).map((drink, index) => (
              <DrinkCard key={drink.productId} drink={drink} position={index} pub={pub} winner={index === 0} />
            ))}
          </section>
        )}
      </Till>
      {partial && (
        <p ref={partialRef} className="relative z-[1] mb-4 rounded-xl border border-[#d3d7d1] bg-paper px-4 py-3 text-sm text-[#53615a]" role="status">
          Some menu sections could not be loaded, so this ranking may be incomplete.
        </p>
      )}
      {hasDrinks && (
        <>
          <div className="pub-tools" ref={toolsRef}>
            <div className="pub-search">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>
              <input ref={searchInput} type="search" aria-label="Find a drink" placeholder="Find a drink" value={query} onChange={event => { setQuery(event.target.value); setVisibleCount(INITIAL_BATCH); }} />
              {query && (
                <button type="button" className="pub-search-clear" aria-label="Clear drink search" onClick={() => {
                  setQuery('');
                  setVisibleCount(INITIAL_BATCH);
                  searchInput.current?.focus();
                }}>×</button>
              )}
            </div>
            <select aria-label="Sort drinks" value={sort} onChange={event => { setSort(event.target.value); setVisibleCount(INITIAL_BATCH); }}>
              <option value="value">Best value</option>
              <option value="price">Lowest price</option>
            </select>
          </div>
          <section className="pub-menu" ref={menuRef} aria-label="Drinks menu">
            <div className="pub-sheet-heading"><h2>Drinks menu</h2><span aria-live="polite">{matches.length} {matches.length === 1 ? 'drink' : 'drinks'}</span></div>
            {matches.length === 0 && (
              <div className="pub-empty-search">
                <p>No drinks match “{query}”.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setVisibleCount(INITIAL_BATCH);
                    searchInput.current?.focus();
                  }}
                >
                  Clear search
                </button>
              </div>
            )}
            {matches.slice(podiumCount, visibleCount).map((drink, index) => (
              <DrinkCard key={drink.productId} drink={drink} position={podiumCount + index} pub={pub} byPrice={sort === 'price'} />
            ))}
          </section>
          {hasMore && (
            <div ref={loadMoreRef} className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount(matches.length)}
                className="cursor-pointer rounded-full border border-[#c9cfc7] bg-paper px-5 py-2.5 text-xs font-bold text-ink transition hover:border-ink"
              >
                Show all {matches.length - visibleCount} remaining drinks
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ResultMessage({
  kicker,
  badge,
  title,
  children,
  role,
  onRetry,
}: {
  kicker: string;
  badge: string;
  title: string;
  children: React.ReactNode;
  role?: 'alert';
  onRetry?: () => void;
}) {
  return (
    <section className="pub-receipt pub-notice" role={role}>
      <div className="pub-sheet-heading">
        <h2>{kicker}</h2>
        <span>{badge}</span>
      </div>
      <div className="pub-notice-body">
        <strong className="pub-notice-title">{title}</strong>
        <p className={`pub-notice-copy ${accessibleText.paperMuted.className}`}>{children}</p>
        {onRetry && (
          <button type="button" className="pub-notice-btn" onClick={onRetry}>
            Check again
          </button>
        )}
      </div>
    </section>
  );
}

function unavailableMenuMessage(reason: DrinksUnavailableReason): string {
  switch (reason) {
    case 'venue-closed': return 'This pub is currently closed, so its drinks menu is unavailable.';
    case 'ordering-unavailable': return 'This pub is not taking app orders right now.';
    case 'no-sales-area': return 'This pub does not currently expose an ordering area.';
    case 'no-orderable-menus':
    case 'no-usable-drinks': return 'This pub has no orderable drinks available at the moment.';
  }
}
