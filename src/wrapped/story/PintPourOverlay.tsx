import { useEffect, useRef } from 'react';
import { createBeerPainter } from './beerPainter';
import { POUR_MS, smoothStep, surface } from './pintCanvas';

function createLace(width: number, height: number) {
  let seed = 61;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const flecks = [];
  for (let i = 0; i < 4200; i++) {
    const x = random() * width, y = random() * height, size = random();
    if (Math.sin(x * .049 + y * .06) + Math.sin(y * .112 - x * .021)
        + .8 * Math.cos(x * .12 + y * .04) > 1.45) flecks.push({ x, y, size });
  }
  return flecks;
}

export function PintPourOverlay({ started, onCovered, onDone }: {
  started: number;
  onCovered: () => void;
  onDone: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let frame = 0, covered = false;
    let cachedWidth = 0, cachedHeight = 0;
    let paint: ReturnType<typeof createBeerPainter>;
    let lace: ReturnType<typeof createLace>;
    function tick() {
      const progress = (performance.now() - started) / POUR_MS;
      const drawing = surface(canvas);
      if (!drawing) { onDone(); return; }
      const { g, width, height } = drawing;
      if (width !== cachedWidth || height !== cachedHeight) {
        paint = createBeerPainter(canvas, width, height, false);
        lace = createLace(width, height);
        cachedWidth = width;
        cachedHeight = height;
      }
      const level = smoothStep((progress - .22) / .34) * (1 - smoothStep((progress - .62) / .38));
      const top = height - (height + 44) * level;
      if (level > 0) {
        paint(g, top, .8 + .18 * Math.sin(level * Math.PI), 3, progress * 10, progress * POUR_MS);
        if (progress > .62) {
          g.fillStyle = '#ffefcc';
          for (const { x, y, size } of lace) {
            const age = (top - y) / height;
            if (age <= 0 || age >= .27) continue;
            g.globalAlpha = (1 - age / .27) * (1 - progress) * 1.24;
            g.fillRect(x, y, 1 + size * 2, 1 + size);
          }
          g.globalAlpha = 1;
        }
      }
      if (!covered && progress >= .58) { covered = true; onCovered(); }
      if (progress >= 1) onDone();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, onCovered, onDone]);
  return <canvas className="ws-pint" ref={ref} aria-hidden="true" />;
}
