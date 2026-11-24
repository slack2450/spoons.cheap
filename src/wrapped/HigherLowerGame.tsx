import { useMemo, useState } from 'react';
import { TIER_INFO, formatGBP, formatShortPriceBadge } from './helpers';
import type { WrappedPub } from './types';

type Pair = {
  left: WrappedPub;
  right: WrappedPub;
};

function buildRounds(pubs: WrappedPub[], seed: number): Pair[] {
  // Deterministic-per-game seeded shuffle picking interesting contrasting pairs
  const eligible = pubs.filter((p) => p.drinks.carling !== undefined || p.drinks.guinness !== undefined);
  if (eligible.length < 10) return [];

  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const buckets = {
    cheap: eligible.filter((p) => p.index <= 1.01),
    mid: eligible.filter((p) => p.index > 1.03 && p.index < 1.25),
    pricey: eligible.filter((p) => p.index >= 1.25),
  };

  const pick = (arr: WrappedPub[]) => arr[Math.floor(rand() * arr.length)];
  const rounds: Pair[] = [];
  const used = new Set<string>();

  const attempts = 200;
  for (let t = 0; t < attempts && rounds.length < 5; t++) {
    // Mix tricky mid-vs-mid, cheap-vs-mid, and london-vs-airport comparisons
    const mode = rounds.length % 3;
    let a: WrappedPub;
    let b: WrappedPub;
    if (mode === 0 && buckets.mid.length > 5 && buckets.pricey.length > 5) {
      a = pick(buckets.mid);
      b = pick(buckets.pricey);
    } else if (mode === 1 && buckets.cheap.length > 5 && buckets.mid.length > 5) {
      a = pick(buckets.cheap);
      b = pick(buckets.mid);
    } else {
      a = pick(eligible);
      b = pick(eligible);
    }

    if (a.ref === b.ref || used.has(a.ref) || used.has(b.ref)) continue;
    if (Math.abs(a.index - b.index) < 0.05) continue;

    used.add(a.ref);
    used.add(b.ref);
    rounds.push(rand() > 0.5 ? { left: a, right: b } : { left: b, right: a });
  }

  return rounds;
}

