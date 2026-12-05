import { HITBOX_SCALE } from '../config.js';

/** A box shrunk around the same centre, so grazing sprites do not collide. */
export function hitbox({ x, y, width, height }, scale = HITBOX_SCALE) {
  const w = width * scale;
  const h = height * scale;
  return { x: x + (width - w) / 2, y: y + (height - h) / 2, width: w, height: h };
}

/** Axis-aligned overlap test; boxes that only share an edge do not overlap. */
export function overlaps(a, b) {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
