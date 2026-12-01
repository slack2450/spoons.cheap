import type { PointerEvent } from 'react';

export function tilt(event: PointerEvent<HTMLDivElement>) {
  const stage = event.currentTarget;
  const rect = stage.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  stage.dataset.tracking = 'true';
  stage.style.setProperty('--rx', `${12 - y * 24}deg`);
  stage.style.setProperty('--ry', `${x * 24 - 12}deg`);
  stage.style.setProperty('--x', `${100 * x}%`);
  stage.style.setProperty('--y', `${100 * y}%`);
}