export function HigherLowerGame({
  pubs,
  onSelectPub,
}: {
  pubs: WrappedPub[];
  onSelectPub: (pub: WrappedPub) => void;
}) {
  const [seed, setSeed] = useState(() => Math.floor(Date.now() % 100000));
  const rounds = useMemo(() => buildRounds(pubs, seed), [pubs, seed]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<'left' | 'right' | null>(null);
  const [copied, setCopied] = useState(false);

  const done = results.length >= rounds.length && rounds.length > 0;
  const current = rounds[roundIdx];

  function handleGuess(side: 'left' | 'right') {
    if (!current || picked !== null) return;
    const winner = current.left.index >= current.right.index ? 'left' : 'right';
    const correct = side === winner;
    setPicked(side);
    setResults((prev) => [...prev, correct]);
  }

  function nextRound() {
    setPicked(null);
    setRoundIdx((i) => i + 1);
  }

  function restart() {
    setSeed((s) => s + 7919);
    setRoundIdx(0);
    setResults([]);
    setPicked(null);
    setCopied(false);
  }

  async function copyScore() {
    const score = results.filter(Boolean).length;
    const grid = results.map((ok) => (ok ? '🟩' : '🟥')).join('');
    const text = `🍺 Spoons Tax 2026: ${score}/${results.length}\n${grid}\nCan you beat my score? spoons.cheap/wrapped`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  if (rounds.length === 0) return null;

  const score = results.filter(Boolean).length;

  return (
    <section className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-lime uppercase">Mini-Game</p>
          <h2 className="mt-1 text-2xl font-bold text-cream sm:text-3xl">Which Spoons charges more?</h2>
          <p className="mt-1 text-sm text-cream/65">5 rounds of real UK pub prices. Share your score in the group chat.</p>
        </div>
        <div className="flex items-center gap-1.5" aria-label="Round progress">
          {rounds.map((_, idx) => {
            const res = results[idx];
            const cls =
              res === true
                ? 'bg-lime text-forest'
                : res === false
                  ? 'bg-orange-500 text-white'
                  : idx === roundIdx && !done
                    ? 'border border-lime bg-lime/15 text-lime'
                    : 'bg-white/10 text-white/40';
            return (
              <span
                key={idx}
                className={`grid size-8 place-items-center rounded-lg text-xs font-bold transition ${cls}`}
              >
                {res === true ? '✓' : res === false ? '×' : idx + 1}
              </span>
            );
          })}
        </div>
      </div>

      {!done && current && (
        <div className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {(['left', 'right'] as const).map((side) => {
              const pub = current[side];
              const other = side === 'left' ? current.right : current.left;
              const isWinner = pub.index >= other.index;
              const revealed = picked !== null;
              const tier = TIER_INFO[pub.tier];

              let borderCls = 'border-white/15 hover:border-lime/60 hover:bg-white/[0.07]';
              if (revealed) {
                borderCls = isWinner
                  ? 'border-lime bg-lime/10'
                  : picked === side
                    ? 'border-orange-400 bg-orange-500/10'
                    : 'border-white/10 opacity-70';
              }

              return (
                <button
                  key={pub.ref}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleGuess(side)}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${borderCls} ${revealed ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <div>
                    <span className="text-xs font-semibold tracking-wider text-cream/55 uppercase">
                      {pub.town}
                      {pub.county && pub.county !== pub.town ? `, ${pub.county}` : ''}
                    </span>
                    <div className="mt-1 text-xl font-bold text-cream">{pub.name}</div>
                    {pub.postcode && <div className="mt-0.5 text-xs text-cream/45">{pub.postcode}</div>}
                  </div>

                  {revealed ? (
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-2xl font-bold" style={{ color: tier.color }}>
                          {formatShortPriceBadge(pub.index)}
                        </span>
                        <span className="text-xs font-semibold text-cream/70">{tier.label}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-cream/65">
                        {pub.drinks.carling !== undefined && <span>Carling {formatGBP(pub.drinks.carling)}</span>}
                        {pub.drinks.guinness !== undefined && <span>Guinness {formatGBP(pub.drinks.guinness)}</span>}
                        {pub.drinks.peroni !== undefined && <span>Peroni {formatGBP(pub.drinks.peroni)}</span>}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-lime">
                      <span>Tap if pricier</span>
                      <span aria-hidden="true">→</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-black/25 px-4 py-3">
              <p className="text-sm font-semibold text-cream">
                {results[results.length - 1] ? 'Spot on! ' : 'Caught out! '}
                <span className="font-normal text-cream/75">
                  {current.left.index >= current.right.index ? current.left.name : current.right.name} is{' '}
                  {Math.round(
                    (Math.max(current.left.index, current.right.index) /
                      Math.min(current.left.index, current.right.index) -
                      1) *
                      100,
                  )}
                  % pricier.
                </span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPub(current.left.index >= current.right.index ? current.left : current.right)}
                  className="cursor-pointer rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-cream/85 hover:bg-white/10"
                >
                  Inspect pub
                </button>
                <button
                  type="button"
                  onClick={nextRound}
                  className="cursor-pointer rounded-xl bg-lime px-4 py-2 text-sm font-bold text-forest hover:brightness-105"
                >
                  {roundIdx === rounds.length - 1 ? 'See score' : 'Next round →'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="mt-6 rounded-2xl border border-lime/30 bg-lime/10 p-6 text-center">
          <p className="text-sm font-semibold tracking-wider text-lime uppercase">Final Score</p>
          <div className="mt-1 text-5xl font-bold text-cream">
            {score} / {results.length}
          </div>
          <div className="mt-2 text-2xl tracking-widest" aria-label="Emoji score grid">
            {results.map((ok) => (ok ? '🟩' : '🟥')).join('')}
          </div>
          <p className="mt-2 text-sm text-cream/80">
            {score === 5
              ? 'Certified Spoons Sommelier. You know every carpet in the UK.'
              : score >= 3
                ? 'Solid pub instincts. You can smell an airport markup from a mile away.'
                : 'You might be paying £7.79 for Peroni without realising it.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={copyScore}
              className="cursor-pointer rounded-xl bg-lime px-5 py-2.5 text-sm font-bold text-forest transition hover:brightness-105"
            >
              {copied ? 'Copied for WhatsApp ✓' : 'Copy emoji score'}
            </button>
            <button
              type="button"
              onClick={restart}
              className="cursor-pointer rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-cream hover:bg-white/10"
            >
              Play 5 more
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
