import { describe, it, expect } from 'vitest';
import { fitViewport, WORLD, MAX_PIXEL_RATIO } from '../src/core/viewport.js';

describe('fitViewport', () => {
  it('uses a fixed 360 x 640 logical world', () => {
    expect(WORLD).toEqual({ width: 360, height: 640 });
  });

  it('fills a screen with the same aspect ratio exactly', () => {
    const v = fitViewport(720, 1280, 1);
    expect(v).toMatchObject({ cssWidth: 720, cssHeight: 1280, offsetX: 0, offsetY: 0 });
  });

  it('letterboxes a wide screen with bars on the sides', () => {
    const v = fitViewport(1920, 1080, 1);
    expect(v.cssHeight).toBe(1080);
    expect(v.cssWidth).toBeCloseTo(607.5);
    expect(v.offsetX).toBeCloseTo((1920 - 607.5) / 2);
    expect(v.offsetY).toBe(0);
  });

  it('letterboxes a tall narrow screen with bars on top and bottom', () => {
    const v = fitViewport(360, 900, 1);
    expect(v.cssWidth).toBe(360);
    expect(v.cssHeight).toBe(640);
    expect(v.offsetY).toBe(130);
  });

  it('multiplies the backing size by devicePixelRatio', () => {
    const v = fitViewport(360, 640, 2);
    expect(v.backingWidth).toBe(720);
    expect(v.backingHeight).toBe(1280);
    expect(v.renderScale).toBe(2);
  });

  it('caps devicePixelRatio at 2 for performance', () => {
    expect(MAX_PIXEL_RATIO).toBe(2);
    const v = fitViewport(360, 640, 3);
    expect(v.pixelRatio).toBe(2);
    expect(v.backingWidth).toBe(720);
  });

  it('converts a screen point to world coordinates', () => {
    const v = fitViewport(1920, 1080, 1);
    const centre = v.toWorld(1920 / 2, 1080 / 2);
    expect(centre.x).toBeCloseTo(180);
    expect(centre.y).toBeCloseTo(320);
  });
});
