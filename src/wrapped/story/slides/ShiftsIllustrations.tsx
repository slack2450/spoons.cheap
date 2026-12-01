export function BuzzBallzTrioIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 250 146"
      fill="none"
      role="img"
      aria-labelledby="shifts-bb-title"
      className={className}
    >
      <title id="shifts-bb-title">
        Cobalt blue Berry Cherry Limeade BuzzBallz in front of green Lime ’Rita and pink Strawberry ’Rita
      </title>
      <defs>
        <radialGradient id="shifts-bb-lime" cx=".29" cy=".26" r=".80">
          <stop stopColor="#57dd56" />
          <stop offset=".36" stopColor="#14aa54" />
          <stop offset=".64" stopColor="#05884c" />
          <stop offset=".9" stopColor="#07563b" />
          <stop offset="1" stopColor="#064331" />
        </radialGradient>
        <linearGradient id="shifts-bb-lime-shoulder" x1="0" y1=".2" x2="1" y2=".63">
          <stop stopColor="#14aa54" />
          <stop offset=".2" stopColor="#91f66f" />
          <stop offset=".44" stopColor="#57dd56" />
          <stop offset=".72" stopColor="#14aa54" />
          <stop offset="1" stopColor="#07563b" />
        </linearGradient>
        <radialGradient id="shifts-bb-strawberry" cx=".29" cy=".26" r=".80">
          <stop stopColor="#ff737d" />
          <stop offset=".36" stopColor="#fa4d65" />
          <stop offset=".64" stopColor="#d92854" />
          <stop offset=".9" stopColor="#901e45" />
          <stop offset="1" stopColor="#711b45" />
        </radialGradient>
        <linearGradient id="shifts-bb-strawberry-shoulder" x1="0" y1=".2" x2="1" y2=".63">
          <stop stopColor="#fa4d65" />
          <stop offset=".2" stopColor="#ff8d96" />
          <stop offset=".44" stopColor="#ff737d" />
          <stop offset=".72" stopColor="#fa4d65" />
          <stop offset="1" stopColor="#901e45" />
        </linearGradient>
        <radialGradient id="shifts-bb-blue" cx=".29" cy=".26" r=".80">
          <stop stopColor="#36c6fe" />
          <stop offset=".36" stopColor="#177cfe" />
          <stop offset=".64" stopColor="#195ae1" />
          <stop offset=".9" stopColor="#233998" />
          <stop offset="1" stopColor="#1d2371" />
        </radialGradient>
        <linearGradient id="shifts-bb-blue-shoulder" x1="0" y1=".2" x2="1" y2=".63">
          <stop stopColor="#177cfe" />
          <stop offset=".2" stopColor="#5cdcff" />
          <stop offset=".44" stopColor="#36c6fe" />
          <stop offset=".72" stopColor="#177cfe" />
          <stop offset="1" stopColor="#233998" />
        </linearGradient>
        <linearGradient id="shifts-bb-steel" x1="0" y1=".45" x2="1" y2=".55">
          <stop stopColor="#77868a" />
          <stop offset=".13" stopColor="#f9fff4" />
          <stop offset=".29" stopColor="#bacbd0" />
          <stop offset=".55" stopColor="#7d8b94" />
          <stop offset=".77" stopColor="#e8ebe1" />
          <stop offset="1" stopColor="#8b9395" />
        </linearGradient>
        <linearGradient id="shifts-bb-top" x1=".2" y1="1" x2=".75" y2="0">
          <stop stopColor="#e9eee2" />
          <stop offset=".5" stopColor="#b6c4c7" />
          <stop offset="1" stopColor="#f9f6e8" />
        </linearGradient>
        <path
          id="shifts-bb-shell"
          d="M-28.636-40.5H28.636V-36A46 46 0 0 1 18.762 42Q17.3 42.7 15.25 42.7H-15.25Q-17.3 42.7-18.762 42A46 46 0 0 1-28.636-36Z"
        />
        <clipPath id="shifts-bb-interior">
          <use href="#shifts-bb-shell" />
        </clipPath>
        <g id="shifts-bb-lid" stroke="#10251c" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M-30.7-.3C-30.7-4.1-16.7-6.9 0-6.9S30.7-4.1 30.7-.3L30.1 3.2C29.4 7-13 11.4-29.7 4Q-30.6 3.1-30.7-.3Z"
            fill="url(#shifts-bb-steel)"
            strokeWidth="1.9"
          />
          <ellipse cy="-.7" rx="30.8" ry="6.6" fill="url(#shifts-bb-top)" strokeWidth="1.6" />
          <path
            d="M-25.7.6C-24.1-3.2-5.6-5.9 10.9-4.6M23 1.6C15.5 4.6-3.6 5-14.7 3.4"
            fill="none"
            stroke="#708086"
            strokeWidth="1.05"
          />
          <path
            d="M-9.5-2.9q3.3-1.8 6.5-1.1L8.4-1Q12.8.3 9.6 2.5Q6.3 4.4 1.8 2.8L-9.4-.5Q-12 .1-9.5-2.9Z"
            fill="#e7eae3"
            strokeWidth="1.25"
          />
          <ellipse cx="5" cy=".5" rx="3.6" ry="1.35" fill="#46575a" stroke="none" />
          <path
            d="M-7.7-2.1l3.1-.1M-27 2.8q3.6 1.7 10.3 2.6M13.7-5.3l5.7.7"
            stroke="#fffff4"
            strokeWidth="1.4"
            fill="none"
          />
        </g>
        <path id="shifts-bb-brand-arc" d="M-38 3.5 Q-4 8.5 32 2.8" />
        <path id="shifts-bb-sub-arc" d="M-28 15.8 Q0 19.5 28 15.8" />
        <path id="shifts-bb-pill-arc" d="M-31 26.6 Q0 30.1 31 26.6" />
        <g id="shifts-bb-branding">
          <text
            fill="#fffef5"
            fontFamily="'Arial Black', 'DM Sans', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif"
            fontSize="15.2"
            fontWeight="900"
            letterSpacing="-0.6"
          >
            <textPath href="#shifts-bb-brand-arc" startOffset="51%" textAnchor="middle">
              BuzzBall
            </textPath>
          </text>
          <text
            x="27.2"
            y="4.6"
            fill="#fffef5"
            fontFamily="'Arial Black', 'DM Sans', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif"
            fontSize="15.2"
            fontWeight="900"
            textAnchor="middle"
            transform="rotate(20 27.2 1)"
          >
            z
          </text>
          <circle cx="-31.5" cy="11.4" r="2.8" fill="#fffef5" />
          <circle cx="33.4" cy="-6.8" r="2.7" fill="#fffef5" />
          <text
            fill="#fffef5"
            fontFamily="'DM Sans', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif"
            fontSize="7.4"
            fontWeight="500"
            letterSpacing="0.45"
            opacity="0.96"
          >
            <textPath href="#shifts-bb-sub-arc" startOffset="50%" textAnchor="middle">
              Cocktails
            </textPath>
          </text>
        </g>
        <path
          id="shifts-bb-pill"
          d="M-29 21.0 Q0 24.4 29 21.0 C33.4 20.5 33.7 28.4 29.2 29.0 Q0 32.5 -29.2 29.0 C-33.7 28.4 -33.4 20.5 -29 21.0 Z"
          fill="#fffef5"
        />
        <g id="shifts-bb-polish" fill="none" strokeLinecap="round">
          <path d="M-32.5-26.5A42 42 0 0 0-40.8-10" stroke="#fcffe8" strokeWidth="3.6" opacity=".92" />
          <path d="M-41.8-4.6l-.18 3.3" stroke="#fcffe8" strokeWidth="1.8" opacity=".82" />
          <path d="M-29.1-25.5q-2.7 3-4.6 6.2" stroke="#fffcec" strokeWidth="1.25" opacity=".6" />
          <path
            d="M37.9 16A41.1 41.1 0 0 1 26.7 31.4M22.8 34.3l-3 1.8"
            stroke="#fff8dd"
            strokeWidth="1.55"
            opacity=".65"
          />
        </g>
        <path id="shifts-bb-spark" d="M0-8.6Q.8-1.5 5.7 0Q.8 1.1 0 8.3Q-1 1.4-5.8 0Q-1-1.2 0-8.6Z" />
      </defs>

      <path
        d="M28 101C39 98 63 97 78 100C102 106 144 109 171 101C190 96 213 94 225 98C235 103 206 109 185 113C162 118 159 125 147 132C134 139 111 142 91 139C82 137 86 134 96 131L109 126C99 119 53 116 34 110C25 107 21 104 28 101Z"
        fill="#29482e"
        opacity=".23"
      />
      <g fill="#143222">
        <use href="#shifts-bb-spark" transform="translate(101 20) rotate(12)" />
        <use href="#shifts-bb-spark" transform="translate(240 95) rotate(12) scale(.6)" />
      </g>

      {/* Left: Lime ’Rita */}
      <g className="ws-buzz-ball">
        <g transform="translate(54 65) rotate(-19) scale(.96)">
          <use href="#shifts-bb-shell" fill="url(#shifts-bb-lime)" />
          <g clipPath="url(#shifts-bb-interior)">
            <path d="M-48-45H48V-24Q0-16-48-24Z" fill="url(#shifts-bb-lime-shoulder)" />
            <path d="M-48-24Q0-16 48-24" fill="none" stroke="#073e2d" strokeWidth="1.45" opacity=".53" />
            <path d="M-34-22.1Q-20-20-8-20.1" fill="none" stroke="#efffdf" strokeWidth=".85" opacity=".53" />
            <path d="M7-32Q19-32 26-34L29-28 20-23Z" fill="#fffde1" opacity=".17" />
            <path d="M-30-40H30v4.4q-26.4 7-60 0Z" fill="#073e2d" opacity=".39" />
            <use href="#shifts-bb-polish" />
          </g>
          <use href="#shifts-bb-shell" fill="none" stroke="#0b1b14" strokeWidth="2.65" strokeLinejoin="round" />
          <use href="#shifts-bb-lid" transform="translate(0 -40.6) scale(.98 .77)" />
          <use href="#shifts-bb-branding" />
          <use href="#shifts-bb-pill" />
          <text
            fill="#065f33"
            fontFamily="'DM Sans', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif"
            fontSize="6.0"
            fontWeight="800"
            letterSpacing="0.3"
          >
            <textPath href="#shifts-bb-pill-arc" startOffset="50%" textAnchor="middle">
              LIME ’RITA
            </textPath>
          </text>
        </g>
      </g>

      {/* Right: Strawberry ’Rita */}
      <g className="ws-buzz-ball">
        <g transform="translate(198 61) rotate(17) scale(.97)">
          <use href="#shifts-bb-shell" fill="url(#shifts-bb-strawberry)" />
          <g clipPath="url(#shifts-bb-interior)">
            <path d="M-48-45H48V-24Q0-16-48-24Z" fill="url(#shifts-bb-strawberry-shoulder)" />
            <path d="M-48-24Q0-16 48-24" fill="none" stroke="#6b152e" strokeWidth="1.45" opacity=".53" />
            <path d="M-34-22.1Q-20-20-8-20.1" fill="none" stroke="#efffdf" strokeWidth=".85" opacity=".53" />
            <path d="M7-32Q19-32 26-34L29-28 20-23Z" fill="#fffde1" opacity=".17" />
            <path d="M-30-40H30v4.4q-26.4 7-60 0Z" fill="#6b152e" opacity=".39" />
            <use href="#shifts-bb-polish" />
          </g>
          <use href="#shifts-bb-shell" fill="none" stroke="#0b1b14" strokeWidth="2.65" strokeLinejoin="round" />
          <use href="#shifts-bb-lid" transform="translate(0 -40.6) scale(.98 .77)" />
          <use href="#shifts-bb-branding" />
          <use href="#shifts-bb-pill" />
          <text
            fill="#9a1339"
            fontFamily="'DM Sans', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif"
            fontSize="4.6"
            fontWeight="800"
            letterSpacing="0.1"
          >
            <textPath href="#shifts-bb-pill-arc" startOffset="50%" textAnchor="middle">
              STRAWBERRY ’RITA
            </textPath>
          </text>
        </g>
      </g>

      {/* Centre: Blue Berry Cherry Limeade */}
      <g className="ws-buzz-ball">
        <g transform="translate(126 90) rotate(-3) scale(1.105)">
          <use href="#shifts-bb-shell" fill="url(#shifts-bb-blue)" />
          <g clipPath="url(#shifts-bb-interior)">
            <path d="M-48-45H48V-24Q0-16-48-24Z" fill="url(#shifts-bb-blue-shoulder)" />
            <path d="M-48-24Q0-16 48-24" fill="none" stroke="#122766" strokeWidth="1.45" opacity=".53" />
            <path d="M-34-22.1Q-20-20-8-20.1" fill="none" stroke="#efffdf" strokeWidth=".85" opacity=".53" />
            <path d="M7-32Q19-32 26-34L29-28 20-23Z" fill="#fffde1" opacity=".17" />
            <path d="M-30-40H30v4.4q-26.4 7-60 0Z" fill="#122766" opacity=".39" />
            <use href="#shifts-bb-polish" />
          </g>
          <use href="#shifts-bb-shell" fill="none" stroke="#0b1b14" strokeWidth="2.65" strokeLinejoin="round" />
          <use href="#shifts-bb-lid" transform="translate(0 -40.6) scale(.98 .77)" />
          <use href="#shifts-bb-branding" />
          <use href="#shifts-bb-pill" />
          <text
            fill="#14328c"
            fontFamily="'DM Sans', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif"
            fontSize="4.0"
            fontWeight="800"
            letterSpacing="0.05"
          >
            <textPath href="#shifts-bb-pill-arc" startOffset="50%" textAnchor="middle">
              BERRY CHERRY LIMEADE
            </textPath>
          </text>
        </g>
      </g>
    </svg>
  );
}

