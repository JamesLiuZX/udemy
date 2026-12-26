"""Letters as a knife cuts them: the outlines of Texturina Black (SIL OFL), turned into short straight cuts, with bridges that hold the middle of an O.

    word('CRAKE', 120)  -> a shape with its left foot at (0, 0), 120 px high capitals, and its width
    python glyphs.py <texturina.woff2>   writes ../assets/letters.json: {unit, glyphs: {A: {w, d}}}   (d: path data, 1000 units to the em, y down)
"""
import os, sys, json, math
import numpy as np
from shapely.geometry import Polygon, box as sbox
from shapely.ops import unary_union
from shapely import affinity
from outline import P, rings, polys, knife, rect, line
HERE = os.path.dirname(os.path.abspath(__file__)); JSON = os.path.join(HERE, '..', 'assets', 'letters.json'); _c = {}
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789£$%&.,:;!?'\"()/-+=×·’‘“”"

def extract(woff, wght=900):
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f = TTFont(woff)
    if 'fvar' in f: axes = {a.axisTag: a for a in f['fvar'].axes}; f = instantiateVariableFont(f, {k: (min(max(wght, a.minValue), a.maxValue) if k == 'wght' else a.maxValue if k == 'opsz' else a.defaultValue) for k, a in axes.items()})
    gs, cm, u = f.getGlyphSet(), dict(f.getBestCmap()), f['head'].unitsPerEm; cm.update(lining(f, cm)); cap = f['OS/2'].sCapHeight; out = {}
    for i, ch in enumerate(CHARS):
        if ord(ch) not in cm: continue
        g = gs[cm[ord(ch)]]; pen = SVGPathPen(gs); g.draw(TransformPen(pen, (1000 / u, 0, 0, -1000 / u, 0, 0))); d = pen.getCommands()
        if not d: continue
        s = unary_union([Polygon(r).buffer(0) for r in rings(d, 34)]) if ch in '+$' else P(d, 34).buffer(0); s = bridge(s, ch); s = knife(s, 11 + i, 3.0, 0, 9.0).buffer(0); out[ch] = dict(w=round(g.width * 1000 / u), d=path(s))
    return dict(em=1000, cap=round(cap * 1000 / u), glyphs=out)

def lining(f, cm):
    """Figures that are all as high as a capital: an amount has to be read at once."""
    g = f['GSUB'].table; out = {}
    for r in g.FeatureList.FeatureRecord:
        if r.FeatureTag == 'lnum':
            for i in r.Feature.LookupListIndex:
                for t in g.LookupList.Lookup[i].SubTable: m = getattr(getattr(t, 'ExtSubTable', t), 'mapping', {}); out.update({c: m[n] for c, n in cm.items() if chr(c).isdigit() and n in m})
    return out

def bridge(s, ch, w=46):
    """Wherever a piece of paper would fall out (the inside of an O), two strips hold it."""
    bars = []
    for p in polys(s):
        for q in p.interiors:
            h = Polygon(q); x0, y0, x1, y1 = h.bounds; c = h.representative_point(); X0, Y0, X1, Y1 = p.bounds
            if ch in '%': bars.append(rect(c.x - w * .3, y0 - 200, w * .6, y1 - y0 + 400).intersection(sbox(x0 - 90, y0 - 200, x1 + 90, y1 + 200))); continue
            if ch in '689': up = ch == '9' or (ch == '8' and c.y < (Y0 + Y1) / 2); bars.append(line([(c.x, c.y), (c.x + (7 if up else -7), Y0 - 40 if up else Y1 + 40)], w * .86)); continue
            if ch in 'ABDPRab4&deg': bars.append(line([(c.x - 20, c.y), (X0 - 40, c.y + 26)], w))
            else: bars.append(line([(c.x + 6, Y0 - 40), (c.x - 6, Y1 + 40)], w))
    return s.difference(unary_union(bars)) if bars else s

def path(s, nd=0):
    f = lambda c: 'M' + 'L'.join(f'{round(x, nd):g} {round(y, nd):g}' for x, y in list(c.coords)[:-1]) + 'Z'
    return ''.join(f(p.exterior) + ''.join(f(i) for i in p.interiors) for p in polys(s))

def load():
    if not _c: _c.update(json.load(open(JSON)))
    return _c

def word(t, cap=100, track=0.02):
    G = load(); k = cap / G['cap']; x = 0; out = []
    for ch in t:
        if ch == ' ': x += 260 * k; continue
        g = G['glyphs'][ch]; out.append(affinity.translate(affinity.scale(P(g['d']), k, k, origin=(0, 0)), x, 0)); x += (g['w'] + track * 1000) * k
    return unary_union(out), x

if __name__ == '__main__': G = extract(sys.argv[1]); os.makedirs(os.path.dirname(JSON), exist_ok=True); json.dump(G, open(JSON, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(G['glyphs']), 'glyphs,', os.path.getsize(JSON) // 1024, 'KB')
