/* The sheet of plate paper: a canvas that fills the frame, a camera over it, and a list of things that lie on it in the order of their z. world.js explains how to use it.
   A frame is drawn again only when something on the sheet has changed. What lies under the lowest moving thing is kept as one picture, so a moving insect costs an insect and not a page. */
import { INK, PAPER, RED, BLUE, GREEN, YEL, clamp, lerp, smooth, TAU, RAD, rnd, Track, EASE, R3, curve, cut, cuts, trace, swell, wash, brush, hatch, clouds, spare, done, ragged } from './grave.js';
/* Every canvas here is drawn by the processor and stays in ordinary memory: without a graphics card that is several times faster than an emulated one. */
import { SOFT } from './grave.js';
import { gsap } from '/studio/engine/runtime.js';
import { loadBugs, drawBug, feet, poseM, GAIT, T, mul, apply, inverse, layer, lay, tint } from './bugs.js';
const HERE = new URL('.', import.meta.url).href, cache = {};
export const picture = src => cache[src] ||= (async () => { const im = new Image(); im.src = src.startsWith('/') ? src : HERE + 'assets/' + src; await im.decode(); return createImageBitmap(im); })();
/** Baked things that are also used as small stamps (burr, chair): the picture and its joint. */
export const BAKED = {};
export const FACE = { print: "400 {}px Plate", bold: "700 {}px Plate", italic: "italic 400 {}px Plate", fat: "400 {}px 'Plate Fat'", hand: "400 {}px 'Plate Hand'" };
const font = (f, size) => (FACE[f] || f).replace('{}', size), norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}%.,]/gu, '').replace(/^[.,]+|[.,]+$/g, '');
const measure = new OffscreenCanvas(8, 8).getContext('2d');
export const widthOf = (text, face, size) => { measure.font = font(face, size); measure.wordSpacing = face === 'hand' ? -size * .14 + 'px' : '0px'; return measure.measureText(text).width; };
/** Her writing: a steel nib held at an angle, so the stroke swells and thins; the ink stands thicker in some places than in others. */
export function script(g, text, x, y, size, colour) { const w = widthOf(text, 'hand', size), L = layer(g, [x - size * .3, y - size * 1.25, x + w + size * .3, y + size * .75], q => { q.font = font('hand', size); q.wordSpacing = -size * .14 + 'px'; q.textBaseline = 'alphabetic'; q.fillStyle = q.strokeStyle = colour; q.lineJoin = 'round'; q.lineWidth = size * .006; const n = 6, l = size * .040; for (let i = 0; i <= n; i++) { const u = (i / n - .5) * l; q.fillText(text, x + u * .80, y - u * .60); } q.strokeText(text, x, y); if (size > 70) clouds(q, [x - size, y - size * 1.4, x + w + size, y + size], colour, { light: .20, dark: 0, scale: clamp(size / 520, .16, .6), mode: 'source-atop' }); }); if (!L) return; g.save(); g.globalCompositeOperation = 'multiply'; lay(g, L); done(L.g); g.restore(); }

/** Anything on the sheet. z: what lies on top. from, until: when it is there at all. sig(t) says in a few numbers what it looks like; draw(g, t) draws it in units of the sheet. */
export class Thing {
  constructor(p, z = 10) { this.p = p; this.z = z; this.t0 = 0; this.t1 = Infinity; p.add(this); }
  on(t) { this.t0 = this.p.s.at(t); return this; } off(t) { this.t1 = this.p.s.at(t); return this; }
  there(t) { return t >= this.t0 - 1e-6 && t < this.t1; }
  sig() { return ''; } draw() {} words() { return ''; }
}