export function EspressoMartiniIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 160"
      fill="none"
      role="img"
      aria-labelledby="shifts-em-title"
      className={className}
    >
      <title id="shifts-em-title">
        Espresso Martini with three coffee beans, a glowing halo and a fading ghost trail
      </title>
      <defs>
        <radialGradient id="shifts-em-glow" cx="48%" cy="46%" r="50%">
          <stop offset="0" stopColor="#ffb35c" stopOpacity=".46" />
          <stop offset=".42" stopColor="#f472b6" stopOpacity=".22" />
          <stop offset="1" stopColor="#f472b6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shifts-em-coffee" gradientUnits="userSpaceOnUse" x1="50.4" y1="0" x2="129.6" y2="0">
          <stop offset="0" stopColor="#a8531f" />
          <stop offset=".16" stopColor="#6a2d11" />
          <stop offset=".5" stopColor="#260e05" />
          <stop offset=".84" stopColor="#45190b" />
          <stop offset="1" stopColor="#8f3d1c" />
        </linearGradient>
        <linearGradient id="shifts-em-settle" gradientUnits="userSpaceOnUse" x1="0" y1="66.5" x2="0" y2="109">
          <stop offset="0" stopColor="#d98a3f" stopOpacity="0" />
          <stop offset=".2" stopColor="#d98a3f" stopOpacity=".62" />
          <stop offset=".42" stopColor="#7a3514" stopOpacity=".12" />
          <stop offset="1" stopColor="#100401" stopOpacity=".55" />
        </linearGradient>
        <radialGradient id="shifts-em-caustic" gradientUnits="userSpaceOnUse" cx="88" cy="96" r="15">
          <stop offset="0" stopColor="#ffa64d" stopOpacity=".75" />
          <stop offset=".5" stopColor="#e0702a" stopOpacity=".3" />
          <stop offset="1" stopColor="#e0702a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shifts-em-foamside" gradientUnits="userSpaceOnUse" x1="0" y1="61.5" x2="0" y2="76.0">
          <stop offset="0" stopColor="#f6dba6" />
          <stop offset=".5" stopColor="#deae6b" />
          <stop offset="1" stopColor="#b87c3d" />
        </linearGradient>
        <linearGradient id="shifts-em-foamshade" gradientUnits="userSpaceOnUse" x1="42.1" y1="0" x2="137.9" y2="0">
          <stop offset="0" stopColor="#fff3d2" stopOpacity=".5" />
          <stop offset=".3" stopColor="#fff3d2" stopOpacity="0" />
          <stop offset=".7" stopColor="#8a4f22" stopOpacity="0" />
          <stop offset="1" stopColor="#8a4f22" stopOpacity=".4" />
        </linearGradient>
        <radialGradient id="shifts-em-crema" cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#fff6de" />
          <stop offset=".5" stopColor="#f5d9a6" />
          <stop offset="1" stopColor="#d9a560" />
        </radialGradient>
        <radialGradient id="shifts-em-bean" cx="32%" cy="26%" r="85%">
          <stop offset="0" stopColor="#b86a30" />
          <stop offset=".5" stopColor="#6d3316" />
          <stop offset="1" stopColor="#2b1106" />
        </radialGradient>
        <linearGradient id="shifts-em-halo" gradientUnits="userSpaceOnUse" x1="69" y1="0" x2="111" y2="0">
          <stop offset="0" stopColor="#ffcf66" />
          <stop offset=".45" stopColor="#fff6cf" />
          <stop offset="1" stopColor="#ffb93d" />
        </linearGradient>
        <linearGradient id="shifts-em-neonwall" gradientUnits="userSpaceOnUse" x1="144" y1="51" x2="90" y2="109">
          <stop offset="0" stopColor="#ff5fae" />
          <stop offset=".7" stopColor="#f472b6" stopOpacity=".85" />
          <stop offset="1" stopColor="#f472b6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="shifts-em-rose" gradientUnits="userSpaceOnUse" x1="144" y1="51" x2="90" y2="109">
          <stop offset="0" stopColor="#f9a8d4" stopOpacity=".95" />
          <stop offset="1" stopColor="#f9a8d4" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id="shifts-em-spec" gradientUnits="userSpaceOnUse" x1="36" y1="51" x2="90" y2="109">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".75" stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="shifts-em-foot" gradientUnits="userSpaceOnUse" x1="62" y1="0" x2="118" y2="0">
          <stop offset="0" stopColor="#4f1a36" />
          <stop offset=".5" stopColor="#2a0c1d" />
          <stop offset="1" stopColor="#6b1f47" />
        </linearGradient>
        <linearGradient id="shifts-em-fade" gradientUnits="userSpaceOnUse" x1="70" y1="120" x2="172" y2="22">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".62" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="shifts-em-ghostmask" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="160">
          <rect width="180" height="160" fill="url(#shifts-em-fade)" />
          <path
            d="M36 51 A54 13 0 0 1 144 51 L92.6 109 L92.6 137.9 A28 6.2 0 1 1 87.4 137.9 L87.4 109 Z"
            transform="rotate(-8 90 86)"
            fill="#000"
            stroke="#000"
            strokeWidth="6.5"
            strokeLinejoin="round"
          />
        </mask>
        <clipPath id="shifts-em-crema-clip">
          <ellipse cx="90" cy="57.5" rx="47.95" ry="11.54" />
        </clipPath>
        <clipPath id="shifts-em-coffee-clip">
          <path d="M50.43 66.5 A39.57 9.53 0 0 0 129.57 66.5 L91.1 106.2 L88.9 106.2 Z" />
        </clipPath>
        <filter id="shifts-em-blur-s" filterUnits="userSpaceOnUse" x="-20" y="-20" width="220" height="200">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id="shifts-em-blur-l" filterUnits="userSpaceOnUse" x="-20" y="-20" width="220" height="200">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>

      <ellipse cx="87" cy="80" rx="87" ry="77" fill="url(#shifts-em-glow)" />

      <g className="ws-ghost-trail" mask="url(#shifts-em-ghostmask)" strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M36 51 A54 13 0 0 1 144 51 L92.6 109 L92.6 137.9 A28 6.2 0 1 1 87.4 137.9 L87.4 109 Z"
          transform="translate(27 -16.5) rotate(-0.5 90 86)"
          fill="#f472b6"
          fillOpacity=".07"
          stroke="#f9a8d4"
          strokeOpacity=".5"
          strokeWidth="1.3"
          strokeDasharray=".1 4.4"
        />
        <path
          d="M36 51 A54 13 0 0 1 144 51 L92.6 109 L92.6 137.9 A28 6.2 0 1 1 87.4 137.9 L87.4 109 Z"
          transform="translate(18 -11) rotate(-3 90 86)"
          fill="#f472b6"
          fillOpacity=".14"
          stroke="#f9a8d4"
          strokeOpacity=".62"
          strokeWidth="1.4"
          strokeDasharray="4.5 4.2"
        />
        <path
          d="M36 51 A54 13 0 0 1 144 51 L92.6 109 L92.6 137.9 A28 6.2 0 1 1 87.4 137.9 L87.4 109 Z"
          transform="translate(9 -5.5) rotate(-5.5 90 86)"
          fill="#f472b6"
          fillOpacity=".26"
          stroke="#f9a8d4"
          strokeOpacity=".85"
          strokeWidth="1.5"
        />
      </g>

      <g transform="rotate(-8 90 86)">
        <ellipse cx="92" cy="150.5" rx="25" ry="2.6" fill="#ff5fae" opacity=".5" filter="url(#shifts-em-blur-s)" />
        <g filter="url(#shifts-em-blur-s)" stroke="#ff5fae" strokeWidth="3.6" opacity=".8" strokeLinecap="round">
          <ellipse cx="90" cy="51" rx="54" ry="13" />
          <path d="M36 51 L87.8 109 M92.2 109 L144 51" />
          <path d="M90 109 L90 140" />
          <ellipse cx="90" cy="143.5" rx="28" ry="6.2" />
        </g>

        <ellipse cx="90" cy="143.5" rx="28" ry="6.2" fill="url(#shifts-em-foot)" stroke="#f8f3e8" strokeWidth="2.4" />
        <path d="M66.43 144.61 A24.40 4.30 0 0 0 85.76 147.73" stroke="#ff5fae" strokeWidth="1.7" strokeLinecap="round" />
        <path
          d="M101.46 147.30 A24.40 4.30 0 0 0 111.13 145.65"
          stroke="#fff"
          strokeOpacity=".85"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M108.84 140.67 A24.60 4.40 0 0 0 96.37 139.25"
          stroke="#f9a8d4"
          strokeOpacity=".7"
          strokeWidth="1"
          strokeLinecap="round"
        />

        <path
          d="M87.7 108.5 C87.7 114 88.5 117 88.5 122 L88.5 130.5 C88.3 136.5 85.4 140.4 79.5 141.8 L100.5 141.8 C94.6 140.4 91.7 136.5 91.5 130.5 L91.5 122 C91.5 117 92.3 114 92.3 108.5 Z"
          fill="#4a1a35"
        />
        <path
          d="M87.7 108.5 C87.7 114 88.5 117 88.5 122 L88.5 130.5 C88.3 136.5 85.4 140.4 79.5 141.8 L100.5 141.8 C94.6 140.4 91.7 136.5 91.5 130.5 L91.5 122 C91.5 117 92.3 114 92.3 108.5 Z"
          fill="#f8f3e8"
          fillOpacity=".16"
        />
        <path
          d="M87.7 108.5 C87.7 114 88.5 117 88.5 122 L88.5 130.5 C88.3 136.5 85.4 140.4 79.5 141.8"
          stroke="#f8f3e8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M92.3 108.5 C92.3 114 91.5 117 91.5 122 L91.5 130.5 C91.7 136.5 94.6 140.4 100.5 141.8"
          stroke="#f8f3e8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M93.5 116 L93.2 130 C93.5 135 95.6 138.6 99.5 140.2"
          stroke="#ff5fae"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path d="M89.8 115 L89.8 132" stroke="#fff" strokeOpacity=".8" strokeWidth=".9" strokeLinecap="round" />

        <path d="M36 51 A54 13 0 0 1 144 51 L90 109 Z" fill="#f8f3e8" fillOpacity=".09" />
        <path d="M50.43 66.5 A39.57 9.53 0 0 0 129.57 66.5 L91.1 106.2 L88.9 106.2 Z" fill="url(#shifts-em-coffee)" />
        <path d="M50.43 66.5 A39.57 9.53 0 0 0 129.57 66.5 L91.1 106.2 L88.9 106.2 Z" fill="url(#shifts-em-settle)" />
        <g clipPath="url(#shifts-em-coffee-clip)">
          <ellipse cx="88" cy="96" rx="15" ry="15" fill="url(#shifts-em-caustic)" />
          <circle cx="66" cy="78.5" r="0.8" fill="#f0c78a" opacity=".55" />
          <circle cx="78" cy="81.1" r="0.6" fill="#f0c78a" opacity=".55" />
          <circle cx="93" cy="81.9" r="0.75" fill="#f0c78a" opacity=".55" />
          <circle cx="106" cy="80.3" r="0.55" fill="#f0c78a" opacity=".55" />
          <circle cx="115" cy="77.1" r="0.7" fill="#f0c78a" opacity=".55" />
          <circle cx="73" cy="83.5" r="0.45" fill="#f0c78a" opacity=".55" />
        </g>
        <path
          d="M42.05 57.5 A47.95 11.54 0 0 0 137.95 57.5 L129.57 66.5 A39.57 9.53 0 0 1 50.43 66.5 Z"
          fill="url(#shifts-em-foamside)"
        />
        <path
          d="M42.05 57.5 A47.95 11.54 0 0 0 137.95 57.5 L129.57 66.5 A39.57 9.53 0 0 1 50.43 66.5 Z"
          fill="url(#shifts-em-foamshade)"
        />
        <path d="M50.43 66.50 A39.57 9.53 0 0 0 129.57 66.50" stroke="#7d4219" strokeOpacity=".8" strokeWidth="1.4" />
        <path d="M50.12 66.08 A40.77 9.53 0 0 0 129.88 66.08" stroke="#c98a4a" strokeOpacity=".5" strokeWidth="1.6" />
        <path
          d="M48.14 64.05 A44.55 11.54 0 0 0 85.34 71.58"
          stroke="#fff6dc"
          strokeOpacity=".7"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="57" cy="68.0" r="1.0" fill="#fff6dc" opacity=".8" />
        <circle cx="68" cy="71.7" r="0.7" fill="#fff6dc" opacity=".8" />
        <circle cx="81" cy="73.9" r="0.9" fill="#fff6dc" opacity=".8" />
        <circle cx="96" cy="74.3" r="0.65" fill="#fff6dc" opacity=".8" />
        <circle cx="109" cy="72.7" r="0.95" fill="#fff6dc" opacity=".8" />
        <circle cx="120" cy="69.3" r="0.7" fill="#fff6dc" opacity=".8" />
        <circle cx="62" cy="70.3" r="0.5" fill="#fff6dc" opacity=".8" />
        <circle cx="102" cy="74.5" r="0.5" fill="#fff6dc" opacity=".8" />
        <circle cx="115" cy="71.3" r="0.5" fill="#fff6dc" opacity=".8" />

        <ellipse cx="90" cy="57.5" rx="47.95" ry="11.54" fill="url(#shifts-em-crema)" />
        <g clipPath="url(#shifts-em-crema-clip)" strokeLinecap="round">
          <ellipse cx="93" cy="59.0" rx="43.95" ry="9.94" stroke="#c88c4b" strokeOpacity=".28" strokeWidth="5" />
          <path d="M49 58.5 C56 65.5 73 68.9 92 68.1" stroke="#fffaf0" strokeOpacity=".85" strokeWidth="1.7" />
          <path d="M57 56.0 C63 61.1 72 63.7 78 64.1" stroke="#c48546" strokeOpacity=".5" strokeWidth="1.2" />
          <path d="M102 47.9 C117 48.9 128 53.5 131 59.1" stroke="#bf7f40" strokeOpacity=".55" strokeWidth="1.5" />
          <path d="M107 51.1 C116 52.3 122 55.3 124 58.7" stroke="#fffaf0" strokeOpacity=".7" strokeWidth="1.1" />
          <path d="M52 53.1 C60 48.1 72 46.9 82 46.7" stroke="#fffaf0" strokeOpacity=".6" strokeWidth="1.2" />
          <path d="M106 66.1 C116 65.5 123 63.1 127 60.3" stroke="#c48546" strokeOpacity=".45" strokeWidth="1.3" />
        </g>
        <ellipse cx="90" cy="57.5" rx="47.95" ry="11.54" stroke="#fff8e3" strokeWidth="1.1" />
        <circle cx="54" cy="56.0" r="1.5" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="49.5" cy="59.7" r="0.9" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="59" cy="62.1" r="1.1" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="63.5" cy="64.9" r="0.75" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="69" cy="49.3" r="0.9" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="62.5" cy="51.9" r="0.6" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="120" cy="52.3" r="1.3" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="125.5" cy="56.3" r="0.8" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="128.5" cy="60.7" r="1.15" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="116" cy="63.9" r="0.8" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="110.5" cy="66.1" r="1.05" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="78" cy="66.9" r="0.7" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="99" cy="67.5" r="0.6" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="105" cy="48.1" r="0.7" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="86" cy="47.3" r="0.55" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />
        <circle cx="131.5" cy="56.9" r="0.55" fill="#fffdf6" stroke="#c58f4e" strokeOpacity=".6" strokeWidth=".4" />

        <g transform="translate(90 60.9) scale(1 .84)" fill="#8f5a26" opacity=".5">
          <g transform="rotate(-66) translate(0 -9.4)">
            <ellipse cx="1.1" cy="2.2" rx="6" ry="8.3" />
          </g>
          <g transform="rotate(0) translate(0 -9.0)">
            <ellipse cx="1.1" cy="2.2" rx="6" ry="8.3" />
          </g>
          <g transform="rotate(66) translate(0 -9.4)">
            <ellipse cx="1.1" cy="2.2" rx="6" ry="8.3" />
          </g>
        </g>
        <g transform="translate(90 60.9) scale(1 .84)">
          <g transform="rotate(-66) translate(0 -9.4)">
            <ellipse rx="5.5" ry="7.9" fill="url(#shifts-em-bean)" stroke="#170803" strokeWidth="1.3" />
            <path d="M0.55 -6.64 C3.96 -2.37 -3.96 2.37 -0.55 6.64" stroke="#170803" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M0.55 -6.64 C3.96 -2.37 -3.96 2.37 -0.55 6.64" stroke="#f3cf93" strokeWidth="1.15" strokeLinecap="round" />
            <ellipse cx="-2.31" cy="-2.84" rx="1.21" ry="2.37" transform="rotate(18 -2.31 -2.84)" fill="#e79a55" opacity=".6" />
            <circle cx="-2.53" cy="-3.95" r=".85" fill="#fff3dc" opacity=".95" />
          </g>
          <g transform="rotate(0) translate(0 -9.0)">
            <ellipse rx="5.5" ry="7.9" fill="url(#shifts-em-bean)" stroke="#170803" strokeWidth="1.3" />
            <path d="M0.55 -6.64 C3.96 -2.37 -3.96 2.37 -0.55 6.64" stroke="#170803" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M0.55 -6.64 C3.96 -2.37 -3.96 2.37 -0.55 6.64" stroke="#f3cf93" strokeWidth="1.15" strokeLinecap="round" />
            <ellipse cx="-2.31" cy="-2.84" rx="1.21" ry="2.37" transform="rotate(18 -2.31 -2.84)" fill="#e79a55" opacity=".6" />
            <circle cx="-2.53" cy="-3.95" r=".85" fill="#fff3dc" opacity=".95" />
          </g>
          <g transform="rotate(66) translate(0 -9.4)">
            <ellipse rx="5.5" ry="7.9" fill="url(#shifts-em-bean)" stroke="#170803" strokeWidth="1.3" />
            <path d="M0.55 -6.64 C3.96 -2.37 -3.96 2.37 -0.55 6.64" stroke="#170803" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M0.55 -6.64 C3.96 -2.37 -3.96 2.37 -0.55 6.64" stroke="#f3cf93" strokeWidth="1.15" strokeLinecap="round" />
            <ellipse cx="-2.31" cy="-2.84" rx="1.21" ry="2.37" transform="rotate(18 -2.31 -2.84)" fill="#e79a55" opacity=".6" />
            <circle cx="-2.53" cy="-3.95" r=".85" fill="#fff3dc" opacity=".95" />
          </g>
        </g>

        <path d="M124.79 65.91 L105.05 85.79 L104.47 85.24 L122.89 64.14 Z" fill="url(#shifts-em-rose)" />
        <path d="M56.18 66.37 L79.12 88.73 L79.93 87.98 L59.26 63.51 Z" fill="url(#shifts-em-spec)" opacity=".92" />
        <path d="M81.51 91.29 L84.72 94.45 L85.23 93.97 L82.31 90.54 Z" fill="#fff" opacity=".8" />
        <path d="M64.97 65.02 L73.48 73.49 L73.91 73.09 L66.07 64.00 Z" fill="#fff" opacity=".45" />

        <path d="M146.4 56.5 L97 108" stroke="url(#shifts-em-neonwall)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M36 51 L87.8 109 M92.2 109 L144 51" stroke="#f8f3e8" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="90" cy="51" rx="54" ry="13" stroke="#f8f3e8" strokeWidth="2.5" />
        <path d="M42.08 47.47 A51.00 10.90 0 0 1 137.92 47.47" stroke="#f8f3e8" strokeOpacity=".3" strokeWidth=".9" />
        <path d="M40.21 56.87 A51.80 12.60 0 0 0 68.93 64.91" stroke="#ff5fae" strokeWidth="1.7" strokeLinecap="round" />
        <path
          d="M121.89 63.33 A51.80 12.60 0 0 0 135.74 59.32"
          stroke="#f9a8d4"
          strokeOpacity=".75"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path d="M106.69 38.64 A54.00 13.00 0 0 1 134.77 43.73" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M73.31 63.36 A54.00 13.00 0 0 0 84.36 63.93" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />

        <ellipse
          cx="90"
          cy="22"
          rx="20.5"
          ry="5.4"
          stroke="#ffb53d"
          strokeWidth="6"
          opacity=".8"
          filter="url(#shifts-em-blur-l)"
        />
        <path d="M69.50 22.00 A20.50 5.40 0 0 1 110.50 22.00" stroke="#e9a63a" strokeWidth="2.4" />
        <path
          d="M69.50 22.00 A20.50 5.40 0 0 0 110.50 22.00"
          stroke="url(#shifts-em-halo)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path d="M70.74 23.85 A20.50 5.40 0 0 0 85.04 27.24" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M82.99 16.93 A20.50 5.40 0 0 1 100.25 17.32" stroke="#fff3c2" strokeWidth=".9" strokeLinecap="round" />
      </g>

      <path
        transform="translate(22 42) rotate(6)"
        d="M0 -9 Q1.26 -1.26 9 0 Q1.26 1.26 0 9 Q-1.26 1.26 -9 0 Q-1.26 -1.26 0 -9 Z"
        fill="#f8f3e8"
      />
      <path
        transform="translate(38 23) rotate(0)"
        d="M0 -4.2 Q0.59 -0.59 4.2 0 Q0.59 0.59 0 4.2 Q-0.59 0.59 -4.2 0 Q-0.59 -0.59 0 -4.2 Z"
        fill="#f9a8d4"
      />
      <path
        transform="translate(118 13) rotate(10)"
        d="M0 -3.2 Q0.45 -0.45 3.2 0 Q0.45 0.45 0 3.2 Q-0.45 0.45 -3.2 0 Q-0.45 -0.45 0 -3.2 Z"
        fill="#ffd978"
      />
      <path
        transform="translate(160 88) rotate(10)"
        d="M0 -6.5 Q0.91 -0.91 6.5 0 Q0.91 0.91 0 6.5 Q-0.91 0.91 -6.5 0 Q-0.91 -0.91 0 -6.5 Z"
        stroke="#f9a8d4"
        strokeWidth="1.2"
        strokeDasharray="2.2 2.2"
        strokeLinejoin="round"
        opacity=".75"
      />
      <path
        transform="translate(170 62) rotate(-8)"
        d="M0 -4.2 Q0.59 -0.59 4.2 0 Q0.59 0.59 0 4.2 Q-0.59 0.59 -4.2 0 Q-0.59 -0.59 0 -4.2 Z"
        stroke="#f9a8d4"
        strokeWidth="1"
        strokeDasharray="1.3 2.4"
        strokeLinejoin="round"
        opacity=".45"
      />
      <circle cx="13" cy="66" r="1.6" fill="#f472b6" />
      <circle cx="152" cy="108" r="1.3" fill="#f9a8d4" opacity=".55" />
    </svg>
  );
}
