"""Draws the falling-item sprite sheet (original pixel art, 16 x 16 px per item).

Output: public/assets/sprites/items.png, one item per column, in the order of
ITEM_TYPES in src/game/items.js. Edit a map below and re-run:

    python3 tools/draw_items.py

Requires Pillow (pip install pillow). Each map is 16 rows of 16 characters;
'.' is transparent and every other character is a palette key.
"""

from pathlib import Path

from PIL import Image

SIZE = 16

PALETTE = {
    "k": "#2b2340",  # outline
    "w": "#ffffff",  # white
    "b": "#4a90d9",  # fish blue
    "l": "#a9d3f5",  # fish belly
    "B": "#1f5fa8",  # big fish blue
    "y": "#f2c94c",  # gold
    "o": "#e09a2b",  # gold shade
    "s": "#f5b800",  # sparkle (strong enough to read on the cream background)
    "g": "#27ae60",  # cucumber
    "G": "#1b7a43",  # cucumber dark
    "L": "#8fe0a8",  # cucumber light
    "d": "#7fd6f7",  # water
    "D": "#2d9cdb",  # water dark
    "r": "#eb5757",  # yarn
    "R": "#a83232",  # yarn strand
    "W": "#d9dde6",  # bowl rim shade
    "p": "#4a90d9",  # bowl
}

EMPTY = "." * SIZE

SMALL_FISH = [
    EMPTY,
    EMPTY,
    EMPTY,
    EMPTY,
    "....kkkkkk......",
    "..kkbbbbbbkk..kk",
    ".kbwkbbbbbbbkkbk",
    ".kbkbbbbbbbbbbbk",
    ".kbbbbbbbbbbbbbk",
    ".kllbbbbbbbbkkbk",
    "..kkllllllkk..kk",
    "....kkkkkk......",
    EMPTY,
    EMPTY,
    EMPTY,
    EMPTY,
]

BIG_FISH = [
    EMPTY,
    EMPTY,
    EMPTY,
    "...kkkkkkk......",
    "..kBBBBBBBkk...k",
    ".kBwkBBBBBBBk.kk",
    ".kBkBBBBBBBBBkBk",
    "kBBBBBBBBBBBBBBk",
    "kBBBBBBBBBBBBBBk",
    ".kbbBBBBBBBBBkBk",
    ".kbbbbBBBBBBk.kk",
    "..kkbbbbbbkk...k",
    "....kkkkkk......",
    EMPTY,
    EMPTY,
    EMPTY,
]

GOLDEN_FISH = [
    "..s.............",
    ".sss..........s.",
    "..s.............",
    EMPTY,
    "....kkkkkk......",
    "..kkyyyyyykk..kk",
    ".kywkyyyyyyykkyk",
    ".kykyyyysyyyyyyk",
    ".kyyyyyyyyyyyyyk",
    ".kooyyyyyyyykkyk",
    "..kkookkookk..kk",
    "....kkkkkk......",
    EMPTY,
    "............s...",
    "...........sss..",
    "............s...",
]

CUCUMBER = [
    ".......GG.......",
    "......kkkk......",
    ".....kggggk.....",
    ".....kgLggk.....",
    ".....kggggk.....",
    ".....kgggGk.....",
    ".....kggLgk.....",
    ".....kggggk.....",
    ".....kGgggk.....",
    ".....kgLggk.....",
    ".....kggggk.....",
    ".....kgggGk.....",
    ".....kggLgk.....",
    ".....kggggk.....",
    "......kkkk......",
    EMPTY,
]

WATER_DROP = [
    EMPTY,
    ".......kk.......",
    "......kddk......",
    "......kddk......",
    ".....kddddk.....",
    ".....kddddk.....",
    "....kddddddk....",
    "....kdwddddk....",
    "...kddwdddddk...",
    "...kdwddddddk...",
    "...kddddddddk...",
    "...kddddddDDk...",
    "....kddddDDk....",
    ".....kkkkkk.....",
    EMPTY,
    EMPTY,
]

YARN_BALL = [
    EMPTY,
    EMPTY,
    ".....kkkkk......",
    "...kkrrrrrkk....",
    "..krrRrrrrrrk...",
    "..krRrrrRrrrk...",
    ".krRrrrRrrrRrk..",
    ".krrrrRrrrRrrk..",
    ".krrrRrrrRrrrk..",
    ".krrRrrrRrrrrk..",
    ".krRrrrRrrrrrk..",
    "..krrrRrrrrRk...",
    "..krrRrrrrRrk...",
    "...kkrrrrrkkR...",
    ".....kkkkk..RR..",
    "..............R.",
]

MILK_BOWL = [
    EMPTY,
    EMPTY,
    EMPTY,
    EMPTY,
    "...kkkkkkkkkk...",
    "..kwwwwwwwwwwk..",
    ".kWwwwwwwwwwwWk.",
    ".kkkkkkkkkkkkkk.",
    ".kppppppppppppk.",
    ".kppppwwwwppppk.",
    "..kppppppppppk..",
    "...kppppppppk...",
    "....kkkkkkkk....",
    EMPTY,
    EMPTY,
    EMPTY,
]

# Same order as ITEM_TYPES in src/game/items.js.
ITEMS = [SMALL_FISH, BIG_FISH, GOLDEN_FISH, CUCUMBER, WATER_DROP, YARN_BALL, MILK_BOWL]


def hex_to_rgba(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4)) + (255,)


def draw(maps):
    sheet = Image.new("RGBA", (SIZE * len(maps), SIZE), (0, 0, 0, 0))
    for index, rows in enumerate(maps):
        if len(rows) != SIZE or any(len(row) != SIZE for row in rows):
            raise ValueError(f"item {index}: map must be {SIZE} rows of {SIZE} characters")
        for y, row in enumerate(rows):
            for x, key in enumerate(row):
                if key != ".":
                    sheet.putpixel((index * SIZE + x, y), hex_to_rgba(PALETTE[key]))
    return sheet


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "public" / "assets" / "sprites" / "items.png"
    draw(ITEMS).save(out)
    print(f"wrote {out.name}: {SIZE * len(ITEMS)} x {SIZE}")
