import { formatGBP } from '../../helpers';
import type { BargainItem, WrappedPub } from '../../types';
import type { BargainTab } from '../types';

type BargainBoard = {
  count: number;
  unitLabel: string;
  items: BargainItem[];
  emptyText: string;
  footer: string;
};

function bargainBoard(pub: WrappedPub, tab: BargainTab): BargainBoard {
  switch (tab) {
    case 'u2':
      return {
        count: pub.u2Count,
        unitLabel: pub.u2Count === 1 ? 'pint under £2' : 'pints under £2',
        items: pub.u2Pints,
        emptyText: pub.cheapestPint
          ? `Not a single pint under £2 left here. Cheapest full pint is ${pub.cheapestPint.name} (${formatGBP(pub.cheapestPint.price)}).`
          : 'Not a single pint under £2 left here.',
        footer: `9 in 10 UK Spoons still pour a pint under £2. Don’t let anyone tell you it’s dead.`,
      };
    case 'u3':
      return {
        count: pub.u3Count,
        unitLabel: pub.u3Count === 1 ? 'pint under £3' : 'pints under £3',
        items: pub.u3Pints,
        emptyText: 'Zero full pints under £3 here. Ouch.',
        footer: 'Every proper full pint under three quid at your local.',
      };
    case 'u4':
      return {
        count: pub.u4DblCount,
        unitLabel: pub.u4DblCount === 1 ? 'double under £4' : 'doubles under £4',
        items: pub.u4Doubles,
        emptyText: 'Zero double spirits under £4 here.',
        footer: 'Proper 50ml doubles. Spoons slashed double prices back in September.',
      };
  }
}

function PintGlassSvg({ alive }: { alive: boolean }) {
  return (
    <svg viewBox="0 0 110 150" className="h-32 w-24 shrink-0 drop-shadow-[0_12px_20px_rgba(0,0,0,0.28)]" aria-hidden="true">
      <path
        d="M22 18 L88 18 L80 136 C79.5 141 75 144 70 144 L40 144 C35 144 30.5 141 30 136 Z"
        fill="rgba(255,255,255,0.14)"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d={
          alive
            ? 'M26 42 L84 42 L77 134 C76.6 138 73.5 140 70 140 L40 140 C36.5 140 33.4 138 33 134 Z'
            : 'M31 112 L79 112 L77 134 C76.6 138 73.5 140 70 140 L40 140 C36.5 140 33.4 138 33 134 Z'
        }
        fill={alive ? '#fbbf24' : 'rgba(255,255,255,0.22)'}
      />
      {alive && (
        <path
          d="M24 26 C24 21 30 19 36 21 C42 16 54 16 61 20 C68 17 78 18 85 24 L84 43 L26 43 Z"
          fill="#fffdf8"
        />
      )}
      <path d="M34 52 L38 124" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Tabbed bargain board: pints under £2 / £3 and doubles under £4. */
export function CheapSlide({
  pub,
  tab,
  onTabChange,
}: {
  pub: WrappedPub;
  tab: BargainTab;
  onTabChange: (tab: BargainTab) => void;
}) {
  const bargainData = bargainBoard(pub, tab);

  return (
    <div className="space-y-4 text-white">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-80">What’s Still Cheap Here</p>
          <div className="mt-1 text-[clamp(3.1rem,15vw,4.3rem)] leading-[0.94] font-bold tracking-[-0.04em]">
            {bargainData.count > 0 ? `${bargainData.count}` : 'ZERO.'}
          </div>
          <div className="mt-1 text-base font-bold text-lime">{bargainData.unitLabel}</div>
        </div>
        <PintGlassSvg alive={bargainData.count > 0} />
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-black/25 p-1">
        {(
          [
            ['u2', `Under £2 (${pub.u2Count})`],
            ['u3', `Under £3 (${pub.u3Count})`],
            ['u4', `£4 Dbls (${pub.u4DblCount})`],
          ] as const
        ).map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={`cursor-pointer rounded-xl py-2 text-[11px] font-bold transition ${
              tab === id ? 'bg-white text-[#0b1b14]' : 'text-white/80 hover:bg-white/10'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-white/20 bg-black/25 p-3.5 backdrop-blur-xs">
        {bargainData.items.length > 0 ? (
          <ul className="space-y-1.5 text-xs">
            {bargainData.items.map((item) => (
              <li
                key={`${item.n}-${item.p}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.06] px-2.5 py-1.5"
              >
                <span className="truncate font-semibold text-white">{item.n}</span>
                <span className="shrink-0 font-bold text-lime">{formatGBP(item.p)}</span>
              </li>
            ))}
            {bargainData.count > bargainData.items.length && (
              <li className="pt-0.5 text-center text-[11px] text-white/65">
                + {bargainData.count - bargainData.items.length} more at this pub
              </li>
            )}
          </ul>
        ) : (
          <p className="text-sm font-medium text-white/90">{bargainData.emptyText}</p>
        )}
      </div>

      <p className="text-xs leading-relaxed text-white/80">{bargainData.footer}</p>
    </div>
  );
}
