"""Writes content/parking.json, the ground floor with its parking spaces, from the delivered drawing data (ground.js).

    python3 -I scripts/parking.py GROUND.js

Measures are metres of the building's 3D model, x to the right and y up. Only what src/tour/parking.js draws is kept: the
plot with its walls and gates, the floor above, the columns, the stair, the spaces, the turning circles of the architect's
plan and the way in and out for each home. The words of the drawing are the website's own (four languages).
"""
import json
import re
import sys

src = open(sys.argv[1], encoding='utf-8').read()
g = json.loads(re.search(r'GROUND\s*=\s*(\{.*\})\s*;?\s*$', src, re.S).group(1))


def r(a, n=2):
    return [r(v, n) for v in a] if isinstance(a, list) else round(a, n)


def service(v):
    """What stands in the wall at the road: the bins, which carry their name, and a low electricity box, which needs none."""
    out = {k: r(v[k]) for k in ('poly', 'line', 'bins') if v.get(k)}
    return {**out, 'name': 'bins', 'at': r(v['at'])} if v['label'] == 'Bins' else out


stairs = next(x for x in g['rooms'] if x['label'] == 'Stairs')
homes = {}
for no, h in g['homes'].items():
    homes[no] = {
        'gate': h['gate'],
        'drive': r(h['drive']),
        'back': r(h['back']),
        'go': r(h['go']),
        'rings': h['rings'],
        'cars': {way: [{'p': r(c['p']), 'v': r(c['v'])} for c in h['cars'][way]] for way in ('inn', 'out')},
    }

data = {
    'box': g['box'],
    'radii': g['radii'],
    **{k: r(g[k]) for k in ('plot', 'pavement', 'walls', 'low', 'above', 'core', 'cols')},
    'gates': [[r(x['a']), r(x['b'])] for x in g['gates']],
    'stairs': stairs['at'],
    'spaces': [{'no': b['no'], 'rect': r(b['rect'])} for b in g['bays']],
    'road': [service(v) for v in g['svc']],
    'turns': {k: {'out': r(t['out']), 'inn': r(t['inn']), 'plan': t['mip']} for k, t in g['turns'].items()},
    'homes': homes,
}
out = json.dumps(data, separators=(',', ':'))
open('content/parking.json', 'w', encoding='utf-8').write(out + '\n')
print(len(out), 'bytes,', len(homes), 'homes,', len(data['spaces']), 'spaces')
