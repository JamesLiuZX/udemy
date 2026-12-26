// What hangs on the wire and what is not wire: the eight beads, paper and card, the ticket. Explained in the head of wire.js.
import { clamp, lerp } from 'kit';
import { css, smooth, fall, board, grid, GAUGE, LIGHT } from './light.js';
import { K, bent, put } from './wire.js';
const { sin, cos, hypot, PI, max, min, abs, floor, round, ceil, sqrt } = Math, TAU = 2 * PI;

// ------------------------------------------------------------------ the eight stops
export const STOPS = ['ask', 'check', 'write', 'learn', 'marked', 'tell', 'keys', 'home'];
export const COL = { ask: [222, 52, 40], check: [146, 82, 34], write: [116, 78, 196], learn: [246, 128, 26], marked: [122, 196, 84], tell: [16, 88, 66], keys: [0, 142, 160], home: [240, 112, 156] };
export const CARD = [250, 205, 70], PAPER = [252, 251, 248], PRINT = '#1d2333', WHITE = [246, 246, 243];
const circle = (r, x = 0, y = 0, n = 60) => Array.from({ length: n }, (_, i) => [x + r * cos(i / n * TAU), y + r * sin(i / n * TAU)]), oval = (a, b, x = 0, y = 0, n = 72) => circle(1, 0, 0, n).map(([u, v]) => [x + u * a, y + v * b]);
const norm = (x, y, z) => { const l = hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const DROP = (() => { const o = []; for (let i = 0; i <= 40; i++) { const a = -0.62 + (PI + 1.24) * i / 40; o.push([0.84 * cos(a), 0.3 + 0.84 * sin(a)]); } o.push([-0.2, -0.86], [-0.06, -1.24], [0.06, -1.24], [0.2, -0.86]); return o; })();
/** out: the outline, 1 = the size of the bead. n(x, y) -> which way its surface looks. */
const BEAD = {
  ask: { out: [[[-0.09, -1.16], [0.09, -1.16], [0.98, 0.66], [0.9, 0.84], [0.5, 0.94], [0, 0.97], [-0.5, 0.94], [-0.9, 0.84], [-0.98, 0.66]]], n: (x, y) => { const w = 0.05 + 0.95 * clamp((y + 1.16) / 1.86), u = clamp(x / w, -1, 1); return norm(u * 0.9, y > 0.7 ? 0.5 : -0.36, 0.25 + 0.75 * sqrt(1 - u * u)); }, line: (x, y) => { const w = 0.05 + 0.95 * clamp((y + 1.16) / 1.86), u = x / w; return abs(abs(u) - 0.46) < 0.05 ? 0.72 : 1; } },
  check: { out: [oval(1.5, 0.78)], n: (x, y) => { const z = sqrt(max(0, 1 - (x / 1.5) ** 2 - (y / 0.78) ** 2)); return norm(x / 1.9, y / 0.78, z + 0.05); }, line: (x, y) => (x < 0.72 && abs(y) < 0.035) || abs(x - 0.72 + y * y * 0.5) < 0.045 ? 0.45 : 1 },
  write: { out: [[[-1.28, 0], [0, -1.04], [1.28, 0], [0, 1.04]]], n: (x, y) => { const d = abs(x) / 1.28 + abs(y) / 1.04; return d < 0.36 ? [0, 0, 1] : norm(Math.sign(x || 1) * 0.5, Math.sign(y || 1) * 0.62, 0.72); }, line: () => 1 },
  learn: { out: [circle(1)], n: (x, y) => { const g = 0.05 * grid(x * 9, y * 9, 3), h = 0.05 * grid(x * 9, y * 9, 4); return norm(x + g, y + h, sqrt(max(0, 1 - x * x - y * y)) + 0.02); }, line: () => 1 },
  marked: { out: [DROP], n: (x, y) => { if (y > -0.1) { const u = x / 0.84, v = (y - 0.3) / 0.84; return norm(u, v, sqrt(max(0, 1 - u * u - v * v)) + 0.05); } const w = 0.06 + 0.7 * clamp((y + 1.24) / 1.14), u = clamp(x / w, -1, 1); return norm(u * 0.9, -0.3, sqrt(1 - u * u) + 0.1); }, line: () => 1 },
  tell: { out: [[[-0.8, -0.9], [0.8, -0.9], [0.9, -0.8], [0.9, 0.8], [0.8, 0.9], [-0.8, 0.9], [-0.9, 0.8], [-0.9, -0.8]]], n: (x, y) => { const ax = abs(x), ay = abs(y), m = max(ax, ay); if (m < 0.62) return norm(0.03 * x, 0.03 * y, 1); return ax > ay ? norm(Math.sign(x) * 0.8, 0, 0.7) : norm(0, Math.sign(y) * 0.8, 0.7); }, line: () => 1 },
  keys: { out: [circle(1.06), circle(0.4)], n: (x, y) => { const r = hypot(x, y) || 1e-3, d = clamp((r - 0.73) / 0.34, -1, 1); return norm(d * x / r, d * y / r, sqrt(1 - d * d) + 0.04); }, line: () => 1 },
  home: { out: [circle(1.08), circle(0.13, -0.27, -0.27, 24), circle(0.13, 0.27, -0.27, 24), circle(0.13, -0.27, 0.27, 24), circle(0.13, 0.27, 0.27, 24)], n: (x, y) => { const r = hypot(x, y) || 1e-3; if (r > 0.74) { const d = clamp((r - 0.9) / 0.19, -1, 1); return norm(d * x / r * 0.9, d * y / r * 0.9, sqrt(max(0.04, 1 - d * d * 0.8))); } return norm(-x * 0.22, -y * 0.22, 1); }, line: () => 1 },
};
export const outline = kind => BEAD[kind].out;
const sprites = new Map();
/** One bead as a picture. R: its size in pixels of the frame, p: how much of it has its colour already (0 white, 1 all; the colour runs in from the left), a: how it is turned. */
function sprite(kind, R, p, L, a, night = 1) {
  const q = 2 ** (ceil(Math.log2(max(12, R)) * 2) / 2), A = round(a / 0.13) * 0.13, key = [kind, q | 0, round(p * 12), L.sun.map(v => v.toFixed(2)), L.lamp ? 'n' : 'd', A.toFixed(2), round(night * 8)].join(); if (sprites.has(key)) return sprites.get(key);
  const n = ceil(q * 1.62) * 2, c = board(n, n), g = c.g, im = g.createImageData(n, n), d = im.data, b = BEAD[kind], C = COL[kind], ca = cos(A), sa = sin(A); let [lx, ly, lz] = L.sun; { const f = max(lz, 0.5), m = sqrt(1 - f * f) / (hypot(lx, ly) || 1), X = lx * m, Y = ly * m - 0.22; [lx, ly, lz] = norm(X, Y, f); } const [hx, hy, hz] = norm(lx, ly, lz + 1), warm = L.lamp ? [1, 0.86, 0.66] : [1, 1, 1];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5 - n / 2) / q, v = (y + 0.5 - n / 2) / q; if (hypot(u, v) > 1.6) continue; let [nx, ny, nz] = b.n(u, v); const X = nx * ca - ny * sa, Y = nx * sa + ny * ca; nx = X; ny = Y; const df = max(0, nx * lx + ny * ly + nz * lz), h = max(0, nx * hx + ny * hy + nz * hz), sp = h ** 70 * 0.95 + h ** 14 * 0.10, fr = (1 - nz) ** 3, tr = max(0, -(nx * lx + ny * ly)) ** 1.5, ln = b.line(u, v), on = u < -1.5 + 3 * p, i = (y * n + x) * 4;
    for (let k = 0; k < 3; k++) { const w = on ? C[k] * (0.46 + 0.6 * df) * ln + (C[k] * 0.7 + 60) * tr * 0.5 + 40 * fr : (WHITE[k] - (k === 0 ? 14 : k === 1 ? 8 : 0) * (1 - df)) * (0.6 + 0.42 * df) * (0.86 + 0.14 * ln) - 40 * fr; d[i + k] = clamp((w + sp * 235) * night * warm[k], 0, 255); } d[i + 3] = 255; }
  g.putImageData(im, 0, 0); g.globalCompositeOperation = 'destination-in'; g.setTransform(q, 0, 0, q, n / 2, n / 2); g.beginPath(); for (const o of b.out) o.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill('evenodd'); if (sprites.size > 260) sprites.delete(sprites.keys().next().value); const r = { c, q, n }; sprites.set(key, r); return r;
}
/** A bead on the stage. where(t) -> { x, y, a (turn, radians), z, R (half its height in pixels of the wall), p (0 white, 1 its colour), show }.  front: it hangs before the paper. */
export function bead(st, kind, where, { front = false } = {}) {
  const gate = st.gate, b = { kind, front, pose(t) { if (gate && !gate(t)) return null; const w = { a: 0, z: 14, R: 26, p: 1, show: true, ...(typeof where === 'function' ? where(t) : where) }; if (!w.show) return null; const o = { ...b, w }; o.sig = [kind, w.x | 0, w.y | 0, (w.x * 4 | 0) & 3, (w.y * 4 | 0) & 3, w.a.toFixed(2), w.R.toFixed(1), w.p.toFixed(2), w.z | 0].join(); return o; },
    cast(g, v, L, cam) { const { x, y, a, z, R, p } = this.w, [X, Y, m] = fall(L, x, y, z), C = COL[kind], so = 1.5 + L.soft * z * 0.7; g.save(); cam(g, v); g.translate(X, Y); g.rotate(a); const tone = p > 0.5 ? L.dim.map((d, i) => lerp(d, C[i] * 0.9 + 20, 0.62)) : L.dim; const go = k => { g.beginPath(); for (const o of BEAD[kind].out) o.forEach(([q, w], j) => j ? g.lineTo(q * k, w * k) : g.moveTo(q * k, w * k)); g.fill('evenodd'); }; g.filter = `blur(${(so * v.z * 0.8).toFixed(1)}px)`; g.fillStyle = css(tone, 0.93); go(R * m * 1.03); if (p > 0.5) { g.fillStyle = css(C.map(c => min(255, c * 0.72 + 92)), 0.62); go(R * m * 0.6); } g.restore(); },
    draw(g, v, L, cam) { const { x, y, a, z, R, p } = this.w, pr = 1 + z / 1700, rad = R * v.z * pr; let night = 1; if (L.lamp) { const u = hypot(x - L.lamp[0], y - L.lamp[1]) / L.reach; night = lerp(0.42 + 0.62 / (1 + (u * 2.05) ** 3.2), 1, L.from ? L.p : 0); } const s = sprite(kind, rad, p, L, a, min(1, night)); g.save(); cam(g, v); g.translate(v.x + (x - v.x) * pr, v.y + (y - v.y) * pr); g.rotate(a); const k = R * pr / s.q; g.scale(k, k); g.imageSmoothingQuality = 'high'; g.drawImage(s.c, -s.n / 2, -s.n / 2); g.restore(); } };
  st.beads.push(b); return b;
}

