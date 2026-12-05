// Button positions in the 360 x 640 world. Every touch target is at least 44 x 44.

const centred = (y, width, height) => ({ x: (360 - width) / 2, y, width, height });

export const BUTTONS = Object.freeze({
  // Title
  play: centred(420, 220, 68),
  settings: { x: 300, y: 12, width: 48, height: 48 },
  // Play HUD
  pause: { x: 304, y: 8, width: 48, height: 48 },
  // Pause
  resume: centred(300, 220, 60),
  quit: centred(380, 220, 52),
  // Game over
  playAgain: centred(420, 220, 64),
  menu: centred(500, 220, 52),
  // Settings
  music: centred(140, 280, 52),
  effects: centred(204, 280, 52),
  vibration: centred(268, 280, 52),
  reset: centred(352, 280, 52),
  back: centred(548, 220, 52),
});
