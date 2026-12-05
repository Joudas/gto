// Pure game state and rules. No DOM, canvas or audio here, so it is unit tested.
import { ITEM } from '../config.js';
import { WORLD } from '../core/viewport.js';
import { createCat, updateCat } from './cat.js';
import { hitbox, overlaps } from './collision.js';

/** @param {{rng?: () => number}} options rng returns [0, 1); injectable for tests */
export function createGame({ rng = Math.random } = {}) {
  return {
    rng,
    cat: createCat(),
    items: [],
    spawnTimer: 0,
    score: 0,
    caught: 0,
    missed: 0,
  };
}

function spawnItem(game) {
  game.items.push({
    x: game.rng() * (WORLD.width - ITEM.size),
    y: -ITEM.size,
    width: ITEM.size,
    height: ITEM.size,
    speed: ITEM.fallSpeed,
    points: ITEM.points,
  });
}

export function updateGame(game, dt, input) {
  updateCat(game.cat, dt, input);

  game.spawnTimer += dt;
  while (game.spawnTimer >= ITEM.spawnInterval) {
    game.spawnTimer -= ITEM.spawnInterval;
    spawnItem(game);
  }

  const catBox = hitbox(game.cat);
  game.items = game.items.filter((item) => {
    item.y += item.speed * dt;
    if (overlaps(catBox, hitbox(item))) {
      game.score += item.points;
      game.caught += 1;
      return false;
    }
    if (item.y >= WORLD.height) {
      game.missed += 1;
      return false;
    }
    return true;
  });
}
