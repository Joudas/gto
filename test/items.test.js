import { describe, it, expect } from 'vitest';
import { ITEM_TYPES, pickBadType, pickItemType, itemWeights } from '../src/game/items.js';

describe('item types', () => {
  it('defines the 7 item types from the design doc', () => {
    expect(Object.keys(ITEM_TYPES)).toEqual([
      'smallFish',
      'bigFish',
      'goldenFish',
      'cucumber',
      'waterDrop',
      'yarnBall',
      'milkBowl',
    ]);
    expect(ITEM_TYPES.smallFish).toMatchObject({ kind: 'fish', points: 10 });
    expect(ITEM_TYPES.bigFish).toMatchObject({ kind: 'fish', points: 25 });
    expect(ITEM_TYPES.bigFish.speedMultiplier).toBeGreaterThan(1);
    expect(ITEM_TYPES.goldenFish).toMatchObject({ kind: 'fish', points: 100 });
    expect(ITEM_TYPES.cucumber.kind).toBe('bad');
    expect(ITEM_TYPES.waterDrop.kind).toBe('bad');
    expect(ITEM_TYPES.yarnBall.kind).toBe('power');
    expect(ITEM_TYPES.milkBowl.kind).toBe('power');
  });
});

describe('itemWeights', () => {
  it('matches the start spawn weights at a 30% bad share', () => {
    const w = itemWeights(0.3);
    expect(w.smallFish).toBeCloseTo(0.5);
    expect(w.bigFish).toBeCloseTo(0.15);
    expect(w.goldenFish).toBeCloseTo(0.03);
    expect(w.cucumber).toBeCloseTo(0.2);
    expect(w.waterDrop).toBeCloseTo(0.1);
    expect(w.yarnBall).toBeCloseTo(0.01);
    expect(w.milkBowl).toBeCloseTo(0.01);
  });

  it('always sums to 1 and gives bad items the requested share', () => {
    const w = itemWeights(0.45);
    const total = Object.values(w).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1);
    expect(w.cucumber + w.waterDrop).toBeCloseTo(0.45);
    expect(w.yarnBall + w.milkBowl).toBeCloseTo(0.02);
  });
});

describe('yarn ball scarcity', () => {
  it('scales only the yarn ball weight and keeps the total at 1', () => {
    const w = itemWeights(0.5, 0.4);
    expect(w.yarnBall).toBeCloseTo(0.004);
    expect(w.milkBowl).toBeCloseTo(0.01);
    expect(Object.values(w).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(w.cucumber + w.waterDrop).toBeCloseTo(0.5);
  });

  it('defaults to full weight', () => {
    expect(itemWeights(0.3, 1).yarnBall).toBeCloseTo(itemWeights(0.3).yarnBall);
  });
});

describe('pickItemType', () => {
  it('maps a random number to a type through the cumulative weights', () => {
    expect(pickItemType(() => 0, 0.3)).toBe('smallFish');
    expect(pickItemType(() => 0.6, 0.3)).toBe('bigFish');
    expect(pickItemType(() => 0.66, 0.3)).toBe('goldenFish');
    expect(pickItemType(() => 0.7, 0.3)).toBe('cucumber');
    expect(pickItemType(() => 0.9, 0.3)).toBe('waterDrop');
    expect(pickItemType(() => 0.985, 0.3)).toBe('yarnBall');
    expect(pickItemType(() => 0.995, 0.3)).toBe('milkBowl');
  });
});

describe('milk bowl removal', () => {
  it('gives the milk bowl weight 0 and keeps the total at 1', () => {
    const w = itemWeights(0.5, 1, 0);
    expect(w.milkBowl).toBe(0);
    expect(Object.values(w).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
});

describe('pickBadType', () => {
  it('picks cucumbers twice as often as water drops, using one rng call', () => {
    expect(pickBadType(() => 0)).toBe('cucumber');
    expect(pickBadType(() => 0.6)).toBe('cucumber');
    expect(pickBadType(() => 0.7)).toBe('waterDrop');
    expect(pickBadType(() => 0.999)).toBe('waterDrop');
  });
});
