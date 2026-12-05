import { CAT } from '../config.js';
import { WORLD } from '../core/viewport.js';

export function createCat() {
  return {
    x: (WORLD.width - CAT.width) / 2,
    y: WORLD.height - CAT.height - CAT.bottomMargin,
    width: CAT.width,
    height: CAT.height,
  };
}

/**
 * Keyboard moves at constant speed; a pointer target is approached at up to
 * maxSpeed without overshooting. The cat is always kept inside the world.
 */
export function updateCat(cat, dt, { targetX, keyDir }) {
  if (keyDir !== 0) {
    cat.x += keyDir * CAT.keySpeed * dt;
  } else if (targetX !== null) {
    const distance = targetX - (cat.x + cat.width / 2);
    const step = CAT.maxSpeed * dt;
    cat.x += Math.abs(distance) <= step ? distance : Math.sign(distance) * step;
  }
  cat.x = Math.min(Math.max(cat.x, 0), WORLD.width - cat.width);
}
