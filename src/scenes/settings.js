import { RESET_CONFIRM_TIME } from '../config.js';
import { clearHighScore } from '../core/storage.js';
import { WORLD } from '../core/viewport.js';
import { drawBackground, drawText } from '../render/draw.js';
import { drawButton } from '../ui/button.js';
import { BUTTONS } from '../ui/layout.js';

const TOGGLES = [
  { key: 'music', label: 'Music' },
  { key: 'effects', label: 'Sound effects' },
  { key: 'vibration', label: 'Vibration' },
];

export function createSettingsScene(app) {
  let confirmUntil = 0;
  let resetDone = false;

  const confirming = () => app.now() < confirmUntil;

  function onReset() {
    if (confirming()) {
      clearHighScore(app.storage);
      app.best = 0;
      confirmUntil = 0;
      resetDone = true;
    } else {
      confirmUntil = app.now() + RESET_CONFIRM_TIME * 1000;
      resetDone = false;
    }
  }

  return {
    enter() {
      confirmUntil = 0;
      resetDone = false;
      app.setMusicWanted(true);
    },
    pointerDown(x, y) {
      for (const { key } of TOGGLES) {
        if (app.pressed(BUTTONS[key], x, y)) {
          app.updateSettings({ [key]: !app.settings[key] });
          return;
        }
      }
      if (app.pressed(BUTTONS.reset, x, y)) onReset();
      else if (app.pressed(BUTTONS.back, x, y)) app.go('title');
    },
    keyDown(code) {
      if (code === 'Escape') app.go('title');
    },
    render(ctx) {
      drawBackground(ctx);
      const cx = WORLD.width / 2;
      drawText(ctx, 'Settings', cx, 80, { size: 36, bold: true });

      for (const { key, label } of TOGGLES) {
        drawButton(ctx, BUTTONS[key], { label: `${label}: ${app.settings[key] ? 'On' : 'Off'}` });
      }

      let resetLabel = 'Reset high score';
      if (confirming()) resetLabel = 'Tap again to confirm';
      else if (resetDone) resetLabel = 'High score reset';
      drawButton(ctx, BUTTONS.reset, { label: resetLabel, primary: confirming() });

      drawText(ctx, 'Credits', cx, 440, { size: 16, bold: true });
      drawText(ctx, 'Game by you. Art and sound credits', cx, 466, { size: 13 });
      drawText(ctx, 'are listed in CREDITS.md.', cx, 486, { size: 13 });

      drawButton(ctx, BUTTONS.back, { label: 'Back' });
    },
  };
}
