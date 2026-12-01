import { pubProps, track, trackOnce, type Entry } from '../lib/analytics';
import './wrapped-story.css';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { computeRoadTrip, pickDefaultDrinkKey } from './helpers';
import { prefetchRoadTripRoutes, resolveRoadTrip } from './story/roadTripRoutes';
import { PintPourOverlay } from './story/PintPourOverlay';
import { SplitTheGOverlay } from './story/SplitTheGOverlay';
import { StoryBackdrop } from './story/StoryBackdrop';
import { StoryFooter, StoryHeader } from './story/StoryChrome';
import { TICKET_SPRING, useStoryReducedMotion } from './story/motion';
import { buildSlideList, themeForSlide } from './story/slideDeck';
import { BangSlide } from './story/slides/BangSlide';
import { CarpetSlide, NoCarpetSlide } from './story/slides/CarpetSlide';
import { CharitySlide } from './story/slides/CharitySlide';
import { CheapSlide } from './story/slides/CheapSlide';
import { CostSlide } from './story/slides/CostSlide';
import { CoverSlide } from './story/slides/CoverSlide';
import { NationwideSlide } from './story/slides/NationwideSlide';
import { RarestSlide } from './story/slides/RarestSlide';
import { ReceiptSlide } from './story/slides/ReceiptSlide';
import { RoadTripSlide } from './story/slides/RoadTripSlide';
import { ShareSlide } from './story/slides/ShareSlide';
import { ShiftsSlide } from './story/slides/ShiftsSlide';
import { VerdictSlide } from './story/slides/VerdictSlide';
import { VibeSlide } from './story/slides/VibeSlide';
import { WalkSlide } from './story/slides/WalkSlide';
import { useSplitTheG } from './story/splitTheG';
import type { BargainTab, LatLng, ShareBackground } from './story/types';
import { useDocumentThemeColors } from './story/useDocumentThemeColors';
import { useShareActions } from './story/useShareActions';
import type { BestDrinkCategory, WrappedDataset, WrappedPub } from './types';

/** Horizontal swipe distance (px) that counts as a slide change. */
const SWIPE_THRESHOLD_PX = 42;

/** Taps in the left 30% of the frame go back; taps anywhere else advance. */
const TAP_BACK_ZONE = 0.3;

/**
 * Full-screen, tap-through "Wrapped" story for one pub.
 *
 * This component owns navigation (tap, swipe, keyboard, progress bar) and the UI state that must
 * outlive a single slide. Everything visual lives in ./story: the slide list and colours in
 * slideDeck.ts, the backdrop and chrome around the slides, and one component per slide in slides/.
 */
