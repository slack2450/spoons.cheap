const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function snapshotReceipt(paper: HTMLElement) {
  const bounds = paper.getBoundingClientRect();
  const w = bounds.width,
    h = bounds.height + 4,
    d = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * d);
  canvas.height = Math.ceil(h * d);
  const ctx = canvas.getContext('2d');
  if (!ctx || !w || !h) return null;
  ctx.scale(canvas.width / w, canvas.height / h);
  ctx.fillStyle = getComputedStyle(paper).backgroundColor;
  ctx.fillRect(0, 0, w, bounds.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, bounds.height);
  ctx.clip();
  for (const [x, y, sx, sy, color] of [
    [5, 2, 13, 7, '#79532b0a'],
    [2, 3, 9, 11, '#79532b12'],
  ] as const) {
    for (let cy = y; cy < bounds.height + 1; cy += sy)
      for (let cx = x; cx < w + 1; cx += sx) {
        const dot = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 1);
        dot.addColorStop(0, color);
        dot.addColorStop(1, '#79532b00');
        ctx.fillStyle = dot;
        ctx.fillRect(cx - 1, cy - 1, 2, 2);
      }
  }
  ctx.restore();
  // The CSS conic tiles meet at the bottom centre of each seven-pixel repeat.
  const tip = bounds.height + 3.7;
  ctx.beginPath();
  for (let x = 0; x < w; x += 7) {
    ctx.moveTo(x - 0.5, tip - 4);
    ctx.lineTo(x + 3.5, tip);
    ctx.lineTo(x + 7.5, tip - 4);
  }
  ctx.fill();
  const count = paper.querySelector('.ws-count'),
    foot = paper.querySelector('.ws-foot');
  for (const [el, top] of [
    [count, false],
    [foot, true],
  ] as const) {
    if (!el) continue;
    const box = el.getBoundingClientRect(),
      style = getComputedStyle(el);
    const y = (top ? box.top + 0.5 : box.bottom - 0.5) - bounds.top;
    ctx.strokeStyle = top ? style.borderTopColor : style.borderBottomColor;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(box.left - bounds.left, y);
    ctx.lineTo(box.right - bounds.left, y);
    ctx.stroke();
  }
  const drawText = (el: HTMLElement) => {
    const text = el.textContent ?? '';
    if (!text.length) return;
    const style = getComputedStyle(el),
      node = el.firstChild,
      range = document.createRange();
    ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
    ctx.fillStyle = style.color;
    const spacing = style.letterSpacing;
    const supportsSpacing = 'letterSpacing' in ctx;
    if (supportsSpacing) ctx.letterSpacing = spacing === 'normal' ? '0px' : spacing;
    // The inline marker reports the browser's actual alphabetic baseline.
    const marker = document.createElement('i');
    marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.prepend(marker);
    if (!node) {
      marker.remove();
      return;
    }
    range.setStart(node, 0);
    range.setEnd(node, 1);
    const ascent = marker.getBoundingClientRect().top - range.getBoundingClientRect().top;
    marker.remove();
    let line = '',
      left = 0,
      top = 0;
    const flush = () => {
      if (line) ctx.fillText(line.trimEnd(), left - bounds.left, top - bounds.top + ascent);
    };
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (!rect.width) continue;
      if (rect.top !== top || (!supportsSpacing && parseFloat(spacing))) {
        flush();
        line = '';
      }
      if (!line) {
        left = rect.left;
        top = rect.top;
      }
      line += text[i];
    }
    flush();
  };
  paper.querySelectorAll<HTMLElement>('.ws-count > *, .ws-line > *, p').forEach(drawText);
  return { canvas, w, h, d, bounds };
}

type Texture = NonNullable<ReturnType<typeof snapshotReceipt>>;
const catchEnd = 55,
  ripEnd = 290,
  end = 466;

