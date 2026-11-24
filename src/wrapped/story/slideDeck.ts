import { pickCarpetAccent, pickCarpetDark } from '../carpetHelpers';
import type { WrappedPub } from '../types';
import type { SlideKind, SlideTheme } from './types';

/** Ordered slides for one pub. Optional slides only appear when the pub has the data for them. */
export function buildSlideList(pub: WrappedPub, hasRoadTrip: boolean): SlideKind[] {
  const slides: SlideKind[] = ['cover', 'verdict', 'vibe'];
  if (pub.carpet || pub.noCarpet) slides.push('carpet');
  slides.push('cheap', 'cost', 'receipt', 'bang');
  if (pub.rarest) slides.push('rarest');
  if (pub.cheaperNear || pub.pricierNear) slides.push('walk');
  if (hasRoadTrip) slides.push('roadtrip');
  slides.push('nationwide', 'shifts', 'share');
  return slides;
}

export function themeForSlide(kind: SlideKind, pub: WrappedPub): SlideTheme {
  switch (kind) {
    case 'cover':
      return { bg: 'from-[#163826] via-[#0e2219] to-[#08140f]', topHex: '#163826', bottomHex: '#08140f', ambient: '#d9ff4f' };
    case 'verdict':
      return { bg: 'from-[#d9ff4f] via-[#cef542] to-[#b9e82c]', topHex: '#d9ff4f', bottomHex: '#b9e82c', ambient: '#d9ff4f', isLight: true };
    case 'vibe':
      return { bg: 'from-[#f8f3e8] via-[#f2ead9] to-[#e7dcc6]', topHex: '#f8f3e8', bottomHex: '#e7dcc6', ambient: '#fbbf24', isLight: true };
    case 'carpet': {
      if (pub.noCarpet && !pub.carpet) {
        return { bg: 'from-[#2c1c12] via-[#1c120c] to-[#110b07]', topHex: '#2c1c12', bottomHex: '#110b07', ambient: '#f59e0b' };
      }
      // The carpet fills the frame, so the system bars take a deep tone from the carpet's own palette.
      const dark = pickCarpetDark(pub.carpet?.colors, '#0b1812');
      const accent = pickCarpetAccent(pub.carpet?.colors, '#d9ff4f');
      return { bg: 'from-[#0b1812] via-[#09130f] to-[#060d0a]', topHex: dark, bottomHex: dark, ambient: accent };
    }
    case 'cheap':
      return pub.sub2
        ? { bg: 'from-[#0d9488] via-[#0f766e] to-[#063a37]', topHex: '#0d9488', bottomHex: '#063a37', ambient: '#2dd4bf' }
        : { bg: 'from-[#e54826] via-[#b82914] to-[#4a0d07]', topHex: '#e54826', bottomHex: '#4a0d07', ambient: '#ff6b4a' };
    case 'cost':
      return { bg: 'from-[#2e1452] via-[#1b0c33] to-[#0d0619]', topHex: '#2e1452', bottomHex: '#0d0619', ambient: '#c084fc' };
    case 'receipt':
      return { bg: 'from-[#fbbf24] via-[#f59e0b] to-[#d97706]', topHex: '#fbbf24', bottomHex: '#d97706', ambient: '#fbbf24', isLight: true };
    case 'bang':
      return { bg: 'from-[#132f23] via-[#0c2018] to-[#06110c]', topHex: '#132f23', bottomHex: '#06110c', ambient: '#d9ff4f' };
    case 'rarest':
      return { bg: 'from-[#231245] via-[#150b2b] to-[#080412]', topHex: '#231245', bottomHex: '#080412', ambient: '#fbbf24' };
    case 'roadtrip':
      return { bg: 'from-[#0c2536] via-[#081a27] to-[#040e16]', topHex: '#0c2536', bottomHex: '#040e16', ambient: '#38bdf8' };
    case 'nationwide':
      return { bg: 'from-[#1d4ed8] via-[#153699] to-[#0b1b4d]', topHex: '#1d4ed8', bottomHex: '#0b1b4d', ambient: '#60a5fa' };
    case 'shifts':
      return { bg: 'from-[#e11d74] via-[#a31253] to-[#4a0625]', topHex: '#e11d74', bottomHex: '#4a0625', ambient: '#f472b6' };
    case 'walk':
      return { bg: 'from-[#0f2938] via-[#0a1c29] to-[#051018]', topHex: '#0f2938', bottomHex: '#051018', ambient: '#38bdf8' };
    case 'share':
      return { bg: 'from-[#163826] via-[#0d2119] to-[#07120e]', topHex: '#163826', bottomHex: '#07120e', ambient: '#d9ff4f' };
  }
}
