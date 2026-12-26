/* The tools of the engraver, for everything that is drawn while the film runs: a line that swells and thins, a wash that dries darker at its edge and lies a little beside the line, a hatch for shadows.
   And the clock: a Track is a value that knows its whole life in advance, so that any moment can be asked for in any order.
     const x = new Track(0).to(1.2, 300, 0.5, 'out');  x.at(1.45)          numbers or arrays of numbers
     cut(g, [[0,0],[80,-20],[160,0]], [0.4, 3, 0.4])                       one line of the graver, widths in px along the way
     wash(g, path, RED, { alpha: 0.9 })                                    one colour inside a Path2D
     brush(g, [[x0,y],[x1,y]], 64, YEL)                                    one stroke of a wide brush, for a word that should be looked at */
export const INK = '#181d2a', PAPER = '#f3f6f6', RED = '#e2412a', BLUE = '#1f5f9e', GREEN = '#2f7d4b', YEL = '#f8c51e', SAP = '#8fb23a', NIGHT = '#10294c', STEEL = '#6f8fa8', OCHRE = '#d99a2e', SIENNA = '#a9562a', UMBER = '#6b4a35', STRAW = '#e9cf7c';
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2, RAD = Math.PI / 180;
export const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const rnd = seed => { let a = (seed * 2654435761) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// ---------------------------------------------------------------- time
const bez = (x1, y1, x2, y2) => { const f = (a, b, u) => ((1 - 3 * b + 3 * a) * u + (3 * b - 6 * a)) * u * u + 3 * a * u; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(x1, x2, m) < x) a = m; else b = m; } return f(y1, y2, (a + b) / 2); }; };
export const EASE = { none: u => clamp(u), std: bez(.2, 0, 0, 1), out: bez(.16, 1, .3, 1), in: bez(.7, 0, .84, 0), inout: bez(.65, 0, .35, 1), camera: bez(.4, .14, .3, 1), dash: bez(.25, .1, .35, 1), snap: u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-7.5 * u) * Math.cos(u * 9.4) * (1 - u * u * u), land: bez(.3, 1.35, .5, 1), exit: bez(.3, 0, .8, .15), step: u => u >= 1 ? 1 : 0 };
export class Track {
  constructor(v = 0) { this.v0 = v; this.k = []; }
  /** From wherever it is at t to v. dur 0: a cut. */
  to(t, v, dur = .4, ease = 'out') { const from = this.at(t); this.k = this.k.filter(q => q.t < t); this.k.push({ t, d: Math.max(0, dur), from, to: v, e: typeof ease === 'function' ? ease : EASE[ease] || EASE.out }); return this; }
  set(t, v) { return this.to(t, v, 0); }
  at(t) { let q = null; for (const x of this.k) if (t >= x.t) q = x; else break; if (!q) return this.v0; const u = q.d ? q.e((t - q.t) / q.d) : 1; return Array.isArray(q.to) ? q.to.map((b, i) => lerp(q.from[i], b, u)) : typeof q.to === 'number' ? lerp(q.from, q.to, u) : u >= .5 ? q.to : q.from; }
}
export const R3 = v => Array.isArray(v) ? v.map(R3).join(',') : typeof v === 'number' ? Math.round(v * 500) / 500 : v;

// ---------------------------------------------------------------- lines
/** A smooth line through the points, as many small steps. */
export function curve(P, closed = false, n = 10) {
  const N = P.length; if (N < 3 && !closed) { const out = []; for (let i = 0; i <= n; i++) out.push([lerp(P[0][0], P[1][0], i / n), lerp(P[0][1], P[1][1], i / n)]); return out; }
  const at = i => closed ? P[(i + N) % N] : i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i], out = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3))); } }
  if (!closed) out.push(P[N - 1]); return out;
}
const widthAt = (w, u) => { if (typeof w === 'number') return w; const q = u * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], q - i); };
/** The outline of a swelling line. */
export function swell(P, w) {
  const n = P.length, L = [], R = []; let len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = len[n - 1] || 1;
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = widthAt(w, len[i] / T) / 2, nx = -(b[1] - a[1]) / d * h, ny = (b[0] - a[0]) / d * h; L.push([P[i][0] + nx, P[i][1] + ny]); R.push([P[i][0] - nx, P[i][1] - ny]); }
  return L.concat(R.reverse());
}
export const trace = (g, P) => { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); };
export function cut(g, pts, w = [.5, 2.6, .5], { colour = INK, smooth: s = true, part = 1, from = 0 } = {}) {
  let P = s && pts.length > 2 ? curve(pts) : pts.length > 2 ? pts : curve(pts, false, 6); if (part < 1 || from > 0) { const n = P.length - 1, a = from * n, b = part * n; if (b - a < .05) return; const at = q => { const i = Math.min(n - 1, Math.floor(q)), f = q - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }; P = [at(a), ...P.slice(Math.floor(a) + 1, Math.ceil(b)), at(b)]; }
  g.fillStyle = colour; g.beginPath(); trace(g, swell(P, w)); g.closePath(); g.fill();
}
/** Many lines of one colour in one go: far cheaper than one by one. lines: [[pts, w], ...] with pts already smooth. */
export function cuts(g, lines, colour = INK) { g.fillStyle = colour; g.beginPath(); for (const [P, w] of lines) { trace(g, swell(P, w)); g.closePath(); } g.fill('nonzero'); }