// ------------------------------------------------------------------ the eight holes: shapes in a box of 100 x 100, as outlines
const shape = (str, o) => { const l = bent(K(str), { rough: 0 }), r = []; for (let i = 0; i < l.n; i += 2) r.push([l.x[i], l.y[i]]); return r; };
const LEAF = shape('50,14 58,4 74,-2 88,2 80,14 66,20 50,16');
export const HOLE = {
  ask: [shape('50,4! 98,88!4 62,88!3 50,56!3 38,88!3 2,88!4 50,4')],
  check: [shape('50,22 58,30 57,44!2 78,16 97,14 92,34 62,54 90,66 88,82 74,82 57,62!2 55,82 66,99!1 50,88!2 34,99!1 45,82 43,62!2 26,82 12,82 10,66 38,54 8,34 3,14 22,16 43,44!2 42,30 50,22')],
  write: [shape('4,4!1 96,4!2 96,38!2 38,38!4 38,96!2 4,96!2 4,4')],
  learn: [Array.from({ length: 60 }, (_, i) => [50 + 40 * cos(i / 60 * TAU), 60 + 38 * sin(i / 60 * TAU)]), LEAF.map(([x, y]) => [x, y])],
  marked: [shape('36,6!3 64,6!3 66,20 86,52 78,70!4 60,70!2 60,82!2 72,96!2 28,96!2 40,82!2 40,70!2 22,70!4 14,52 34,20 36,6')],
  tell: [shape('10,10!4 90,10!4 90,90!4 10,90!4 10,10'), shape('24,24!2 24,76!2 76,76!2 76,24!2 24,24').reverse(), shape('30,50!2 38,42!2 47,54!2 64,30!2 72,37!2 48,68!2 30,50')],
  keys: [circle(23, 50, 27, 48), circle(9, 50, 25, 24).reverse(), shape('42,48!1 58,48!1 58,66!1 74,66!1 74,75!1 58,75!1 58,82!1 70,82!1 70,92!1 58,92!1 58,98!1 42,98!1 42,48')],
  home: [circle(46, 50, 50, 64), circle(8, 36, 36, 20).reverse(), circle(8, 64, 36, 20).reverse(), circle(8, 36, 64, 20).reverse(), circle(8, 64, 64, 20).reverse()],
};
export const trace = (g, polys, x = 0, y = 0, k = 1) => { for (const o of polys) { o.forEach(([a, b], i) => i ? g.lineTo(x + a * k, y + b * k) : g.moveTo(x + a * k, y + b * k)); g.closePath(); } };

