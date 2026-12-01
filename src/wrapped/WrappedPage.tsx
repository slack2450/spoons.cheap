import type { Entry } from '../lib/analytics';
import { track } from '../lib/analytics';
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Brand } from '../components/Brand';
import { ChristmasAmbience, FestiveS } from '../components/ChristmasAmbience';
import { WrappedTicketArt } from '../components/WrappedTicketArt';
import { useLandingViewport } from '../hooks/useLandingViewport';
import { useUserLocation } from '../hooks/useUserLocation';
import { distanceMiles, formatMiles } from '../lib/distance';
import { CarpetPattern } from './CarpetPattern';
import { HigherLowerGame } from './HigherLowerGame';
import { NationalReport } from './NationalReport';
import { PubBattle } from './PubBattle';
import { UkPriceMap } from './UkPriceMap';
import { WrappedStory } from './WrappedStory';
import { LandingCarpetCard, LandingCarpetFloor } from '../components/LandingCarpet';
import { useLandingCarpet } from '../components/useLandingCarpet';
import { pickDefaultDrinkKey, pubTownLabel } from './helpers';
import type { WrappedDataset, WrappedPub } from './types';

import '../landing.css';
import '../pub-menu.css';

type WrappedPageProps = {
  initialPubRef?: string | null;
  onExit: () => void;
  onPubChange?: (ref: string | null) => void;
};

type Mode = 'pick' | 'story' | 'explore';

function OpenStateBridge({ open, onChange }: { open: boolean; onChange: (open: boolean) => void }) {
  useEffect(() => {
    onChange(open);
  }, [onChange, open]);
  return null;
}