export function WrappedStory({
  pub,
  data,
  entry,
  drinkKey,
  onSelectPubRef,
  onChangePub,
  onOpenExplore,
}: {
  pub: WrappedPub;
  data: WrappedDataset;
  entry: Entry;
  drinkKey: string;
  onSelectPubRef: (ref: string) => void;
  onChangePub: () => void;
  onOpenExplore: () => void;
}) {
  const [run] = useState(() => ({ id: crypto.randomUUID(), started: Date.now() }));
  const reduced = useStoryReducedMotion();
  const [atlas, setAtlas] = useState<Awaited<ReturnType<typeof prefetchRoadTripRoutes>>>(null);
  useEffect(() => {
    let active = true;
    void prefetchRoadTripRoutes().then(routes => { if (active) setAtlas(routes); });
    return () => { active = false; };
  }, []);
  const bourtree = data.pubs.find((p) => p.ref === '6327');
  // The road trip starts from the visitor's GPS fix when we have one, otherwise from the pub itself.
  const origin: LatLng | null =
    pub.lat !== null && pub.lng !== null ? { lat: pub.lat, lng: pub.lng } : null;
  const roadTrip = origin && bourtree ? computeRoadTrip(origin.lat, origin.lng, pub, bourtree) : null;

  const slides = buildSlideList(pub, roadTrip !== null);
  const totalSlides = slides.length;

  const [slide, setSlide] = useState(0);
  const [pour, setPour] = useState<{ started: number; target: number } | null>(null);
  const [direction, setDirection] = useState(1);
  // Per-slide UI state is kept here (not in the slides) so it survives navigating away and back.
  const [bargainTab, setBargainTab] = useState<BargainTab>('u2');
  const [bangCat, setBangCat] = useState<BestDrinkCategory>('beer');
  const [inspectingCarpet, setInspectingCarpet] = useState(false);
  const [shareBg, setShareBg] = useState<ShareBackground>(() => (pub.carpet ? 'carpet' : 'classic'));
  const touchStartX = useRef<number | null>(null);

  const { open: splitGOpen, openFromTap: openSplitTheG, close: closeSplitTheG } = useSplitTheG(run.id);

  const safeSlide = Math.min(slide, totalSlides - 1);
  const currentKind = slides[safeSlide];
  useEffect(() => {
    if (pour) return;
    const common = { run_id: run.id, ...pubProps(pub) };
    trackOnce(run.id, 'wrapped_story_started', { ...common, entry, slide_count: totalSlides });
    trackOnce(run.id + ':' + currentKind, 'wrapped_slide_viewed', { ...common, slide_kind: currentKind, slide_index: safeSlide + 1, slide_count: totalSlides });
    if (currentKind === 'share') trackOnce(run.id + ':completed', 'wrapped_story_completed', { ...common, duration_s: (Date.now() - run.started) / 1000 });
  }, [currentKind, entry, pour, pub, run, safeSlide, totalSlides]);
  function interaction(control: string, value: string | boolean) {
    track('wrapped_interaction', { run_id: run.id, slide_kind: currentKind, control, value });
  }
  const theme = themeForSlide(currentKind, pub);
  useDocumentThemeColors(theme.topHex, theme.bottomHex);

  const activeDrink = data.iconicDrinks.find((d) => d.key === pickDefaultDrinkKey(pub, drinkKey));
  const shareActions = useShareActions({ pub, data, drink: activeDrink, background: shareBg });

  // The story stays mounted when the pub changes (e.g. via the walk slide), so start it over.
  useEffect(() => {
    setPour(null);
    setSlide(0);
    setDirection(1);
    setBargainTab('u2');
    setBangCat('beer');
    setInspectingCarpet(false);
    setShareBg(pub.carpet ? 'carpet' : 'classic');
  }, [pub.ref, pub.carpet]);

  useEffect(() => {
    if (currentKind !== 'carpet' && inspectingCarpet) {
      setInspectingCarpet(false);
    }
  }, [currentKind, inspectingCarpet]);

  const revealTarget = useCallback(() => {
    if (pour) setSlide(pour.target);
  }, [pour]);
  const finishPour = useCallback(() => {
    revealTarget();
    setPour(null);
  }, [revealTarget]);

  useEffect(() => {
    if (reduced && pour) finishPour();
  }, [reduced, pour, finishPour]);

  const goTo = useCallback((next: number, allowPour = true) => {
    if (pour) { finishPour(); return; }
    const target = Math.max(0, Math.min(totalSlides - 1, next));
    if (allowPour && currentKind === 'vibe' && target === safeSlide + 1 && !reduced) {
      setDirection(0);
      setPour({ started: performance.now(), target });
      return;
    }
    setDirection(target >= safeSlide ? 1 : -1);
    setSlide(target);
  }, [pour, finishPour, totalSlides, currentKind, safeSlide, reduced]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (document.querySelector('dialog.ws-menu-deck[open]')) return;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (pour) {
        e.preventDefault();
        finishPour();
        return;
      }
      if (e.key === 'Escape' && splitGOpen) {
        closeSplitTheG();
        return;
      }
      if (splitGOpen || (e.key === ' ' && target?.closest('button, a'))) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goTo(safeSlide + 1);
      } else if (e.key === 'ArrowLeft') {
        goTo(safeSlide - 1);
      } else if (e.key === 'Escape') {
        onChangePub();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeSplitTheG, onChangePub, splitGOpen, goTo, safeSlide, pour, finishPour]);

  function handleStageClick(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('button, a, input')) return;
    if (currentKind === 'carpet' && inspectingCarpet) {
      setInspectingCarpet(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < TAP_BACK_ZONE) goTo(safeSlide - 1);
    else goTo(safeSlide + 1);
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return;
    if (e.cancelable) e.preventDefault();
    if (dx < 0) goTo(safeSlide + 1);
    else goTo(safeSlide - 1);
  }

  function renderSlide() {
    switch (currentKind) {
      case 'cover':
        return <CoverSlide pub={pub} />;
      case 'verdict':
        return <VerdictSlide pub={pub} meta={data.meta} />;
      case 'vibe':
        return <VibeSlide pub={pub} started={pour?.started ?? null} />;
      case 'carpet':
        if (pub.carpet) {
          return (
            <CarpetSlide
              pubRef={pub.ref}
              carpet={pub.carpet}
              inspecting={inspectingCarpet}
              onInspectingChange={value => { if (value !== inspectingCarpet) interaction('carpet_inspect', value); setInspectingCarpet(value); }}
              downloadingWallpaper={shareActions.downloadingWallpaper}
              onDownloadWallpaper={shareActions.downloadWallpaper}
            />
          );
        }
        return pub.noCarpet ? <NoCarpetSlide pub={pub} meta={data.meta} /> : null;
      case 'cheap':
        return <CheapSlide pub={pub} meta={data.meta} tab={bargainTab} onTabChange={value => { if (value !== bargainTab) interaction('bargain_tab', value); setBargainTab(value); }} />;
      case 'cost':
        return <CostSlide pub={pub} meta={data.meta} />;
      case 'receipt':
        return (
          <ReceiptSlide
            pub={pub}
            roundSummary={data.roundSummary}
            fallbackPrice={activeDrink ? pub.drinks[activeDrink.key] : undefined}
          />
        );
      case 'bang':
        return <BangSlide pub={pub} category={bangCat} onCategoryChange={value => { if (value !== bangCat) interaction('bang_category', value); setBangCat(value); }} />;
      case 'rarest':
        return pub.rarest ? <RarestSlide runId={run.id} drinkPubCounts={data.drinkPubCounts} iconicDrinks={data.iconicDrinks} pub={pub} rarest={pub.rarest} totalPubs={data.meta.pubCount} /> : null;
      case 'walk':
        return <WalkSlide pub={pub} onSelectPubRef={onSelectPubRef} />;
      case 'roadtrip':
        return roadTrip && origin ? (
          <RoadTripSlide onMathsOpen={() => interaction('beer_mat_maths', true)} pub={pub} roadTrip={resolveRoadTrip(pub, origin, false, data.pubs, roadTrip, atlas)} origin={origin} fromGps={false} />
        ) : null;
      case 'nationwide':
        return <NationwideSlide meta={data.meta} />;
      case 'shifts':
        return <ShiftsSlide />;
      case 'charity':
        return <CharitySlide pub={pub} />;
      case 'share':
        return (
          <ShareSlide
            pub={pub}
            background={shareBg}
            onBackgroundChange={setShareBg}
            actions={shareActions}
            onOpenExplore={onOpenExplore}
          />
        );
    }
  }

  return (
    <div
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden sm:bg-[#06100c] sm:p-6"
      style={{ backgroundColor: theme.bottomHex }}
    >
      {/* Ambient blurred glow on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden opacity-35 blur-[120px] transition-colors duration-500 motion-reduce:transition-none sm:block"
        style={{ background: `radial-gradient(circle at 50% 45%, ${theme.ambient}, transparent 65%)` }}
      />

      {/* Story frame: full-bleed on mobile, a 9:16 card on desktop */}
      <div
        onClickCapture={pour ? (e) => { e.stopPropagation(); finishPour(); } : undefined}
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        data-slide={currentKind}
        data-admiring={currentKind === 'carpet' && inspectingCarpet || undefined}
        data-light={theme.isLight || undefined}
        className={`wrapped-frame bg-gradient-to-br ${theme.bg}`}
      >
        <StoryBackdrop
          kind={currentKind}
          pub={pub}
          shareBackground={shareBg}
          inspectingCarpet={inspectingCarpet}
        />

        <StoryHeader
          pub={pub}
          slides={slides}
          activeIndex={safeSlide}
          onGoTo={(index) => goTo(index, false)}
          onOpenSplitTheG={openSplitTheG}
          onChangePub={onChangePub}
        />

        <div className="ws-stage">
          <AnimatePresence mode="wait" initial={false} custom={currentKind === 'receipt' ? 0 : direction}>
            <motion.div
              key={`${pub.ref}-${currentKind}`}
              custom={direction}
              variants={{
                leave: (dir: number) => ({ opacity: 0, x: reduced ? 0 : -dir * 25, transition: { duration: reduced || dir === 0 ? 0 : 0.09 } }),
              }}
              initial={reduced || direction === 0 ? false : { opacity: 0.5, x: direction * 44, scale: 0.986 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit="leave"
              transition={reduced ? { duration: 0 } : { ...TICKET_SPRING, opacity: { duration: 0.12 } }}
              className="ws-content"
            >
              {renderSlide()}
            </motion.div>
          </AnimatePresence>
        </div>

        {pour && <PintPourOverlay started={pour.started} onCovered={revealTarget} onDone={finishPour} />}
        <StoryFooter activeIndex={safeSlide} totalSlides={totalSlides} onGoTo={goTo} />
      </div>

      <SplitTheGOverlay open={splitGOpen} pub={pub} onClose={closeSplitTheG} />
    </div>
  );
}
