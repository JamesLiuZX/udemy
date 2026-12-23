"""Printed surfaces for the 3D objects: SVG in, PNG out (cached in build/tex). No words anywhere: lines stand in for text."""
import os, math, hashlib, subprocess, random, glob, json
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'build/tex'); os.makedirs(OUT, exist_ok=True)
CHROME = next(iter(glob.glob('/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell') + glob.glob('/usr/bin/google-chrome') + glob.glob('/usr/bin/chromium')), 'chromium')
INK, RED, COB, GRN, BRS, SND, SKY, WHT = '#22252B', '#E4502A', '#2447D6', '#12876F', '#C9A13B', '#D9CBB0', '#BFD3E6', '#F4F1EA'

def raster(name, w, h, body, bg=WHT, scale=1):
    """Render an SVG body of w by h units. Returns the path of the PNG."""
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'; html = f'<!doctype html><style>*{{margin:0}}body{{background:{bg};overflow:hidden}}svg{{display:block}}</style>{svg}'; p = os.path.join(OUT, f'{name}-{hashlib.md5((html + str(scale)).encode()).hexdigest()[:8]}.png')
    if not os.path.exists(p):
        src = p[:-4] + '.html'; open(src, 'w').write(html); r = subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', f'--force-device-scale-factor={scale}', f'--window-size={w},{h}', f'--screenshot={p}', 'file://' + src], capture_output=True, text=True, timeout=180); os.remove(src)
        if not os.path.exists(p): raise RuntimeError('texture failed: ' + r.stderr[-400:])
    return p

P = lambda pts, close=False: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ('Z' if close else '')
def path(pts, c=INK, w=2, close=False, fill='none', op=1, extra=''): return f'<path d="{P(pts, close)}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}" {extra}/>'
def rect(x, y, w, h, c=INK, r=0, op=1, stroke=None, sw=0): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{c}" opacity="{op}"' + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '') + '/>'
def line(x0, y0, x1, y1, c=INK, w=2, op=1, dash=''): return f'<path d="M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}" stroke="{c}" stroke-width="{w}" opacity="{op}" fill="none"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>'
def circ(x, y, r, c='none', stroke=INK, w=2, op=1): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{c}" stroke="{stroke}" stroke-width="{w}" opacity="{op}"/>'

def rosette(cx, cy, R, lobes=12, rings=9, c=COB, w=1.3, inner=.28, op=1):
    """Guilloche: the engine-turned rosette of banknotes and share certificates."""
    o = []
    for k in range(rings):
        ph = TAU * k / rings / 1.0; pts = []
        for i in range(361): a = TAU * i / 360; r = R * (inner + (1 - inner) * (.5 + .5 * math.cos(lobes * a + ph))); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
        o.append(path(pts, c, w, True, op=op))
    return ''.join(o)
TAU = math.tau

def braid(x0, y0, x1, y1, amp, wave, strands=6, c=COB, w=1.4, op=1):
    """Interlaced sine waves along a line, for engraved frames."""
    L = math.hypot(x1 - x0, y1 - y0); n = max(2, round(L / wave)); ux, uy = (x1 - x0) / L, (y1 - y0) / L; o = []
    for k in range(strands):
        for s in (1, -1): pts = [(x0 + ux * t - uy * d, y0 + uy * t + ux * d) for i in range(n * 16 + 1) for t in [L * i / (n * 16)] for d in [s * amp * math.sin(TAU * i / 16 / 1 + math.pi * k / strands) * (1 - .12 * k)]]; o.append(path(pts, c, w, op=op))
    return ''.join(o)

def scribble(x, y, w, h=16, c=INK, sw=2.6, rnd=random, word=(38, 110), op=.9):
    """Handwriting that says nothing: loops in word-sized groups."""
    o, X = [], x
    while X < x + w - 24:
        L = min(rnd.uniform(*word), x + w - X); n = max(2, int(L / (h * .62))); pts, px = [], X
        for i in range(n):
            up = h * rnd.choice([.55, .6, .65, 1.35, 1.5]) if i or rnd.random() < .5 else h * 1.7; dn = h * (.75 if rnd.random() < .16 else 0); st = L / n
            for j in range(9): t = j / 8; a = TAU * t; pts.append((px + st * t + st * .42 * math.sin(a) * .8, y - (up * (.5 - .5 * math.cos(a)) if t < .72 else up * (.5 - .5 * math.cos(a)) - dn * math.sin(math.pi * (t - .72) / .28))))
            px += st
        o.append(path(pts, c, sw, op=op)); X += L + h * rnd.uniform(.8, 1.3)
    return ''.join(o)

