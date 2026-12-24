#!/usr/bin/env python3
"""Lint for PowerPoint decks: finds what is wrong on a slide without anybody looking at it.

  python3 studio/decks/lint.py deck.pptx [more.pptx]      exit code 1 if there is an error
  python3 studio/decks/lint.py deck.pptx --sizes          also prints how full every text box is

Errors: text that is taller or wider than its box; two texts on top of each other; text on top of a drawing's ink; objects that leave the slide;
titles under 32 pt or with a full stop at the end; text under 16 pt (sources, footers and page numbers: 10.5); weak contrast; a picture without
alt text; a slide without a title or notes; em and en dashes anywhere; the same Morph name twice on one slide.
Warnings: a title of three lines or more, a box more than 92% full, objects closer than half an inch to the edge.

Text is measured with Liberation Sans, which is as wide as Arial letter by letter. For Calibri it uses Carlito.
"""
import io, re, sys
from functools import lru_cache
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE as KIND
from pptx.oxml.ns import qn
from PIL import Image, ImageFont

EMU = 914400
FONTS = {('arial', 0): 'LiberationSans-Regular.ttf', ('arial', 1): 'LiberationSans-Bold.ttf', ('calibri', 0): 'Carlito-Regular.ttf', ('calibri', 1): 'Carlito-Bold.ttf'}
SMALL_OK = re.compile(r'source|slide number|footer|credit', re.I)
GROUND = re.compile(r'ground|!!sheets|folder', re.I)                     # pictures that are meant to lie under something
MARK = re.compile(r'^mark', re.I)                                        # drawn marks that belong on a chart


@lru_cache(None)
def font(face, bold):
    import glob
    name = FONTS.get((face, bold)) or FONTS[('arial', bold)]
    return ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/' + name, recursive=True))[0], 1000)


def width(text, size, bold, face, spacing=0):                             # inches
    return font(face, int(bold)).getlength(text) / 1000 * size / 72 + len(text) * spacing / 72


