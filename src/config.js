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

/** Difficulty rises in steps with elapsed run time, each value capped. */
export const DIFFICULTY = Object.freeze({
  fallSpeed: { start: 180, step: 6, everySeconds: 5, max: 480 },
  spawnInterval: { start: 1.1, step: -0.03, everySeconds: 5, min: 0.45 },
  badShare: { start: 0.3, step: 0.01, everySeconds: 10, max: 0.45 },
});
