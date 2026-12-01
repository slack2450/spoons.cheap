import { useLayoutEffect, useRef } from 'react';
import { TIER_INFO } from '../../helpers';
import type { WrappedPub } from '../../types';
import { CountUp } from '../CountUp';
import { PumpHandleCanvas } from '../PumpHandleCanvas';

function ShieldLine({ children, y, size, limit }: {
  children: string; y: number; size: number; limit: number;
}) {
  const ref = useRef<SVGTextElement>(null);
  useLayoutEffect(() => {
    const line = ref.current!;
    let active = true;
    function fit() {
      if (!active) return;
      line.setAttribute('font-size', String(size));
      line.setAttribute('x', '150');
      const width = line.getComputedTextLength();
      if (width > limit) line.setAttribute('font-size', String(size * limit / width));
      const bounds = line.getBBox();
      line.setAttribute('x', String(300 - bounds.x - bounds.width / 2));
    }
    fit();
    void document.fonts.ready.then(fit);
    return () => { active = false; };
  }, [children, size, limit]);
  return <text ref={ref} x="150" y={y} fontSize={size}>{children}</text>;
}

function PumpShield({ pub, label }: { pub: WrappedPub; label: string }) {
  const [first, second] = label.split(' ');
  const name = pub.name.toUpperCase();
  // Balance longer pub names across two lines before fitting either line to the bevel.
  const breaks = Array.from(name.matchAll(/ /g), match => match.index!);
  const middle = breaks.reduce((best, pos) =>
    Math.abs(pos - name.length / 2) < Math.abs(best - name.length / 2) ? pos : best, breaks[0]);
  const lines = name.length > 21 && middle ? [name.slice(0, middle), name.slice(middle + 1)] : [name];
  return (
    <svg className="ws-shield" role="img" aria-label={pub.name + ' · ' + pub.town + ', ' + label}
      preserveAspectRatio="none" viewBox="14 4 272 256" textAnchor="middle">
      <defs>
        <path id="ws-ceramic" d="M150 9 C108 9 110 36 76 36 Q20 31 20 67 L22 143 C24 189 57 211 103 227 Q133 238 150 251 Q167 238 197 227 C243 211 276 189 278 143 L280 67 Q280 31 224 36 C190 36 192 9 150 9 Z" />
        <linearGradient id="ws-shield-brass" x2=".75" y2="1">
          <stop stopColor="#805931"/><stop offset=".13" stopColor="#fff1bb"/>
          <stop offset=".31" stopColor="#c9a568"/><stop offset=".48" stopColor="#82603d"/>
          <stop offset=".68" stopColor="#edcf8e"/><stop offset=".85" stopColor="#ad834a"/>
          <stop offset="1" stopColor="#67492f"/>
        </linearGradient>
        <radialGradient id="ws-shield-face" cx=".32" cy=".18" r=".9">
          <stop stopColor="#fffff2"/><stop offset=".42" stopColor="#fbefd3"/>
          <stop offset=".78" stopColor="#f4e2b9"/><stop offset="1" stopColor="#d7ba89"/>
        </radialGradient>
      </defs>
      <use href="#ws-ceramic" transform="translate(0 3)" fill="#44301d"/>
      <use href="#ws-ceramic" fill="url(#ws-shield-brass)"/>
      <use href="#ws-ceramic" transform="translate(150 130) scale(.974) translate(-150 -130)" fill="#611f25"/>
      <use href="#ws-ceramic" transform="translate(150 130) scale(.94) translate(-150 -130)" fill="url(#ws-shield-brass)"/>
      <use href="#ws-ceramic" transform="translate(150 130) scale(.922) translate(-150 -130)" fill="url(#ws-shield-face)"/>
      <use href="#ws-ceramic" transform="translate(150 130) scale(.877) translate(-150 -130)" fill="none" stroke="#a47e44" strokeWidth="1.1"/>
      <path d="M76 45 Q98 43 111 32 Q127 19 147 19" fill="none" stroke="#fff9dd" opacity=".55" strokeLinecap="round" strokeWidth="2.2"/>
      <g fontFamily="var(--font-mono)" fontWeight="600" letterSpacing=".8" fill="#673632">
        {lines.map((line, i) => <ShieldLine key={i} y={lines.length === 1 ? 76 : 71 + 15 * i} size={lines.length === 1 ? 15 : 14} limit={177}>{line}</ShieldLine>)}
        <ShieldLine y={lines.length === 1 ? 93 : 101} size={12} limit={177}>{'· ' + pub.town.toUpperCase() + ' ·'}</ShieldLine>
      </g>
      <g fill="#542525" fontFamily="var(--font-display)" fontWeight="800" letterSpacing="-2">
        <ShieldLine y={143} size={53} limit={155}>{first}</ShieldLine>
        <ShieldLine y={175} size={43} limit={124}>{second}</ShieldLine>
      </g>
      <g transform="translate(150 197)" fill="url(#ws-shield-brass)">
        <path d="M-33 0l20 -1v2z M33 0L13 -1v2z"/><path d="M0 -7L9 0 0 7 -9 0Z"/>
        <path d="M0 -4L5 0 0 4 -5 0Z" fill="#f4e2b9"/>
      </g>
    </svg>
  );
}

export function VibeSlide({ pub, started }: { pub: WrappedPub; started: number | null }) {
  const tier = TIER_INFO[pub.tier];
  const difference = Math.round((pub.index - 1) * 100);
  const hero = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const stage = hero.current!;
    // The handle's projected foot is at y=432 and its badge extends 344 units above it.
    function resize() {
      stage.style.setProperty('--pump-scale', String(Math.min(stage.clientWidth / 275, (stage.clientHeight - 5) / 344)));
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="ws-pump-room">
      <p className="ws-pump-kicker">YOUR LOCAL'S 2026 VIBE</p>
      <div className="ws-pump-hero" ref={hero}>
        <PumpHandleCanvas started={started}><PumpShield pub={pub} label={tier.label}/></PumpHandleCanvas>
      </div>
      <div className="ws-pump-shelf" aria-hidden="true"/>
      <div className="ws-pump-front">
        <div className="ws-pump-plate">
          <p>{pub.tier === 'national' ? 'Exactly what a Wetherspoons is meant to cost.' : tier.tagline}</p>
          <div className="ws-pump-stats">
            <div><b>{difference === 0 ? 'Spot on' : <CountUp value={Math.abs(difference)} suffix="%"/>}</b>
              <small>{difference === 0 ? 'the UK average' : difference < 0 ? 'cheaper than normal' : 'pricier than normal'}</small></div>
            <div><b><CountUp value={pub.menuSize}/></b><small>drinks on the menu</small></div>
          </div>
        </div>
      </div>
    </section>
  );
}
