#!/usr/bin/env python3
"""Rebuild src/components/brand.ts (the Cavo Sol parent logo) from the logo pack.

    python3 scripts/brand.py [pack folder]

The pack (default: the project's logo/wordmark/cavo-sol-pack, chosen by the owner 2026-12-17)
holds emblem.svg, wordmark-parts.json (the current CAVO SOL wordmark, sun as the O), (sun with rays over flowing waves in a circle), seal.svg (the emblem with
CAVO SOL above and LIMASSOL · CYPRUS below, between two rings) and wordmark.svg (thin CAVO in
ink and the script Sol in sun orange, as outlines).

The site draws all of them inline so each part can move on its own:
  emblem  ring, sun (in a window that ends at the waterline, so it can rise), 11 rays, 5 waves
  seal    lettering and stars for the outer ring
  word    C, A, V, O and S, o, l as separate outlines
Colours become currentColor / var(--sun) so a mark can sit on white, sand, ink or a photo.
The project marks (arches) are separate: scripts/marks.py.
"""

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from svgpath import bbox, emit, fmt, parse  # noqa: E402

PACK = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/cavo-sol/logo/wordmark/cavo-sol-pack')
OUT = Path(__file__).resolve().parent.parent / 'src/components/brand.ts'
SUN, INK = '#EF7F3E', '#1F1A17'


def smooth(d: str, step: float = 4.0) -> str:
    """A wave drawn as hundreds of short lines becomes a few smooth curves (Catmull-Rom)."""
    pts = [(x, y) for k, ps in parse(d)[0] for x, y in ps]
    keep = [pts[0]]
    for p in pts[1:]:
        if p[0] - keep[-1][0] >= step - 1e-6:
            keep.append(p)
    if keep[-1] != pts[-1]:
        keep.append(pts[-1])
    o = f'M{fmt(keep[0][0])} {fmt(keep[0][1], 2)}'
    for i in range(len(keep) - 1):
        p0 = keep[i - 1] if i else keep[i]
        p1, p2 = keep[i], keep[i + 1]
        p3 = keep[i + 2] if i + 2 < len(keep) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        o += f'C{fmt(c1[0], 2)} {fmt(c1[1], 2)} {fmt(c2[0], 2)} {fmt(c2[1], 2)} {fmt(p2[0], 2)} {fmt(p2[1], 2)}'
    return o


def emblem() -> str:
    s = (PACK / 'emblem.svg').read_text()
    ds = re.findall(r'<path d="([^"]+)" fill="none"/>', s)
    rays = [d for d in ds if re.fullmatch(r'M[-\d.,]+ L[-\d.,]+', d)]
    sun = next(d for d in ds if ' A' in d or 'A' in d.split(' ')[1][:1])
    waves = [d for d in ds if d not in rays and d != sun]
    assert len(rays) == 11 and len(waves) == 5, (len(rays), len(waves))
    # the sun's lowest point is the waterline it rises from
    water = float(re.match(r'M-?[\d.]+,(-?[\d.]+)', sun).group(1))
    # rays from the middle outwards, so "rays" can fan open from the top
    mid = sorted(rays, key=lambda d: abs(float(re.match(r'M(-?[\d.]+)', d).group(1))))
    ray = lambda d: d.replace(',', ' ')
    return (
        '<circle class="e-ring" r="50"/>'
        '<clipPath id="__ID__c"><circle r="49.6"/></clipPath>'
        f'<clipPath id="__ID__s"><rect x="-30" y="-40" width="60" height="{40 + water + 0.4:.1f}"/></clipPath>'
        '<g clip-path="url(#__ID__c)">'
        f'<g clip-path="url(#__ID__s)"><path class="e-sun" d="{ray(sun)}"/></g>'
        + ''.join(f'<path class="e-ray" d="{ray(d)}"/>' for d in mid)
        + ''.join(f'<path class="e-wave" d="{smooth(d)}"/>' for d in waves)
        + '</g>'
    )


def seal() -> tuple[str, float]:
    """The lettering and stars of the seal (the emblem and the rings are drawn by the site)."""
    s = (PACK / 'seal.svg').read_text()
    rO = float(re.search(r'<circle r="([\d.]+)" fill="none"/>', s).group(1))
    out = ''
    for tr, d in re.findall(r'<g transform="([^"]+)"><path d="([^"]+)" fill="#1F1A17"/></g>', s):
        cs = parse(d)
        out += f'<g transform="{tr}"><path class="s-l" d="{"".join(emit(c, dp=1) for c in cs)}"/></g>'
    for tr, d in re.findall(r'<path transform="([^"]+)" d="([^"]+)" fill="#EF7F3E"/>', s):
        out += f'<path class="s-star" transform="{tr}" d="{d}"/>'
    return out, rO


