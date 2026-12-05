import { describe, it, expect } from 'vitest';
import { loadHighScore, saveHighScore } from '../src/core/storage.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  };
}

const brokenStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('high score storage', () => {
  it('returns 0 when nothing is saved', () => {
    expect(loadHighScore(memoryStorage())).toBe(0);
  });

  it('saves a higher score and reports a new record', () => {
    const storage = memoryStorage();
    expect(saveHighScore(storage, 120)).toBe(true);
    expect(loadHighScore(storage)).toBe(120);
  });

  it('keeps the old score when the new one is not higher', () => {
    const storage = memoryStorage();
    saveHighScore(storage, 120);
    expect(saveHighScore(storage, 80)).toBe(false);
    expect(saveHighScore(storage, 120)).toBe(false);
    expect(loadHighScore(storage)).toBe(120);
  });

  it('treats a corrupt value as 0', () => {
    const storage = memoryStorage();
    storage.setItem('catCatch.highScore', 'banana');
    expect(loadHighScore(storage)).toBe(0);
  });

  it('never throws when storage is blocked (private browsing)', () => {
    expect(loadHighScore(brokenStorage)).toBe(0);
    expect(() => saveHighScore(brokenStorage, 50)).not.toThrow();
  });

  it('never throws when storage is missing', () => {
    expect(loadHighScore(undefined)).toBe(0);
    expect(() => saveHighScore(undefined, 50)).not.toThrow();
  });
});