def lum(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    v = [c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4 for c in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]


def contrast(a, b):
    a, b = sorted((lum(a), lum(b)), reverse=True)
    return (a + .05) / (b + .05)


class Deck:
    def __init__(self, path):
        self.p, self.path, self.out = Presentation(path), path, []
        self.W, self.H = self.p.slide_width / EMU, self.p.slide_height / EMU
        theme = next(r.target_part for r in self.p.slide_masters[0].part.rels.values() if r.reltype.endswith('/theme'))
        xml = theme.blob.decode('utf8')
        self.colors = {m[0]: (m[1] or m[2]).upper() for m in re.findall(r'<a:(dk1|lt1|dk2|lt2|accent\d|hlink|folHlink)>\s*<a:(?:srgbClr val="(\w{6})"|sysClr[^>]*lastClr="(\w{6})")', xml)}
        self.colors.update(tx1=self.colors['dk1'], tx2=self.colors['dk2'], bg1=self.colors['lt1'], bg2=self.colors['lt2'])
        self.face = (re.search(r'<a:minorFont>\s*<a:latin typeface="([^"]+)"', xml) or [0, 'Arial'])[1].lower()

    def say(self, n, kind, text):
        self.out.append((n, kind, text))

    def color(self, el):
        """The first colour inside a fill, as hex."""
        if el is None: return None
        c = el.find('.//' + qn('a:srgbClr'))
        if c is not None: return c.get('val').upper()
        c = el.find('.//' + qn('a:schemeClr'))
        return self.colors.get(c.get('val')) if c is not None else None

    # ---------------------------------------------------------------- text: wrap it as PowerPoint would, and see how tall it gets
    def measure(self, sh):
        body = sh._element.find('.//' + qn('p:txBody'))
        if body is None or not sh.has_text_frame or not sh.text_frame.text.strip(): return None
        pr = body.find(qn('a:bodyPr')); ins = lambda k, d: int(pr.get(k, d)) / EMU
        L, R, Tp, B = ins('lIns', 91440), ins('rIns', 91440), ins('tIns', 45720), ins('bIns', 45720)
        x, y, w, h = (v / EMU for v in (sh.left, sh.top, sh.width, sh.height)); room = w - L - R
        total, widest, sizes, inks, lines, long_word = 0.0, 0.0, [], [], 0, None
        for i, par in enumerate(body.findall(qn('a:p'))):
            pp = par.find(qn('a:pPr')); mar = int(pp.get('marL', 0)) / EMU if pp is not None else 0
            def space(tag):
                e = pp.find(qn(tag) + '/' + qn('a:spcPts')) if pp is not None else None
                return int(e.get('val')) / 100 / 72 if e is not None else 0
            ls = pp.find(qn('a:lnSpc') + '/' + qn('a:spcPct')) if pp is not None else None; lead = int(ls.get('val')) / 100000 if ls is not None else 1
            words, size = [], 18
            for r in par.findall(qn('a:r')):
                rp, t = r.find(qn('a:rPr')), r.find(qn('a:t')).text or ''; size = int(rp.get('sz', 1800)) / 100; bold = rp.get('b') == '1'; sp = int(rp.get('spc', 0)) / 100
                face = rp.find(qn('a:latin')); face = (face.get('typeface') if face is not None else self.face).lower(); face = self.face if face.startswith('+') else face
                if t.strip(): sizes.append((size, t)); inks.append((self.color(rp.find(qn('a:solidFill'))), self.color(rp.find(qn('a:highlight'))), size, bold, t))
                words += [(q, width(q, size, bold, face, sp), size) for q in re.findall(r'\s+|[^\s]+', t)]
            cur, n, high = 0.0, 1, max([q[2] for q in words] or [size])
            for q, ww, _ in words:
                if q.isspace():
                    cur += ww if cur else 0; continue
                if ww > room - mar + .01: long_word = q
                if cur + ww > room - mar + .005 and cur > 0: widest, cur, n = max(widest, cur), 0.0, n + 1
                cur += ww
            widest = max(widest, cur + mar); lines += n
            total += n * high * 1.17 * lead / 72 + (space('a:spcBef') if i else 0) + space('a:spcAft') * (par is not body.findall(qn('a:p'))[-1])
        anchor = pr.get('anchor', 't'); inner = h - Tp - B
        top = y + Tp + (0 if anchor == 't' else (inner - total) / 2 if anchor == 'ctr' else inner - total)
        first = body.find(qn('a:p') + '/' + qn('a:pPr')); al = first.get('algn', 'l') if first is not None else 'l'; left = x + L + (0 if al == 'l' else (room - widest) / 2 if al == 'ctr' else room - widest)
        return dict(need=total, room=inner, widest=widest, across=room, ink=(left, top, widest, total), sizes=sizes, inks=inks, lines=lines, long=long_word)

    # ---------------------------------------------------------------- one slide
    def slide(self, n, s):
        E, W_ = (lambda t: self.say(n, 'ERROR', t)), (lambda t: self.say(n, 'warn', t))
        names, texts, pics, fills = [], [], [], []; ground = self.background(s)
        titles = [q for q in s.placeholders if q.placeholder_format.type is not None and 'TITLE' in str(q.placeholder_format.type)]
        if not titles or not titles[0].text_frame.text.strip(): E('no title')
        for sh in s.shapes:
            nm = sh.name; names.append(nm); x, y, w, h = (v / EMU for v in (sh.left, sh.top, sh.width, sh.height))
            if nm.startswith('!!') and (x >= self.W or y >= self.H or x + w <= 0 or y + h <= 0): continue       # parked outside, for Morph
            if x < -.01 or y < -.01 or x + w > self.W + .01 or y + h > self.H + .01: E(f'"{nm}" leaves the slide')
            elif min(x, self.W - x - w) < .45 and not (w > self.W - .1): W_(f'"{nm}" is {min(x, self.W - x - w):.2f} in from the edge')
            if sh.shape_type == KIND.PICTURE:
                if not (sh._element.nvPicPr.cNvPr.get('descr') or '').strip() or re.search(r'\.(png|jpe?g)$', sh._element.nvPicPr.cNvPr.get('descr')): E(f'"{nm}" has no alt text')
                pics.append((nm, x, y, w, h, sh.image.blob)); continue
            paint = self.color(sh._element.spPr.find(qn('a:solidFill'))) if hasattr(sh._element, 'spPr') else None
            if sh.has_chart: self.chart(n, sh); texts.append((nm, (x, y, w, h), 'chart')); continue
            m = self.measure(sh)
            if paint and (not m or not m['sizes']): fills.append((x, y, w, h, paint))
            if not m or not m['sizes']: continue                          # empty, or only a page number
            t = sh.text_frame.text.strip().replace('\n', ' '); short = t[:46]; is_title = sh in titles or (titles and sh.shape_id == titles[0].shape_id)
            if '--sizes' in sys.argv: print(f'   {n:>2} {nm[:26]:<26} {m["need"]:.2f} of {m["room"]:.2f} in high, {m["lines"]} lines')
            if m['need'] > m['room'] + .02: E(f'"{nm}" needs {m["need"]:.2f} in and has {m["room"]:.2f}: {short}')
            elif m['need'] > m['room'] * .92 and not SMALL_OK.search(nm) and m['lines'] > 1: W_(f'"{nm}" is {m["need"] / m["room"]:.0%} full: {short}')
            if m['long'] and not re.fullmatch(r'\W+', m['long']): E(f'"{nm}": the word "{m["long"]}" is wider than its box')
            low = min(q[0] for q in m['sizes']); is_small = SMALL_OK.search(nm) or (y > 6.5 and h < .5)
            if is_title:
                if low < 32: E(f'title at {low:g} pt')
                if t.endswith('.'): E('the title ends with a full stop')
                if m['lines'] > 2: W_(f'the title has {m["lines"]} lines')
                if m['lines'] == 1 and m['widest'] > m['across'] * .985: W_(f'the title fills its line to {m["widest"] / m["across"]:.1%}: in PowerPoint it may break')
            elif low < (10.5 if is_small else 16): E(f'"{nm}" has text at {low:g} pt: {min(m["sizes"])[1][:30]}')
            fill = sh._element.spPr.find(qn('a:solidFill')); cx, cy = m['ink'][0] + m['ink'][2] / 2, m['ink'][1] + m['ink'][3] / 2
            below = [f[4] for f in fills if f[0] <= cx <= f[0] + f[2] and f[1] <= cy <= f[1] + f[3]]; under = paint or (below[-1] if below else ground)     # the last block drawn under it
            for ink, mark, size, bold, words in m['inks']:
                c = contrast(ink or self.colors['dk1'], mark or under)
                if c < (3 if size >= 18 or (bold and size >= 14) else 4.5): E(f'"{nm}": contrast {c:.1f} for "{words.strip()[:30]}"')
            texts.append((nm, (x, y, w, h) if fill is not None else m['ink'], 'text'))
        for q in {q for q in names if q.startswith('!!') and names.count(q) > 1}: E(f'the Morph name {q} is there twice')
        # what lies on what
        cut = lambda a, b: (max(a[0], b[0]), max(a[1], b[1]), min(a[0] + a[2], b[0] + b[2]), min(a[1] + a[3], b[1] + b[3]))
        for i, (a, ra, ka) in enumerate(texts):
            for b, rb, kb in texts[i + 1:]:
                c = cut(ra, rb)
                if c[2] - c[0] > .03 and c[3] - c[1] > .03: E(f'"{a}" and "{b}" overlap by {c[2] - c[0]:.2f} x {c[3] - c[1]:.2f} in')
            for b, x, y, w, h, blob in pics:
                c = cut(ra, (x, y, w, h))
                if c[2] - c[0] < .03 or c[3] - c[1] < .03 or (ka == 'chart' and MARK.search(b)): continue
                share = self.ink(blob, x, y, w, h, c)
                if share > (.012 if GROUND.search(b) else .002): E(f'"{a}" sits on the ink of "{b}" ({share:.1%} of the overlap)')
        for i, a in enumerate(pics):
            for b in pics[i + 1:]:
                c = cut(a[1:5], b[1:5])
                if c[2] - c[0] < .05 or c[3] - c[1] < .05 or GROUND.search(a[0]) or GROUND.search(b[0]) or '!!today' in (a[0], b[0]): continue
                if self.ink(a[5], *a[1:5], c) > .002 and self.ink(b[5], *b[1:5], c) > .002: (W_ if a[0][:2] == b[0][:2] == '!!' else E)(f'the drawings "{a[0]}" and "{b[0]}" overlap')
        notes = s.notes_slide.notes_text_frame.text if s.has_notes_slide and s.notes_slide.notes_text_frame else ''
        if not notes.strip(): E('no speaker notes')
        high = sum(max(1, -(-width(q, 10.5, False, self.face) // 5.8)) * 10.5 * 1.2 / 72 for q in notes.split('\n'))
        if high > 6.8: W_(f'the notes need {high:.1f} in on a printed notes page, and there are 6.8')
        alt = ' '.join(e.get('descr') or '' for e in s._element.iter(qn('p:cNvPr')))
        for where, t in (('slide', ' '.join(q.text_frame.text for q in s.shapes if q.has_text_frame)), ('notes', notes), ('alt text', alt)):
            for m in re.finditer(r'.{0,24}[\u2012-\u2015\u2212].{0,24}', t): E(f'a long dash in the {where}: {m[0].strip()}')
            for m in re.finditer(r'\b(colors?|centers?|favorites?|behaviors?|canceled|gray|organizations?|apologize)\b', t): W_(f'American spelling in the {where}: {m[0]}')
        return notes

    def background(self, s):
        for part in (s, s.slide_layout):
            for sh in part.shapes:
                if sh.width >= self.p.slide_width * .98 and sh.height >= self.p.slide_height * .98 and sh.shape_type != KIND.PICTURE:
                    c = self.color(sh._element.spPr.find(qn('a:solidFill')))
                    if c: return c
            c = self.color(part._element.find('.//' + qn('p:bg')))
            if c: return c
        return 'FFFFFF'

    def chart(self, n, sh):
        from lxml import etree
        xml = etree.tostring(sh.chart._chartSpace).decode()
        xml = re.sub(r'<c:(valAx|catAx)>(?:(?!</c:\1>).)*?<c:delete val="1"/>.*?</c:\1>', '', xml, flags=re.S)           # a hidden axis has no text
        low = [int(q) / 100 for q in re.findall(r'sz="(\d+)"', xml)]
        if low and min(low) < 14: self.say(n, 'ERROR', f'chart text at {min(low):g} pt')
        if not (sh._element.nvGraphicFramePr.cNvPr.get('descr') or '').strip(): self.say(n, 'ERROR', f'the chart "{sh.name}" has no alt text')

    @staticmethod
    @lru_cache(None)
    def bitmap(blob):
        im = Image.open(io.BytesIO(blob)).convert('RGBA'); flat = Image.new('RGBA', im.size, (255, 255, 255, 255)); flat.alpha_composite(im); return flat.convert('L')

    def ink(self, blob, x, y, w, h, c):
        """How much of the rectangle c is drawn on (darker than light grey)."""
        im = self.bitmap(blob); X, Y = im.width / w, im.height / h
        part = im.crop((int((c[0] - x) * X), int((c[1] - y) * Y), max(1, int((c[2] - x) * X)), max(1, int((c[3] - y) * Y)))); hist = part.histogram(); return sum(hist[:190]) / max(1, sum(hist))

    def run(self):
        minutes = 0
        for n, s in enumerate(self.p.slides, 1):
            notes = self.slide(n, s); m = re.match(r'([\d.]+) MINUTE', notes); minutes += float(m[1]) if m else 0
        bad = sum(k == 'ERROR' for _, k, _ in self.out)
        for n, k, t in self.out: print(f'slide {n:>2}  {k:<5}  {t}')
        print(f'{self.path}: {len(self.p.slides)} slides, {bad} errors, {len(self.out) - bad} warnings' + (f', {minutes:g} minutes in the notes' if minutes else '')); return bad


if __name__ == '__main__':
    sys.exit(1 if sum(Deck(a).run() for a in sys.argv[1:] if not a.startswith('--')) else 0)
