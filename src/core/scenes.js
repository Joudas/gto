// Tiny scene manager: one active scene at a time.
// A scene may implement enter(params), exit(), update(dt), render(ctx),
// pointerDown(x, y) and keyDown(code); every hook is optional.

export function createSceneManager(scenes) {
  let current = null;
  let currentName = null;

  return {
    get name() {
      return currentName;
    },
    go(name, params = {}) {
      const next = scenes[name];
      if (!next) throw new Error(`Unknown scene: ${name}`);
      current?.exit?.();
      current = next;
      currentName = name;
      next.enter?.(params);
    },
    update(dt) {
      current?.update?.(dt);
    },
    render(ctx) {
      current?.render?.(ctx);
    },
    pointerDown(x, y) {
      current?.pointerDown?.(x, y);
    },
    keyDown(code) {
      current?.keyDown?.(code);
    },
  };
}
