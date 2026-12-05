import { describe, it, expect } from 'vitest';
import { hitbox, overlaps } from '../src/game/collision.js';
import { HITBOX_SCALE } from '../src/config.js';

const rect = (x, y, width, height) => ({ x, y, width, height });

describe('hitbox', () => {
  it('uses about 70% of the sprite size, centred', () => {
    expect(HITBOX_SCALE).toBe(0.7);
    expect(hitbox(rect(0, 0, 100, 50))).toEqual({ x: 15, y: 7.5, width: 70, height: 35 });
  });
});

describe('overlaps', () => {
  it('detects overlapping boxes', () => {
    expect(overlaps(rect(0, 0, 10, 10), rect(5, 5, 10, 10))).toBe(true);
  });

  it('does not count boxes that only touch edges', () => {
    expect(overlaps(rect(0, 0, 10, 10), rect(10, 0, 10, 10))).toBe(false);
  });

  it('rejects separated boxes on either axis', () => {
    expect(overlaps(rect(0, 0, 10, 10), rect(20, 0, 10, 10))).toBe(false);
    expect(overlaps(rect(0, 0, 10, 10), rect(0, 20, 10, 10))).toBe(false);
  });

  it('treats a sprite-edge graze as a miss thanks to the smaller hitbox', () => {
    const a = rect(0, 0, 100, 100);
    const b = rect(95, 0, 100, 100); // sprites overlap by 5 px
    expect(overlaps(a, b)).toBe(true);
    expect(overlaps(hitbox(a), hitbox(b))).toBe(false);
  });
});
