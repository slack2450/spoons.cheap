import { describe, expect, it } from 'vitest';
import {
  MENU_PROGRESS_CEILING,
  MENU_SLOW_AFTER_MS,
  MENU_STATUS_STEPS,
  menuLoadingProgress,
  menuStatusIndex,
} from './menuLoading';

describe('menuLoadingProgress', () => {
  it('starts empty and tolerates bad input', () => {
    expect(menuLoadingProgress(0)).toBe(0);
    expect(menuLoadingProgress(-50)).toBe(0);
    expect(menuLoadingProgress(Number.NaN)).toBe(0);
  });

  it('is brisk early then eases toward the ceiling', () => {
    expect(menuLoadingProgress(1200)).toBeGreaterThan(0.46);
    expect(menuLoadingProgress(1200)).toBeLessThan(0.55);
    expect(menuLoadingProgress(9000)).toBeGreaterThan(0.84);
    expect(menuLoadingProgress(9000)).toBeLessThan(0.9);
  });

  it('never goes backwards, stalls, or reaches the ceiling within a long wait', () => {
    let previous = 0;
    for (let elapsed = 16; elapsed <= 30_000; elapsed += 16) {
      const next = menuLoadingProgress(elapsed);
      expect(next).toBeGreaterThan(previous);
      expect(next).toBeLessThan(MENU_PROGRESS_CEILING);
      previous = next;
    }
  });

  it('has no visible jumps between frames', () => {
    for (let elapsed = 0; elapsed <= 12_000; elapsed += 16) {
      const step = menuLoadingProgress(elapsed + 16) - menuLoadingProgress(elapsed);
      expect(step).toBeLessThan(0.02);
    }
  });
});

describe('menuStatusIndex', () => {
  it('walks through the status copy once, in order', () => {
    expect(menuStatusIndex(0)).toBe(0);
    expect(menuStatusIndex(1399)).toBe(0);
    expect(menuStatusIndex(1400)).toBe(1);
    expect(menuStatusIndex(5000)).toBe(3);
    expect(menuStatusIndex(60_000)).toBe(MENU_STATUS_STEPS.length - 1);
  });

  it('switches to the slow-menu message after about six seconds', () => {
    const slow = MENU_STATUS_STEPS[menuStatusIndex(MENU_SLOW_AFTER_MS)].text;
    expect(slow).toContain('taking a moment');
    expect(MENU_STATUS_STEPS[menuStatusIndex(MENU_SLOW_AFTER_MS - 1)].text).not.toContain('taking a moment');
  });

  it('keeps em dashes out of the copy', () => {
    for (const step of MENU_STATUS_STEPS) expect(step.text).not.toContain(String.fromCharCode(0x2014));
  });
});