def certificate(c='#1D3CC0', accent=RED, tint=SKY):
    """1500 x 1050. The name line is blank and runs from (430, 560) to (1070, 560)."""
    W, H = 1500, 1050; rnd = random.Random(4); o = [rect(0, 0, W, H, '#F8F4EA')]
    for k in range(46): y = 180 + k * 15.5; o.append(path([(180 + i * 11.4, y + 9 * math.sin(i * .16 + k * .33) + 5 * math.sin(i * .41 - k * .2)) for i in range(101)], tint, 2, op=.75))   # security underprint
    o.append(rosette(750, 560, 300, 18, 14, tint, 2, .35, .85))
    m, b = 46, 92; o.append(f'<path fill-rule="evenodd" fill="{c}" d="M{m} {m}H{W - m}V{H - m}H{m}ZM{m + b} {m + b}V{H - m - b}H{W - m - b}V{m + b}Z"/>')   # frame band, white line work on colour
    y0, y1, x0, x1 = m + b / 2, H - m - b / 2, m + b / 2, W - m - b / 2
    for a in ((x0 + 95, y0, x1 - 95, y0), (x0 + 95, y1, x1 - 95, y1), (x0, y0 + 95, x0, y1 - 95), (x1, y0 + 95, x1, y1 - 95)): o.append(braid(*a, 34, 74, 5, '#F8F4EA', 2.0))
    for x in (x0, x1):
        for y in (y0, y1): o += [circ(x, y, 74, c, '#F8F4EA', 6), rosette(x, y, 64, 10, 8, '#F8F4EA', 1.9, .22), circ(x, y, 15, accent, '#F8F4EA', 5)]
    for d, w in ((-12, 3), (b + 11, 3), (b + 20, 7)): o.append(f'<rect x="{m + d}" y="{m + d}" width="{W - 2 * (m + d)}" height="{H - 2 * (m + d)}" fill="none" stroke="{c}" stroke-width="{w}"/>')
    # vignette: a classical front in engraver's lines, sun rays behind it
    cx, cy, rx, ry = 750, 268, 196, 100; o.append(f'<clipPath id="v"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/></clipPath><ellipse cx="{cx}" cy="{cy}" rx="{rx + 12}" ry="{ry + 12}" fill="#F8F4EA" stroke="{c}" stroke-width="3"/><g clip-path="url(#v)">')
    for i in range(72): a = math.pi * (1 + i / 71); o.append(line(cx + 60 * math.cos(a), cy + 40 + 60 * math.sin(a), cx + 300 * math.cos(a), cy + 40 + 300 * math.sin(a), c, 2.2, .75))
    for i in range(9): o.append(line(cx - rx, cy + 64 + i * 5, cx + rx, cy + 64 + i * 5, c, 2.4 if i % 2 else 1.6))
    o.append(f'<path d="M{cx - 104} {cy - 22}L{cx} {cy - 74}L{cx + 104} {cy - 22}Z" fill="#F8F4EA" stroke="{c}" stroke-width="5" stroke-linejoin="round"/>' + rect(cx - 104, cy - 20, 208, 15, '#F8F4EA', 0, 1, c, 4) + rect(cx - 90, cy - 4, 180, 62, c, 0, .92)); o.append(circ(cx, cy - 40, 9, 'none', c, 4))
    for i in range(6): x = cx - 84 + i * 30.5; o.append(rect(x, cy - 4, 16, 60, '#F8F4EA', 0, 1, c, 2.5) + line(x + 11, cy, x + 11, cy + 52, c, 2))
    o.append(rect(cx - 112, cy + 54, 224, 9, '#F8F4EA', 0, 1, c, 3) + rect(cx - 126, cy + 63, 252, 10, '#F8F4EA', 0, 1, c, 3) + f'</g><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{c}" stroke-width="7"/>')
    for s in (-1, 1): o += [rosette(cx + s * 335, 262, 66, 9, 7, c, 1.7, .3), rect(cx + s * 335 - 34, 246, 68, 32, '#F8F4EA', 6, 1, c, 3)]   # number boxes, empty
    o += [rect(480, 408, 540, 26, c, 13), rect(560, 454, 380, 12, INK, 6, .55), line(430, 566, 1070, 566, INK, 4), circ(418, 566, 6, c, c, 1), circ(1082, 566, 6, c, c, 1)]
    for i, (a, w) in enumerate(((330, 840), (300, 900), (300, 900), (420, 660))): o.append(rect(a, 612 + i * 33, w, 9, INK, 4, .42))
    for x in (270, 980): o += [scribble(x + 24, 846, 200, 24, c, 4.2, rnd, (90, 150)), line(x, 868, x + 250, 868, INK, 3), rect(x + 50, 884, 150, 8, INK, 4, .4)]
    return raster('certificate', W, H, ''.join(o))

