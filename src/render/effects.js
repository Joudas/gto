// Visual feedback helpers: screen shake and floating score text.
import { POPUP, SHAKE } from '../config.js';

/**
 * Camera offset for a shake with `remaining` seconds left, at time `seconds`.
 * Smooth sine wobble (no randomness, so frames are reproducible) that fades out.
 */
export function shakeOffset(remaining, seconds) {
  if (remaining <= 0) return { x: 0, y: 0 };
  const strength = SHAKE.magnitude * Math.min(remaining / SHAKE.duration, 1);
  return {
    x: Math.sin(seconds * 90) * strength,
    y: Math.cos(seconds * 70) * strength * 0.6,
  };
}

/** Opacity of a popup: fully visible for its first half, then fades out. */
export function popupAlpha({ age }) {
  const t = age / POPUP.duration;
  if (t >= 1) return 0;
  return t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
}
