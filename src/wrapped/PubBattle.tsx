import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { useMemo, useState } from 'react';
import { CarpetPattern } from './CarpetPattern';
import { TIER_INFO, formatGBP, formatShortPriceBadge } from './helpers';
import type { WrappedDataset, WrappedPub } from './types';

function PubPickerCompact({
  label,
  pubs,
  value,
  onChange,
}: {
  label: string;
  pubs: WrappedPub[];
  value: WrappedPub | null;
  onChange: (pub: WrappedPub | null) => void;
}) {
  const [q, setQ] = useState('');
  const matches = useMemo(() => {
    const norm = q.trim().toLowerCase();
    if (!norm) return pubs.slice(0, 40);
    return pubs
      .filter((p) => `${p.name} ${p.town} ${p.county} ${p.postcode} ${p.isLondon ? 'london' : ''}`.toLowerCase().includes(norm))
      .slice(0, 40);
  }, [pubs, q]);

  return (
    <div className="relative min-w-0">
      <div className="mb-1.5 text-[11px] font-bold tracking-wider text-cream/55 uppercase">{label}</div>
      <Combobox immediate nullable value={value} onChange={onChange} onClose={() => setQ('')}>
        <ComboboxInput
          aria-label={label}
          placeholder="Search any UK Spoons…"
          displayValue={(p: WrappedPub | null) => (p ? `${p.name}, ${p.town}` : '')}
          onChange={(e) => setQ(e.target.value)}
          className="h-11 w-full rounded-xl border border-white/15 bg-black/35 px-3.5 text-sm font-semibold text-cream outline-none focus:border-lime"
        />
        <ComboboxOptions className="absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-60 overflow-y-auto rounded-xl border border-ink/15 bg-paper p-1 text-ink shadow-2xl empty:hidden">
          {matches.map((p) => (
            <ComboboxOption
              key={p.ref}
              value={p}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs data-[focus]:bg-ink/8"
            >
              <span className="truncate">
                <strong className="text-ink">{p.name}</strong>{' '}
                <span className="text-ink/60">{p.town}</span>
              </span>
              <span className="shrink-0 font-bold text-forest">{formatShortPriceBadge(p.index)}</span>
            </ComboboxOption>
          ))}
        </ComboboxOptions>
      </Combobox>
    </div>
  );
}

