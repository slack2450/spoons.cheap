import { describe, expect, it } from 'vitest';
import {
  buildCarpetCollectorProfile,
  buildCarpetSwatches,
  carpetTileSize,
  carpetTileUrl,
  floorTileUrl,
  pickCarpetAccent,
  pickCarpetDark,
  spoonsCarpetsUrl,
} from './carpetHelpers';

describe('carpetHelpers', () => {
  it('builds clean carpet, floor, and spoonscarpets.com URLs', () => {
    expect(carpetTileUrl('5779')).toBe('/carpet-assets/patterns/5779.svg');
    expect(floorTileUrl('7609')).toBe('/carpet-assets/floors/7609.svg');
    expect(spoonsCarpetsUrl('5779')).toBe('https://spoonscarpets.com/?pub=5779');
  });

  it('produces unique Spoons shade names for a palette', () => {
    const swatches = buildCarpetSwatches([
      '#5e6e7c',
      '#7a3933',
      '#cd3b3e',
      '#d2a54b',
      '#dabca5',
      '#e5694b',
    ]);
    expect(swatches).toHaveLength(6);
    const names = new Set(swatches.map((s) => s.name));
    expect(names.size).toBe(6);
  });

  it('picks the most vibrant mid-tone accent color', () => {
    expect(pickCarpetAccent(['#121212', '#f5f5f5', '#cd3b3e', '#5e6e7c'])).toBe('#cd3b3e');
    expect(pickCarpetAccent([], '#d9ff4f')).toBe('#d9ff4f');
  });

  it('returns a dark harmonizing hex for scrims and chrome', () => {
    const dark = pickCarpetDark(['#cd3b3e', '#d2a54b']);
    expect(dark).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('preserves carpet tile aspect ratio', () => {
    expect(carpetTileSize({ w: 600, h: 444, colors: [] }, 200)).toEqual({ width: 200, height: 148 });
  });

  it('builds a 1-of-1 collector profile from carpet colors', () => {
    const loud = buildCarpetCollectorProfile({ w: 600, h: 600, colors: ['#ff2244', '#d2a54b', '#1b263b'] });
    expect(loud.rarityBadge).toContain('1 of 1');
    expect(loud.chaosLabel).toBe('Fever Dream');
    expect(loud.yarnCountLabel).toBe('3 Yarns');

    const subtle = buildCarpetCollectorProfile({ w: 600, h: 600, colors: ['#4a5054', '#706b65'] });
    expect(subtle.chaosLabel).toBe('Stealth Tweed');
  });
});
