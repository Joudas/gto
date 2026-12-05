import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { BUTTONS } from '../src/ui/layout.js';
import { saveSettings, DEFAULT_SETTINGS } from '../src/core/settings.js';
import { GAME_OVER_INPUT_DELAY, ITEM } from '../src/config.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function fakeAudio() {
  return {
    played: [],
    music: [],
    effects: [],
    play(name) {
      this.played.push(name);
    },
    setMusicPlaying(on) {
      this.music.push(on);
    },
    setEffectsEnabled(on) {
      this.effects.push(on);
    },
    get musicOn() {
      return this.music.at(-1);
    },
  };
}

const idle = { targetX: null, keyDir: 0 };

describe('sound, music and vibration in the app', () => {
  let storage;
  let clock;
  let audio;
  let vibrations;
  let app;

  const make = () => createApp({ storage, input: idle, now: () => clock, rng: () => 0, audio, vibrate: (ms) => vibrations.push(ms) });
  const tap = (b) => app.pointerDown(b.x + b.width / 2, b.y + b.height / 2);
  const dropOnCat = (type) => {
    const { cat } = app.game;
    app.game.items.push({ type, x: cat.x + cat.width / 2 - ITEM.size / 2, y: cat.y + 4, width: ITEM.size, height: ITEM.size, speed: 0 });
    app.update(0.001);
  };

  beforeEach(() => {
    storage = memoryStorage();
    clock = 0;
    audio = fakeAudio();
    vibrations = [];
    saveSettings(storage, { ...DEFAULT_SETTINGS, seenHint: true });
    app = make();
  });

  it('plays a click on every button press', () => {
    tap(BUTTONS.settings);
    tap(BUTTONS.music);
    tap(BUTTONS.back);
    expect(audio.played).toEqual(['click', 'click', 'click']);
  });

  it('does not click when a tap misses every button', () => {
    app.pointerDown(5, 300);
    expect(audio.played).toEqual([]);
  });

  it('plays game events during a run', () => {
    tap(BUTTONS.play);
    audio.played.length = 0;
    dropOnCat('smallFish');
    expect(audio.played).toEqual(['catch']);
  });

  it('vibrates for 50 ms on hurt when vibration is on, and not when off', () => {
    tap(BUTTONS.play);
    dropOnCat('cucumber');
    expect(audio.played).toContain('hurt');
    expect(vibrations).toEqual([50]);

    app.updateSettings({ vibration: false });
    app.game.invulnerable = 0;
    dropOnCat('cucumber');
    expect(vibrations).toEqual([50]);
  });

  it('plays the fanfare instead of the sad phrase on a new record', () => {
    tap(BUTTONS.play);
    app.game.score = 100;
    app.game.over = true;
    app.update(0.016);
    expect(audio.played.at(-1)).toBe('newRecord');
    expect(audio.played).not.toContain('gameOver');

    clock += GAME_OVER_INPUT_DELAY * 1000;
    tap(BUTTONS.playAgain);
    app.game.score = 50;
    app.game.over = true;
    app.update(0.016);
    expect(audio.played.at(-1)).toBe('gameOver');
  });

  it('plays music on title, settings and play, but not on pause or game over', () => {
    expect(audio.musicOn).toBe(true); // title
    tap(BUTTONS.settings);
    expect(audio.musicOn).toBe(true);
    tap(BUTTONS.back);
    tap(BUTTONS.play);
    expect(audio.musicOn).toBe(true);
    app.keyDown('KeyP');
    expect(audio.musicOn).toBe(false);
    tap(BUTTONS.resume);
    expect(audio.musicOn).toBe(true);
    app.game.over = true;
    app.update(0.016);
    expect(audio.musicOn).toBe(false);
  });

  it('keeps music off when the music setting is off, and turns it back on from settings', () => {
    saveSettings(storage, { ...DEFAULT_SETTINGS, seenHint: true, music: false });
    audio = fakeAudio();
    app = make();
    expect(audio.musicOn).toBe(false);
    tap(BUTTONS.settings);
    expect(audio.musicOn).toBe(false);
    tap(BUTTONS.music);
    expect(audio.musicOn).toBe(true);
  });

  it('applies the effects setting at startup and when toggled', () => {
    expect(audio.effects.at(-1)).toBe(true);
    tap(BUTTONS.settings);
    tap(BUTTONS.effects);
    expect(audio.effects.at(-1)).toBe(false);
  });
});
