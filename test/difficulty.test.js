import { describe, it, expect } from 'vitest';
import { MAX_LEVEL, difficultyAt, levelAt } from '../src/game/difficulty.js';

const END = {
  fallSpeed: 500,
  spawnInterval: 0.4,
  badShare: 0.5,
  yarnWeight: 0.4,
  spinChance: 0.6,
  accelChance: 0.5,
};

describe('difficultyAt', () => {
  it('starts at 180 px/s, a 1.1 s spawn interval and a 30% bad share, with no twists', () => {
    expect(difficultyAt(0)).toEqual({
      fallSpeed: 180,
      spawnInterval: 1.1,
      badShare: 0.3,
      yarnWeight: 1,
      spinChance: 0,
      accelChance: 0,
    });
  });

  it('reaches the cap exactly at 240 s and stays there', () => {
    expect(difficultyAt(240)).toEqual(END);
    expect(difficultyAt(10000)).toEqual(END);
  });

  it('is halfway at 120 s', () => {
    const d = difficultyAt(120);
    expect(d.fallSpeed).toBeCloseTo(340);
    expect(d.spawnInterval).toBeCloseTo(0.75);
    expect(d.badShare).toBeCloseTo(0.4);
  });

  it('keeps rising until 240 s and does not reach the cap earlier', () => {
    let previous = difficultyAt(0);
    for (let t = 1; t < 240; t++) {
      const d = difficultyAt(t);
      expect(d.fallSpeed).toBeGreaterThan(previous.fallSpeed);
      expect(d.spawnInterval).toBeLessThan(previous.spawnInterval);
      expect(d.badShare).toBeGreaterThan(previous.badShare);
      expect(d.yarnWeight).toBeLessThan(previous.yarnWeight);
      expect(d.spinChance).toBeGreaterThan(previous.spinChance);
      expect(d.accelChance).toBeGreaterThan(previous.accelChance);
      previous = d;
    }
    expect(previous.fallSpeed).toBeLessThan(END.fallSpeed);
    expect(previous.spawnInterval).toBeGreaterThan(END.spawnInterval);
    expect(previous.badShare).toBeLessThan(END.badShare);
  });
});

describe('levelAt', () => {
  it('goes up every 30 s and stops at the last level when the ramp ends', () => {
    expect([0, 29.9, 30, 90, 210, 239.9, 240, 1000].map(levelAt)).toEqual([1, 1, 2, 4, 8, 8, 9, 9]);
    expect(MAX_LEVEL).toBe(9);
  });
});
