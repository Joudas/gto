// Shared canvas drawing in world units. Placeholder shapes until milestone 5 brings sprites.
import { CAT_SPRITE_SCALE, LEVEL } from '../config.js';
import { WORLD } from '../core/viewport.js';
import { MAX_LEVEL } from '../game/difficulty.js';
import { comboMultiplier } from '../game/game.js';
import { ITEM_TYPES } from '../game/items.js';
import { popupAlpha } from './effects.js';
import { CAT_SHEET, ITEM_SHEET, catAnimation, frameIndex, itemFrame, spriteImage } from './sprites.js';

export const COLORS = Object.freeze({
  background: '#fbe9d0',
  ink: '#2b2340',
  cat: '#f2994a',
  accent: '#eb5757',
  gold: '#f2c94c',
  white: '#ffffff',
});

export function drawText(ctx, text, x, y, { size = 18, bold = false, color = COLORS.ink, align = 'center' } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function drawBackground(ctx) {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
}

export function drawDim(ctx, alpha = 0.75) {
  ctx.fillStyle = `rgba(43, 35, 64, ${alpha})`;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
}

/**
 * Draws a cat animation frame with its feet on `bottom`, centred on `centerX`.
 * The sheet faces left; facing 1 mirrors it. Falls back to a box until the image loads.
 */
export function drawCatSprite(ctx, { centerX, bottom, facing = -1, animation, seconds, scale = CAT_SPRITE_SCALE }) {
  const image = spriteImage('cat');
  const size = CAT_SHEET.frameSize * scale;
  if (!image) {
    drawCat(ctx, centerX - size / 2, bottom - size * 0.75, size, size * 0.75);
    return;
  }
  const anim = CAT_SHEET.animations[animation];
  const frame = frameIndex(anim, seconds);
  const s = CAT_SHEET.frameSize;
  ctx.save();
  ctx.translate(Math.round(centerX), Math.round(bottom));
  if (facing === 1) ctx.scale(-1, 1);
  ctx.drawImage(image, frame * s, anim.row * s, s, s, -size / 2, -size, size, size);
  ctx.restore();
}

function drawItem(ctx, item) {
  const image = spriteImage('items');
  const spinning = item.angle !== 0;
  if (spinning) {
    ctx.save();
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
    ctx.rotate(item.angle);
    ctx.translate(-item.width / 2, -item.height / 2);
  }
  // Spinning items are drawn around their own origin; still ones keep pixel-snapped positions.
  const x = spinning ? 0 : Math.round(item.x);
  const y = spinning ? 0 : Math.round(item.y);
  if (!image) {
    ctx.fillStyle = ITEM_TYPES[item.type].color;
    ctx.fillRect(x, y, item.width, item.height);
  } else {
    const s = ITEM_SHEET.frameSize;
    ctx.drawImage(image, itemFrame(item.type) * s, 0, s, s, x, y, item.width, item.height);
  }
  if (spinning) ctx.restore();
}

/** Placeholder box cat, used only until the sprite sheet has loaded. */
export function drawCat(ctx, x, y, width, height) {
  ctx.fillStyle = COLORS.cat;
  ctx.fillRect(x, y, width, height);
  // Ears, so the placeholder reads as a cat.
  ctx.beginPath();
  ctx.moveTo(x + 4, y);
  ctx.lineTo(x + 14, y - 12);
  ctx.lineTo(x + 24, y);
  ctx.moveTo(x + width - 24, y);
  ctx.lineTo(x + width - 14, y - 12);
  ctx.lineTo(x + width - 4, y);
  ctx.fill();
}

export function drawHeart(ctx, x, y, size) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.6);
  ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.6);
  ctx.bezierCurveTo(x - s, y + s * 1.2, x, y + s * 1.6, x, y + s * 2);
  ctx.bezierCurveTo(x, y + s * 1.6, x + s, y + s * 1.2, x + s, y + s * 0.6);
  ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.6);
  ctx.fill();
}

/**
 * Items and the cat. The cat blinks while invulnerable.
 * `animationOverride` forces a cat animation (game over uses 'frighten').
 */
export function drawWorld(ctx, game, { animationOverride = null, seconds = game.elapsed } = {}) {
  drawBackground(ctx);
  for (const item of game.items) drawItem(ctx, item);

  const blinkHidden = game.invulnerable > 0 && Math.floor(game.invulnerable * 10) % 2 === 0;
  if (!blinkHidden || animationOverride) {
    const { cat } = game;
    drawCatSprite(ctx, {
      centerX: cat.x + cat.width / 2,
      bottom: cat.y + cat.height,
      facing: cat.facing,
      animation: animationOverride ?? catAnimation(cat, game),
      seconds,
    });
  }
  drawPopups(ctx, game.popups);
}

/** Floating "+10" style texts with a dark outline so they read on any background. */
function drawPopups(ctx, popups) {
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  for (const popup of popups) {
    ctx.globalAlpha = popupAlpha(popup);
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeText(popup.text, popup.x, popup.y);
    ctx.fillStyle = popup.text === '+1 life' ? COLORS.accent : COLORS.gold;
    ctx.fillText(popup.text, popup.x, popup.y);
  }
  ctx.globalAlpha = 1;
}

/** Score top-left, combo under it, hearts top-right next to the pause button. */
export function drawHud(ctx, game, pauseButton) {
  drawText(ctx, `Score: ${game.score}`, 12, 24, { size: 20, bold: true, align: 'left' });

  const multiplier = comboMultiplier(game.streak);
  let line = 50;
  if (multiplier > 1) {
    drawText(ctx, `Combo x${multiplier}`, 12, line, { size: 16, bold: true, color: COLORS.accent, align: 'left' });
    line += 22;
  }
  if (game.magnet > 0) {
    drawText(ctx, `Magnet ${Math.ceil(game.magnet)}s`, 12, line, { size: 14, align: 'left' });
  }

  ctx.fillStyle = COLORS.accent;
  for (let i = 0; i < game.lives; i++) drawHeart(ctx, pauseButton.x - 18 - i * 26, 22, 20);

  drawPauseButton(ctx, pauseButton);
}

/** Short "Level N" banner under the HUD that fades out. */
export function drawLevelBanner(ctx, game) {
  if (game.levelBanner <= 0) return;
  const text = game.level >= MAX_LEVEL ? 'Max level!' : `Level ${game.level}`;
  ctx.globalAlpha = Math.min(game.levelBanner / (LEVEL.bannerSeconds / 2), 1);
  drawText(ctx, text, WORLD.width / 2, 110, { size: 24, bold: true, color: COLORS.accent });
  ctx.globalAlpha = 1;
}

export function drawPauseButton(ctx, { x, y, width, height }) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 2 - 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(x + width / 2 - 8, y + height / 2 - 9, 5, 18);
  ctx.fillRect(x + width / 2 + 3, y + height / 2 - 9, 5, 18);
}

export function drawGear(ctx, { x, y, width, height }) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  ctx.fillStyle = COLORS.ink;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillRect(-3, -15, 6, 8);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.background;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}
