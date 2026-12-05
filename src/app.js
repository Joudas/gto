// Wires shared state, persistence and the five scenes together.
// No DOM access here: main.js feeds it time, input and a canvas context.
import { createSceneManager } from './core/scenes.js';
import { loadSettings, saveSettings } from './core/settings.js';
import { loadHighScore } from './core/storage.js';
import { createGameOverScene } from './scenes/gameover.js';
import { createPauseScene } from './scenes/pause.js';
import { createPlayScene } from './scenes/play.js';
import { createSettingsScene } from './scenes/settings.js';
import { createTitleScene } from './scenes/title.js';
import { hitTest } from './ui/button.js';

const SILENT_AUDIO = { play() {}, setMusicPlaying() {}, setEffectsEnabled() {} };

/**
 * @param {object} options
 * @param {Storage | undefined} options.storage
 * @param {{targetX: number | null, keyDir: number}} options.input
 * @param {() => number} [options.now] milliseconds clock
 * @param {() => number} [options.rng]
 * @param {{play: Function, setMusicPlaying: Function, setEffectsEnabled: Function}} [options.audio]
 * @param {(ms: number) => void} [options.vibrate]
 */
export function createApp({
  storage,
  input,
  now = () => performance.now(),
  rng = Math.random,
  audio = SILENT_AUDIO,
  vibrate = () => {},
}) {
  let musicWanted = false;

  const applyAudioSettings = () => {
    audio.setEffectsEnabled(app.settings.effects);
    audio.setMusicPlaying(musicWanted && app.settings.music);
  };

  const app = {
    storage,
    input,
    now,
    rng,
    game: null,
    best: loadHighScore(storage),
    newRecord: false,
    settings: loadSettings(storage),
    updateSettings(patch) {
      app.settings = { ...app.settings, ...patch };
      saveSettings(storage, app.settings);
      applyAudioSettings();
    },
    go: (name, params) => manager.go(name, params),
    sound: (name) => audio.play(name),
    vibrate: (ms) => {
      if (app.settings.vibration) vibrate(ms);
    },
    /** Each scene says whether its screen has music; the music setting has the final word. */
    setMusicWanted(on) {
      musicWanted = on;
      audio.setMusicPlaying(on && app.settings.music);
    },
    /** True when the tap hits the button; also plays the click sound. */
    pressed(button, x, y) {
      if (!hitTest(button, x, y)) return false;
      audio.play('click');
      return true;
    },
  };
  applyAudioSettings();

  const scenes = {
    title: createTitleScene(app),
    play: createPlayScene(app),
    pause: createPauseScene(app),
    gameover: createGameOverScene(app),
    settings: createSettingsScene(app),
  };
  const manager = createSceneManager(scenes);

  // defineProperties, not Object.assign: assign would copy the getters' current values once.
  Object.defineProperties(app, {
    scene: { get: () => manager.name },
    hintVisible: { get: () => scenes.play.hintVisible },
  });

  Object.assign(app, {
    update: (dt) => manager.update(dt),
    render: (ctx) => manager.render(ctx),
    pointerDown: (x, y) => manager.pointerDown(x, y),
    keyDown: (code) => manager.keyDown(code),
    /** Called when the page is hidden (app switch, phone call). */
    onHidden() {
      if (manager.name === 'play') manager.go('pause');
    },
  });

  manager.go('title');
  return app;
}
