#!/usr/bin/env python3
"""Put a cleared render on the site, labelled as a computer-generated image wherever it shows.

    python3 scripts/place-render.py sol-marina interior "Living room" /path/to/render.jpg --layout a
    python3 scripts/place-render.py sol-marina exterior "The building from Olympiou Dios street" /path/to/render.png
    python3 scripts/place-render.py sol-marina exterior "Front at dusk" /path/to/render.jpg --hero

kind: exterior, aerial or interior. --layout ties an interior to one layout (a residence type key in
projects.json layouts); without it the interior shows on every residence page of the project.
--tour names the view of the 3D tour that stands in the same place, --outside says what one sees outside (ai: a picture
made with AI, model: modelled), --homes the only homes whose pages show it (401,402).
--hero also makes it the project's hero picture (replaces the labelled mood picture).
Writes public/media/renders/<project>/<n>-<kind>.webp (longest side 2560 px), adds it to the
project's renders in content/projects.json, then makes the smaller copies.
Only for renders the owner has cleared for the site.
"""
import argparse
import collections
import json
import os
import re
import subprocess
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('project')
ap.add_argument('kind', choices=['exterior', 'aerial', 'interior'])
ap.add_argument('caption')
ap.add_argument('file')
ap.add_argument('--layout')
ap.add_argument('--tour')
ap.add_argument('--outside', choices=['ai', 'model'])
ap.add_argument('--homes')
ap.add_argument('--hero', action='store_true')
a = ap.parse_args()

if not re.fullmatch(r'[a-z0-9-]+', a.project):
    sys.exit('project slug looks wrong')
path = os.path.join(ROOT, 'content', 'projects.json')
data = json.load(open(path), object_pairs_hook=collections.OrderedDict)
proj = next((p for p in data if p['slug'] == a.project), None)
if not proj:
    sys.exit(f'no project {a.project} in content/projects.json')
if a.layout and a.layout not in [l['key'] for l in proj.get('layouts', [])]:
    sys.exit(f'no layout {a.layout} in {a.project}')

out_dir = os.path.join(ROOT, 'public', 'media', 'renders', a.project)
os.makedirs(out_dir, exist_ok=True)
renders = proj.setdefault('renders', [])
n = 1 + max((int(f[:2]) for f in os.listdir(out_dir) if re.match(r'\d\d-', f)), default=0)
name = f'{n:02d}-{a.kind}.webp'
im = Image.open(a.file).convert('RGB')
im.thumbnail((2560, 2560), Image.LANCZOS)
im.save(os.path.join(out_dir, name), 'WEBP', quality=84, method=6)
web = f'/media/renders/{a.project}/{name}'

entry = collections.OrderedDict([('image', web), ('caption', a.caption), ('kind', a.kind), ('size', list(im.size))])
if a.layout:
    entry['layout'] = a.layout
if a.tour:
    entry['tour'] = a.tour
if a.outside:
    entry['outside'] = a.outside
if a.homes:
    entry['homes'] = a.homes.split(',')
renders.append(entry)
if a.hero:
    proj['heroImage'] = web
    proj['heroCaption'] = f'{a.caption}. Computer-generated image, indicative only.'
# lists of numbers or of codes ("401"), and lists of those, stay on one line
one = lambda m: '[' + re.sub(r'\s+', ' ', m[1]) + ']'
text = re.sub(r'\[\s+(-?[\d.]+(?:,\s+-?[\d.]+)*|"[\w-]+"(?:,\s+"[\w-]+")*)\s+\]', one, json.dumps(data, ensure_ascii=False, indent=2))
text = re.sub(r'\[\s+(\[-?[\d., -]+\](?:,\s+\[-?[\d., -]+\])*)\s+\]', one, text)
open(path, 'w', encoding='utf-8').write(text + '\n')
subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'img-variants.py')], check=True)
print('placed', web, f'({im.size[0]}x{im.size[1]})')
