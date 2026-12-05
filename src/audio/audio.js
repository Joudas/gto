// Web Audio synth: plays the SOUNDS recipes and loops the MUSIC tune.
// Browsers block audio until a user gesture, so nothing is created before unlock().
import { MUSIC, midiToHz } from './music.js';
import { SOUNDS } from './sounds.js';

const PITCH_VARIATION = 0.05;
/** How far ahead (seconds) music notes are scheduled on each update. */
const LOOKAHEAD = 0.2;
const SILENT = 0.0001;

/**
 * @param {object} options
 * @param {typeof AudioContext | undefined} options.AudioContextClass
 * @param {() => number} [options.rng]
 */
export function createAudio({ AudioContextClass, rng = Math.random }) {
  let ctx = null;
  let effectsBus = null;
  let musicBus = null;
  let effectsEnabled = true;
  let musicPlaying = false;
  let nextStepTime = 0;
  let step = 0;

  function playTone(bus, { wave, from, to, start, duration, volume }, at, pitch = 1) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const begin = at + start;
    const end = begin + duration;

    osc.type = wave;
    osc.frequency.setValueAtTime(from * pitch, begin);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to * pitch, end);

    // Short attack and exponential release avoid clicks.
    gain.gain.setValueAtTime(SILENT, begin);
    gain.gain.linearRampToValueAtTime(volume, begin + Math.min(0.01, duration / 4));
    gain.gain.exponentialRampToValueAtTime(SILENT, end);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(begin);
    osc.stop(end + 0.02);
  }

  function scheduleMusic() {
    // After a long gap (hidden tab), skip missed notes instead of playing them in one burst.
    if (nextStepTime < ctx.currentTime) nextStepTime = ctx.currentTime + 0.05;
    while (nextStepTime < ctx.currentTime + LOOKAHEAD) {
      for (const track of ['lead', 'bass']) {
        const note = MUSIC[track].at(step);
        if (note === null) continue;
        const voice = MUSIC.voices[track];
        const hz = midiToHz(note);
        const duration = MUSIC.stepSeconds * voice.gate;
        playTone(musicBus, { wave: voice.wave, from: hz, to: hz, start: 0, duration, volume: voice.volume }, nextStepTime);
      }
      step = (step + 1) % MUSIC.lead.length;
      nextStepTime += MUSIC.stepSeconds;
    }
  }

  return {
    get unlocked() {
      return ctx !== null;
    },

    /** Call from a user gesture (tap, key). Safe to call many times. */
    unlock() {
      if (!AudioContextClass) return;
      if (!ctx) {
        ctx = new AudioContextClass();
        effectsBus = ctx.createGain();
        effectsBus.gain.value = 0.6;
        effectsBus.connect(ctx.destination);
        musicBus = ctx.createGain();
        musicBus.gain.value = 0.35;
        musicBus.connect(ctx.destination);
      }
      if (ctx.state !== 'running') ctx.resume();
    },

    play(name) {
      const sound = SOUNDS[name];
      if (!ctx || !effectsEnabled || !sound) return;
      const pitch = sound.vary ? 1 + (rng() * 2 - 1) * PITCH_VARIATION : 1;
      for (const t of sound.tones) playTone(effectsBus, t, ctx.currentTime, pitch);
    },

    setEffectsEnabled(on) {
      effectsEnabled = on;
    },

    setMusicPlaying(on) {
      if (on && !musicPlaying && ctx) {
        step = 0;
        nextStepTime = ctx.currentTime + 0.05;
      }
      musicPlaying = on;
    },

    /** Call once per frame: keeps music notes scheduled ahead. */
    update() {
      if (!ctx || !musicPlaying) return;
      scheduleMusic();
    },
  };
}
