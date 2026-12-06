import { BAD_CLUSTER, DIFFICULTY, LEVEL } from '../config.js';

const lerp = (range, progress) => range.start + (range.end - range.start) * progress;

/** Difficulty values for a given elapsed run time in seconds. */
export function difficultyAt(elapsed) {
  const progress = Math.min(Math.max(elapsed / DIFFICULTY.rampSeconds, 0), 1);
  return {
    fallSpeed: lerp(DIFFICULTY.fallSpeed, progress),
    spawnInterval: lerp(DIFFICULTY.spawnInterval, progress),
    badShare: lerp(DIFFICULTY.badShare, progress),
    yarnWeight: lerp(DIFFICULTY.yarnWeight, progress),
    spinChance: lerp(DIFFICULTY.spinChance, progress),
    accelChance: lerp(DIFFICULTY.accelChance, progress),
  };
}

/** Level shown to the player: 1 at the start, +1 every LEVEL.everySeconds, capped when the ramp ends. */
export const MAX_LEVEL = Math.floor(DIFFICULTY.rampSeconds / LEVEL.everySeconds) + 1;

export function levelAt(elapsed) {
  return Math.min(Math.floor(elapsed / LEVEL.everySeconds) + 1, MAX_LEVEL);
}

/** Milk bowls stop appearing from the third-to-last level on. */
export const milkAllowed = (level) => level < MAX_LEVEL - 2;

/** How many bad items fall together in one spawn at this level: 1, 2 from level 5, 3 at the last level. */
export function badGroupSize(level) {
  if (level >= MAX_LEVEL) return 3;
  return level >= BAD_CLUSTER.pairFromLevel ? 2 : 1;
}
