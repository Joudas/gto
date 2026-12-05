import { WORLD } from '../core/viewport.js';
import { COLORS, drawBackground, drawCat, drawGear, drawText } from '../render/draw.js';
import { drawButton, hitTest } from '../ui/button.js';
import { BUTTONS } from '../ui/layout.js';

export function createTitleScene(app) {
  const startRun = () => app.go('play', { newGame: true });

  return {
    pointerDown(x, y) {
      if (hitTest(BUTTONS.play, x, y)) startRun();
      else if (hitTest(BUTTONS.settings, x, y)) app.go('settings');
    },
    keyDown(code) {
      if (code === 'Space' || code === 'Enter') startRun();
    },
    render(ctx) {
      drawBackground(ctx);
      drawText(ctx, 'Cat Catch', WORLD.width / 2, 150, { size: 48, bold: true });
      drawText(ctx, 'Catch the fish, dodge the cucumbers', WORLD.width / 2, 196, { size: 15 });

      // Idle animation: the cat bobs gently.
      const bob = Math.sin(app.now() / 300) * 5;
      drawCat(ctx, WORLD.width / 2 - 48, 280 + bob, 96, 72);

      drawButton(ctx, BUTTONS.play, { label: 'Play', primary: true, fontSize: 28 });
      drawText(ctx, `Best: ${app.best}`, WORLD.width / 2, 530, { size: 18, bold: true, color: COLORS.ink });
      drawGear(ctx, BUTTONS.settings);
    },
  };
}
