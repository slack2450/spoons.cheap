import { useEffect, useState } from 'react';
import type { Venue } from '../api/types';

import { useUserLocation } from '../hooks/useUserLocation';
import { Search } from '../Search';
import { LandingCarpetCard, LandingCarpetFloor } from './LandingCarpet';
import { useLandingCarpet } from './useLandingCarpet';
import { Brand } from './Brand';
import { ChristmasAmbience } from './ChristmasAmbience';
import { WrappedTicketArt } from './WrappedTicketArt';

import '../landing.css';

type LandingProps = {
  pubs: Venue[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (pub: Venue | null, via: 'nearest' | 'search') => void;
  onOpenWrapped: () => void;
};

export function Landing({ pubs, loading, error, onRetry, onSelect, onOpenWrapped }: LandingProps) {
  const location = useUserLocation();
  const [searchActive, setSearchActive] = useState(false);
  const [creditVisible, setCreditVisible] = useState(true);
  const carpet = useLandingCarpet();

  useEffect(() => {
    if (searchActive) {
      setCreditVisible(false);
      return;
    }

    const revealTimer = window.setTimeout(() => setCreditVisible(true), 600);
    return () => window.clearTimeout(revealTimer);
  }, [searchActive]);

  return (
    <section className="landing" data-search-active={searchActive}>
      <LandingCarpetFloor {...carpet} />
      <div className="landing-shade" aria-hidden="true" />
      <ChristmasAmbience />

      <div className="landing-column">
        <header className="landing-sign">
          <div className="landing-sign-face">
            <span className="landing-screws" aria-hidden="true"><i /><i /><i /><i /></span>
            <Brand component="h1" festive />
            <svg aria-hidden="true" className="landing-diamond" viewBox="0 0 107 9" fill="currentColor">
              <path d="M0 4.5 43 4v1zm107 0L64 4v1zM49 4.5 53.5 1l4.5 3.5L53.5 8z" />
            </svg>
          </div>
        </header>

        <div className="landing-receipt">
          <div className="landing-receipt-heading">
            <label htmlFor="pub-finder">Pub finder</label>
            <span className={location.coords ? 'nearest-heading' : undefined}>{location.coords ? 'Nearest first' : `${pubs.length || 776} pubs`}</span>
          </div>
          <Search
            location={location}
            options={pubs}
            loading={loading}
            value={null}
            onChange={onSelect}
            onOpen={() => setSearchActive(true)}
            onClose={() => setSearchActive(false)}
          />
          {error && (
            <div className="landing-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={onRetry}>Try again</button>
            </div>
          )}
        </div>

        <div className="landing-actions">
          <button className="landing-ticket" type="button" onClick={onOpenWrapped} aria-label="Spoons.cheap Wrapped 2026">
            <WrappedTicketArt />
          </button>

          <LandingCarpetCard {...carpet} />
        </div>
      </div>

      <footer className="landing-credit" data-animate={!searchActive && creditVisible} data-hidden={searchActive || !creditVisible}>
        Made with <span className="credit-beer">🍺</span> &amp; <span className="credit-heart">❤️</span> by Joss
      </footer>
    </section>
  );
}