export function WrappedPage({ initialPubRef, onExit, onPubChange }: WrappedPageProps) {
  const [data, setData] = useState<WrappedDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>(() => (initialPubRef ? 'story' : 'pick'));
  const [selectedPub, setSelectedPub] = useState<WrappedPub | null>(null);
  const [query, setQuery] = useState('');
  const [drinkKey, setDrinkKey] = useState('guinness');
  const [searchActive, setSearchActive] = useState(false);
  const [keyboardNavigation, setKeyboardNavigation] = useState(false);

  const [entry, setEntry] = useState<Entry>('deep_link');
  const carpet = useLandingCarpet('wrapped_picker');
  const location = useUserLocation();
  useLandingViewport(mode === 'pick');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/wrapped-2026.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<WrappedDataset>;
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
        if (initialPubRef) {
          const match = json.pubs.find((p) => p.ref === initialPubRef);
          if (match) {
            setSelectedPub(match);
            setMode('story');
          } else {
            setMode('pick');
          }
        }
      })
      .catch(() => {
        if (!cancelled) setError('Could not load Spoons Wrapped 2026 data. Please refresh and try again.');
      });

    return () => {
      cancelled = true;
    };
  }, [initialPubRef]);

  function openStoryFor(pub: WrappedPub, entry: Entry = 'explore') {
    setEntry(entry);
    setSelectedPub(pub);
    setDrinkKey((prev) => pickDefaultDrinkKey(pub, prev));
    onPubChange?.(pub.ref);
    setMode('story');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function selectByRef(ref: string) {
    if (!data) return;
    const found = data.pubs.find((p) => p.ref === ref);
    if (found) openStoryFor(found, 'walk_slide');
  }

  function backToPicker() {
    onPubChange?.(null);
    setMode('pick');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  async function showNearest() {
    if (location.coords) inputRef.current?.focus();
    const result = await location.requestLocation();
    track('location_requested', { surface: 'wrapped_picker', result });
    if (result === 'granted' && !location.coords) inputRef.current?.focus();
  }

  const rankedPubs = useMemo(() => {
    if (!data) return [];
    const origin = location.coords;
    const items = data.pubs.map((pub) => ({
      pub,
      miles:
        origin && typeof pub.lat === 'number' && typeof pub.lng === 'number' && Number.isFinite(pub.lat) && Number.isFinite(pub.lng)
          ? distanceMiles(origin, { latitude: pub.lat, longitude: pub.lng })
          : null,
    }));
    if (origin) {
      items.sort((a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity));
    }
    return items;
  }, [data, location.coords]);

  const filteredPubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rankedPubs.slice(0, 80);
    const scored: { pub: WrappedPub; miles: number | null; score: number }[] = [];
    for (const item of rankedPubs) {
      const { pub } = item;
      const name = pub.name.toLowerCase();
      const town = pub.town.toLowerCase();
      const pc = pub.postcode.toLowerCase();
      const hay = `${name} ${town} ${pub.county.toLowerCase()} ${pc} ${pub.isLondon ? 'london' : ''}`;
      if (!hay.includes(q)) continue;
      let score = 3;
      if (name.startsWith(q) || town.startsWith(q) || pc.startsWith(q)) score = 0;
      else if (name.includes(q) || town.includes(q)) score = 1;
      else if (q === 'london' && pub.isLondon) score = 2;
      scored.push({ ...item, score });
    }
    if (location.coords) {
      scored.sort((a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity));
    } else {
      scored.sort((a, b) => a.score - b.score || a.pub.name.localeCompare(b.pub.name));
    }
    return scored.slice(0, 80);
  }, [rankedPubs, query, location.coords]);

  // MODE 1: PURE FULL-SCREEN SPOTIFY WRAPPED STORY
  if (mode === 'story' && data && selectedPub) {
    return (
      <WrappedStory
        key={selectedPub.ref}
        entry={entry}
        pub={selectedPub}
        data={data}
        drinkKey={drinkKey}
        onSelectPubRef={selectByRef}
        onChangePub={backToPicker}
        onOpenExplore={() => {
          track('wrapped_explore_opened', { source: 'share_slide' });
          setMode('explore');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  // MODE 2: FLOATING TICKET + CREAM TILL RECEIPT WRAPPED ENTRY (OPTION 02)
  if (mode === 'pick') {
    const locating = location.status === 'locating';

    return (
      <section className="landing wrapped-pick" data-search-active={searchActive}>
        <LandingCarpetFloor {...carpet} />
        <div className="landing-shade" aria-hidden="true" />
        <ChristmasAmbience />

        <header className="wrapped-pick-bar">
          <button
            type="button"
            className="pub-brand-btn"
            onClick={onExit}
            aria-label="Back to Spoons.cheap home"
          >
            <span className="pub-brand-word">
              <FestiveS className="-top-[0.42em] -left-[0.09em] w-[1.05em]" />
              poons.cheap
            </span>
          </button>
          <button type="button" className="pub-pill" onClick={onExit}>
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M13 8H3m4-4L3 8l4 4" />
            </svg>
            <span>Drink Finder</span>
          </button>
        </header>

        <div className="landing-column">
          <div className="wrapped-pick-hero" role="img" aria-label="Spoons.cheap Wrapped 2026">
            <WrappedTicketArt showArrow={false} />
          </div>

          <div className="landing-receipt">
            <div className="landing-receipt-heading">
              <label htmlFor="wrapped-pub-finder">Your year in pints</label>
              <span>{data?.pubs.length || 776} UK pubs</span>
            </div>

            {error ? (
              <div className="landing-error" role="alert">
                <span>{error}</span>
              </div>
            ) : (
              <Combobox
                immediate
                nullable
                value={null}
                onChange={(p: WrappedPub | null) => {
                  if (p) openStoryFor(p, !query.trim() && location.coords ? 'picker_nearest' : 'picker_search');
                }}
                onClose={() => {
                  setQuery('');
                  setKeyboardNavigation(false);
                }}
              >
                {({ open }) => (
                  <div className="landing-search">
                    <OpenStateBridge open={open} onChange={setSearchActive} />
                    <div className="landing-field" data-active={!!location.coords} data-locating={locating}>
                      <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center" aria-hidden="true">
                        <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="11" cy="11" r="7" />
                          <path d="m20 20-4-4" />
                        </svg>
                      </span>
                      <ComboboxInput
                        ref={inputRef}
                        id="wrapped-pub-finder"
                        aria-label="Search your local Wetherspoons by pub name, town, or postcode"
                        placeholder={data ? 'Search pub or town…' : 'Loading pubs…'}
                        disabled={!data}
                        onChange={(event) => {
                          setKeyboardNavigation(false);
                          setQuery(event.target.value);
                        }}
                        onKeyDown={(event) => {
                          if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'].includes(event.key)) {
                            setKeyboardNavigation(true);
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="near-button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => void showNearest()}
                        aria-label={location.coords ? 'Show nearest pubs' : undefined}
                        aria-busy={locating}
                        disabled={!data || locating}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="4" />
                          <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
                        </svg>
                        {!location.coords && (locating ? 'Locating…' : 'Near me')}
                      </button>
                    </div>

                    {(locating || location.error) && (
                      <div className="location-notice">
                        <span role="status">{location.error || 'Finding your nearest Spoons…'}</span>
                        {location.error && <button type="button" onClick={location.dismissError}>OK</button>}
                      </div>
                    )}

                    <div className="landing-options" data-open={open} aria-hidden={!open}>
                      <ComboboxOptions static className="landing-list">
                        {!data && <div className="landing-search-status" role="status">Loading pubs…</div>}
                        {data && filteredPubs.length === 0 && (
                          <div className="landing-search-status">No matching pubs found</div>
                        )}
                        {data && filteredPubs.map(({ pub, miles }) => (
                          <ComboboxOption
                            key={pub.ref}
                            value={pub}
                            onPointerMove={() => setKeyboardNavigation(false)}
                            className={({ focus }) => `landing-option ${focus && keyboardNavigation ? 'is-focused' : ''}`}
                          >
                            <span className="flex min-w-0 flex-col">
                              <strong className="truncate font-semibold">{pub.name}</strong>
                              <small className="mt-0.5 truncate text-[#56624e]">
                                {pubTownLabel(pub)}
                                {pub.postcode ? ` · ${pub.postcode}` : ''}
                              </small>
                            </span>
                            {miles !== null && <span className="pub-distance">{formatMiles(miles)}</span>}
                          </ComboboxOption>
                        ))}
                      </ComboboxOptions>
                    </div>
                  </div>
                )}
              </Combobox>
            )}
          </div>
          <div className="landing-actions">
            <LandingCarpetCard {...carpet} />
          </div>
        </div>

        <footer className="wrapped-pick-footer">
          {data && (
            <button
              type="button"
              onClick={() => { track('wrapped_explore_opened', { source: 'picker' }); setMode('explore'); }}
              className="wrapped-pick-explore"
            >
              Explore UK Map, City Rivalries &amp; Spoons Battle →
            </button>
          )}
        </footer>
      </section>
    );
  }

  // MODE 3: OPTIONAL DEEP-DIVE EXPLORE VIEW (MAP, BATTLE, GAME, LEAGUE TABLES)
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0a1913] text-cream">
      <CarpetPattern className="pointer-events-none fixed inset-0 opacity-30" />

      <header className="relative z-20 mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={onExit}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
          aria-label="Back to Spoons.cheap home"
        >
          <Brand variant="compact" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setEntry('explore'); setMode(selectedPub ? 'story' : 'pick'); }}
            className="cursor-pointer rounded-full bg-lime px-4 py-2 text-xs font-bold text-forest transition hover:brightness-105"
          >
            {selectedPub ? `← ${selectedPub.name} Story` : '← Start Wrapped Story'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="cursor-pointer rounded-full border border-white/15 bg-white/8 px-4 py-2 text-xs font-semibold text-cream transition hover:bg-white/15"
          >
            Drink Finder
          </button>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1120px] space-y-10 px-5 pb-20 sm:px-8">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-lime uppercase">Spoons Wrapped 2026 · Full Data</p>
          <h1 className="mt-1 text-3xl font-bold text-cream sm:text-4xl">Explore the UK Map, Rivalries &amp; Games</h1>
          <p className="mt-1 text-sm text-cream/65">
            Click any pub anywhere below to jump straight into its Wrapped story.
          </p>
        </div>

        {data && (
          <UkPriceMap
            pubs={data.pubs}
            selectedRef={selectedPub?.ref ?? null}
            tierCounts={data.meta.tierCounts}
            onSelectPub={(p) => openStoryFor(p)}
          />
        )}

        {data && <NationalReport data={data} onSelectRef={selectByRef} />}

        {data && <PubBattle data={data} primaryPub={selectedPub} />}

        {data && <HigherLowerGame pubs={data.pubs} onSelectPub={(p) => openStoryFor(p)} />}

        <footer className="rounded-2xl border border-white/10 bg-black/25 p-5 text-xs leading-relaxed text-cream/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-cream/85">Methodology &amp; honest data notes</strong>
            <span>Made with 🍺 &amp; ❤️ by Joss · spoons.cheap</span>
          </div>
          <p className="mt-2">
            Prices are computed from live Wetherspoons menu snapshots across open UK (GBP) venues. Republic
            of Ireland (EUR) pubs are excluded from GBP rankings. Year-on-year figures compare{' '}
            <strong className="text-cream/80">{data?.meta.baselineWindow ?? '11–13 Oct 2025'}</strong> against{' '}
            <strong className="text-cream/80">{data?.meta.currentWindow ?? '12 Aug – 20 Nov 2026'}</strong> (tracking
            paused over winter/spring 2026). Every drink matches identical alcohol unit servings.
          </p>
        </footer>
      </div>
    </div>
  );
}
