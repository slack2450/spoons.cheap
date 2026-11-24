import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { computeRoadTrip, pickDefaultDrinkKey } from './helpers';
import { SplitTheGOverlay } from './story/SplitTheGOverlay';
import { StoryBackdrop } from './story/StoryBackdrop';
import { StoryFooter, StoryHeader } from './story/StoryChrome';
import { STORY_EASE } from './story/motion';
import { buildSlideList, themeForSlide } from './story/slideDeck';
import { BangSlide } from './story/slides/BangSlide';
import { CarpetSlide, NoCarpetSlide } from './story/slides/CarpetSlide';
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
  drinkKey,
  userCoords,
  onSelectPubRef,
  onChangePub,
  onOpenExplore,
}: {
  pub: WrappedPub;
  data: WrappedDataset;
  drinkKey: string;
  userCoords?: LatLng | null;
  onSelectPubRef: (ref: string) => void;
  onChangePub: () => void;
  onOpenExplore: () => void;
}) {
  const cheapestPub = data.pubs.find((p) => p.rank === 1) ?? data.pubs[0];
  // The road trip starts from the visitor's GPS fix when we have one, otherwise from the pub itself.
  const origin: LatLng | null =
    userCoords ?? (pub.lat !== null && pub.lng !== null ? { lat: pub.lat, lng: pub.lng } : null);
  const roadTrip = origin && cheapestPub ? computeRoadTrip(origin.lat, origin.lng, pub, cheapestPub) : null;

  const slides = buildSlideList(pub, roadTrip !== null);
  const totalSlides = slides.length;

  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  // Per-slide UI state is kept here (not in the slides) so it survives navigating away and back.
  const [bargainTab, setBargainTab] = useState<BargainTab>('u2');
  const [bangCat, setBangCat] = useState<BestDrinkCategory>('beer');
  const [inspectingCarpet, setInspectingCarpet] = useState(false);
  const [shareBg, setShareBg] = useState<ShareBackground>(() => (pub.carpet ? 'carpet' : 'classic'));
  const touchStartX = useRef<number | null>(null);

  const { open: splitGOpen, openFromTap: openSplitTheG, close: closeSplitTheG } = useSplitTheG();

  const safeSlide = Math.min(slide, totalSlides - 1);
  const currentKind = slides[safeSlide];
  const theme = themeForSlide(currentKind, pub);
  useDocumentThemeColors(theme.topHex, theme.bottomHex);

  const activeDrink = data.iconicDrinks.find((d) => d.key === pickDefaultDrinkKey(pub, drinkKey));
  const shareActions = useShareActions({ pub, data, drink: activeDrink, background: shareBg });

  // The story stays mounted when the pub changes (e.g. via the walk slide), so start it over.
  useEffect(() => {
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

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'Escape' && splitGOpen) {
        closeSplitTheG();
        return;
      }
      if (splitGOpen) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setDirection(1);
        setSlide((s) => Math.min(totalSlides - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setSlide((s) => Math.max(0, s - 1));
      } else if (e.key === 'Escape') {
        onChangePub();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeSplitTheG, onChangePub, splitGOpen, totalSlides]);

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, next));
    setDirection(clamped >= safeSlide ? 1 : -1);
    setSlide(clamped);
  }

  function handleStageClick(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('button, a, input')) return;
    if (currentKind === 'carpet' && inspectingCarpet) {
      setInspectingCarpet(false);
      return;
    }
    if (safeSlide === totalSlides - 1) return;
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
        return <VibeSlide pub={pub} />;
      case 'carpet':
        if (pub.carpet) {
          return (
            <CarpetSlide
              pubRef={pub.ref}
              carpet={pub.carpet}
              inspecting={inspectingCarpet}
              onInspectingChange={setInspectingCarpet}
              downloadingWallpaper={shareActions.downloadingWallpaper}
              onDownloadWallpaper={shareActions.downloadWallpaper}
            />
          );
        }
        return pub.noCarpet ? <NoCarpetSlide pub={pub} meta={data.meta} /> : null;
      case 'cheap':
        return <CheapSlide pub={pub} tab={bargainTab} onTabChange={setBargainTab} />;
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
        return <BangSlide pub={pub} category={bangCat} onCategoryChange={setBangCat} />;
      case 'rarest':
        return pub.rarest ? <RarestSlide pub={pub} rarest={pub.rarest} totalPubs={data.meta.pubCount} /> : null;
      case 'walk':
        return <WalkSlide pub={pub} onSelectPubRef={onSelectPubRef} />;
      case 'roadtrip':
        return roadTrip && origin ? (
          <RoadTripSlide pub={pub} roadTrip={roadTrip} origin={origin} fromGps={Boolean(userCoords)} />
        ) : null;
      case 'nationwide':
        return <NationwideSlide meta={data.meta} />;
      case 'shifts':
        return <ShiftsSlide />;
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
        className="pointer-events-none fixed inset-0 hidden opacity-35 blur-[120px] transition-colors duration-500 sm:block"
        style={{ background: `radial-gradient(circle at 50% 45%, ${theme.ambient}, transparent 65%)` }}
      />

      {/* Story frame: full-bleed on mobile, a 9:16 card on desktop */}
      <div
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative z-10 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-gradient-to-b transition-colors duration-500 select-none sm:h-[min(820px,92dvh)] sm:min-h-0 sm:max-w-[430px] sm:rounded-[2.25rem] sm:border sm:border-white/15 sm:shadow-[0_32px_100px_rgba(0,0,0,0.65)] ${theme.bg}`}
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
          isLight={Boolean(theme.isLight)}
          onGoTo={goTo}
          onOpenSplitTheG={openSplitTheG}
          onChangePub={onChangePub}
        />

        <div className="relative z-10 flex flex-1 flex-col justify-center px-6 py-5 sm:px-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${pub.ref}-${currentKind}`}
              initial={{ opacity: 0, x: direction * 26, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -direction * 26, scale: 0.985 }}
              transition={{ duration: 0.24, ease: STORY_EASE }}
              className="w-full"
            >
              {renderSlide()}
            </motion.div>
          </AnimatePresence>
        </div>

        <StoryFooter activeIndex={safeSlide} totalSlides={totalSlides} isLight={Boolean(theme.isLight)} onGoTo={goTo} />
      </div>

      <SplitTheGOverlay open={splitGOpen} pub={pub} onClose={closeSplitTheG} />
    </div>
  );
}
