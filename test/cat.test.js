import { describe, it, expect } from 'vitest';
import { createCat, updateCat } from '../src/game/cat.js';
import { CAT } from '../src/config.js';
import { WORLD } from '../src/core/viewport.js';

const centre = (cat) => cat.x + cat.width / 2;
const idle = { targetX: null, keyDir: 0 };

describe('cat movement', () => {
  it('starts centred at the bottom of the world', () => {
    const cat = createCat();
    expect(centre(cat)).toBe(WORLD.width / 2);
    expect(cat.y + cat.height).toBeLessThanOrEqual(WORLD.height);
  });

  it('stays still without input', () => {
    const cat = createCat();
    const x = cat.x;
    updateCat(cat, 0.1, idle);
    expect(cat.x).toBe(x);
  });

  it('moves toward the pointer target at most maxSpeed per second (no teleport)', () => {
    const cat = createCat();
    const start = centre(cat);
    updateCat(cat, 0.1, { targetX: 0, keyDir: 0 });
    expect(start - centre(cat)).toBeCloseTo(CAT.maxSpeed * 0.1);
  });

  it('stops exactly on the target instead of overshooting', () => {
    const cat = createCat();
    const target = centre(cat) + 5;
    updateCat(cat, 0.1, { targetX: target, keyDir: 0 });
    expect(centre(cat)).toBe(target);
  });

  it('moves at constant key speed with the keyboard', () => {
    const cat = createCat();
    const start = cat.x;
    updateCat(cat, 0.1, { targetX: null, keyDir: 1 });
    expect(cat.x - start).toBeCloseTo(CAT.keySpeed * 0.1);
  });

  it('starts still and facing left, like the sprite sheet', () => {
    const cat = createCat();
    expect(cat.moving).toBe(false);
    expect(cat.facing).toBe(-1);
  });

  it('records movement and facing direction for the animation', () => {
    const cat = createCat();
    updateCat(cat, 0.1, { targetX: null, keyDir: 1 });
    expect(cat.moving).toBe(true);
    expect(cat.facing).toBe(1);
    updateCat(cat, 0.1, { targetX: 0, keyDir: 0 });
    expect(cat.facing).toBe(-1);
    updateCat(cat, 0.1, idle);
    expect(cat.moving).toBe(false);
    expect(cat.facing).toBe(-1); // keeps the last direction when still
  });

  it('is not moving while pushed against a wall', () => {
    const cat = createCat();
    for (let i = 0; i < 100; i++) updateCat(cat, 0.05, { targetX: null, keyDir: -1 });
    expect(cat.moving).toBe(false);
  });

  it('never leaves the world', () => {
    const cat = createCat();
    for (let i = 0; i < 100; i++) updateCat(cat, 0.05, { targetX: null, keyDir: -1 });
    expect(cat.x).toBe(0);
    for (let i = 0; i < 100; i++) updateCat(cat, 0.05, { targetX: 9999, keyDir: 0 });
    expect(cat.x + cat.width).toBe(WORLD.width);
  });
});