def ledger(side='right', blank=None, seed=1):
    """A register page, 1000 x 1300: ruled lines, columns, handwriting. blank = the row left empty."""
    W, H = 1000, 1300; r = random.Random(seed); o = [rect(0, 0, W, H, '#F8F4EA')]; top, step, n = 170, 62, 18; o += [line(0, top - 58, W, top - 58, COB, 4), line(0, top - 50, W, top - 50, COB, 2)]
    cols = (110, 600, 760, 900) if side == 'right' else (100, 240, 640, 800); o.append(rect(cols[0] + 20, 60, 330, 18, INK, 9, .75)); o.append(rect(cols[2] + 20, 62, 110, 14, INK, 7, .5))
    for i in range(n + 1): o.append(line(0, top + i * step, W, top + i * step, '#7FA3CC', 3, .95))
    for i, x in enumerate(cols): o.append(line(x, 112, x, H, RED, 3, .85)); o.append(line(x + 7, 112, x + 7, H, RED, 3, .85)) if i in (0, 2) else None
    for i in range(1, n + 1):
        y = top + i * step - 13
        if i == blank: continue
        o.append(scribble(cols[0] + 26, y, (cols[1] - cols[0] - 60) * r.uniform(.62, .98), 15, INK, 3.6, r, (60, 150))); o.append(rect(28, y - 12, 44, 8, INK, 4, .55))
        for a, b in ((cols[1], cols[2]), (cols[2], cols[3])): k = r.randint(2, 4); o.append(''.join(rect(b - 22 - (q + 1) * 19, y - r.uniform(15, 19), 11, 18, INK, 5, .78) for q in range(k)))
        o.append(scribble(cols[3] + 16, y, W - cols[3] - 40, 11, INK, 3, r, (40, 70)))
    return raster(f'ledger-{side}', W, H, ''.join(o))

def letter(kind=0):
    """An ordinary document, 850 x 1100: 0 letter, 1 form with a table, 2 dense text, 3 page with a chart, 4 letter still being typed."""
    W, H = 850, 1100; r = random.Random(20 + kind); o = [rect(0, 0, W, H, '#FBFAF6')]; g = '#8C939B'
    def lines(y, n, x=90, w=670, dy=30, c=g): return ''.join(rect(x, y + i * dy, w * (r.uniform(.9, 1) if i < n - 1 else r.uniform(.35, .7)), 10, c, 5, .75) for i in range(n))
    if kind == 0: o += [rect(90, 90, 190, 26, COB, 4), lines(100, 3, 560, 200, 22), rect(90, 250, 330, 18, INK, 6, .8), lines(310, 6), lines(520, 7), lines(760, 4), scribble(100, 960, 220, 34, COB, 6, r, (90, 180))]
    if kind == 4: o += [rect(90, 90, 190, 26, COB, 4), lines(100, 3, 560, 200, 22), rect(90, 250, 330, 18, INK, 6, .8), lines(310, 6), lines(520, 7), lines(760, 4), lines(910, 4)]
    if kind == 1:
        o += [rect(90, 90, 420, 24, INK, 6, .85), lines(150, 2)]
        for i in range(10): y = 260 + i * 66; o += [rect(90, y, 670, 66, 'none', 0, 1, '#B9BEC4', 3), rect(110, y + 26, r.uniform(120, 260), 12, g, 6, .9), rect(470 + r.uniform(0, 60), y + 26, 90, 12, g, 6, .9), rect(640, y + 26, 100, 12, INK, 6, .8)]
        o.append(rect(90, 260, 670, 66, SKY, 0, .7)); o.append(line(440, 260, 440, 920, '#B9BEC4', 3)); o.append(line(610, 260, 610, 920, '#B9BEC4', 3))
    if kind == 2: o += [rect(90, 90, 300, 22, INK, 6, .85)] + [lines(160 + k * 218, 6) for k in range(4)]
    if kind == 3: o += [rect(90, 90, 360, 24, INK, 6, .85), lines(150, 3)] + [rect(130 + i * 88, 640 - h, 56, h, [COB, COB, COB, COB, COB, COB, RED][i], 4) for i, h in enumerate((120, 160, 150, 210, 260, 250, 340))] + [line(100, 642, 760, 642, INK, 4), lines(720, 8)]
    return raster(f'letter{kind}', W, H, ''.join(o))

