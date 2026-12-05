import { describe, it, expect } from 'vitest';
import { shakeOffset, popupAlpha } from '../src/render/effects.js';
import { POPUP, SHAKE } from '../src/config.js';

describe('shakeOffset', () => {
  it('is zero when there is no shake', () => {
    expect(shakeOffset(0, 1.23)).toEqual({ x: 0, y: 0 });
  });

  it('never exceeds the shake magnitude', () => {
    for (let t = 0; t < 2; t += 0.013) {
      const { x, y } = shakeOffset(SHAKE.duration, t);
      expect(Math.abs(x)).toBeLessThanOrEqual(SHAKE.magnitude);
      expect(Math.abs(y)).toBeLessThanOrEqual(SHAKE.magnitude);
    }
  });

  it('gets weaker as the shake wears off', () => {
    const strongest = (remaining) => {
      let max = 0;
      for (let t = 0; t < 1; t += 0.01) max = Math.max(max, Math.abs(shakeOffset(remaining, t).x));
      return max;
    };
    expect(strongest(SHAKE.duration * 0.2)).toBeLessThan(strongest(SHAKE.duration));
  });
});

describe('popupAlpha', () => {
  it('starts opaque and fades to transparent at the end of its life', () => {
    expect(popupAlpha({ age: 0 })).toBe(1);
    expect(popupAlpha({ age: POPUP.duration })).toBe(0);
    expect(popupAlpha({ age: POPUP.duration * 0.9 })).toBeLessThan(1);
  });
});
