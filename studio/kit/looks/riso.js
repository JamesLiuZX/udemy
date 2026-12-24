// The "riso" look: a two-colour print. Big paper cut-outs in coral and blue ink on bright paper; where the inks lie over each other they turn almost black.
//
//   import { film } from 'kit/looks/riso.js'; import * as A from 'kit/looks/riso-art.js';
//   export default film({ scenes: {
//     two(s, p) {                                                   // s is the ordinary scene, p the sheet that is being printed
//       const me = p.add(520, 640, { k: 1.2 }), H = A.head(me, { ink: 'a', hair: 'b' });
//       H.talk('Hello', 'my name is', { end: true }); me.move('Hello', { x: 700 }, 0.5);
//       p.text('90', { x: 1500, y: 620, size: 420, ink: 'k' }).pop('ninety');
//     } } });
//
// Inks: 'a' coral (a person, the voice), 'b' blue (the machine), 'y' yellow (the mark, the light), 'k' both plates at once (almost black), 'w' bare paper,
// 'd' the same dark in one pass, for type below 60 px: words that are printed twice, two pixels off, get hard to read when they are small,
// 'g' a green that is only for the small light of a camera: use it once in a picture or not at all, and it is seen at once,
// 'r' a darker red for the small numbers and labels of a chart, where coral on paper would be too pale (the pair for two series is 'b' and 'r').
// tint 1 is solid; 0.12 to 0.8 are printed as dots. A shape covers what is behind it. With over: true it is printed on top instead, and the colours mix.
// The dots and the grain belong to the paper: they stand still while a shape moves over them. Every scene is a print of its own: plates that sit
// two or three pixels off, other grain. Shapes move "on twos" (15 pictures a second), like cut-outs under a camera. The scene's camera (s.camTo) moves the sheet.
//
// A scene is made of shots, and every shot is a hard cut:   p.shot(0, 'and then', 'y', g => { ... });   its own ground to the edges, there from one moment to the next.
// p.cut(at) is the moment of the picture in which a cut is really seen: give it to flat type of the page that has to change in the same frame.
// text() takes a function too: g.text(T => String(count(T)), { ... }) for a number that runs.
import { gsap } from 'gsap';
import { clamp, lerp, noise } from '../core.js';

export const PAPER = '#fbfbf9', INK = '#2c2139', INKS = { a: '#ff5b45', b: '#2c62d6', y: '#ffd02e', d: INK, g: '#17a35b', r: '#e2452f' };
const PLATES = ['y', 'a', 'b'], LAT = { a: [1, 1], b: [1, 4], y: [3, 1], d: [1, 4], g: [1, 4], r: [1, 1] }, PITCH = 12, MM = m => new DOMMatrix(m);
const E = n => typeof n === 'function' ? n : gsap.parseEase(n), hex = c => /^#(..)(..)(..)$/.exec(c).slice(1).map(h => parseInt(h, 16));
export const dice = seed => { let a = (seed * 2654435761) >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return (lo, hi) => lo === undefined ? f() : lo + (hi - lo) * f(); };

