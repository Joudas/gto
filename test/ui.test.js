import { describe, it, expect } from 'vitest';
import { hitTest } from '../src/ui/button.js';
import { BUTTONS } from '../src/ui/layout.js';
import { WORLD } from '../src/core/viewport.js';

describe('hitTest', () => {
  const button = { x: 10, y: 20, width: 100, height: 50 };

  it('hits inside the button', () => {
    expect(hitTest(button, 10, 20)).toBe(true);
    expect(hitTest(button, 60, 45)).toBe(true);
  });

  it('misses outside the button and on its far edges', () => {
    expect(hitTest(button, 9, 30)).toBe(false);
    expect(hitTest(button, 110, 30)).toBe(false);
    expect(hitTest(button, 50, 70)).toBe(false);
  });
});

describe('button layout', () => {
  it('gives every button at least a 44 x 44 px touch target', () => {
    for (const [name, b] of Object.entries(BUTTONS)) {
      expect([name, b.width >= 44 && b.height >= 44]).toEqual([name, true]);
    }
  });

  it('keeps every button inside the world', () => {
    for (const [name, b] of Object.entries(BUTTONS)) {
      const inside = b.x >= 0 && b.y >= 0 && b.x + b.width <= WORLD.width && b.y + b.height <= WORLD.height;
      expect([name, inside]).toEqual([name, true]);
    }
  });

  it('puts the pause button in the top corner', () => {
    expect(BUTTONS.pause.x + BUTTONS.pause.width).toBeGreaterThan(WORLD.width - 24);
    expect(BUTTONS.pause.y).toBeLessThan(24);
  });

  it('puts the Play button in the lower half, where thumbs reach', () => {
    expect(BUTTONS.play.y).toBeGreaterThan(WORLD.height / 2);
  });
});
