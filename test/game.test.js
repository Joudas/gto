import { describe, it, expect } from 'vitest';
import { createGame, updateGame } from '../src/game/game.js';
import { ITEM } from '../src/config.js';
import { WORLD } from '../src/core/viewport.js';

const idle = { targetX: null, keyDir: 0 };
const run = (game, seconds, input = idle, step = 0.05) => {
  for (let t = 0; t < seconds - 1e-9; t += step) updateGame(game, step, input);
};

describe('game rules', () => {
  it('starts with score 0 and no items', () => {
    const game = createGame({ rng: () => 0.5 });
    expect(game.score).toBe(0);
    expect(game.items).toHaveLength(0);
  });

  it('spawns one item at the top every spawn interval, at a random x', () => {
    expect(ITEM.spawnInterval).toBe(1.1);
    const game = createGame({ rng: () => 0.25 });
    run(game, 1.0);
    expect(game.items).toHaveLength(0);
    run(game, 0.15);
    expect(game.items).toHaveLength(1);
    const [item] = game.items;
    expect(item.x).toBeCloseTo((WORLD.width - ITEM.size) * 0.25);
    expect(item.y).toBeLessThan(0);
  });

  it('makes items fall straight down at the fall speed', () => {
    expect(ITEM.fallSpeed).toBe(180);
    const game = createGame({ rng: () => 0.25 });
    run(game, 1.1);
    const [item] = game.items;
    const { x, y } = item;
    updateGame(game, 0.05, idle);
    expect(item.x).toBe(x);
    expect(item.y - y).toBeCloseTo(ITEM.fallSpeed * 0.05);
  });

  it('adds 10 points and removes the item when the cat catches it', () => {
    expect(ITEM.points).toBe(10);
    // rng 0.5 drops the item right above the centred cat.
    const game = createGame({ rng: () => 0.5 });
    run(game, 5);
    expect(game.score).toBeGreaterThanOrEqual(10);
    expect(game.score % 10).toBe(0);
    expect(game.caught).toBe(game.score / 10);
  });

  it('removes missed items below the world without a penalty', () => {
    // rng 0 drops items at the far left, away from the centred cat.
    const game = createGame({ rng: () => 0 });
    run(game, 6);
    expect(game.score).toBe(0);
    expect(game.missed).toBeGreaterThanOrEqual(1);
    expect(game.items.every((item) => item.y < WORLD.height)).toBe(true);
  });

  it('moves the cat from the input', () => {
    const game = createGame({ rng: () => 0 });
    const x = game.cat.x;
    updateGame(game, 0.05, { targetX: null, keyDir: 1 });
    expect(game.cat.x).toBeGreaterThan(x);
  });
});
