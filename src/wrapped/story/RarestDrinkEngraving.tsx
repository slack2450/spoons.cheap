import { useId } from 'react';
import type { DrinkCategory } from './rarestDrinkArt';

export function RarestDrinkEngraving({ category }: { category: DrinkCategory }) {
  const id = useId();
  const metalId = id + '-metal';
  const hatchId = id + '-hatch';
  return (
    <svg viewBox="0 0 260 164" aria-hidden="true">
      <defs>
        <linearGradient id={metalId} x2=".95" y2=".25">
          <stop stopColor="#e8bc8c" />
          <stop offset=".16" stopColor="#7a6267" />
          <stop offset=".34" stopColor="#dac6a2" />
          <stop offset=".53" stopColor="#735a60" />
          <stop offset=".8" stopColor="#b58363" />
          <stop offset="1" stopColor="#efdbad" />
        </linearGradient>
        <pattern id={hatchId} width="7" height="9" patternUnits="userSpaceOnUse">
          <path d="m0 0 7 9m0-9-7 9" fill="none" stroke="#f2d5ad" strokeWidth=".5" opacity=".45" />
        </pattern>
      </defs>
      <g transform="translate(0 10)">
        <path d="M173.0 72.0l150.0 0.0M175.9 74.7l149.7 8.7M178.7 77.7l149.0 17.4M172.3 79.5l147.7 26.0M174.8 82.6l146.0 34.6M176.9 86.1l143.7 43.0M170.4 86.7l141.0 51.3M172.2 90.2l137.7 59.4M173.8 94.0l134.0 67.3M167.2 93.5l129.9 75.0M168.4 97.3l125.3 82.4M169.3 101.3l120.3 89.6M162.9 99.6l114.9 96.4M163.5 103.6l109.1 102.9M163.6 107.6l102.9 109.1M157.6 104.9l96.4 114.9M157.5 108.9l89.6 120.3M156.9 112.9l82.4 125.3M151.5 109.2l75.0 129.9M150.6 113.1l67.3 134.0M149.4 117.0l59.4 137.7M144.7 112.4l51.3 141.0M143.2 116.1l43.0 143.7M141.3 119.7l34.6 146.0M137.5 114.3l26.0 147.7M135.3 117.7l17.4 149.0M132.8 120.9l8.7 149.7M130.0 115.0l0.0 150.0M127.3 117.9l-8.7 149.7M124.3 120.7l-17.4 149.0M122.5 114.3l-26.0 147.7M119.4 116.8l-34.6 146.0M115.9 118.9l-43.0 143.7M115.3 112.4l-51.3 141.0M111.8 114.2l-59.4 137.7M108.0 115.8l-67.3 134.0M108.5 109.2l-75.0 129.9M104.7 110.4l-82.4 125.3M100.7 111.3l-89.6 120.3M102.4 104.9l-96.4 114.9M98.4 105.5l-102.9 109.1M94.4 105.6l-109.1 102.9M97.1 99.6l-114.9 96.4M93.1 99.5l-120.3 89.6M89.1 98.9l-125.3 82.4M92.8 93.5l-129.9 75.0M88.9 92.6l-134.0 67.3M85.0 91.4l-137.7 59.4M89.6 86.7l-141.0 51.3M85.9 85.2l-143.7 43.0M82.3 83.3l-146.0 34.6M87.7 79.5l-147.7 26.0M84.3 77.3l-149.0 17.4M81.1 74.8l-149.7 8.7M87.0 72.0l-150.0 0.0M84.1 69.3l-149.7 -8.7M81.3 66.3l-149.0 -17.4M87.7 64.5l-147.7 -26.0M85.2 61.4l-146.0 -34.6M83.1 57.9l-143.7 -43.0M89.6 57.3l-141.0 -51.3M87.8 53.8l-137.7 -59.4M86.2 50.0l-134.0 -67.3M92.8 50.5l-129.9 -75.0M91.6 46.7l-125.3 -82.4M90.7 42.7l-120.3 -89.6M97.1 44.4l-114.9 -96.4M96.5 40.4l-109.1 -102.9M96.4 36.4l-102.9 -109.1M102.4 39.1l-96.4 -114.9M102.5 35.1l-89.6 -120.3M103.1 31.1l-82.4 -125.3M108.5 34.8l-75.0 -129.9M109.4 30.9l-67.3 -134.0M110.6 27.0l-59.4 -137.7M115.3 31.6l-51.3 -141.0M116.8 27.9l-43.0 -143.7M118.7 24.3l-34.6 -146.0M122.5 29.7l-26.0 -147.7M124.7 26.3l-17.4 -149.0M127.2 23.1l-8.7 -149.7M130.0 29.0l-0.0 -150.0M132.7 26.1l8.7 -149.7M135.7 23.3l17.4 -149.0M137.5 29.7l26.0 -147.7M140.6 27.2l34.6 -146.0M144.1 25.1l43.0 -143.7M144.7 31.6l51.3 -141.0M148.2 29.8l59.4 -137.7M152.0 28.2l67.3 -134.0M151.5 34.8l75.0 -129.9M155.3 33.6l82.4 -125.3M159.3 32.7l89.6 -120.3M157.6 39.1l96.4 -114.9M161.6 38.5l102.9 -109.1M165.6 38.4l109.1 -102.9M162.9 44.4l114.9 -96.4M166.9 44.5l120.3 -89.6M170.9 45.1l125.3 -82.4M167.2 50.5l129.9 -75.0M171.1 51.4l134.0 -67.3M175.0 52.6l137.7 -59.4M170.4 57.3l141.0 -51.3M174.1 58.8l143.7 -43.0M177.7 60.7l146.0 -34.6M172.3 64.5l147.7 -26.0M175.7 66.7l149.0 -17.4M178.9 69.2l149.7 -8.7" fill="none" stroke="#e5d5b6" strokeWidth=".62" opacity=".43" />
        <g fill="none" stroke="#e2c6a0" opacity=".6">
          <circle cx="130" cy="72" r="59" />
          <circle cx="130" cy="72" r="62" strokeWidth=".55" />
        </g>
        <ellipse cx="130" cy="128" rx="59" ry="3" fill="#281e2e" />
        {category === 'spirits' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${metalId})`}>
            <path d="m107 11 12-4 13 4-2 13-7 4v10q0 6 10 10l16 9 4 10-2 53-7 5H94l-7-6-1-53 5-10 16-9q7-3 7-9V28l-6-4z" />
            <path d="m108 12 9 12 4-15 4 15 6-12m-17 17h10m-11 5h11M89 66q30 11 62 0" fill="none" />
            <path d="M90 74q27 7 59 0v43l-8 5H97l-6-5Z" fill="#986944" />
            <g fill="none" strokeWidth=".8">
              <path d="m91 123 8-29-8-11 7-10 7 10-6 11 7 29" fill="none" />
              <path d="m99 123 8-29-8-11 7-10 7 10-6 11 7 29" fill="none" />
              <path d="m107 123 8-29-8-11 7-10 7 10-6 11 7 29" fill="none" />
              <path d="m115 123 8-29-8-11 7-10 7 10-6 11 7 29" fill="none" />
              <path d="m123 123 8-29-8-11 7-10 7 10-6 11 7 29" fill="none" />
              <path d="m131 123 8-29-8-11 7-10 7 10-6 11 7 29" fill="none" />
            </g>
            <path d="m144 85 48-3-4 41q-20 9-39 1z" />
            <ellipse cx="168" cy="84" rx="24" ry="4" />
            <path d="m148 97 40-3-3 24q-15 6-33 2z" fill="#976344" />
            <path d="m149 93 8 27 6-28 9 28 5-29 8 26" />
          </g>
        )}
        {category === 'ale' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${metalId})`}>
            <path d="M146 44q41-9 34 25-3 24-30 31l-1-9q20-7 22-24 3-18-21-13z" fill={`url(#${metalId})`} />
            <path d="M77 40q35 7 76 0l-3 77q-33 12-69 0z" fill={`url(#${metalId})`} />
            <path d="M82 49q34 7 65-1l-2 64q-28 10-60 1z" fill="#946031" />
            <path d="M82 49q34 7 65-1l-2 64q-28 10-60 1z" fill={`url(#${hatchId})`} stroke="none" />
            <path d="M88 56q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M106 56q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M124 56q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M88 74q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M106 74q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M124 74q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M88 92q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M106 92q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M124 92q6-4 12 0v10q-5 6-12 1z" fill={`url(#${metalId})`} />
            <path d="M75 41q-4-9 6-13 1-12 13-9 7-13 20-4 11-7 18 4 16-1 15 11 11 1 8 13-6 4-11 1-3 14-9 9l-1-8q-25 4-59-4z" fill={`url(#${metalId})`} />
            <path d="M81 35q4-6 10-3m6-7q5-5 11-1m8 10q7-7 15-2" fill="none" />
            <path d="M147 126q17-9 32-35m-6 11q-8-7-6-13 10 2 6 13m-11 13q7-17 23-17-2 14-23 17" fill={`url(#${metalId})`} />
            <path d="M163 112q5-4 9 0l-5 7z" fill={`url(#${metalId})`} />
            <path d="M158 117q5-4 9 0l-5 7z" fill={`url(#${metalId})`} />
            <path d="M165 117q5-4 9 0l-5 7z" fill={`url(#${metalId})`} />
            <path d="M160 122q5-4 9 0l-5 7z" fill={`url(#${metalId})`} />
          </g>
        )}
        {category === 'stout' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${metalId})`}>
            <path d="M83 29q-7 24 7 48 15 24 9 37l-7 6q20 8 44 0l-7-6q-4-17 9-38 13-23 8-47z" fill={`url(#${metalId})`} />
            <path d="M84 39q0 20 10 37 16 28 9 36 13 4 22-1-3-20 10-38 8-14 9-34z" fill="#35232b" />
            <path d="M84 39q0 20 10 37 16 28 9 36 13 4 22-1-3-20 10-38 8-14 9-34z" fill={`url(#${hatchId})`} stroke="none" />
            <path d="M82 30q3-17 31-17t34 17l-2 11q-30 8-61-1z" fill={`url(#${metalId})`} />
            <path d="M83 29q31 9 64 1M90 46q2 16 10 28m-4-24q1 12 8 24m1 42q9 2 18 0" fill="none" />
            <g transform="translate(153 114) rotate(18)">
              <path d="M0 4V-64" fill="none" />
              <path d="M0 0q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -16l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -8q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -24l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -16q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -32l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -24q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -40l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -32q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -48l-3-10m22 7 3-9" fill="none" />
            </g>
            <g transform="translate(162 121) rotate(36)">
              <path d="M0 4V-64" fill="none" />
              <path d="M0 0q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -16l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -8q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -24l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -16q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -32l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -24q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -40l-3-10m22 7 3-9" fill="none" />
              <path d="M0 -32q-10-4-9-16 9 4 9 16m0-3q10-5 10-16-10 6-10 16" fill={`url(#${metalId})`} />
              <path d="M-9 -48l-3-10m22 7 3-9" fill="none" />
            </g>
          </g>
        )}
        {category === 'cider' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${metalId})`}>
            <path d="M76 24q36-9 73 0l-8 91-7 8h-40l-8-9z" fill={`url(#${metalId})`} />
            <path d="M80 42q32 6 65-1l-8 69-6 8H98l-8-8z" fill="#a26131" />
            <path d="M80 42q32 6 65-1l-8 69-6 8H98l-8-8z" fill={`url(#${hatchId})`} stroke="none" />
            <ellipse cx="112" cy="24" rx="36" ry="5" fill={`url(#${metalId})`} />
            <path d="M78 30q31 8 69-1M86 46l11 64 4-67 11 71 7-70 9 70 12-70M88 113q26 10 51 1" fill="none" />
            <path d="M163 82q-17-11-25 4-6 14 6 30 7 12 16 7 13 6 21-9 13-23 2-31-9-7-20-1z" fill="#855047" />
            <path d="M163 82q-17-11-25 4-6 14 6 30 7 12 16 7 13 6 21-9 13-23 2-31-9-7-20-1z" fill={`url(#${hatchId})`} stroke="none" />
            <path d="M162 83q2-12 8-17l2 2q-6 7-8 15m2-8q-18 1-21-15 16 0 21 15z" fill={`url(#${metalId})`} />
            <path d="M143 92q-2 10 4 17m30-19q5 9-3 20m-22-34 11 3" fill="none" />
          </g>
        )}
        {category === 'wine' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${metalId})`}>
            <path d="M93 11h20v29q0 8 12 17 7 6 7 17v46q-18 7-55 0V74q0-11 8-19 9-7 9-15z" fill={`url(#${metalId})`} />
            <path d="M81 70q25 4 47-1v46q-24 5-47 0z" fill="#612e42" />
            <path d="M81 70q25 4 47-1v46q-24 5-47 0z" fill={`url(#${hatchId})`} stroke="none" />
            <path d="M92 10q10-3 22 0v15q-12 3-22 0z" fill={`url(#${metalId})`} />
            <path d="M93 16h20m-18 14h16M87 65q1-5 8-11" fill="none" />
            <path d="M82 81q22 5 45 0v23q-23 5-45 0z" fill={`url(#${metalId})`} />
            <path d="M95 93l9-7 10 7-10 8zM86 91l7 1m24 0 6-1" fill="none" />
            <path d="M143 55q19-5 38 0 9 27-3 36-6 5-13 6v20q1 4 12 5l3 2q-18 5-36 0l4-3q12-1 12-5V97q-25-6-17-42z" fill={`url(#${metalId})`} />
            <path d="M142 73q21 4 40 0 0 17-19 22-19-4-21-22z" fill="#834258" />
            <path d="M142 73q21 4 40 0 0 17-19 22-19-4-21-22z" fill={`url(#${hatchId})`} stroke="none" />
            <ellipse cx="162" cy="55" rx="19" ry="3" fill={`url(#${metalId})`} />
            <path d="M147 77l10 13-4-14m11 16 5-15m7 0-6 13" fill="none" />
          </g>
        )}
        {category === 'cocktail' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" fill={`url(#${metalId})`}>
            <path d="M73 55q43-9 91 0-9 32-41 38v22q2 6 17 8v2q-21 5-45 0v-2q20-3 21-9V93q-32-6-43-38z" fill={`url(#${metalId})`} />
            <path d="M77 61q42 5 82-1-12 25-39 30-28-6-43-29z" fill="#ab6753" />
            <path d="M77 61q42 5 82-1-12 25-39 30-28-6-43-29z" fill={`url(#${hatchId})`} stroke="none" />
            <ellipse cx="118" cy="55" rx="45" ry="5" fill={`url(#${metalId})`} />
            <path d="M80 62Q90 82 119 90" fill="none" />
            <path d="M91 62Q98 82 119 90" fill="none" />
            <path d="M102 62Q106 82 119 90" fill="none" />
            <path d="M113 62Q114 82 119 90" fill="none" />
            <path d="M124 62Q122 82 119 90" fill="none" />
            <path d="M135 62Q130 82 119 90" fill="none" />
            <path d="M146 62Q138 82 119 90" fill="none" />
            <path d="M157 62Q146 82 119 90" fill="none" />
            <ellipse cx="157" cy="44" rx="20" ry="21" fill="#a46539" />
            <ellipse cx="157" cy="44" rx="16.5" ry="17" fill="#9a623f" />
            <path d="M157 44l14.0 0.0" fill="none" />
            <path d="M157 44l11.3 8.8" fill="none" />
            <path d="M157 44l4.3 14.3" fill="none" />
            <path d="M157 44l-4.3 14.3" fill="none" />
            <path d="M157 44l-11.3 8.8" fill="none" />
            <path d="M157 44l-14.0 0.0" fill="none" />
            <path d="M157 44l-11.3 -8.8" fill="none" />
            <path d="M157 44l-4.3 -14.3" fill="none" />
            <path d="M157 44l4.3 -14.3" fill="none" />
            <path d="M157 44l11.3 -8.8" fill="none" />
            <path d="m87 17 2 8 7 2-7 2-2 8-2-8-7-2 7-2z" fill={`url(#${metalId})`} />
            <path d="M95 19l3-4m3 11h4" fill="none" />
          </g>
        )}
        {category === 'lager' && (
          <g stroke="#ffe6bd" strokeWidth="1.35" strokeLinejoin="round" fill={`url(#${metalId})`}>
            <path d="M103 21q27-8 54 0c-1 26-8 51-15 72q-9 24-5 28l10 4q1 5-17 5t-17-5l10-4q4-4-5-28c-7-21-14-46-15-72Z" />
            <path d="M106 31q24 5 48 0c-3 24-9 43-15 63l-6 18h-6l-7-20q-10-33-14-61Z" fill="#97633e" />
            <path d="M103 21q-3-7 5-8 3-7 12-4 7-7 15-1 9-4 14 2 11-1 9 10l-3 9q-6 4-10 0-5 7-12 2-5 0-6 7-4 4-6-3-2-7-8-4-8 2-10-10Z" fill="#e3ceac" />
            <path d="m109 38 16 62-7-66m17 77 12-74-7 19m-8 60-3-72m-14 82q14-4 30 0" fill="none" strokeWidth=".85" />
            <g fill="none" strokeWidth=".8">
              <circle cx="134" cy="41" r="2.2"/><circle cx="124" cy="48" r="1.5"/>
              <circle cx="135" cy="59" r="1.7"/><circle cx="128" cy="69" r="1.2"/>
              <circle cx="134" cy="83" r="1"/><circle cx="131" cy="94" r=".7"/>
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}
