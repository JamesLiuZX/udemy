// The "marker" look: one big whiteboard, drawn in front of you with real pen strokes, that the camera travels across.
//
//   import { film } from 'kit/looks/marker.js';
//   const board = film(b => {
//     const T = b.at;                                             // T('scene id', 'spoken phrase') -> film second
//     const phone = b.add(900, 700, { r: -4 }); drawPhone(phone); // an art function fills a group with strokes
//     phone.draw(T('app', 'your app'), 0.9);                      // ...and draw() puts the strokes in time, in order
//     b.write('21,458', { x: 200, y: 300, size: 200, pen: 'blue' }).draw(T('register', '21,458'), 1.6);
//     b.cam(T('app', 'your app') - 0.4, { x: 900, y: 700, z: 1.2 }, 0.8);
//   });
//   export default { theme: 'marker', scenes: { app: board, register: board } };
//
// Every scene function is the same board seen at a different time, so a cut between scenes cannot be seen and the last shot
// can show the whole argument as one map. The board is painted on one canvas per scene from the film time alone.
//
// Three things make it look hand made: strokes are brush outlines (perfect-freehand) with their own pressure and drift;
// every finished stroke has three redrawn versions that alternate at 7.5 a second (line boil); lettering is Shantell Sans and
// Caveat reduced to the strokes a hand would make (marker-hand.js), so words are written, not wiped on.
import { getStroke } from 'freehand';
import { interpolateZoom } from 'd3';
import { gsap } from 'gsap';
import { clamp, lerp, noise, wobble } from '../core.js';
import { sim } from '../ui.js';
import HAND from './marker-hand.js';

export const INK = { ink: '#17191e', blue: '#1d62c9', red: '#d64a2a', hl: '#ffe45c', white: '#ffffff', grey: '#9aa2ab', paper: '#fdfdfc', dot: '#cdd5dd' };
const colour = c => INK[c] || c;
const BOIL = 7.5, VARIANTS = 3, ORDER = [0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2, 1];
const E = name => typeof name === 'function' ? name : gsap.parseEase(name);
export const boilOf = T => ORDER[((Math.floor(T * BOIL + 1e-4) % ORDER.length) + ORDER.length) % ORDER.length];
/** Smooth 1D noise, -1..1, for a float position and a seed. */
const vn = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(noise(i, s), noise(i + 1, s), u) * 2 - 1; };
let SEED = 1; const nextSeed = () => (SEED = (SEED * 16807 + 11) % 2147483647) % 9973;
/** Start the row of random numbers again. A lecture does this before every drawing, so that two render workers draw the same line. */
export const reseed = n => { SEED = n; };
/** A small random generator for art functions: const r = dice(7); r() -> 0..1, r(a, b) -> a..b. */
export const dice = seed => { let a = (seed * 2654435761) >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return (lo, hi) => lo === undefined ? f() : lo + (hi - lo) * f(); };

// ------------------------------------------------------------------ geometry
/** SVG path data -> list of polylines sampled every `step` units. Corners keep their point. */
export function flatten(d, step = 7) {
  if (Array.isArray(d)) { const l = Array.isArray(d[0][0]) ? d : [d]; for (const p of l) p.sparse = true; return l; }
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g), subs = []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = '', cur = null;
  const num = () => parseFloat(tok[i++]), put = (a, b) => cur.push([a, b]);
  const curve = (f, L) => { const n = Math.max(2, Math.ceil(L / step)); for (let k = 1; k <= n; k++) put(...f(k / n)); };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++]; const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; cur = [[x, y]]; subs.push(cur); cmd = rel ? 'l' : 'L'; }
    else if (C === 'L' || C === 'H' || C === 'V') { const nx = C === 'V' ? x : ox + num(), ny = C === 'H' ? y : oy + num(), a = x, b = y; curve(t => [a + (nx - a) * t, b + (ny - b) * t], Math.hypot(nx - a, ny - b)); x = nx; y = ny; }
    else if (C === 'C' || C === 'S') { const a = x, b = y; let c1x, c1y; if (C === 'C') { c1x = ox + num(); c1y = oy + num(); } else { c1x = /[CS]/.test(last) ? 2 * x - px : x; c1y = /[CS]/.test(last) ? 2 * y - py : y; } const c2x = ox + num(), c2y = oy + num(), ex = ox + num(), ey = oy + num(); const L = (Math.hypot(c1x - a, c1y - b) + Math.hypot(c2x - c1x, c2y - c1y) + Math.hypot(ex - c2x, ey - c2y) + Math.hypot(ex - a, ey - b)) / 2; curve(t => { const q = 1 - t; return [q * q * q * a + 3 * q * q * t * c1x + 3 * q * t * t * c2x + t * t * t * ex, q * q * q * b + 3 * q * q * t * c1y + 3 * q * t * t * c2y + t * t * t * ey]; }, L); px = c2x; py = c2y; x = ex; y = ey; }
    else if (C === 'Q' || C === 'T') { const a = x, b = y; let cx, cy; if (C === 'Q') { cx = ox + num(); cy = oy + num(); } else { cx = /[QT]/.test(last) ? 2 * x - px : x; cy = /[QT]/.test(last) ? 2 * y - py : y; } const ex = ox + num(), ey = oy + num(); curve(t => { const q = 1 - t; return [q * q * a + 2 * q * t * cx + t * t * ex, q * q * b + 2 * q * t * cy + t * t * ey]; }, (Math.hypot(cx - a, cy - b) + Math.hypot(ex - cx, ey - cy) + Math.hypot(ex - a, ey - b)) / 2); px = cx; py = cy; x = ex; y = ey; }
    else if (C === 'A') { let rx = Math.abs(num()), ry = Math.abs(num()); const phi = num() * Math.PI / 180, fa = num(), fs = num(), ex = ox + num(), ey = oy + num(), cp = Math.cos(phi), sp = Math.sin(phi), dx = (x - ex) / 2, dy = (y - ey) / 2, X = cp * dx + sp * dy, Y = -sp * dx + cp * dy, lam = X * X / (rx * rx) + Y * Y / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
      const k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * Y * Y - ry * ry * X * X) / (rx * rx * Y * Y + ry * ry * X * X))), CX = k * rx * Y / ry, CY = -k * ry * X / rx, cx = cp * CX - sp * CY + (x + ex) / 2, cy = sp * CX + cp * CY + (y + ey) / 2, t1 = Math.atan2((Y - CY) / ry, (X - CX) / rx); let dt = Math.atan2((-Y - CY) / ry, (-X - CX) / rx) - t1; if (!fs && dt > 0) dt -= 2 * Math.PI; if (fs && dt < 0) dt += 2 * Math.PI; curve(t => { const a = t1 + dt * t; return [cx + rx * Math.cos(a) * cp - ry * Math.sin(a) * sp, cy + rx * Math.cos(a) * sp + ry * Math.sin(a) * cp]; }, Math.abs(dt) * (rx + ry) / 2); x = ex; y = ey; }
    else if (C === 'Z') { const a = x, b = y, L = Math.hypot(sx - a, sy - b); if (L > 0.5) curve(t => [a + (sx - a) * t, b + (sy - b) * t], L); x = sx; y = sy; cur.closed = true; }
    else throw new Error('path command ' + cmd);
    last = C;
  }
  return subs.filter(p => p.length > 1);
}
const lengths = p => { const L = new Float64Array(p.length); for (let i = 1; i < p.length; i++) L[i] = L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
const outline = pts => { const p = new Path2D(), n = pts.length; if (n < 3) return p; p.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } p.closePath(); return p; };
const polyPath = subs => { const p = new Path2D(); for (const s of subs) { s.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); } return p; };
/** Parallel lines across a shape: [[row number, x0, y0, x1, y1], ...]. The base of hatching and marker colouring. */
export function across(d, { a = 45, gap = 14, inset = 0 } = {}) {
  const subs = flatten(d, 10), th = a * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), R = subs.map(p => p.map(([x, y]) => [x * c + y * s, -x * s + y * c])); let lo = Infinity, hi = -Infinity; for (const p of R) for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
  const out = []; let row = 0; for (let y = lo + gap * 0.5; y < hi; y += gap, row++) { const X = []; for (const p of R) for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; if ((u[1] > y) !== (v[1] > y)) X.push(u[0] + (y - u[1]) * (v[0] - u[0]) / (v[1] - u[1])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const x0 = X[i] + inset, x1 = X[i + 1] - inset; if (x1 - x0 > 1) out.push([row, x0 * c - y * s, x0 * s + y * c, x1 * c - y * s, x1 * s + y * c]); } } return out;
}

