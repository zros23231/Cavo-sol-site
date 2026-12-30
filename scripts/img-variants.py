#!/usr/bin/env python3
"""Smaller copies of the mood pictures, so phones and small frames load less.

For every picture in public/media/mood/, public/media/journal/ and public/media/renders/ (any folder below it) wider than 900 px it writes <name>-720.webp, and for
those wider than 1600 px also <name>-1280.webp, then lists them in src/lib/img-sizes.json,
which the site reads to build each picture's srcset. A photograph full of leaves, stone or water comes out heavy
(more than HEAVY bits for each dot): its copy is saved a second time at a lower quality, where the eye sees no
difference. The renders are left at the full one. The pictures in MIDDLE get one more copy of that width: the first
picture of the start page for a large screen, the row of pictures below it for a tablet. The pictures in UPRIGHT fill an
upright frame on a phone, which shows only their middle: they also get <name>-tall.webp, that middle alone with more
dots. A journal cover that has a stamp (scripts/journal-covers.py) is listed with it. Run it after adding or replacing a
picture:

    python3 scripts/img-variants.py
"""
import json
import os
import re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(ROOT, 'public')
DIRS = [os.path.join(ROOT, 'public', 'media', d) for d in ('mood', 'journal')] + [
    d for d, _, _ in os.walk(os.path.join(ROOT, 'public', 'media', 'renders'))
]
OUT = os.path.join(ROOT, 'src', 'lib', 'img-sizes.json')
STEPS = [(720, 900), (1280, 1600)]  # (copy width, only when the original is wider than this)
HEAVY = 1.2
MIDDLE = {
    '/media/mood/01-hero-day.webp': 1920,
    '/media/mood/02-hero-dusk.webp': 1920,
    '/media/mood/12-gallery-marina.webp': 1000,
    '/media/mood/13-gallery-linen.webp': 1000,
    '/media/mood/14-gallery-promenade.webp': 1000,
    '/media/mood/15-gallery-terrace.webp': 1000,
    '/media/mood/16-gallery-harbour.webp': 1000,
}
# picture: shape of the cut (width, height) and its height in dots; src/components/Client.tsx and Layers.tsx say which windows take it
UPRIGHT = {
    '/media/mood/01-hero-day.webp': (7, 8, 1080),
    '/media/mood/02-hero-dusk.webp': (7, 8, 1080),
    '/media/mood/17-limassol-sea.webp': (3, 4, 1333),
    '/media/mood/18-limassol-marina.webp': (3, 4, 1333),
    '/media/mood/19-limassol-old-town.webp': (3, 4, 1333),
    '/media/mood/20-limassol-market.webp': (3, 4, 1333),
    '/media/mood/21-limassol-mountains.webp': (3, 4, 1333),
}

manifest = {}
for DIR in DIRS:
    if not os.path.isdir(DIR):
        continue
    web = '/' + os.path.relpath(DIR, MEDIA).replace(os.sep, '/')
    for f in sorted(os.listdir(DIR)):
        if not f.endswith('.webp') or re.search(r'-(\d+|tall)\.webp$', f):
            continue
        path = os.path.join(DIR, f)
        im = Image.open(path)
        w, h = im.size
        variants = []
        middle = MIDDLE.get(f'{web}/{f}')
        for vw in sorted([v for v, over in STEPS if w > over] + ([middle] if middle else [])):
            name = f[:-5] + f'-{vw}.webp'
            out = os.path.join(DIR, name)
            if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(path):
                copy = im.convert('RGB').resize((vw, round(h * vw / w)), Image.LANCZOS)
                copy.save(out, 'WEBP', quality=80, method=6)
                if vw == middle or 'renders' not in web and os.path.getsize(out) * 8 > HEAVY * copy.width * copy.height:
                    copy.save(out, 'WEBP', quality=72, method=6)
            variants.append([f'{web}/{name}', vw])
        if variants:
            manifest[f'{web}/{f}'] = {'w': w, 'v': variants}
            if f'{web}/{f}' in UPRIGHT:
                a, b, th = UPRIGHT[f'{web}/{f}']
                name = f[:-5] + '-tall.webp'
                out = os.path.join(DIR, name)
                if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(path):
                    cw = round(h * a / b)
                    x = (w - cw) // 2
                    im.convert('RGB').crop((x, 0, x + cw, h)).resize((round(th * a / b), th), Image.LANCZOS).save(out, 'WEBP', quality=72, method=6)
                manifest[f'{web}/{f}']['t'] = f'{web}/{name}'
            if web == '/media/journal' and os.path.exists(os.path.join(MEDIA, 'media', 'stamps', f)):
                manifest[f'{web}/{f}']['s'] = f'/media/stamps/{f}'

with open(OUT, 'w') as fh:
    json.dump(manifest, fh, indent=1)
    fh.write('\n')
print(len(manifest), 'pictures with smaller copies ->', os.path.relpath(OUT, ROOT))
