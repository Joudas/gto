import { describe, it, expect } from 'vitest';
import { createGame, updateGame, addItem, comboMultiplier, drainEvents } from '../src/game/game.js';
import { ITEM, LIVES, INVULNERABLE_TIME, MAGNET, POPUP, SHAKE } from '../src/config.js';
import { WORLD } from '../src/core/viewport.js';

const idle = { targetX: null, keyDir: 0 };
const TINY = 0.001; // short enough that nothing new spawns
const run = (game, seconds, input = idle, step = 0.05) => {
  for (let t = 0; t < seconds - 1e-9; t += step) updateGame(game, step, input);
};

/** Drops an item of the given type right on the centred cat and advances one tiny step. */
function catchItem(game, type) {
  const { cat } = game;
  addItem(game, type, cat.x + cat.width / 2 - ITEM.size / 2, cat.y + 4);
  updateGame(game, TINY, idle);
}

/** Drops an item far from the cat at the bottom edge so it falls out of the world. */
function missItem(game, type) {
  addItem(game, type, 0, WORLD.height - 1);
  updateGame(game, 0.02, idle);
}

describe('spawning and falling', () => {
  it('starts with score 0, 3 lives and no items', () => {
    const game = createGame({ rng: () => 0.5 });
    expect(game.score).toBe(0);
    expect(game.lives).toBe(LIVES.start);
    expect(LIVES.start).toBe(3);
    expect(game.items).toHaveLength(0);
    expect(game.over).toBe(false);
  });

  it('spawns one item at the top after the start spawn interval, at a random x', () => {
    const game = createGame({ rng: () => 0.25 });
    run(game, 1.0);
    expect(game.items).toHaveLength(0);
    run(game, 0.15);
    expect(game.items).toHaveLength(1);
    const [item] = game.items;
    expect(item.type).toBe('smallFish');
    expect(item.x).toBeCloseTo((WORLD.width - ITEM.size) * 0.25);
    expect(item.y).toBeLessThan(0);
  });

  it('makes items fall straight down at the current fall speed', () => {
    const game = createGame({ rng: () => 0.25 });
    addItem(game, 'smallFish', 10, 0);
    const [item] = game.items;
    updateGame(game, 0.05, idle);
    expect(item.x).toBe(10);
    expect(item.y).toBeCloseTo(180 * 0.05);
  });

  it('makes big fish fall faster than small fish', () => {
    const game = createGame({ rng: () => 0 });
    addItem(game, 'smallFish', 0, 0);
    addItem(game, 'bigFish', 100, 0);
    const [small, big] = game.items;
    expect(big.speed).toBeGreaterThan(small.speed);
  });

  it('uses the difficulty curve for items spawned later in the run', () => {
    const game = createGame({ rng: () => 0 });
    game.elapsed = 10000;
    addItem(game, 'smallFish', 0, 0);
    expect(game.items[0].speed).toBe(480);
  });

  it('moves the cat from the input', () => {
    const game = createGame({ rng: () => 0 });
    const x = game.cat.x;
    updateGame(game, 0.05, { targetX: null, keyDir: 1 });
    expect(game.cat.x).toBeGreaterThan(x);
  });

  it('reuses item objects from a pool instead of creating new ones', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    const recycled = game.pool.at(-1);
    addItem(game, 'bigFish', 0, 0);
    expect(game.items[0]).toBe(recycled);
    expect(game.items[0].type).toBe('bigFish');
  });
});

describe('scoring and combo', () => {
  it('gives 10 / 25 / 100 points for small / big / golden fish', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    expect(game.score).toBe(10);
    catchItem(game, 'bigFish');
    expect(game.score).toBe(35);
    catchItem(game, 'goldenFish');
    expect(game.score).toBe(135);
  });

  it('raises the multiplier to x2 at 5, x3 at 15 and x4 at 30 catches in a row', () => {
    expect([0, 4, 5, 14, 15, 29, 30, 99].map(comboMultiplier)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('applies the multiplier from the 5th catch in a row', () => {
    const game = createGame({ rng: () => 0 });
    for (let i = 0; i < 5; i++) catchItem(game, 'smallFish');
    expect(game.streak).toBe(5);
    expect(game.score).toBe(4 * 10 + 20);
  });

  it('resets the combo on a missed fish without costing a life', () => {
    const game = createGame({ rng: () => 0 });
    for (let i = 0; i < 6; i++) catchItem(game, 'smallFish');
    missItem(game, 'smallFish');
    expect(game.streak).toBe(0);
    expect(game.lives).toBe(3);
    expect(game.missed).toBe(1);
  });

  it('does not reset the combo when a bad item falls past', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    missItem(game, 'cucumber');
    expect(game.streak).toBe(1);
    expect(game.missed).toBe(0);
  });
});

describe('lives and game over', () => {
  it('loses a life and resets the combo on a cucumber or a water drop', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    catchItem(game, 'cucumber');
    expect(game.lives).toBe(2);
    expect(game.streak).toBe(0);
    run(game, INVULNERABLE_TIME + 0.05);
    catchItem(game, 'waterDrop');
    expect(game.lives).toBe(1);
  });

  it('ignores bad items for 1 s of invulnerability after losing a life', () => {
    expect(INVULNERABLE_TIME).toBe(1);
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'cucumber');
    expect(game.invulnerable).toBeGreaterThan(0);
    catchItem(game, 'cucumber');
    expect(game.lives).toBe(2);
    run(game, 1.0);
    expect(game.invulnerable).toBe(0);
    catchItem(game, 'cucumber');
    expect(game.lives).toBe(1);
  });

  it('adds a life with a milk bowl, up to 5', () => {
    expect(LIVES.max).toBe(5);
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'milkBowl');
    expect(game.lives).toBe(4);
    for (let i = 0; i < 3; i++) catchItem(game, 'milkBowl');
    expect(game.lives).toBe(5);
  });

  it('ends the run when the last life is lost and then freezes', () => {
    const game = createGame({ rng: () => 0 });
    for (let i = 0; i < 3; i++) {
      catchItem(game, 'cucumber');
      run(game, INVULNERABLE_TIME + 0.05);
    }
    expect(game.lives).toBe(0);
    expect(game.over).toBe(true);

    addItem(game, 'smallFish', 0, 0);
    const snapshot = { y: game.items.at(-1).y, elapsed: game.elapsed, score: game.score };
    run(game, 1);
    expect(game.items.at(-1).y).toBe(snapshot.y);
    expect(game.elapsed).toBe(snapshot.elapsed);
    expect(game.score).toBe(snapshot.score);
  });
});

