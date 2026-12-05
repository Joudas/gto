import { DIFFICULTY } from '../config.js';

const steps = (elapsed, everySeconds) => Math.floor(elapsed / everySeconds);

/** Difficulty values for a given elapsed run time in seconds. */
export function difficultyAt(elapsed) {
  const { fallSpeed, spawnInterval, badShare } = DIFFICULTY;
  return {
    fallSpeed: Math.min(fallSpeed.start + fallSpeed.step * steps(elapsed, fallSpeed.everySeconds), fallSpeed.max),
    spawnInterval: Math.max(
      spawnInterval.start + spawnInterval.step * steps(elapsed, spawnInterval.everySeconds),
      spawnInterval.min,
    ),
    badShare: Math.min(badShare.start + badShare.step * steps(elapsed, badShare.everySeconds), badShare.max),
  };
}
