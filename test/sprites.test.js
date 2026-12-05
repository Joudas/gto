import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CAT_SHEET, ITEM_SHEET, catAnimation, frameIndex, itemFrame } from '../src/render/sprites.js';
import { ITEM_TYPES } from '../src/game/items.js';

function pngSize(path) {
  const data = readFileSync(new URL(path, import.meta.url));
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

describe('sprite sheets on disk', () => {
  it('cat sheet is 8 x 6 frames of 16 px', () => {
    expect(pngSize('../public/assets/sprites/cat.png')).toEqual({ width: 128, height: 96 });
    expect(CAT_SHEET.frameSize).toBe(16);
  });

  it('item sheet holds one 16 px frame per item type', () => {
    const count = Object.keys(ITEM_TYPES).length;
    expect(pngSize('../public/assets/sprites/items.png')).toEqual({ width: 16 * count, height: 16 });
    expect(ITEM_SHEET.frameSize).toBe(16);
  });
});

describe('cat animations', () => {
  it('maps each animation to its row and frame count in the sheet', () => {
    const { animations } = CAT_SHEET;
    expect(animations.sit).toMatchObject({ row: 0, frames: 4 });
    expect(animations.stand).toMatchObject({ row: 1, frames: 8 });
    expect(animations.sleep).toMatchObject({ row: 2, frames: 8 });
    expect(animations.walk).toMatchObject({ row: 3, frames: 5 });
    expect(animations.scared).toMatchObject({ row: 4, frames: 3 });
    expect(animations.frighten).toMatchObject({ row: 5, frames: 4 });
  });

  it('advances frames at the animation fps and loops', () => {
    const anim = { row: 0, frames: 4, fps: 8 };
    expect(frameIndex(anim, 0)).toBe(0);
    expect(frameIndex(anim, 0.124)).toBe(0);
    expect(frameIndex(anim, 0.125)).toBe(1);
    expect(frameIndex(anim, 0.5)).toBe(0); // 4 frames at 8 fps loop every 0.5 s
  });

  it('picks scared while invulnerable, walk while moving, stand otherwise', () => {
    const cat = { moving: false };
    expect(catAnimation(cat, { invulnerable: 0 })).toBe('stand');
    expect(catAnimation({ moving: true }, { invulnerable: 0 })).toBe('walk');
    expect(catAnimation({ moving: true }, { invulnerable: 0.5 })).toBe('scared');
  });
});

describe('item frames', () => {
  it('gives every item type its own frame in sheet order', () => {
    const frames = Object.keys(ITEM_TYPES).map(itemFrame);
    expect(frames).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});
