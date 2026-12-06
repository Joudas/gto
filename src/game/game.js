// Pure game state and rules. No DOM, canvas or audio here, so it is unit tested.
import { ACCEL, BAD_CLUSTER, COMBO_STEPS, INVULNERABLE_TIME, ITEM, LEVEL, LIVES, MAGNET, POPUP, SHAKE, SPIN } from '../config.js';
import { WORLD } from '../core/viewport.js';
import { createCat, updateCat } from './cat.js';
import { hitbox, overlaps } from './collision.js';
import { badGroupSize, difficultyAt, levelAt, milkAllowed } from './difficulty.js';
import { ITEM_TYPES, pickBadType, pickItemType } from './items.js';

/** @param {{rng?: () => number}} options rng returns [0, 1); injectable for tests */
export function createGame({ rng = Math.random } = {}) {
  return {
    rng,
    cat: createCat(),
    items: [],
    pool: [],
    elapsed: 0,
    level: 1,
    /** Seconds left of the "Level N" banner. */
    levelBanner: 0,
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
    /** Floating texts { text, x, y, age } shown where an item was caught. */
    popups: [],
    /** Seconds of screen shake left. */
    shake: 0,
  };
}

function addPopup(game, item, text) {
  game.popups.push({ text, x: item.x + item.width / 2, y: item.y, age: 0 });
}

function updatePopups(game, dt) {
  for (const popup of game.popups) {
    popup.age += dt;
    popup.y -= (POPUP.rise / POPUP.duration) * dt;
  }
  game.popups = game.popups.filter((popup) => popup.age < POPUP.duration);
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
  // Pooled objects keep old values, so every optional field is reset here.
  item.angle = 0;
  item.spin = 0;
  item.accelAtY = null;
  item.accelFactor = 1;
  game.items.push(item);
  return item;
}

const between = (range, t) => range.min + (range.max - range.min) * t;

/** Gives a freshly spawned item a spin and, for bad items, a mid-fall speed-up. Chances grow with time. */
function addTwists(game, item, { spinChance, accelChance }) {
  const { rng } = game;
  if (rng() < spinChance) {
    const direction = rng() < 0.5 ? -1 : 1;
    item.spin = direction * between({ min: SPIN.minSpeed, max: SPIN.maxSpeed }, rng());
  }
  if (ITEM_TYPES[item.type].kind === 'bad' && rng() < accelChance) {
    item.accelAtY = between(ACCEL.atY, rng()) * WORLD.height;
    item.accelFactor = between(ACCEL.factor, rng());
  }
}

/**
 * x positions for `count` items in a row: each gap is wider than the cat's hitbox,
 * so a group can always be dodged. `roll` in [0, 1) places the whole row.
 */
function groupPositions(rng, count, roll) {
  const maxGap = (WORLD.width - count * ITEM.size) / (count - 1);
  const gap = BAD_CLUSTER.minGap + rng() * (maxGap - BAD_CLUSTER.minGap);
  const rowWidth = count * ITEM.size + (count - 1) * gap;
  const start = roll * (WORLD.width - rowWidth);
  return Array.from({ length: count }, (_, i) => start + i * (ITEM.size + gap));
}

function spawnRandomItem(game) {
  const difficulty = difficultyAt(game.elapsed);
  const level = levelAt(game.elapsed);
  const roll = game.rng();
  const type = pickItemType(game.rng, difficulty.badShare, difficulty.yarnWeight, milkAllowed(level) ? 1 : 0);
  const groupSize = ITEM_TYPES[type].kind === 'bad' ? badGroupSize(level) : 1;

  if (groupSize === 1) {
    addTwists(game, addItem(game, type, roll * (WORLD.width - ITEM.size), -ITEM.size), difficulty);
    return;
  }
  const xs = groupPositions(game.rng, groupSize, roll);
  xs.forEach((x, i) => {
    const itemType = i === 0 ? type : pickBadType(game.rng);
    addTwists(game, addItem(game, itemType, x, -ITEM.size), difficulty);
  });
}

function onCatch(game, item) {
  const type = ITEM_TYPES[item.type];

  if (type.kind === 'fish') {
    const multiplierBefore = comboMultiplier(game.streak);
    game.streak += 1;
    game.caught += 1;
    const points = type.points * comboMultiplier(game.streak);
    game.score += points;
    addPopup(game, item, `+${points}`);
    game.events.push(item.type === 'goldenFish' ? 'goldenCatch' : 'catch');
    if (comboMultiplier(game.streak) > multiplierBefore) game.events.push('comboUp');
  } else if (type.kind === 'bad') {
    if (game.invulnerable > 0) return;
    game.lives -= 1;
    game.streak = 0;
    game.invulnerable = INVULNERABLE_TIME;
    game.shake = SHAKE.duration;
    game.events.push('hurt');
    if (game.lives === 1) game.events.push('lowLife');
    if (game.lives <= 0) game.over = true;
  } else {
    if (type.effect === 'magnet') {
      game.magnet = MAGNET.duration;
      addPopup(game, item, 'Magnet!');
    }
    if (type.effect === 'life') {
      game.lives = Math.min(game.lives + 1, LIVES.max);
      addPopup(game, item, '+1 life');
    }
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
  game.levelBanner = Math.max(game.levelBanner - dt, 0);
  const level = levelAt(game.elapsed);
  if (level > game.level) {
    game.level = level;
    game.levelBanner = LEVEL.bannerSeconds;
    game.events.push('levelUp');
  }
  game.invulnerable = Math.max(game.invulnerable - dt, 0);
  game.magnet = Math.max(game.magnet - dt, 0);
  game.shake = Math.max(game.shake - dt, 0);
  updatePopups(game, dt);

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
    item.angle += item.spin * dt;
    if (item.accelAtY !== null && item.y >= item.accelAtY) {
      item.speed *= item.accelFactor;
      item.accelAtY = null; // speeds up once
    }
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