// ------------------------------------------------------------------ ink
const TILES = new Map(), paths = new Map();
const path = d => { if (d instanceof Path2D) return d; let p = paths.get(d); if (!p) { if (paths.size > 4000) paths.clear(); paths.set(d, p = new Path2D(d)); } return p; };
/** A piece of printed ink that repeats without a seam: dots on their own angle, holes where the paper did not take the ink. */
function tile(ink, tint, D, seed) {
  const key = [ink, tint, D, seed].join(); if (TILES.has(key)) return TILES.get(key);
  const [m, n] = LAT[ink], cell = PITCH * Math.hypot(m, n), rep = Math.max(1, Math.round(420 / cell)), S = Math.round(cell * rep * D), k = S / (cell * rep), cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.fillStyle = INKS[ink];
  if (tint >= 0.995) g.fillRect(0, 0, S, S); else {
    const c = clamp(tint, 0.04, 0.96), holes = c > 0.55, r = PITCH * Math.sqrt((holes ? 1 - c : c) / Math.PI) * k, h = Math.hypot(m, n), u = [PITCH * m / h * k, PITCH * n / h * k], v = [-u[1], u[0]], N = Math.ceil(cell * rep / PITCH) + 2; if (holes) { g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'destination-out'; }
    g.beginPath(); for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const x = i * u[0] + j * v[0] + S / 2, y = i * u[1] + j * v[1] + S / 2; if (x < -r || y < -r || x > S + r || y > S + r) continue; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill(); g.globalCompositeOperation = 'source-over';
  }
  // grain: small gaps, and a slow unevenness in how much ink there is
  const im = g.getImageData(0, 0, S, S), d = im.data, q = Math.max(1, Math.round(D)), R = dice(seed * 13 + ink.charCodeAt(0)), F = 6, f = Array.from({ length: F * F }, () => R()), low = (x, y) => { const X = x / S * F, Y = y / S * F, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, sm = t => t * t * (3 - 2 * t), at = (p, w) => f[(w % F) * F + p % F]; return lerp(lerp(at(i, j), at(i + 1, j), sm(a)), lerp(at(i, j + 1), at(i + 1, j + 1), sm(a)), sm(b)); };
  for (let y = 0; y < S; y += q) for (let x = 0; x < S; x += q) { const l = low(x, y), hole = R() < 0.016 + 0.05 * l * l, a = hole ? 0.25 + 0.35 * R() : 0.93 + 0.07 * (1 - l) - 0.05 * R(); for (let j = 0; j < q && y + j < S; j++) for (let i = 0; i < q && x + i < S; i++) d[((y + j) * S + x + i) * 4 + 3] *= a; }
  g.putImageData(im, 0, 0); TILES.set(key, cv); return cv;
}
const box = (x, y, w, h, r = 0) => r ? `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z` : `M${x},${y} H${x + w} V${y + h} H${x} Z`;
const ring = (x, y, r, R2 = r) => `M${x - r},${y} A${r},${R2} 0 1 1 ${x + r},${y} A${r},${R2} 0 1 1 ${x - r},${y} Z`;
export { box, ring };
const FACE = { display: ['Archivo', 900, 'expanded'], plain: ['Archivo', 760, 'normal'], type: ['Courier Prime', 700, 'normal'] };

// ------------------------------------------------------------------ cut-outs
/** A group of cut-outs with its own place, size and turn. */
export class Cut {
  constructor(sheet, { x = 0, y = 0, k = 1, r = 0, z = 0 } = {}) { Object.assign(this, { sheet, z, kids: [], moves: [], from: -Infinity, to: Infinity, live: null }); this.base = { x, y, k, r, sx: 1, sy: 1 }; }
  t(at) { return typeof at === 'number' ? at : this.sheet.s.at(at); }
  add(x = 0, y = 0, o = {}, fn) { if (typeof o === 'function') { fn = o; o = {}; } const g = new Cut(this.sheet, { x, y, ...o }); this.kids.push(g); this._o = null; fn?.(g); return g; }
  /** Any closed shape. d: path data, or t => path data for one that changes. */
  shape(d, ink = 'a', { tint = 1, over = false, rule = 'nonzero' } = {}) { this.kids.push({ d, ink, tint, over, rule }); return this; }
  /** A stroke of even width. draw: [from, seconds] lets it grow. */
  line(d, w = 14, ink = 'k', { cap = 'round', join = 'round', over = false, tint = 1, draw, dash, ease = 'power2.inOut' } = {}) { this.kids.push({ d, w, ink, cap, join, over, tint, dash, grow: draw && { t: this.t(draw[0]), d: draw[1] ?? 0.4, L: long(d), e: E(ease) } }); return this; }
  rect(x, y, w, h, ink = 'a', { r = 0, ...o } = {}) { return this.shape(box(x, y, w, h, r), ink, o); }
  disc(x, y, r, ink = 'a', { ry, ...o } = {}) { return this.shape(ring(x, y, r, ry), ink, o); }
  /** Printed words. size is the em. face: 'display' (wide and heavy) | 'plain' | 'type' (typewriter, for what was really said). Returns its group. */
  text(str, { x = 0, y = 0, size = 120, ink = 'k', face = 'display', align = 'left', track, line = 1, r = 0, k = 1, z = 0, over = false, read } = {}) {      // read: false (part of a picture, nobody has to read it) | 'quote' (somebody's real words: the checker measures them, but does not count them as our own)
    const g = new Cut(this.sheet, { x, y, r, k, z }), [fam, wt, stretch] = FACE[face] || face, font = `${wt} ${size}px "${fam}"`, sp = (track ?? { display: -0.045, plain: -0.02, type: -0.02 }[face] ?? 0) * size; g.words = { str: String(str), fn: typeof str === 'function' ? str : null, quote: read === 'quote', lines: String(typeof str === 'function' ? str(0) : str).split('\n'), font, stretch, sp, size, align, line, ink, over, read, wt, fam }; g.kids.push({ text: g.words, ink, tint: 1, over }); this.kids.push(g); this._o = null; if (read !== false) this.sheet.labels.push(g); return g;
  }
  /** Whatever fn adds is only seen inside this shape. */
  inside(d, fn) { const g = this.add(); g.clip = d; fn?.(g); return g; }

