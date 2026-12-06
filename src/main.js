import { createApp } from './app.js';
import { createAudio } from './audio/audio.js';
import { loadImage } from './core/assets.js';
import { createInput } from './core/input.js';
import { createLoop } from './core/loop.js';
import { defaultStorage } from './core/storage.js';
import { fitViewport } from './core/viewport.js';
import { levelAt } from './game/difficulty.js';
import { CAT_SHEET, ITEM_SHEET, setSpriteImages } from './render/sprites.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let viewport = null;

function resize() {
  viewport = fitViewport(window.innerWidth, window.innerHeight, window.devicePixelRatio);
  canvas.width = viewport.backingWidth;
  canvas.height = viewport.backingHeight;
  canvas.style.width = `${viewport.cssWidth}px`;
  canvas.style.height = `${viewport.cssHeight}px`;
  canvas.style.left = `${viewport.offsetX}px`;
  canvas.style.top = `${viewport.offsetY}px`;
}

// Pointer events on the whole window: the finger can be anywhere, including the side bars.
const input = createInput({
  element: window,
  keyTarget: window,
  toWorld: (x, y) => viewport.toWorld(x, y),
});

const audio = createAudio({ AudioContextClass: window.AudioContext ?? window.webkitAudioContext });

const app = createApp({
  storage: defaultStorage(),
  input,
  audio,
  vibrate: (ms) => navigator.vibrate?.(ms),
});

// Browsers only allow audio after a user gesture, so every tap or key press unlocks it first.
window.addEventListener('pointerdown', (event) => {
  audio.unlock();
  const { x, y } = viewport.toWorld(event.clientX, event.clientY);
  app.pointerDown(x, y);
});
window.addEventListener('keydown', (event) => {
  audio.unlock();
  if (event.repeat) return;
  app.keyDown(event.code);
});

function render() {
  // Draw in world units; the transform maps them to backing-store pixels.
  ctx.setTransform(viewport.renderScale, 0, 0, viewport.renderScale, 0, 0);
  ctx.imageSmoothingEnabled = false; // keep pixel art crisp; resizing the canvas resets this
  app.render(ctx);
}

const loop = createLoop({
  update: (dt) => {
    app.update(dt);
    audio.update(); // keep music notes scheduled ahead
  },
  render,
});

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    app.onHidden();
    render(); // show the pause screen right away
    loop.stop();
  } else {
    loop.start();
  }
});

// Dev-only debug hook (stripped from production builds): inspect state, step frames, tap buttons.
if (import.meta.env.DEV) {
  window.__catCatch = {
    app,
    audio,
    step(seconds = 1, dt = 1 / 60) {
      for (let t = 0; t < seconds; t += dt) app.update(dt);
      render();
    },
    tap(x, y) {
      app.pointerDown(x, y);
      render();
    },
    render,
    /** Jumps the current run to `seconds` of elapsed time, to try late-game difficulty quickly. */
    skipTo(seconds) {
      app.game.elapsed = seconds;
      app.game.level = levelAt(seconds);
    },
  };
}

// Sprites load in the background; until then the game draws placeholder shapes.
for (const [name, sheet] of Object.entries({ cat: CAT_SHEET, items: ITEM_SHEET })) {
  loadImage(sheet.url)
    .then((image) => setSpriteImages({ [name]: image }))
    .catch((error) => console.warn(error.message));
}

// Offline support, production only: in development a cache would hide code changes.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((error) => console.warn(error.message));
}

resize();
loop.start();
