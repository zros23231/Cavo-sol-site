#!/usr/bin/env python3
"""Takes a rendered tour into the website: its 360 pictures, the plan, and where every room, doorway and note stands.

  python3 -I scripts/tour.py DELIVERED_FOLDER sol-marina 401

The delivered folder holds data.js (const ROOMS=[...]), pano/<room>.jpg (twice as wide as high), thumbs/<room>.jpg and plan.png.
A view of the building outside the home (group "building") names its own plan, such as plan-roof.png.
Writes public/media/tour/<project>-<home>/ and the measures in content/tours.json. The words of a room that is already there
(its name, its notes) stay as they are; a new room comes in with the words it was delivered with, to be read and translated.
A note marked "ours" in content/tours.json was not delivered but written here, and stays; a delivered note named in a room's
"_without" is left out. The height of a doorway point (the last number of a walk) also stays as written there.
A room that is not delivered any more is taken out.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SOURCE, PROJECT, HOME = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
SITE = Path(__file__).resolve().parent.parent
FOLDER = f'/media/tour/{PROJECT}-{HOME}'
OUT = SITE / 'public' / FOLDER.strip('/')
CONTENT = SITE / 'content' / 'tours.json'

raw = (SOURCE / 'data.js').read_text(encoding='utf-8')
rooms = json.loads(re.search(r'const ROOMS\s*=\s*(\[.*\])\s*;?\s*$', raw, re.S).group(1))
OUT.mkdir(parents=True, exist_ok=True)


def save(image, name, quality):
    image.convert('RGB').save(OUT / f'{name}.webp', quality=quality, method=6)


def looking(pano, yaw, pitch, field, w, h):
    """What one sees from the middle of a 360 picture. field: the angle from the foot of the picture to its top, in radians."""
    t = np.tan(field / 2)
    x, z = np.meshgrid((np.arange(w) * 2 + 1 - w) / h * t, (h - 1 - np.arange(h) * 2) / h * t)
    y, z = np.cos(pitch) - z * np.sin(pitch), np.sin(pitch) + z * np.cos(pitch)
    x, y = x * np.cos(yaw) + y * np.sin(yaw), y * np.cos(yaw) - x * np.sin(yaw)
    a = np.asarray(pano.convert('RGB')).astype(np.float32)
    u = (np.arctan2(x, y) / (2 * np.pi) + 0.5) * a.shape[1] - 0.5
    v = (0.5 - np.arcsin(z / np.sqrt(x * x + y * y + z * z)) / np.pi) * a.shape[0] - 0.5
    i, j = np.floor(u).astype(int), np.clip(np.floor(v).astype(int), 0, a.shape[0] - 2)
    p, q = (u - i)[..., None], (v - j)[..., None]
    at = lambda dj, di: a[j + dj, (i + di) % a.shape[1]]
    return Image.fromarray(((at(0, 0) * (1 - p) + at(0, 1) * p) * (1 - q) + (at(1, 0) * (1 - p) + at(1, 1) * p) * q).round().clip(0, 255).astype(np.uint8))


def crop(image, ratio):
    """The middle of a picture, as wide as `ratio` times its height."""
    w = min(image.width, round(image.height * ratio))
    x = (image.width - w) // 2
    return image.crop((x, 0, x + w, image.height))


tours = json.loads(CONTENT.read_text(encoding='utf-8')) if CONTENT.exists() else []
tour = next((x for x in tours if x['project'] == PROJECT and x['home'] == HOME), None)
if not tour:
    tour = {'project': PROJECT, 'home': HOME, 'enabled': False, 'folder': FOLDER, 'rooms': []}
    tours.append(tour)
known = {r['id']: r for r in tour['rooms']}
USUAL = ['Computer-generated image', 'Outside: modelled, not a photo']  # the tour page's own small print
OURS = {'Outside: Gemini stand-in': 'Outside: AI picture, not the real view'}  # said so that a visitor understands it


def fine(r):
    """The small print of a room: delivered as the line about what stands outside, or not at all where no outside shows.
    Only a room whose small print differs from the usual one carries its own."""
    line = r.get('fine', [])
    return USUAL[:1] + [OURS.get(x, x) for x in ([line] if isinstance(line, str) else line)]


def starred(name):
    return name if isinstance(name, str) else f'{name[0]}*{name[1]}*' if name[1] else name[0]


def picture(s):
    """The picture inside a note, such as the fridge with its door open."""
    name = re.search(r'src="pano/([\w-]+)\.jpg"', s['text'])
    if not name:
        return {}
    im = Image.open(SOURCE / 'pano' / f'{name[1]}.jpg')
    save(im.resize((720, round(720 * im.height / im.width)), Image.LANCZOS), name[1], 82)
    return {'pic': name[1]}


def floor(r):
    """Which plan a view stands on: '' is the home's own, plan-roof.png is 'roof'."""
    return Path(r.get('gplan', 'plan.png')).stem.removeprefix('plan').removeprefix('-')


