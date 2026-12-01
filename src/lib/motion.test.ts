import { describe, expect, it } from 'vitest';
import { SPRINGS, feedKeyframes, play, spring } from './motion';

describe('spring', () => {
  it('starts at rest, settles on the target and stays short', () => {
    for (const curve of Object.values(SPRINGS)) {
      expect(curve.samples[0]).toBe(0);
      expect(curve.samples[curve.samples.length - 1]).toBe(1);
      expect(curve.duration).toBeGreaterThan(150);
      expect(curve.duration).toBeLessThan(900);
    }
  });

  it('overshoots only a little', () => {
    expect(Math.max(...SPRINGS.snap.samples)).toBeLessThan(1.08);
    expect(Math.max(...SPRINGS.pop.samples)).toBeLessThan(1.3);
  });

  it('bounces more when damping drops', () => {
    expect(Math.max(...spring(400, 14).samples)).toBeGreaterThan(Math.max(...spring(400, 34).samples));
  });
});

describe('feedKeyframes', () => {
  it('moves in ordered ticks and lands exactly on the target', () => {
    const { keyframes, duration } = feedKeyframes(-80, -23, 50);
    const offsets = keyframes.map((frame) => Number(frame.offset));
    expect(offsets[0]).toBe(0);
    expect(offsets[offsets.length - 1]).toBe(1);
    for (let i = 1; i < offsets.length; i += 1) expect(offsets[i]).toBeGreaterThanOrEqual(offsets[i - 1]);
    expect(keyframes[keyframes.length - 1].transform).toBe('translate3d(0,-23.00px,0)');
    expect(duration).toBe(6 * 50);
  });

  it('always takes at least one tick', () => {
    expect(feedKeyframes(4, 4, 40).duration).toBe(40);
  });
});

describe('play', () => {
  it('skips quietly when there is nothing to animate', () => {
    expect(play(null, [{ opacity: 0 }, { opacity: 1 }])).toBeNull();
  });
});
