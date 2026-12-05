"""Builds the app icons from the CC0 cat sprite sheet (first "sit" frame).

    python3 tools/make_icons.py

Requires Pillow. The sprite is scaled by whole numbers only, so pixels stay square.
Maskable icons keep the cat inside the central safe zone, because Android may crop
the outer area into a circle.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SHEET = ROOT / "public" / "assets" / "sprites" / "cat.png"
OUT = ROOT / "public" / "icons"
BACKGROUND = (251, 233, 208, 255)  # game cream


def cat_frame():
    frame = Image.open(SHEET).convert("RGBA").crop((0, 0, 16, 16))
    return frame.crop(frame.getbbox())


def icon(size, fill):
    """`fill` is the fraction of the icon the cat may cover."""
    cat = cat_frame()
    scale = max(1, int(size * fill) // max(cat.size))
    big = cat.resize((cat.width * scale, cat.height * scale), Image.NEAREST)
    canvas = Image.new("RGBA", (size, size), BACKGROUND)
    canvas.alpha_composite(big, ((size - big.width) // 2, (size - big.height) // 2))
    return canvas


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, size, fill in [
        ("icon-192.png", 192, 0.8),
        ("icon-512.png", 512, 0.8),
        ("icon-maskable-512.png", 512, 0.6),
        ("apple-touch-icon.png", 180, 0.75),
        ("favicon-32.png", 32, 1.0),
    ]:
        icon(size, fill).save(OUT / name)
        print(f"wrote icons/{name} ({size} px)")
