// Pure game state and rules. No DOM, canvas or audio here, so it is unit tested.
import { COMBO_STEPS, INVULNERABLE_TIME, ITEM, LIVES, MAGNET } from '../config.js';
import { WORLD } from '../core/viewport.js';
import { createCat, updateCat } from './cat.js';
import { hitbox, overlaps } from './collision.js';
import { difficultyAt } from './difficulty.js';
import { ITEM_TYPES, pickItemType } from './items.js';

/** @param {{rng?: () => number}} options rng returns [0, 1); injectable for tests */
export function createGame({ rng = Math.random } = {}) {
  return {
    rng,
    cat: createCat(),
    items: [],
    pool: [],
    elapsed: 0,
    spawnTimer: 0,
    score: 0,
    streak: 0,
    caught: 0,
    missed: 0,
    lives: LIVES.start,
    invulnerable: 0,
    magnet: 0,
    over: false,
    /** Things that happened this frame, for sound and vibration. Read with drainEvents(). */
    events: [],
  };
}

/** Returns the events since the last call and clears them. */
export function drainEvents(game) {
  const events = game.events;
  game.events = [];
  return events;
}

export function comboMultiplier(streak) {
  return COMBO_STEPS.find((step) => streak >= step.streak)?.multiplier ?? 1;
}

/** Adds an item of `type` at (x, y), reusing a pooled object when one is free. */
export function addItem(game, type, x, y) {
  const item = game.pool.pop() ?? {};
  item.type = type;
  item.x = x;
  item.y = y;
  item.width = ITEM.size;
  item.height = ITEM.size;
  item.speed = difficultyAt(game.elapsed).fallSpeed * ITEM_TYPES[type].speedMultiplier;
  game.items.push(item);
  return item;
}

function spawnRandomItem(game) {
  const x = game.rng() * (WORLD.width - ITEM.size);
  const type = pickItemType(game.rng, difficultyAt(game.elapsed).badShare);
  addItem(game, type, x, -ITEM.size);
}

function onCatch(game, item) {
  const type = ITEM_TYPES[item.type];

  if (type.kind === 'fish') {
    const multiplierBefore = comboMultiplier(game.streak);
    game.streak += 1;
    game.caught += 1;
    game.score += type.points * comboMultiplier(game.streak);
    game.events.push(item.type === 'goldenFish' ? 'goldenCatch' : 'catch');
    if (comboMultiplier(game.streak) > multiplierBefore) game.events.push('comboUp');
  } else if (type.kind === 'bad') {
    if (game.invulnerable > 0) return;
    game.lives -= 1;
    game.streak = 0;
    game.invulnerable = INVULNERABLE_TIME;
    game.events.push('hurt');
    if (game.lives === 1) game.events.push('lowLife');
    if (game.lives <= 0) game.over = true;
  } else {
    if (type.effect === 'magnet') game.magnet = MAGNET.duration;
    if (type.effect === 'life') game.lives = Math.min(game.lives + 1, LIVES.max);
    game.events.push('powerUp');
  }
}

function onFallOut(game, item) {
  if (ITEM_TYPES[item.type].kind !== 'fish') return;
  game.missed += 1;
  game.streak = 0;
}

function pullTowardCat(game, item, dt) {
  const distance = game.cat.x + game.cat.width / 2 - (item.x + item.width / 2);
  const step = MAGNET.pullSpeed * dt;
  item.x += Math.abs(distance) <= step ? distance : Math.sign(distance) * step;
}

export function updateGame(game, dt, input) {
  if (game.over) return;

  game.elapsed += dt;
  game.invulnerable = Math.max(game.invulnerable - dt, 0);
  game.magnet = Math.max(game.magnet - dt, 0);

  updateCat(game.cat, dt, input);

  game.spawnTimer += dt;
  let interval = difficultyAt(game.elapsed).spawnInterval;
  while (game.spawnTimer >= interval) {
    game.spawnTimer -= interval;
    spawnRandomItem(game);
    interval = difficultyAt(game.elapsed).spawnInterval;
  }

  const catBox = hitbox(game.cat);
  const remaining = [];
  for (const item of game.items) {
    item.y += item.speed * dt;
    if (game.magnet > 0 && ITEM_TYPES[item.type].kind === 'fish') pullTowardCat(game, item, dt);

    if (overlaps(catBox, hitbox(item))) {
      onCatch(game, item);
      game.pool.push(item);
    } else if (item.y >= WORLD.height) {
      onFallOut(game, item);
      game.pool.push(item);
    } else {
      remaining.push(item);
    }
  }
  game.items = remaining;
}