  // --- time. Every time is a spoken phrase, '#mark' or a second of the scene.
  only(from = -Infinity, to = Infinity) { this.from = this.t(from); this.to = this.t(to); return this; }
  during(...spans) { this.spans = spans.map(([a, b = Infinity]) => [this.t(a), this.t(b)]); return this; }
  move(at, to, dur = 0.5, ease = 'std') { this.moves.push({ t: this.t(at), d: Math.max(1e-4, dur), to, e: E(ease) }); this.moves.sort((a, b) => a.t - b.t); return this; }
  /** Put down on the sheet: there from one picture to the next, with a small bounce. */
  pop(at, { from = 0.7, dur = 0.28, r = 0 } = {}) { const t = this.t(at), b = this.base, k = b.k, R = b.r; this.from = t; b.k = k * from; b.r = R + r; return this.move(t, { k, r: R }, dur, 'snap'); }
  /** Slides in from a side: 'left' | 'right' | 'up' | 'down', dist px. */
  enter(at, side = 'up', { dist = 1100, dur = 0.42, ease = 'snap', r = 0 } = {}) { const t = this.t(at), b = this.base, [dx, dy] = { left: [-dist, 0], right: [dist, 0], up: [0, dist], down: [0, -dist] }[side], x = b.x, y = b.y, R = b.r; this.from = t; b.x += dx; b.y += dy; b.r += r; return this.move(t, { x, y, r: R }, dur, ease); }
  state(T) { const s = { ...this.base }; for (const m of this.moves) { if (T < m.t) break; const q = m.e(clamp((T - m.t) / m.d)); for (const p in m.to) s[p] = lerp(s[p], m.to[p], q); } this.live?.(T, s); return s; }
  matrix(T) { const s = this.state(T); return MM().translate(s.x, s.y).rotate(s.r).scale(s.k * s.sx, s.k * s.sy); }
  on(T) { return T >= this.from && T < this.to && (!this.spans || this.spans.some(([a, b]) => T >= a && T < b)); }
  paint(P, T, M) {
    if (!this.on(T)) return; const m = M.multiply(this.matrix(T)); if (Math.abs(m.a * m.d - m.b * m.c) < 1e-9) return;
    if (this.clip) for (const c of P.all) { c.save(); c.setTransform(m); c.clip(path(typeof this.clip === 'function' ? this.clip(T) : this.clip)); }
    for (const q of (this._o ||= this.kids.map((c, i) => [c, i]).sort((a, b) => (a[0].z || 0) - (b[0].z || 0) || a[1] - b[1]).map(c => c[0]))) q instanceof Cut ? q.paint(P, T, m) : P.print(q, T, m);
    if (this.clip) for (const c of P.all) c.restore();
  }
}
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), long = d => { probe.setAttribute('d', d); return probe.getTotalLength(); };

