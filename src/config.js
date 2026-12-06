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
  /** 16 px pixel art drawn at 3x, so every source pixel stays square. */
  size: 48,
});

/** Pixel art scale for the 16 px cat sprite (64 x 64 on screen). */
export const CAT_SPRITE_SCALE = 4;

/** Hitboxes are this fraction of the sprite size, so near misses feel fair. */
export const HITBOX_SCALE = 0.7;

export const LIVES = Object.freeze({ start: 3, max: 5 });

/** Seconds of blinking after losing a life, during which bad items are ignored. */
export const INVULNERABLE_TIME = 1;

/** Yarn ball power-up: fish are pulled toward the cat. */
export const MAGNET = Object.freeze({ duration: 5, pullSpeed: 360 });

/** Catches in a row needed for each multiplier, highest first. */
export const COMBO_STEPS = Object.freeze([
  { streak: 30, multiplier: 4 },
  { streak: 15, multiplier: 3 },
  { streak: 5, multiplier: 2 },
]);

/** Floating score text: lifetime in seconds and how far it rises, px. */
export const POPUP = Object.freeze({ duration: 0.8, rise: 40 });

/** Screen shake on hurt: duration in seconds and max offset, px. */
export const SHAKE = Object.freeze({ duration: 0.3, magnitude: 6 });

/** First-run hint overlay duration, seconds. */
export const HINT_TIME = 3;

/** Game over ignores taps this long (seconds) so a drag in progress does not restart instantly. */
export const GAME_OVER_INPUT_DELAY = 0.6;

/** Reset high score needs a second tap within this many seconds. */
export const RESET_CONFIRM_TIME = 3;

/**
 * Difficulty rises smoothly from `start` to `end` over `rampSeconds`, then stays at `end`.
 * yarnWeight scales the yarn ball spawn weight; the two chances are per spawned item.
 */
export const DIFFICULTY = Object.freeze({
  rampSeconds: 240,
  fallSpeed: { start: 180, end: 500 },
  spawnInterval: { start: 1.1, end: 0.4 },
  badShare: { start: 0.3, end: 0.5 },
  yarnWeight: { start: 1, end: 0.4 },
  spinChance: { start: 0, end: 0.6 },
  accelChance: { start: 0, end: 0.5 },
});

/** Spinning items: rotation speed range, rad/s (direction is random). Visual only. */
export const SPIN = Object.freeze({ minSpeed: 2, maxSpeed: 6 });

/** Bad items that speed up once mid-fall: trigger height as a fraction of the world, and speed factor. */
export const ACCEL = Object.freeze({
  atY: { min: 0.25, max: 0.55 },
  factor: { min: 1.4, max: 1.8 },
});

/** A new level every `everySeconds`; the banner shows for `bannerSeconds`. */
export const LEVEL = Object.freeze({ everySeconds: 30, bannerSeconds: 1.5 });

/** Bad items can fall side by side: pairs from this level on, triples at the last level. */
export const BAD_CLUSTER = Object.freeze({ pairFromLevel: 5, minGap: 60 });
