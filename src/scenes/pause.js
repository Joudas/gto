import { WORLD } from '../core/viewport.js';
import { COLORS, drawDim, drawHud, drawText, drawWorld } from '../render/draw.js';
import { drawButton } from '../ui/button.js';
import { BUTTONS } from '../ui/layout.js';

const RESUME_KEYS = new Set(['KeyP', 'Escape', 'Space']);

export function createPauseScene(app) {
  const resume = () => app.go('play');

  return {
    enter() {
      app.setMusicWanted(false);
    },
    pointerDown(x, y) {
      if (app.pressed(BUTTONS.resume, x, y)) resume();
      else if (app.pressed(BUTTONS.quit, x, y)) app.go('title');
    },
    keyDown(code) {
      if (RESUME_KEYS.has(code)) resume();
    },
    render(ctx) {
      drawWorld(ctx, app.game);
      drawHud(ctx, app.game, BUTTONS.pause);
      drawDim(ctx);
      drawText(ctx, 'Paused', WORLD.width / 2, 220, { size: 40, bold: true, color: COLORS.white });
      drawButton(ctx, BUTTONS.resume, { label: 'Resume', primary: true, fontSize: 24 });
      drawButton(ctx, BUTTONS.quit, { label: 'Quit' });
    },
  };
}
