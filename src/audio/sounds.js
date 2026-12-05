// Sound effects as synth recipes (chiptune style, like jsfxr output).
// Each tone: oscillator `wave`, pitch slides `from` -> `to` Hz over `duration`
// seconds, starting `start` seconds after the sound begins, at `volume` (0-1).
// `vary: true` adds a random ±5% pitch so frequent sounds don't get annoying.

const tone = (wave, from, to, start, duration, volume) => ({ wave, from, to, start, duration, volume });

export const SOUNDS = Object.freeze({
  // Fish caught: short rising pop.
  catch: { vary: true, tones: [tone('square', 520, 880, 0, 0.07, 0.35)] },

  // Golden fish: sparkly arpeggio.
  goldenCatch: {
    tones: [
      tone('square', 1047, 1047, 0, 0.07, 0.3),
      tone('square', 1319, 1319, 0.06, 0.07, 0.3),
      tone('square', 1568, 1568, 0.12, 0.07, 0.3),
      tone('triangle', 2093, 2093, 0.18, 0.2, 0.35),
    ],
  },

  // Combo multiplier went up: quick rising blip.
  comboUp: {
    tones: [tone('square', 660, 990, 0, 0.06, 0.25), tone('square', 990, 1480, 0.06, 0.08, 0.25)],
  },

  // Bad item: cartoon boing, then a meow (rise then fall).
  hurt: {
    tones: [
      tone('triangle', 300, 90, 0, 0.22, 0.6),
      tone('sawtooth', 620, 980, 0.2, 0.12, 0.18),
      tone('sawtooth', 980, 520, 0.32, 0.22, 0.18),
    ],
  },

  // Yarn ball or milk bowl: happy jingle, about 0.5 s.
  powerUp: {
    tones: [
      tone('square', 523, 523, 0, 0.1, 0.25),
      tone('square', 659, 659, 0.1, 0.1, 0.25),
      tone('square', 784, 784, 0.2, 0.1, 0.25),
      tone('square', 1047, 1047, 0.3, 0.2, 0.3),
    ],
  },

  // Down to the last life: two warning beeps.
  lowLife: {
    tones: [tone('square', 440, 440, 0, 0.12, 0.25), tone('square', 330, 330, 0.16, 0.18, 0.25)],
  },

  // Run ended: sad falling phrase, about 1.5 s.
  gameOver: {
    tones: [
      tone('triangle', 392, 392, 0, 0.3, 0.45),
      tone('triangle', 370, 370, 0.32, 0.3, 0.45),
      tone('triangle', 349, 349, 0.64, 0.3, 0.45),
      tone('triangle', 330, 262, 0.96, 0.6, 0.45),
    ],
  },

  // Any button: soft tick.
  click: { tones: [tone('square', 1200, 900, 0, 0.03, 0.15)] },

  // Best score beaten: short fanfare, about 1 s.
  newRecord: {
    tones: [
      tone('square', 523, 523, 0, 0.12, 0.3),
      tone('square', 523, 523, 0.14, 0.12, 0.3),
      tone('square', 523, 523, 0.28, 0.12, 0.3),
      tone('square', 784, 784, 0.42, 0.5, 0.35),
      tone('triangle', 392, 392, 0.42, 0.5, 0.3),
    ],
  },
});
