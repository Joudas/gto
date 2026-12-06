import { HINT_TIME } from '../config.js';
import { WORLD } from '../core/viewport.js';
import { createGame, drainEvents, updateGame } from '../game/game.js';
import { COLORS, drawHud, drawLevelBanner, drawText, drawWorld } from '../render/draw.js';
import { shakeOffset } from '../render/effects.js';
import { BUTTONS } from '../ui/layout.js';

const HURT_VIBRATION_MS = 50;

export function createPlayScene(app) {
  let hintLeft = 0;

  const pause = () => app.go('pause');

  return {
    get hintVisible() {
      return hintLeft > 0;
    },
    enter({ newGame = false } = {}) {
      if (newGame || !app.game || app.game.over) {
        app.game = createGame({ rng: app.rng });
        hintLeft = app.settings.seenHint ? 0 : HINT_TIME;
      }
      app.setMusicWanted(true);
    },
    update(dt) {
      updateGame(app.game, dt, app.input);
      for (const event of drainEvents(app.game)) {
        app.sound(event);
        if (event === 'hurt') app.vibrate(HURT_VIBRATION_MS);
      }
      if (hintLeft > 0) {
        hintLeft = Math.max(hintLeft - dt, 0);
        if (hintLeft === 0) app.updateSettings({ seenHint: true });
      }
      if (app.game.over) app.go('gameover');
    },
    pointerDown(x, y) {
      if (app.pressed(BUTTONS.pause, x, y)) pause();
    },
    keyDown(code) {
      if (code === 'KeyP' || code === 'Escape') pause();
    },
    render(ctx) {
      // Shake only the world; the HUD stays still so it remains readable.
      const offset = shakeOffset(app.game.shake, app.game.elapsed);
      ctx.save();
      ctx.translate(offset.x, offset.y);
      drawWorld(ctx, app.game);
      ctx.restore();
      drawHud(ctx, app.game, BUTTONS.pause);
      drawLevelBanner(ctx, app.game);
      if (hintLeft > 0) {
        ctx.fillStyle = 'rgba(43, 35, 64, 0.8)';
        ctx.fillRect(20, 250, WORLD.width - 40, 90);
        drawText(ctx, 'Drag to move.', WORLD.width / 2, 280, { size: 20, bold: true, color: COLORS.white });
        drawText(ctx, 'Catch fish, avoid cucumbers!', WORLD.width / 2, 312, { size: 18, color: COLORS.white });
      }
    },
  };
}