const onStage = new Set();
export class Page {
  /** Everything is loaded before the scene goes on: const p = await sheet(s, {...}) */
  static async open(s, { ground = 'paper', bugs = [], levels = ['s', 'm'], pics = {}, props = [], tone } = {}) {
    const p = new Page(s); await Promise.all([...Object.keys(FACE).map(f => document.fonts.load(font(f, 40), 'Aa0'))]); props = [...new Set(props.flatMap(n => n === 'burr' || n === 'chair' ? [n, n + '-s'] : [n]))]; const names = { ...pics, ...Object.fromEntries(props.map(n => [n, `props/${n}.webp`])), digits: 'digits.webp', sheet: 'paper.webp' }; if (PLACES.has(ground)) Object.assign(names, { line: ground + '-line.webp', wash: ground + '-wash.webp' });
    [p.digits, p.joints] = await Promise.all(['digits', 'props/props'].map(n => cache[n + '_'] ||= fetch(HERE + `assets/${n}.json`).then(r => r.json()))); const [, ...im] = await Promise.all([loadBugs(bugs, levels), ...Object.values(names).map(picture)]); p.pics = Object.fromEntries(Object.keys(names).map((k, i) => [k, im[i]])); for (const n of props) BAKED[n] = { im: p.pics[n], j: p.joints[n] };
    if (p.pics.line) p.ground = new Place(p, p.pics.line, p.pics.wash, tone ?? 1); else if (ground === 'paper') p.ground = new Ground(p, p.pics.sheet); else if (ground && ground !== 'none') s.fail(`no ground "${ground}": paper, none, ${[...PLACES].join(', ')}`); return p;
  }
  constructor(s) {
    for (const q of onStage) if (!q.s.mounted || q.s.root !== q.root) { q.empty(); onStage.delete(q); } onStage.add(this); this.root = s.root;
    this.s = s; this.W = s.W; this.H = s.H; this.items = []; const c = this.cv = document.createElement('canvas'); c.page = this; c.width = s.W; c.height = s.H; c.style.cssText = `position:absolute;left:0;top:0;width:${s.W}px;height:${s.H}px`; s.back.appendChild(c); this.g = c.getContext('2d', SOFT); this.mirror = s.html('<div class="plate-words" data-lint="off"></div>', s.hud);
    s.onFrame(t => { this.frame(t); gsap.ticker.sleep(); });                       // the timeline wakes GSAP's own clock at every seek, and that clock then asks for new pictures as fast as it can while the photograph is taken: 200 ms of a processor for nothing
  }
  /** The scene has been taken down: its canvases are given back at once, and not when the browser gets round to it (a sheet has 17 MB of them, a painted place 33). */
  empty() { for (const c of [this.cv, this.keep, ...this.items.flatMap(i => [i.full, i.bare, i.all, ...(Array.isArray(i.sheets) ? i.sheets : [])])]) if (c instanceof HTMLCanvasElement) c.width = c.height = 0; this.items = []; }
  add(x) { this.items.push(x); this.sorted = false; return x; }
  /** The camera of the scene (s.camTo works as in every film), as a matrix. */
  matrix(t, W = this.W, H = this.H) { const c = this.s.cam, d = this.s.driftV, z = c.zoom * d.z, a = c.rot * RAD, C = Math.cos(a) * z, S = Math.sin(a) * z, X = c.x + d.x, Y = c.y + d.y; return [C, S, -S, C, W / 2 - C * X + S * Y, H / 2 - S * X - C * Y]; }
  frame(t) {
    if (!this.sorted) { this.items = this.items.map((x, i) => [x, i]).sort((a, b) => a[0].z - b[0].z || a[1] - b[1]).map(q => q[0]); this.sorted = true; }
    const M = this.matrix(t), cam = M.map(v => Math.round(v * 1000) / 1000).join(), seen = this.items.filter(x => x.there(t)), sig = seen.map(x => this.items.indexOf(x) + ':' + x.sig(t)), L = this.last; if (L && L.cam === cam && L.sig.length === sig.length && L.sig.every((v, i) => v === sig[i])) return;
    let m = 0; if (L && L.cam === cam) while (m < sig.length && sig[m] === L.sig[m]) m++; const K = this.kept, ok = K && K.cam === cam && K.sig.length <= sig.length && K.sig.every((v, i) => v === sig[i]), run = (g, a, b) => { for (let i = a; i < b; i++) { g.setTransform(...M); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; seen[i].draw(g, t); } }; let from = 0;
    if (ok && (K.sig.length >= m || this.lastM !== m)) from = K.sig.length; else if (m > 0) { if (!this.keep) { this.keep = document.createElement('canvas'); this.keep.width = this.W; this.keep.height = this.H; } const k = this.keep.getContext('2d', SOFT); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, this.W, this.H); run(k, 0, m); this.kept = { cam, sig: sig.slice(0, m) }; from = m; } this.lastM = m;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (from) g.drawImage(this.keep, 0, 0); else g.clearRect(0, 0, this.W, this.H); run(g, from, seen.length); g.setTransform(1, 0, 0, 1, 0, 0); this.last = { cam, sig };
    const say = seen.map(x => x.words(t)).filter(Boolean).join(' · '); if (say !== this.said) { this.said = say; this.mirror.textContent = say; }
  }
}

