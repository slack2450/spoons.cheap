import { useEffect, useState } from 'react';
import { useStoryReducedMotion } from './motion';

/** Reserve the final figure's space and expose it immediately to screen readers. */
export function CountUp({
  value, from = 0, decimals = 0, prefix = '', suffix = '', delay = 0,
}: {
  value: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  delay?: number;
}) {
  const reduced = useStoryReducedMotion();
  const [display, setDisplay] = useState(from);

  useEffect(() => {
    if (reduced || from === value) return;
    let frame = 0;
    const start = performance.now() + delay;
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / 650));
      setDisplay(value + (from - value) * (1 - t) ** 3);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, value, delay, reduced]);

  const format = (n: number) => prefix + n.toFixed(decimals) + suffix;
  const final = format(value);
  return (
    <span className="ws-counter">
      <span className="sr-only">{final}</span>
      <span className="ws-digits" aria-hidden="true" data-final={final}>
        <span>{reduced || from === value ? final : format(display)}</span>
      </span>
    </span>
  );
}