/** Two or three plates, one ink each. A shape is cut out of every plate and then inked on its own. */
class Press {
  constructor(W, H, D, seed, B = 0) { W += 2 * B; H += 2 * B; Object.assign(this, { W, H, D, seed }); this.c = {}; for (const p of PLATES) { const v = document.createElement('canvas'); v.width = W * D; v.height = H * D; this.c[p] = v.getContext('2d', { willReadFrequently: true }); } this.all = Object.values(this.c); this.pat = {}; this.used = {}; }
  clear() { for (const p of PLATES) { const c = this.c[p]; c.setTransform(1, 0, 0, 1, 0, 0); if (this.used[p]) c.clearRect(0, 0, this.W * this.D, this.H * this.D); this.used[p] = false; } }
  fill(p, ink, tint, m) { const key = ink + tint, q = this.pat[key] ||= this.c[p].createPattern(tile(ink, tint, this.D, this.seed), 'repeat'); q.setTransform(m.inverse()); return q; }
  print(q, T, m) {
    const inks = q.ink === 'k' ? ['a', 'b'] : q.ink === 'w' ? [] : [...q.ink], d = q.text ? null : path(typeof q.d === 'function' ? q.d(T) : q.d); let dash = null; if (q.grow) { const g = q.grow, f = g.e(clamp((T - g.t) / g.d)); if (f <= 0) return; if (f < 1) dash = [g.L * f, g.L * 2]; } if (q.dash) dash = q.dash;
    const put = c => { if (q.text) { const w = q.text; c.font = w.font; c.fontStretch = w.stretch; c.letterSpacing = w.sp + 'px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; (w.fn ? String(w.fn(T)).split('\n') : w.lines).forEach((l, i) => { const W = c.measureText(l).width - w.sp; c.fillText(l, w.align === 'center' ? -W / 2 : w.align === 'right' ? -W : 0, i * w.size * w.line); }); } else if (q.w) { c.lineWidth = q.w; c.lineCap = q.cap; c.lineJoin = q.join; c.setLineDash(dash || []); c.stroke(d); } else c.fill(d, q.rule); };
    for (const p of PLATES) { const c = this.c[p], on = inks.includes(p) ? p : p === 'b' && 'dgr'.includes(q.ink) ? q.ink : ''; if (!on && (q.over || !this.used[p])) continue; c.setTransform(m); if (!q.over && this.used[p]) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; put(c); c.globalCompositeOperation = 'source-over'; } if (on) { c.fillStyle = c.strokeStyle = this.fill(p, on, q.tint, m); put(c); this.used[p] = true; } }
  }
}

/** The sheet of one scene. */
export class Sheet extends Cut {
  constructor(s, { hz = 15, off = 2.6, seed, bg = PAPER, bleed = 0 } = {}) { super(null); this.sheet = this; this.s = s; this.labels = []; this.hz = hz; this.bleed = bleed; const n = seed ?? s.index ?? [...s.id].reduce((a, c) => a + c.charCodeAt(0), 0); this.seed = 1 + n % 7; this.bg = bg; this.off = { a: [0, 0], b: [lerp(-off, off, noise(n, 1)) + Math.sign(noise(n, 2) - 0.5) * 0.8, lerp(-off, off, noise(n, 3))], y: [lerp(-off, off, noise(n, 5)) * 1.4, off * 0.8] }; }
  /** The first picture at or after a moment: a cut at that moment is seen exactly then, in the print and in the flat type of the page. */
  cut(at) { return Math.ceil(this.t(at) * this.hz - 1e-3) / this.hz; }
  /** One shot: a ground to the edges and what stands on it, there from one moment to another (nothing: from the start, to the end). ground: an ink, [ink, tint], or 'w' for paper. */
  shot(from, to, ground, fn) { const g = this.add(0, 0); g.a = from == null || from === 0 ? -Infinity : this.cut(from); g.b = to == null ? Infinity : this.cut(to); g.from = g.a; g.to = g.b; const [ink, tint = 1] = [].concat(ground || 'w'); if (ink !== 'w') g.rect(-60, -60, this.s.W + 120, this.s.H + 120, ink, { tint }); fn?.(g); return g; }
  /** The camera of the scene, as a matrix. */
  view() { const { cam: c, driftV: d } = this.s, z = c.zoom * (d?.z ?? 1); return MM().translate(this.s.W / 2, this.s.H / 2).scale(z).rotate(c.rot || 0).translate(-(c.x + (d?.x || 0)), -(c.y + (d?.y || 0))); }
  done() {
    const s = this.s, D = window.devicePixelRatio || 1, cv = document.createElement('canvas'); cv.width = s.W * D; cv.height = s.H * D; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; s.back.appendChild(cv); const c = cv.getContext('2d', { willReadFrequently: true }), B = this.bleed, P = new Press(s.W, s.H, D, this.seed, B); let last = '';
    const draw = t => { const T = Math.floor(t * this.hz + 1e-4) / this.hz, V = this.view(), key = T + '|' + V.toString(); if (key === last && !this.free) return; last = key; P.clear(); this.paint(P, T, (B ? MM().translate(B * D, B * D) : MM()).scale(D).multiply(V)); c.globalCompositeOperation = 'source-over'; c.fillStyle = this.bg; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'multiply'; for (const p of PLATES) if (P.used[p]) c.drawImage(P.c[p].canvas, (this.off[p][0] - B) * D, (this.off[p][1] - B) * D); under(T, V); };
    // Printed words have an invisible twin in the page, so that the checker can measure them: as large as the ink is, in the colour of the ink, on the colour that is really printed round it.
    for (const g of this.labels) { const w = g.words, e = document.createElement('div'), q = e.appendChild(document.createElement('div')), m = document.createElement('canvas').getContext('2d'); m.font = w.font; m.fontStretch = w.stretch; m.letterSpacing = w.sp + 'px'; q.textContent = w.lines.join('\n'); if (w.quote) e.className = 'ui';
      const fit = L => { const M = L.map(l => m.measureText(l)), W = Math.max(...M.map(x => x.width - w.sp)), up = Math.max(1, M[0].actualBoundingBoxAscent), dn = Math.max(0, M.at(-1).actualBoundingBoxDescent), f = M[0], base = (w.size * w.line - f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 + f.fontBoundingBoxAscent; Object.assign(g, { W, up, H: up + dn + (L.length - 1) * w.size * w.line, dx: w.align === 'center' ? -W / 2 : w.align === 'right' ? -W : 0 }); g.top = up - base; e.style.width = W + 'px'; e.style.height = g.H + 'px'; q.style.top = g.top + 'px'; };
      e.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;pointer-events:none;clip-path:polygon(0 0,0 0,0 0)'; q.style.cssText = `position:absolute;left:0;white-space:pre;font:${w.wt} ${w.size}px/${w.line} "${w.fam}";font-stretch:${w.stretch};letter-spacing:${w.sp}px;color:${w.ink === 'k' ? INK : INKS[w.ink] || PAPER}`; fit(w.lines); s.world.appendChild(e); g.twin = e;
      const up = k0 => { const out = []; const go = (n, trail) => { for (const k of n.kids) if (k instanceof Cut) { if (k === k0) { out.push(...trail, k); return true; } if (go(k, [...trail, k])) return true; } }; go(this, []); return out; }, chain = up(g); g.at = null; s.onFrame(t => { const on = chain.every(c => c.on(t)); e.style.display = on ? '' : 'none'; if (!on) { g.at = null; return; } if (w.fn) { const v = String(w.fn(t)); if (q.textContent !== v) { q.textContent = v; fit(v.split('\n')); } } g.at = chain.reduce((M, c) => M.multiply(c.matrix(t)), MM()).translate(g.dx, -g.up); const M = g.at, k = Math.hypot(M.a, M.b) || 1e-6; if (Math.abs(Math.atan2(M.b, M.a)) > 0.45) { e.style.display = 'none'; g.at = null; return; } if (Math.abs(M.b) < k * 0.004) { if (g.tilt) { fit(q.textContent.split('\n')); q.style.left = 0; g.tilt = 0; } e.style.transform = M.toString(); return; }
        const P4 = [[0, 0], [g.W, 0], [g.W, g.H], [0, g.H]].map(([x, y]) => M.transformPoint({ x, y })), x0 = Math.min(...P4.map(v => v.x)), y0 = Math.min(...P4.map(v => v.y)), w1 = (Math.max(...P4.map(v => v.x)) - x0) / k, h1 = (Math.max(...P4.map(v => v.y)) - y0) / k; g.tilt = 1; e.style.width = w1 + 'px'; e.style.height = h1 + 'px'; q.style.left = (w1 - g.W) / 2 + 'px'; q.style.top = g.top + (h1 - g.H) / 2 + 'px'; e.style.transform = `translate(${x0}px,${y0}px) scale(${k})`; }); }
    // What is printed round a word: the mean of all pixels in its box that are not its own ink. Looked up twice a second, for the checker only.
    const under = (T, V) => { for (const g of this.labels) { if (!g.at || (g.seen !== undefined && Math.abs(T - g.seen) < 0.5)) continue; g.seen = T; const m = V.multiply(g.at), P4 = [[0, 0], [g.W, 0], [g.W, g.H], [0, g.H]].map(([x, y]) => m.transformPoint({ x, y })), x0 = Math.max(0, Math.min(...P4.map(q => q.x)) * D | 0), y0 = Math.max(0, Math.min(...P4.map(q => q.y)) * D | 0), x1 = Math.min(cv.width, Math.max(...P4.map(q => q.x)) * D | 0), y1 = Math.min(cv.height, Math.max(...P4.map(q => q.y)) * D | 0); if (x1 - x0 < 4 || y1 - y0 < 4) continue;
      const w = x1 - x0, h = y1 - y0, d = c.getImageData(x0, y0, w, h).data, own = hex(g.words.ink === 'k' ? INK : INKS[g.words.ink] || PAPER), st = Math.max(1, Math.round(Math.sqrt(w * h / 3000))), sum = [0, 0, 0]; let n = 0; for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) { const i = (y * w + x) * 4; if (Math.abs(d[i] - own[0]) + Math.abs(d[i + 1] - own[1]) + Math.abs(d[i + 2] - own[2]) < 110) continue; n++; for (let j = 0; j < 3; j++) sum[j] += d[i + j]; } if (n > 12) g.twin.style.backgroundColor = `rgb(${sum.map(v => Math.round(v / n))})`; } };
    s.onFrame(draw); draw(0); return this;
  }
}

/** Everything a film in this look needs. scenes: { id: (s, p) => { ... } }. opt per film: hz, off, bleed (px that the plates are larger than the frame: 8 keeps a colour whole at the edges, although the plates sit a little off). */
export function film({ scenes, hz, off, bg, bleed, ...rest }) {
  return { theme: 'riso', ...rest, scenes: Object.fromEntries(Object.entries(scenes).map(([id, fn]) => [id, async (s, ep) => { await Promise.all(['900 100px Archivo', '700 100px "Courier Prime"'].map(f => document.fonts.load(f))); const p = new Sheet(s, { hz, off, bg, bleed }); await fn(s, p, ep); p.done(); }])) };
}