function renderer(card: HTMLElement, texture: Texture) {
  const { canvas: source, w, h, d } = texture;
  const lit = document.createElement('canvas');
  lit.width = source.width;
  lit.height = source.height;
  const ink = lit.getContext('2d');
  const layer = document.createElement('canvas');

  const W = card.clientWidth,
    H = card.clientHeight;
  const bounds = texture.bounds,
    frame = card.getBoundingClientRect();
  const ox = bounds.left - frame.left - card.clientLeft,
    oy = bounds.top - frame.top - card.clientTop;
  layer.className = 'ws-tear-layer';
  layer.width = Math.ceil(W * d);
  layer.height = Math.ceil(H * d);
  layer.style.width = W + 'px';
  layer.style.height = H + 'px';
  layer.setAttribute('aria-hidden', 'true');

  const ctx = layer.getContext('2d');
  if (!ctx || !ink) return null;
  card.append(layer);
  const paint = (ms: number) => {
    const rip = clamp((ms - catchEnd) / (ripEnd - catchEnd));
    const front = rip;
    const release = clamp((ms - ripEnd) / (end - ripEnd));
    const travel = release * (0.22 + 0.78 * release);
    const driftX = -0.92 * W * travel;
    const driftY = (H - oy + h * 0.36 + 32) * travel;

    const F = 840,
      cx = w * 0.5,
      cy = h * 0.45;
    function project(x: number, y: number, z: number) {
      const scale = F / Math.max(120, F - z);
      return [ox + cx + (x - cx) * scale, oy + cy + (y - cy) * scale];
    }
    function vertex(u: number, v: number): [number, number, number] {
      const loose = Math.max(0, front - u);
      const bend = Math.sin(loose * Math.PI * 0.5);
      const grip = bend * (0.58 + 0.42 * v);
      const z0 = 175 * grip;
      const z = z0 + (245 + 20 * v - z0) * travel;
      const x = w * u - 14 * grip - 5 * travel;
      const y = h * v + bend * (79 * (1 - v) + 12 * v) - 5 * grip * v + travel * (48 + 12 * u);
      return [x + driftX, y + driftY, z];
    }
    function point(u: number, v: number) {
      return project(...vertex(u, v));
    }
    ink.setTransform(source.width / w, 0, 0, source.height / h, 0, 0);
    ink.clearRect(0, 0, w, h);
    ink.drawImage(source, 0, 0, w, h);
    // The diagonal ridge crosses the free corner and terminates at the tooth under load.
    const ridge = front * w;
    const shade = ink.createLinearGradient(ridge - 47, -18, ridge + 47, 18);
    (
      [
        [0, '#b89d7512'],
        [0.24, '#49351e16'],
        [0.41, '#60452648'],
        [0.49, '#c6b49440'],
        [0.56, '#fffdf4de'],
        [0.7, '#fffdf450'],
        [1, '#ffffff00'],
      ] as const
    ).forEach(([n, c]) => shade.addColorStop(n, c));
    ink.save();
    ink.globalCompositeOperation = 'source-atop';
    ink.fillStyle = shade;
    ink.fillRect(0, 0, Math.min(w, ridge + 40), h);
    ink.restore();
    // Remove triangular bites only behind the advancing tear front.
    ink.save();
    ink.beginPath();
    ink.rect(0, 0, ridge, 4);
    ink.clip();
    ink.globalCompositeOperation = 'destination-out';
    ink.fillStyle = '#000';
    ink.beginPath();
    for (let x = 0; x < ridge; x += 5) {
      ink.moveTo(x, -1);
      ink.lineTo(x + 2.5, 2.7);
      ink.lineTo(x + 5, -1);
    }
    ink.fill();
    ink.restore();
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Sample an area light below and left of the sheet. A raised edge casts
    // offset silhouettes that diverge with height, giving a soft penumbra.
    const outline = [];
    for (let c = 0; c <= 36; c++) outline.push(vertex(c / 36, 0));
    for (let r = 1; r <= 10; r++) outline.push(vertex(1, r / 10));
    for (let c = 35; c >= 0; c--) outline.push(vertex(c / 36, 1));
    for (let r = 9; r > 0; r--) outline.push(vertex(0, r / 10));
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(3,17,12,.067)';
    for (let n = 0; n < 18; n++) {
      const angle = n * 2.4,
        radius = 0.12 * Math.sqrt((n + 0.5) / 18);
      const sx = 0.21 + radius * Math.cos(angle),
        sy = -0.43 + radius * Math.sin(angle);
      ctx.beginPath();
      outline.forEach(([x, y, z], i) => {
        const px = ox + x + z * sx,
          py = oy + y + z * sy;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Subdivide each of 36 strips vertically too, so the grip can lift the foot
    // independently of the pinned top. Adjacent patches share their edge vertices.
    const cols = 36,
      rows = 10,
      dx = w / cols,
      dy = h / rows;
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        const a = point(c / cols, r / rows),
          b = point((c + 1) / cols, r / rows),
          e = point(c / cols, (r + 1) / rows);
        ctx.setTransform(
          (d * (b[0] - a[0])) / dx,
          (d * (b[1] - a[1])) / dx,
          (d * (e[0] - a[0])) / dy,
          (d * (e[1] - a[1])) / dy,
          d * a[0],
          d * a[1]
        );
        const pw = dx + (c < cols - 1 ? 0.65 : 0),
          ph = dy + (r < rows - 1 ? 0.65 : 0);
        ctx.drawImage(
          lit,
          (c * lit.width) / cols,
          (r * lit.height) / rows,
          (pw * lit.width) / w,
          (ph * lit.height) / h,
          0,
          0,
          pw,
          ph
        );
      }
    ctx.globalAlpha = 1;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  return { paint, layer };
}

export function animateReceipt(paper: HTMLElement, previous: Texture | null) {
  const stage = paper.parentElement!;
  const slot = stage.previousElementSibling as HTMLElement;
  const frame = stage.closest<HTMLElement>('.wrapped-frame')!;
  const tear = previous && renderer(frame, previous);
  const printStart = tear ? ripEnd + 42 : 0;
  const height = paper.offsetHeight;
  const printEnd = printStart + 480;
  const start = performance.now();
  let raf = 0;

  function stop() {
    cancelAnimationFrame(raf);
    tear?.layer.remove();
    stage.style.height = '';
    stage.style.removeProperty('--lip-depth');
    paper.style.transform = '';
    slot.style.transform = '';
  }
  function tick(now: number) {
    const ms = now - start;
    if (ms >= printEnd + 28) {
      stop();
      return;
    }
    const elapsed = Math.max(0, ms - printStart);
    const pulse = clamp((elapsed % 40) / 28);
    const advance = pulse * pulse * (3 - 2 * pulse);
    const feed = clamp((Math.floor(elapsed / 40) + advance) / 12);
    const curl = Math.sin(Math.PI * feed);
    const settle = clamp((ms - printEnd) / 28);
    const offset = -(height + 5) * (1 - feed) - feed * (1 - settle);
    if (previous) stage.style.height = (previous.h + 1) * (1 - feed) + (height + 5) * feed + 'px';
    stage.style.setProperty('--lip-depth', 6 + 4 * curl + 'px');
    paper.style.transform = `translateY(${offset}px) perspective(700px) rotateX(${4 * curl}deg)`;
    const buzz =
      tear && ms < catchEnd
        ? 0.8 * Math.sin(ms * 0.23) * Math.sin((Math.PI * ms) / catchEnd)
        : ms >= printStart && ms < printEnd
          ? 0.4 * Math.sin(2 * Math.PI * pulse)
          : 0;
    slot.style.transform = `translateY(${buzz}px)`;
    if (tear && tear.layer.isConnected) {
      if (ms >= end) tear.layer.remove();
      else tear.paint(ms);
    }
    raf = requestAnimationFrame(tick);
  }
  tick(start);
  return stop;
}
