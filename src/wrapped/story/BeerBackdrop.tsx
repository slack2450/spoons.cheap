import { useLayoutEffect, useRef } from 'react';
import { useStoryReducedMotion } from './motion';
import { surface } from './pintCanvas';

import { createBeerPainter } from './beerPainter';

export function BeerBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useStoryReducedMotion();
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const start = performance.now();
    let cachedWidth = 0, cachedHeight = 0;
    let raf = 0;
    function resize() {
      if (!canvas || (cachedWidth === canvas.clientWidth && cachedHeight === canvas.clientHeight)) return;
      cancelAnimationFrame(raf);
      const scene = surface(canvas);
      if (!scene) return;
      const { g, width, height } = scene;
      cachedWidth = width;
      cachedHeight = height;
      const paint = createBeerPainter(canvas, width, height, true);
      function draw(now: number) {
        const elapsed = Math.max(0, now - start);
        const t = reduced ? 1 : Math.min(1, elapsed / 680);
        const fill = 1 - (1 - t) ** 2.35;
        const top = height * (1 - fill);
        const ripple = 5 * fill * (1 - fill) * 4;
        // Integrate the extra pour speed so the steady fizz has no phase jump.
        const time = reduced ? 0 : elapsed + 340 * (1 - (1 - t) ** 2);
        paint(g, top, fill, ripple, t * 10, time);
        if (!reduced) raf = requestAnimationFrame(draw);
      }
      draw(reduced ? 0 : performance.now());
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [reduced]);
  return <canvas className="ws-beer" ref={ref} aria-hidden="true" />;
}