// ------------------------------------------------------------------ ink
const GRAIN = {};
/** Marker colour with the slight unevenness of a felt tip: a tile with its alpha varied. */
function felt(ctx, c) {
  if (GRAIN[c]) return GRAIN[c]; const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), m = /^#(..)(..)(..)$/.exec(colour(c)).slice(1).map(h => parseInt(h, 16));
  const per = (x, y, f, s) => { const X = x * f / n, Y = y * f / n, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => noise((p % f) + 1, (r % f) * 1.7 + s); return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4, v = 0.5 * per(x, y, 8, 3) + 0.3 * per(x, y, 32, 5) + 0.2 * noise(x, y * 1.31); im.data[k] = m[0]; im.data[k + 1] = m[1]; im.data[k + 2] = m[2]; im.data[k + 3] = 255 * clamp(0.80 + v * 0.26, 0, 1); }
  g.putImageData(im, 0, 0); return (GRAIN[c] = ctx.createPattern(cv, 'repeat'));
}

/** One pen stroke. Its points are fixed; three slightly different redrawings of it are kept for the boil. */
class Stroke {
  constructor(pts, { w = 6, c = 'ink', kind = 'pen', taper = [0.6, 1.1], flow = 1, boil = 1, rough = 1, seed, closed, press, phase = 0, alpha = 1, layer } = {}) {
    Object.assign(this, { w, c, kind, taper, flow, boil, rough, closed: closed ?? !!pts.closed, press, phase, alpha, seed: seed ?? nextSeed() }); this.layer = layer ?? { mask: 0, felt: 1, hl: 3 }[kind] ?? 2; this.t0 = -Infinity; this.t1 = -Infinity;
    this.src = pts; this.sparse = pts.length > 1 && !!pts.sparse; this.L = lengths(pts); this.len = this.L.at(-1); this.cache = []; let a = Infinity, b = Infinity, d = -Infinity, e = -Infinity; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y); } const m = w * 0.8 + 3; this.box = [a - m, b - m, d + m, e + m];
  }
  /** Points of redrawing k, with a hand's slow drift, a small tremor and pressure. */
  hand(k) {
    if (this.pts?.[k]) return this.pts[k]; const { src, L, len, seed, w, rough: q, boil: z, flow, kind } = this, big = Math.min(3.4, 0.5 + len * 0.0045) * q, B = 0.85 * z * Math.min(1, 0.35 + w / 9), out = new Array(src.length);
    for (let i = 0; i < src.length; i++) { const u = L[i], [x, y] = src[i];
      const dx = vn(u / 170, seed) * big + vn(u / 46, seed + 3) * 0.55 * q + vn(u / 74 + 0.5, seed + 40 + k * 7) * B, dy = vn(u / 170, seed + 1) * big + vn(u / 46, seed + 4) * 0.55 * q + vn(u / 74 + 0.5, seed + 41 + k * 7) * B;
      let p = this.press ? this.press[i] : 0.5; if (kind === 'pen' && !this.press) p += flow * (0.13 * vn(u / 120, seed + 5) + 0.14 * Math.exp(-u / (w * 3)) - 0.16 * clamp(1 - (len - u) / (w * 7))) + 0.02 * vn(u / 60, seed + 50 + k); out[i] = [x + dx, y + dy, clamp(p, 0.08, 1)]; }
    if (this.closed && !this.press) { const n = Math.min(10, src.length >> 2), a = out[0], b = out.at(-1), ex = a[0] - b[0], ey = a[1] - b[1]; for (let i = 1; i <= n; i++) { const f = (1 - (i - 1) / n) * 0.75; const o = out[out.length - i]; o[0] += ex * f; o[1] += ey * f; } }
    (this.pts ||= [])[k] = out; return out;
  }
  shape(pts, done) { const w = this.w, fat = this.kind !== 'pen'; return outline(getStroke(pts, { size: w, thinning: fat ? 0.12 : this.press ? 0.9 : 0.62, smoothing: fat ? 0.35 : 0.42, streamline: 0, simulatePressure: false, start: { taper: this.closed ? 0 : w * this.taper[0], cap: true }, end: { taper: this.closed || !done ? 0 : w * this.taper[1], cap: true }, last: done })); }
  path(T, k) {
    if (T >= this.t1) return this.cache[k] ||= this.shape(this.hand(k), true); const p = this.ease((T - this.t0) / (this.t1 - this.t0)) * this.len, H = this.hand(k), L = this.L; let i = 1; while (i < L.length && L[i] < p) i++; const part = H.slice(0, i); if (i < L.length) { const f = (p - L[i - 1]) / (L[i] - L[i - 1] || 1), a = H[i - 1], b = H[i]; part.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]); } return part.length < 2 ? null : this.shape(part, false);
  }
  ease(p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 2 * p * p * 0.55 + p * 0.45 : 1 - (2 * (1 - p) ** 2 * 0.55 + (1 - p) * 0.45); }
  /** Where the tip is at film time T, in the group's own units. */
  tip(T) { const p = this.ease(clamp((T - this.t0) / (this.t1 - this.t0 || 1))) * this.len, L = this.L; let i = 1; while (i < L.length - 1 && L[i] < p) i++; const f = clamp((p - L[i - 1]) / (L[i] - L[i - 1] || 1)), a = this.src[i - 1], b = this.src[i]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; }
  /** The bare centre line, for strokes too thin on screen to show their pressure. */
  wire(k) { return this.wires?.[k] || ((this.wires ||= [])[k] = (() => { const p = new Path2D(), H = this.hand(k), n = H.length, s = n > 40 && !this.sparse ? 2 : 1; p.moveTo(H[0][0], H[0][1]); for (let i = s; i < n - 1; i += s) p.lineTo(H[i][0], H[i][1]); p.lineTo(H[n - 1][0], H[n - 1][1]); return p; })()); }
  paint(c, T, k, z) {
    if (T < this.t0) return; if (this.kind === 'pen' && this.w * z < 2.3 && T >= this.t1) { const on = this.w * z; c.globalAlpha = this.alpha; c.lineWidth = Math.max(on, 1.1) / z; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = colour(this.c); c.stroke(this.wire(k)); c.globalAlpha = 1; return; }
    const p = this.path(T, k); if (!p) return; const fat = this.kind === 'felt', hl = this.kind === 'hl'; c.globalAlpha = this.alpha * (fat ? 0.9 : 1); if (hl) c.globalCompositeOperation = 'multiply';
    c.fillStyle = fat || hl || this.kind === 'mk' ? felt(c, this.c) : colour(this.c); c.fill(p); const on = this.w * z; if (!fat && !hl && on < 2.1) { c.lineWidth = Math.min(2.1 - on, 1.1) / z; c.strokeStyle = colour(this.c); c.stroke(p); } if (hl) c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
}
/** A patch of clean board that hides what is behind it: what makes one drawing stand in front of another. */
class Mask {
  constructor(subs, { c = 'paper', alpha = 1 } = {}) { this.kind = 'mask'; this.layer = 0; this.c = c; this.alpha = alpha; this.p = polyPath(subs); this.t0 = this.t1 = -Infinity; this.len = 0; this.phase = 0; let a = Infinity, b = Infinity, d = -Infinity, e = -Infinity; for (const s of subs) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y); } this.box = [a, b, d, e]; }
  paint(c, T) { if (T < this.t0) return; c.globalAlpha = this.alpha; c.fillStyle = colour(this.c); c.fill(this.p); c.globalAlpha = 1; }
}

