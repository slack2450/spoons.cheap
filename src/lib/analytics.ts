import type { Venue } from '../api/types';
import type { WrappedPub } from '../wrapped/types';

export function pubProps(pub: Venue | WrappedPub) {
  if ('venueRef' in pub) return { pub_ref: String(pub.venueRef), pub_name: pub.name, pub_town: pub.address.town };
  return { pub_ref: pub.ref, pub_name: pub.name, pub_town: pub.town, pub_tier: pub.tier,
    pub_is_london: pub.isLondon, pub_has_carpet: Boolean(pub.carpet) };
}
type Pub = ReturnType<typeof pubProps>;
type Surface = 'home' | 'wrapped_picker';
type Run = { run_id: string };
export type Entry = 'deep_link' | 'picker_search' | 'picker_nearest' | 'walk_slide' | 'explore';
type Trigger = 'button' | 'shake';
type EventMap = {
  $pageview: { route: string };
  pub_selected: Pub & { via: 'nearest' | 'search' };
  wrapped_cta_clicked: { source: 'home_ticket' | 'pub_header' };
  location_requested: { surface: Surface; result: 'granted' | 'denied' | 'unavailable' };
  carpet_shuffled: { surface: Surface; carpet_ref: string; count: number };
  outbound_click: { target: 'spoonscarpets' | 'justgiving'; source: Surface | 'carpet_slide' | 'charity_slide'; pub_ref: string; pint_price?: number | null };
  wrapped_story_started: Run & Pub & { entry: Entry; slide_count: number };
  wrapped_explore_opened: { source: 'picker' | 'share_slide' };
  wrapped_slide_viewed: Run & Pub & { slide_kind: string; slide_index: number; slide_count: number };
  wrapped_story_completed: Run & Pub & { duration_s: number };
  wrapped_interaction: Run & { slide_kind: string; control: string; value: string | boolean };
  split_g_opened: Run & { trigger: Trigger };
  split_g_closed: Run & { trigger: Trigger; duration_s: number };
  ledger_opened: Run & Pub & { trigger: 'runner_up' | 'explore_button' };
  ledger_closed: Run & { cards_viewed: number; filters_used: number; searched: boolean; duration_s: number };
  wrapped_share: Pub & { method: 'native' | 'save_image' | 'copy_link' | 'wallpaper'; outcome: 'success' | 'fallback_download' | 'cancelled' | 'failed'; background: string };
};
type Item = { event: keyof EventMap; props: Record<string, unknown>; timestamp: number; instant?: boolean };
let sink: ((item: Item) => void) | undefined;
const queue: Item[] = [];
const seen = new Set<string>();
let init: Promise<void> | undefined;
let disabled = false;
const flag = 'spoons_no_analytics';
function blocked() {
  if (disabled || import.meta.env.MODE === 'test' || navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return true;
  try { return localStorage.getItem(flag) === '1'; } catch { return false; }
}
export function sanitize(props: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(props).filter(([key]) => !/^(lat|lng|latitude|longitude|query|search)$/i.test(key)));
}
export function setAnalyticsSink(next: NonNullable<typeof sink>) {
  sink = next;
  for (const item of queue.splice(0)) if (!blocked()) next(item);
}
export function applyAnalyticsPreference() {
  const choice = new URLSearchParams(window.location.search).get('analytics');
  if (choice === 'off') disabled = true;
  try {
    if (disabled) localStorage.setItem(flag, '1');
    if (choice === 'on') localStorage.removeItem(flag);
  } catch { /* Storage can be unavailable. */ }
}
export function initAnalytics() {
  if (init) return init;
  applyAnalyticsPreference();
  const key = import.meta.env.VITE_POSTHOG_KEY?.trim();
  if (blocked() || !key) { queue.length = 0; return; }
  init = import('posthog-js').then(({ default: ph }) => {
    if (blocked()) { queue.length = 0; return; }
    ph.init(key, {
      api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com', ui_host: 'https://eu.posthog.com',
      persistence: 'memory', person_profiles: 'identified_only', autocapture: false,
      capture_pageview: false,
      capture_exceptions: true,
      capture_pageleave: true,
      disable_session_recording: false,
      session_recording: {
        maskAllInputs: true,
        recordCrossOriginIframes: false,
        blockSelector: 'iframe, .landing-options',
        recordHeaders: false,
        recordBody: false,
      },
      enable_recording_console_log: false,
      disable_surveys: true,
      advanced_disable_feature_flags: true,
      property_denylist: ['$current_url', '$referrer', '$initial_referrer', '$initial_current_url'],
      before_send: event => {
        if (!event || blocked()) return null;
        event.properties = sanitize(event.properties);
        return event;
      },
    });
    const host = window.location.hostname;
    ph.register({ app_env: ['spoons.cheap', 'www.spoons.cheap'].includes(host) ? 'production' : host.endsWith('.pages.dev') ? 'staging' : 'development' });
    setAnalyticsSink(item => ph.capture(item.event, item.props, { timestamp: new Date(item.timestamp), send_instantly: item.instant }));
  }).catch(() => { disabled = true; queue.length = 0; });
  return init;
}
export function track<E extends keyof EventMap>(event: E, properties: EventMap[E], opts?: { instant?: boolean }) {
  if (blocked() || new URLSearchParams(window.location.search).get('analytics') === 'off') { queue.length = 0; return; }
  const props = sanitize(properties);
  if (import.meta.env.VITE_ANALYTICS_DEBUG === '1') console.debug('[analytics]', event, props);
  if (!import.meta.env.VITE_POSTHOG_KEY?.trim()) return;
  const item = { event, props, timestamp: Date.now(), instant: opts?.instant };
  if (sink) sink(item);
  else if (queue.length < 32) queue.push(item);
}
export function trackOnce<E extends keyof EventMap>(key: string, event: E, props: EventMap[E]) {
  if (seen.has(key)) return;
  seen.add(key);
  track(event, props);
}
let lastPath: string | undefined;
export function trackPageview(pathname: string) {
  if (lastPath === pathname) return;
  lastPath = pathname;
  const route = pathname === '/' ? '/' : /^\/wrapped\/?$/.test(pathname) ? '/wrapped' : /^\/wrapped\/[^/]+\/?$/.test(pathname) ? '/wrapped/:ref' : undefined;
  if (route) track('$pageview', { route });
}
