// Looping background tune: an upbeat chiptune in C major.
// One step = one eighth note; `null` is a rest. Notes are MIDI numbers (60 = middle C).

export function midiToHz(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

const BPM = 132;

export const MUSIC = Object.freeze({
  stepSeconds: 60 / BPM / 2,
  /** Sound of each track. `gate` = fraction of the step the note sounds. */
  voices: Object.freeze({
    lead: Object.freeze({ wave: 'square', volume: 0.12, gate: 0.9 }),
    bass: Object.freeze({ wave: 'triangle', volume: 0.3, gate: 0.95 }),
  }),
  // 32 steps = 4 bars, about 7.3 s per loop.
  // prettier-ignore
  lead: Object.freeze([
    72, 76, 79, 76,   81, 79, 76, 72,   74, 77, 81, 77,   79, null, 76, null,
    72, 76, 79, 84,   83, 79, 76, 79,   81, 77, 74, 77,   76, 74, 72, null,
  ]),
  // prettier-ignore
  bass: Object.freeze([
    48, null, 48, null,   45, null, 45, null,   41, null, 41, null,   43, null, 43, null,
    48, null, 48, null,   45, null, 45, null,   41, null, 43, null,   48, null, null, null,
  ]),
});