// ------------------------------------------------------------------ groups
/** A group of strokes with its own place, size and turn. Art functions draw into one; draw() gives the strokes their time. */
export class Group {
  constructor(board, { x = 0, y = 0, k = 1, r = 0, z = 0 } = {}) { this.board = board; this.base = { x, y, k, r, a: 1, sx: 1 }; this.z = z; this.kids = []; this.moves = []; this.from = -Infinity; this.to = Infinity; this.live = null; if (globalThis.__trace) this.src = new Error().stack.split('\n').find(l => /\.js/.test(l) && !l.includes('/studio/'))?.match(/([^/]+\.js:\d+:\d+)/)?.[1]; }
  // --- drawing
  /** Pen line. d: path data or points. w: width, c: 'ink' | 'blue' | 'red' | 'white'. */
  pen(d, w = 6, o = {}) { for (const p of flatten(d, clamp(w * 1.3, 3, 8))) this.kids.push(new Stroke(p, { w, ...o })); return this; }
  /** Straight line that runs a little past its ends, the way an architect draws. */
  line(x0, y0, x1, y1, w = 6, { over = 5, ...o } = {}) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, s = nextSeed(), a = over * (0.3 + noise(s, 1)), b = over * (0.3 + noise(s, 2)), ux = (x1 - x0) / L, uy = (y1 - y0) / L; return this.pen(`M${x0 - ux * a},${y0 - uy * a}L${x1 + ux * b},${y1 + uy * b}`, w, { seed: s, ...o }); }
  /** Clean board behind a shape, so it hides what it stands in front of. */
  mask(d, o) { this.kids.push(new Mask(flatten(d, 8), o)); return this; }
  /** Mask and outline of the same closed shape. */
  solid(d, w = 6, o = {}) { this.mask(d, { c: o.fill || 'paper' }); return this.pen(d, w, o); }
  /** Colour a shape in with a felt tip: overlapping passes, a little careless at the edge. */
  felt(d, c = 'blue', { a = -38, gap = 20, w, inset, slop = 5, dx = 0, dy = 0, ...o } = {}) {
    w ??= gap * 1.32; inset ??= w * 0.34; const rows = across(d, { a, gap, inset }), r = dice(rows.length + Math.round(gap) + 3); rows.forEach(([n, x0, y0, x1, y1]) => { const f = n % 2, j = () => (r() - 0.5) * slop, A = [x0 + j() + dx, y0 + j() + dy], B = [x1 + j() + dx, y1 + j() + dy], [p, q] = f ? [B, A] : [A, B], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(2, Math.ceil(L / 16)), bow = (r() - 0.5) * Math.min(5, L * 0.03); this.kids.push(new Stroke(Array.from({ length: m + 1 }, (_, i) => { const t = i / m, s = Math.sin(t * Math.PI) * bow; return [lerp(p[0], q[0], t) - (q[1] - p[1]) / (L || 1) * s, lerp(p[1], q[1], t) + (q[0] - p[0]) / (L || 1) * s]; }), { w, c, kind: 'felt', taper: [0, 0], phase: 2, boil: 0.6, ...o })); }); return this;
  }
  /** Pen hatching inside a shape. */
  hatch(d, { a = 52, gap = 13, w = 3, c = 'ink', inset = 2, slop = 4, skip = 0, ...o } = {}) { const r = dice(Math.round(gap * 7 + a)); for (const [, x0, y0, x1, y1] of across(d, { a, gap, inset })) { if (skip && r() < skip) continue; const j = () => (r() - 0.5) * slop; this.pen(`M${x0 + j()},${y0 + j()}L${x1 + j()},${y1 + j()}`, w, { c, phase: 1, taper: [0.8, 2.6], rough: 0.7, ...o }); } return this; }
  /** Yellow highlighter bar(s) over [x0, y, x1]. */
  highlight(x0, y, x1, { w = 60, c = 'hl', tilt = -2, ...o } = {}) { const n = 14; this.kids.push(new Stroke(Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), y + tilt * (i / n - 0.5) * 2]), { w, c, kind: 'hl', taper: [0, 0], rough: 1.2, boil: 0.7, ...o })); return this; }
  /** Ellipse as a hand draws it: a little open, a little past the start. */
  oval(cx, cy, rx, ry = rx, w = 6, { from = -100, turn = 372, tilt = 0, ...o } = {}) { const n = Math.max(12, Math.round((rx + ry) * 3.2 / 7)), c = Math.cos(tilt * Math.PI / 180), s = Math.sin(tilt * Math.PI / 180), P = Array.from({ length: n + 1 }, (_, i) => { const a = (from + turn * i / n) * Math.PI / 180, q = 1 - 0.035 * i / n, X = Math.cos(a) * rx * q, Y = Math.sin(a) * ry * q; return [cx + X * c - Y * s, cy + X * s + Y * c]; }); this.kids.push(new Stroke(P, { w, ...o })); return this; }
  /** Filled dot: eyes, full stops, rivets. */
  dot(x, y, r = 5, c = 'ink', o = {}) { this.kids.push(new Stroke([[x - r * 0.12, y - r * 0.1], [x + r * 0.1, y + r * 0.12], [x - r * 0.06, y + r * 0.1]], { w: r * 2, c, taper: [0, 0], flow: 0, rough: 0.2, boil: 0.5, ...o })); return this; }
  /** Write words. size is the em; w the pen width (default: what the face asks for). Returns the group with .w and .h set. */
  write(str, { x = 0, y = 0, size = 90, pen = 'ink', w, face = 'pen', align = 'left', track = 0, tab, r = 0, z, alt = 0, read, line = 1.1, ...o } = {}) {
    const F = HAND[face], g = new Group(this.board, { x, y, r }), K = size / 1000, seen = {}, W = w ?? { pen: 0.095, note: 0.055 }[face] * size, lines = String(str).split('\n'); let wide = 0; if (z !== undefined) g.z = z;
    lines.forEach((ln, li) => { const items = []; let X = 0, prev = ''; for (const ch of ln) { const G = F.glyphs[ch] || F.glyphs['?'], v = G[((seen[ch] = (seen[ch] ?? -1) + 1) + alt) % G.length], adv = tab && /\d/.test(ch) ? tab : v.a, pad = tab && /\d/.test(ch) ? (tab - v.a) / 2 : 0; if (!tab) X += (F.kern[prev + ch] || 0); items.push([v, X + pad]); X += adv + track; prev = ch; } const LW = (X - track) * K; wide = Math.max(wide, LW); const sh = align === 'center' ? -LW / 2 : align === 'right' ? -LW : 0;
      for (const [v, gx] of items) for (const s of v.s) { const P = [], pr = []; for (let i = 0; i < s.length; i += 3) { P.push([sh + (gx + s[i]) * K, li * size * line - s[i + 1] * K]); pr.push(s[i + 2]); } const mean = pr.reduce((a, b) => a + b, 0) / pr.length, dot = P.length < 4 && Math.hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < W; if (dot) { g.dot(P[0][0], P[0][1], W * 0.62, pen, o); continue; } const D = dense(P, pr, Math.max(2.5, size * 0.022)); const q = new Stroke(D.p, { w: W, c: pen, kind: 'pen', press: D.r.map(v => clamp(0.5 + (v / mean - 1) * (face === 'note' ? 0.55 : 0.4), 0.2, 0.85)), taper: face === 'note' ? [0.3, 0.8] : [0, 0], rough: 0.45, boil: 0.8, ...o }); if (!o.taper && q.len < size * 0.1) q.taper = [0, 0]; g.kids.push(q); } });      // the dot of an i has no room for thin tips: it would vanish
    g.w = wide; g.h = lines.length * size * line; g.text = str; g.size = size; g.penw = W; g.align = align; g.pen_ = pen; if (read !== false) this.board.labels.push({ g, lines, str: lines.join(' '), size, read, wide, align, n: lines.length, line, face }); this.kids.push(g); return g;
  }
  /** A group inside this one. fn(g) may fill it. */
  add(x = 0, y = 0, o = {}, fn) { if (typeof o === 'function') { fn = o; o = {}; } const g = new Group(this.board, { x, y, ...o }); this.kids.push(g); if (fn) fn(g); return g; }
  // --- time
  /** All strokes in here in the order they were made, inside groups too. */
  leaves(out = []) { for (const q of this.kids) q instanceof Group ? q.leaves(out) : out.push(q); return out; }
  /** Draw it: outlines first, then detail, then colour. hands = how many strokes overlap. */
  draw(at, dur = 1, { hands = 1.6, sfx, sort = true, gap = 0 } = {}) {
    let S = this.leaves().filter(q => q.t0 === -Infinity && !q.free); if (sort) S = S.map((q, i) => [q, i]).sort((a, b) => a[0].phase - b[0].phase || a[1] - b[1]).map(q => q[0]); const pens = S.filter(q => q.kind !== 'mask'), wt = q => (q.len ** 0.72 + 5) * (q.kind === 'felt' ? 0.55 : q.phase === 1 ? 0.5 : 1), sum = pens.reduce((a, q) => a + wt(q), 0) || 1; let acc = 0; const span = dur / (1 + (hands - 1) * Math.max(...pens.map(wt), 0) / sum);
    for (const q of pens) { q.t0 = at + acc / sum * span; q.t1 = Math.min(at + dur, q.t0 + Math.max(0.05, wt(q) / sum * span * hands)) + 1e-3; acc += wt(q) + gap; }
    let next = at + dur; for (let i = S.length - 1; i >= 0; i--) { const q = S[i]; if (q.kind === 'mask') q.t0 = q.t1 = next; else next = q.t0 + (q.t1 - q.t0) * 0.75; } this.t0 = at; this.t1 = at + dur; if (sfx) this.board.sfx(at, sfx); return this;
  }
  /** Already on the board. */
  done() { for (const q of this.leaves()) if (q.t0 === -Infinity) q.free = true; return this; }
  /** Be there only between two times. */
  only(from = -Infinity, to = Infinity) { this.from = from; this.to = to; return this; }
  /** Be there only in these stretches: during([a, b], [c]). For set dressing: clear a neighbour away while it is out of shot. */
  during(...spans) { this.spans = spans; return this; }
  /** It is meant to be seen for only a few frames: lint's check for flashes leaves it alone. */
  quick() { this.meant = true; return this; }
  /** Slide, turn or scale: move(at, {x, y, r, k, a}, dur, ease). */
  move(at, to, dur = 0.6, ease = 'std') { this.moves.push({ t: at, d: Math.max(1e-4, dur), to, e: E(ease) }); this.moves.sort((a, b) => a.t - b.t); return this; }
  /** Come in with a small overshoot. */
  pop(at, { from = 0.6, dur = 0.4, r = 0 } = {}) { this.from = at; const b = this.base, k = b.k, R = b.r; b.k = k * from; b.r = R + r; return this.move(at, { k, r: R }, dur, 'snap'); }
  /** Wipe it off the board along a path; a faint trace stays, as on a real board. */
  rub(at, dur, d, { w = 90, trace = 0.1 } = {}) { this.eraser = { t0: at, t1: at + dur, s: new Stroke(flatten(d, 12)[0], { w, kind: 'mk', taper: [0, 0], c: 'ink' }), trace }; Object.assign(this.eraser.s, { t0: at, t1: at + dur }); return this; }
  state(T) { const s = { ...this.base }; for (const m of this.moves) { if (T <= m.t) break; const q = m.e(clamp((T - m.t) / m.d)); for (const p in m.to) s[p] = lerp(s[p], m.to[p], q); } if (this.live) this.live(T, s); return s; }
  matrix(T, M = [1, 0, 0, 1, 0, 0]) { const s = this.state(T), a = s.r * Math.PI / 180, c = Math.cos(a) * s.k, n = Math.sin(a) * s.k; return mul(M, [c * s.sx, n * s.sx, -n, c, s.x, s.y]); }
  /** Board coordinates of a point of this group. */
  world(T, x = 0, y = 0) { let M = this.matrix(T); for (let p = this.board.parentOf(this); p; p = this.board.parentOf(p)) M = mul(p.matrix(T), M); return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]; }
  /** Tip of the pen that is drawing this group at T: { x, y, lift } in board units. */
  tip(T) { const S = (this._pens ||= this.leaves().filter(q => q.kind !== 'mask' && q.t0 > -Infinity).sort((a, b) => a.t0 - b.t0)); if (!S.length) return null; let i = 0; while (i < S.length - 1 && T >= S[i + 1].t0) i++; const q = S[i], own = s => this._own?.get(s) || (this._own = ownerMap(this)).get(s), W = (s, p) => own(s).world(T, ...p); if (T <= q.t1 || i === S.length - 1) return { p: W(q, q.tip(T)), lift: 0 }; const n = S[i + 1], f = clamp((T - q.t1) / (n.t0 - q.t1 || 1)), u = f * f * (3 - 2 * f), a = W(q, q.tip(q.t1)), b = W(n, n.tip(n.t0)); return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lift: Math.sin(f * Math.PI) }; }
  paint(R, T, M) {
    if (T < this.from || T >= this.to || (this.spans && !this.spans.some(([a, b = Infinity]) => T >= a && T < b))) return; M = this.matrix(T, M); const c = R.c, z = Math.hypot(M[2], M[3]), st = this.moves.length || this.live ? this.state(T).a : 1; if (st <= 0.004) return;
    if (this.eraser && T > this.eraser.t0) { const e = this.eraser, o = R.spare(); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, R.W, R.H); const keep = this.eraser; this.eraser = null; if (T < e.t1) { this.kidsPaint({ ...R, c: o }, T, M, z); o.setTransform(...M); o.globalCompositeOperation = 'destination-out'; o.fillStyle = '#000'; const p = e.s.path(T, R.k); if (p) o.fill(p); o.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o.canvas, 0, 0); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, R.W, R.H); } this.kidsPaint({ ...R, c: o }, T, M, z); this.eraser = keep; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = e.trace; c.drawImage(o.canvas, 0, 0); c.globalAlpha = 1; return; }
    if (st < 0.999) { const o = R.spare(); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, R.W, R.H); this.kidsPaint({ ...R, c: o }, T, M, z); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = st; c.drawImage(o.canvas, 0, 0); c.globalAlpha = 1; return; }
    this.kidsPaint(R, T, M, z);
  }
  kidsPaint(R, T, M, z) {
    const runs = (this._runs ||= split(this.kids)), c = R.c; for (const run of runs) { if (run instanceof Group) { run.paint(R, T, M); continue; } if (!seen(run.box, M, R)) continue; c.setTransform(...M); for (const q of run.list) q.paint(c, T, R.k, z); }
  }
}
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const seen = (b, M, R) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) { const X = M[0] * x + M[2] * y + M[4], Y = M[1] * x + M[3] * y + M[5]; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return x1 > 0 && y1 > 0 && x0 < R.W && y0 < R.H; };
/** Between two inner groups, clean patches go down first, then colour, then ink. */
const split = kids => { const out = []; let run = null; for (const q of kids) { if (q instanceof Group) { out.push(q); run = null; continue; } if (!run) out.push(run = { list: [], box: [Infinity, Infinity, -Infinity, -Infinity] }); run.list.push(q); const b = run.box, e = q.box; b[0] = Math.min(b[0], e[0]); b[1] = Math.min(b[1], e[1]); b[2] = Math.max(b[2], e[2]); b[3] = Math.max(b[3], e[3]); } for (const r of out) if (r.list) r.list = r.list.map((q, i) => [q, i]).sort((a, b) => a[0].layer - b[0].layer || a[1] - b[1]).map(q => q[0]); return out; };
const ownerMap = g => { const m = new Map(); const go = n => { for (const q of n.kids) q instanceof Group ? go(q) : m.set(q, n); }; go(g); return m; };
/** Resample a polyline with radii through a Catmull-Rom curve, so lettering stays smooth when it is large. */
function dense(P, r, step) { const p = [], q = [], at = (A, i) => A[clamp(i, 0, A.length - 1)]; for (let i = 0; i < P.length - 1; i++) { const a = at(P, i - 1), b = P[i], c = P[i + 1], d = at(P, i + 2), n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v); p.push([f(0), f(1)]); q.push(lerp(r[i], r[i + 1], t)); } } p.push(P.at(-1)); q.push(r.at(-1)); return { p, r: q }; }

