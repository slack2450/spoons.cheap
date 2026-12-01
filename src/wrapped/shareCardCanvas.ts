import { carpetTileSize, carpetTileUrl } from './carpetHelpers';
import {
  TIER_INFO,
  formatGBP,
  formatPriceVsNormal,
  formatRankBadge,
  formatSignedGBP,
  formatSignedPct,
} from './helpers';
import type { IconicDrink, PubCarpet, WrappedMeta, WrappedPub } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  if (ctx.measureText(text).width <= maxWidth) return [text];
  const words = text.trim().split(/\s+/);
  let lines = [text];
  let narrowest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const widest = Math.max(...pair.map(line => ctx.measureText(line).width));
    if (widest < narrowest) {
      narrowest = widest;
      lines = pair;
    }
  }
  return lines;
}

function loadCarpetImage(pubRef: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = carpetTileUrl(pubRef);
  });
}

function createTiledCarpetPattern(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  carpet: PubCarpet,
  tileWidth: number,
): CanvasPattern | null {
  const { width, height } = carpetTileSize(carpet, tileWidth);
  const tile = document.createElement('canvas');
  tile.width = width;
  tile.height = height;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;
  tctx.drawImage(img, 0, 0, width, height);
  return ctx.createPattern(tile, 'repeat');
}

export type ShareCardOptions = {
  useCarpet?: boolean;
  medianRoundPrice?: number;
};

const serif = 'Fraunces, Georgia, serif';
const sans = '"Plus Jakarta Sans", system-ui, sans-serif';
const mono = '"IBM Plex Mono", monospace';

function fitHeading(ctx: CanvasRenderingContext2D, text: string, width: number, startSize: number) {
  for (let size = startSize; ; size -= 2) {
    ctx.font = `800 ${size}px ${serif}`;
    const lines = wrapText(ctx, text, width);
    if (size <= 28 || lines.every(line => ctx.measureText(line).width <= width)) {
      return { size, lines };
    }
  }
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, width: number) {
  if (ctx.measureText(text).width <= width) return text;
  const chars = Array.from(text);
  while (chars.length && ctx.measureText(chars.join('') + '…').width > width) chars.pop();
  return chars.join('').trimEnd() + '…';
}

