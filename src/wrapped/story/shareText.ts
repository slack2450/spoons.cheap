import {
  TIER_INFO,
  describeRankHeadline,
  formatGBP,
  formatPriceVsNormal,
  formatSignedPct,
} from '../helpers';
import type { WrappedPub } from '../types';

/** Deep link that reopens this pub's story. */
export function wrappedPubUrl(origin: string, pubRef: string): string {
  return `${origin}/wrapped/${pubRef}`;
}

/** Filename-safe pub name, e.g. "The Moon Under Water" -> "the-moon-under-water". */
export function pubSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** One-line caption sent with the native share sheet. */
export function buildShareCaption(pub: WrappedPub, totalPubs: number): string {
  const tier = TIER_INFO[pub.tier];
  return `${pub.name} (${pub.town}) got "${tier.label}" on Spoons Wrapped 2026: ${describeRankHeadline(pub, totalPubs)}.`;
}

/** Plain-text "receipt" summary copied to the clipboard for pasting into group chats. */
export function buildReceiptText(pub: WrappedPub, totalPubs: number, shareUrl: string): string {
  const tier = TIER_INFO[pub.tier];
  const lines = [
    `🍺 SPOONS WRAPPED 2026 · ${pub.name} (${pub.town})`,
    `🎭 ${tier.label}: ${formatPriceVsNormal(pub.index)}`,
    `🏆 ${describeRankHeadline(pub, totalPubs)}`,
    pub.yoyPct !== null ? `💸 Cost of living hit: ${formatSignedPct(pub.yoyPct)} over the last year` : '',
    `🍻 Pints under £2: ${pub.u2Count > 0 ? `${pub.u2Count} still alive (from ${formatGBP(pub.cheapestPint?.price)})` : 'None left 💀'}`,
    pub.roundCost !== null ? `🧾 4-pint round: ${formatGBP(pub.roundCost)}` : '',
    pub.cheaperNear ? `🚶 Walk ${pub.cheaperNear.walkMin} mins to ${pub.cheaperNear.name} to save ${pub.cheaperNear.pctDiff}%` : '',
    shareUrl,
  ].filter(Boolean);
  return lines.join('\n');
}
