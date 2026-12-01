import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const sdk = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn(), register: vi.fn() }));
vi.mock('posthog-js', () => ({ default: sdk }));
beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv('MODE', 'production');
  vi.stubEnv('VITE_POSTHOG_KEY', 'unit-test');
  vi.stubGlobal('window', { location: { search: '', hostname: 'preview.pages.dev' } });
  vi.stubGlobal('navigator', {});
  const flags = new Map();
  vi.stubGlobal('localStorage', { getItem: flags.get.bind(flags), setItem: flags.set.bind(flags), removeItem: flags.delete.bind(flags) });
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

it.each(['test', 'empty key', 'stored', 'GPC', 'DNT', 'off'])('respects %s', async guard => {
  if (guard === 'test') vi.stubEnv('MODE', 'test');
  if (guard === 'empty key') vi.stubEnv('VITE_POSTHOG_KEY', ' ');
  if (guard === 'stored') localStorage.setItem('spoons_no_analytics', '1');
  if (guard === 'GPC') vi.stubGlobal('navigator', { globalPrivacyControl: true });
  if (guard === 'DNT') vi.stubGlobal('navigator', { doNotTrack: '1' });
  if (guard === 'off') window.location.search = '?analytics=off';
  const analytics = await import('./analytics');
  await analytics.initAnalytics();
  const sink = vi.fn();
  analytics.setAnalyticsSink(sink);
  analytics.trackPageview('/');
  expect(sdk.init).not.toHaveBeenCalled();
  expect(sink).not.toHaveBeenCalled();
  if (guard === 'off') expect(localStorage.getItem('spoons_no_analytics')).toBe('1');
});

it('flushes normalized visits in order with their capture times and deduplicates views', async () => {
  vi.useFakeTimers();
  const analytics = await import('./analytics');
  for (const [index, path] of ['/', '/wrapped', '/wrapped/6165'].entries()) {
    vi.setSystemTime(1000 + index);
    analytics.trackPageview(path);
  }
  analytics.trackOnce('ticket', 'wrapped_cta_clicked', { source: 'home_ticket' });
  analytics.trackOnce('ticket', 'wrapped_cta_clicked', { source: 'home_ticket' });
  expect(sdk.capture).not.toHaveBeenCalled();
  await analytics.initAnalytics();
  expect(sdk.capture.mock.calls.map(([event, props, opts]) => [event, props.route, +opts.timestamp])).toEqual([
    ['$pageview', '/', 1000], ['$pageview', '/wrapped', 1001], ['$pageview', '/wrapped/:ref', 1002],
    ['wrapped_cta_clicked', undefined, 1002],
  ]);
  expect(sdk.register).toHaveBeenCalledWith({ app_env: 'staging' });
});

it('selects public venue properties and removes sensitive fields', async () => {
  const { pubProps, sanitize } = await import('./analytics');
  expect(pubProps({ venueRef: 2, name: 'Pub', address: { town: 'York' }, id: 1, isClosed: false, franchise: '' }))
    .toEqual({ pub_ref: '2', pub_name: 'Pub', pub_town: 'York' });
  expect(sanitize({ lat: 1, lng: 2, query: 'private', count: 1 })).toEqual({ count: 1 });
});

it('enables automatic exception capture and preserves error details during sanitization', async () => {
  const { initAnalytics } = await import('./analytics');
  await initAnalytics();
  expect(sdk.init).toHaveBeenCalledWith('unit-test', expect.objectContaining({ capture_exceptions: true }));
  const options = sdk.init.mock.calls[0][1];
  const errors = [{ type: 'TypeError', value: 'Invalid value' }];
  expect(options.before_send({
    event: '$exception',
    properties: { $exception_list: errors, lat: 1, lng: 2, latitude: 1, longitude: 2, query: 'private', search: 'private' },
  })).toEqual({ event: '$exception', properties: { $exception_list: errors } });
});
