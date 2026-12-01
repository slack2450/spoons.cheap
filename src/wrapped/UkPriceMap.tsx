import { useEffect, useMemo, useRef, useState } from 'react';
import { TIER_INFO, formatGBP, formatPriceVsNormal } from './helpers';
import type { PubTier, WrappedPub } from './types';
import { UK_POLYGONS } from './ukCoastline';

const TIER_ORDER: PubTier[] = ['rebel', 'national', 'above', 'london', 'airport'];

type ViewBounds = {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
  cosMid: number;
};

const UK_BOUNDS: ViewBounds = {
  minLat: 49.85,
  maxLat: 59.3,
  minLng: -8.3,
  maxLng: 2.0,
  cosMid: Math.cos((54.5 * Math.PI) / 180),
};

const LONDON_BOUNDS: ViewBounds = {
  minLat: 51.28,
  maxLat: 51.71,
  minLng: -0.53,
  maxLng: 0.30,
  cosMid: Math.cos((51.5 * Math.PI) / 180),
};

const LOGICAL_W = 460;
const LOGICAL_H = 560;
const PAD = 18;

const THAMES_PATH: [number, number][] = [
  [51.41, -0.52],
  [51.44, -0.35],
  [51.49, -0.27],
  [51.47, -0.17],
  [51.50, -0.12],
  [51.51, -0.08],
  [51.50, -0.01],
  [51.50, 0.06],
  [51.49, 0.28],
];

const UK_LABELS: { name: string; lat: number; lng: number; align: CanvasTextAlign; dx: number }[] = [
  { name: 'Edinburgh', lat: 55.95, lng: -3.19, align: 'left', dx: 8 },
  { name: 'Glasgow', lat: 55.86, lng: -4.25, align: 'right', dx: -8 },
  { name: 'Newcastle', lat: 54.98, lng: -1.61, align: 'left', dx: 8 },
  { name: 'Manchester', lat: 53.48, lng: -2.24, align: 'left', dx: 8 },
  { name: 'Birmingham', lat: 52.48, lng: -1.89, align: 'left', dx: 8 },
  { name: 'Cardiff', lat: 51.48, lng: -3.18, align: 'right', dx: -8 },
  { name: 'London', lat: 51.51, lng: -0.12, align: 'left', dx: 8 },
];

const LONDON_LABELS: { name: string; lat: number; lng: number }[] = [
  { name: 'Westminster', lat: 51.505, lng: -0.13 },
  { name: 'City / Liverpool St', lat: 51.518, lng: -0.075 },
  { name: 'Heathrow', lat: 51.47, lng: -0.45 },
  { name: 'Camden', lat: 51.545, lng: -0.14 },
  { name: 'Greenwich', lat: 51.485, lng: 0.01 },
  { name: 'Brixton', lat: 51.46, lng: -0.115 },
  { name: 'Croydon', lat: 51.375, lng: -0.10 },
];

function project(lat: number, lng: number, b: ViewBounds): { x: number; y: number } {
  const lonSpan = (b.maxLng - b.minLng) * b.cosMid;
  const latSpan = b.maxLat - b.minLat;
  const scale = Math.min((LOGICAL_W - PAD * 2) / lonSpan, (LOGICAL_H - PAD * 2) / latSpan);
  const mapW = lonSpan * scale;
  const mapH = latSpan * scale;
  const offsetX = (LOGICAL_W - mapW) / 2;
  const offsetY = (LOGICAL_H - mapH) / 2;

  return {
    x: offsetX + (lng - b.minLng) * b.cosMid * scale,
    y: offsetY + (b.maxLat - lat) * scale,
  };
}

function tracePoly(ctx: CanvasRenderingContext2D, pts: { x: number; y: number }[], close = true) {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  if (close) ctx.closePath();
}

