import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { fitViewport, WORLD } from './core/viewport.js';
import { createGame, updateGame } from './game/game.js';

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

const game = createGame();

function render() {
  // Draw in world units; the transform maps them to backing-store pixels.
  ctx.setTransform(viewport.renderScale, 0, 0, viewport.renderScale, 0, 0);

  ctx.fillStyle = '#fbe9d0';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Placeholder boxes until milestone 5 brings sprites.
  ctx.fillStyle = '#4a90d9';
  for (const item of game.items) ctx.fillRect(item.x, item.y, item.width, item.height);

  const { cat } = game;
  ctx.fillStyle = '#f2994a';
  ctx.fillRect(cat.x, cat.y, cat.width, cat.height);

  ctx.fillStyle = '#2b2340';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(`Score: ${game.score}`, 12, 12);
}

const loop = createLoop({ update: (dt) => updateGame(game, dt, input), render });

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) loop.stop();
  else loop.start();
});

resize();
loop.start();
