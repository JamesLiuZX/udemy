// The "ledger" look: an investigator's desk. Real archive pictures, engraved certificates, register pages, stamps, twine.
//
//   import { bring, desk, camera, HUE } from 'kit/looks/ledger.js';
//   import * as A from 'kit/looks/ledger-art.js';                    // the things that lie on the desk
//   async hook(s) {
//     await bring(s, 'nyse-1903-cut.png');                           // pictures from assets/archive, before they are used
//     const cam = camera(s, { x: 960, y: 540, zoom: 1 }), d = desk(s);
//     const page = d.add(A.registerPage({ ... }), { x: 960, y: 700, r: -1 });   // x, y is the centre of the piece
//     page.add(A.rubber(['LEGAL', 'RECORD']), { x: 900, y: 400, r: -8, blend: 'multiply' }).stamp('legal');   // a child sticks to its page
//     d.add(A.cutout('nyse-1903-cut.png', { w: 900 }), { x: 1200, y: 600 }).slap('stock market');
//     cam.to({ x: 1200, y: 600, zoom: 1.6 }, 'stock market', 1.2);
//   }
//
// How the look moves
//   1. The camera glides at full frame rate over one large desk. Every piece of paper moves on twos (15 poses a second) or
//      threes (10): stepped(). That difference is the whole feel, so never tween a piece smoothly and never step the camera.
//   2. A piece has a height above the desk. Its shadow is computed from it, so paper that lands really lands.
//   3. Nothing fades. Paper is slapped down, slid, torn, stamped, pulled by the twine, or it is simply there on the next pose.
//   4. Things arrive crooked and stay slightly crooked: 0.5 to 4 degrees.
//
// The desk is one canvas in s.back, painted from time alone with the scene camera, so any kit component laid in s.world
// (text, charts, marks) sits on it and moves with it. Pieces are baked once per page and only moved after that.
import { gsap, CustomEase } from 'gsap';
import { clamp, lerp } from '../core.js';

export const HUE = { desk: '#dce6db', paper: '#f1f5ef', cool: '#e6eeea', news: '#e3e4df', ink: '#17191b', red: '#d23a1c', green: '#2f7f55', deep: '#1c5a40', blue: '#1c5c8c', manila: '#dfc68d', pink: '#eebfb4', canary: '#ecd98e', sky: '#b9d2dc', line: '#8db1a8' };
const ARCHIVE = '/studio/assets/archive/';
CustomEase.create('glide', '0.45,0.05,0.2,1');          // the camera between two places on the desk
CustomEase.create('fall', '0.55,0,1,0.6');              // a stamp, a heavy book
CustomEase.create('pull', '0.7,0,0.25,1');              // something yanked by the twine
const E = e => (typeof e === 'function' ? e : gsap.parseEase(e || 'glide'));

/** A small random generator. const r = dice(7); r() is 0..1, r(a, b) is a..b. */
export const dice = seed => { let a = (seed * 2654435761 + 99) >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return (lo, hi) => (lo === undefined ? f() : lo + (hi - lo) * f()); };

/** Stop motion: the time that a piece sees. n = 2 is 15 poses a second at 30 fps, 3 is 10, 0 is smooth.
 *  The half frame keeps a change of pose out of the open shutter when the camera has motion blur. */
export const stepped = (t, n = 2, fps = 30) => (n ? Math.floor((t * fps + 0.5) / n) * n / fps : t);
/** Paper takes 15 poses a second, the camera 30. A cut that falls between two poses would show one frame of the old papers from the new place,
 *  which is an empty desk. So a cut waits for the next pose. Use it for anything else that is drawn on every frame. */
export const onPose = t => 2 * Math.ceil((t * 30 - 3e-5) / 2) / 30 - 0.008;                  // a quarter of a frame early: the times of the scenes are rounded

/** A value over time. const x = track(0).to(100, 1.2, 0.6); x(1.5) is a number. */
export function track(v0) {
  const seg = [], f = t => { let v = v0; for (const q of seg) { if (t < q.t - 1e-6) break; const p = q.d > 0 ? clamp((t - q.t) / q.d) : 1; v += ((typeof q.v === 'function' ? q.v(t) : q.v) - v) * (p >= 1 ? 1 : q.e(p)); } return v; };
  f.to = (v, t, d = 0.5, e = 'std') => { seg.push({ v, t, d, e: E(e) }); seg.sort((a, b) => a.t - b.t); return f; };
  f.set = (v, t) => f.to(v, t, 0); f.start = v => { v0 = v; return f; }; f.busy = () => seg.length > 0; return f;
}
const asTrack = v => (typeof v === 'function' ? v : track(v));

// ------------------------------------------------------------------ pictures
const PIC = new Map();
/** Load archive pictures before a scene is built: await bring(s, 'nyse-1903-cut.png', '/episodes/x/assets/y.jpg'). */
export async function bring(s, ...names) { await s.load(Promise.all(names.flat().map(async n => { if (PIC.has(n)) return; const im = new Image(); im.src = n[0] === '/' ? n : ARCHIVE + n; try { await im.decode(); PIC.set(n, im); } catch { s.fail('picture failed to load: ' + n); } }))); }
export const picture = n => { const p = PIC.get(n); if (!p) throw new Error(`picture "${n}" is not loaded: await bring(s, '${n}') first`); return p; };

