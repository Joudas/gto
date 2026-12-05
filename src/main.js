import { createLoop } from './core/loop.js';
import { fitViewport, WORLD } from './core/viewport.js';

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

// Milestone 1 placeholder scene: one falling box proves delta-time motion and scaling.
const box = { x: WORLD.width / 2 - 20, y: -40, size: 40, speed: 180 };
let fps = 0;

function update(dt) {
  box.y += box.speed * dt;
  if (box.y > WORLD.height) box.y = -box.size;
  if (dt > 0) fps += (1 / dt - fps) * 0.1;
}

function render() {
  // Draw in world units; the transform maps them to backing-store pixels.
  ctx.setTransform(viewport.renderScale, 0, 0, viewport.renderScale, 0, 0);

  ctx.fillStyle = '#fbe9d0';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(box.x, box.y, box.size, box.size);

  // Cat placeholder at the bottom.
  ctx.fillStyle = '#f2994a';
  ctx.fillRect(WORLD.width / 2 - 32, WORLD.height - 80, 64, 48);

  ctx.fillStyle = '#2b2340';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`${Math.round(fps)} fps`, 8, 20);
}

const loop = createLoop({ update, render });

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) loop.stop();
  else loop.start();
});

resize();
loop.start();
