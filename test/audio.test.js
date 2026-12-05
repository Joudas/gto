import { describe, it, expect, beforeEach } from 'vitest';
import { createAudio } from '../src/audio/audio.js';
import { SOUNDS } from '../src/audio/sounds.js';
import { MUSIC, midiToHz } from '../src/audio/music.js';

/** Minimal Web Audio stand-in that records the oscillators it starts. */
class FakeAudioContext {
  constructor() {
    this.state = 'suspended';
    this.currentTime = 0;
    this.destination = {};
    this.started = [];
    FakeAudioContext.last = this;
  }
  resume() {
    this.state = 'running';
    return Promise.resolve();
  }
  createGain() {
    const param = { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
    return { gain: param, connect() {} };
  }
  createOscillator() {
    const ctx = this;
    const osc = {
      type: 'sine',
      frequency: {
        value: 0,
        setValueAtTime(v, t) {
          if (osc.firstFrequency === undefined) osc.firstFrequency = v;
          osc.firstTime ??= t;
        },
        exponentialRampToValueAtTime() {},
      },
      connect() {},
      start(t) {
        ctx.started.push(osc);
        osc.startTime = t;
      },
      stop() {},
    };
    return osc;
  }
}

describe('sound list', () => {
  it('defines the 9 sound effects from the design doc', () => {
    expect(Object.keys(SOUNDS).sort()).toEqual(
      ['catch', 'goldenCatch', 'comboUp', 'hurt', 'powerUp', 'lowLife', 'gameOver', 'click', 'newRecord'].sort(),
    );
  });

  it('gives every sound at least one valid tone', () => {
    for (const [name, sound] of Object.entries(SOUNDS)) {
      expect([name, sound.tones.length > 0]).toEqual([name, true]);
      for (const tone of sound.tones) {
        expect(['square', 'triangle', 'sawtooth', 'sine']).toContain(tone.wave);
        expect(tone.from).toBeGreaterThan(0);
        expect(tone.to).toBeGreaterThan(0);
        expect(tone.duration).toBeGreaterThan(0);
        expect(tone.volume).toBeGreaterThan(0);
        expect(tone.volume).toBeLessThanOrEqual(1);
      }
    }
  });

  it('only varies the pitch of the repeated catch sound', () => {
    expect(SOUNDS.catch.vary).toBe(true);
    expect(Object.entries(SOUNDS).filter(([, s]) => s.vary).map(([n]) => n)).toEqual(['catch']);
  });
});

describe('music data', () => {
  it('has lead and bass tracks of the same length', () => {
    expect(MUSIC.lead.length).toBe(MUSIC.bass.length);
    expect(MUSIC.lead.length).toBeGreaterThan(0);
    expect(MUSIC.stepSeconds).toBeGreaterThan(0);
  });

  it('converts MIDI notes to hertz', () => {
    expect(midiToHz(69)).toBeCloseTo(440);
    expect(midiToHz(81)).toBeCloseTo(880);
  });
});

describe('createAudio', () => {
  let audio;

  beforeEach(() => {
    FakeAudioContext.last = undefined;
    audio = createAudio({ AudioContextClass: FakeAudioContext, rng: () => 0.5 });
  });

  it('stays silent until unlocked by a user gesture', () => {
    audio.play('click');
    expect(FakeAudioContext.last).toBeUndefined();
  });

  it('creates and resumes the audio context on unlock', () => {
    audio.unlock();
    expect(FakeAudioContext.last.state).toBe('running');
    audio.unlock(); // a second unlock reuses the same context
    expect(audio.unlocked).toBe(true);
  });

  it('plays one oscillator per tone after unlock', () => {
    audio.unlock();
    audio.play('hurt');
    expect(FakeAudioContext.last.started).toHaveLength(SOUNDS.hurt.tones.length);
  });

  it('ignores unknown sound names', () => {
    audio.unlock();
    expect(() => audio.play('nope')).not.toThrow();
    expect(FakeAudioContext.last.started).toHaveLength(0);
  });

  it('respects the effects toggle', () => {
    audio.unlock();
    audio.setEffectsEnabled(false);
    audio.play('click');
    expect(FakeAudioContext.last.started).toHaveLength(0);
    audio.setEffectsEnabled(true);
    audio.play('click');
    expect(FakeAudioContext.last.started.length).toBeGreaterThan(0);
  });

  it('varies the catch pitch by at most 5%', () => {
    const low = createAudio({ AudioContextClass: FakeAudioContext, rng: () => 0 });
    low.unlock();
    low.play('catch');
    const lowHz = FakeAudioContext.last.started[0].firstFrequency;

    const high = createAudio({ AudioContextClass: FakeAudioContext, rng: () => 0.999 });
    high.unlock();
    high.play('catch');
    const highHz = FakeAudioContext.last.started[0].firstFrequency;

    const base = SOUNDS.catch.tones[0].from;
    expect(lowHz).toBeCloseTo(base * 0.95, 0);
    expect(highHz).toBeCloseTo(base * 1.05, 0);
  });

  it('schedules music notes ahead while music is on, and stops when off', () => {
    audio.unlock();
    const ctx = FakeAudioContext.last;
    audio.setMusicPlaying(true);
    audio.update();
    const scheduled = ctx.started.length;
    expect(scheduled).toBeGreaterThan(0);

    ctx.currentTime += 2;
    audio.update();
    expect(ctx.started.length).toBeGreaterThan(scheduled);

    audio.setMusicPlaying(false);
    const stopped = ctx.started.length;
    ctx.currentTime += 2;
    audio.update();
    expect(ctx.started.length).toBe(stopped);
  });

  it('skips missed notes after a long gap instead of playing them all at once', () => {
    audio.unlock();
    const ctx = FakeAudioContext.last;
    audio.setMusicPlaying(true);
    audio.update();
    const before = ctx.started.length;
    ctx.currentTime += 60; // tab was hidden for a minute
    audio.update();
    // Only the notes inside the lookahead window: a couple of steps, two tracks.
    expect(ctx.started.length - before).toBeLessThanOrEqual(6);
  });

  it('does nothing when Web Audio is not available', () => {
    const silent = createAudio({ AudioContextClass: undefined });
    expect(() => {
      silent.unlock();
      silent.play('click');
      silent.setMusicPlaying(true);
      silent.update();
    }).not.toThrow();
  });
});
