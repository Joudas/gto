import { describe, it, expect } from 'vitest';
import { computeDt, createLoop, MAX_DT } from '../src/core/loop.js';

describe('computeDt', () => {
  it('converts milliseconds between frames to seconds', () => {
    expect(computeDt(1000, 1016)).toBeCloseTo(0.016);
  });

  it('clamps long gaps to MAX_DT so a background tab does not make items jump', () => {
    expect(MAX_DT).toBe(0.05);
    expect(computeDt(0, 5000)).toBe(MAX_DT);
  });

  it('never returns a negative dt', () => {
    expect(computeDt(1000, 990)).toBe(0);
  });
});

function fakeRaf() {
  const queue = [];
  return {
    raf: (cb) => queue.push(cb),
    caf: () => queue.splice(0, queue.length),
    tick: (time) => {
      const cbs = queue.splice(0, queue.length);
      cbs.forEach((cb) => cb(time));
    },
    pending: () => queue.length,
  };
}

describe('createLoop', () => {
  it('calls update(dt) then render() on every frame', () => {
    const calls = [];
    const timer = fakeRaf();
    const loop = createLoop({
      update: (dt) => calls.push(['update', dt]),
      render: () => calls.push(['render']),
      raf: timer.raf,
      caf: timer.caf,
    });

    loop.start();
    timer.tick(1000); // first frame only records the start time
    timer.tick(1020);
    timer.tick(1040);

    expect(calls).toEqual([
      ['update', 0],
      ['render'],
      ['update', expect.closeTo(0.02)],
      ['render'],
      ['update', expect.closeTo(0.02)],
      ['render'],
    ]);
  });

  it('stops scheduling frames after stop()', () => {
    const timer = fakeRaf();
    let updates = 0;
    const loop = createLoop({ update: () => updates++, render: () => {}, raf: timer.raf, caf: timer.caf });

    loop.start();
    timer.tick(0);
    loop.stop();
    timer.tick(16);

    expect(updates).toBe(1);
    expect(timer.pending()).toBe(0);
    expect(loop.running).toBe(false);
  });

  it('resets timing on restart so the pause gap is not counted', () => {
    const timer = fakeRaf();
    const dts = [];
    const loop = createLoop({ update: (dt) => dts.push(dt), render: () => {}, raf: timer.raf, caf: timer.caf });

    loop.start();
    timer.tick(0);
    loop.stop();
    loop.start();
    timer.tick(10000);

    expect(dts).toEqual([0, 0]);
  });
});
