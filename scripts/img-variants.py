#!/usr/bin/env python3
"""Smaller copies of the mood pictures, so phones and small frames load less.

For every picture in public/media/mood/, public/media/journal/ and public/media/renders/ (any folder below it) wider than 900 px it writes <name>-720.webp, and for
those wider than 1600 px also <name>-1280.webp, then lists them in src/lib/img-sizes.json,
which the site reads to build each picture's srcset. A journal cover that has a stamp (scripts/journal-covers.py) is
listed with it. Run it after adding or replacing a picture:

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

manifest = {}
for DIR in DIRS:
    if not os.path.isdir(DIR):
        continue
    web = '/' + os.path.relpath(DIR, MEDIA).replace(os.sep, '/')
    for f in sorted(os.listdir(DIR)):
        if not f.endswith('.webp') or re.search(r'-\d+\.webp$', f):
            continue
        path = os.path.join(DIR, f)
        im = Image.open(path)
        w, h = im.size
        variants = []
        for vw, over in STEPS:
            if w <= over:
                continue
            name = f[:-5] + f'-{vw}.webp'
            out = os.path.join(DIR, name)
            if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(path):
                im.convert('RGB').resize((vw, round(h * vw / w)), Image.LANCZOS).save(out, 'WEBP', quality=80, method=6)
            variants.append([f'{web}/{name}', vw])
        if variants:
            manifest[f'{web}/{f}'] = {'w': w, 'v': variants}
            if web == '/media/journal' and os.path.exists(os.path.join(MEDIA, 'media', 'stamps', f)):
                manifest[f'{web}/{f}']['s'] = f'/media/stamps/{f}'

with open(OUT, 'w') as fh:
    json.dump(manifest, fh, indent=1)
    fh.write('\n')
print(len(manifest), 'pictures with smaller copies ->', os.path.relpath(OUT, ROOT))
