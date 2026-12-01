const SNOWFLAKES = [
  { left: '4%', size: 4, dur: '13s', delay: '-2s', opacity: 0.45, drift: '18px' },
  { left: '11%', size: 3, dur: '17s', delay: '-9s', opacity: 0.35, drift: '-14px' },
  { left: '18%', size: 5, dur: '14s', delay: '-5s', opacity: 0.5, drift: '22px' },
  { left: '24%', size: 2.5, dur: '19s', delay: '-11s', opacity: 0.3, drift: '-10px' },
  { left: '31%', size: 4, dur: '15s', delay: '-1s', opacity: 0.42, drift: '15px' },
  { left: '38%', size: 3, dur: '18s', delay: '-7s', opacity: 0.32, drift: '-18px' },
  { left: '45%', size: 4.5, dur: '12.5s', delay: '-4s', opacity: 0.48, drift: '14px' },
  { left: '52%', size: 3, dur: '16.5s', delay: '-13s', opacity: 0.36, drift: '-16px' },
  { left: '59%', size: 5, dur: '14.5s', delay: '-3s', opacity: 0.52, drift: '20px' },
  { left: '66%', size: 2.5, dur: '20s', delay: '-8s', opacity: 0.28, drift: '-12px' },
  { left: '72%', size: 4, dur: '13.5s', delay: '-6s', opacity: 0.45, drift: '16px' },
  { left: '79%', size: 3.5, dur: '17.5s', delay: '-14s', opacity: 0.38, drift: '-20px' },
  { left: '85%', size: 4.5, dur: '14s', delay: '-2.5s', opacity: 0.46, drift: '12px' },
  { left: '92%', size: 3, dur: '16s', delay: '-10s', opacity: 0.34, drift: '-15px' },
  { left: '97%', size: 4, dur: '15s', delay: '-4.5s', opacity: 0.4, drift: '10px' },
  { left: '15%', size: 2.5, dur: '21s', delay: '-16s', opacity: 0.25, drift: '12px' },
  { left: '49%', size: 3.5, dur: '19s', delay: '-12s', opacity: 0.32, drift: '-14px' },
  { left: '76%', size: 2.5, dur: '22s', delay: '-18s', opacity: 0.26, drift: '14px' },
];

// Socket positions follow one 360px-wide quadratic swag.
const BULBS = [
  { x: 30, y: 12, color: '#ffdb96', delay: '-0.2s' },
  { x: 90, y: 25.5, color: '#ff9e89', delay: '-1.7s' },
  { x: 150, y: 32, color: '#f9ecbf', delay: '-0.8s' },
  { x: 210, y: 32, color: '#d5eb9c', delay: '-2.5s' },
  { x: 270, y: 25.5, color: '#ffd28b', delay: '-1.1s' },
  { x: 330, y: 12, color: '#f9ecbf', delay: '-2.1s' },
];

function SantaHat({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 52"
      className={`pointer-events-none select-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.32)] ${className}`}
    >
      {/* Red hat body */}
      <path
        d="M12 36 C16 14, 34 6, 53 16 C42 20, 41 29, 44 36 Z"
        fill="#dc2626"
        stroke="#7f1d1d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Subtle highlight */}
      <path d="M19 31 C22 18, 32 13, 42 16" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Fluffy white trim */}
      <rect x="7" y="33" width="40" height="11" rx="5.5" fill="#fffdf8" stroke="#e7dfd1" strokeWidth="1.5" />
      {/* Pom-pom */}
      <circle cx="55" cy="17" r="6.5" fill="#fffdf8" stroke="#e7dfd1" strokeWidth="1.5" />
    </svg>
  );
}

export function FestiveS({ className }: { className: string }) {
  return (
    <span className="relative inline-block">
      S<SantaHat className={`absolute -rotate-12 ${className}`} />
    </span>
  );
}

export function ChristmasSnow({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}>
      {SNOWFLAKES.slice(0, 12).map((f, idx) => (
        <span
          key={idx}
          className="xmas-flake absolute -top-3 rounded-full bg-[#fffdf8]"
          style={
            {
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity * 0.85,
              animationDuration: f.dur,
              animationDelay: f.delay,
              '--snow-drift': f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function ChristmasAmbience() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
      {/* Subtle warm pub hearth glow at top */}
      <div
        className="absolute inset-x-0 top-0 h-44 opacity-50"
        style={{
          background:
            'radial-gradient(ellipse 75% 100% at 50% 0%, rgba(251, 191, 36, 0.24), transparent 72%)',
        }}
      />

      {/* Draped pub fairy lights along the top edge */}
      <svg className="absolute inset-x-0 top-[env(safe-area-inset-top)] h-14 w-full">
        <defs>
          <pattern id="fairy-light-swag" width="360" height="56" patternUnits="userSpaceOnUse">
            <path d="M0 3Q180 63 360 3" fill="none" stroke="#281f14" strokeWidth="2" />
            <path d="M0 2.5Q180 62.5 360 2.5" fill="none" stroke="#ae9260" strokeWidth="0.8" />
            {BULBS.map(({ x, y, color, delay }) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <rect x="-1.6" y="-0.5" width="3.2" height="5.5" rx="1" fill="#594831" />
                <g className="xmas-bulb" style={{ animationDelay: delay }}>
                  <circle cy="7.5" r="10" fill={color} opacity="0.12" />
                  <circle cy="7.5" r="6" fill={color} opacity="0.23" />
                  <circle cy="7.5" r="3.8" fill={color} />
                  <circle cx="-1" cy="6.3" r="1" fill="#fffdf3" />
                </g>
              </g>
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#fairy-light-swag)" />
      </svg>

      {/* Gentle drifting snow */}
      {SNOWFLAKES.map((f, idx) => (
        <span
          key={idx}
          className="xmas-flake absolute -top-3 rounded-full bg-[#fffdf8]"
          style={
            {
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
              animationDuration: f.dur,
              animationDelay: f.delay,
              '--snow-drift': f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
