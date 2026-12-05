// Fixed-order game loop: update(dt) then render() once per animation frame.

/** Longest frame step in seconds. Longer gaps (background tab, debugger) are clamped. */
export const MAX_DT = 0.05;

/** Seconds elapsed between two frame timestamps (ms), clamped to [0, MAX_DT]. */
export function computeDt(prevMs, nowMs) {
  const dt = (nowMs - prevMs) / 1000;
  return Math.min(Math.max(dt, 0), MAX_DT);
}

/**
 * Creates a start/stop loop.
 * `raf` and `caf` default to the browser's requestAnimationFrame pair and are injectable for tests.
 */
export function createLoop({
  update,
  render,
  raf = (cb) => requestAnimationFrame(cb),
  caf = (id) => cancelAnimationFrame(id),
}) {
  let frameId = null;
  let lastTime = null;

  const frame = (now) => {
    const dt = lastTime === null ? 0 : computeDt(lastTime, now);
    lastTime = now;
    update(dt);
    render();
    if (frameId !== null) frameId = raf(frame);
  };

  return {
    get running() {
      return frameId !== null;
    },
    start() {
      if (frameId !== null) return;
      lastTime = null; // a restart must not count the paused time
      frameId = raf(frame);
    },
    stop() {
      if (frameId === null) return;
      caf(frameId);
      frameId = null;
    },
  };
}