def receipt():
    W, H = 440, 1500; r = random.Random(5); o = [rect(0, 0, W, H, '#FBFAF6'), circ(W / 2, 112, 44, INK, INK, 0), rect(W / 2 - 110, 182, 220, 20, INK, 9, .9), rect(W / 2 - 80, 216, 160, 11, '#8C939B', 5), line(36, 266, W - 36, 266, INK, 4, .7, '12 10')]
    for i in range(12): y = 306 + i * 52; o += [rect(40, y, r.uniform(110, 200), 13, INK, 6, .72), rect(W - 40 - (a := r.uniform(48, 74)), y, a, 13, INK, 6, .72)]
    o += [line(36, 946, W - 36, 946, INK, 4, .7, '12 10'), rect(40, 984, 120, 26, INK, 8, .95), rect(W - 170, 984, 130, 26, INK, 8, .95), rect(40, 1040, 90, 12, '#8C939B', 6), rect(W - 110, 1040, 70, 12, '#8C939B', 6), line(36, 1090, W - 36, 1090, INK, 4, .7, '12 10')]; x = 60
    while x < W - 62: w = r.choice([4, 4, 7, 10]); o.append(rect(x, 1130, w, 110, INK)); x += w + r.choice([4, 6, 9])
    return raster('receipt', W, H, ''.join(o), scale=2)

def invoice():
    W, H = 850, 1130; r = random.Random(9); g = '#8C939B'; o = [rect(0, 0, W, H, '#FBFAF6'), rect(70, 70, 92, 92, COB, 14), path([(116 + 27 * math.cos(TAU * i / 6 + .52), 116 + 27 * math.sin(TAU * i / 6 + .52)) for i in range(6)], '#fff', 9, True), rect(540, 76, 240, 34, INK, 10, .95), rect(620, 128, 160, 13, g, 6), rect(660, 152, 120, 13, g, 6)]
    for i, w in enumerate((210, 250, 170)): o.append(rect(70, 236 + i * 28, w, 13, g if i else INK, 6, .9))
    for i, w in enumerate((160, 190, 130)): o.append(rect(480, 236 + i * 28, w, 13, g if i else INK, 6, .9))
    y0 = 360; o.append(rect(70, y0, 710, 58, INK, 6)); o += [rect(x, y0 + 23, w, 12, WHT, 6, .9) for x, w in ((94, 120), (420, 60), (540, 60), (690, 66))]
    for i in range(7): y = y0 + 58 + i * 62; o += [rect(70, y, 710, 62, SKY if i % 2 else '#FBFAF6', 0, .34), rect(94, y + 25, r.uniform(150, 280), 13, INK, 6, .7), rect(430, y + 25, 34, 13, g, 6), rect(540, y + 25, 62, 13, g, 6), rect(756 - (a := r.uniform(56, 92)), y + 25, a, 13, INK, 6, .8)]
    o += [rect(500, 882, 110, 13, g, 6), rect(690, 882, 66, 13, g, 6), rect(500, 914, 80, 13, g, 6), rect(706, 914, 50, 13, g, 6), rect(480, 956, 300, 66, RED, 10), rect(504, 981, 96, 17, '#fff', 8), rect(640, 978, 116, 23, '#fff', 8), rect(70, 890, 260, 12, g, 6, .8), rect(70, 914, 220, 12, g, 6, .8), rect(70, 938, 240, 12, g, 6, .8), scribble(80, 1034, 220, 34, COB, 6, r, (90, 150))]
    return raster('invoice', W, H, ''.join(o))

