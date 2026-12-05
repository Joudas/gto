import { describe, it, expect, beforeEach } from 'vitest';
import { createInput } from '../src/core/input.js';

const pointer = (type, clientX, clientY = 0) => Object.assign(new Event(type), { clientX, clientY });
const key = (type, code) => Object.assign(new Event(type), { code });

describe('createInput', () => {
  let element;
  let keyTarget;
  let input;

  beforeEach(() => {
    element = new EventTarget();
    keyTarget = new EventTarget();
    // Screen x maps to world x at half scale, to prove the conversion is applied.
    input = createInput({ element, keyTarget, toWorld: (x, y) => ({ x: x / 2, y: y / 2 }) });
  });

  it('starts with no target and no key direction', () => {
    expect(input.targetX).toBeNull();
    expect(input.keyDir).toBe(0);
  });

  it('turns pointerdown and pointermove into a world-space target x', () => {
    element.dispatchEvent(pointer('pointerdown', 200));
    expect(input.targetX).toBe(100);
    element.dispatchEvent(pointer('pointermove', 400));
    expect(input.targetX).toBe(200);
  });

  it('maps arrow keys and A / D to a direction', () => {
    keyTarget.dispatchEvent(key('keydown', 'ArrowLeft'));
    expect(input.keyDir).toBe(-1);
    keyTarget.dispatchEvent(key('keyup', 'ArrowLeft'));
    keyTarget.dispatchEvent(key('keydown', 'KeyD'));
    expect(input.keyDir).toBe(1);
    keyTarget.dispatchEvent(key('keydown', 'KeyA'));
    expect(input.keyDir).toBe(0); // both held cancel out
  });

  it('ignores unrelated keys', () => {
    keyTarget.dispatchEvent(key('keydown', 'KeyQ'));
    expect(input.keyDir).toBe(0);
  });

  it('lets the keyboard take over from a previous pointer target', () => {
    element.dispatchEvent(pointer('pointerdown', 200));
    keyTarget.dispatchEvent(key('keydown', 'ArrowRight'));
    expect(input.targetX).toBeNull();
  });

  it('releases all keys when the window loses focus', () => {
    keyTarget.dispatchEvent(key('keydown', 'ArrowRight'));
    keyTarget.dispatchEvent(new Event('blur'));
    expect(input.keyDir).toBe(0);
  });

  it('stops listening after dispose()', () => {
    input.dispose();
    element.dispatchEvent(pointer('pointerdown', 200));
    keyTarget.dispatchEvent(key('keydown', 'ArrowLeft'));
    expect(input.targetX).toBeNull();
    expect(input.keyDir).toBe(0);
  });
});
