// Turns pointer and keyboard events into one device-agnostic intent:
// a world-space target x (pointer) or a key direction (-1, 0, 1).

const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);

/**
 * @param {object} options
 * @param {EventTarget} options.element   receives pointer events (the canvas)
 * @param {EventTarget} options.keyTarget receives key and blur events (window)
 * @param {(clientX: number, clientY: number) => {x: number, y: number}} options.toWorld
 */
export function createInput({ element, keyTarget, toWorld }) {
  let targetX = null;
  const held = new Set();

  const onPointer = (event) => {
    targetX = toWorld(event.clientX, event.clientY).x;
  };

  const onKeyDown = (event) => {
    if (!LEFT_KEYS.has(event.code) && !RIGHT_KEYS.has(event.code)) return;
    held.add(event.code);
    targetX = null; // keyboard takes over from the pointer
  };

  const onKeyUp = (event) => held.delete(event.code);
  const onBlur = () => held.clear();

  element.addEventListener('pointerdown', onPointer);
  element.addEventListener('pointermove', onPointer);
  keyTarget.addEventListener('keydown', onKeyDown);
  keyTarget.addEventListener('keyup', onKeyUp);
  keyTarget.addEventListener('blur', onBlur);

  const isHeld = (keys) => [...keys].some((code) => held.has(code));

  return {
    get targetX() {
      return targetX;
    },
    get keyDir() {
      return (isHeld(RIGHT_KEYS) ? 1 : 0) - (isHeld(LEFT_KEYS) ? 1 : 0);
    },
    dispose() {
      element.removeEventListener('pointerdown', onPointer);
      element.removeEventListener('pointermove', onPointer);
      keyTarget.removeEventListener('keydown', onKeyDown);
      keyTarget.removeEventListener('keyup', onKeyUp);
      keyTarget.removeEventListener('blur', onBlur);
      held.clear();
      targetX = null;
    },
  };
}
