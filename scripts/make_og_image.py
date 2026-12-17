#!/usr/bin/env python3
"""Render og-image.png (1200 by 630) for The Good Paper.

Prefers Playfair Display and Libre Baskerville from /tmp/fonts or ./fonts.
Falls back to Liberation Serif, which is installed on many Linux machines.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "og-image.png"
W, H = 1200, 630
PAPER = (247, 243, 232)
INK = (28, 20, 12)
FLAG = (139, 30, 30)

CANDIDATE_DIRS = [
    Path("/tmp/fonts"),
    ROOT / "fonts",
    Path("/usr/share/fonts/truetype/liberation"),
]


def find_font(names):
    for directory in CANDIDATE_DIRS:
        for name in names:
            path = directory / name
            if path.is_file():
                return path
    raise SystemExit("Missing a font. Looked for: " + ", ".join(names))


def load(names, size):
    path = find_font(names)
    print(f"font {size}: {path}")
    return ImageFont.truetype(str(path), size)


def tracked_width(face, text, tracking):
    total = 0
    for index, char in enumerate(text):
        total += face.getlength(char)
        if index != len(text) - 1:
            total += tracking
    return total


def draw_tracked(draw, text, face, y, fill, tracking, center_x):
    x = center_x - tracked_width(face, text, tracking) / 2
    for index, char in enumerate(text):
        draw.text((x, y), char, font=face, fill=fill)
        x += face.getlength(char)
        if index != len(text) - 1:
            x += tracking


def main():
    display = load(
        ["PlayfairDisplay-800.ttf", "LiberationSerif-Bold.ttf"],
        118,
    )
    small = load(
        ["LibreBaskerville-700.ttf", "LiberationSerif-Bold.ttf"],
        20,
    )
    kicker = load(
        ["LibreBaskerville-700.ttf", "LiberationSerif-Bold.ttf"],
        28,
    )
    site = load(
        ["LibreBaskerville-400.ttf", "LiberationSerif-Regular.ttf"],
        34,
    )
    motto = load(
        ["LibreBaskerville-400i.ttf", "LiberationSerif-Italic.ttf"],
        22,
    )

    image = Image.new("RGB", (W, H), PAPER)
    draw = ImageDraw.Draw(image)

    draw.rectangle([28, 28, W - 29, H - 29], outline=INK, width=7)
    draw.rectangle([42, 42, W - 43, H - 43], outline=INK, width=1)

    left = "ISSUE NO. 1"
    right = "DECEMBER 16, 2026"
    draw.text((68, 64), left, font=small, fill=INK)
    draw.text((W - 68 - small.getlength(right), 64), right, font=small, fill=INK)

    draw.rectangle([68, 104, W - 69, 109], fill=INK)
    draw.rectangle([68, 114, W - 69, 115], fill=INK)

    name = "The Good Paper"
    draw.text(((W - display.getlength(name)) / 2, 155), name, font=display, fill=INK)

    draw_tracked(draw, "WEEKLY GOOD NEWS", kicker, 330, FLAG, 9, W / 2)

    draw.rectangle([390, 392, W - 391, 395], fill=INK)

    domain = "thegoodpaper.co"
    draw.text(((W - site.getlength(domain)) / 2, 418), domain, font=site, fill=INK)

    draw.rectangle([68, 500, W - 69, 501], fill=INK)
    draw.rectangle([68, 506, W - 69, 511], fill=INK)

    first = "Traditional news asks what went worst."
    second = "This paper asks what went best."
    combined = first + " " + second
    # Keep each sentence intact. One centered line when it fits,
    # otherwise a break between the two sentences.
    if motto.getlength(combined) <= W - 160:
        draw.text(((W - motto.getlength(combined)) / 2, 532), combined, font=motto, fill=INK)
    else:
        draw.text(((W - motto.getlength(first)) / 2, 522), first, font=motto, fill=INK)
        draw.text(((W - motto.getlength(second)) / 2, 552), second, font=motto, fill=INK)

    image.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} {image.size[0]}x{image.size[1]}")


if __name__ == "__main__":
    main()