// ------------------------------------------------------------------ the board
export class Board extends Group {
  constructor(ep, { dots = 64, drift = 1 } = {}) { super(null); this.board = this; this.ep = ep; this.labels = []; this.cams = []; this.sounds = []; this.tunes = []; this.notes = []; this.tops = []; this.shakes = []; this.opt = { dots, drift }; this.start = { x: ep.W / 2, y: ep.H / 2, z: 1, r: 0 }; this.W = ep.W; this.H = ep.H; this.at = this.at.bind(this); }
  /** Film second of a spoken phrase: at('scene', 'phrase', {edge, n, offset}). at('scene') is its start. */
  at(id, phrase, o) { const s = this.ep.scenes.find(q => q.id === id); if (!s) throw new Error('no scene ' + id); return phrase === undefined ? s.start : s.start + s.at(phrase, o); }
  parentOf(g) { return (this._par ||= (() => { const m = new Map(), go = n => { for (const q of n.kids) if (q instanceof Group) { m.set(q, n); go(q); } }; go(this); for (const t of this.tops) go(t); return m; })()).get(g); }
  /** Things that float over the board: the pen in your hand, a slip the camera follows. They stay sharp while the board smears. */
  over(g) { const i = this.kids.indexOf(g); if (i >= 0) this.kids.splice(i, 1); this.tops.push(g); return g; }
  /** Move the camera so that board point (x, y) is in the middle at zoom z. It arcs out and in on long trips. rho 0 = straight. */
  cam(at, to, dur = 0.9, { ease = 'inout', rho = 0.9 } = {}) { const a = this.camera(at, true), b = { ...a, ...to }, w = this.W; if (!this.cams.length && dur === 0) { this.start = b; return this; } const far = Math.hypot(b.x - a.x, b.y - a.y) > 1, i = rho > 0.01 && far ? interpolateZoom.rho(rho)([a.x, a.y, w / a.z], [b.x, b.y, w / b.z]) : null; this.cams.push({ t: at, d: Math.max(1e-3, dur), a, b, i, e: E(ease) }); this.cams.sort((p, q) => p.t - q.t); return this; }
  camera(T, raw) { let s = this.start, m = null; for (const c of this.cams) { if (c.t > T) break; m = c; } if (m) { const q = m.e(clamp((T - m.t) / m.d)); if (q >= 1) s = m.b; else if (m.i) { const v = m.i(q); s = { x: v[0], y: v[1], z: this.W / v[2], r: lerp(m.a.r, m.b.r, q) }; } else s = { x: lerp(m.a.x, m.b.x, q), y: lerp(m.a.y, m.b.y, q), z: Math.exp(lerp(Math.log(m.a.z), Math.log(m.b.z), q)), r: lerp(m.a.r, m.b.r, q) }; } if (raw) return s; const D = this.opt.drift; let X = 0, Y = 0; for (const h of this.shakes) if (T >= h.at && T < h.at + h.dur) { const u = (T - h.at) / h.dur, a = h.amp * (1 - u) ** 2; X += a * 0.5 * Math.sin(u * 23 + 1); Y += a * Math.cos(u * 19); } return { x: s.x + (wobble(T * 0.23, 11) * 7 * D + X) / s.z, y: s.y + (wobble(T * 0.19, 12) * 5 * D + Y) / s.z, z: s.z * (1 + 0.006 * D * wobble(T * 0.17, 13)), r: s.r + 0.16 * D * wobble(T * 0.16, 14) }; }
  view(T) { const s = this.camera(T), a = s.r * Math.PI / 180, c = Math.cos(a) * s.z, n = Math.sin(a) * s.z; return mul([1, 0, 0, 1, this.W / 2, this.H / 2], mul([c, n, -n, c, 0, 0], [1, 0, 0, 1, -s.x, -s.y])); }
  /** A knock on the board: amp in screen px. */
  shake(at, amp = 10, dur = 0.35) { this.shakes.push({ at, amp, dur }); return this; }
  sfx(T, name, o = {}) { this.sounds.push([T, name, o]); return this; }
  music(T, name, o = {}) { this.tunes.push([T, 'music', name, o]); return this; }
  /** Any other music call of the scene, at a film second: tune(T, 'musicStop', { fade: 0.3 }) */
  tune(T, fn, ...a) { this.tunes.push([T, fn, ...a]); return this; }
  /** Fixed lettering: a source line, or with cls 'sim' the kit's label for a re-created screen. note(T0, T1, html, cls) */
  note(from, to, html, cls = 'src') { this.notes.push({ from, to, html, cls }); return this; }

