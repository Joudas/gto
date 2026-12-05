import { describe, it, expect } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../src/core/settings.js';
import { clearHighScore, loadHighScore, saveHighScore } from '../src/core/storage.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

const brokenStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

describe('settings', () => {
  it('defaults to sound, effects and vibration on, hint not seen', () => {
    expect(DEFAULT_SETTINGS).toEqual({ music: true, effects: true, vibration: true, seenHint: false });
    expect(loadSettings(memoryStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it('saves and loads settings', () => {
    const storage = memoryStorage();
    saveSettings(storage, { ...DEFAULT_SETTINGS, music: false, seenHint: true });
    expect(loadSettings(storage)).toEqual({ ...DEFAULT_SETTINGS, music: false, seenHint: true });
  });

  it('falls back to defaults for corrupt or wrongly typed values', () => {
    const storage = memoryStorage();
    storage.setItem('catCatch.settings', '{not json');
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
    storage.setItem('catCatch.settings', JSON.stringify({ music: 'no', effects: false, extra: 1 }));
    expect(loadSettings(storage)).toEqual({ ...DEFAULT_SETTINGS, effects: false });
  });

  it('never throws when storage is blocked or missing', () => {
    expect(loadSettings(brokenStorage)).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(brokenStorage, DEFAULT_SETTINGS)).not.toThrow();
    expect(loadSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });
});

describe('clearHighScore', () => {
  it('resets the saved high score to 0', () => {
    const storage = memoryStorage();
    saveHighScore(storage, 300);
    clearHighScore(storage);
    expect(loadHighScore(storage)).toBe(0);
  });

  it('never throws when storage is blocked or missing', () => {
    expect(() => clearHighScore(brokenStorage)).not.toThrow();
    expect(() => clearHighScore(undefined)).not.toThrow();
  });
});
