#!/usr/bin/env python3
"""Journal covers: one cut-out object on a flat colour, the same idea as the Instagram posts.

    python3 scripts/journal-covers.py <folder with the cut-out PNGs>
    python3 scripts/img-variants.py

Writes public/media/journal/<name>.webp (2000 x 1000). The object stays in the middle third, so the
same picture also works in the tall arch of the share cards.
"""
import os
import sys

from PIL import Image, ImageChops, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'media', 'journal')
W, H = 2000, 1000
# name: (cut-out, background, largest width, largest height, turn in degrees)
COVERS = {
    'buying': ('sunglasses', '#f4c552', 620, 560, -8),
    'costs': ('orange', '#efa3c4', 560, 560, 0),
    'residency': ('flipflops', '#f07f3c', 580, 600, 0),
    'title-deeds': ('fig', '#5f8f4e', 540, 580, 0),
    'towns': ('taxi', '#8fb7c9', 860, 560, 0),
    'agios-ioannis': ('chair', '#e9583a', 560, 720, 0),
    'swim': ('surfboard', '#29452f', 560, 740, 0),
}


def main(src):
    os.makedirs(OUT, exist_ok=True)
    for name, (art, bg, mw, mh, turn) in COVERS.items():
        im = Image.open(os.path.join(src, art + '.png')).convert('RGBA')
        if turn:
            im = im.rotate(turn, Image.BICUBIC, expand=True)
        im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
        k = min(mw / im.width, mh / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = (W - im.width) // 2, (H - im.height) // 2
        page = Image.new('RGB', (W, H), bg)
        shade = Image.new('L', (W, H))
        shade.paste(im.getchannel('A'), (x + 16, y + 26))
        shade = shade.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(6)).resize((W, H)).point(lambda a: a * 26 // 100)
        page = Image.composite(ImageChops.multiply(page, Image.new('RGB', (W, H), '#5a3a2a')), page, shade)
        page.paste(im, (x, y), im)
        page.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=86, method=6)
        print(name)


if __name__ == '__main__':
    main(sys.argv[1])
