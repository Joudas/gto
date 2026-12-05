// All tunable gameplay numbers live here. Units: world pixels and seconds.

export const CAT = Object.freeze({
  width: 64,
  height: 48,
  bottomMargin: 32,
  /** Max speed when following a pointer, px/s. */
  maxSpeed: 900,
  /** Constant speed with arrow keys or A / D, px/s. */
  keySpeed: 360,
});

export const ITEM = Object.freeze({
  size: 40,
  fallSpeed: 180,
  spawnInterval: 1.1,
  points: 10,
});

/** Hitboxes are this fraction of the sprite size, so near misses feel fair. */
export const HITBOX_SCALE = 0.7;
