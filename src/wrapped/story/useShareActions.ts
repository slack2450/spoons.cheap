import { pubProps, track } from '../../lib/analytics';
import { useEffect, useState } from 'react';
import { exportCarpetWallpaperBlob, exportShareCardBlob } from '../shareCardCanvas';
import type { IconicDrink, WrappedDataset, WrappedPub } from '../types';
import { pubSlug, wrappedPubUrl } from './shareText';
import type { ShareBackground } from './types';

/** How long the "Copied ✓" confirmation stays on a button. */
const ACTION_FLASH_MS = 2400;

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function useActionFeedback(pubRef: string) {
  const [notice, setNotice] = useState<{ ref: string; text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), ACTION_FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);
  return [notice?.ref === pubRef ? notice.text : '', (text: string) => setNotice({ ref: pubRef, text })] as const;
}

/**
 * Download / share / copy actions for the story, plus their button states. The state lives in
 * WrappedStory (not the share slide) so an in-flight render survives flicking between slides.
 */
export function useShareActions({
  pub,
  data,
  drink,
  background,
}: {
  pub: WrappedPub;
  data: WrappedDataset;
  /** The visitor's "usual" drink, featured on the share card when the pub stocks it. */
  drink: IconicDrink | undefined;
  background: ShareBackground;
}) {
  const [downloading, setDownloading] = useState(false);
  const [downloadingWallpaper, setDownloadingWallpaper] = useState(false);
  const [linkFeedback, flashLink] = useActionFeedback(pub.ref);
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, flashShare] = useActionFeedback(pub.ref);
  const [pngFeedback, flashPng] = useActionFeedback(pub.ref);

  function report(method: 'native' | 'save_image' | 'copy_link' | 'wallpaper', outcome: 'success' | 'cancelled' | 'failed' | 'fallback_download') {
    track('wrapped_share', { ...pubProps(pub), background, method, outcome });
  }

  function renderShareCard() {
    return exportShareCardBlob(pub, drink, data.meta, {
      useCarpet: Boolean(pub.carpet && background === 'carpet'),
      medianRoundPrice: data.roundSummary?.medianPrice,
    });
  }

  async function downloadStoryPng() {
    setDownloading(true);
    try {
      const blob = await renderShareCard();
      if (!blob) {
        report('save_image', 'failed'); flashPng('Try download again');
        return;
      }
      downloadBlob(blob, `spoons-wrapped-2026-${pubSlug(pub.name)}.png`);
      report('save_image', 'success'); flashPng('PNG saved ✓');
    } catch {
      report('save_image', 'failed'); flashPng('Try download again');
    } finally {
      setDownloading(false);
    }
  }

  async function downloadWallpaper() {
    if (!pub.carpet) return;
    setDownloadingWallpaper(true);
    try {
      const blob = await exportCarpetWallpaperBlob(pub);
      if (blob) downloadBlob(blob, `spoons-carpet-${pubSlug(pub.name)}.png`);
      report('wallpaper', blob ? 'success' : 'failed');
    } catch {
      report('wallpaper', 'failed');
    } finally {
      setDownloadingWallpaper(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(wrappedPubUrl(window.location.origin, pub.ref) + '?utm_source=share');
      report('copy_link', 'success'); flashLink('Copied ✓');
    } catch {
      report('copy_link', 'failed'); flashLink('Try again');
    }
  }

  async function shareToStory() {
    setSharing(true);
    try {
      const blob = await renderShareCard();
      if (!blob) {
        report('native', 'failed'); flashShare('Try again');
        return;
      }
      const filename = `spoons-wrapped-2026-${pubSlug(pub.name)}.png`;
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${pub.name} · Spoons Wrapped 2026` });
        report('native', 'success'); flashShare('Shared ✓');
      } else {
        downloadBlob(blob, filename);
        report('native', 'fallback_download'); flashShare('PNG saved ✓');
      }
    } catch (error) {
      report('native', error instanceof Error && error.name === 'AbortError' ? 'cancelled' : 'failed');
      if (!(error instanceof Error && error.name === 'AbortError')) flashShare('Try again');
    } finally {
      setSharing(false);
    }
  }

  return {
    downloading,
    downloadingWallpaper,
    linkFeedback,
    sharing,
    shareFeedback,
    pngFeedback,
    downloadStoryPng,
    downloadWallpaper,
    copyLink,
    shareToStory,
  };
}

export type ShareActions = ReturnType<typeof useShareActions>;
