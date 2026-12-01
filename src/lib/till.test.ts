import { describe, expect, it } from 'vitest';
import { MENU_STATUS_STEPS } from './menuLoading';
import { TILL_SLOT_AT_MS, TILL_TAPE_AT_MS, tillHandoff, tillLineAt } from './till';

describe('tillHandoff', () => {
  it('deals cached and near-instant menus straight in', () => {
    expect(tillHandoff(0)).toBe('deal');
    expect(tillHandoff(50)).toBe('deal');
    expect(tillHandoff(TILL_SLOT_AT_MS - 1)).toBe('deal');
    expect(tillHandoff(Number.NaN)).toBe('deal');
  });

  it('prints once the till slot is open', () => {
    expect(tillHandoff(TILL_SLOT_AT_MS)).toBe('print');
    expect(tillHandoff(12_000)).toBe('print');
  });
});

describe('tillLineAt', () => {
  it('holds the first line until the slot is open, then follows the status copy', () => {
    expect(tillLineAt(0)).toBe(TILL_TAPE_AT_MS);
    for (let i = 1; i < MENU_STATUS_STEPS.length; i += 1) {
      expect(tillLineAt(i)).toBe(MENU_STATUS_STEPS[i].at);
      expect(tillLineAt(i)).toBeGreaterThan(tillLineAt(i - 1));
    }
  });
});
