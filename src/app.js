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

/**
 * @param {object} options
 * @param {Storage | undefined} options.storage
 * @param {{targetX: number | null, keyDir: number}} options.input
 * @param {() => number} [options.now] milliseconds clock
 * @param {() => number} [options.rng]
 */
export function createApp({ storage, input, now = () => performance.now(), rng = Math.random }) {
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
    },
    go: (name, params) => manager.go(name, params),
  };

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
