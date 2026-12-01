const tau = Math.PI * 2;
function noise(i: number) {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function foamLine(x: number, height: number) {
  return height * .132 + 3 * Math.sin(x / 35) + 2 * Math.sin(x / 13) + 1.5 * Math.cos(x / 7);
}

function paintGlass(ctx: CanvasRenderingContext2D, w: number, h: number, empty: boolean) {
  if (empty) {
    ctx.fillStyle = '#070808';
    ctx.fillRect(0, 0, w, h);
  } else {
    const glow = ctx.createRadialGradient(w * .47, h * .42, 0, w * .47, h * .42, h * .74);
    glow.addColorStop(0, '#ffde74');
    glow.addColorStop(.36, '#ffbd41');
    glow.addColorStop(.75, '#df8b2a');
    glow.addColorStop(1, '#c47832');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }
  const glass = ctx.createLinearGradient(0, 0, w, 0);
  for (const [stop, color] of [[0,'#762c1155'],[.021,'#ffe3a546'],[.035,'#fff3bf64'],
    [.05,'#9c460c25'],[.11,'#fff8d128'],[.2,'#fff8d100'],[.8,'#fff8d100'],
    [.89,'#fff8d124'],[.94,'#973b0b28'],[.968,'#fff1bc70'],[1,'#81391055']] as const)
    glass.addColorStop(stop, color);
  if (empty) ctx.globalAlpha = .12;
  ctx.fillStyle = glass;
  ctx.fillRect(0, 0, w, h);

  // Bow the reflections toward the centre as the glass narrows at the foot.
  for (const side of [0, 1]) {
    ctx.save();
    ctx.translate(side * w, 0);
    ctx.scale(side ? -1 : 1, 1);
    ctx.beginPath();
    ctx.moveTo(w * .026, 0);
    ctx.quadraticCurveTo(w * .018, h * .5, w * .08, h);
    ctx.quadraticCurveTo(w * .04, h * .5, w * .045, 0);
    ctx.fillStyle = '#fffce838';
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function paintFoam(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const foam = ctx.createLinearGradient(0, 0, 0, h * .14);
  foam.addColorStop(0, '#fff9e9');
  foam.addColorStop(.59, '#fff2d6');
  foam.addColorStop(.85, '#f7e4b9');
  foam.addColorStop(1, '#ebcc91');
  ctx.fillStyle = foam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  for (let x = w; x >= 0; x--) ctx.lineTo(x, foamLine(x, h));
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < Math.ceil(w * h / 165); i++) {
    const x = noise(i) * w;
    const depth = noise(i + 3001);
    const y = foamLine(x, h) * depth;
    const r = .45 + noise(i + 6001) ** 3 * (1.2 + depth * 2.3);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = '#caa67426';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y + .25, r * .85, .15, Math.PI * .9);
    ctx.strokeStyle = '#fffdf486';
    ctx.lineWidth = .7;
    ctx.stroke();
  }
  for (let i = 0; i < 140; i++) {
    const centre = noise(Math.floor(i / 10) + 312) * w;
    const x = centre + (noise(i + 250) - .5) * 20;
    const y = foamLine(x, h) + noise(i + 125) * 5;
    ctx.beginPath();
    ctx.arc(x, y, .6 + noise(i + 80) * 1.7, 0, tau);
    ctx.fillStyle = '#fbeac78c';
    ctx.fill();
  }
}

const bubbles = Array.from({ length: 56 }, (_, i) => ({
  x: i < 32 ? [.09, .32, .68, .91][i % 4] + (noise(i) - .5) * .022 : noise(i),
  phase: noise(i + 100), speed: 14 + noise(i + 160) * 26,
  radius: .9 + noise(i + 220) ** 2 * 3.3,
}));

export function createBeerPainter(canvas: HTMLCanvasElement, width: number, height: number, darkGlass: boolean) {
  const headHeight = darkGlass ? height : Math.min(height, 330);
  const foamHeight = Math.ceil(headHeight * .132 + 16);
  function cache(layerHeight: number, paint: (ctx: CanvasRenderingContext2D) => void) {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = Math.ceil(layerHeight * canvas.height / height);
    const ctx = layer.getContext('2d')!;
    ctx.scale(layer.width / width, layer.height / layerHeight);
    paint(ctx);
    return layer;
  }
  const empty = darkGlass ? cache(height, ctx => paintGlass(ctx, width, height, true)) : null;
  const liquid = cache(height, ctx => paintGlass(ctx, width, height, false));
  const foam = cache(foamHeight, ctx => paintFoam(ctx, width, headHeight));
  return function paint(g: CanvasRenderingContext2D, top: number, headScale: number, ripple: number, phase: number, time: number) {
    const headOrigin = top - ripple;
    if (empty && top > 0) g.drawImage(empty, 0, 0, width, height);
    g.save();
    if (top + ripple > 0) {
      g.beginPath();
      for (let x = 0; x < width + 8; x += 8) {
        g.lineTo(x, top + ripple * Math.sin(x / 30 + phase));
      }
      g.lineTo(width, height);
      g.lineTo(0, height);
      g.closePath();
      g.clip();
    }
    g.drawImage(liquid, 0, 0, width, height);
    for (const b of bubbles) {
      const x = b.x * width + 2.7 * Math.sin(time * .0014 + b.phase * tau);
      const distance = darkGlass ? height - foamLine(x, height) : height;
      const rise = (b.phase * distance + time * .001 * b.speed) % distance;
      const y = height - rise;
      const depth = y - (headOrigin + headScale * foamLine(x, headHeight));
      if (depth <= b.radius + 2) continue;
      g.globalAlpha = Math.min(1, rise / 14, (depth - b.radius - 2) / 16);
      g.beginPath();
      g.arc(x, y, b.radius, 0, tau);
      g.fillStyle = '#fbe9b325';
      g.fill();
      g.strokeStyle = '#fff2c998';
      g.lineWidth = .7;
      g.stroke();
      g.beginPath();
      g.arc(x - b.radius * .32, y - b.radius * .44, b.radius * .24, 0, tau);
      g.fillStyle = '#fff8dbcd';
      g.fill();
    }
    g.globalAlpha = 1;
    if (headScale > 0) g.drawImage(foam, 0, headOrigin, width, foamHeight * headScale);
    g.restore();
  };
}
