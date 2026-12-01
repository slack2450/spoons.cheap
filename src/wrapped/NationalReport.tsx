import { useState } from 'react';
import { formatDistance, formatGBP, formatShortPriceBadge, formatSignedPct } from './helpers';
import type { WrappedDataset } from './types';

type TabId = 'cities' | 'walks' | 'shame' | 'spreads' | 'extremes' | 'menu' | 'hikes';

const TABS: { id: TabId; label: string }[] = [
  { id: 'cities', label: 'City Rivalries' },
  { id: 'walks', label: '5-Min Walk Tax' },
  { id: 'shame', label: '£5 Carling & Menus' },
  { id: 'spreads', label: 'Pint Spreads' },
  { id: 'extremes', label: 'Cheapest vs Priciest' },
  { id: 'menu', label: 'New & Gone Drinks' },
  { id: 'hikes', label: 'Biggest Price Jumps' },
];

export function NationalReport({
  data,
  onSelectRef,
}: {
  data: WrappedDataset;
  onSelectRef: (ref: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('cities');

  const sub2Pct = Math.round((data.meta.sub2PubCount / Math.max(1, data.meta.pubCount)) * 100);
  const peroni5Pct = Math.round((data.meta.peroni5Count / Math.max(1, data.meta.pubCount)) * 100);

  return (
    <section className="rounded-3xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-8">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-lime uppercase">The State of Spoons 2026</p>
        <h2 className="mt-1 text-2xl font-bold text-cream sm:text-3xl">UK League Tables &amp; Weird Finds</h2>
        <p className="mt-1 text-sm text-cream/65">
          Tap any pub or city below to jump straight into its 2026 Wrapped.
        </p>
      </div>

      {/* Mobile-friendly wrapping pill tabs */}
      <div className="mt-5 flex flex-wrap gap-1.5 sm:gap-2" role="tablist" aria-label="National report sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
              tab === t.id
                ? 'bg-lime text-forest shadow-sm'
                : 'border border-white/15 bg-white/5 text-cream/80 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'cities' && (
          <div className="space-y-5">
            {/* Headline rivalry callouts */}
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-orange-400/25 bg-orange-500/10 p-4">
                <div className="text-[11px] font-bold tracking-wider text-orange-300 uppercase">North West Derby</div>
                <div className="mt-1 text-base font-bold text-cream sm:text-lg">Manchester +£1/pint vs Liverpool</div>
                <p className="mt-1 text-xs leading-relaxed text-cream/75">
                  Manchester Spoons charge £3.99 for Carling &amp; £4.95 for Guinness. Liverpool is £2.99 &amp; £3.99.
                </p>
              </div>

              <div className="rounded-2xl border border-lime/25 bg-lime/10 p-4">
                <div className="text-[11px] font-bold tracking-wider text-lime uppercase">Scottish Derby</div>
                <div className="mt-1 text-base font-bold text-cream sm:text-lg">Edinburgh +16% pricier than Glasgow</div>
                <p className="mt-1 text-xs leading-relaxed text-cream/75">
                  Glasgow keeps normal Spoons prices AND has Britain’s biggest drinks menus (up to 253 drinks).
                </p>
              </div>

              <div className="rounded-2xl border border-teal-400/25 bg-teal-400/10 p-4">
                <div className="text-[11px] font-bold tracking-wider text-teal-300 uppercase">London Plot Twist</div>
                <div className="mt-1 text-base font-bold text-cream sm:text-lg">Outer London beats Manchester</div>
                <p className="mt-1 text-xs leading-relaxed text-cream/75">
                  Across all 88 London Spoons, a typical round is £15.01, cheaper than Manchester (£16.87) &amp;
                  Edinburgh (£17.10). Only Zone 1 stations spike.
                </p>
              </div>
            </div>

            {/* MOBILE: Native card list (ZERO horizontal swiping!) */}
            <div className="space-y-2.5 sm:hidden">
              {data.cities.map((c) => (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => onSelectRef(c.dearestRef)}
                  className="w-full cursor-pointer rounded-2xl border border-white/10 bg-black/25 p-4 text-left active:bg-white/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-bold text-cream">{c.city}</span>
                      <span className="ml-2 text-xs text-cream/50">{c.pubs} pubs</span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        c.medianIndex >= 1.25
                          ? 'bg-orange-500/20 text-orange-300'
                          : c.medianIndex > 1.03
                            ? 'bg-amber-400/20 text-amber-300'
                            : 'bg-lime/15 text-lime'
                      }`}
                    >
                      {formatShortPriceBadge(c.medianIndex)}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-2.5 text-xs">
                    <div>
                      <div className="text-[10px] text-cream/45 uppercase">Carling</div>
                      <div className="font-bold text-cream">{formatGBP(c.medianCarling)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-cream/45 uppercase">Guinness</div>
                      <div className="font-bold text-cream">{formatGBP(c.medianGuinness)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-cream/45 uppercase">4-Pint Round</div>
                      <div className="font-bold text-lime">{formatGBP(c.medianRound)}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* DESKTOP: Clean full table */}
            <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-black/25 sm:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] font-bold tracking-wider text-cream/55 uppercase">
                  <tr>
                    <th className="px-4 py-3">City (4+ pubs)</th>
                    <th className="px-3 py-3 text-right">Pubs</th>
                    <th className="px-3 py-3 text-right">vs Normal</th>
                    <th className="px-3 py-3 text-right">Carling</th>
                    <th className="px-3 py-3 text-right">Guinness</th>
                    <th className="px-4 py-3 text-right">4-Pint Round</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {data.cities.map((c) => (
                    <tr key={c.city} className="hover:bg-white/[0.04]">
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectRef(c.dearestRef)}
                          className="cursor-pointer font-bold text-cream hover:text-lime"
                        >
                          {c.city}
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-right text-cream/65">{c.pubs}</td>
                      <td className="px-3 py-2.5 text-right font-bold">
                        <span
                          className={
                            c.medianIndex >= 1.25
                              ? 'text-orange-300'
                              : c.medianIndex > 1.03
                                ? 'text-amber-300'
                                : 'text-lime'
                          }
                        >
                          {formatShortPriceBadge(c.medianIndex)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right text-cream/85">{formatGBP(c.medianCarling)}</td>
                      <td className="px-3 py-2.5 text-right text-cream/85">{formatGBP(c.medianGuinness)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-cream">{formatGBP(c.medianRound)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'walks' && (
          <div className="grid gap-3 md:grid-cols-2">
            {data.walkHacks.map((hack) => (
              <div
                key={`${hack.cheapRef}-${hack.priceyRef}`}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-white/10 bg-black/25 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-orange-500/20 px-2.5 py-1 text-xs font-bold text-orange-300">
                    +{hack.pctPricier}% pricier
                  </span>
                  <span className="text-xs font-semibold text-cream/60">
                    🚶 {hack.walkMin} min walk · {formatDistance(hack.distM)}
                  </span>
                </div>
                <div className="mt-3 flex flex-col gap-2 text-sm sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <button
                    type="button"
                    onClick={() => onSelectRef(hack.cheapRef)}
                    className="min-w-0 cursor-pointer rounded-xl bg-teal-400/10 p-3 text-left transition hover:bg-teal-400/20"
                  >
                    <div className="text-[11px] font-bold text-teal-300">Cheaper · {formatShortPriceBadge(hack.cheapIndex)}</div>
                    <div className="mt-0.5 leading-snug font-bold text-cream">{hack.cheapName}</div>
                    <div className="text-xs text-cream/55">{hack.cheapTown}</div>
                  </button>
                  <span className="text-center text-xs font-bold text-cream/40">vs</span>
                  <button
                    type="button"
                    onClick={() => onSelectRef(hack.priceyRef)}
                    className="min-w-0 cursor-pointer rounded-xl bg-orange-500/10 p-3 text-left transition hover:bg-orange-500/20"
                  >
                    <div className="text-[11px] font-bold text-orange-300">Pricier · {formatShortPriceBadge(hack.priceyIndex)}</div>
                    <div className="mt-0.5 leading-snug font-bold text-cream">{hack.priceyName}</div>
                    <div className="text-xs text-cream/55">{hack.priceyTown}</div>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'shame' && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="min-w-0 rounded-2xl border border-lime/25 bg-lime/[0.07] p-4">
                <div className="text-xs font-bold tracking-wider text-lime uppercase">Pints Under £2 Still Alive</div>
                <div className="mt-1 text-3xl font-bold text-cream">{sub2Pct}%</div>
                <p className="mt-1 text-xs text-cream/70">
                  {data.meta.sub2PubCount} of {data.meta.pubCount} UK Spoons still pour a full pint under £2.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] p-4">
                <div className="text-xs font-bold tracking-wider text-amber-300 uppercase">£5+ Peroni Club</div>
                <div className="mt-1 text-3xl font-bold text-cream">{data.meta.peroni5Count} pubs</div>
                <p className="mt-1 text-xs text-cream/70">
                  {peroni5Pct}% of UK Spoons now charge £5 or more for Peroni.
                </p>
              </div>
              <div className="min-w-0 rounded-2xl border border-pink-400/25 bg-pink-400/[0.07] p-4">
                <div className="text-xs font-bold tracking-wider text-pink-300 uppercase">£5+ Carling Hall of Shame</div>
                <div className="mt-1 text-3xl font-bold text-cream">{data.meta.carling5Count} pubs</div>
                <p className="mt-1 text-xs text-cream/70">
                  Only 10 pubs in the UK charge £5+ for Carling, peaking at £6.69.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="min-w-0 rounded-2xl border border-pink-400/25 bg-pink-400/[0.06] p-4">
                <h3 className="text-sm font-bold tracking-wider text-pink-300 uppercase">
                  The £5+ Carling Hall of Shame
                </h3>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {data.carling5Club.map((p) => (
                    <li key={p.ref}>
                      <button
                        type="button"
                        onClick={() => onSelectRef(p.ref)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2 text-left hover:bg-black/35"
                      >
                        <div className="min-w-0">
                          <div className="leading-snug font-bold text-cream">{p.name}</div>
                          <div className="text-xs text-cream/55">{p.town}</div>
                        </div>
                        <span className="shrink-0 font-bold text-pink-300">{formatGBP(p.carling)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {data.rarestPubs && data.rarestPubs.length > 0 && (
                <div className="min-w-0 rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4">
                  <h3 className="text-sm font-bold tracking-wider text-amber-300 uppercase">
                    Most 1-of-1 Exclusive Drinks
                  </h3>
                  <p className="mt-1 text-xs text-cream/60">
                    {data.meta.exclusiveDrinkCount ?? 290} drinks are poured at only one Spoons in the UK.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {data.rarestPubs.map((p) => (
                      <li key={p.ref}>
                        <button
                          type="button"
                          onClick={() => onSelectRef(p.ref)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2 text-left hover:bg-black/35"
                        >
                          <div className="min-w-0">
                            <div className="leading-snug font-bold text-cream">
                              {p.name} <span className="text-xs font-normal text-cream/55">{p.town}</span>
                            </div>
                            {p.sample.length > 0 && (
                              <div className="mt-0.5 text-xs text-amber-200/80">{p.sample.join(' · ')}</div>
                            )}
                          </div>
                          <span className="shrink-0 font-bold text-amber-300">{p.exclusives} excl.</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(() => {
                const carpetFree = data.pubs.filter((p) => p.noCarpet);
                if (carpetFree.length === 0) return null;
                return (
                  <div className="min-w-0 rounded-2xl border border-orange-300/25 bg-orange-400/[0.06] p-4">
                    <h3 className="text-sm font-bold tracking-wider text-orange-300 uppercase">
                      🪵 The Carpet-Free Club
                    </h3>
                    <p className="mt-1 text-xs text-cream/60">
                      {data.meta.carpetCount ?? 768} UK Spoons have custom Axminster carpets. Only {carpetFree.length}{' '}
                      have no carpet at all.
                    </p>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {carpetFree.map((p) => (
                        <li key={p.ref}>
                          <button
                            type="button"
                            onClick={() => onSelectRef(p.ref)}
                            className="flex w-full cursor-pointer flex-col rounded-lg bg-black/20 px-3 py-2 text-left hover:bg-black/35"
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="leading-snug font-bold text-cream">{p.name}</span>
                              <span className="shrink-0 text-xs text-cream/55">{p.town}</span>
                            </div>
                            {p.noCarpetNote && (
                              <div className="mt-0.5 text-xs leading-snug text-orange-200/80">{p.noCarpetNote}</div>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}

              <div className="min-w-0 rounded-2xl border border-teal-400/25 bg-teal-400/[0.06] p-4">
                <h3 className="text-sm font-bold tracking-wider text-teal-300 uppercase">
                  Biggest Drinks Menus in the UK
                </h3>
                <p className="mt-1 text-xs text-cream/60">Scotland completely dominates the top of the list.</p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {data.biggestMenus.map((p) => (
                    <li key={p.ref}>
                      <button
                        type="button"
                        onClick={() => onSelectRef(p.ref)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2 text-left hover:bg-black/35"
                      >
                        <div className="min-w-0">
                          <div className="leading-snug font-bold text-cream">{p.name}</div>
                          <div className="text-xs text-cream/55">{p.town}</div>
                        </div>
                        <span className="shrink-0 font-bold text-teal-300">{p.menuSize} drinks</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0 rounded-2xl border border-orange-400/25 bg-orange-400/[0.06] p-4">
                <h3 className="text-sm font-bold tracking-wider text-orange-300 uppercase">
                  Smallest Menus (Pay More, Get Less)
                </h3>
                <p className="mt-1 text-xs text-cream/60">Airports charge almost double for a quarter of the choice.</p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {data.smallestMenus.map((p) => (
                    <li key={p.ref}>
                      <button
                        type="button"
                        onClick={() => onSelectRef(p.ref)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2 text-left hover:bg-black/35"
                      >
                        <div className="min-w-0">
                          <div className="leading-snug font-bold text-cream">{p.name}</div>
                          <div className="text-xs text-cream/55">{p.town}</div>
                        </div>
                        <span className="shrink-0 font-bold text-orange-300">{p.menuSize} drinks</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'spreads' && (
          <div className="space-y-3">
            {data.iconicDrinks.map((drink) => (
              <div key={drink.key} className="min-w-0 rounded-2xl border border-white/10 bg-black/25 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-base font-bold text-cream">{drink.name}</h3>
                    <span className="text-xs text-cream/50">{drink.serving}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-bold text-cream">
                      {formatGBP(drink.spread)} gap
                    </span>
                    {drink.yoyPct !== null && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          drink.yoyPct <= 0
                            ? 'bg-teal-400/15 text-teal-300'
                            : drink.yoyPct >= 7
                              ? 'bg-orange-500/20 text-orange-300'
                              : 'bg-lime/15 text-lime'
                        }`}
                      >
                        {drink.yoyPct === 0 ? '£0 rise' : `${formatSignedPct(drink.yoyPct)} in 2026`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2 text-xs sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <button
                    type="button"
                    onClick={() => onSelectRef(drink.minPub.ref)}
                    className="flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl bg-teal-400/10 px-3 py-2.5 text-left hover:bg-teal-400/20"
                  >
                    <div className="min-w-0">
                      <div className="leading-snug font-bold text-cream">{drink.minPub.name}</div>
                      <div className="text-[11px] text-cream/60">{drink.minPub.town}</div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-teal-300">{formatGBP(drink.minPrice)}</span>
                  </button>
                  <div className="text-center text-cream/55">
                    typical <strong className="text-cream">{formatGBP(drink.medianPrice)}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectRef(drink.maxPub.ref)}
                    className="flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl bg-orange-500/10 px-3 py-2.5 text-left hover:bg-orange-500/20"
                  >
                    <div className="min-w-0">
                      <div className="leading-snug font-bold text-cream">{drink.maxPub.name}</div>
                      <div className="text-[11px] text-cream/60">{drink.maxPub.town}</div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-orange-300">{formatGBP(drink.maxPrice)}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'extremes' && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-teal-400/25 bg-teal-400/[0.06] p-4">
              <h3 className="text-sm font-bold tracking-wider text-teal-300 uppercase">
                Cheapest 10 Spoons in the UK
              </h3>
              <ol className="mt-3 space-y-2">
                {data.cheapestPubs.map((p, idx) => (
                  <li key={p.ref}>
                    <button
                      type="button"
                      onClick={() => onSelectRef(p.ref)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/10"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="w-5 shrink-0 text-xs font-bold text-teal-300/75">#{idx + 1}</span>
                        <span className="min-w-0">
                          <span className="block leading-snug font-bold text-cream">{p.name}</span>
                          <span className="block text-xs text-cream/55">{p.town}</span>
                        </span>
                      </span>
                      <span className="shrink-0 font-bold text-teal-300">{formatShortPriceBadge(p.index)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="min-w-0 rounded-2xl border border-pink-400/25 bg-pink-400/[0.06] p-4">
              <h3 className="text-sm font-bold tracking-wider text-pink-300 uppercase">
                Priciest 10 Spoons in the UK
              </h3>
              <ol className="mt-3 space-y-2">
                {data.dearestPubs.map((p, idx) => (
                  <li key={p.ref}>
                    <button
                      type="button"
                      onClick={() => onSelectRef(p.ref)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/10"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="w-5 shrink-0 text-xs font-bold text-pink-300/75">#{idx + 1}</span>
                        <span className="min-w-0">
                          <span className="block leading-snug font-bold text-cream">{p.name}</span>
                          <span className="block text-xs text-cream/55">{p.town}</span>
                        </span>
                      </span>
                      <span className="shrink-0 font-bold text-pink-300">{formatShortPriceBadge(p.index)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {tab === 'menu' && (
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="min-w-0 rounded-2xl border border-lime/25 bg-lime/[0.06] p-4">
              <h3 className="text-sm font-bold tracking-wider text-lime uppercase">2026 Newcomers</h3>
              <p className="mt-1 text-xs text-cream/60">Barely anywhere last year → everywhere now.</p>
              <ul className="mt-3 space-y-2 text-sm">
                {data.newDrinks.slice(0, 8).map((d) => (
                  <li key={d.name} className="flex items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2">
                    <span className="min-w-0 leading-snug text-cream">{d.name}</span>
                    <span className="shrink-0 text-xs font-bold text-lime">{d.after} pubs</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 rounded-2xl border border-orange-400/25 bg-orange-400/[0.06] p-4">
              <h3 className="text-sm font-bold tracking-wider text-orange-300 uppercase">RIP in 2026</h3>
              <p className="mt-1 text-xs text-cream/60">Menu regulars that disappeared across the chain.</p>
              <ul className="mt-3 space-y-2 text-sm">
                {data.goneDrinks.slice(0, 8).map((d) => (
                  <li key={d.name} className="flex items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2">
                    <span className="min-w-0 leading-snug text-cream">{d.name}</span>
                    <span className="shrink-0 text-xs font-bold text-orange-300">
                      {d.before} → {d.after}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 rounded-2xl border border-teal-400/25 bg-teal-400/[0.06] p-4">
              <h3 className="text-sm font-bold tracking-wider text-teal-300 uppercase">Surprise Price Cuts</h3>
              <p className="mt-1 text-xs text-cream/60">Exact same drink, actually cheaper than last year.</p>
              <ul className="mt-3 space-y-2 text-sm">
                {data.spiritCuts.map((d) => (
                  <li key={d.name} className="flex items-center justify-between gap-3 rounded-lg bg-black/20 px-3 py-2">
                    <span className="min-w-0 leading-snug text-cream">{d.name}</span>
                    <span className="shrink-0 text-xs font-bold text-teal-300">
                      {formatGBP(d.before)} → {formatGBP(d.after)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'hikes' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.biggestHikers.map((p, idx) => (
              <button
                key={p.ref}
                type="button"
                onClick={() => onSelectRef(p.ref)}
                className="flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 text-left transition hover:border-orange-400/40 hover:bg-black/35"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-orange-300/80">#{idx + 1} biggest jump</div>
                  <div className="mt-0.5 leading-snug text-base font-bold text-cream">{p.name}</div>
                  <div className="text-xs text-cream/55">
                    {p.town} · now {formatShortPriceBadge(p.index)}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold text-orange-300">{formatSignedPct(p.yoyPct)}</div>
                  <div className="text-[11px] text-cream/50">over the year</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