def checklist():
    W, H = 850, 1130; r = random.Random(3); o = [rect(0, 0, W, H, '#FBFAF6'), rect(90, 130, 400, 32, INK, 10, .95), rect(90, 184, 260, 15, '#8C939B', 7)]
    for i in range(6):
        y = 290 + i * 126; done = i < 4; o.append(rect(92, y, 62, 62, GRN if done else '#FBFAF6', 12, 1, GRN if done else '#8C939B', 7)); o.append(rect(196, y + 10, r.uniform(300, 480), 18, INK, 9, .8 if not done else .55)); o.append(rect(196, y + 42, r.uniform(180, 330), 13, '#8C939B', 6, .7))
        if done: o.append(f'<path d="M108 {y + 33}l12 13l24 -28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')
    return raster('checklist', W, H, ''.join(o))

def month():
    W, H = 1000, 860; r = random.Random(12); o = [rect(0, 0, W, H, '#FBFAF6'), rect(0, 0, W, 170, RED), rect(60, 62, 330, 46, '#fff', 14), rect(820, 72, 120, 26, '#fff', 13, .75)]; x0, y0, cw, ch = 40, 250, 131.4, 118
    for i in range(7): o.append(rect(x0 + i * cw + 42, 204, 48, 14, '#8C939B', 7))
    for j in range(5):
        for i in range(7):
            k = j * 7 + i
            if k < 2 or k > 32: continue
            x, y = x0 + i * cw, y0 + j * ch; hot = k == 18; we = i > 4; o += [rect(x + 6, y + 6, cw - 12, ch - 12, RED if hot else (SKY if we else '#F1EDE3'), 12, 1 if hot or not we else .55), rect(x + 20, y + 22, 26, 20, '#fff' if hot else INK, 7, .9 if not we else .5)]
            if not hot and r.random() < .36: o.append(rect(x + 20, y + 62, r.uniform(44, 88), 18, r.choice([COB, COB, GRN, BRS]), 8))
            if hot: o.append(rect(x + 20, y + 62, 76, 18, '#fff', 8, .9))
    return raster('month', W, H, ''.join(o))

def airmail(w=1200, h=800, b=46):
    """The back of an envelope: striped edge and the seams of the folded sides."""
    o = [rect(0, 0, w, h, '#FBF9F3')]; s = 46; cols = [RED, '#FBF9F3', COB, '#FBF9F3']; o.append(f'<clipPath id="e"><path clip-rule="evenodd" d="M0 0H{w}V{h}H0ZM{b} {b}V{h - b}H{w - b}V{b}Z"/></clipPath><g clip-path="url(#e)">')
    for i in range(-30, 70): x = i * s; o.append(f'<path d="M{x} {h}L{x + s} {h}L{x + s + h * .6} 0L{x + h * .6} 0Z" fill="{cols[i % 4]}"/>')
    o.append('</g>'); o += [line(b, h - b, w * .44, h * .47, '#CFC7B6', 5), line(w - b, h - b, w * .56, h * .47, '#CFC7B6', 5)]; return raster('airmail', w, h, ''.join(o))

