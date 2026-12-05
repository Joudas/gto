// High score persistence. Storage can be missing or throw (private browsing),
// so every access is guarded and the game keeps working without it.

const HIGH_SCORE_KEY = 'catCatch.highScore';

/** Returns the browser's localStorage, or undefined when access is blocked. */
export function defaultStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function loadHighScore(storage) {
  try {
    const value = Number.parseInt(storage?.getItem(HIGH_SCORE_KEY) ?? '0', 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function clearHighScore(storage) {
  try {
    storage?.removeItem(HIGH_SCORE_KEY);
  } catch {
    // Blocked storage: nothing was saved to clear.
  }
}

/** Saves `score` if it beats the stored one. Returns true for a new record. */
export function saveHighScore(storage, score) {
  if (score <= loadHighScore(storage)) return false;
  try {
    storage?.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // Blocked storage: the record still counts for this session.
  }
  return true;
}