// ---------------------------------------------------------------- colour
let speck = null;                                                               // a tile of uneven grain, always the same one
function grainTile() { if (speck) return speck; const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), R = rnd(77), d = g.createImageData(256, 256); const f = new Float32Array(65536).map(() => R()); for (let i = 0; i < 65536; i++) { const x = i & 255, y = i >> 8, v = (f[i] * 2 + f[(y << 8) | ((x + 1) & 255)] + f[(((y + 1) & 255) << 8) | x] + f[(((y + 1) & 255) << 8) | ((x + 1) & 255)]) / 5; d.data[i * 4 + 3] = clamp((v - .56) * 5) * 255; } g.putImageData(d, 0, 0); return speck = c; }
/** Water that ran and dried: a soft cloud tile in one colour. */
const cloud_ = {}; let field = null; function cloudTile(colour) {
  if (cloud_[colour]) return cloud_[colour]; const N = 512; if (!field) { const R = rnd(31), g1 = [8, 17, 37].map(n => ({ n, v: Float32Array.from({ length: n * n }, () => R()) })), at = ({ n, v }, x, y) => { const a = x / N * n, b = y / N * n, i = Math.floor(a), j = Math.floor(b), f = a - i, h = b - j, u = f * f * (3 - 2 * f), w = h * h * (3 - 2 * h), q = (p, r) => v[((r % n + n) % n) * n + (p % n + n) % n]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), w); }; field = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) field[y * N + x] = at(g1[0], x, y) * .5 + at(g1[1], x, y) * .3 + at(g1[2], x, y) * .2; }
  const c = cloud_[colour] = new OffscreenCanvas(N, N), g = c.getContext('2d'), d = g.createImageData(N, N), m = /^#(..)(..)(..)$/.exec(colour).slice(1).map(h => parseInt(h, 16)); for (let i = 0; i < N * N; i++) { const v = field[i], e = clamp((v - .52) * 7) * (.55 + .45 * clamp(1 - Math.abs(v - .54) * 28)); d.data[i * 4] = m[0]; d.data[i * 4 + 1] = m[1]; d.data[i * 4 + 2] = m[2]; d.data[i * 4 + 3] = e * 255; } g.putImageData(d, 0, 0); return c;
}
/** Uneven colour inside whatever is clipped (or, on a layer, inside what is drawn: mode 'source-atop'). box: [x0, y0, x1, y1]. scale: how large the clouds are. */
export function clouds(g, box, colour, { light = .30, dark = .34, scale = 1, mode } = {}) { g.save(); if (mode) g.globalCompositeOperation = mode; for (const [c, a, dx] of [[PAPER, light, 90], [colour, dark, 300]]) { if (!a) continue; const q = g.createPattern(cloudTile(c), 'repeat'); q.setTransform(new DOMMatrix().translate(dx, dx * .6).scale(scale)); if (!mode) g.globalCompositeOperation = c === PAPER ? 'source-over' : 'multiply'; g.globalAlpha = a; g.fillStyle = q; g.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]); } g.restore(); }
/** Uneven edge: every point of an outline a little off, the same way each time. */
export function ragged(P, amp = 3, seed = 1, cell = 26) { const R = rnd(seed), N = 64, a = Array.from({ length: N + 1 }, () => R() * 2 - 1), b = Array.from({ length: N + 1 }, () => R() * 2 - 1); a[N] = a[0]; b[N] = b[0]; let L = 0; return P.map((p, i) => { if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); const q = (L / cell) % N, j = Math.floor(q), f = q - j, s = f * f * (3 - 2 * f); return [p[0] + lerp(a[j], a[j + 1], s) * amp, p[1] + lerp(b[j], b[j + 1], s) * amp]; }); }
/** One wash. P: an outline (points) or a Path2D. slip: how far beside the line. pool: how dark the dried edge. */
export function wash(g, P, colour, { alpha = .85, slip = [2, -1.5], rag = 2.2, pool = .5, seed = 1, edge = 5, grain = .5, mode = 'multiply' } = {}) {
  g.save(); g.translate(slip[0], slip[1]); let path = P; if (Array.isArray(P)) { path = new Path2D(); trace(path, rag ? ragged(P, rag, seed) : P); path.closePath(); }
  g.globalCompositeOperation = mode; g.fillStyle = colour; g.globalAlpha = alpha * .86; g.fill(path); g.clip(path); g.strokeStyle = colour; for (const [w, a] of [[edge * 2, .30], [edge * .8, .42]]) { g.globalAlpha = alpha * pool * a * 1.6; g.lineWidth = w; g.stroke(path); }
  if (grain) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = grain * .16 * alpha; g.fillStyle = g.createPattern(grainTile(), 'repeat'); g.fill(path); }
  if (grain && Array.isArray(P) && /^#/.test(colour)) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } const m = Math.min(c - a, d - b); if (m > 26) clouds(g, [a - 9, b - 9, c + 9, d + 9], colour, { light: .26 * alpha, dark: .22 * alpha, scale: clamp(m / 300, .22, 1) }); }
  g.restore();
}
/** A stroke of a wide, wet brush. part: how much of it has been drawn. */
export function brush(g, pts, width, colour = YEL, { alpha = .8, part = 1, seed = 3, pool = .55 } = {}) {
  let P = pts.length > 2 ? curve(pts) : curve(pts, false, 14); const n = Math.max(2, Math.ceil(P.length * part)); if (part <= .02) return; P = P.slice(0, n); const a = P[0], b = P[n - 1], q = P[n - 2] || a, d = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1, r = width / 2; const O = swell(P, [width * .94, width, width * .97, width * 1.02, width * .92]), m = O.length / 2, ux = (b[0] - q[0]) / d, uy = (b[1] - q[1]) / d;
  const cap = (c, x, y, s) => [-.8, -.35, .1, .5, .85].map((v, i) => [c[0] + s * (x * r * (.34 + .22 * [0, 1, .2, .9, .3][(i + seed) % 5]) * Math.sqrt(1 - v * v)) - y * r * v * -s, c[1] + s * (y * r * .3 * Math.sqrt(1 - v * v)) + x * r * v * -s]);
  const out = [...O.slice(0, m), ...cap(b, ux, uy, 1), ...O.slice(m), ...cap(a, ux, uy, -1)]; wash(g, curve(out.filter((p, i) => i % 2 === 0), true, 4), colour, { alpha, slip: [0, 0], rag: width * .035, pool, seed, edge: Math.max(3, width * .06), grain: .7 });
}
/** Engraved shade: parallel lines, `weight` of the ground covered. A pattern that stays fixed to the sheet. */
const tiles = {};
export function hatch(g, { pitch = 9, weight = .4, angle = 28, colour = INK } = {}) {
  const k = [pitch, weight, colour].join(); let c = tiles[k]; if (!c) { const q = 4, h = Math.round(pitch * q); c = tiles[k] = new OffscreenCanvas(96 * q, h); const x = c.getContext('2d'); x.fillStyle = colour; const w = pitch * weight * q; x.beginPath(); for (let i = 0; i <= 48; i++) { const u = i / 48 * 96 * q; x.lineTo(u, h / 2 - w / 2 * (1 + .16 * Math.sin(i / 48 * TAU))); } for (let i = 48; i >= 0; i--) { const u = i / 48 * 96 * q; x.lineTo(u, h / 2 + w / 2 * (1 + .16 * Math.sin(i / 48 * TAU + 1))); } x.fill(); }
  const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().rotate(-angle).scale(.25)); return p;
}
export const SOFT = { willReadFrequently: true };
let pool_ = []; /** A spare canvas of at least w x h, cleared. Give it back with done(). */
export const spare = (w, h) => { w = Math.ceil(w); h = Math.ceil(h); const i = pool_.findIndex(c => c.width >= w && c.height >= h && c.width < w * 2.2 + 200), c = i >= 0 ? pool_.splice(i, 1)[0] : new OffscreenCanvas(Math.max(64, w), Math.max(64, h)), g = c.getContext('2d', SOFT); g.reset(); g.imageSmoothingQuality = 'high'; return g; };
export const done = g => { if (pool_.length < 12) pool_.push(g.canvas); };
