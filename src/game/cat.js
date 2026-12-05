import { CAT } from '../config.js';
import { WORLD } from '../core/viewport.js';

export function createCat() {
  return {
    x: (WORLD.width - CAT.width) / 2,
    y: WORLD.height - CAT.height - CAT.bottomMargin,
    width: CAT.width,
    height: CAT.height,
    /** True when the cat actually moved this frame (drives the walk animation). */
    moving: false,
    /** -1 left, 1 right. Starts left, matching the sprite sheet. */
    facing: -1,
  };
}

/**
 * Keyboard moves at constant speed; a pointer target is approached at up to
 * maxSpeed without overshooting. The cat is always kept inside the world.
 */
export function updateCat(cat, dt, { targetX, keyDir }) {
  const before = cat.x;
  if (keyDir !== 0) {
    cat.x += keyDir * CAT.keySpeed * dt;
  } else if (targetX !== null) {
    const distance = targetX - (cat.x + cat.width / 2);
    const step = CAT.maxSpeed * dt;
    cat.x += Math.abs(distance) <= step ? distance : Math.sign(distance) * step;
  }
  cat.x = Math.min(Math.max(cat.x, 0), WORLD.width - cat.width);

  const moved = cat.x - before;
  cat.moving = Math.abs(moved) > 1e-6;
  if (cat.moving) cat.facing = Math.sign(moved);
}