// ------------------------------------------------------------------ paper
const fibre = (() => { const c = board(256, 256), im = c.g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const x = i & 255, y = i >> 8, v = grid(x / 2.2, y / 2.2, 11) * 0.5 + grid(x / 7, y / 26, 12) * 0.35 + grid(x / 31, y / 9, 13) * 0.3; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v > 0 ? 255 : 0; im.data[i * 4 + 3] = abs(v) * 26; } c.g.putImageData(im, 0, 0); return c; })();
const div = (css, parent, cls = '', html = '') => { const e = document.createElement('div'); if (cls) e.className = cls; e.style.cssText = css; e.innerHTML = html; parent?.appendChild(e); return e; };
const styled = (e, k, v) => { const c = e._k ??= {}; if (c[k] !== v) { c[k] = v; e.style[k] = v; } };
/** A piece of paper or card, w x h. where(t) -> { x, y, rot (degrees), k (size), z (height above the wall), show, out: [x0, y0, x1, y1] the part of it that is there }.
 *  col, holes: [{ polys, x, y, k, at }], edge: 'plain' | 'teeth' (torn off at the machine: 'left', 'right'), print(g, t): your own drawing on it, in its own pixels. p.text(html, css) puts words on it. */
export function paper(st, w, h, where, { col = PAPER, holes = [], teeth = '', print, sig, r = 0, bare = false, curl = 0, shape = null } = {}) {
  const s = st.s, box = div(`position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform-origin:0 0;overflow:hidden`, s.world), P = { w, h, holes: shape ? [...holes, { polys: shape.slice(1), x: 0, y: 0, k: 1 }] : holes, col, bare, el: box, z: 10, sig: '', print };
  P.text = (html, style = '') => div('position:absolute;color:' + PRINT + ';' + style, box, 'words', html);
  P.shade = L => col.map((c, i) => c * lerp(L.dim[i] / 255, 0.7, 0.25) * 0.9);
  const gate = st.gate; P.step = t => { const p = gate && !gate(t) ? { show: false } : { rot: 0, k: 1, z: 10, show: true, ...(typeof where === 'function' ? where(t) : where) }; styled(box, 'visibility', p.show ? 'inherit' : 'hidden'); if (!p.show) { P.now = null; return false; } P.now = p; P.z = p.z; P.t = t; const o = p.out; styled(box, 'transform', `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${p.rot.toFixed(3)}deg) scale(${(p.k * (p.sx ?? 1)).toFixed(4)}, ${p.k.toFixed(4)})`); styled(box, 'clipPath', o ? `inset(${o[1].toFixed(1)}px ${(w - o[2]).toFixed(1)}px ${(h - o[3]).toFixed(1)}px ${o[0].toFixed(1)}px)` : 'none'); P.sig = [p.x, p.y, p.rot, p.k, p.sx, p.z, o?.map(v => v.toFixed(1)), holes.filter(q => t >= (q.at ?? -1)).length, sig ? sig(t) : ''].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(); return true; };
  const edge = () => { if (shape) return shape[0]; const [x0, y0, x1, y1] = P.now.out ?? [0, 0, w, h], o = []; const zig = (x, ya, yb) => { const n = max(4, round(abs(yb - ya) / 11)); for (let i = 0; i <= n; i++) o.push([x + (i % 2 ? 4.5 : 0), lerp(ya, yb, i / n)]); }; if (r) { for (const [cx, cy, a0] of [[x0 + r, y0 + r, PI], [x1 - r, y0 + r, 1.5 * PI], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, PI / 2]]) for (let i = 0; i <= 5; i++) o.push([cx + r * cos(a0 + i / 5 * PI / 2), cy + r * sin(a0 + i / 5 * PI / 2)]); return o; } o.push([x0, y0], [x1, y0]); if (teeth.includes('right') && x1 >= w - 0.5) zig(x1 - 4.5, y0, y1); o.push([x1, y1], [x0, y1]); if (teeth.includes('left') && x0 <= 0.5) zig(x0, y1, y0); return o; };
  holes = P.holes; const place = ([x, y]) => { const { rot, k, x: X, y: Y, sx = 1 } = P.now, c = cos(rot * PI / 180) * k, n = sin(rot * PI / 180) * k; return [X + x * sx * c - y * n, Y + x * sx * n + y * c]; };
  P.place = place; const cut = () => holes.filter(q => P.t >= (q.at ?? -1)).flatMap(q => q.polys.map(o => o.map(([x, y]) => [q.x + x * q.k, q.y + y * q.k])));
  P.path = g => { trace(g, [edge().map(place), ...cut().map(o => o.map(place))]); };
  P.cast = (g, v, L, cam) => { const z = P.z, so = 1.2 + L.soft * z * 0.8, dn = o => { const q = o.map(place); return q.map(([x, y]) => { const [a, b] = fall(L, x, y, z + (curl ? curl * grid(x / 300, y / 300, 8) : 0)); return [a, b]; }); }; g.save(); cam(g, v); g.fillStyle = css(L.dim.map(c => c * 0.93)); g.filter = `blur(${(so * v.z).toFixed(1)}px)`; g.globalAlpha = L.deep; g.beginPath(); trace(g, [dn(edge()), ...cut().map(dn)]); g.fill('evenodd'); g.filter = 'none'; g.globalAlpha = 0.28; g.strokeStyle = 'rgb(60,64,90)'; g.lineWidth = 5; g.beginPath(); trace(g, [edge().map(place).map(([x, y]) => [x + 1.5, y + 2])]); g.stroke(); g.restore(); };
  P.draw = (g, v, L, cam) => {
    let f = 1; if (L.lamp) { const [cx, cy] = place([w / 2, h / 2]), u = hypot(cx - L.lamp[0], cy - L.lamp[1]) / L.reach; f = lerp(0.34 + 0.66 / (1 + (u * 1.7) ** 3), 1, L.from ? L.p : 0); } const tint = L.lamp ? [1, 0.88, 0.70] : L.lit.map(c => lerp(c / 252, 1, 0.45)), C = col.map((c, i) => c * tint[i] * f);
    g.save(); cam(g, v); g.beginPath(); P.path(g); g.fillStyle = css(C); g.fill('evenodd'); g.clip('evenodd'); const { x, y, rot, k, sx = 1 } = P.now; g.translate(x, y); g.rotate(rot * PI / 180); g.scale(k * sx, k); g.fillStyle = g.createPattern(fibre, 'repeat'); g.globalAlpha = 0.5; const o = P.now.out ?? [0, 0, w, h]; g.fillRect(o[0], o[1], o[2] - o[0], o[3] - o[1]); g.globalAlpha = 1; if (print) { g.save(); print(g, P.t, C); g.restore(); } g.restore();
    g.save(); cam(g, v); g.lineWidth = 2.2; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); trace(g, [edge().map(place).map(([a, b]) => [a + 0.4 * Math.sign(L.sun[0]) * -1, b + 0.8])]); g.save(); g.beginPath(); P.path(g); g.clip('evenodd'); g.beginPath(); trace(g, [edge().map(place)]); g.stroke(); g.restore(); for (const o of cut()) { g.strokeStyle = 'rgba(70,40,0,.42)'; g.lineWidth = 1.6; g.beginPath(); trace(g, [o.map(place)]); g.stroke(); } g.restore(); };
  st.papers.push(P); return P;
}
/** The wall in the light of a stop's own colour: what the bead will throw on it. */
export const tint = (k, of = 'open') => { const L = LIGHT[of], c = COL[k], w = { ask: 0.80, check: 0.62, write: 0.60, learn: 0.86, marked: 0.80, tell: 0.60, keys: 0.66, home: 0.80 }[k], lit = c.map(v => lerp(255, v, w)); return { ...L, lit, dim: lit.map(v => v * 0.66), deep: 0.9 }; };

