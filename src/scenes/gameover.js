import { GAME_OVER_INPUT_DELAY } from '../config.js';
import { saveHighScore } from '../core/storage.js';
import { WORLD } from '../core/viewport.js';
import { COLORS, drawDim, drawText, drawWorld } from '../render/draw.js';
import { drawButton } from '../ui/button.js';
import { BUTTONS } from '../ui/layout.js';

export function createGameOverScene(app) {
  let enteredAt = 0;

  const ready = () => app.now() - enteredAt >= GAME_OVER_INPUT_DELAY * 1000;
  const playAgain = () => app.go('play', { newGame: true });

  return {
    enter() {
      enteredAt = app.now();
      app.newRecord = saveHighScore(app.storage, app.game.score);
      app.best = Math.max(app.best, app.game.score);
      app.setMusicWanted(false);
      // A new record gets the fanfare instead of the sad phrase (together they clash).
      app.sound(app.newRecord ? 'newRecord' : 'gameOver');
    },
    pointerDown(x, y) {
      if (!ready()) return;
      if (app.pressed(BUTTONS.playAgain, x, y)) playAgain();
      else if (app.pressed(BUTTONS.menu, x, y)) app.go('title');
    },
    keyDown(code) {
      if (!ready()) return;
      if (code === 'Space' || code === 'Enter') playAgain();
      else if (code === 'Escape') app.go('title');
    },
    render(ctx) {
      drawWorld(ctx, app.game, { animationOverride: 'frighten', seconds: (app.now() - enteredAt) / 1000 });
      drawDim(ctx);
      const cx = WORLD.width / 2;
      drawText(ctx, 'Game over', cx, 190, { size: 40, bold: true, color: COLORS.white });
      drawText(ctx, `Score: ${app.game.score}`, cx, 260, { size: 28, bold: true, color: COLORS.white });
      drawText(ctx, `Best: ${app.best}`, cx, 300, { size: 20, color: COLORS.white });
      if (app.newRecord) drawText(ctx, 'New record!', cx, 350, { size: 24, bold: true, color: COLORS.gold });
      drawButton(ctx, BUTTONS.playAgain, { label: 'Play again', primary: true, fontSize: 24 });
      drawButton(ctx, BUTTONS.menu, { label: 'Menu' });
    },
  };
}
