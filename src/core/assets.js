// Image loading. Paths are relative to the site base so the game also works
// when hosted in a sub-folder (for example GitHub Pages).

export function assetUrl(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function loadImage(path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${path}`));
    image.src = assetUrl(path);
  });
}