export function UkPriceMap({
  pubs,
  selectedRef,
  tierCounts,
  onSelectPub,
}: {
  pubs: WrappedPub[];
  selectedRef: string | null;
  tierCounts: Record<PubTier, number>;
  onSelectPub: (pub: WrappedPub) => void;
}) {
  const [activeTier, setActiveTier] = useState<PubTier | 'all'>('all');
  const [view, setView] = useState<'uk' | 'london'>('uk');
  const [focusedPub, setFocusedPub] = useState<WrappedPub | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const bounds = view === 'uk' ? UK_BOUNDS : LONDON_BOUNDS;

  const plotted = useMemo(() => {
    const zOrder: Record<PubTier, number> = {
      national: 1,
      above: 2,
      rebel: 3,
      london: 4,
      airport: 5,
    };

    return pubs
      .filter(
        (p) =>
          p.lat !== null &&
          p.lng !== null &&
          p.lat >= bounds.minLat &&
          p.lat <= bounds.maxLat &&
          p.lng >= bounds.minLng &&
          p.lng <= bounds.maxLng,
      )
      .sort((a, b) => zOrder[a.tier] - zOrder[b.tier])
      .map((pub) => ({
        pub,
        pos: project(pub.lat!, pub.lng!, bounds),
      }));
  }, [pubs, bounds]);

  const ukPolysProjected = useMemo(
    () =>
      UK_POLYGONS.filter((ring) => ring.some(([lat]) => lat <= UK_BOUNDS.maxLat + 0.3)).map((ring) =>
        ring.map(([lat, lng]) => project(lat, lng, UK_BOUNDS)),
      ),
    [],
  );
  const thamesPts = useMemo(() => THAMES_PATH.map(([lat, lng]) => project(lat, lng, LONDON_BOUNDS)), []);

  const featured = focusedPub ?? (selectedRef ? pubs.find((p) => p.ref === selectedRef) ?? null : null);

  // Draw entire map cleanly on high-DPI canvas (<1ms, zero DOM jank on mobile!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background
    ctx.fillStyle = '#07140f';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let gy = 90; gy < LOGICAL_H; gy += 95) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(LOGICAL_W, gy);
      ctx.stroke();
    }
    for (let gx = 92; gx < LOGICAL_W; gx += 92) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, LOGICAL_H);
      ctx.stroke();
    }

    if (view === 'uk') {
      ctx.fillStyle = '#122b21';
      ctx.strokeStyle = 'rgba(217,255,79,0.28)';
      ctx.lineWidth = 1.1;
      ctx.lineJoin = 'bevel';
      for (const poly of ukPolysProjected) {
        tracePoly(ctx, poly, true);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      const center = project(51.507, -0.12, LONDON_BOUNDS);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.fillStyle = '#10261d';
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(center.x, center.y, 165, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,107,74,0.07)';
      ctx.strokeStyle = 'rgba(255,107,74,0.3)';
      ctx.beginPath();
      ctx.arc(center.x, center.y, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(56,189,248,0.38)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      tracePoly(ctx, thamesPts, false);
      ctx.stroke();
    }

    // Pub dots
    for (const { pub, pos } of plotted) {
      const isActive = pub.ref === featured?.ref;
      const isHighlighted = activeTier === 'all' || pub.tier === activeTier;
      const color = TIER_INFO[pub.tier].color;
      const baseR =
        view === 'london'
          ? pub.tier === 'airport' || pub.tier === 'london'
            ? 5.4
            : 4.3
          : pub.tier === 'airport'
            ? 4.6
            : pub.tier === 'london' || pub.tier === 'rebel'
              ? 3.7
              : 2.9;

      ctx.globalAlpha = isActive ? 1 : isHighlighted ? 0.9 : 0.14;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isActive ? baseR + 3 : baseR, 0, Math.PI * 2);
      ctx.fill();

      if (isActive) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Crisp city labels
    ctx.font = '600 11px "DM Sans", system-ui, sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#07140f';
    ctx.fillStyle = 'rgba(247,242,232,0.85)';

    if (view === 'uk') {
      for (const c of UK_LABELS) {
        const pos = project(c.lat, c.lng, UK_BOUNDS);
        ctx.textAlign = c.align;
        ctx.strokeText(c.name, pos.x + c.dx, pos.y + 3);
        ctx.fillText(c.name, pos.x + c.dx, pos.y + 3);
      }
    } else {
      ctx.textAlign = 'center';
      for (const c of LONDON_LABELS) {
        const pos = project(c.lat, c.lng, LONDON_BOUNDS);
        ctx.strokeText(c.name, pos.x, pos.y - 10);
        ctx.fillText(c.name, pos.x, pos.y - 10);
      }
    }
  }, [activeTier, featured?.ref, plotted, thamesPts, ukPolysProjected, view]);

  function findHit(clientX: number, clientY: number, maxRadius: number): WrappedPub | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    const y = ((clientY - rect.top) / rect.height) * LOGICAL_H;

    let best: WrappedPub | null = null;
    let bestDist = maxRadius;

    for (const { pub, pos } of plotted) {
      if (activeTier !== 'all' && pub.tier !== activeTier) continue;
      const d = Math.hypot(pos.x - x, pos.y - y);
      if (d <= bestDist) {
        bestDist = d;
        best = pub;
      }
    }
    return best;
  }

  return (
    <section className="rounded-3xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-lime uppercase">The Spoons Map</p>
          <h2 className="mt-1 text-2xl font-bold text-cream sm:text-3xl">Every UK Spoons by price</h2>
          <p className="mt-1 text-sm text-cream/65">Tap any dot to inspect a pub, then open its Wrapped.</p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1">
          <button
            type="button"
            onClick={() => setView('uk')}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              view === 'uk' ? 'bg-lime text-forest' : 'text-cream/75 hover:text-cream'
            }`}
          >
            UK Map
          </button>
          <button
            type="button"
            onClick={() => setView('london')}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              view === 'london' ? 'bg-lime text-forest' : 'text-cream/75 hover:text-cream'
            }`}
          >
            Zoom London
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTier('all')}
          className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            activeTier === 'all'
              ? 'bg-cream text-forest'
              : 'border border-white/15 bg-white/5 text-cream/80 hover:bg-white/10'
          }`}
        >
          All ({pubs.length})
        </button>
        {TIER_ORDER.map((tier) => {
          const info = TIER_INFO[tier];
          const isOn = activeTier === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setActiveTier(isOn ? 'all' : tier)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isOn
                  ? 'bg-white/20 text-white ring-1 ring-white/40'
                  : 'border border-white/12 bg-white/5 text-cream/75 hover:bg-white/10'
              }`}
            >
              <span className="size-2.5 rounded-full" style={{ backgroundColor: info.color }} />
              <span>{info.label}</span>
              <span className="opacity-60">{tierCounts[tier] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07140f] p-2 sm:p-3">
          <div className="mx-auto w-full max-w-[440px]">
            <canvas
              ref={canvasRef}
              onClick={(e) => {
                const hit = findHit(e.clientX, e.clientY, 26);
                if (hit) setFocusedPub(hit);
              }}
              onMouseMove={(e) => {
                if (window.matchMedia('(pointer: fine)').matches) {
                  const hit = findHit(e.clientX, e.clientY, 14);
                  if (hit && hit.ref !== focusedPub?.ref) setFocusedPub(hit);
                }
              }}
              className="block aspect-[460/560] w-full cursor-pointer touch-pan-y rounded-xl"
              aria-label="Interactive UK map of Wetherspoons pubs coloured by price tier"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/12 bg-black/25 p-5">
            {featured ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase"
                    style={{
                      backgroundColor: `${TIER_INFO[featured.tier].color}22`,
                      color: TIER_INFO[featured.tier].color,
                    }}
                  >
                    {TIER_INFO[featured.tier].label}
                  </span>
                  <span className="text-xs font-semibold text-cream/65">{formatPriceVsNormal(featured.index)}</span>
                </div>
                <h3 className="mt-3 text-xl font-bold text-cream">{featured.name}</h3>
                <p className="text-sm text-cream/65">
                  {featured.town}
                  {featured.postcode ? ` · ${featured.postcode}` : ''}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
                  <div className="rounded-xl bg-white/5 p-3">
                    <div className="text-[11px] text-cream/55 uppercase">4-Pint Round</div>
                    <div className="mt-0.5 text-xl font-bold text-lime">
                      {formatGBP(featured.roundCost ?? featured.drinks.carling)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3">
                    <div className="text-[11px] text-cream/55 uppercase">Pints Under £2</div>
                    <div className="mt-0.5 text-xl font-bold text-cream">
                      {featured.u2Count > 0 ? `${featured.u2Count} left` : 'None'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPub(featured)}
                  className="mt-4 w-full cursor-pointer rounded-xl bg-lime px-4 py-2.5 text-sm font-bold text-forest transition hover:brightness-105"
                >
                  Open this pub’s Wrapped →
                </button>
              </>
            ) : (
              <p className="text-sm text-cream/65">
                Tap any dot on the map to preview that pub’s prices and jump straight into its 2026 Wrapped.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-cream/70">
            <strong className="text-cream">What jumps off the map:</strong> Scotland dominates the cheapest pubs (led by
            Hawick &amp; Greenock). Switch to{' '}
            <button
              type="button"
              onClick={() => setView(view === 'uk' ? 'london' : 'uk')}
              className="cursor-pointer font-bold text-lime underline underline-offset-2"
            >
              {view === 'uk' ? 'Zoom London' : 'UK Map'}
            </button>{' '}
            to see Zone 1 stations jump way above outer London.
          </div>
        </div>
      </div>
    </section>
  );
}