describe('game events for sound and vibration', () => {
  it('emits catch, goldenCatch and comboUp', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    expect(drainEvents(game)).toEqual(['catch']);
    catchItem(game, 'goldenFish');
    expect(drainEvents(game)).toEqual(['goldenCatch']);
    for (let i = 0; i < 2; i++) catchItem(game, 'smallFish');
    drainEvents(game);
    catchItem(game, 'smallFish'); // 5th in a row: multiplier x1 -> x2
    expect(drainEvents(game)).toEqual(['catch', 'comboUp']);
  });

  it('emits hurt on a bad item, plus lowLife when one life is left', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'cucumber');
    expect(drainEvents(game)).toEqual(['hurt']);
    run(game, INVULNERABLE_TIME + 0.05);
    drainEvents(game);
    catchItem(game, 'waterDrop');
    expect(drainEvents(game)).toEqual(['hurt', 'lowLife']);
  });

  it('emits nothing for a bad item caught while invulnerable', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'cucumber');
    drainEvents(game);
    catchItem(game, 'cucumber');
    expect(drainEvents(game)).toEqual([]);
  });

  it('emits powerUp for the yarn ball and the milk bowl', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'yarnBall');
    catchItem(game, 'milkBowl');
    expect(drainEvents(game)).toEqual(['powerUp', 'powerUp']);
  });

  it('clears events once drained', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    drainEvents(game);
    expect(drainEvents(game)).toEqual([]);
  });
});

describe('score pop-ups', () => {
  it('shows the points earned, including the combo multiplier, above the caught fish', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    expect(game.popups).toHaveLength(1);
    expect(game.popups[0].text).toBe('+10');
    expect(game.popups[0].x).toBeCloseTo(game.cat.x + game.cat.width / 2);

    for (let i = 0; i < 4; i++) catchItem(game, 'smallFish'); // 5th catch is worth x2
    expect(game.popups.at(-1).text).toBe('+20');
  });

  it('labels power-ups', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'yarnBall');
    catchItem(game, 'milkBowl');
    expect(game.popups.map((p) => p.text)).toEqual(['Magnet!', '+1 life']);
  });

  it('rises and disappears after its duration', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'smallFish');
    const popup = game.popups[0];
    const startY = popup.y;
    updateGame(game, POPUP.duration / 2, idle);
    expect(popup.y).toBeLessThan(startY);
    run(game, POPUP.duration);
    expect(game.popups).toHaveLength(0);
  });
});

describe('screen shake', () => {
  it('starts on hurt and wears off', () => {
    const game = createGame({ rng: () => 0 });
    expect(game.shake).toBe(0);
    catchItem(game, 'cucumber');
    expect(game.shake).toBeCloseTo(SHAKE.duration);
    run(game, SHAKE.duration + 0.05);
    expect(game.shake).toBe(0);
  });

  it('does not start for a bad item caught while invulnerable', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'cucumber');
    run(game, SHAKE.duration + 0.05); // still invulnerable (1 s), shake already over
    catchItem(game, 'cucumber');
    expect(game.shake).toBe(0);
  });
});

describe('yarn ball magnet', () => {
  it('pulls fish toward the cat for 5 s, but not bad items', () => {
    expect(MAGNET.duration).toBe(5);
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'yarnBall');
    expect(game.magnet).toBeCloseTo(MAGNET.duration);

    addItem(game, 'smallFish', 0, 0);
    addItem(game, 'cucumber', 0, 100);
    const [fish, cucumber] = game.items;
    updateGame(game, 0.1, idle);
    expect(fish.x).toBeGreaterThan(0);
    expect(cucumber.x).toBe(0);
  });

  it('wears off after 5 s', () => {
    const game = createGame({ rng: () => 0 });
    catchItem(game, 'yarnBall');
    run(game, 5.05);
    expect(game.magnet).toBe(0);
    addItem(game, 'smallFish', 0, 0);
    updateGame(game, 0.1, idle);
    expect(game.items.at(-1).x).toBe(0);
  });
});
