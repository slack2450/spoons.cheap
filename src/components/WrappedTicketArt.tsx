import { useId } from 'react';
import type { CSSProperties } from 'react';

function snowStyle(
  dur: string,
  delay: string,
  sway: string,
  peak: number,
  staticY: string,
): CSSProperties {
  return {
    '--dur': dur,
    '--delay': delay,
    '--sway': sway,
    '--peak': peak,
    '--static-y': staticY,
  } as CSSProperties;
}

function spinStyle(spinDur: string, delay: string): CSSProperties {
  return { '--spin-dur': spinDur, '--delay': delay } as CSSProperties;
}

type WrappedTicketArtProps = {
  /** Renders the perforated right stub & arrow when used as a CTA button. Defaults to true. */
  showArrow?: boolean;
  className?: string;
};

export function WrappedTicketArt({ showArrow = true, className = 'landing-ticket-svg' }: WrappedTicketArtProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  return (
    <svg className={className} viewBox="0 0 340 106" aria-hidden="true">
      <defs>
        <g id={id('flake-lg')} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <g strokeWidth="0.95">
            <line x1="0" y1="-6.4" x2="0" y2="6.4" />
            <line x1="-5.54" y1="-3.2" x2="5.54" y2="3.2" />
            <line x1="-5.54" y1="3.2" x2="5.54" y2="-3.2" />
          </g>
          <g strokeWidth="0.85">
            <path d="M-1.7 -5.05L0 -3.65L1.7 -5.05" />
            <path d="M-1.7 5.05L0 3.65L1.7 5.05" />
            <path d="M-5.22 -1.07L-3.16 -1.82L-3.55 -4.0" />
            <path d="M5.22 1.07L3.16 1.82L3.55 4.0" />
            <path d="M-3.55 4.0L-3.16 1.82L-5.22 1.07" />
            <path d="M3.55 -4.0L3.16 -1.82L5.22 -1.07" />
          </g>
        </g>
        <g id={id('flake-sm')} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <g strokeWidth="0.9">
            <line x1="0" y1="-4.6" x2="0" y2="4.6" />
            <line x1="-3.98" y1="-2.3" x2="3.98" y2="2.3" />
            <line x1="-3.98" y1="2.3" x2="3.98" y2="-2.3" />
          </g>
          <g strokeWidth="0.8">
            <path d="M-1.2 -3.68L0 -2.65L1.2 -3.68" />
            <path d="M-1.2 3.68L0 2.65L1.2 3.68" />
            <path d="M-3.78 -0.8L-2.3 -1.32L-2.58 -2.88" />
            <path d="M3.78 0.8L2.3 1.32L2.58 2.88" />
            <path d="M-2.58 2.88L-2.3 1.32L-3.78 0.8" />
            <path d="M2.58 -2.88L2.3 -1.32L3.78 -0.8" />
          </g>
        </g>
        <path id={id('paper')} d="M0 0H340V46a7 7 0 0 0 0 14v46H0V60a7 7 0 0 0 0-14Z" />
        <clipPath id={id('clip-paper')}>
          <use href={`#${id('paper')}`} />
        </clipPath>
        <clipPath id={id('clip-gift')}>
          <rect x="6" y="6" width="84" height="94" />
        </clipPath>
        <clipPath id={id('clip-inner')}>
          <rect x="6" y="6" width={showArrow ? 292 : 328} height="94" />
        </clipPath>
        <pattern id={id('grain')} width="4.5" height="4.5" patternUnits="userSpaceOnUse">
          <circle cx="1" cy=".7" r=".32" fill="#354817" opacity=".22" />
          <circle cx="3.3" cy="3.1" r=".34" fill="#ffffd7" opacity=".50" />
        </pattern>
        <linearGradient id={id('sheen-grad')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fffad0" stopOpacity="0" />
          <stop offset=".5" stopColor="#fffad0" stopOpacity=".75" />
          <stop offset="1" stopColor="#fffad0" stopOpacity="0" />
        </linearGradient>
      </defs>

      <use href={`#${id('paper')}`} fill="var(--color-lime)" />
      <use href={`#${id('paper')}`} fill={`url(#${id('grain')})`} />
      <g clipPath={`url(#${id('clip-paper')})`}>
        <g className="landing-ticket-sheen">
          <rect x="0" y="0" width="68" height="106" transform="skewX(-16)" fill={`url(#${id('sheen-grad')})`} />
        </g>
      </g>
      <path className="landing-ticket-frame" d="M5 5H335V43.1a11 11 0 0 0 0 19.8V101H5V62.9a11 11 0 0 0 0-19.8Z" />

      {/* Soft distant flurry across ticket body */}
      <g clipPath={`url(#${id('clip-inner')})`}>
        <g transform="translate(112 0)">
          <g className="landing-ticket-fall" style={snowStyle('8.6s', '-3.1s', '5px', 0.34, '24px')}>
            <g className="landing-ticket-spin" style={spinStyle('13s', '-3.1s')}>
              <use href={`#${id('flake-sm')}`} />
            </g>
          </g>
        </g>
        <g transform={`translate(${showArrow ? 262 : 296} 0)`}>
          <g className="landing-ticket-fall" style={snowStyle('7.9s', '-5.8s', '-4.5px', 0.38, '34px')}>
            <g className="landing-ticket-spin is-rev" style={spinStyle('11s', '-5.8s')}>
              <use href={`#${id('flake-sm')}`} />
            </g>
          </g>
        </g>
        <g transform="translate(194 0)">
          <g className="landing-ticket-fall" style={snowStyle('7.1s', '-1.7s', '3.5px', 0.32, '18px')}>
            <circle cx="0" cy="0" r="1.15" fill="currentColor" />
          </g>
        </g>
        <g transform={`translate(${showArrow ? 284 : 316} 0)`}>
          <g className="landing-ticket-fall" style={snowStyle('6.5s', '-4.4s', '-3px', 0.36, '68px')}>
            <circle cx="0" cy="0" r="1.05" fill="currentColor" />
          </g>
        </g>
      </g>

      {/* Back snow layer around gift */}
      <g clipPath={`url(#${id('clip-gift')})`}>
        <g transform="translate(26 0)">
          <g className="landing-ticket-fall" style={snowStyle('6.4s', '-4.2s', '4.5px', 0.85, '16px')}>
            <g className="landing-ticket-spin" style={spinStyle('9s', '-4.2s')}>
              <use href={`#${id('flake-sm')}`} />
            </g>
          </g>
        </g>
        <g transform="translate(62 0)">
          <g className="landing-ticket-fall" style={snowStyle('5.6s', '-1.3s', '-3.8px', 0.9, '24px')}>
            <g className="landing-ticket-spin is-rev" style={spinStyle('8s', '-1.3s')}>
              <use href={`#${id('flake-sm')}`} />
            </g>
          </g>
        </g>
        <g transform="translate(74 0)">
          <g className="landing-ticket-fall" style={snowStyle('5.3s', '-0.5s', '-2.8px', 0.8, '46px')}>
            <circle cx="0" cy="0" r="1.15" fill="currentColor" />
          </g>
        </g>
      </g>

      {/* Isometric gift box */}
      <g transform={`translate(${showArrow ? 14 : 20} 20) scale(0.9375 0.95588)`}>
        <g className="landing-ticket-perk">
          <g transform="rotate(-9 32 37)" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
            <path fill="var(--color-lime)" stroke="none" d="M11 34v17.5L32 62l21-10.5V34z" />
            <path fill="none" d="M11 34v17.5L32 62l21-10.5V34M32 43v19" />
            <g fill="currentColor" stroke="none">
              <path d="M19.1 37l4.8 2.4v18.55l-4.8-2.4zM44.9 37l-4.8 2.4v18.55l4.8-2.4z" />
            </g>
            <path fill="var(--color-lime)" d="M8 31l24-12 24 12v5L32 48 8 36z" />
            <g fill="currentColor" stroke="none">
              <path d="M17.6 26.2l4.8-2.4 24 12v5l-4.8 2.4v-5z" />
              <path d="M46.4 26.2l-4.8-2.4-24 12v5l4.8 2.4v-5z" />
            </g>
            <path fill="none" d="M8 31l24 12 24-12M32 43v5" />
            <g fill="var(--color-lime)">
              <path d="M32 29.8C26.4 29.2 15.5 22.7 15.7 16.6c.1-4.3 4.5-4.9 7.8-2.2 4.5 3.7 7 10.1 8.5 15.4Z" />
              <path d="M32 29.8c-.2-7.3 1.6-16.9 7.8-19.7 4.6-2.1 7.4 1.7 5.8 6.1C43.7 21.6 37.3 27.1 32 29.8Z" />
              <path d="M31.6 28.9c-3.6 1-7.9 1.1-12.9-1.6l2.3 3.8-3.4 1.3c4.6 2.1 10.6 1.3 14.6-1.9m.1-1.4c4.2-1.8 7.2-2.3 12.9-1.3l-3 1.7 1.8 3c-4.2-1.8-8-.8-11.4-.9Z" strokeWidth="1.05" />
            </g>
            <ellipse cx="32" cy="29.6" rx="2.6" ry="2.1" fill="currentColor" />
          </g>
        </g>
      </g>

      {/* Front snow layer around gift */}
      <g clipPath={`url(#${id('clip-gift')})`}>
        <g transform="translate(19 0)">
          <g className="landing-ticket-fall" style={snowStyle('7.2s', '-2.1s', '4.2px', 1, '32px')}>
            <g className="landing-ticket-spin" style={spinStyle('10s', '-2.1s')}>
              <use href={`#${id('flake-lg')}`} />
            </g>
          </g>
        </g>
        <g transform="translate(69 0)">
          <g className="landing-ticket-fall" style={snowStyle('6.8s', '-5.1s', '-4.4px', 1, '66px')}>
            <g className="landing-ticket-spin is-rev" style={spinStyle('9.5s', '-5.1s')}>
              <use href={`#${id('flake-sm')}`} />
            </g>
          </g>
        </g>
        <g transform="translate(16 0)">
          <g className="landing-ticket-fall" style={snowStyle('4.6s', '-3.4s', '2.6px', 0.9, '72px')}>
            <circle cx="0" cy="0" r="1.2" fill="currentColor" />
          </g>
        </g>
      </g>

      <g transform={`translate(${showArrow ? 16 : 36} 0)`}>
        <text className="landing-ticket-brand" x="168" y="32.5">Spoons.cheap</text>
        <text className="landing-ticket-title" x="168.4" y="74">WRAPPED</text>
        <path className="landing-ticket-rule" transform="translate(0 8)" d="M146 77.6h-25v-.85h25z M151 74.9l2.3 2.3-2.3 2.3-2.3-2.3z M192 77.6h25v-.85h-25z M187 74.9l2.3 2.3-2.3 2.3-2.3-2.3z" />
        <text className="landing-ticket-year" x="169.7" y="89">2026</text>
      </g>

      {showArrow && (
        <>
          <path className="landing-ticket-perf" d="M299.5 5v96" />
          <g transform="translate(306.5 44)">
            <g className="landing-ticket-arrow">
              <path d="M2 9h18m-6.5-6.5L20 9l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
            </g>
          </g>
        </>
      )}
    </svg>
  );
}
