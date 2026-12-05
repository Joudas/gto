import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { BUTTONS } from '../src/ui/layout.js';
import { loadSettings } from '../src/core/settings.js';
import { loadHighScore, saveHighScore } from '../src/core/storage.js';
import { HINT_TIME, GAME_OVER_INPUT_DELAY } from '../src/config.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

const idle = { targetX: null, keyDir: 0 };

describe('screen flow', () => {
  let storage;
  let clock;
  let app;

  const tap = (button) => app.pointerDown(button.x + button.width / 2, button.y + button.height / 2);
  const advance = (seconds) => {
    clock += seconds * 1000;
    app.update(seconds);
  };
  const loseRun = () => {
    app.game.over = true;
    app.update(0.016);
  };

  beforeEach(() => {
    storage = memoryStorage();
    clock = 0;
    app = createApp({ storage, input: idle, now: () => clock, rng: () => 0 });
  });

  it('starts on the title screen', () => {
    expect(app.scene).toBe('title');
  });

  it('starts a new run from the Play button or Space / Enter', () => {
    tap(BUTTONS.play);
    expect(app.scene).toBe('play');
    expect(app.game.score).toBe(0);
    expect(app.game.over).toBe(false);

    const other = createApp({ storage, input: idle, now: () => clock, rng: () => 0 });
    other.keyDown('Enter');
    expect(other.scene).toBe('play');
  });

  it('opens settings from the gear and returns with Back or Escape', () => {
    tap(BUTTONS.settings);
    expect(app.scene).toBe('settings');
    tap(BUTTONS.back);
    expect(app.scene).toBe('title');
    tap(BUTTONS.settings);
    app.keyDown('Escape');
    expect(app.scene).toBe('title');
  });

  it('pauses from the pause button, P or Escape', () => {
    tap(BUTTONS.play);
    tap(BUTTONS.pause);
    expect(app.scene).toBe('pause');
    tap(BUTTONS.resume);
    app.keyDown('KeyP');
    expect(app.scene).toBe('pause');
    tap(BUTTONS.resume);
    app.keyDown('Escape');
    expect(app.scene).toBe('pause');
  });

  it('pauses when the app is hidden during play, but not on other screens', () => {
    app.onHidden();
    expect(app.scene).toBe('title');
    tap(BUTTONS.play);
    app.onHidden();
    expect(app.scene).toBe('pause');
  });

  it('resumes the same run without resetting it', () => {
    tap(BUTTONS.play);
    advance(2);
    const run = app.game;
    const elapsed = run.elapsed;
    app.keyDown('KeyP');
    advance(5); // time passes while paused
    expect(run.elapsed).toBe(elapsed);
    tap(BUTTONS.resume);
    expect(app.scene).toBe('play');
    expect(app.game).toBe(run);
  });

  it('resumes with P, Escape or Space too', () => {
    tap(BUTTONS.play);
    for (const code of ['KeyP', 'Escape', 'Space']) {
      app.keyDown('KeyP');
      app.keyDown(code);
      expect([code, app.scene]).toEqual([code, 'play']);
    }
  });

  it('quits from pause to the title, and the next Play starts a fresh run', () => {
    tap(BUTTONS.play);
    const run = app.game;
    app.keyDown('KeyP');
    tap(BUTTONS.quit);
    expect(app.scene).toBe('title');
    tap(BUTTONS.play);
    expect(app.game).not.toBe(run);
  });

  it('shows game over when the run ends, saving a new high score', () => {
    saveHighScore(storage, 50);
    app = createApp({ storage, input: idle, now: () => clock, rng: () => 0 });
    tap(BUTTONS.play);
    app.game.score = 120;
    loseRun();
    expect(app.scene).toBe('gameover');
    expect(app.newRecord).toBe(true);
    expect(app.best).toBe(120);
    expect(loadHighScore(storage)).toBe(120);
  });

  it('does not report a record when the score is not higher', () => {
    saveHighScore(storage, 500);
    app = createApp({ storage, input: idle, now: () => clock, rng: () => 0 });
    tap(BUTTONS.play);
    app.game.score = 120;
    loseRun();
    expect(app.newRecord).toBe(false);
    expect(app.best).toBe(500);
  });

  it('ignores game over taps for a moment, then Play again starts a fresh run', () => {
    expect(GAME_OVER_INPUT_DELAY).toBeGreaterThan(0);
    tap(BUTTONS.play);
    const run = app.game;
    loseRun();
    tap(BUTTONS.playAgain);
    expect(app.scene).toBe('gameover');
    advance(GAME_OVER_INPUT_DELAY);
    tap(BUTTONS.playAgain);
    expect(app.scene).toBe('play');
    expect(app.game).not.toBe(run);
    expect(app.game.over).toBe(false);
  });

  it('goes from game over to the title with Menu', () => {
    tap(BUTTONS.play);
    loseRun();
    advance(GAME_OVER_INPUT_DELAY);
    tap(BUTTONS.menu);
    expect(app.scene).toBe('title');
  });

  it('toggles music, effects and vibration and remembers them', () => {
    tap(BUTTONS.settings);
    tap(BUTTONS.music);
    tap(BUTTONS.effects);
    tap(BUTTONS.vibration);
    expect(loadSettings(storage)).toMatchObject({ music: false, effects: false, vibration: false });
    tap(BUTTONS.music);
    expect(loadSettings(storage).music).toBe(true);
  });

  it('resets the high score only after a confirming second tap', () => {
    saveHighScore(storage, 300);
    app = createApp({ storage, input: idle, now: () => clock, rng: () => 0 });
    tap(BUTTONS.settings);
    tap(BUTTONS.reset);
    expect(loadHighScore(storage)).toBe(300);
    tap(BUTTONS.reset);
    expect(loadHighScore(storage)).toBe(0);
    expect(app.best).toBe(0);
  });

  it('lets the reset confirmation expire', () => {
    saveHighScore(storage, 300);
    app = createApp({ storage, input: idle, now: () => clock, rng: () => 0 });
    tap(BUTTONS.settings);
    tap(BUTTONS.reset);
    advance(4);
    tap(BUTTONS.reset);
    expect(loadHighScore(storage)).toBe(300);
  });

  it('shows the first-run hint for 3 s once, then never again', () => {
    expect(HINT_TIME).toBe(3);
    tap(BUTTONS.play);
    expect(app.hintVisible).toBe(true);
    advance(HINT_TIME + 0.1);
    expect(app.hintVisible).toBe(false);
    expect(loadSettings(storage).seenHint).toBe(true);

    app.keyDown('KeyP');
    tap(BUTTONS.quit);
    tap(BUTTONS.play);
    expect(app.hintVisible).toBe(false);
  });
});
