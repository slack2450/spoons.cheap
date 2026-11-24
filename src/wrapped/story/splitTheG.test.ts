import { describe, expect, it } from 'vitest';
import { buildSplitTheGUrl } from './splitTheG';

function parse(url: string) {
  const [path, query] = url.split('?');
  return { path, params: new URLSearchParams(query) };
}

describe('buildSplitTheGUrl', () => {
  it("plays on the pub's own carpet when it has one", () => {
    const { path, params } = parse(
      buildSplitTheGUrl({
        ref: '70',
        name: 'The Moon Under Water',
        town: 'Westminster',
        carpet: { w: 512, h: 384, colors: ['#101820', '#cd3b3e'], label: 'Red & navy scrolls' },
      }),
    );
    expect(path).toBe('/easter-egg/split-the-g/index.html');
    expect(params.get('embed')).toBe('1');
    expect(params.get('ref')).toBe('70');
    expect(params.get('name')).toBe('The Moon Under Water');
    expect(params.get('town')).toBe('Westminster');
    expect(params.get('carpetRef')).toBe('70');
    expect(params.get('tileUrl')).toBe('/carpet-assets/patterns/70.svg');
    expect(params.get('w')).toBe('512');
    expect(params.get('h')).toBe('384');
    expect(params.get('colors')).toBe('#101820,#cd3b3e');
    expect(params.get('label')).toBe('Red & navy scrolls');
  });

  it('omits empty optional carpet details', () => {
    const { params } = parse(
      buildSplitTheGUrl({ ref: '70', name: 'A', town: 'B', carpet: { w: 512, h: 384, colors: [] } }),
    );
    expect(params.has('colors')).toBe(false);
    expect(params.has('label')).toBe(false);
  });

  it('uses the hard-floor SVG for carpet-free pubs with a photo-matched floor', () => {
    const { params } = parse(
      buildSplitTheGUrl({
        ref: '7609',
        name: 'Sanctuary Bar',
        town: 'Kingston Upon Hull',
        floor: { w: 512, h: 512, colors: ['#ad8763'], material: 'Wood & Concrete' },
      }),
    );
    expect(params.get('tileUrl')).toBe('/carpet-assets/floors/7609.svg');
    expect(params.get('label')).toBe('Wood & Concrete');
  });

  it('falls back to the classic carpet for pubs without one', () => {
    const { params } = parse(buildSplitTheGUrl({ ref: '70', name: 'A', town: 'B' }));
    expect(params.get('ref')).toBe('70');
    expect(params.get('carpetRef')).toBe('5779');
    expect(params.get('tileUrl')).toBe('/carpet-assets/patterns/5779.svg');
    expect(params.get('colors')).toBe('#5e6e7c,#7a3933,#cd3b3e,#d2a54b');
    expect(params.get('label')).toBe('Classic Axminster carpet');
  });
});
