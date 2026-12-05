import { describe, it, expect } from 'vitest';
import { difficultyAt } from '../src/game/difficulty.js';

describe('difficultyAt', () => {
  it('starts at 180 px/s, a 1.1 s spawn interval and a 30% bad share', () => {
    expect(difficultyAt(0)).toEqual({ fallSpeed: 180, spawnInterval: 1.1, badShare: 0.3 });
  });

  it('adds 6 px/s and removes 0.03 s every 5 s', () => {
    const d = difficultyAt(5);
    expect(d.fallSpeed).toBe(186);
    expect(d.spawnInterval).toBeCloseTo(1.07);
    expect(difficultyAt(9.9).fallSpeed).toBe(186);
    expect(difficultyAt(10).fallSpeed).toBe(192);
  });

  it('adds 1% bad share every 10 s', () => {
    expect(difficultyAt(9.9).badShare).toBeCloseTo(0.3);
    expect(difficultyAt(10).badShare).toBeCloseTo(0.31);
  });

  it('caps at 480 px/s, 0.45 s and 45%', () => {
    expect(difficultyAt(10000)).toEqual({ fallSpeed: 480, spawnInterval: 0.45, badShare: 0.45 });
  });
});