// ------------------------------------------------------------------ art: things that are drawn once
// A film has hundreds of sheets, and all of them at once would fill the memory of the machine. So a sheet is painted when somebody
// first looks at it, and its canvas is dropped once it has not been on the desk for a few seconds of film. It comes back identical.
const SHELF = new Map(), KEEP = 2.2; let NOW = 0, swept = 0;
class Art {
  constructor(key, w, h, draw, k) { Object.assign(this, { key, w, h, k, draw, seen: -1e9, made: null, info: null, mips: null, dark: null, edge: null }); }
  get c() { this.seen = NOW; if (!this.made) { const c = sheetOf(this.w * this.k, this.h * this.k), g = pen(c); g.scale(this.k, this.k); this.info = this.draw(g, this.w, this.h, c) || {}; this.made = c; } return this.made; }
  get canvases() { return [...new Set([this.made, ...(this.mips || []), this.edge, ...Object.values(this.dark || {}).map(q => q.c)])].filter(Boolean); }
  drop() { this.canvases.forEach(free); this.made = this.mips = this.dark = this.edge = null; }
}
// what a drawing says about itself (its base line, its margins) is known once it is painted
for (const q of ['base', 'asc', 'desc', 'pad', 'adv', 'widths', 'm']) Object.defineProperty(Art.prototype, q, { get() { if (!this.info) void this.c; return this.info[q]; }, set(v) { Object.defineProperty(this, q, { value: v, writable: true, configurable: true }); } });
function tidy(now) { NOW = now; if (Math.abs(now - swept) < 0.5) return; swept = now; for (const a of SHELF.values()) if (a.made && Math.abs(now - a.seen) > KEEP) a.drop(); }
/** Megabytes of paper that are painted at this moment, for keeping a long film light. */
export const weight = () => Math.round([...SHELF.values()].flatMap(a => a.canvases).reduce((n, c) => n + c.width * c.height * 4, 0) / 1048576);
export const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const pen = c => c.getContext('2d', { willReadFrequently: true });
/** Give the memory of a scratch canvas back at once. */
export const free = c => { c.width = c.height = 0; };
/** Make a picture once and keep it. w and h are desk units; k is pixels per unit: use k 2 for something the camera goes close to. */
export function art(key, w, h, draw, k = 1) {
  let a = SHELF.get(key); if (!a) SHELF.set(key, a = new Art(key, w, h, draw, k)); return a;
}
/** Half-size copies, so that fine engraving drawn small neither shimmers nor turns to mud. */
function mip(a, scale) {
  let l = 0, q = scale / a.k; while (q < 0.52 && l < 6) { q *= 2; l++; } a.seen = NOW; a.mips ||= [a.c];
  while (a.mips.length <= l) { const p = a.mips.at(-1), n = sheetOf(p.width / 2, p.height / 2), g = pen(n); g.imageSmoothingQuality = 'high'; g.drawImage(p, 0, 0, n.width, n.height); a.mips.push(n); }
  return a.mips[l];
}
/** The blurred silhouette of a piece, at a fifth of its size: that is all a shadow needs. */
function shadow(a, blur) {
  a.seen = NOW; a.dark ||= {}; if (a.dark[blur]) return a.dark[blur];
  const q = Math.min(1, blur < 8 ? 0.5 : 0.2), m = blur * 2.4, c = sheetOf((a.w + 2 * m) * q, (a.h + 2 * m) * q), g = pen(c); g.filter = `blur(${(blur * q).toFixed(2)}px)`; g.drawImage(mip(a, q), m * q, m * q, a.w * q, a.h * q); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1b2b23'; g.fillRect(0, 0, c.width, c.height);
  return (a.dark[blur] = { c, m });
}

// ------------------------------------------------------------------ the camera
/** The rostrum camera. cam.to({x, y, zoom, rot}, 'spoken phrase', seconds, ease). A zoom runs evenly (by ratio) and around one
 *  point that stands still. push: a constant slow push per second, for example 0.01, so that no frame is ever quite frozen. */
export function camera(s, first = {}, { push = 0 } = {}) {
  const legs = [], f0 = { x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0, ...first };
  const mix = (a, b, p) => { const r = lerp(a.rot, b.rot, p); if (Math.abs(a.zoom / b.zoom - 1) < 1e-5) return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), zoom: b.zoom, rot: r }; const z = a.zoom * (b.zoom / a.zoom) ** p, k = (z - a.zoom) / (b.zoom - a.zoom); return { x: lerp(a.x * a.zoom, b.x * b.zoom, k) / z, y: lerp(a.y * a.zoom, b.y * b.zoom, k) / z, zoom: z, rot: r }; };
  const at = t => { let v = f0; for (const q of legs) { if (t < q.t) break; const p = q.d > 0 ? clamp((t - q.t) / q.d) : 1; v = mix(v, { ...v, ...(typeof q.v === 'function' ? q.v(t) : q.v) }, p >= 1 ? 1 : q.e(p)); } return push ? { ...v, zoom: v.zoom * (1 + push * t) } : v; };
  let T = -1, now = f0; const read = () => { const t = s.tl.time(); if (t !== T) { T = t; now = at(t); } return now; }, cam = {};
  for (const k of ['x', 'y', 'zoom', 'rot']) Object.defineProperty(cam, k, { get: () => read()[k], set() {}, enumerable: true });
  s.cam = cam; s.camAt = at; s.camCuts = () => legs.filter(q => q.d <= 0).map(q => q.t); const api = { at, to(v, t, d = 1.2, e = 'glide') { const u = s.at(t); legs.push({ v, t: d > 0 ? u : onPose(u), d, e: E(e) }); legs.sort((a, b) => a.t - b.t); T = -1; return api; }, cut(v, t) { return api.to(v, t, 0); } }; return api;
}

