"""Two typefaces become pen strokes: the centre line of every letter, in the order in which a hand writes it, [x, y, half width, ...] in 1/1000 em.
    python hands.py FONTS OUT.json      FONTS: a folder that holds la-belle-aurore/files/*.woff2 and mynerve/files/*.woff2 (npm: @fontsource/...)
ink = La Belle Aurore (Elinore), pencil = Mynerve (the person who keeps the album). Both SIL OFL 1.1; the result is a modified version of them and stays under that licence.
Needs fonttools, brotli, scikit-image, scipy, uharfbuzz. The work is done by the kit's own converter (studio/kit/looks/marker-hand.py)."""
import sys, json, glob, io, os, importlib.util
import numpy as np
from fontTools.ttLib import TTFont
import uharfbuzz as hb
here = os.path.dirname(os.path.abspath(__file__)); spec = importlib.util.spec_from_file_location('mh', os.path.join(here, '../../../studio/kit/looks/marker-hand.py')); mh = importlib.util.module_from_spec(spec); spec.loader.exec_module(mh)
CH = ''.join(chr(c) for c in range(32, 127)) + '\u2019\u2018\u201c\u201d\u00a3\u00d7\u00b7\u2026'
OWN = {'ink': {'s': [468,[424,340,17,414,372,19,392,402,22,358,422,25,318,427,28,280,415,31,254,388,33,248,354,34,264,322,35,294,294,35,324,264,34,344,230,33,348,192,32,336,154,31,308,121,30,268,96,29,222,81,28,174,76,27,128,82,25,92,102,23,70,134,20,68,166,17]], 'I': [455,[318,622,19,312,580,26,302,510,30,290,430,31,278,350,31,264,268,31,250,186,30,236,108,28,224,44,24,217,8,19],[146,560,15,170,596,18,214,618,20,270,626,20,330,626,19,390,634,17,440,652,13],[64,30,13,108,10,17,166,2,19,228,2,19,288,10,18,344,28,15,380,52,12]]}}      # drawn by us: the typeface's own s looks like a 5 as soon as it stands alone (and this film is about the word so), its I like cl
def build(path, step):
    f = TTFont(path); f.flavor = None; gs = f.getGlyphSet(); cm = f.getBestCmap(); k = 1000 / f['head'].unitsPerEm; out = {}
    for ch in CH:
        g = cm.get(ord(ch))
        if not g: print('no glyph for', repr(ch), 'in', os.path.basename(path)); continue
        cs = [[(x * k, y * k) for x, y in c] for c in mh.contours(gs, g)]; adv = round(gs[g].width * k)
        if not cs: out[ch] = [adv]; continue
        sts, stem = mh.strokes_of(cs); sts = [mh.orient(x) for x in sts]
        def key(x):
            p = x['pts']; w, h = np.ptp(p[:, 0]), np.ptp(p[:, 1]); dot = x['len'] < stem * 1.6; bar = w > 2.2 * h and not x['closed']
            return (2 if dot else 0, 1 if bar and len(sts) > 1 else 0, p[0][0] - 0.25 * p[0][1])
        sts.sort(key=key); out[ch] = [adv] + [sum(mh.simplify(x['pts'], x['r'], step), []) for x in sts]
    b = io.BytesIO(); f.save(b); font = hb.Font(hb.Face(b.getvalue())); kern = {}
    def adv(t):
        q = hb.Buffer(); q.add_str(t); q.guess_segment_properties(); hb.shape(font, q, {'liga': False, 'calt': False}); return sum(p.x_advance for p in q.glyph_positions) * k
    one = {c: adv(c) for c in out}
    for a in out:
        for c in out:
            v = adv(a + c) - one[a] - one[c]
            if abs(v) >= 10: kern[a + c] = round(v)
    return {'glyphs': out, 'kern': kern}
if __name__ == '__main__':
    F, O = sys.argv[1], sys.argv[2]; p = lambda n: [x for x in sorted(glob.glob(f'{F}/{n}/files/*latin-400-normal.woff2')) if 'ext' not in x][0]
    d = {'ink': build(p('la-belle-aurore'), 22), 'pencil': build(p('mynerve'), 22)}
    for k in OWN: d[k]['glyphs'].update(OWN[k]); d[k]['kern'] = {p: v for p, v in d[k]['kern'].items() if 'I' not in p}
    open(O, 'w').write(json.dumps(d, separators=(',', ':'))); print(O, os.path.getsize(O), {k: (len(v['glyphs']), len(v['kern'])) for k, v in d.items()})
