import { track } from './lib/analytics';
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Venue } from './api/types';

import { formatMiles, venuesByDistance } from './lib/distance';
import type { useUserLocation } from './hooks/useUserLocation';

type SearchProps = {
  location: ReturnType<typeof useUserLocation>;
  options: Venue[];
  loading: boolean;
  value: Venue | null;
  onChange: (pub: Venue | null, via: 'nearest' | 'search') => void;
  onOpen?: () => void;
  onClose?: () => void;
};

function locationFor(pub: Venue): string {
  return pub.address.town || pub.address.county || 'United Kingdom';
}

function OpenStateBridge({ open, onOpen, onClose }: { open: boolean; onOpen?: () => void; onClose?: () => void }) {
  useEffect(() => {
    if (open) onOpen?.();
    else onClose?.();
  }, [onClose, onOpen, open]);

  return null;
}

export function Search({ location, options, loading, value, onChange, onOpen, onClose }: SearchProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [keyboardNavigation, setKeyboardNavigation] = useState(false);

  const input = useRef<HTMLInputElement>(null);
  const ranked = useMemo(() => venuesByDistance(options, location.coords), [location.coords, options]);
  const locating = location.status === 'locating';

  async function showNearest() {
    if (location.coords) input.current?.focus();
    const result = await location.requestLocation();
    track('location_requested', { surface: 'home', result });
    if (result === 'granted' && !location.coords) input.current?.focus();
  }

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const matches = normalizedQuery
      ? ranked.filter(({ pub }) => `${pub.name} ${locationFor(pub)}`.toLocaleLowerCase().includes(normalizedQuery))
      : ranked;
    return matches.slice(0, 100);
  }, [ranked, query]);

  return (
    <Combobox
      immediate
      nullable
      value={value}
      onChange={(selected: Venue | null) => onChange(selected, !query.trim() && location.coords ? 'nearest' : 'search')}
      onClose={() => {
        setQuery('');
        setKeyboardNavigation(false);
        onClose?.();
      }}
    >
      {({ open }) => (
        <div className="landing-search">
          <OpenStateBridge open={open} onOpen={onOpen} />
          <div className="landing-field" data-active={!!location.coords} data-locating={locating}>
            <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center" aria-hidden="true">
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </span>
            <ComboboxInput
              ref={input}
              id="pub-finder"
              aria-label="Search by pub name or town"
              placeholder="Search pub or town…"
              displayValue={(pub: Venue | null) => pub ? `${pub.name}, ${locationFor(pub)}` : ''}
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
            <button type="button" className="near-button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => void showNearest()}
              aria-label={location.coords ? 'Show nearest pubs' : undefined} aria-busy={locating} disabled={locating}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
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
              {loading && <div className="landing-search-status" role="status">Loading pubs…</div>}
              {!loading && filteredOptions.length === 0 && <div className="landing-search-status">No matching pubs found</div>}
              {!loading && filteredOptions.map(({ pub, miles }) => (
                <ComboboxOption
                  key={pub.id}
                  value={pub}
                  onPointerMove={() => setKeyboardNavigation(false)}
                  className={({ focus }) => `landing-option ${focus && keyboardNavigation ? 'is-focused' : ''}`}
                >
                  <span className="flex min-w-0 flex-col">
                    <strong className="truncate font-semibold">{pub.name}</strong>
                    <small className="mt-0.5 truncate text-[#56624e]">{locationFor(pub)}</small>
                  </span>
                  {miles !== null && <span className="pub-distance">{formatMiles(miles)}</span>}
                </ComboboxOption>
              ))}
            </ComboboxOptions>
          </div>
        </div>
      )}
    </Combobox>
  );
}
