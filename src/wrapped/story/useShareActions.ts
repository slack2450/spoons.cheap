import { useEffect, useState } from 'react';
import { exportCarpetWallpaperBlob, exportShareCardBlob } from '../shareCardCanvas';
import type { IconicDrink, WrappedDataset, WrappedPub } from '../types';
import { buildReceiptText, buildShareCaption, pubSlug, wrappedPubUrl } from './shareText';
import type { ShareBackground } from './types';

/** How long the "Copied ✓" confirmation stays on a button. */
const COPIED_FLASH_MS = 2400;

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
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  useEffect(() => {
    setCopiedLink(false);
    setCopiedReceipt(false);
  }, [pub.ref, pub.carpet]);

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
      if (blob) downloadBlob(blob, `spoons-wrapped-2026-${pubSlug(pub.name)}.png`);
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
    } finally {
      setDownloadingWallpaper(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(wrappedPubUrl(window.location.origin, pub.ref));
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), COPIED_FLASH_MS);
    } catch {
      setCopiedLink(false);
    }
  }

  async function copyReceipt() {
    const shareUrl = wrappedPubUrl(window.location.origin, pub.ref);
    try {
      await navigator.clipboard.writeText(buildReceiptText(pub, data.meta.pubCount, shareUrl));
      setCopiedReceipt(true);
      window.setTimeout(() => setCopiedReceipt(false), COPIED_FLASH_MS);
    } catch {
      setCopiedReceipt(false);
    }
  }

  /** Native share sheet with the card image where supported, falling back to text, then to copy-link. */
  async function shareNatively() {
    const url = wrappedPubUrl(window.location.origin, pub.ref);
    const title = `${pub.name} · Spoons Wrapped 2026`;
    const text = buildShareCaption(pub, data.meta.pubCount);

    try {
      const blob = await renderShareCard();
      if (blob && navigator.canShare) {
        const file = new File([blob], 'spoons-wrapped-2026.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title, text, url, files: [file] });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
    } catch {
      // Share sheet dismissed or failed: nothing more to do.
      return;
    }

    await copyLink();
  }

  return {
    downloading,
    downloadingWallpaper,
    copiedLink,
    copiedReceipt,
    downloadStoryPng,
    downloadWallpaper,
    copyLink,
    copyReceipt,
    shareNatively,
  };
}

export type ShareActions = ReturnType<typeof useShareActions>;
