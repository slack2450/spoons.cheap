import { carpetTileSize, carpetTileUrl, pickCarpetAccent } from './carpetHelpers';
import {
  TIER_INFO,
  describeRankHeadline,
  formatDistance,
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
  maxLines = 2,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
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

export async function renderShareCardCanvas(
  pub: WrappedPub,
  drink: IconicDrink | undefined,
  meta: WrappedMeta,
  options: ShareCardOptions = {},
): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const tier = TIER_INFO[pub.tier];
  const wantCarpet = Boolean(pub.carpet && options.useCarpet !== false);
  const carpetImg = wantCarpet ? await loadCarpetImage(pub.ref) : null;
  const hasCarpetBg = Boolean(carpetImg && pub.carpet);

  if (hasCarpetBg && carpetImg && pub.carpet) {
    // Fill with the pub's actual seamless Axminster carpet tile
    ctx.fillStyle = '#091410';
    ctx.fillRect(0, 0, W, H);
    const pattern = createTiledCarpetPattern(ctx, carpetImg, pub.carpet, 280);
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W, H);
    }

    // Balanced dark scrim so the real carpet peeks vividly through margins & gaps while text stays crisp
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(7, 17, 13, 0.72)');
    scrim.addColorStop(0.24, 'rgba(7, 17, 13, 0.56)');
    scrim.addColorStop(0.76, 'rgba(7, 17, 13, 0.60)');
    scrim.addColorStop(1, 'rgba(7, 17, 13, 0.80)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);

    // Subtle accent radial glow from carpet palette
    const accent = pickCarpetAccent(pub.carpet.colors, tier.color);
    const glow = ctx.createRadialGradient(W * 0.85, H * 0.14, 30, W * 0.85, H * 0.14, 520);
    glow.addColorStop(0, `${accent}26`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Rich forest gradient background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#173826');
    bg.addColorStop(0.48, '#0f241c');
    bg.addColorStop(1, '#08140f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Accent radial glow top-right
    const glow = ctx.createRadialGradient(W * 0.85, H * 0.14, 30, W * 0.85, H * 0.14, 540);
    glow.addColorStop(0, `${tier.color}33`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle geometric Spoons carpet tile motif
    ctx.save();
    const step = 120;
    for (let gx = 0; gx < W + step; gx += step) {
      for (let gy = 0; gy < H + step; gy += step) {
        ctx.strokeStyle = 'rgba(217, 255, 79, 0.055)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 44);
        ctx.lineTo(gx + 44, gy);
        ctx.lineTo(gx, gy + 44);
        ctx.lineTo(gx - 44, gy);
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(251, 191, 36, 0.06)';
        ctx.beginPath();
        ctx.arc(gx, gy, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  const cardFill = hasCarpetBg ? 'rgba(8, 19, 14, 0.80)' : 'rgba(255, 253, 248, 0.06)';
  const cardMiniFill = hasCarpetBg ? 'rgba(8, 19, 14, 0.80)' : 'rgba(255, 253, 248, 0.055)';
  const cardStroke = hasCarpetBg ? 'rgba(255, 253, 248, 0.20)' : 'rgba(255, 253, 248, 0.14)';

  const pad = 76;
  const contentW = W - pad * 2;

  // Top header pill
  ctx.fillStyle = hasCarpetBg ? 'rgba(8, 19, 14, 0.78)' : 'rgba(217, 255, 79, 0.14)';
  drawRoundedRect(ctx, pad, 84, 412, 60, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 255, 79, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#d9ff4f';
  ctx.font = '700 25px "DM Sans", system-ui, sans-serif';
  ctx.fillText('SPOONS WRAPPED 2026', pad + 32, 123);

  // Tier pill top right
  ctx.fillStyle = hasCarpetBg ? 'rgba(8, 19, 14, 0.78)' : `${tier.color}24`;
  drawRoundedRect(ctx, W - pad - 372, 84, 372, 60, 30);
  ctx.fill();
  ctx.strokeStyle = `${tier.color}88`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = tier.color;
  ctx.font = '700 23px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(tier.label.toUpperCase(), W - pad - 186, 123);
  ctx.textAlign = 'left';

  // Pub name + town (subtle drop shadow over carpet for extra punch)
  ctx.save();
  if (hasCarpetBg) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
  }
  ctx.fillStyle = '#f7f2e8';
  ctx.font = '700 74px "DM Sans", system-ui, sans-serif';
  const nameLines = wrapText(ctx, pub.name, contentW, 2);
  let y = 248;
  for (const line of nameLines) {
    ctx.fillText(line, pad, y);
    y += 84;
  }

  ctx.fillStyle = hasCarpetBg ? '#d6e2dc' : '#91a198';
  ctx.font = '500 34px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`${pub.town}${pub.postcode ? ` · ${pub.postcode}` : ''}`, pad, y + 2);
  ctx.restore();
  y += 56;

  // Hero stat card (Rank + Index + Headline)
  drawRoundedRect(ctx, pad, y, contentW, 286, 34);
  ctx.fillStyle = cardFill;
  ctx.fill();
  ctx.strokeStyle = cardStroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  const rankBadge = formatRankBadge(pub);

  ctx.fillStyle = '#a4b5ac';
  ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
  ctx.fillText('THE 2026 VERDICT', pad + 40, y + 58);

  ctx.fillStyle = tier.color;
  ctx.font = '700 84px "DM Sans", system-ui, sans-serif';
  ctx.fillText(tier.verdict, pad + 40, y + 162);

  ctx.fillStyle = '#f7f2e8';
  ctx.font = '600 28px "DM Sans", system-ui, sans-serif';
  ctx.fillText(describeRankHeadline(pub, meta.pubCount), pad + 40, y + 236);

  // Subtle right caption
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c8d4cd';
  ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
  ctx.fillText(rankBadge.primary, W - pad - 40, y + 58);
  ctx.textAlign = 'left';

  y += 320;

  // 3-column mini-badges row: Pints Under £2 | 4-Pint Round | Menu Size
  const colGap = 20;
  const colW = (contentW - colGap * 2) / 3;
  const miniCards = [
    {
      label: 'PINTS UNDER £2',
      value: pub.u2Count > 0 ? `${pub.u2Count} LEFT` : 'NONE',
      sub: pub.cheapestPint ? `from ${formatGBP(pub.cheapestPint.price)}` : '—',
      color: pub.u2Count > 0 ? '#d9ff4f' : '#ff6b4a',
    },
    {
      label: '4-PINT ROUND',
      value: formatGBP(pub.roundCost),
      sub: `typical UK ${formatGBP(options.medianRoundPrice ?? 14.11)}`,
      color: '#f7f2e8',
    },
    {
      label: 'DRINKS ON MENU',
      value: `${pub.menuSize}`,
      sub: `#${pub.menuRank} biggest in the UK`,
      color: '#2dd4bf',
    },
  ];

  miniCards.forEach((card, idx) => {
    const cx = pad + idx * (colW + colGap);
    drawRoundedRect(ctx, cx, y, colW, 188, 28);
    ctx.fillStyle = cardMiniFill;
    ctx.fill();
    ctx.strokeStyle = cardStroke;
    ctx.stroke();

    ctx.fillStyle = '#a4b5ac';
    ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
    ctx.fillText(card.label, cx + 26, y + 48);

    ctx.fillStyle = card.color;
    ctx.font = '700 46px "DM Sans", system-ui, sans-serif';
    ctx.fillText(card.value, cx + 26, y + 114);

    ctx.fillStyle = '#c8d4cd';
    ctx.font = '500 21px "DM Sans", system-ui, sans-serif';
    ctx.fillText(card.sub, cx + 26, y + 158);
  });

  y += 220;

  // Two-column stat row: Cost of Living & Best Value Pint
  const halfW = (contentW - 24) / 2;

  drawRoundedRect(ctx, pad, y, halfW, 210, 30);
  ctx.fillStyle = cardFill;
  ctx.fill();
  ctx.strokeStyle = cardStroke;
  ctx.stroke();

  ctx.fillStyle = '#a4b5ac';
  ctx.font = '600 21px "DM Sans", system-ui, sans-serif';
  ctx.fillText('COST OF LIVING HIT', pad + 32, y + 52);

  ctx.fillStyle = (pub.yoyPct ?? 0) > meta.nationalYoyPct + 2 ? '#ff6b4a' : '#d9ff4f';
  ctx.font = '700 64px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    typeof pub.roundDiff === 'number' ? formatSignedGBP(pub.roundDiff) : formatSignedPct(pub.yoyPct),
    pad + 32,
    y + 134,
  );

  ctx.fillStyle = '#c8d4cd';
  ctx.font = '500 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    typeof pub.roundDiff === 'number' ? 'extra on a 4-pint round' : `Typical Spoons: +${meta.nationalYoyPct.toFixed(1)}%`,
    pad + 32,
    y + 180,
  );

  const rx = pad + halfW + 24;
  drawRoundedRect(ctx, rx, y, halfW, 210, 30);
  ctx.fillStyle = cardFill;
  ctx.fill();
  ctx.strokeStyle = cardStroke;
  ctx.stroke();

  ctx.fillStyle = '#a4b5ac';
  ctx.font = '600 21px "DM Sans", system-ui, sans-serif';
  ctx.fillText('BEST VALUE PINT', rx + 32, y + 52);

  ctx.fillStyle = '#d9ff4f';
  ctx.font = '700 62px "DM Sans", system-ui, sans-serif';
  ctx.fillText(formatGBP(pub.best?.price), rx + 32, y + 132);

  ctx.fillStyle = '#f7f2e8';
  ctx.font = '600 23px "DM Sans", system-ui, sans-serif';
  const bestLabel = pub.best ? `${pub.best.name} (${pub.best.serving ?? 'Pint'})` : '—';
  ctx.fillText(bestLabel.slice(0, 28), rx + 32, y + 180);

  y += 242;

  // Usual drink comparison card
  if (drink && pub.drinks[drink.key] !== undefined) {
    const myPrice = pub.drinks[drink.key];
    drawRoundedRect(ctx, pad, y, contentW, 252, 30);
    ctx.fillStyle = hasCarpetBg ? 'rgba(8, 22, 16, 0.84)' : 'rgba(217, 255, 79, 0.08)';
    ctx.fill();
    ctx.strokeStyle = hasCarpetBg ? 'rgba(217, 255, 79, 0.42)' : 'rgba(217, 255, 79, 0.3)';
    ctx.stroke();

    ctx.fillStyle = '#d9ff4f';
    ctx.font = '700 22px "DM Sans", system-ui, sans-serif';
    ctx.fillText(`YOUR USUAL · ${drink.name.toUpperCase()} (${drink.serving.toUpperCase()})`, pad + 36, y + 52);

    ctx.fillStyle = '#f7f2e8';
    ctx.font = '700 76px "DM Sans", system-ui, sans-serif';
    ctx.fillText(formatGBP(myPrice), pad + 36, y + 140);

    const barX = pad + 36;
    const barY = y + 178;
    const barW = contentW - 72;
    const ratio =
      drink.maxPrice > drink.minPrice
        ? Math.max(0, Math.min(1, (myPrice - drink.minPrice) / (drink.maxPrice - drink.minPrice)))
        : 0.5;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    drawRoundedRect(ctx, barX, barY, barW, 14, 7);
    ctx.fill();

    ctx.fillStyle = '#d9ff4f';
    drawRoundedRect(ctx, barX, barY, Math.max(24, barW * ratio), 14, 7);
    ctx.fill();

    ctx.fillStyle = '#c8d4cd';
    ctx.font = '500 22px "DM Sans", system-ui, sans-serif';
    ctx.fillText(`UK cheapest: ${formatGBP(drink.minPrice)}`, barX, barY + 48);
    ctx.textAlign = 'right';
    ctx.fillText(`UK dearest: ${formatGBP(drink.maxPrice)}`, barX + barW, barY + 48);
    ctx.textAlign = 'left';

    y += 284;
  }

  // Walk hack / bragging rights card
  if (pub.cheaperNear || pub.pricierNear) {
    const hack = pub.cheaperNear;
    const brag = pub.pricierNear;
    drawRoundedRect(ctx, pad, y, contentW, 182, 30);
    ctx.fillStyle = hasCarpetBg
      ? 'rgba(8, 19, 14, 0.84)'
      : hack
        ? 'rgba(255, 107, 74, 0.12)'
        : 'rgba(45, 212, 191, 0.12)';
    ctx.fill();
    ctx.strokeStyle = hack ? 'rgba(255, 107, 74, 0.45)' : 'rgba(45, 212, 191, 0.45)';
    ctx.stroke();

    ctx.fillStyle = hack ? '#ff8b70' : '#5eead4';
    ctx.font = '700 22px "DM Sans", system-ui, sans-serif';
    ctx.fillText(hack ? 'THE WALK-A-BIT HACK' : 'LOCAL BARGAIN BRAG', pad + 36, y + 52);

    ctx.fillStyle = '#f7f2e8';
    ctx.font = '700 34px "DM Sans", system-ui, sans-serif';
    const headline = hack
      ? `Walk ${hack.walkMin} mins (${formatDistance(hack.distM)}) to save ${hack.pctDiff}%`
      : `You save ${brag!.pctDiff}% vs ${brag!.name}`;
    ctx.fillText(headline.slice(0, 48), pad + 36, y + 106);

    ctx.fillStyle = '#c8d4cd';
    ctx.font = '500 25px "DM Sans", system-ui, sans-serif';
    const sub = hack
      ? `Head to ${hack.name} (${hack.town}) instead`
      : `Just ${formatDistance(brag!.distM)} away in ${brag!.town}`;
    ctx.fillText(sub.slice(0, 56), pad + 36, y + 150);
  }

  // Footer branding (+ mini carpet swatch strip when carpet background is active)
  if (hasCarpetBg && pub.carpet && pub.carpet.colors.length > 0) {
    const colors = pub.carpet.colors.slice(0, 6);
    const dotR = 9;
    const gap = 24;
    colors.forEach((hex, idx) => {
      ctx.beginPath();
      ctx.arc(pad + dotR + idx * gap, H - 150, dotR, 0, Math.PI * 2);
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.fillStyle = '#fcd34d';
    ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
    ctx.fillText('✦ 1 OF 1 PUB CARPET', pad + colors.length * gap + 12, H - 143);
  }

  ctx.fillStyle = '#d9ff4f';
  ctx.font = '700 42px "DM Sans", system-ui, sans-serif';
  ctx.fillText('spoons.cheap/wrapped', pad, H - 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = hasCarpetBg ? '#d6e2dc' : '#91a198';
  ctx.font = '500 25px "DM Sans", system-ui, sans-serif';
  ctx.fillText(formatPriceVsNormal(pub.index), W - pad, H - 88);
  ctx.textAlign = 'left';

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
