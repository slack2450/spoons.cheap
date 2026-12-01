import { pubProps, track, trackPageview } from './lib/analytics';
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Venue } from './api/types';

import { Landing } from './components/Landing';
import { PubHeader } from './components/PubHeader';
import { useLandingViewport } from './hooks/useLandingViewport';
import { useVenues } from './hooks/useVenues';
import SearchResults from './SearchResults';
import { carpetTileUrl, floorTileUrl, spoonsCarpetsUrl } from './wrapped/carpetHelpers';

import './pub-menu.css';

const CARPET_FREE_REFS = new Set(['5340', '6428', '6491', '6907', '7609', '7649', '7905', '7923']);

function pubBackdropTileUrl(venueRef: number): string {
  const ref = String(venueRef);
  return CARPET_FREE_REFS.has(ref) ? floorTileUrl(ref) : carpetTileUrl(ref);
}

const WrappedPage = lazy(() =>
  import('./wrapped/WrappedPage').then((mod) => ({ default: mod.WrappedPage })),
);

function parseWrappedRoute(pathname: string): { active: boolean; pubRef: string | null } {
  const match = /^\/wrapped(?:\/([0-9]+))?\/?$/i.exec(pathname);
  if (!match) return { active: false, pubRef: null };
  return { active: true, pubRef: match[1] ?? null };
}

function DrinkFinderLayout({ landing, children }: { landing: boolean; children: ReactNode }) {
  useLandingViewport(landing);
  return (
    <main className={`relative w-full ${landing ? 'h-full min-h-0' : 'min-h-screen overflow-y-clip'}`}>
      {children}
    </main>
  );
}

function App() {
  const [pub, setPub] = useState<Venue | null>(null);
  const [wrappedRoute, setWrappedRoute] = useState(() => parseWrappedRoute(window.location.pathname));
  const { venues: pubs, error: pubsError, loading: pubsLoading, retry: retryPubs } = useVenues(!wrappedRoute.active);

  useEffect(() => {
    trackPageview(window.location.pathname);
    function handlePopState() {
      trackPageview(window.location.pathname);
      setWrappedRoute(parseWrappedRoute(window.location.pathname));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title = wrappedRoute.active ? 'Spoons Wrapped 2026 · Spoons.Cheap' : 'Spoons.Cheap';
  }, [wrappedRoute.active]);

  const openWrapped = useCallback((pubRef?: string | null) => {
    const nextPath = pubRef ? `/wrapped/${pubRef}` : '/wrapped';
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
      trackPageview(nextPath);
    }
    track('wrapped_cta_clicked', { source: pubRef ? 'pub_header' : 'home_ticket' });
    setWrappedRoute({ active: true, pubRef: pubRef ?? null });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const syncWrappedPub = useCallback((pubRef: string | null) => {
    const nextPath = pubRef ? `/wrapped/${pubRef}` : '/wrapped';
    if (window.location.pathname !== nextPath) {
      window.history.replaceState(null, '', nextPath);
    }
  }, []);

  const exitWrapped = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
      trackPageview('/');
    }
    setWrappedRoute({ active: false, pubRef: null });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (wrappedRoute.active) {
    return (
      <main className="min-h-dvh w-full">
        <Suspense
          fallback={
            <div className="grid min-h-dvh place-items-center bg-[#0a1913] text-sm font-semibold text-cream/75">
              Loading Spoons Wrapped 2026…
            </div>
          }
        >
          <WrappedPage
            initialPubRef={wrappedRoute.pubRef}
            onExit={exitWrapped}
            onPubChange={syncWrappedPub}
          />
        </Suspense>
      </main>
    );
  }

  const pubTileUrl = pub ? pubBackdropTileUrl(pub.venueRef) : null;

  return (
    <DrinkFinderLayout landing={!pub}>
      {pubTileUrl && <div aria-hidden="true" className="pub-floor pub-floor-arrive fixed inset-0" style={{ backgroundImage: `url("${pubTileUrl}")` }} />}
      {!pub && (
        <Landing
          pubs={pubs}
          loading={pubsLoading}
          error={pubsError}
          onRetry={retryPubs}
          onSelect={(selected, via) => {
            if (selected) track('pub_selected', { ...pubProps(selected), via });
            setPub(selected);
          }}
          onOpenWrapped={() => openWrapped(null)}
        />
      )}
      {pub && pubTileUrl && (
        <div className="pub-layout">
          <PubHeader
            pub={pub}
            floorUrl={pubTileUrl}
            onClose={() => setPub(null)}
            onOpenWrapped={() => openWrapped(String(pub.venueRef))}
          />
          <SearchResults key={pub.venueRef} pub={pub} />
          <footer className="pub-footer">
            <a className="pub-pill" href={spoonsCarpetsUrl(String(pub.venueRef))}>Floor pattern · spoonscarpets.com</a>
            <span className="pub-pill">Made with 🍺 &amp; ❤️ by Joss</span>
          </footer>
        </div>
      )}
    </DrinkFinderLayout>
  );
}

export default App;
