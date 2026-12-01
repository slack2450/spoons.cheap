import { StoryTabs } from '../StoryTabs';
import { TIER_INFO, formatGBP, formatPriceVsNormal, formatRankBadge, formatSignedGBP, formatSignedPct } from '../../helpers';
import type { WrappedPub } from '../../types';
import type { ShareBackground } from '../types';
import type { ShareActions } from '../useShareActions';

function ActionIcon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

/**
 * Final slide: an on-screen preview of the share card plus download / share / copy actions.
 * The downloadable PNG itself is drawn separately in shareCardCanvas.ts.
 */
export function ShareSlide({
  pub,
  background,
  onBackgroundChange,
  actions,
  onOpenExplore,
}: {
  pub: WrappedPub;
  background: ShareBackground;
  onBackgroundChange: (background: ShareBackground) => void;
  actions: ShareActions;
  onOpenExplore: () => void;
}) {
  const tier = TIER_INFO[pub.tier];
  const rankBadge = formatRankBadge(pub);

  return (
    <div className="ws-stack ws-share">
      <section className="ws-share-card">
        <div className="ws-label">Spoons Wrapped 2026</div>
        <div className="ws-share-tier">{tier.label}</div>
        <h2 className="ws-pub-name" data-long={pub.name.length > 24}>{pub.name}</h2>
        <div className="ws-share-town">{pub.town}</div>
        <div className="ws-share-rank">
          <strong className="ws-display">{rankBadge.primary}</strong>
          <span>{rankBadge.caption}</span>
        </div>
        <dl className="ws-share-stats">
          <div><dt>4-Pint Round</dt><dd>{formatGBP(pub.roundCost)}</dd></div>
          <div><dt>Pints Under £2</dt><dd>{pub.u2Count || 'None'} <small>{pub.u2Count ? 'still alive' : 'left'}</small></dd></div>
          <div><dt>Cost of Living</dt><dd>{typeof pub.roundDiff === 'number'
            ? <>{formatSignedGBP(pub.roundDiff)} <small>/ round</small></>
            : formatSignedPct(pub.yoyPct)}</dd></div>
        </dl>
        <footer className="ws-share-credit">
          <span className="ws-brand">Spoons.cheap/wrapped</span>
          <span>{pub.carpet && background === 'carpet' ? '1 of 1 Carpet' : formatPriceVsNormal(pub.index)}</span>
        </footer>
      </section>

      {pub.carpet && (
        <StoryTabs label="Card background" value={background} onChange={onBackgroundChange}
          options={[{ id: 'carpet', label: 'Carpet' }, { id: 'classic', label: 'Classic' }]} />
      )}

      <div className="ws-share-dock">
        <button type="button" className="ws-action" disabled={actions.sharing || actions.downloading}
          onClick={actions.shareToStory} aria-live="polite" data-confirmed={Boolean(actions.shareFeedback)}>
          <ActionIcon path="M12 15V3m-4 4 4-4 4 4M6 10H4v11h16V10h-2" />
          {actions.sharing ? 'Preparing story…' : actions.shareFeedback || 'Share to Story'}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="ws-action ws-secondary" disabled={actions.sharing || actions.downloading}
            onClick={actions.downloadStoryPng} aria-live="polite" data-confirmed={Boolean(actions.pngFeedback)}>
            <ActionIcon path="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5" />
            {actions.downloading ? 'Saving…' : actions.pngFeedback || 'Save Image'}
          </button>
          <button type="button" className="ws-action ws-secondary"
            onClick={actions.copyLink} aria-live="polite" data-confirmed={Boolean(actions.linkFeedback)}>
            <ActionIcon path="m10 14 4-4m-6 2-2 2a4 4 0 0 0 6 6l3-3m1-5 2-2a4 4 0 0 0-6-6L9 7" />
            {actions.linkFeedback || 'Copy Link'}
          </button>
        </div>
        <button type="button" onClick={onOpenExplore} className="ws-link">
          Explore UK Map, City Rivalries &amp; Spoons Battle →
        </button>
      </div>
    </div>
  );
}
