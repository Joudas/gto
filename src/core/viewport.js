// Fits a fixed logical world into any screen, keeping aspect ratio (letterbox).

export const WORLD = Object.freeze({ width: 360, height: 640 });

/** Higher ratios cost fill rate on phones with little visible gain. */
export const MAX_PIXEL_RATIO = 2;

/**
 * @param {number} screenWidth  available CSS pixels
 * @param {number} screenHeight available CSS pixels
 * @param {number} devicePixelRatio window.devicePixelRatio
 */
export function fitViewport(screenWidth, screenHeight, devicePixelRatio = 1) {
  const scale = Math.min(screenWidth / WORLD.width, screenHeight / WORLD.height);
  const cssWidth = WORLD.width * scale;
  const cssHeight = WORLD.height * scale;
  const offsetX = (screenWidth - cssWidth) / 2;
  const offsetY = (screenHeight - cssHeight) / 2;
  const pixelRatio = Math.min(Math.max(devicePixelRatio, 1), MAX_PIXEL_RATIO);
  const backingWidth = Math.round(cssWidth * pixelRatio);
  const backingHeight = Math.round(cssHeight * pixelRatio);

  return {
    cssWidth,
    cssHeight,
    offsetX,
    offsetY,
    pixelRatio,
    backingWidth,
    backingHeight,
    /** Multiply world units by this to get backing-store pixels. */
    renderScale: backingWidth / WORLD.width,
    /** Converts a client (screen) point to world coordinates. */
    toWorld(clientX, clientY) {
      return {
        x: (clientX - offsetX) / scale,
        y: (clientY - offsetY) / scale,
      };
    },
  };
}
