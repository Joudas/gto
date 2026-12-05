import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { defaultStorage, loadHighScore, saveHighScore } from './core/storage.js';
import { fitViewport, WORLD } from './core/viewport.js';
import { comboMultiplier, createGame, updateGame } from './game/game.js';
import { ITEM_TYPES } from './game/items.js';

/** Ignore taps for this long after game over, so a drag in progress does not restart instantly. */
const RESTART_DELAY_MS = 600;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const storage = defaultStorage();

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

let game = createGame();
let best = loadHighScore(storage);
let newRecord = false;
let overAt = null;

function update(dt) {
  updateGame(game, dt, input);
  if (game.over && overAt === null) {
    overAt = performance.now();
    newRecord = saveHighScore(storage, game.score);
    best = Math.max(best, game.score);
  }
}

function restart() {
  if (!game.over || performance.now() - overAt < RESTART_DELAY_MS) return;
  game = createGame();
  overAt = null;
  newRecord = false;
}

window.addEventListener('pointerdown', restart);
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'Enter') restart();
});

function drawHeart(x, y, size) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.6);
  ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.6);
  ctx.bezierCurveTo(x - s, y + s * 1.2, x, y + s * 1.6, x, y + s * 2);
  ctx.bezierCurveTo(x, y + s * 1.6, x + s, y + s * 1.2, x + s, y + s * 0.6);
  ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.6);
  ctx.fill();
}

function renderHud() {
  ctx.fillStyle = '#2b2340';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`Score: ${game.score}`, 12, 12);

  const multiplier = comboMultiplier(game.streak);
  if (multiplier > 1) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#eb5757';
    ctx.fillText(`Combo x${multiplier}`, 12, 38);
  }
  if (game.magnet > 0) {
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#2b2340';
    ctx.fillText(`Magnet ${Math.ceil(game.magnet)}s`, 12, multiplier > 1 ? 60 : 38);
  }

  ctx.fillStyle = '#eb5757';
  for (let i = 0; i < game.lives; i++) drawHeart(WORLD.width - 20 - i * 26, 14, 20);
}

function renderGameOver() {
  ctx.fillStyle = 'rgba(43, 35, 64, 0.75)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('Game over', WORLD.width / 2, 230);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`Score: ${game.score}`, WORLD.width / 2, 290);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`Best: ${best}`, WORLD.width / 2, 324);
  if (newRecord) {
    ctx.fillStyle = '#f2c94c';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('New record!', WORLD.width / 2, 362);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Tap or press Space to play again', WORLD.width / 2, 430);
}

function render() {
  // Draw in world units; the transform maps them to backing-store pixels.
  ctx.setTransform(viewport.renderScale, 0, 0, viewport.renderScale, 0, 0);

  ctx.fillStyle = '#fbe9d0';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Placeholder shapes until milestone 5 brings sprites.
  for (const item of game.items) {
    ctx.fillStyle = ITEM_TYPES[item.type].color;
    ctx.fillRect(item.x, item.y, item.width, item.height);
  }

  // Blink while invulnerable: hide the cat on alternating 100 ms slices.
  const blinkHidden = game.invulnerable > 0 && Math.floor(game.invulnerable * 10) % 2 === 0;
  if (!blinkHidden) {
    const { cat } = game;
    ctx.fillStyle = '#f2994a';
    ctx.fillRect(cat.x, cat.y, cat.width, cat.height);
  }

  renderHud();
  if (game.over) renderGameOver();
}

const loop = createLoop({ update, render });

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) loop.stop();
  else loop.start();
});

// Dev-only debug hook (stripped from production builds): inspect state and step frames by hand.
if (import.meta.env.DEV) {
  window.__catCatch = {
    get game() {
      return game;
    },
    step(seconds = 1, dt = 1 / 60) {
      for (let t = 0; t < seconds; t += dt) update(dt);
      render();
    },
  };
}

resize();
loop.start();