tour['rooms'] = []
for r in rooms:
    pano = Image.open(SOURCE / 'pano' / f"{r['id']}.jpg")
    assert pano.width == 2 * pano.height, (r['id'], pano.size)
    save(pano, r['id'], 86)
    save(pano.resize((1024, 512), Image.LANCZOS), f"{r['id']}-small", 72)
    save(crop(Image.open(SOURCE / 'thumbs' / f"{r['id']}.jpg"), 2 / 3).resize((160, 240), Image.LANCZOS), f"{r['id']}-door", 80)
    old = known.get(r['id'], {})
    notes = [s for s in r['spots'] if s['kind'] == 'info' and s['title'] not in old.get('_without', [])]
    height = {(w[0], *w[1:3]): w[3] for w in old.get('walks', [])}
    words = [w for w in old.get('notes', []) if not w.get('ours')]
    if old and len(words) != len(notes):
        print(f"{r['id']}: {len(notes)} notes delivered, {len(words)} written: check them")
    room = {
        'id': r['id'],
        'room': old.get('room', r['short']),
        'name': old.get('name', starred(r['name'])),
        'short': old.get('short', r['short']),
        'at': [r['x'], r['y']],
        **({'eye': r['eye']} if 'eye' in r else {}),
        'yaw': r['yaw'],
        **{k: old[k] for k in ('tall', 'wide') if k in old},
        **({'on': floor(r)} if floor(r) else {}),
        **({'plan': at} if (at := r.get('gpt') or r.get('pt')) else {}),
        **({'lab': old.get('lab', r['lab'])} if 'lab' in r else {}),
        **({'fine': old.get('fine', line)} if (line := fine(r)) != USUAL else {}),
        'walks': [[s['to'], *s['at'][:2], height.get((s['to'], *s['at'][:2]), s['at'][2])] for s in r['spots'] if s['kind'] == 'walk'],
        **({'_without': old['_without']} if '_without' in old else {}),
        'notes': [
            {'at': s['at'], **({k: v for k, v in words[i].items() if k != 'at'} if i < len(words) else {'title': s['title'], 'text': re.sub('<[^>]+>', ' ', s['text'])}), **picture(s)}
            for i, s in enumerate(notes)
        ] + [w for w in old.get('notes', []) if w.get('ours')],
    }
    tour['rooms'].append(room)
    if not old:
        print(f"{r['id']}: new, read its words in content/tours.json")

# what one sees through the home's front door while it stands open: the first room
first = tour['rooms'][0]
save(looking(Image.open(SOURCE / 'pano' / f"{first['id']}.jpg"), *first.get('tall', [first['yaw'], -0.18])[:2], 1.5, 460, 1180), 'inside', 82)

# a doorway to a room that is not delivered yet leads nowhere: it is left out until the room comes
have = {r['id'] for r in tour['rooms']}
for r in tour['rooms']:
    r['walks'] = [w for w in r['walks'] if w[0] in have]

# the plans: the home's own in greys, the building's with their tinted ground; how wide each is for its height goes with it
floors = tour.get('floors', {})
used = ['home', *(floor(r) or 'home' for r in rooms)]
tour['floors'] = {}
for name in dict.fromkeys([*floors, *used]):  # the order written there stays: from the ground up
    if name not in used:
        continue
    file = 'plan.png' if name == 'home' else f'plan-{name}.png'
    plan = Image.open(SOURCE / file)
    plan.convert('L' if name == 'home' else 'RGB').quantize(16 if name == 'home' else 32).save(OUT / file, optimize=True)
    tour['floors'][name] = {**floors.get(name, {}), 'ratio': round(plan.width / plan.height, 4)}
    if name != 'home' and name not in floors:
        print(f'plan {name}: new, give it a title and a line in content/tours.json')

text = json.dumps(tours, ensure_ascii=False, indent=2)
# a list of numbers stays on one line
text = re.sub(r'\[\s+((?:(?:"[\w-]+"|-?[\d.]+),?\s+)+)\]', lambda m: '[' + re.sub(r'\s+', ' ', m.group(1)).strip() + ']', text)
CONTENT.write_text(text + '\n', encoding='utf-8')
print({f.name: f.stat().st_size // 1024 for f in sorted(OUT.iterdir())})
