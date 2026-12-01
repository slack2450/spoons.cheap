/** Every slide the story can show. Which ones a pub actually gets is decided by `buildSlideList`. */
export type SlideKind =
  | 'cover'
  | 'verdict'
  | 'vibe'
  | 'carpet'
  | 'cheap'
  | 'cost'
  | 'receipt'
  | 'bang'
  | 'rarest'
  | 'roadtrip'
  | 'nationwide'
  | 'shifts'
  | 'walk'
  | 'charity'
  | 'share';

export type SlideTheme = {
  /** Tailwind gradient stops for the story frame. */
  bg: string;
  /** Solid colour behind the iOS status bar (`<meta name="theme-color">`). */
  topHex: string;
  /** Solid colour behind the iOS home-indicator safe area (page background). */
  bottomHex: string;
  /** Glow colour behind the 9:16 frame on desktop. */
  ambient: string;
  /** Light slides need dark chrome (progress bar, title, footer). */
  isLight?: boolean;
};

/** Tabs on the "What's Still Cheap Here" slide. */
export type BargainTab = 'u2' | 'u3' | 'u4';

/** Share card background: the pub's own carpet, or the classic green poster. */
export type ShareBackground = 'carpet' | 'classic';

export type LatLng = { lat: number; lng: number };
