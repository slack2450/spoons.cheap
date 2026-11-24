import { motion } from 'framer-motion';
import type { RoadTripEstimate } from '../../helpers';
import type { WrappedPub } from '../../types';
import { UK_POLYGONS } from '../../ukCoastline';
import { STORY_EASE } from '../motion';
import type { LatLng } from '../types';

function RoadTripMiniMap({
  fromLat,
  fromLng,
  toLat,
  toLng,
  driveLabel,
  fromLabel,
  toLabel,
}: {
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  driveLabel: string;
  fromLabel: string;
  toLabel: string;
}) {
  const minLat = 49.9;
  const maxLat = 58.6;
  const minLng = -6.2;
  const maxLng = 1.9;
  const cos = Math.cos((54.2 * Math.PI) / 180);
  const W = 280;
  const H = 180;

  const proj = (lat: number, lng: number) => {
    const lonSpan = (maxLng - minLng) * cos;
    const latSpan = maxLat - minLat;
    const scale = Math.min((W - 36) / lonSpan, (H - 24) / latSpan);
    const ox = (W - lonSpan * scale) / 2;
    const oy = (H - latSpan * scale) / 2;
    return {
      x: ox + (lng - minLng) * cos * scale,
      y: oy + (maxLat - lat) * scale,
    };
  };

  const a = proj(fromLat, fromLng);
  const b = proj(toLat, toLng);
  const mx = (a.x + b.x) / 2 - 22;
  const my = (a.y + b.y) / 2;

  const polyPaths = UK_POLYGONS.slice(0, 10)
    .filter((ring) => ring.some(([lat]) => lat <= maxLat + 0.2))
    .map(
      (ring) =>
        'M' +
        ring
          .filter((_, idx) => idx % 3 === 0 || idx === ring.length - 1)
          .map(([la, ln]) => {
            const p = proj(la, ln);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' L') +
        ' Z',
    );

  return (
    <div className="rounded-2xl border border-sky-400/20 bg-black/30 p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-40 w-full max-w-[280px]" aria-hidden="true">
        {polyPaths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="#123045"
            stroke="rgba(56,189,248,0.32)"
            strokeWidth="0.9"
            strokeLinejoin="bevel"
          />
        ))}
        <motion.path
          d={`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`}
          fill="none"
          stroke="#d9ff4f"
          strokeWidth="2.6"
          strokeDasharray="6 5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.75, ease: STORY_EASE }}
        />
        <circle cx={a.x} cy={a.y} r="5.5" fill="#ff6b4a" stroke="#fff" strokeWidth="1.8" />
        <circle cx={b.x} cy={b.y} r="6" fill="#d9ff4f" stroke="#040e16" strokeWidth="1.8" />

        <text
          x={b.x + 9}
          y={b.y + 3}
          fill="#d9ff4f"
          fontSize="10"
          fontWeight="700"
          stroke="#040e16"
          strokeWidth="2.6"
          paintOrder="stroke"
        >
          {toLabel}
        </text>
        <text
          x={a.x + 9}
          y={a.y + 3}
          fill="#ffffff"
          fontSize="10"
          fontWeight="700"
          stroke="#040e16"
          strokeWidth="2.6"
          paintOrder="stroke"
        >
          {fromLabel}
        </text>
        <rect x="8" y="8" width="84" height="22" rx="11" fill="rgba(217,255,79,0.16)" stroke="rgba(217,255,79,0.5)" />
        <text x="50" y="23" textAnchor="middle" fill="#d9ff4f" fontSize="10.5" fontWeight="700">
          🚗 {driveLabel}
        </text>
      </svg>
    </div>
  );
}

/** Joke slide: how far (and how many pints) to break even driving to Britain's cheapest Spoons. */
export function RoadTripSlide({
  pub,
  roadTrip,
  origin,
  fromGps,
}: {
  pub: WrappedPub;
  roadTrip: RoadTripEstimate;
  origin: LatLng;
  /** True when `origin` is the visitor's GPS fix rather than the pub's own location. */
  fromGps: boolean;
}) {
  return (
    <div className="space-y-4 text-cream">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-sky-300 uppercase">
          {fromGps ? 'From Your GPS Right Now' : 'Worth the Drive?'}
        </p>
        <div className="mt-1 text-[clamp(3.2rem,15vw,4.5rem)] leading-[0.93] font-bold tracking-[-0.04em] text-lime">
          {roadTrip.alreadyThere ? 'YOU WIN.' : roadTrip.driveLabel}
        </div>
        <p className="mt-1.5 text-base font-bold text-cream">
          {roadTrip.alreadyThere
            ? `You’re already at Britain’s cheapest Spoons (${roadTrip.dest.name}).`
            : `drive (${roadTrip.roadMiles} miles) to Britain’s cheapest Spoons in ${roadTrip.dest.town}.`}
        </p>
      </div>

      {!roadTrip.alreadyThere && roadTrip.dest.lat !== null && roadTrip.dest.lng !== null && (
        <RoadTripMiniMap
          fromLat={origin.lat}
          fromLng={origin.lng}
          toLat={roadTrip.dest.lat}
          toLng={roadTrip.dest.lng}
          driveLabel={roadTrip.driveLabel}
          fromLabel={fromGps ? 'You' : pub.town}
          toLabel={roadTrip.dest.town}
        />
      )}

      <div className="rounded-2xl border border-white/12 bg-black/30 p-3.5 text-sm leading-relaxed text-cream/85">
        {roadTrip.alreadyThere ? (
          <>Don’t move a muscle. Carling is £2.35 and pints start at £1.65.</>
        ) : roadTrip.breakEvenPints !== null ? (
          <>
            Round trip’s roughly <strong className="text-cream">£{roadTrip.roundTripFuelGBP} in petrol</strong>
            . You’d have to sink{' '}
            <strong className="text-lime">{roadTrip.breakEvenPints} pints of Carling</strong> just to break
            even.
          </>
        ) : (
          <>
            Your local’s already just as cheap on Carling, so save the £{roadTrip.roundTripFuelGBP} in
            petrol and stay put.
          </>
        )}
      </div>
    </div>
  );
}