// ------------------------------------------------------------------ the desk
let ORDER = 0;
class Piece {
  constructor(d, a, o = {}) {
    d.count = (d.count ?? 0) + 1; Object.assign(this, { d, s: d.s, a, n: ORDER++, i: d.count, z: o.z ?? 0, step: o.step ?? d.step, blend: o.blend, base: o.lift ?? 0, thick: o.thick ?? 0, dark: o.dark ?? 1, flat: o.flat ?? !!o.blend, fixed: o.fixed ?? false, kids: [], t0: o.from === undefined ? -1e9 : d.s.at(o.from), t1: o.to === undefined ? 1e9 : d.s.at(o.to), clip: o.clip, px: o.px ?? 0.5, py: o.py ?? 0.5 });
    for (const [k, v] of Object.entries({ x: 0, y: 0, r: 0, k: 1, kx: 1, ky: 1, h: 0, o: 1 })) this[k] = asTrack(o[k] ?? v);
  }
  /** Something that sticks to this piece: x, y in its own units from its top left corner. */
  add(a, o = {}) { const p = new Piece(this.d, a, { flat: true, step: this.step, ...o }); p.parent = this; this.kids.push(p); return p; }
  show(t) { this.t0 = this.s.at(t); return this; }
  hide(t) { this.t1 = this.s.at(t); return this; }
  /** Move, in poses. page.to({ x: 900, r: 2 }, 'spoken phrase', 0.5) */
  to(v, t, dur = 0.5, e = 'std') { const u = this.s.at(t); for (const k in v) this[k].to(v[k], u, dur, e); return this; }
  set(v, t) { return this.to(v, t, 0); }
  /** Thrown down on the desk: it is there, and flat, at `t`. */
  slap(t, { h = 210, k = 1.16, r = 7, dur = 0.2, sfx = 'paper-slide', gain = -4, dx = 0, dy = -40 } = {}) {
    const u = this.s.at(t), a = u - dur, end = 1e5; for (const [q, v] of [['h', h], ['r', r], ['x', dx], ['y', dy]]) { const f = this[q], off = track(v).to(0, a, dur, 'fall'); this[q] = Object.assign(w => f(w) + (w < u ? off(w) : 0), f); }
    const g = this.k, off = track(k).to(1, a, dur, 'fall'); this.k = Object.assign(w => g(w) * (w < u ? off(w) : 1), g); this.t0 = Math.max(this.t0, a); if (sfx) this.s.sfx(sfx, Math.max(0, u - 0.03), { gain }); return this;
  }
  /** Slides in along the desk from (dx, dy) away. */
  slide(t, { dx = 0, dy = 700, r = 5, dur = 0.5, h = 26, sfx = 'paper-slide', gain = -4, ease = 'out' } = {}) {
    const u = this.s.at(t), fix = (q, v) => { const f = this[q], off = track(v).to(0, u, dur, ease); this[q] = Object.assign(w => f(w) + (w < u + dur ? off(w) : 0), f); };
    fix('x', dx); fix('y', dy); fix('r', r); fix('h', h); this.t0 = Math.max(this.t0, u - 0.001); if (sfx) this.s.sfx(sfx, u + 0.02, { gain }); return this;
  }
  /** A rubber stamp hits: on the word the ink is there, the paper under it jumps for one pose. tool: a piece that comes down with it. */
  stamp(t, { sfx = 'stamp', gain = 0, jump = 1 } = {}) { const u = this.s.on(t); this.t0 = u; const host = this.parent; if (host && jump) { const f = host.r, y = host.y; host.r = Object.assign(w => f(w) + (w >= u && w < u + 0.13 ? -0.5 * jump : 0), f); host.y = Object.assign(w => y(w) + (w >= u && w < u + 0.13 ? 5 * jump : 0), y); } if (sfx) this.s.sfx(sfx, u, { gain }); return this; }
  /** Restless hands: a pose now and then, for a cut-out that would otherwise stand dead. */
  boil(amount = 1, every = 5) { const q = this.i * 7.7, f = this.r, y = this.y, w8 = t => Math.floor((t * 30 + 0.5) / (3 * every / 5)) + q, nz = i => { const x = Math.sin(i * 127.1 + q) * 43758.5; return (x - Math.floor(x)) * 2 - 1; }; this.r = Object.assign(t => f(t) + nz(Math.floor(w8(t) / every)) * 0.35 * amount, f); this.y = Object.assign(t => y(t) + nz(Math.floor(w8(t) / every) + 50) * 1.6 * amount, y); return this; }
  /** Pose at scene time t, as numbers. */
  pose(t) { const T = stepped(t, this.step); return { x: this.x(T), y: this.y(T), r: this.r(T), k: this.k(T), kx: this.kx(T), ky: this.ky(T), h: this.h(T) + this.base, o: this.o(T) }; }
  live(t) { const T = stepped(t, this.step); return T >= this.t0 - 1e-6 && T < this.t1 - 1e-6; }
  /** Where a point of this piece (from its top left corner) lies on the desk at time t, and the scale there. */
  spot(lx, ly, t = 0) { const m = this.matrix(t); return [m.a * lx + m.c * ly + m.e, m.b * lx + m.d * ly + m.f]; }
  matrix(t) { const q = this.pose(t), a = this.art(t), m = new DOMMatrix().translate(q.x, q.y).rotate(q.r).scale(q.k * q.kx, q.k * q.ky).translate(-a.w * this.px, -a.h * this.py); return this.parent ? this.parent.matrix(t).multiply(m) : m; }
  art(t) { return typeof this.a === 'function' ? this.a(stepped(t, this.step)) : this.a; }
  /** Lettering on the desk is a picture, so lint cannot read it. This lays an invisible twin of the words over it that moves along,
   *  cut to the height of the letters. x, y: left end of the base line in units of the piece; size: of the letters.
   *  The words are read from `from` to `to`. */
  says(words, { x = 0, y = 0, size = 60, face = 'press', align = 'left', from, to } = {}) {
    const e = document.createElement('div'), tx = document.createElement('div'), s = this.s, F = { press: ['800', 'Archivo', '62%'], label: ['800', 'Archivo', '75%'], typed: ['700', "'Courier Prime'", '100%'], mono: ['600', "'IBM Plex Mono'", '100%'] }[face], a = from === undefined ? -1 : s.at(from), b = to === undefined ? 1e9 : s.at(to); const cap = { press: 0.7, label: 0.7, typed: 0.6, mono: 0.72 }[face], deep = /[gjpqyQ,;]/.test(words) ? 0.19 : 0.02;
    e.className = tx.className = 'lg-twin'; tx.textContent = words; e.appendChild(tx); e.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;height:${(cap + deep) * size}px;pointer-events:none`; tx.style.cssText = `margin-top:${(cap - 0.834) * size}px;white-space:pre;font:${F[0]} ${size}px/1 ${F[1]};font-stretch:${F[2]};color:rgba(23,25,27,0)`;
    (this.root().fixed ? s.back : s.world).appendChild(e); let w = 0; s.onFrame(t => { const on = t >= a && t < b && this.root().live(t) && this.live(t); if (e._on !== on) { e._on = on; e.style.display = on ? '' : 'none'; } if (!on) return; if (align !== 'left') w ||= e.offsetWidth; const m = this.matrix(t).translate(x - (align === 'center' ? w / 2 : align === 'right' ? w : 0), y - size * cap), k = m.toString(); if (k !== e._k) e.style.transform = e._k = k; }); return this;
  }
  root() { return this.parent ? this.parent.root() : this; }
  sign(t) { if (!this.live(t)) return ''; const q = this.pose(t); return `${this.n}:${q.x.toFixed(2)},${q.y.toFixed(2)},${q.r.toFixed(3)},${q.k.toFixed(4)},${q.kx.toFixed(3)},${q.ky.toFixed(3)},${q.h.toFixed(1)},${q.o.toFixed(3)}` + (this.live2 ? this.live2(t) : '') + this.kids.map(p => p.sign(t)).join(); }
  paint(g, t, scale) {
    if (!this.live(t)) return; const q = this.pose(t), a = typeof this.a === 'function' ? this.a(stepped(t, this.step)) : this.a, z = scale * q.k; if (q.o <= 0.003 || !a) return;
    g.save(); g.translate(q.x, q.y);
    if (!this.parent) { const m = g.getTransform(), R = Math.hypot(a.w * q.kx, a.h * q.ky) * z / 2 * (1 + 2 * Math.abs(this.px - 0.5)) + (30 + q.h) * scale, W = this.d.W, H = this.d.H; if (m.e < -R || m.f < -R || m.e > W + R || m.f > H + R) { g.restore(); return; } }
    if (!this.flat) {
      // light falls from the upper left: a hard contact shadow while it lies, a softer and more distant one as it rises
      const S = (b, ox, oy, al) => { if (al < 0.01) return; const sh = shadow(a, b), m = sh.m; g.save(); g.translate(ox, oy); g.rotate(q.r * Math.PI / 180); g.scale(q.k * q.kx, q.k * q.ky); g.globalAlpha = al * q.o * this.dark; g.drawImage(sh.c, -a.w * this.px - m, -a.h * this.py - m, a.w + 2 * m, a.h + 2 * m); g.restore(); }, up = clamp(q.h / 160);
      S(3, 2 + q.h * 0.05, 3 + q.h * 0.08, 0.42 * (1 - up)); S(16, 6 + q.h * 0.3, 11 + q.h * 0.55, 0.34 * (1 - up * 0.45)); if (up > 0) S(44, 10 + q.h * 0.42, 18 + q.h * 0.8, 0.26 * up);
    }
    g.rotate(q.r * Math.PI / 180); g.scale(q.k * q.kx, q.k * q.ky); if (this.blend) g.globalCompositeOperation = this.blend; g.globalAlpha = q.o; g.translate(-a.w * this.px, -a.h * this.py); if (this.clip) { g.beginPath(); this.clip(g, stepped(t, this.step)); g.clip(); }
    const im = mip(a, z * Math.max(q.kx, q.ky));
    if (this.thick) { const e = a.edge ||= (() => { const c = sheetOf(a.c.width / 2, a.c.height / 2), f = pen(c); f.drawImage(a.c, 0, 0, c.width, c.height); f.globalCompositeOperation = 'source-in'; f.fillStyle = '#7f8d84'; f.fillRect(0, 0, c.width, c.height); return c; })(); const rad = -q.r * Math.PI / 180, ux = 0.7, uy = 1; for (let i = this.thick; i > 0; i -= 1) g.drawImage(e, (ux * Math.cos(rad) - uy * Math.sin(rad)) * i, (ux * Math.sin(rad) + uy * Math.cos(rad)) * i, a.w, a.h); }
    g.drawImage(im, 0, 0, a.w, a.h); if (this.after) this.after(g, stepped(t, this.step), a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (const p of this.kids.sort((u, v) => u.z - v.z || u.n - v.n)) p.paint(g, t, z);
    g.restore();
  }
}

const PLATE = []; let strokes = 0;
/** Every photograph of a canvas leaves a copy behind that only the garbage collector frees, and our small script never makes it run.
 *  A large request, dropped at once, does. Only while a film is rendered. */
const breathe = () => { if (navigator.webdriver && ++strokes % 8 === 0) for (let i = 0; i < 3; i++) new ArrayBuffer(96 << 20); };
/** One desk per scene. ground: 'desk' (blotter), 'cool' (register paper), 'news', 'white', a colour, or 'none'.
 *  rules: distance of the faint printed lines, 0 for none. lamp: how much the corners fall off. */
export function desk(s, { ground = 'desk', rules = 96, columns = 0, step = 2, lamp = 1, tex = 1, fps = 30 } = {}) {
  const k = Math.max(1, Math.round((window.devicePixelRatio || 1) * 100) / 100), c = sheetOf(s.W * k, s.H * k); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; s.back.appendChild(c); const g = c.getContext('2d', { alpha: false, willReadFrequently: true });
  const d = { s, W: s.W * k, H: s.H * k, step, items: [], ground, rules, canvas: c }; let last = null, pat = null;
  d.add = (a, o) => { const p = new Piece(d, a, o); d.items.push(p); return p; };
  /** Something held in front of the camera: x, y are pixels of the frame, whatever the camera does. */
  d.hold = (a, o) => d.add(a, { ...o, fixed: true });
  /** Put a ready item on the desk: strew(), or anything with paint(g, t, scale) and sign(t). */
  d.put = (it, { step: n = step, from, to } = {}) => d.draw((g, t, sc) => it.paint(g, t, sc, d.W, d.H), { z: it.z, step: n, from, to, sign: t => it.sign(t) });
  /** Paint something by hand, in desk units: d.draw((g, t, scale) => {...}, { z, step, sign: t => 'changes when the picture does' }) */
  d.draw = (fn, { z = 0, step: n = step, sign, from, to, fixed = false } = {}) => { const it = { z, fixed, n: ORDER++, t0: from === undefined ? -1e9 : s.at(from), t1: to === undefined ? 1e9 : s.at(to), paint(gg, t, sc) { const T = stepped(t, n); if (T < it.t0 - 1e-6 || T >= it.t1 - 1e-6) return; gg.save(); fn(gg, T, sc); gg.restore(); }, sign: t => { const T = stepped(t, n); return T < it.t0 - 1e-6 || T >= it.t1 - 1e-6 ? '' : it.n + '~' + (sign ? sign(T) : T.toFixed(3)); } }; d.items.push(it); return it; };
  // The desk and all that lies on it, as the camera sees it from v. ox, oy: how much further the picture reaches at the left and the top.
  const lay = (g, v, t, gr, W = d.W, H = d.H, ox = 0, oy = 0) => {
    const z = v.zoom, was = [d.W, d.H]; d.W = W; d.H = H; g.setTransform(k, 0, 0, k, ox, oy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'low';
    g.translate(s.W / 2, s.H / 2); g.rotate(v.rot * Math.PI / 180); g.scale(z, z); g.translate(-v.x, -v.y); const cx = v.x, cy = v.y, R = Math.hypot(W, H) / 2 / k / z + 4 + (ox + oy) / k / z;
    if (gr !== 'none') { if (!pat || pat.name !== gr) { pat = { name: gr, p: g.createPattern(groundTile(gr), 'repeat') }; pat.p.setTransform(new DOMMatrix().scale(tex, tex)); } g.fillStyle = pat.p; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      if (d.rules) { g.strokeStyle = HUE.line; g.globalAlpha = 0.42; g.lineWidth = Math.max(1.6, 1.4 / z); g.beginPath(); for (let y = Math.ceil((cy - R) / d.rules) * d.rules; y < cy + R; y += d.rules) { g.moveTo(cx - R, y); g.lineTo(cx + R, y); } g.stroke(); if (columns) { g.strokeStyle = '#cf5b45'; g.globalAlpha = 0.42; g.beginPath(); for (let x = Math.ceil((cx - R) / columns) * columns; x < cx + R; x += columns) for (const q of [0, 11]) { g.moveTo(x + q, cy - R); g.lineTo(x + q, cy + R); } g.stroke(); } g.globalAlpha = 1; } }
    for (const p of d.items) if (!p.fixed) p.paint(g, t, z * k); [d.W, d.H] = was;
  };
  // Motion blur. While the shutter is open (half a frame) paper does not change its pose, only the camera moves. So the desk is painted once,
  // a little larger than the frame, and that plate is laid down along the way of the camera. The engine would paint everything 16 times.
  // If there is anything but the desk in s.world (text or charts from the kit), the engine keeps the job, so that both blur alike.
  const alone = () => s.camAt && ![...s.world.children].some(e => !e.classList.contains('lg-twin')), engine = s.fastMoves?.bind(s); s.fastMoves = (...a) => (alone() ? [] : engine(...a));
  const seen = u => { const v = s.camAt(u), q = s.driftV; return { x: v.x + q.x, y: v.y + q.y, zoom: v.zoom * q.z, rot: v.rot }; };
  const eyeOf = v => new DOMMatrix([k, 0, 0, k, 0, 0]).translate(s.W / 2, s.H / 2).rotate(v.rot).scale(v.zoom).translate(-v.x, -v.y), corners = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => new DOMPoint(x * d.W, y * d.H));
  const travel = t => {
    if (!alone()) return null; let a = t - 0.25 / fps, b = t + 0.25 / fps; for (const c of s.camCuts()) { if (c <= t + 1e-6 && c > a) a = c; else if (c > t + 1e-6 && c <= b) b = c - 1e-5; }
    const A = eyeOf(seen(a)), B = eyeOf(seen(b)), way = A.multiply(B.inverse()), far = Math.max(...corners.map(p => { const q = way.transformPoint(p); return Math.hypot(q.x - p.x, q.y - p.y); })) / k; if (far < 4.5) return null;
    const all = Math.max(4, Math.ceil(far / 2.2)), m = all <= 14 ? 1 : Math.ceil(Math.sqrt(all / 1.6)); return { a, b, m, n: Math.ceil(all / m) };          // n copies, each of them already smeared by m small steps
  };
  const paint = t => {
    const v = s.cam, dr = s.driftV, z = v.zoom * dr.z, cx = v.x + dr.x, cy = v.y + dr.y, gr = typeof d.ground === 'function' ? d.ground(stepped(t, step)) : d.ground;
    const go = travel(t), sig = [cx.toFixed(2), cy.toFixed(2), z.toFixed(5), v.rot.toFixed(3), gr, go?.n, go?.m].join() + d.items.map(p => p.sign(t)).join('|'); if (sig === last) return; last = sig; tidy(s.start + t);
    d.items.sort((a, b) => a.fixed - b.fixed || a.z - b.z || a.n - b.n);
    if (!go) lay(g, { x: cx, y: cy, zoom: z, rot: v.rot }, t, gr); else {
      const at = (i, n = go.n) => eyeOf(seen(lerp(go.a, go.b, (i + 0.5) / n))), mid = seen((go.a + go.b) / 2), M = eyeOf(mid), box = [0, 0, d.W, d.H]; for (const i of [0, go.n - 1]) { const back = M.multiply(at(i).inverse()); for (const p of corners) { const q = back.transformPoint(p); box[0] = Math.min(box[0], q.x); box[1] = Math.min(box[1], q.y); box[2] = Math.max(box[2], q.x); box[3] = Math.max(box[3], q.y); } }
      const edge = go.m > 1 ? 14 : 2, ox = Math.ceil(-box[0]) + edge, oy = Math.ceil(-box[1]) + edge, W = Math.ceil(box[2]) + ox + edge, H = Math.ceil(box[3]) + oy + edge, plate = i => { const c = PLATE[i] ||= sheetOf(d.W + 160, d.H + 120); if (c.width < W || c.height < H) { const w = Math.max(W, c.width), h = Math.max(H, c.height); free(c); c.width = w; c.height = h; } return c; };
      const smear = (to, from, n, way) => { to.imageSmoothingQuality = 'low'; to.globalCompositeOperation = 'source-over'; for (let i = 0; i < n; i++) { to.setTransform(way(i)); to.globalAlpha = 1 / (i + 1); to.drawImage(from, 0, 0, W, H, 0, 0, W, H); } to.globalAlpha = 1; };
      let from = plate(0); const pg = pen(from); pg.save(); pg.setTransform(1, 0, 0, 1, 0, 0); pg.beginPath(); pg.rect(0, 0, W, H); pg.clip(); lay(pg, mid, t, gr, W, H, ox, oy); pg.restore();
      if (go.m > 1) { const two = plate(1), all = go.n * go.m; smear(pen(two), from, go.m, j => new DOMMatrix().translate(ox, oy).multiply(at((all - go.m) / 2 + j, all)).multiply(M.inverse()).translate(-ox, -oy)); pen(two).setTransform(1, 0, 0, 1, 0, 0); from = two; }
      smear(g, from, go.n, i => at(i).multiply(M.inverse()).translate(-ox, -oy));
    }
    g.globalAlpha = 1; g.setTransform(k, 0, 0, k, 0, 0); for (const p of d.items) if (p.fixed) p.paint(g, t, k);
    if (lamp) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = lamp; g.drawImage(lampTile(), 0, 0, d.W, d.H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } breathe();
  };
  s.onFrame(paint); d.repaint = () => { last = null; }; return d;
}
let LAMP; function lampTile() { if (LAMP) return LAMP; LAMP = sheetOf(192, 108); const g = pen(LAMP), im = g.createImageData(192, 108); for (let y = 0; y < 108; y++) for (let x = 0; x < 192; x++) { const u = (x / 192 - 0.44) * 1.55, v = (y / 108 - 0.4) * 1.25, r = Math.sqrt(u * u + v * v), f = clamp((r - 0.42) / 0.85), q = f * f * (3 - 2 * f), i = (y * 192 + x) * 4; im.data[i] = 255 - 30 * q; im.data[i + 1] = 255 - 23 * q; im.data[i + 2] = 255 - 27 * q; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return LAMP; }
const TILES = { desk: ['paper-laid-white.jpg', HUE.desk], cool: ['paper-laid-white.jpg', '#edf3ee'], white: ['paper-laid-white.jpg', '#fdfefb'], news: ['paper-newsprint.jpg', '#f7f8f3'], manila: ['paper-manila.jpg', '#ffffff'] }, TILE = new Map();
/** A tile of paper: one of the grounds above, or a colour printed on laid paper. */
export function groundTile(name) {
  if (TILE.has(name)) return TILE.get(name); const [file, tint] = TILES[name] || ['paper-laid-white.jpg', HUE[name] || name], im = PIC.get(file), c = sheetOf(1920, 1080), g = pen(c);
  if (im) { g.drawImage(im, 0, 0); if (file === 'paper-laid-white.jpg') { g.globalCompositeOperation = 'multiply'; g.filter = 'contrast(1.6) brightness(1.02)'; g.drawImage(im, 0, 0); g.filter = 'none'; } g.globalCompositeOperation = 'multiply'; } g.fillStyle = tint; g.fillRect(0, 0, 1920, 1080); TILE.set(name, c); return c;
}
/** The papers every desk needs. Call once per scene before desk(). */
export const papers = s => bring(s, 'paper-laid-white.jpg', 'paper-newsprint.jpg', 'paper-manila.jpg');

// ------------------------------------------------------------------ very many sheets
/** A floor covered with copies of one sheet, for numbers that are too big to count. d.put(strew(a, {...})).
 *  mark: a picture printed over each copy from the time that when({x, y, d, r}) returns (d: distance from the middle, r: dice),
 *  or never if it returns nothing. skip: {x, y, r}: leave a clearing. */
export function strew(a, { x = 0, y = 0, w = 9000, h = 5000, px = 900, py = 600, seed = 1, turn = 9, z = 0, mark, markAt = [0.5, 0.64], when, skip } = {}) {
  const r = dice(seed), L = [], m = 44, b = art(a.key + '#strew', a.w + 2 * m, a.h + 2 * m, g => { const sh = shadow(a, 16); g.globalAlpha = 0.5; g.drawImage(sh.c, m + 9 - sh.m, m + 14 - sh.m, a.w + 2 * sh.m, a.h + 2 * sh.m); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(a.c, m, m, a.w, a.h); }, Math.min(1, a.k));
  for (let j = 0; j * py < h; j++) for (let i = 0; i * px < w; i++) { const X = x - w / 2 + (i + 0.5 + (j % 2) * 0.5) * px + r(-0.24, 0.24) * px, Y = y - h / 2 + (j + 0.5) * py + r(-0.24, 0.24) * py, q = { x: X, y: Y, r: r(-turn, turn), q: r(), mr: r(-15, -3), d: Math.hypot(X - x, Y - y) }; if (skip && Math.hypot(X - skip.x, Y - skip.y) < skip.r) continue; q.at = mark && when ? when({ x: X, y: Y, d: q.d, r }) ?? 1e9 : 1e9; L.push(q); }
  L.sort((p, q) => p.q - q.q); const times = L.map(q => q.at).filter(t => t < 1e9).sort((p, q) => p - q), R = Math.hypot(a.w, a.h) / 2;
  return { z, times, sign: t => 's' + times.filter(q => q <= t).length, paint(g, t, sc, W = g.canvas.width, H = g.canvas.height) { const M = g.getTransform(), im = mip(b, sc), mk = mark && mip(mark, sc), over = (R + 30) * sc; for (const q of L) { const X = M.a * q.x + M.c * q.y + M.e, Y = M.b * q.x + M.d * q.y + M.f; if (X < -over || Y < -over || X > W + over || Y > H + over) continue; g.save(); g.translate(q.x, q.y); g.rotate(q.r * Math.PI / 180); g.drawImage(im, -b.w / 2, -b.h / 2, b.w, b.h); if (mk && q.at <= t) { g.translate((markAt[0] - 0.5) * a.w, (markAt[1] - 0.5) * a.h); g.rotate(q.mr * Math.PI / 180); g.globalCompositeOperation = 'multiply'; g.drawImage(mk, -mark.w / 2, -mark.h / 2, mark.w, mark.h); } g.restore(); } } };
}

// ------------------------------------------------------------------ twine
/** Points through which the twine runs -> an even polyline. A point may carry a tension: [x, y, 0] is a hard corner. */
export function curve(P, gap = 5) {
  const out = [], n = P.length; if (n < 2) return P.map(p => p.slice(0, 2));
  for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(n - 1, i + 2)], k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 9)), t0 = b[2] ?? 1, t1 = c[2] ?? 1; for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, h = q => (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * (c[q] - a[q]) * 0.5 * t0 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * (e[q] - b[q]) * 0.5 * t1; out.push([h(0), h(1)]); } }
  out.push(P[n - 1].slice(0, 2)); return even(out, gap);
}
/** Resample a polyline at an even distance, or to exactly `count` points. */
export function even(p, gap = 5, count) {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L.at(-1), n = count ? count - 1 : Math.max(1, Math.round(T / gap)), out = []; let j = 1;
  for (let i = 0; i <= n; i++) { const d = T * i / n; while (j < L.length - 1 && L[j] < d) j++; const u = (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]); out.push([lerp(p[j - 1][0], p[j][0], u), lerp(p[j - 1][1], p[j][1], u)]); } out.len = T; return out;
}
/** Cotton twine, two strands twisted. pts: an even polyline, w: thickness in desk units, h: height above the desk. hue: 'red', 'grey', 'blue', 'ochre' or 'ink'. */
const TWINE = { red: ['#8d2410', '#cf3a1d', '#f2836a', '#7c1c0b'], grey: ['#3c4247', '#7d868b', '#c9d0d3', '#2a2f33'], blue: ['#123f63', '#1c5c8c', '#7fb0d3', '#0d2f4a'], ochre: ['#6f4a0e', '#b9811f', '#eac77f', '#573a0a'], ink: ['#0f1113', '#2b2f33', '#727a80', '#000000'] };
export function twine(g, pts, { w = 9, h = 0, hue = 'red', shade = 1 } = {}) {
  const n = pts.length; if (n < 2) return; const P = new Path2D(); pts.forEach((q, i) => (i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])));
  g.lineCap = 'round'; g.lineJoin = 'round'; if (shade) { g.save(); g.translate(2 + h * 0.3, 4 + h * 0.6); g.strokeStyle = '#1b2b23'; for (const [q, a] of [[1.9, 0.07], [1.35, 0.12], [0.95, 0.2]]) { g.globalAlpha = a * shade; g.lineWidth = w * q + h * 0.05; g.stroke(P); } g.restore(); }
  const C = TWINE[hue] || TWINE.grey; g.strokeStyle = C[0]; g.lineWidth = w; g.stroke(P); g.strokeStyle = C[1]; g.lineWidth = w * 0.76; g.stroke(P);
  const hi = new Path2D(), lo = new Path2D(), fz = new Path2D(), m = w * 0.92; let acc = 0, q = 0;
  for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6, ux = dx / L, uy = dy / L; while (acc < L) { const x = a[0] + ux * acc, y = a[1] + uy * acc, X = w * 0.33, Y = w * 0.34; hi.moveTo(x - ux * X - uy * Y, y - uy * X + ux * Y); hi.lineTo(x + ux * X + uy * Y, y + uy * X - ux * Y); const o = m * 0.5; lo.moveTo(x + ux * (o - X) - uy * Y * 1.15, y + uy * (o - X) + ux * Y * 1.15); lo.lineTo(x + ux * (o + X) + uy * Y * 1.15, y + uy * (o + X) - ux * Y * 1.15); if (++q % 13 === 5) { const e = Math.sin(q * 9.7), f = e > 0 ? 1 : -1; fz.moveTo(x - uy * w * 0.4 * f, y + ux * w * 0.4 * f); fz.quadraticCurveTo(x - uy * w * 0.9 * f + ux * w * 0.4, y + ux * w * 0.9 * f + uy * w * 0.4, x - uy * w * (0.9 + 0.3 * e) * f + ux * w * 1.1, y + ux * w * (0.9 + 0.3 * e) * f + uy * w * 1.1); } acc += m; } acc -= L; }
  g.lineCap = 'butt'; g.strokeStyle = C[2]; g.globalAlpha *= 0.62; g.lineWidth = w * 0.2; g.stroke(hi); g.globalAlpha /= 0.62; g.strokeStyle = C[3]; g.globalAlpha *= 0.55; g.lineWidth = w * 0.17; g.stroke(lo); g.globalAlpha /= 0.55; g.strokeStyle = C[1]; g.lineWidth = Math.max(0.8, w * 0.07); g.globalAlpha *= 0.7; g.stroke(fz); g.globalAlpha /= 0.7;
}
/** The part of an even polyline between two shares of its length. */
export const part = (p, a, b) => { const n = p.length - 1, i0 = clamp(a) * n, i1 = clamp(b) * n; if (i1 - i0 < 0.01) return []; const at = u => { const i = Math.min(n - 1, Math.floor(u)), f = u - i; return [lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)]; }, out = [at(i0)]; for (let i = Math.ceil(i0 + 1e-6); i < i1; i++) out.push(p[i]); out.push(at(i1)); return out; };
/** From one lie of the twine to another, as if it were pulled: the pulled end runs taut first. lag 0..1 is how far the slack trails. */
export function pulled(A, B, p, lag = 0.5, slack = 0) { const n = Math.max(A.length, B.length), a = A.length === n ? A : even(A, 0, n), b = B.length === n ? B : even(B, 0, n); return a.map((q, i) => { const u = i / (n - 1), e = clamp((p * (1 + lag) - (1 - u) * lag)), w = e * e * (3 - 2 * e), s = slack * Math.sin(u * Math.PI * 3) * (1 - w) * p; return [lerp(q[0], b[i][0], w), lerp(q[1], b[i][1], w) + s]; }); }