def newspaper(headline=True):
    """A front page, 1000 x 1395: masthead, headline, picture, columns. Without a headline the space (60, 236) to (940, 456) stays blank for the studio."""
    W, H = 1000, 1395; r = random.Random(8); g = '#8C939B'; o = [rect(0, 0, W, H, '#F5F1E7'), rect(212, 58, 182, 80, INK, 12), rect(422, 58, 366, 80, INK, 12), line(60, 170, 940, 170, INK, 8), line(60, 184, 940, 184, INK, 2), line(60, 220, 940, 220, INK, 2)] + [rect(x, y, w, 11, g, 5) for x, y, w in ((60, 84, 116), (60, 108, 84), (824, 84, 116), (856, 108, 84), (60, 197, 170), (414, 197, 172), (770, 197, 170))]
    def col(x, y, w, n): return ''.join(rect(x, y + i * 25, w * (r.uniform(.93, 1) if (i + 1) % 7 else r.uniform(.4, .75)), 10, g, 5, .8) for i in range(n))
    def words(x, y, ws, h): return ''.join(rect(x + sum(ws[:i]) + i * h * .42, y, w, h, INK, h * .16) for i, w in enumerate(ws))
    if headline: o += [words(60, 258, (176, 268, 92, 236), 70), words(60, 362, (232, 112, 306), 70)]
    x, y, w, h = 60, 480, 572, 420; o += [rect(x, y, w, h, SKY), circ(x + 462, y + 96, 46, '#F5F1E7', SKY, 0), rect(x, y + 350, w, 70, COB)]; cx, b = x + 262, y + 352
    o += [rect(cx - 210, b - 14, 420, 26, '#F5F1E7'), rect(cx - 194, b - 30, 388, 16, '#DDD5C3'), rect(cx - 176, b - 196, 352, 166, COB)] + [rect(cx - 172 + i * 65, b - 196, 26, 166, '#F5F1E7') for i in range(6)] + [rect(cx - 192, b - 226, 384, 30, '#F5F1E7'), f'<path d="M{cx - 204} {b - 226}L{cx} {b - 316}L{cx + 204} {b - 226}Z" fill="#F5F1E7"/>', f'<path d="M{cx - 128} {b - 238}L{cx} {b - 294}L{cx + 128} {b - 238}Z" fill="{COB}"/>', line(cx, b - 316, cx, b - 352, INK, 5), rect(cx, b - 352, 46, 26, RED)]
    o += [rect(x, y + h + 16, 420, 10, g, 5), rect(664, 480, 116, 30, INK, 6), rect(792, 480, 140, 30, INK, 6), rect(664, 524, 196, 30, INK, 6), col(664, 580, 276, 14)] + [line(60, 962, 940, 962, INK, 2)] + [rect(60, 988, 150, 28, INK, 6), rect(222, 988, 206, 28, INK, 6), rect(500, 988, 92, 28, INK, 6), rect(604, 988, 210, 28, INK, 6)] + [col(60 + i * 226, 1044, 202, 12) for i in range(4)] + [line(60 + i * 226 - 12, 1040, 60 + i * 226 - 12, 1340, '#C9C2B2', 2) for i in range(1, 4)]
    return raster(f'newspaper{int(headline)}', W, H, ''.join(o))

def note():
    """A banknote from nowhere: border, rosettes and a blank oval. No text, no value, no portrait."""
    W, H = 1000, 504; o = [rect(0, 0, W, H, '#DDE9DF'), rect(22, 22, W - 44, H - 44, '#DDE9DF', 6, 1, GRN, 10), rect(44, 44, W - 88, H - 88, 'none', 4, 1, GRN, 3)]
    for i in range(22): y = 60 + i * 18.2; o.append(f'<path d="M60 {y}' + ''.join(f'q23 {-14 if j % 2 else 14} 46 0' for j in range(19)) + f'" fill="none" stroke="{GRN}" stroke-width="1.6" opacity=".38"/>')
    o.append(f'<ellipse cx="500" cy="252" rx="140" ry="170" fill="#EEF4EC" stroke="{GRN}" stroke-width="9"/><ellipse cx="500" cy="252" rx="118" ry="146" fill="none" stroke="{GRN}" stroke-width="3"/>'); o += [circ(500, 214, 44, GRN, GRN, 0), f'<path d="M418 352c0-62 38-86 82-86s82 24 82 86z" fill="{GRN}"/>']
    for x in (190, 810): o += [circ(x, 252, 74, '#EEF4EC', GRN, 7), circ(x, 252, 50, 'none', GRN, 3), circ(x, 252, 22, GRN, GRN, 0)]
    for x, y in ((92, 92), (W - 92, 92), (92, H - 92), (W - 92, H - 92)): o.append(circ(x, y, 26, GRN, GRN, 0))
    return raster('note', W, H, ''.join(o))