export async function renderShareCardCanvas(
  pub: WrappedPub,
  _drink: IconicDrink | undefined,
  meta: WrappedMeta,
  options: ShareCardOptions = {},
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const [img] = await Promise.all([
    pub.carpet && options.useCarpet !== false ? loadCarpetImage(pub.ref) : null,
    Promise.allSettled([`800 132px ${serif}`, `600 27px ${mono}`, `600 34px ${sans}`,
      '400 40px Pacifico'].map(font => document.fonts.load(font))),
  ]);
  await document.fonts.ready;
  const pattern = img && pub.carpet && createTiledCarpetPattern(ctx, img, pub.carpet, 280);
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, 1080, 1920);
    const shade = ctx.createRadialGradient(540, 960, 80, 540, 960, 1100);
    shade.addColorStop(0, 'rgba(7,17,13,.34)');
    shade.addColorStop(1, 'rgba(7,17,13,.50)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1080, 1920);
  } else {
    const forest = ctx.createLinearGradient(0, 0, 1080, 1920);
    forest.addColorStop(0, '#173826');
    forest.addColorStop(.48, '#0f241c');
    forest.addColorStop(1, '#08140f');
    ctx.fillStyle = forest;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = 'rgba(206,188,146,.09)';
    ctx.beginPath();
    for (let x = -1920; x < 3000; x += 146) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 1920, 1920);
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 1920, 1920);
    }
    ctx.stroke();
  }

  const left = 141;
  const width = 798;
  const right = left + width;
  const ivory = '#fff0d3';
  const muted = '#e4dfc8';
  const brass = '#d9b477';
  const title = fitHeading(ctx, pub.name, width, 132);
  const rare = pub.rarest;
  const pour = rare && fitHeading(ctx, rare.name, width - 60, 50);
  const titleHeight = title.lines.length * title.size;
  const rareHeight = pour ? 85 + pour.lines.length * pour.size * 1.15 : 0;
  const gridTop = 496 + titleHeight;
  const gridHeight = 348;
  const footerTop = gridTop + gridHeight + 36 + (rareHeight ? rareHeight + 36 : 0);
  const height = footerTop + 134;
  ctx.translate(0, Math.round((canvas.height - height) / 2));

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.48)';
  ctx.shadowBlur = 54;
  ctx.shadowOffsetY = 17;
  drawRoundedRect(ctx, 92, 0, 896, height, 28);
  ctx.fillStyle = 'rgba(14,34,26,.90)';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(206,188,146,.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  function label(text: string, x: number, y: number, font: string, color: string, maxWidth = width) {
    if (!ctx) return;
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, maxWidth);
  }

  label('SPOONS WRAPPED 2026', left, 85, `600 28px ${mono}`, brass);
  const ruleX = left + ctx.measureText('SPOONS WRAPPED 2026').width + 24;
  ctx.fillStyle = 'rgba(206,188,146,.45)';
  ctx.fillRect(ruleX, 74, right - ruleX, 2);

  const tier = TIER_INFO[pub.tier];
  ctx.font = `600 30px ${sans}`;
  drawRoundedRect(ctx, left, 124, ctx.measureText(tier.label).width + 50, 58, 29);
  ctx.strokeStyle = '#899d79';
  ctx.stroke();
  label(tier.label, left + 25, 163, ctx.font, '#d9ecbb');

  let y = 202;
  for (const line of title.lines) {
    y += title.size;
    label(line, left, y, `800 ${title.size}px ${serif}`, ivory);
  }
  label(pub.town, left, y + 58, `600 34px ${sans}`, muted);
  const rank = formatRankBadge(pub);
  ctx.font = `800 140px ${serif}`;
  const heroSize = Math.floor(140 * Math.min(1, width / ctx.measureText(rank.primary).width));
  label(rank.primary, left, y + 198, `800 ${heroSize}px ${serif}`, '#ccff68');
  label(rank.caption.replace('UK Spoons', 'Spoons in the UK'), left, y + 251, `600 35px ${sans}`, ivory);

  const cheapest = pub.cheapestPint ?? pub.best;
  const stats: [string, string, (string | undefined)?][] = [
    ['4-PINT ROUND', formatGBP(pub.roundCost)],
    ['PINTS UNDER £2', pub.u2Count > 0 ? `${pub.u2Count} left` : 'None left'],
    typeof pub.roundDiff === 'number'
      ? ['COST OF LIVING', formatSignedGBP(pub.roundDiff), '/ round']
      : ['COST OF LIVING', formatSignedPct(pub.yoyPct)],
    ['CHEAPEST PINT', formatGBP(cheapest?.price), cheapest?.name],
  ];
  const gap = 16;
  const cellWidth = (width - gap) / 2;
  stats.forEach(([heading, value, name], i) => {
    const x = left + (i % 2) * (cellWidth + gap);
    const top = gridTop + (i >= 2 ? 160 : 0);
    const rowHeight = i >= 2 ? gridHeight - 160 : 160 - gap;
    drawRoundedRect(ctx, x, top, cellWidth, rowHeight, 16);
    ctx.fillStyle = 'rgba(255,255,255,.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.15)';
    ctx.stroke();
    label(heading, x + 26, top + 48, `600 26px ${mono}`, muted);
    label(value, x + 26, top + 116, `800 62px ${serif}`, ivory, cellWidth - 52);
    if (name) {
      ctx.font = `600 26px ${sans}`;
      label(ellipsize(ctx, name, cellWidth - 52), x + 26, top + 161, ctx.font, muted);
    }
  });

  if (rare && pour) {
    const count = `${rare.pubs}/${meta.pubCount} PUBS`;
    const [badge, tint] = rare.pubs === 1 ? ['✦ 1 OF 1 · UK EXCLUSIVE', '#eac573']
      : rare.pubs <= 5 ? [`◆ ULTRA RARE · ${count}`, '#e8c182']
      : rare.pubs <= 25 ? [`● RARE FIND · ${count}`, '#abd6b7']
      : [`RAREST ON MENU · ${count}`, '#bacabe'];
    const top = gridTop + gridHeight + 36;
    ctx.fillStyle = tint + '1c';
    ctx.fillRect(left, top, width, rareHeight);
    ctx.fillStyle = tint;
    ctx.fillRect(left, top, 5, rareHeight);
    label(badge, left + 30, top + 48, `600 26px ${mono}`, tint, width - 60);
    pour.lines.forEach((line, i) => label(line, left + 30, top + 58 + (i + 1) * pour.size * 1.15,
      `800 ${pour.size}px ${serif}`, ivory, width - 60));
  }

  ctx.fillStyle = 'rgba(206,188,146,.35)';
  ctx.fillRect(left, footerTop, width, 2);
  const baseline = footerTop + 76;
  label('Spoons.cheap', left, baseline, '400 40px Pacifico, cursive', ivory);
  const suffixX = left + ctx.measureText('Spoons.cheap').width + 4;
  label('/wrapped', suffixX, baseline, `600 26px ${mono}`, ivory);
  const footerWidth = right - suffixX - ctx.measureText('/wrapped').width - 28;
  ctx.textAlign = 'right';
  label(pattern ? '1 OF 1 CARPET' : formatPriceVsNormal(pub.index).toUpperCase(),
    right, baseline, `600 23px ${mono}`, muted, footerWidth);

  return canvas;
}

export async function exportShareCardBlob(
  pub: WrappedPub,
  drink: IconicDrink | undefined,
  meta: WrappedMeta,
  options: ShareCardOptions = {},
): Promise<Blob | null> {
  const canvas = await renderShareCardCanvas(pub, drink, meta, options);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

/** Export a crisp 1170×2532 seamless phone wallpaper PNG of the pub's carpet. */
export async function exportCarpetWallpaperBlob(pub: WrappedPub): Promise<Blob | null> {
  if (!pub.carpet) return null;
  const img = await loadCarpetImage(pub.ref);
  if (!img) return null;

  const W = 1170;
  const H = 2532;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#091410';
  ctx.fillRect(0, 0, W, H);
  const pattern = createTiledCarpetPattern(ctx, img, pub.carpet, 390);
  if (!pattern) return null;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, W, H);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
