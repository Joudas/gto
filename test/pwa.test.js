import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url));
const pngSize = (path) => {
  const data = read(path);
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
};

describe('web app manifest', () => {
  const manifest = JSON.parse(read('../public/manifest.webmanifest').toString());

  it('names the game and uses fullscreen portrait with the theme colour', () => {
    expect(manifest.name).toBe('Cat Catch');
    expect(manifest.short_name).toBe('Cat Catch');
    expect(manifest.display).toBe('fullscreen');
    expect(manifest.orientation).toBe('portrait');
    expect(manifest.theme_color).toBe('#2b2340');
    expect(manifest.background_color).toBe('#2b2340');
  });

  it('uses relative URLs so it works from a sub-folder (GitHub Pages)', () => {
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    for (const icon of manifest.icons) expect(icon.src.startsWith('/')).toBe(false);
  });

  it('lists 192 px, 512 px and a maskable icon that exist with the stated sizes', () => {
    const sizes = manifest.icons.map((i) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) {
      const [w, h] = icon.sizes.split('x').map(Number);
      expect(pngSize(`../public/${icon.src}`)).toEqual({ width: w, height: h });
    }
  });
});

describe('index.html', () => {
  const html = read('../index.html').toString();

  it('links the manifest, apple touch icon and favicon', () => {
    expect(html).toContain('rel="manifest" href="./manifest.webmanifest"');
    expect(html).toContain('rel="apple-touch-icon"');
    expect(html).toContain('rel="icon"');
    expect(existsSync(new URL('../public/icons/apple-touch-icon.png', import.meta.url))).toBe(true);
    expect(pngSize('../public/icons/apple-touch-icon.png')).toEqual({ width: 180, height: 180 });
  });

  it('keeps the mobile viewport settings', () => {
    expect(html).toContain('viewport-fit=cover');
  });
});