/** The ground: the sheet of plate paper itself. */
class Ground extends Thing { constructor(p, im) { super(p, 0); this.im = im; } draw(g) { const { W, H } = this.p; g.fillStyle = PAPER; g.fillRect(-W, -H, W * 3, H * 3); g.imageSmoothingQuality = 'high'; g.drawImage(this.im, 0, 0, W, H); } }
export const PLACES = new Set(['meadow', 'night', 'leaf', 'grass', 'pond', 'porch']);
let tooth = null; const grain = () => { if (tooth) return tooth; const n = 512, c = new OffscreenCanvas(n, n), g = c.getContext('2d'), d = g.createImageData(n, n), R = rnd(19), f = new Float32Array(n * n).map(() => R()), at = (x, y) => f[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) v += at(x + i, y + j); let w = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) w += at(x + i * 2, y + j * 2 + 100); const q = 247 + (v / 9 - .5) * 26 + (w / 16 - .5) * 30, i = (y * n + x) * 4; d.data[i] = q - 2; d.data[i + 1] = q + 1; d.data[i + 2] = q + 1; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return tooth = c; };
/** The edge of a wash that is still running, r px from where the brush touched. */
export function stain(x, y, r) { const P = curve(Array.from({ length: 34 }, (_, i) => { const a = i / 34 * TAU, n = 1 + .10 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 7 + 2) + .035 * Math.sin(a * 13); return [x + Math.cos(a) * r * n, y + Math.sin(a) * r * .8 * n]; }), true, 4), path = new Path2D(); trace(path, P); path.closePath(); path.P = P; return path; }
const bare_ = new WeakMap();
/** A baked thing as it came from the press: its dark lines, and paper where the colour was. Made once for each picture. */
export function bare(im) {
  let c = bare_.get(im); if (c) return c; c = new OffscreenCanvas(im.width, im.height); const g = c.getContext('2d', SOFT), P = [243, 246, 246], I = [24, 29, 42]; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), q = d.data;
  for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const k = clamp((.30 - (q[i] * .3 + q[i + 1] * .59 + q[i + 2] * .11) / 255) / .13); for (let j = 0; j < 3; j++) q[i + j] = P[j] + (I[j] - P[j]) * k; } g.putImageData(d, 0, 0); bare_.set(im, c); return c;
}
/** A painted place that goes to the edges: the engraving, and the colour that was put on it by hand. tone 0: the bare print. */
export class Place extends Thing {
  constructor(p, line, wash, tone) { super(p, 0); const make = col => { const c = document.createElement('canvas'); c.width = line.width; c.height = line.height; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'multiply'; if (col) g.drawImage(wash, 0, 0, c.width, c.height); g.drawImage(line, 0, 0); return c; }; this.full = make(true); this.bare = null; this.make = make; this.tone = new Track(tone); this.from = [0, 0]; if (tone < 1) this.bare = make(false); }
  /** The colour runs over the print, from a point outwards. to 0: a bare print again (a cut). */
  paint(t, { from = [this.p.W * .3, this.p.H * .7], dur = 1.4, to = 1 } = {}) { this.bare ||= this.make(false); this.from = from; this.tone.to(this.p.s.at(t), to, dur, 'camera'); return this; }
  sig(t) { return R3(this.tone.at(t)); }
  draw(g, t) { const { W, H } = this.p, q = this.tone.at(t); g.imageSmoothingQuality = 'high'; g.drawImage(q >= 1 ? this.full : this.bare, 0, 0, W, H); if (q <= 0 || q >= 1) return; const [x, y] = this.from, r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.2 * q, path = stain(x, y, r), P = path.P; g.save(); g.clip(path); g.drawImage(this.full, 0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .5; g.beginPath(); trace(g, P); g.closePath(); g.save(); const ring = new Path2D(); trace(ring, P); ring.closePath(); trace(ring, P.map(([a, b]) => [x + (a - x) * (1 - 18 / r), y + (b - y) * (1 - 18 / r)]).reverse()); ring.closePath(); g.clip(ring); g.drawImage(this.full, 0, 0, W, H); g.restore(); g.restore(); }
}

/** A baked picture on the sheet. x, y: where its joint is; w: its width in px. */
export class Pic extends Thing {
  constructor(p, im, { x = 0, y = 0, w, rot = 0, z = 5, ax = .5, ay = .5, flip = 1, mode, alpha = 1, tone = 1 } = {}) { super(p, z); this.im = im; this.tone = new Track(tone); this.k = (w || im.width) / im.width; this.pos = new Track([x, y]); this.rot = new Track(rot); this.size = new Track(1); Object.assign(this, { ax, ay, flip, mode, alpha }); }
  to(t, [x, y], dur = .6, ease = 'inout') { this.pos.to(this.p.s.at(t), [x, y], dur, ease); return this; } turn(t, deg, dur = .5, ease = 'inout') { this.rot.to(this.p.s.at(t), deg, dur, ease); return this; } grow(t, v, dur = .5, ease = 'inout') { this.size.to(this.p.s.at(t), v, dur, ease); return this; }
  /** The colour runs in, from its joint (its foot, its stalk, the nib), or from a point of the picture: [0, 0] is the upper left corner of it, [1, 1] the lower right. */
  paint(t, { dur = .9, from, to = 1 } = {}) { this.tone.to(this.p.s.at(t), to, dur, 'out'); this.brush = from; return this; }
  sig(t) { return R3([this.pos.at(t), this.rot.at(t), this.size.at(t), this.tone.at(t)]); }
  draw(g, t) { const [x, y] = this.pos.at(t), k = this.k * this.size.at(t); g.save(); g.translate(x, y); g.rotate(this.rot.at(t) * RAD); g.scale(k * this.flip, k); if (this.mode) g.globalCompositeOperation = this.mode; g.globalAlpha = this.alpha; g.imageSmoothingQuality = 'high'; this.body(g, t); g.restore(); }
  body(g, t) { const { im } = this, w = im.width, h = im.height, X = -w * this.ax, Y = -h * this.ay, q = this.tone.at(t); g.drawImage(q < 1 ? bare(im) : im, X, Y); if (q <= 0 || q >= 1) return; const [u, v] = this.brush || [this.ax, this.ay], r = Math.hypot(Math.max(u, 1 - u) * w, Math.max(v, 1 - v) * h) * 1.45 * q; g.save(); g.clip(stain(X + u * w, Y + v * h, r)); g.drawImage(im, X, Y); g.restore(); }
}

/** Printed text. **bold**, _italic_, and a line that begins with "* " gets a printed leaf in front. */
export class Print extends Thing {
  constructor(p, text, { x = 150, y = 160, w = 1620, size = 58, lead = 1.46, face = 'print', colour = INK, z = 20, gap = .55, indent = 0, wear = 1, align = 'left', rot = 0 } = {}) {
    super(p, z); Object.assign(this, { x, y, w, size, lead: size * lead, colour, wear, face, rot, list: [], leaves: [], marks: [] }); let by = y + size * .78, line = 0;
    for (const para of text.replace(/\r/g, '').split('\n')) {
      if (!para.trim()) { by += this.lead * gap; continue; } let t = para, x0 = x; if (/^\* /.test(t)) { t = t.slice(2); this.leaves.push([x + size * .28, by - size * .24, this.list.length]); x0 = x + size * 1.02; } let cx = x0, st = face; const space = widthOf(' ', face, size), row = []; const flush = () => { const width = row.length ? row.at(-1).x + row.at(-1).w - x0 : 0, dx = align === 'centre' ? (w - width) / 2 : align === 'right' ? w - width : 0; for (const q of row) q.x += dx; row.length = 0; };
      for (const chunk of t.split(/(\*\*|__)/)) { if (chunk === '**') { st = st === 'bold' ? face : 'bold'; continue; } if (chunk === '__') { st = st === 'italic' ? face : 'italic'; continue; }
        for (const piece of chunk.split(/( +)/)) { if (!piece) continue; if (/^ +$/.test(piece)) { cx += space; continue; } const ww = widthOf(piece, st, size), glued = row.length && Math.abs(row.at(-1).x + row.at(-1).w - cx) < .01; if (cx + ww > x + w && !glued && row.length) { flush(); by += this.lead; line++; cx = x0 + indent; } const q = { t: piece, x: cx, y: by, w: ww, face: st, line, i: this.list.length, hide: null, to: null }; this.list.push(q); row.push(q); cx += ww; } }
      flush(); by += this.lead; line++;
    }
    this.h = by - y - this.lead + size * .3; this.lines = line; this.bottom = by - this.lead;
  }
  /** The place of a phrase: { x, y, w, h, base, words, x1, cx, cy }. n: which one, if it stands there more than once. */
  find(phrase, n = 1) { const want = phrase.split(/\s+/).map(norm).filter(Boolean), have = this.list.map(q => norm(q.t)); for (let i = 0; i + want.length <= have.length; i++) if (want.every((w, k) => have[i + k] === w) && !--n) { const words = this.list.slice(i, i + want.length); return this.box(words); } this.p.s.fail(`"${phrase}" is not printed here: ${this.list.map(q => q.t).join(' ').slice(0, 200)}`); return this.box([this.list[0]]); }
  box(words) { const rows = []; for (const w of words) { const r = rows.at(-1); if (r && r.line === w.line) { r.w = w.x + w.w - r.x; r.words.push(w); } else rows.push({ x: w.x, w: w.w, line: w.line, base: w.y, words: [w], y: w.y - this.size * .74, h: this.size * .98 }); } const r = rows[0]; return { ...r, rows, words, item: this, size: this.size, x1: r.x + r.w, cx: r.x + r.w / 2, cy: r.base - this.size * .30 }; }
  /** One letter of a phrase: its box, its face and its size, for an insect that pretends to be it. */
  letter(phrase, i = 0, n = 1) { const f = this.find(phrase, n), q = f.words[0], a = widthOf(q.t.slice(0, i), q.face, this.size), b = widthOf(q.t.slice(0, i + 1), q.face, this.size); return { ...f, x: q.x + a, w: b - a, x1: q.x + b, cx: q.x + (a + b) / 2, base: q.y, letter: q.t[i], at: i, word: q, words: [q], cy: q.y - this.size * .35 }; }
  /** The printed leaf in front of the n-th point, for an insect that pretends to be it. */
  leafAt(n = 1) { const [x, y] = this.leaves[n - 1] || (this.p.s.fail(`no line ${n} with a leaf in front`), [this.x, this.y]); return { x: x - this.size * .3, y: y - this.size * .3, w: this.size * .6, h: this.size * .6, x1: x + this.size * .3, cx: x, cy: y, base: y + this.size * .24, size: this.size, item: this, words: [], rows: [], leaf: n - 1 }; }
  /** Take words away from a moment on (an insect has walked off with them). i: only this letter of the first word. */
  lose(t, box, back = Infinity) { this.marks.push({ t: this.p.s.at(t), t1: back === Infinity ? back : this.p.s.at(back), words: new Set(box.words.map(w => w.i)), at: box.letter !== undefined ? box.at : null, leaf: box.leaf }); return this; }
  /** Words in another colour of ink from a moment on. */
  ink(t, box, colour) { this.marks.push({ t: this.p.s.at(t), t1: Infinity, words: new Set(box.words.map(w => w.i)), colour }); return this; }
  /** Words arrive as a printer sets them: one after the other, `each` seconds apart, starting at t. */
  set(t, each = .05) { this.setAt = this.p.s.at(t); this.each = each; return this; }
  count(t) { return this.setAt === undefined ? this.list.length : clamp(Math.floor((t - this.setAt) / this.each) + 1, 0, this.list.length); }
  sig(t) { return this.count(t) + '/' + this.marks.map(m => +(t >= m.t && t < m.t1)).join(''); }
  words(t) { const n = this.count(t), gone = new Set(this.marks.filter(m => !m.colour && m.at === null && t >= m.t && t < m.t1).flatMap(m => [...m.words])); return this.list.slice(0, n).filter(q => !gone.has(q.i)).map(q => q.t).join(' '); }
  draw(g, t) {
    const n = this.count(t), on = this.marks.filter(m => t >= m.t && t < m.t1), paint = q => { q.textBaseline = 'alphabetic'; q.lineJoin = 'round'; for (const w of this.list.slice(0, n)) { const m = on.filter(m => m.words.has(w.i)), gone = m.find(m => !m.colour); if (gone && gone.at === null) continue; q.font = font(w.face, this.size); q.fillStyle = q.strokeStyle = m.find(m => m.colour)?.colour || this.colour; q.lineWidth = this.size * .011; if (gone) { const a = w.t.slice(0, gone.at), b = w.t.slice(gone.at + 1); if (a) { q.fillText(a, w.x, w.y); q.strokeText(a, w.x, w.y); } if (b) { const dx = widthOf(w.t.slice(0, gone.at + 1), w.face, this.size); q.fillText(b, w.x + dx, w.y); q.strokeText(b, w.x + dx, w.y); } } else { q.fillText(w.t, w.x, w.y); q.strokeText(w.t, w.x, w.y); } } this.leaves.forEach(([x, y, i], k) => { if (i < n && !on.some(m => m.leaf === k)) leafSign(q, x, y, this.size * .62, this.colour); }); };
    g.save(); if (this.rot) { g.translate(this.x, this.y); g.rotate(this.rot * RAD); g.translate(-this.x, -this.y); }
    if (!this.wear) { paint(g); g.restore(); return; } const L = layer(g, [this.x - 30, this.y - this.size, this.x + this.w + 60, this.y + this.h + this.size], paint); if (L) { worn(L); g.globalCompositeOperation = this.colour === PAPER ? 'source-over' : 'multiply'; lay(g, L); done(L.g); } g.restore();
  }
}
/** The ink did not take everywhere. */
let wearTile = null; function worn(L) { if (!wearTile) { const c = wearTile = new OffscreenCanvas(384, 384), g = c.getContext('2d'), d = g.createImageData(384, 384), R = rnd(5), f = new Float32Array(147456).map(() => R()), at = (x, y) => f[((y + 384) % 384) * 384 + (x + 384) % 384]; for (let y = 0; y < 384; y++) for (let x = 0; x < 384; x++) { const v = (at(x, y) + at(x + 1, y) + at(x, y + 1) + at(x + 1, y + 1)) / 4, w = (at((x >> 5) + 9, (y >> 5) + 3) * .5 + at((x >> 4) + 40, (y >> 4) + 90) * .5); d.data[(y * 384 + x) * 4 + 3] = clamp((v * .8 + w * .34 - .74) * 5.5) * 190; } g.putImageData(d, 0, 0); } const q = L.g; q.save(); q.resetTransform(); q.globalCompositeOperation = 'destination-out'; const p = q.createPattern(wearTile, 'repeat'); p.setTransform(new DOMMatrix([L.M.a, L.M.b, L.M.c, L.M.d, L.M.e - L.x, L.M.f - L.y])); q.fillStyle = p; q.fillRect(0, 0, L.w, L.h); q.restore(); }
/** The sign of the AI: the leaf that printers have put in front of a paragraph for five hundred years. s: its size. grow: how far it has unrolled. */
export function leafSign(g, x, y, s, colour = INK, grow = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = colour; const b = [[.50, -.02], [.30, -.36], [-.04, -.50], [-.30, -.36], [-.26, -.14], [-.44, .02], [-.42, .28], [-.18, .38], [.10, .24], [.34, .06]]; g.beginPath(); trace(g, curve(b, true, 6)); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const vein = (P, w) => { g.beginPath(); trace(g, swell(curve(P, false, 8), w)); g.closePath(); g.fill(); }; vein([[-.20, -.09], [.10, -.08], [.44, -.02]], [.055, .04, .01]); vein([[.02, -.08], [-.02, -.22], [-.10, -.34]], [.035, .025, .005]); vein([[-.04, -.07], [-.14, .06], [-.24, .20]], [.035, .025, .005]); g.globalCompositeOperation = 'source-over'; g.fillStyle = colour; cut(g, [[-.24, -.12], [-.48, -.20], [-.62, .02], [-.52, .24], [-.60, .42]], [.09, .06, .07, .05, .02], { colour }); g.restore();
}
