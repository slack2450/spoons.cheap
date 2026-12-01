import { useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react';
import { motion } from 'framer-motion';
import type { WrappedPub } from '../../types';
import { UK_POLYGONS } from '../../ukCoastline';
import { CountUp } from '../CountUp';
import { STORY_EASE, useStoryReducedMotion } from '../motion';
import type { AtlasTrip } from '../roadTripRoutes';
import type { LatLng } from '../types';

function compassBearing(from: LatLng, to: LatLng) {
  const rad = Math.PI / 180;
  const lat = from.lat * rad;
  const dest = to.lat * rad;
  const delta = (to.lng - from.lng) * rad;
  return (360 + Math.atan2(Math.sin(delta) * Math.cos(dest),
    Math.cos(lat) * Math.sin(dest) - Math.sin(lat) * Math.cos(dest) * Math.cos(delta)) / rad) % 360;
}

function AtlasPlate({ origin, dest, from, trip, matchedPrice }: { origin: LatLng; dest: LatLng; from: string; matchedPrice: boolean; trip: AtlasTrip }) {
  const reduced = useStoryReducedMotion();
  const north = Math.max(58.7, origin.lat + .3);
  const south = Math.min(49.8, origin.lat - .3);
  const scale = Math.min(202 / (north - south), 115 / Math.max(1, Math.abs(origin.lng + 3) * .58));
  const point = (lat: number, lng: number) => ({
    x: 140 + (lng + 3) * scale * .58, y: 7 + (north - lat) * scale,
  });
  function path(coords: [number, number][]) {
    return coords.map(([lat, lng], i) => {
      const { x, y } = point(lat, lng);
      return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
    }).join('');
  }
  const a = point(origin.lat, origin.lng);
  const b = point(dest.lat, dest.lng);
  const route = trip.polyline ? path(trip.polyline) : `M${a.x},${a.y} Q${(a.x+b.x)/2-18},${(a.y+b.y)/2} ${b.x},${b.y}`;
  const destinationAbove = b.y <= a.y;
  const labelY = (y: number) => Math.min(200, Math.max(24, y));
  const stops = [
    { ...b, name: trip.dest.town, label: labelY(b.y + (destinationAbove ? -16 : 16)) },
    ...trip.alreadyThere ? [] : [{ ...a, name: from, label: labelY(a.y + (destinationAbove ? 16 : -16)) }],
  ];
  return <figure className="ws-atlas">
    <figcaption>The Ultimate Pint Run</figcaption>
    <svg className="ws-atlas-map" viewBox="0 0 340 220" role="img"
      aria-label={trip.alreadyThere ? trip.dest.town : `Route from ${from} to ${trip.dest.town}`}>
      <defs><pattern id="atlas-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" fill="none" stroke="#a99e81" strokeWidth=".55" />
      </pattern></defs>
      <path d={UK_POLYGONS.map(ring => path(ring)+'Z').join('')} fill="#c7cea4" stroke="#727e65" strokeWidth=".7"/>
      <rect x="-400" y="-220" width="1140" height="660" fill="url(#atlas-grid)"/>
      {!trip.alreadyThere && <motion.path key={matchedPrice ? "matched" : "normal"} className="ws-atlas-route" d={route} fill="none" stroke="#ad392e" strokeWidth="2.8"
        strokeDasharray={matchedPrice ? "4 4" : undefined} opacity={matchedPrice ? .42 : undefined}
        strokeLinecap="round" strokeLinejoin="round" initial={reduced || matchedPrice ? false : { pathLength: 0 }}
        animate={matchedPrice ? undefined : { pathLength: 1 }} transition={{ duration: reduced ? 0 : 1, ease: STORY_EASE }} />}
      {stops.map(({x,y,name,label}, i) => <g key={i} opacity={matchedPrice && i === 0 ? .65 : undefined}>
        <path d={`M${x} ${y} L197 ${label} H203`} fill="none" stroke="#453e30" strokeWidth=".9"/>
        <circle cx={x} cy={y} r={matchedPrice && i === 1 ? 7 : 5} fill="#f4e4b6" stroke="#9a392e"/><circle cx={x} cy={y} r="2.6" fill="#8b382d"/>
        <text className="ws-atlas-town" x="207" y={label+4} textLength={name.length > 15 ? 127 : undefined}
          lengthAdjust="spacingAndGlyphs">{name}</text>
      </g>)}
    </svg>
  </figure>;
}

function stopStoryEvent(event: SyntheticEvent) {
  event.stopPropagation();
}

const isolatedGestures = {
  onPointerDown: stopStoryEvent, onPointerUp: stopStoryEvent, onPointerMove: stopStoryEvent,
  onTouchStart: stopStoryEvent, onTouchMove: stopStoryEvent, onTouchEnd: stopStoryEvent,
  onWheel: stopStoryEvent,
};

function BeerMat({ trip, drinkName, myPrice, destPrice, onClose }: {
  trip: AtlasTrip; drinkName: string; myPrice: number; destPrice: number; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useStoryReducedMotion();
  const [closing, setClosing] = useState(false);
  const savingPence = Math.round(trip.savingPerPint * 100);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useLayoutEffect(() => {
    if (closing && reduced) onClose();
  }, [closing, reduced, onClose]);

  function dismiss() {
    if (reduced) onClose();
    else setClosing(true);
  }

  return <dialog ref={dialog} className="ws-beermat-dialog" aria-labelledby="ws-beermat-title"
    data-closing={closing || undefined} {...isolatedGestures} onKeyDown={stopStoryEvent}
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => {
      event.stopPropagation();
      if (event.target === event.currentTarget) dismiss();
    }}>
    <div className="ws-beermat" onAnimationEnd={event => {
      if (event.animationName === 'ws-mat-flick') onClose();
    }}>
      <div aria-hidden="true" className="ws-mat-face ws-mat-back">
        <div>
          <span>WRAPPED 2026</span>
          <strong>Spoons.cheap</strong>
          <span>EST. 2021</span>
        </div>
      </div>
      <div className="ws-mat-face ws-mat-front">
        <button className="ws-mat-close" aria-label="Close maths" onClick={dismiss}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="m2 2 10 10M12 2 2 12" fill="none" stroke="currentColor" strokeWidth="1.8"/>
          </svg>
        </button>
        <svg className="ws-mat-crest" viewBox="0 0 60 40" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M22 5h16l-3 27H25zM24 12q4-3 7-1t6-1M7 13q-1 16 16 22m-12-9q-8-1-8-7 7 0 8 7m4 3q-1-7 2-9 4 4-2 9m38-16q1 16-16 22m12-9q8-1 8-7-7 0-8 7m-4 3q1-7-2-9-4 4 2 9"/>
        </svg>
        <h3 id="ws-beermat-title">Beer-mat maths</h3>
        <dl className="ws-mat-rows">
          <div><dt>{trip.roadMiles * 2} miles there &amp; back × 18p</dt><dd>£{trip.roundTripFuelGBP} petrol</dd></div>
          <div><dt>{drinkName} £{myPrice.toFixed(2)} vs £{destPrice.toFixed(2)}</dt><dd>{savingPence}p saved</dd></div>
          <div><dt>£{trip.roundTripFuelGBP} ÷ {savingPence}p</dt><dd>{(trip.roundTripFuelGBP / trip.savingPerPint).toFixed(1)} pints</dd></div>
        </dl>
        <strong className="ws-mat-total">{trip.breakEvenPints} pints</strong>
        <p>Assumes 40 mpg at 158p/L unleaded. Motorway sausage rolls not included.</p>
      </div>
    </div>
  </dialog>;
}

export function RoadTripSlide({ onMathsOpen, pub, roadTrip: trip, origin, fromGps }: { onMathsOpen: () => void;
  pub: WrappedPub; roadTrip: AtlasTrip; origin: LatLng; fromGps: boolean;
}) {
  const dest = { lat: trip.dest.lat!, lng: trip.dest.lng! };
  const bearing = compassBearing(origin, dest);
  const savingPence = Math.round(trip.savingPerPint * 100);
  const matchedPrice = !trip.alreadyThere && (trip.breakEvenPints === null || savingPence <= 0);
  const drinkName = pub.drinks.carling !== undefined ? 'Carling' : 'Peroni';
  const drinkKey = drinkName === 'Carling' ? 'carling' : 'peroni';
  const myPrice = pub.drinks[drinkKey];
  const destPrice = trip.dest.drinks[drinkKey];
  const [mathsOpen, setMathsOpen] = useState(false);
  return <section className="ws-roadtrip">
    <header>
      <h2>{trip.alreadyThere ? 'Already there.' : matchedPrice ? 'No pint run needed.' : `Fancy a ${trip.driveLabel} pint run?`}</h2>
      <p>{matchedPrice
        ? `Why drive ${trip.driveLabel} to ${trip.dest.town} when your local already pours ${myPrice === undefined ? 'the same pint at the same price' : `£${myPrice.toFixed(2)} ${drinkName}`}?`
        : <>{trip.dest.name} in {trip.dest.town} is the cheapest Spoons in the UK.
          {trip.alreadyThere ? ' People would drive hours for your prices.' : ` Saves you ${savingPence}p a ${drinkName}.`}</>}</p>
    </header>
    <div className="ws-road-sign" data-diversion={matchedPrice || undefined}>
      {matchedPrice ? <>
        <div><strong>Diversion</strong><small>Stay at {pub.name}</small></div>
        <svg viewBox="246 32 72 79" aria-hidden="true">
          <path d="M310 109V62a22 22 0 0 0-44 0v28" fill="none" stroke="currentColor" strokeWidth="12"/>
          <path d="m248 73 18 17 18-17v14l-18 18-18-18z" fill="currentColor"/>
        </svg>
      </> : <>
        <svg viewBox="0 0 48 48" aria-hidden="true">{trip.alreadyThere
          ? <circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" strokeWidth="4"/>
          : <path transform={`rotate(${bearing} 24 24)`} d="M24 2 38 21 28 18V46H20V18L10 21Z" fill="currentColor"/>}</svg>
        <div><strong>{trip.dest.town}</strong><small>{trip.dest.name}</small></div>
        <aside>{trip.alreadyThere ? <><b>#1 UK</b>0 miles</>
        : <>{trip.primaryRoad && <b>{trip.primaryRoad}</b>}{trip.roadMiles} miles<small>{trip.driveLabel}</small></>}</aside>
      </>}
    </div>
    <AtlasPlate trip={trip} matchedPrice={matchedPrice}
      origin={matchedPrice && pub.lat !== null && pub.lng !== null ? {lat: pub.lat, lng: pub.lng} : origin}
      dest={dest} from={fromGps && !matchedPrice ? 'Your location' : pub.town}/>
    <div className="ws-petrol-stamp">{trip.alreadyThere
      ? <><strong>#1 in the UK</strong><b>Save the petrol and stay put.</b></>
      : matchedPrice
        ? <><strong>{myPrice === undefined ? 'Matched #1' : `£${myPrice.toFixed(2)} ${drinkName}`}</strong><b>Matched with the UK's cheapest Spoons. Keep the car keys in your pocket.</b></>
        : <><strong><CountUp value={trip.breakEvenPints!} delay={450}/> pints</strong><b>just to pay back £{trip.roundTripFuelGBP} in petrol there and back.</b></>}
    </div>
    {!trip.alreadyThere && !matchedPrice && myPrice !== undefined && destPrice !== undefined && <>
      <button className="ws-maths-trigger" aria-haspopup="dialog" aria-expanded={mathsOpen}
        {...isolatedGestures} onClick={event => { event.stopPropagation(); onMathsOpen(); setMathsOpen(true); }}>
        Show me the maths
      </button>
      {mathsOpen && <BeerMat trip={trip} drinkName={drinkName} myPrice={myPrice} destPrice={destPrice}
        onClose={() => setMathsOpen(false)}/>}
    </>}
  </section>;
}
