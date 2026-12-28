#!/usr/bin/env python3
"""Journal covers and their stamps: one real thing on a flat colour, large enough to touch or leave the edge.

    python3 scripts/journal-covers.py <folder with the cut-out PNGs>
    python3 scripts/img-variants.py

Writes public/media/journal/<name>.webp (2000 x 1000), the picture at the head of an article, and
public/media/stamps/<name>.webp (240 x 312), the same picture as the small stamp beside its title, with a copy of
twice the size (<name>-l.webp) for the share cards. A stamp never carries a price, a number or the name of a
country: it must not pass for real postage.

The thing is chosen for what the article says. Its middle stays in the middle third of the cover, so the same
picture also works in the tall arch of the share cards.
"""
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COVERS = os.path.join(ROOT, 'public', 'media', 'journal')
STAMPS = os.path.join(ROOT, 'public', 'media', 'stamps')
COVER = (2000, 1000)
# the stamp, drawn at twice its size: paper, margin of the picture, and the holes along the edge
PAPER, MARGIN, HOLE, PITCH = (480, 624), 38, 11, 40

ALL = (0.0, 1.0)
# name: cut-out, ground, what lies on the cover, what lies on the stamp's picture (404 x 548).
# Each piece is (part of the cut-out's width, mirrored if it runs backwards; its width; its middle; its top).
PICTURES = {
    # four towns, four swallows; on the cover one of them sits well to the west
    'towns': ('swallows', '#ef7f3e', [((1.0, 0.452), 2030, 1000, 220)], [((0.0, 0.30), 555, 276, 16), ((0.565, 0.83), 490, 235, 252)]),
    # the end of the whole purchase
    'buying': ('keys', '#29452f', [(ALL, 1190, 1000, -70)], [(ALL, 470, 205, 70)]),
    # one big sum and a few small ones
    'costs': ('pomegranate', '#f4c552', [(ALL, 1270, 1000, 40)], [(ALL, 520, 216, 120)]),
    # what stands by the door of somebody who stays
    'residency': ('basil', '#efa3c4', [(ALL, 715, 1000, -62)], [(ALL, 350, 202, 56)]),
    # homes sold while they are being built, and what protects the buyer meanwhile
    'title-deeds': ('helmet', '#ef7f3e', [(ALL, 1500, 1000, 90)], [(ALL, 560, 196, 150)]),
    # ordinary streets, with the bakery close enough for a basket; in it the eight homes as postcards, as on Instagram
    'agios-ioannis': ('bicycle-postcards', '#f4c552', [(ALL, 1392, 1000, 40)], [(ALL, 590, 172, 99)]),
    # a day at the beach
    'swim': ('watermelon', '#5f8f4e', [(ALL, 1240, 1000, 110)], [(ALL, 470, 202, 110)]),
}


def cut(art, part):
    a, b = part
    if a > b:
        art, a, b = ImageOps.mirror(art), 1 - a, 1 - b
    art = art.crop((round(art.width * a), 0, round(art.width * b), art.height))
    return art.crop(art.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def lay(page, thing, width, middle, top, drop):
    """Puts the thing on the page, with a soft shadow under it."""
    thing = thing.resize((width, round(thing.height * width / thing.width)), Image.LANCZOS)
    x = middle - width // 2
    shade = Image.new('L', page.size)
    shade.paste(thing.getchannel('A'), (x + drop * 5 // 8, top + drop))
    small = (page.width // 4, page.height // 4)
    shade = shade.resize(small).filter(ImageFilter.GaussianBlur(drop / 4)).resize(page.size).point(lambda a: a * 26 // 100)
    page = Image.composite(ImageChops.multiply(page, Image.new('RGB', page.size, '#5a3a2a')), page, shade)
    page.paste(thing, (x, top), thing)
    return page


def picture(size, ground, art, pieces, drop):
    page = Image.new('RGB', size, ground)
    for part, *place in pieces:
        page = lay(page, cut(art, part), *place, drop=drop)
    return page


def stamp(ground, art, pieces):
    pw, ph = PAPER
    paper = Image.new('RGB', PAPER, '#ffffff')
    paper.paste(picture((pw - 2 * MARGIN, ph - 2 * MARGIN), ground, art, pieces, 12), (MARGIN, MARGIN))
    edge = Image.new('L', (pw * 2, ph * 2), 255)
    draw = ImageDraw.Draw(edge)
    across, down = round(pw / PITCH), round(ph / PITCH)
    holes = [((i + 0.5) * pw / across, y) for i in range(across) for y in (0, ph)]
    holes += [(x, (i + 0.5) * ph / down) for i in range(down) for x in (0, pw)]
    for x, y in holes:
        draw.ellipse([2 * (x - HOLE), 2 * (y - HOLE), 2 * (x + HOLE), 2 * (y + HOLE)], fill=0)
    paper.putalpha(edge.resize(PAPER, Image.LANCZOS))
    return paper


def main(src):
    os.makedirs(COVERS, exist_ok=True)
    os.makedirs(STAMPS, exist_ok=True)
    for name, (file, ground, cover, small) in PICTURES.items():
        art = Image.open(os.path.join(src, file + '.png')).convert('RGBA')
        picture(COVER, ground, art, cover, 26).save(os.path.join(COVERS, name + '.webp'), 'WEBP', quality=86, method=6)
        large = stamp(ground, art, small)
        large.save(os.path.join(STAMPS, name + '-l.webp'), 'WEBP', quality=86, method=6)
        large.resize((PAPER[0] // 2, PAPER[1] // 2), Image.LANCZOS).save(os.path.join(STAMPS, name + '.webp'), 'WEBP', quality=86, method=6)
        print(name)


if __name__ == '__main__':
    main(sys.argv[1])