def word_parts(j: dict) -> tuple[str, list[float]]:
    """2026-12-27 wordmark (owner's pick U4): thin CAVO, then SOL with the emblem as its O. Read from
    wordmark-parts.json: CAVO, S and L as outlines; the sun as stroke paths in emblem units placed by cx, cy, k."""
    cs = parse(j['cavo'])
    # CAVO's letters: outlines whose x ranges overlap belong to one letter
    spans = sorted((bbox(c)[0], bbox(c)[1], c) for c in cs)
    groups: list[list] = []
    for x0, x1, c in spans:
        if groups and x0 < groups[-1][0][1]:
            groups[-1][0][1] = max(groups[-1][0][1], x1)
            groups[-1][1].append(c)
        else:
            groups.append([[x0, x1], [c]])
    assert len(groups) == 4, len(groups)
    g = ''.join(f'<path class="w-c w-{n}" d="{"".join(emit(c) for c in grp[1])}"/>' for n, grp in zip('cavo', groups))
    sun = j['sun']
    k = sun['k']
    strokes = ''.join(f'<path d="{d.replace(",", " ")}"/>' for d in sun['strokes'])
    g += f'<path class="w-s w-s" d="{"".join(emit(c) for c in parse(j["s"]))}"/>'
    g += (f'<g class="w-s w-sun" transform="translate({sun["cx"]:.2f} {sun["cy"]:.2f}) scale({k:.4f})">'
          f'<path class="w-ring" d="{sun["ring"].replace(",", " ")}"/>{strokes}</g>')
    g += f'<path class="w-s w-l" d="{"".join(emit(c) for c in parse(j["l"]))}"/>'
    xs, ys = [], []
    for c in cs + parse(j['s']) + parse(j['l']):
        b = bbox(c)
        xs += [b[0], b[1]]
        ys += [b[2], b[3]]
    xs += [sun['cx'] - 50 * k, sun['cx'] + 50 * k]
    ys += [sun['cy'] - 50 * k, sun['cy'] + 50 * k]
    return g, [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]


def word() -> tuple[str, list[float]]:
    if (PACK / 'wordmark-parts.json').exists():
        return word_parts(json.loads((PACK / 'wordmark-parts.json').read_text()))
    s = (PACK / 'wordmark.svg').read_text()
    (cx, cd), (sx, sd) = [(float(a), d) for a, b, d, f in re.findall(r'<path transform="translate\(([-\d.]+),([-\d.]+)\)" d="([^"]+)" fill="([^"]+)"/>', s)]
    # group outlines into letters: an outline inside another one (a counter) belongs to it
    def letters(d: str, dx: float, cuts: list[float]) -> list[str]:
        cs = parse(d)
        groups: list[list] = [[] for _ in range(len(cuts) + 1)]
        for c in cs:
            x0, x1, _, _ = bbox(c)
            m = (x0 + x1) / 2
            k = sum(1 for t in cuts if m > t)
            groups[k].append(c)
        return [''.join(emit(c, dx) for c in g) for g in groups]
    cavo = letters(cd, cx, [48, 102, 155])  # C | A | V | O by the middle of each outline
    sol = letters(sd, sx, [80, 126])  # S | o | l
    box = [bbox(c) for c in parse(cd)] + [bbox(c) for c in parse(sd)]
    x0 = min(min(b[0] + (cx if i < len(parse(cd)) else sx) for i, b in enumerate(box)), 0)
    allx = [b[0] + cx for b in [bbox(c) for c in parse(cd)]] + [b[0] + sx for b in [bbox(c) for c in parse(sd)]]
    allx1 = [b[1] + cx for b in [bbox(c) for c in parse(cd)]] + [b[1] + sx for b in [bbox(c) for c in parse(sd)]]
    ally0 = [b[2] for b in box]
    ally1 = [b[3] for b in box]
    vb = [min(allx), min(ally0), max(allx1) - min(allx), max(ally1) - min(ally0)]
    del x0
    g = ''.join(f'<path class="w-c w-{c}" d="{p}"/>' for c, p in zip('cavo', cavo))
    g += ''.join(f'<path class="w-s w-{c}" d="{p}"/>' for c, p in zip(['s', 'o', 'l'], sol))
    return g, vb


def main() -> None:
    e = emblem()
    st, rO = seal()
    w, vb = word()
    pad = 1.5
    wvb = f'{vb[0] - pad:.1f} {vb[1] - pad:.1f} {vb[2] + 2 * pad:.1f} {vb[3] + 2 * pad:.1f}'
    OUT.write_text(
        '// The Cavo Sol logo (sun-on-sea emblem, seal and CAVO Sol wordmark), drawn inline so each part can move.\n'
        '// Generated by scripts/brand.py from the logo pack; edit the pack and rerun, not these strings.\n'
        '// __ID__ in EMBLEM is replaced per use so clip ids never collide.\n'
        "export const EMB_VB = '-52 -52 104 104'\n"
        f'export const EMBLEM = {json.dumps(e)}\n'
        f'export const SEAL_R = {rO:g}\n'
        f'export const SEAL_TEXT = {json.dumps(st)}\n'
        f'export const WORD_VB = {json.dumps(wvb)}\n'
        f'export const WORD = {json.dumps(w)}\n'
    )
    print(f'{OUT}: emblem {len(e) // 1024} KB, seal text {len(st) // 1024} KB, word {len(w) // 1024} KB, word box {wvb}')


if __name__ == '__main__':
    main()
