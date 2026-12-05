import { WORLD } from '../core/viewport.js';
import { COLORS, drawBackground, drawCatSprite, drawGear, drawText } from '../render/draw.js';
import { drawButton } from '../ui/button.js';
import { BUTTONS } from '../ui/layout.js';

export function createTitleScene(app) {
  const startRun = () => app.go('play', { newGame: true });

  return {
    enter() {
      app.setMusicWanted(true);
    },
    pointerDown(x, y) {
      if (app.pressed(BUTTONS.play, x, y)) startRun();
      else if (app.pressed(BUTTONS.settings, x, y)) app.go('settings');
    },
    keyDown(code) {
      if (code === 'Space' || code === 'Enter') startRun();
    },
    render(ctx) {
      drawBackground(ctx);
      drawText(ctx, 'Cat Catch', WORLD.width / 2, 150, { size: 48, bold: true });
      drawText(ctx, 'Catch the fish, dodge the cucumbers', WORLD.width / 2, 196, { size: 15 });

      // Idle animation: the cat naps.
      drawCatSprite(ctx, { centerX: WORLD.width / 2, bottom: 380, animation: 'sleep', seconds: app.now() / 1000, scale: 9 });

      drawButton(ctx, BUTTONS.play, { label: 'Play', primary: true, fontSize: 28 });
      drawText(ctx, `Best: ${app.best}`, WORLD.width / 2, 530, { size: 18, bold: true, color: COLORS.ink });
      drawGear(ctx, BUTTONS.settings);
    },
  };
}