export function PubBattle({
  data,
  primaryPub,
}: {
  data: WrappedDataset;
  primaryPub: WrappedPub | null;
}) {
  const defaultLeft = useMemo(
    () =>
      primaryPub ??
      data.pubs.find((p) => p.name === 'The Standing Order' && p.town === 'Edinburgh') ??
      data.pubs[0] ??
      null,
    [data.pubs, primaryPub],
  );
  const defaultRight = useMemo(() => {
    const westminster = data.pubs.find((p) => p.name.includes('Moon Under Water, Westminster'));
    if (westminster && westminster.ref !== defaultLeft?.ref) return westminster;
    return data.pubs[data.pubs.length - 1] ?? null;
  }, [data.pubs, defaultLeft]);

  const [leftOverride, setLeftOverride] = useState<WrappedPub | null>(null);
  const [rightOverride, setRightOverride] = useState<WrappedPub | null>(null);
  const [copied, setCopied] = useState(false);

  const left = leftOverride ?? defaultLeft;
  const right = rightOverride ?? defaultRight;

  const presets = useMemo(() => {
    const find = (pred: (p: WrappedPub) => boolean) => data.pubs.find(pred) ?? null;
    return [
      {
        label: 'Edinburgh 525m Gap',
        a: find((p) => p.name === 'The Standing Order' && p.town === 'Edinburgh'),
        b: find((p) => p.name === 'The Booking Office' && p.town === 'Edinburgh'),
      },
      {
        label: 'Saltcoats vs Gatwick',
        a: find((p) => p.rank === 1),
        b: find((p) => p.name === 'The Beehive' && p.town === 'Crawley'),
      },
      {
        label: 'Liverpool vs Manchester',
        a: find((p) => p.town === 'Liverpool' && p.index <= 1.005),
        b: find((p) => p.town === 'Manchester' && p.index >= 1.15),
      },
      {
        label: 'Glasgow Giant vs Heathrow',
        a: find((p) => p.name === 'The Counting House' && p.town === 'Glasgow'),
        b: find((p) => p.name === 'Star Light' && p.town === 'Hounslow'),
      },
    ].filter((x): x is { label: string; a: WrappedPub; b: WrappedPub } => x.a !== null && x.b !== null);
  }, [data.pubs]);

  if (!left || !right) return null;

  const pctDiff = Math.round(((Math.max(left.index, right.index) / Math.min(left.index, right.index)) - 1) * 100);
  const cheaperSide = left.index < right.index ? 'left' : right.index < left.index ? 'right' : 'tie';
  const roundDiff =
    left.roundCost !== null && right.roundCost !== null ? Math.abs(left.roundCost - right.roundCost) : null;

  const sharedDrinks = data.iconicDrinks
    .filter((d) => left.drinks[d.key] !== undefined && right.drinks[d.key] !== undefined)
    .slice(0, 7);

  async function copyBattle() {
    if (!left || !right) return;
    const winner = cheaperSide === 'left' ? left : cheaperSide === 'right' ? right : null;
    const lines = [
      `🍺 Spoons Battle 2026: ${left.name} (${left.town}) vs ${right.name} (${right.town})`,
      winner
        ? `🏆 ${winner.name} is ${pctDiff}% cheaper (${left.index.toFixed(2)}× vs ${right.index.toFixed(2)}×)`
        : `🤝 Dead heat at ${left.index.toFixed(2)}×`,
      left.roundCost && right.roundCost
        ? `🍻 4-Pint Round: ${formatGBP(left.roundCost)} vs ${formatGBP(right.roundCost)}`
        : '',
      `📋 Menu size: ${left.menuSize} vs ${right.menuSize} drinks`,
      `spoons.cheap/wrapped`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-lime uppercase">Head-to-Head Battle</p>
          <h2 className="mt-1 text-2xl font-bold text-cream sm:text-3xl">Pit two Spoons against each other</h2>
          <p className="mt-1 text-sm text-cream/65">
            Settle the group-chat argument: compare your local against your mate’s local or an airport boss.
          </p>
        </div>

        <button
          type="button"
          onClick={copyBattle}
          className="cursor-pointer rounded-xl border border-lime/40 bg-lime/12 px-4 py-2 text-xs font-bold text-lime transition hover:bg-lime/22"
        >
          {copied ? 'Copied receipt ✓' : 'Copy Battle Receipt'}
        </button>
      </div>

      {presets.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setLeftOverride(p.a);
                setRightOverride(p.b);
              }}
              className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-cream/80 transition hover:bg-white/15"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <PubPickerCompact label="Pub A" pubs={data.pubs} value={left} onChange={setLeftOverride} />
        <PubPickerCompact label="Pub B" pubs={data.pubs} value={right} onChange={setRightOverride} />
      </div>

      {/* Verdict banner */}
      <div className="mt-5 rounded-2xl border border-lime/30 bg-lime/10 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-base font-bold text-cream sm:text-lg">
            {cheaperSide === 'tie' ? (
              'Dead heat: identical Spoons pricing tier!'
            ) : (
              <>
                <span className="text-lime">{cheaperSide === 'left' ? left.name : right.name}</span> wins by{' '}
                <span className="text-lime">{pctDiff}%</span>
              </>
            )}
          </div>
          {roundDiff !== null && roundDiff >= 0.05 && (
            <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-bold text-cream">
              {formatGBP(roundDiff)} difference per 4-pint round
            </span>
          )}
        </div>
      </div>

      {/* Tale of the tape */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-black/25">
        {(left.carpet || right.carpet || left.floor || right.floor) && (
          <div className="relative grid h-16 grid-cols-2 overflow-hidden border-b border-white/12">
            <div className="relative overflow-hidden border-r border-white/15">
              <CarpetPattern
                pubRef={left.carpet || left.floor ? left.ref : undefined}
                carpet={left.carpet ?? left.floor}
                kind={left.carpet ? 'carpet' : 'floor'}
                tileWidth={120}
                className="absolute inset-0 opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute right-2 bottom-1.5 left-3 truncate text-[10px] font-bold tracking-wider text-cream uppercase drop-shadow">
                {left.carpet ? '✦ 1 of 1 Carpet' : left.noCarpet ? '🪵 Carpet-Free Pub' : 'Carpet coming soon'}
              </div>
            </div>
            <div className="relative overflow-hidden">
              <CarpetPattern
                pubRef={right.carpet || right.floor ? right.ref : undefined}
                carpet={right.carpet ?? right.floor}
                kind={right.carpet ? 'carpet' : 'floor'}
                tileWidth={120}
                className="absolute inset-0 opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute right-3 bottom-1.5 left-2 truncate text-right text-[10px] font-bold tracking-wider text-cream uppercase drop-shadow">
                {right.carpet ? '✦ 1 of 1 Carpet' : right.noCarpet ? '🪵 Carpet-Free Pub' : 'Carpet coming soon'}
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 bg-white/[0.03] px-3 py-3 text-xs font-bold sm:px-4">
          <div className="min-w-0 truncate text-cream">
            {left.name} <span className="font-normal text-cream/50">({left.town})</span>
          </div>
          <div className="px-2 text-cream/40 uppercase sm:px-3">Stat</div>
          <div className="min-w-0 truncate text-right text-cream">
            {right.name} <span className="font-normal text-cream/50">({right.town})</span>
          </div>
        </div>

        <div className="divide-y divide-white/8 text-xs sm:text-sm">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-2.5 sm:px-4">
            <span className="font-bold" style={{ color: TIER_INFO[left.tier].color }}>
              {formatShortPriceBadge(left.index)}
            </span>
            <span className="px-2 text-[11px] text-cream/50 sm:px-3">vs Normal</span>
            <span className="text-right font-bold" style={{ color: TIER_INFO[right.tier].color }}>
              {formatShortPriceBadge(right.index)}
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-2.5 sm:px-4">
            <span
              className={`font-bold ${
                left.roundCost !== null && right.roundCost !== null && left.roundCost < right.roundCost
                  ? 'text-teal-300'
                  : 'text-cream'
              }`}
            >
              {formatGBP(left.roundCost)}
            </span>
            <span className="px-2 text-[11px] text-cream/50 sm:px-3">4-Pint Round</span>
            <span
              className={`text-right font-bold ${
                left.roundCost !== null && right.roundCost !== null && right.roundCost < left.roundCost
                  ? 'text-teal-300'
                  : 'text-cream'
              }`}
            >
              {formatGBP(right.roundCost)}
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-2.5 sm:px-4">
            <span className={`font-bold ${left.u2Count > 0 ? 'text-lime' : 'text-orange-300'}`}>
              {left.u2Count > 0 ? `${left.u2Count} left` : 'None'}
            </span>
            <span className="px-2 text-[11px] text-cream/50 sm:px-3">Under £2</span>
            <span className={`text-right font-bold ${right.u2Count > 0 ? 'text-lime' : 'text-orange-300'}`}>
              {right.u2Count > 0 ? `${right.u2Count} left` : 'None'}
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-2.5 sm:px-4">
            <span className={`font-bold ${left.menuSize > right.menuSize ? 'text-lime' : 'text-cream'}`}>
              {left.menuSize}
            </span>
            <span className="px-2 text-[11px] text-cream/50 sm:px-3">Drinks</span>
            <span className={`text-right font-bold ${right.menuSize > left.menuSize ? 'text-lime' : 'text-cream'}`}>
              {right.menuSize}
            </span>
          </div>

          {sharedDrinks.map((d) => {
            const pL = left.drinks[d.key];
            const pR = right.drinks[d.key];
            return (
              <div key={d.key} className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-2 sm:px-4">
                <span className={`font-semibold ${pL < pR ? 'text-teal-300' : pL > pR ? 'text-orange-300' : 'text-cream/85'}`}>
                  {formatGBP(pL)}
                </span>
                <span className="px-2 text-[11px] text-cream/55 sm:px-3">{d.name}</span>
                <span
                  className={`text-right font-semibold ${pR < pL ? 'text-teal-300' : pR > pL ? 'text-orange-300' : 'text-cream/85'}`}
                >
                  {formatGBP(pR)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
