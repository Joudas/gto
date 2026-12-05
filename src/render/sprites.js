// Sprite sheet layouts, animation timing and the loaded images.
import { ITEM_TYPES } from '../game/items.js';

/** Zeenaz CC0 cat sheet: 16 px frames, cat faces left, one animation per row. */
export const CAT_SHEET = Object.freeze({
  url: 'assets/sprites/cat.png',
  frameSize: 16,
  animations: Object.freeze({
    sit: { row: 0, frames: 4, fps: 4 },
    stand: { row: 1, frames: 8, fps: 8 },
    sleep: { row: 2, frames: 8, fps: 4 },
    walk: { row: 3, frames: 5, fps: 10 },
    scared: { row: 4, frames: 3, fps: 10 },
    frighten: { row: 5, frames: 4, fps: 6 },
  }),
});

/** Original item sheet drawn by tools/draw_items.py: one 16 px frame per item type. */
export const ITEM_SHEET = Object.freeze({
  url: 'assets/sprites/items.png',
  frameSize: 16,
});

const ITEM_IDS = Object.keys(ITEM_TYPES);

/** Frame of a looping animation after `seconds`. */
export function frameIndex(animation, seconds) {
  return Math.floor(seconds * animation.fps) % animation.frames;
}

/** Column of an item type in the item sheet (same order as ITEM_TYPES). */
export function itemFrame(type) {
  return ITEM_IDS.indexOf(type);
}

/** Which cat animation fits the current game state. */
export function catAnimation(cat, game) {
  if (game.invulnerable > 0) return 'scared';
  return cat.moving ? 'walk' : 'stand';
}

// Images are loaded once at startup; until then drawing falls back to placeholder shapes.
const images = { cat: null, items: null };

export function setSpriteImages(loaded) {
  Object.assign(images, loaded);
}

export function spriteImage(name) {
  return images[name];
}