  frame(ctx, T, spare) {
    const D = ctx.canvas.width / this.W, cam = this.camera(T), V = mul([D, 0, 0, D, 0, 0], this.view(T)), R = { c: ctx, W: ctx.canvas.width, H: ctx.canvas.height, k: boilOf(T), spare };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.paper; ctx.fillRect(0, 0, R.W, R.H); if (this.opt.dots) this.grid(ctx, V, cam.z, R);
    for (const q of this._sorted ||= this.kids.map((k, i) => [k, i]).sort((a, b) => (a[0].z || 0) - (b[0].z || 0) || a[1] - b[1]).map(k => k[0])) q instanceof Group ? q.paint(R, T, V) : (ctx.setTransform(...V), q.paint(ctx, T, R.k, cam.z * D));
    this.blur(ctx, T, R); for (const g of this.tops) g.paint(R, T, V);
  }
  /** Dotted paper. As the camera backs away every second dot fades, so the pattern never turns to noise. */
  grid(ctx, V, z, R) { let S = this.opt.dots; while (S * z < 40) S *= 2; const f = clamp((S * z - 40) / 22), inv = [[0, 0], [R.W, 0], [0, R.H], [R.W, R.H]].map(([X, Y]) => { const d = V[0] * V[3] - V[1] * V[2], x = X - V[4], y = Y - V[5]; return [(V[3] * x - V[2] * y) / d, (-V[1] * x + V[0] * y) / d]; }), x0 = Math.floor(Math.min(...inv.map(p => p[0])) / S), x1 = Math.ceil(Math.max(...inv.map(p => p[0])) / S), y0 = Math.floor(Math.min(...inv.map(p => p[1])) / S), y1 = Math.ceil(Math.max(...inv.map(p => p[1])) / S), k = Math.hypot(V[0], V[1]), r = clamp(2.5 * k, 1.5, 4.6) / k; ctx.setTransform(...V); ctx.fillStyle = INK.dot; for (const odd of [0, 1]) { ctx.globalAlpha = odd ? f : 1; if (odd && f < 0.02) break; ctx.beginPath(); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { if (((i & 1) || (j & 1)) !== !!odd && ((i & 1) || (j & 1) ? 1 : 0) !== odd) continue; const x = i * S, y = j * S; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); } ctx.fill(); } ctx.globalAlpha = 1; }
  /** Fast pans smear along their direction, like a real camera at a 180 degree shutter. */
  blur(ctx, T, R) { const h = 0.5 / 60, a = this.view(T - h), b = this.view(T + h), c = this.camera(T), D = R.W / this.W, p = M => [M[0] * c.x + M[2] * c.y + M[4], M[1] * c.x + M[3] * c.y + M[5]], A = p(a), B = p(b), dx = (B[0] - A[0]) * D, dy = (B[1] - A[1]) * D, L = Math.hypot(dx, dy); if (L < 9) return; const o = R.spare(1); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let s = Math.min(4, Math.ceil(Math.log2(L / 3))), i = 0; i < s; i++) { const f = 2 ** -(i + 2); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'copy'; o.drawImage(ctx.canvas, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(o.canvas, dx * f, dy * f); ctx.globalAlpha = 0.5; ctx.drawImage(o.canvas, -dx * f, -dy * f); } ctx.globalAlpha = 1; }

  /** Show this board in a scene. */
  mount(s) {
    const dpr = window.devicePixelRatio || 1, mk = () => { const c = document.createElement('canvas'); c.width = this.W * dpr; c.height = this.H * dpr; return c.getContext('2d', { willReadFrequently: true }); }, cv = mk(), spares = []; cv.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; s.back.appendChild(cv.canvas); const spare = (i = 0) => spares[i] ||= mk();
    for (const [T, n, o] of this.sounds) if (T >= s.start && T < s.end) s.sfx(n, T - s.start, o); for (const [T, fn, ...a] of this.tunes) if (T >= s.start && T < s.end) fn === 'music' ? s.music(a[0], T - s.start, a[1]) : s[fn](T - s.start, ...a);
    for (const n of this.notes) { if (n.to <= s.start || n.from >= s.end) continue; let e; if (n.cls === 'sim') e = sim(s, n.html); else { e = document.createElement('div'); e.className = n.cls; e.innerHTML = n.html; s.hud.appendChild(e); } s.onFrame(t => { const T = s.start + t, a = clamp((T - n.from) / 0.3) * clamp((n.to - T) / 0.2); e.style.opacity = a; }); }
    // Lettering lives on the canvas, so each label also has an invisible twin in the page. Lint measures those: size, clipping, overlaps.
    // It counts as readable once half of it is written, until the camera leaves; its box is as tight as the ink (Marker Ghost in marker.css).
    for (const l of this.labels) { const L = l.g.leaves(), t1 = Math.max(...L.map(q => q.t1)), t0 = Math.min(...L.map(q => q.t0)), a = l.read?.[0] ?? (isFinite(t1) ? (t0 + t1) / 2 : s.start), b = Math.min(l.g.to, l.read?.[1] ?? this.stay(Math.max(a, 0))); l.window = [a, b]; if (!(b > a) || b <= s.start || a >= s.end) continue; const no = [...new Set([...l.str].filter(q => !HAND[l.face].glyphs[q]))]; if (no.length) s.fail(`the pen has no sign for ${no.join(' ')} in "${l.str}": it wrote a question mark. Draw the sign or use a word`); const e = document.createElement('div'), c = /^#(..)(..)(..)$/.exec(colour(l.g.pen_)).slice(1).map(h => parseInt(h, 16)); e.textContent = l.n > 1 ? l.lines.join('\n') : l.str; e.className = 'ghost'; e.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;white-space:pre;font:400 ${l.size}px/${l.n > 1 ? l.line : 1} ${l.face === 'note' ? "'Marker Ghost Note','Caveat'" : "'Marker Ghost','Shantell Sans'"};width:${l.wide}px;color:rgba(${c},0);overflow:visible`; s.world.appendChild(e); s.onFrame(t => { const T = s.start + t, on = T >= a && T < b; e.style.display = on ? '' : 'none'; if (!on) return; let M = l.g.matrix(T); for (let p = this.parentOf(l.g); p; p = this.parentOf(p)) { if (T < p.from || T >= p.to) { e.style.display = 'none'; return; } M = mul(p.matrix(T), M); } M = mul(this.view(T), M); const ox = l.align === 'center' ? -l.wide / 2 : l.align === 'right' ? -l.wide : 0, oy = -l.size * 0.76; e.style.transform = `matrix(${mul(M, [1, 0, 0, 1, ox, oy]).join(',')})`; }); }
    s.onFrame(t => this.frame(cv, s.start + t, spare));
  }
  /** What a viewer would see as a flash: a drawing that is in the picture for fewer than eight frames while the camera stands still, that is gone for as short a time,
   *  or that comes or goes at a stroke within four frames of a hard cut. Nearly always the arm of the neighbouring picture, which set off before the camera had left.
   *  Lint asks for this list: [{ t: film second, n: frames, x, y: where on the picture, w, h, how, id: which child of the board }]. */
  glimpses(V = [], fps = 30, min = 8) {      // V: what the camera sees at every frame, for a board that is looked at through the camera of its scenes (kit/lesson.js)
    const N = Math.floor(this.ep.duration * fps), W = this.W, H = this.H, own = !V.length, view = f => V[f] ||= own ? this.view(f / fps) : [0, 0, 0, 0, -1e6, -1e6], out = [], F = t => t * fps, live = (g, T) => T >= g.from && T < g.to && (!g.spans || g.spans.some(([a, b = Infinity]) => T >= a && T < b));
    const jump = f => f > 0 && f < N ? Math.max(...[[0, 0], [W, H]].map(([x, y]) => { const a = view(f - 1), b = view(f); return Math.hypot((a[0] - b[0]) * x + (a[2] - b[2]) * y + a[4] - b[4], (a[1] - b[1]) * x + (a[3] - b[3]) * y + a[5] - b[5]); })) : 0, J = [], leap = f => J[f] ??= jump(f), cut = f => leap(f) > 300 && leap(f - 1) < 60 && leap(f + 1) < 60;
    const cover = (g, T, M, b) => { if (!live(g, T) || g.state(T).a <= 0.05) return b; M = g.matrix(T, M); for (const q of g.kids) { if (q instanceof Group) { cover(q, T, M, b); continue; } if (T < q.t0) continue; if (T < q.t1) b.wet = true; const [x0, y0, x1, y1] = q.box, X = [], Y = []; for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { X.push(M[0] * x + M[2] * y + M[4]); Y.push(M[1] * x + M[3] * y + M[5]); }
      const l = Math.max(0, Math.min(...X)), r = Math.min(W, Math.max(...X)), u = Math.max(0, Math.min(...Y)), d = Math.min(H, Math.max(...Y)); if (r - l < 14 || d - u < 14) continue; b.on = true; b.x0 = Math.min(b.x0, l); b.x1 = Math.max(b.x1, r); b.y0 = Math.min(b.y0, u); b.y1 = Math.max(b.y1, d); } return b; };
    const cams = own ? this.cams.flatMap(c => [c.t, c.t + c.d]) : Array.from({ length: N - 1 }, (_, i) => i + 1).filter(f => leap(f) > 1 !== leap(f - 1) > 1).map(f => f / fps), eye = f => { const v = view(f), z = Math.hypot(v[0], v[1]) || 1, d = v[0] * v[3] - v[1] * v[2] || 1, X = W / 2 - v[4], Y = H / 2 - v[5]; return { x: (v[3] * X - v[2] * Y) / d, y: (v[0] * Y - v[1] * X) / d, z }; };
    this.kids.forEach((g, id) => { if (!(g instanceof Group) || g.meant) return; const xs = [g.base.x, ...g.moves.map(m => m.to.x).filter(Number.isFinite)], ys = [g.base.y, ...g.moves.map(m => m.to.y).filter(Number.isFinite)], ev = new Set(), add = t => { if (Number.isFinite(t)) for (let f = Math.floor(F(t)) - min - 1; f <= F(t) + min + 2; f++) if (f >= 0 && f < N) ev.add(f); };
      const mine = q => { add(q.from); add(q.to); for (const [a, b] of q.spans || []) { add(a); add(b); } for (const m of q.moves) { add(m.t); add(m.t + m.d); } for (const k of q.kids) k instanceof Group ? mine(k) : k.t0 > -Infinity && add(k.t0); }; mine(g); for (const t of cams) { const c = eye(Math.min(N - 1, Math.ceil(F(t) + 1e-3))), far = 3400 / Math.min(1, c.z); if (Math.min(...xs) - far < c.x && Math.max(...xs) + far > c.x && Math.min(...ys) - far < c.y && Math.max(...ys) + far > c.y) add(t); }
      const S = new Map(), see = f => { if (!S.has(f)) S.set(f, cover(g, f / fps, view(f), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 })); return S.get(f); }, moves = f => { const a = see(f), b = see(f + 1); return a.wet || b.wet || (a.on && b.on && Math.abs(a.x0 - b.x0) + Math.abs(a.x1 - b.x1) + Math.abs(a.y0 - b.y0) + Math.abs(a.y1 - b.y1) > 6); };
      const say = (f, n, how, b) => { const w = Math.round(b.x1 - b.x0), h = Math.round(b.y1 - b.y0); if (w * h < 2500) return; const M = view(f), q = g.state(f / fps), X = M[0] * q.x + M[2] * q.y + M[4], Y = M[1] * q.x + M[3] * q.y + M[5];
        // kind: 'cut' it touches a cut: nearly always a mistake. 'edge' it stands outside the picture and only reaches in: a neighbour. 'late' it is missing in the first frames after a cut. 'mid' cards that flick past, lamps that blink: mostly meant
        const only = how.startsWith('is in'), kind = only && (cut(f) || cut(f + n)) ? 'cut' : only && (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) ? 'edge' : how.includes('at a stroke') ? 'late' : 'mid'; out.push({ t: f / fps, n, x: Math.round(b.x0 + w / 2), y: Math.round(b.y0 + h / 2), w, h, how, id, kind, src: g.src }); };
      for (const f of [...ev].sort((a, b) => a - b)) { if (f < 1 || !ev.has(f - 1)) continue; const now = !!see(f).on, was = !!see(f - 1).on, new_ = cut(f); if (now === was && !(now && new_)) continue;      // a shot ends at a cut, and so does what is seen in it
        let n = 1; while (n <= min && f + n < N && !cut(f + n) && !!see(f + n).on === now) n++; let still = leap(f) < 60 || new_; for (let k = f + 1; k <= f + n && k < N; k++) still &&= leap(k) < 60 || cut(k);
        if (n < min && f + n < N) { if (still && now) say(f, n, 'is in the picture for only', see(f)); else if (still && !new_ && !cut(f + n)) say(f, n, 'is gone for only', see(f - 1)); continue; }
        if (n < min || new_ || leap(f) >= 60) continue; if (now && !moves(f) && !moves(f + 1)) { for (let k = 1; k < 5; k++) if (cut(f - k)) { say(f, k, 'comes at a stroke after the cut by', see(f)); break; } } if (!now && !moves(f - 2) && !moves(Math.max(0, f - 3))) { for (let k = 1; k < 5; k++) if (cut(f + k)) { say(f, k, 'goes at a stroke before the cut by', see(f - 1)); break; } } } });
    const row = q => out.filter(r => r.kind === q.kind && Math.abs(r.t - q.t) < 0.25).length > 3; return out.filter(q => q.kind !== 'late' || (!row(q) && q.w * q.h > 9000)).sort((a, b) => a.t - b.t);      // more than three at once: a row that is being dealt
  }
  /** Until when the shot that is on at T lasts: the start of the next real camera move. */
  stay(T) { for (const c of this.cams) { if (c.t <= T + 0.02) continue; if (Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y) * c.a.z > 260 || Math.abs(Math.log(c.b.z / c.a.z)) > 0.25) return c.t; } return this.ep.duration + 1; }
}

/** Make a film on one board. build(b) is called once; the returned function is used for every scene. */
export function film(build, opt) { let made; return async (s, ep) => { if (!made) { SEED = 1; made = (async () => { const b = new Board(ep, opt); await build(b, ep); (ep.boards ||= []).push(b); return b; })(); } (await made).mount(s); }; }
