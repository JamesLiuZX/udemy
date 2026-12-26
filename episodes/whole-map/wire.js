// ONE PIECE OF WIRE (header follows)
import { clamp, lerp } from 'kit';
import { FPS, GAUGE, PAR, HERE, LIGHT, lampAt, between, fall, wall, Rod, Shade, grid, smooth, css, board } from './light.js';
export { FPS, GAUGE, LIGHT, lampAt, between, fall, smooth, css, board, grid };
const { sin, cos, atan2, hypot, PI, max, min, abs, floor, round, ceil, sqrt, tan } = Math, TAU = 2 * PI;
export const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);

// ------------------------------------------------------------------ knots: what a drawing is made of
const TOK = /^(-?[\d.]+),(-?[\d.]+)(.*)$/, FLAG = /([!@^*])(-?[\d.]*)/g, parsed = new Map();
/** '0,0 100,-40 200,0! 300,0@12^30' -> knots. A plain point is passed in a soft curve. ! is a bend (radius behind it), @ a small loop at the corner, ^ the height above the wall, * how near (thickness). */
export function K(str) {
  if (typeof str !== 'string') return str; let out = parsed.get(str); if (out) return out; out = [];
  for (const w of str.trim().split(/\s+/)) { const m = TOK.exec(w); if (!m) throw new Error(`not a point: "${w}"`); const p = { x: +m[1], y: +m[2] }; for (const [, f, v] of m[3].matchAll(FLAG)) if (f === '!') { p.c = 1; p.r = v === '' ? 14 : +v; } else if (f === '@') { p.c = 2; p.r = v === '' ? 12 : abs(+v); p.s = v.startsWith?.('-') ? -1 : 1; } else if (f === '^') p.z = +v; else p.k = +v; out.push(p); }
  parsed.set(str, out); return out;
}
/** The same drawing somewhere else: k times as large, turned by rot degrees, mirrored with flip. Radii of bends grow only down to what a hand can bend. */
export function put(kn, x = 0, y = 0, k = 1, { rot = 0, flip = false, z = 0, near } = {}) { const c = cos(rot * PI / 180), n = sin(rot * PI / 180), f = flip ? -k : k; return K(kn).map(p => { const a = p.x * f, b = p.y * k, q = { ...p, x: x + a * c - b * n, y: y + a * n + b * c }; if (p.r) q.r = max(5, p.r * min(1.6, abs(k))); if (flip && p.s) q.s = -p.s; if (z || p.z !== undefined) q.z = (p.z ?? 0) * min(1.5, abs(k)) + z; if (near) q.k = (p.k ?? 1) * near; return q; }); }
/** Several drawings one after the other on the same wire. */
export const chain = (...parts) => parts.flat().filter(Boolean).flatMap(p => typeof p === 'string' ? K(p) : [p]);
/** The same drawing from its other end. */
export const back = kn => [...K(kn)].reverse();
/** Knots between two poses of the same drawing (they need the same number of knots). */
export const blend = (a, b, p) => { const A = K(a), B = K(b); return A.map((q, i) => { const r = B[i], o = { ...q, x: lerp(q.x, r.x, p), y: lerp(q.y, r.y, p) }; if (q.z !== undefined || r.z !== undefined) o.z = lerp(q.z ?? 0, r.z ?? 0, p); if (q.r || r.r) o.r = lerp(q.r ?? 14, r.r ?? 14, p); return o; }); };

// ------------------------------------------------------------------ from knots to wire: a line of points, STEP pixels apart
const STEP = 3;
export class Line { constructor(n) { this.n = n; this.x = new Float32Array(n); this.y = new Float32Array(n); this.z = new Float32Array(n); this.k = null; this.step = STEP; this.flow = 0; } get L() { return (this.n - 1) * this.step; } }
const made = new Map();
/** Bends the knots. rough: how uneven (1 is a hand, 0 a machine). Remembered by content, so the same drawing costs nothing the second time. */
export function bent(kn, { rough = 1, z0 = 0 } = {}) {
  if (kn instanceof Line) return kn; const key = typeof kn === 'string' ? kn + '|' + rough + '|' + z0 : null; if (key && made.has(key)) return made.get(key);
  const P = K(kn), n = P.length, X = [], Y = [], A = [], at = []; if (n < 2) throw new Error('a wire needs two points'); for (const p of P) if (!(Math.abs(p.x + p.y) < 1e7)) throw new Error('a knot of the wire is not a number: ' + JSON.stringify(p));
  const seg = (a, b, c, d, straight) => {                                   // one stretch between two knots, 2 px apart
    const D = hypot(c.x - b.x, c.y - b.y), m = max(1, ceil(D / 2));
    if (straight) { for (let i = 1; i <= m; i++) { X.push(lerp(b.x, c.x, i / m)); Y.push(lerp(b.y, c.y, i / m)); } return; }
    const d1 = max(1e-3, hypot(b.x - a.x, b.y - a.y)), d2 = max(1e-3, D), d3 = max(1e-3, hypot(d.x - c.x, d.y - c.y)), r1 = sqrt(d1), r2 = sqrt(d2), r3 = sqrt(d3), q = 3 * r1 * (r1 + r2), w = 3 * r3 * (r3 + r2);
    const u = [(d1 * c.x - d2 * a.x + (2 * d1 + 3 * r1 * r2 + d2) * b.x) / q, (d1 * c.y - d2 * a.y + (2 * d1 + 3 * r1 * r2 + d2) * b.y) / q], v = [(d3 * b.x - d2 * d.x + (2 * d3 + 3 * r3 * r2 + d2) * c.x) / w, (d3 * b.y - d2 * d.y + (2 * d3 + 3 * r3 * r2 + d2) * c.y) / w];
    const M = max(m, 6); for (let i = 1; i <= M; i++) { const t = i / M, s = 1 - t, e = s * s * s, f = 3 * s * s * t, g = 3 * s * t * t, h = t * t * t; X.push(e * b.x + f * u[0] + g * v[0] + h * c.x); Y.push(e * b.y + f * u[1] + g * v[1] + h * c.y); }
  };
  X.push(P[0].x); Y.push(P[0].y); at.push(0);
  for (let i = 0; i < n - 1; i++) {
    const b = P[i], c = P[i + 1], sb = !!b.c || i === 0, sc = !!c.c || i === n - 2, a = sb ? { x: 2 * b.x - c.x, y: 2 * b.y - c.y } : P[i - 1], d = sc ? { x: 2 * c.x - b.x, y: 2 * c.y - b.y } : P[i + 2];
    seg(a, b, c, d, sb && sc && (b.c || i === 0) && (c.c || i === n - 2)); at.push(X.length - 1);
  }
  // bends and loops
  const U = [X[0]], V = [Y[0]], Q = [0], over = [], mark = [0]; let from = 1;
  const cumulative = new Float64Array(X.length); for (let i = 1; i < X.length; i++) cumulative[i] = cumulative[i - 1] + hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
  const find = l => { let a = 0, b = X.length - 1; while (b - a > 1) { const m = (a + b) >> 1; cumulative[m] <= l ? a = m : b = m; } const p = clamp((l - cumulative[a]) / max(1e-9, cumulative[b] - cumulative[a])); return [lerp(X[a], X[b], p), lerp(Y[a], Y[b], p), a]; };
  for (let i = 1; i < n; i++) {
    const p = P[i], e = at[i];
    if (!p.c || i === n - 1) { for (let j = from; j <= e; j++) { U.push(X[j]); V.push(Y[j]); } from = e + 1; mark.push(U.length - 1); continue; }
    const l = cumulative[e], before = l - cumulative[at[i - 1]], after = cumulative[at[i + 1]] - l;
    if (p.c === 1) {
      const r = min(p.r, before * 0.49, after * 0.49), [ax, ay, a] = find(l - r), [bx, by, b] = find(l + r); for (let j = from; j <= a; j++) { U.push(X[j]); V.push(Y[j]); }
      const m = max(4, ceil(r)); for (let j = 0; j <= m; j++) { const t = j / m, s = 1 - t, c1 = 0.72, x1 = lerp(ax, X[e], c1), y1 = lerp(ay, Y[e], c1), x2 = lerp(bx, X[e], c1), y2 = lerp(by, Y[e], c1); U.push(s * s * s * ax + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t * t * t * bx); V.push(s * s * s * ay + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t * t * t * by); if (j === m >> 1) mark.push(U.length - 1); } from = b + 1;
    } else {
      const [ax, ay] = find(l - 4), [bx, by] = find(l + 4), a1 = atan2(Y[e] - ay, X[e] - ax), a2 = atan2(by - Y[e], bx - X[e]), dl = atan2(sin(a2 - a1), cos(a2 - a1)), sg = abs(dl) < 0.12 ? p.s : -Math.sign(dl), r = p.r, t = min(2.6 * r, r * tan(abs(dl) / 2)), sum = sg * (TAU - abs(dl)), cx = X[e] + cos(a1) * t - sin(a1) * r * sg, cy = Y[e] + sin(a1) * t + cos(a1) * r * sg;
      for (let j = from; j <= e; j++) { U.push(X[j]); V.push(Y[j]); } mark.push(U.length - 1); const m = max(14, ceil(r * 3)); for (let j = 0; j <= m; j++) { const h = a1 + sum * j / m; U.push(cx + sin(h) * r * sg); V.push(cy - cos(h) * r * sg); } over.push([U.length, 1]); from = e + 1;
    }
  }
  // even steps, the height, the hand
  const m = U.length, S = new Float64Array(m); for (let i = 1; i < m; i++) S[i] = S[i - 1] + hypot(U[i] - U[i - 1], V[i] - V[i - 1]);
  const total = S[m - 1], N = max(2, round(total / STEP) + 1), o = new Line(N), hs = P.map((p, i) => [S[mark[i]], p.z]).filter(h => h[1] !== undefined), ks = P.some(p => p.k) ? P.map((p, i) => [S[mark[i]], p.k ?? 1]) : null; if (ks) o.k = new Float32Array(N).fill(1); o.step = total / (N - 1);
  let j = 0, h = 0, kk = 0; for (let i = 0; i < N; i++) {
    const l = total * i / (N - 1); while (j < m - 2 && S[j + 1] < l) j++; const t = clamp((l - S[j]) / max(1e-9, S[j + 1] - S[j])), x = lerp(U[j], U[j + 1], t), y = lerp(V[j], V[j + 1], t); let z = z0 + max(0, 9 + 12 * grid(x / 170, y / 170, 5));
    if (hs.length) { while (h < hs.length - 1 && hs[h + 1][0] < l) h++; const [a, za] = hs[h], q = hs[h + 1]; z += l < hs[0][0] ? hs[0][1] * smooth(hs[0][0] - 160, hs[0][0], l) : q ? lerp(za, q[1], smooth(a, q[0], l)) : za * (1 - smooth(a, a + 160, l)); }
    if (ks) { while (kk < ks.length - 2 && ks[kk + 1][0] < l) kk++; o.k[i] = lerp(ks[kk][1], ks[kk + 1]?.[1] ?? ks[kk][1], clamp((l - ks[kk][0]) / max(1e-6, (ks[kk + 1]?.[0] ?? l + 1) - ks[kk][0]))); }
    o.x[i] = x + rough * (1.3 * grid(x / 150, y / 150, 1) + 0.55 * grid(x / 41, y / 41, 2)); o.y[i] = y + rough * (1.3 * grid(x / 150, y / 150, 3) + 0.55 * grid(x / 41, y / 41, 4)); o.z[i] = z;
  }
  for (const [i] of over) { const l = S[min(m - 1, i)], c = round(l / o.step); for (let q = max(0, c - 14); q < min(N, c + 15); q++) o.z[q] += 11 * (1 - smooth(0, 14, abs(q - c))); }
  if (key) { if (made.size > 600) made.clear(); made.set(key, o); } return o;
}
/** Part of a wire, from a to b in pixels along it. */
export function piece(o, a = 0, b = o.L) { const i = clamp(round(a / o.step), 0, o.n - 1), j = clamp(round(b / o.step), i, o.n - 1), q = new Line(max(2, j - i + 1)); q.step = o.step; for (let t = 0; t < q.n; t++) { const s = min(o.n - 1, i + t); q.x[t] = o.x[s]; q.y[t] = o.y[s]; q.z[t] = o.z[s]; } if (o.k) q.k = o.k.slice(i, i + q.n); q.flow = o.flow + i * o.step; return q; }
/** One wire out of several, end to end. */
export function weld(...ls) { ls = ls.flat().filter(Boolean); const n = ls.reduce((a, l) => a + l.n, 0), o = new Line(n); let i = 0; if (ls.some(l => l.k)) o.k = new Float32Array(n).fill(1); for (const l of ls) { o.x.set(l.x, i); o.y.set(l.y, i); o.z.set(l.z, i); if (l.k) o.k.set(l.k, i); i += l.n; } o.flow = ls[0].flow; return o; }
/** A bent wire somewhere else, as it is (its unevenness goes with it): for what drives, rolls or swings. */
export function moved(o, { x = 0, y = 0, rot = 0, cx = 0, cy = 0, k = 1, z = 0, near = 1 } = {}) { const q = new Line(o.n), c = cos(rot * PI / 180) * k, n = sin(rot * PI / 180) * k; q.step = o.step * k; q.flow = o.flow; for (let i = 0; i < o.n; i++) { const a = o.x[i] - cx, b = o.y[i] - cy; q.x[i] = cx + x + a * c - b * n; q.y[i] = cy + y + a * n + b * c; q.z[i] = o.z[i] + z; } q.k = near !== 1 ? (o.k ?? new Float32Array(o.n).fill(1)).map(v => v * near) : o.k; return q; }
/** The point at a length along the wire: { x, y, z, a (its direction) }. */
export function spot(o, l) { const f = clamp(l / o.step, 0, o.n - 1), i = min(o.n - 2, floor(f)), t = f - i, p = max(0, i - 1), q = min(o.n - 1, i + 2); return { x: lerp(o.x[i], o.x[i + 1], t), y: lerp(o.y[i], o.y[i + 1], t), z: lerp(o.z[i], o.z[i + 1], t), a: atan2(o.y[q] - o.y[p], o.x[q] - o.x[p]) }; }
/** Where along the wire is the place nearest to x, y? */
export function near(o, x, y, from = 0) { let b = 1e18, k = 0; for (let i = round(from / o.step); i < o.n; i++) { const d = (o.x[i] - x) ** 2 + (o.y[i] - y) ** 2; if (d < b) { b = d; k = i; } } return k * o.step; }

// ------------------------------------------------------------------ bending one shape into another
const evenly = (o, i0, i1, N) => { const q = new Line(N); for (let i = 0; i < N; i++) { const f = lerp(i0, i1, i / (N - 1)), a = min(o.n - 1, floor(f)), b = min(o.n - 1, a + 1), t = f - a; q.x[i] = lerp(o.x[a], o.x[b], t); q.y[i] = lerp(o.y[a], o.y[b], t); q.z[i] = lerp(o.z[a], o.z[b], t); } if (o.k) { q.k = new Float32Array(N); for (let i = 0; i < N; i++) { const f = lerp(i0, i1, i / (N - 1)), a = min(o.n - 1, floor(f)); q.k[i] = lerp(o.k[a], o.k[min(o.n - 1, a + 1)], f - a); } } return q; };
const angles = o => { const a = new Float64Array(o.n - 1); let w = 0; for (let i = 0; i < o.n - 1; i++) { const v = atan2(o.y[i + 1] - o.y[i], o.x[i + 1] - o.x[i]); if (i) { let d = v - (a[i - 1] - w); d -= TAU * round(d / TAU); a[i] = a[i - 1] + d; w = a[i] - v; w = round(w / TAU) * TAU; } else a[0] = v; } return a; };
const blur = (v, r) => { const n = v.length, o = new Float64Array(n); for (let pass = 0; pass < 2; pass++) { let s = 0; const g = i => v[i < 0 ? 0 : i >= n ? n - 1 : i]; for (let i = -r; i <= r; i++) s += g(i); for (let i = 0; i < n; i++) { o[i] = s / (2 * r + 1); s += g(i + r + 1) - g(i - r); } v = o.slice(); } return v; };
const WAVE = { left: u => u, right: u => 1 - u, middle: u => abs(2 * u - 1), ends: u => 1 - abs(2 * u - 1), all: () => 0 };
/** The wire on its way from A to B, p from 0 to 1. What is the same at both ends stays where it is; between them every bend opens or closes, and the wire keeps its length as well as a hand could.
 *  how: from where the bending runs through it ('left', 'right', 'middle', 'ends', 'all' at once). lift: how far it comes off the wall on the way. */
export function bend(A, B, p, { how = 'left', spread = 0.75, lift = 46, hold = 1 } = {}) {
  if (p <= 0) return A; if (p >= 1) return B; const close = (i, j) => abs(A.x[i] - B.x[j]) < 0.8 && abs(A.y[i] - B.y[j]) < 0.8; let a = 0, e = 0; const least = min(A.n, B.n);
  while (a < least - 2 && close(a, a)) a++; if (a >= least - 2 && A.n === B.n) return B;
  const from = (o, d) => { const f = clamp(o.n - 1 - d / o.step, 0, o.n - 1), i = min(o.n - 2, floor(f)); return [lerp(o.x[i], o.x[i + 1], f - i), lerp(o.y[i], o.y[i + 1], f - i)]; }; const room = min(A.n - a, B.n - a) * STEP - 6; while (e < room) { const [x, y] = from(A, e), [u, v] = from(B, e); if (abs(x - u) > 1 || abs(y - v) > 1) break; e += STEP; } e = max(0, e - 2 * STEP); a = max(0, a - 2);
  const a1 = A.n - 1 - e / A.step, b1 = B.n - 1 - e / B.step, N = max(24, round(max(a1 - a, b1 - a) * 1.05)), P = evenly(A, a, a1, N), Q = evenly(B, a, b1, N), al = angles(P), be = angles(Q), la = (a1 - a) * A.step / (N - 1), lb = (b1 - a) * B.step / (N - 1), o = new Line(N), w = new Float64Array(N), f = WAVE[how]; const shift = TAU * round((be[0] - al[0]) / TAU), h = how === 'all' ? 1 : spread;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), q = clamp((p * (1 + h) - f(u)) / h); w[i] = how === 'all' ? p : q * q * (3 - 2 * q); }
  o.x[0] = lerp(P.x[0], Q.x[0], w[0]); o.y[0] = lerp(P.y[0], Q.y[0], w[0]); for (let i = 1; i < N; i++) { const q = w[i - 1], th = lerp(al[i - 1], be[i - 1] - shift, q), l = lerp(la, lb, q); o.x[i] = o.x[i - 1] + cos(th) * l; o.y[i] = o.y[i - 1] + sin(th) * l; }
  const dx = new Float64Array(N), dy = new Float64Array(N); for (let i = 0; i < N; i++) { dx[i] = lerp(P.x[i], Q.x[i], w[i]) - o.x[i]; dy[i] = lerp(P.y[i], Q.y[i], w[i]) - o.y[i]; }
  const r = max(2, round(N * 0.07 / hold)), ex = blur(dx, r), ey = blur(dy, r), rx0 = dx[0] - ex[0], ry0 = dy[0] - ey[0], rx1 = dx[N - 1] - ex[N - 1], ry1 = dy[N - 1] - ey[N - 1];
  for (let i = 0; i < N; i++) { const s0 = 1 - smooth(0, 2 * r, i), s1 = 1 - smooth(0, 2 * r, N - 1 - i); o.x[i] += ex[i] + rx0 * s0 + rx1 * s1; o.y[i] += ey[i] + ry0 * s0 + ry1 * s1; o.z[i] = lerp(P.z[i], Q.z[i], w[i]) + lift * 4 * w[i] * (1 - w[i]); }
  if (P.k || Q.k) { o.k = new Float32Array(N); for (let i = 0; i < N; i++) o.k[i] = lerp(P.k?.[i] ?? 1, Q.k?.[i] ?? 1, w[i]); }
  const left = a > 1 ? piece(A, 0, (a - 1) * A.step) : null, right = e > 0 ? piece(B, B.L - e + B.step, B.L) : null; const all = weld(left, o, right); all.flow = lerp(0, A.L - B.L, p); return all;
}
/** The first `l` pixels of a wire that is being pushed on: what lies behind the end is bent already, what sticks out in front is still straight and stands off the wall. */
export function pushed(o, l, tip = 120, zone = 54) {
  if (l >= o.L && tip <= 0) return o; const st = o.step, a = clamp(floor((l - zone) / st), 1, o.n - 1), m = max(1, round((min(l, o.L) - a * st + tip) / st)), q = new Line(a + 1 + m); q.step = st; q.x.set(o.x.subarray(0, a + 1)); q.y.set(o.y.subarray(0, a + 1)); q.z.set(o.z.subarray(0, a + 1)); if (o.k) { q.k = new Float32Array(q.n).fill(o.k[a]); q.k.set(o.k.subarray(0, a + 1)); }
  let th = atan2(o.y[a] - o.y[a - 1], o.x[a] - o.x[a - 1]); for (let i = 1; i <= m; i++) { const j = min(o.n - 2, a + i - 1), t = clamp(i * st / max(1, zone)), v = atan2(o.y[j + 1] - o.y[j], o.x[j + 1] - o.x[j]), u = atan2(o.y[j] - o.y[max(0, j - 1)], o.x[j] - o.x[max(0, j - 1)]); let d = v - u; d -= TAU * round(d / TAU); th += a + i - 1 < o.n - 1 && a * st + i * st <= l ? d * (1 - t * t) : 0; const k = a + i; q.x[k] = q.x[k - 1] + cos(th) * st; q.y[k] = q.y[k - 1] + sin(th) * st; q.z[k] = o.z[min(a + i, o.n - 1)] * (1 - 0.6 * t) + 46 * smooth(0, 1, i / m) * min(1, tip / 60); }
  q.flow = o.L - l; return q;
}
/** A shape for Strand.is(): the wire is pushed on along it step by step. steps: [[seconds, [x, y]], ...], the place on it that the end has reached; each step takes dur. tip: how much still sticks out straight while it moves. */
export const pushing = (shape, steps, { dur = 0.34, tip = 70, start = 0 } = {}) => { const o = bent(shape), S = steps.map(([t, q]) => [t, typeof q === 'number' ? q * o.L : near(o, q[0], q[1])]); return t => { let l = start * o.L, go = 0; for (const [a, b] of S) { const e = clamp((t - a) / dur); if (e > 0) { l = lerp(l, b, EASE.move(e)); go = e < 1 ? sin(e * PI) : 0; } } return l < 2 ? null : l > o.L - 2 && !go ? o : pushed(o, l, 8 + tip * go); }; };
/** A wire that has been let go: it shakes and comes to rest. e: seconds since then. size: pixels. */
export function shaken(o, e, { size = 16, waves = 3, speed = 5, calm = 3.5, from = 0, to = o.L } = {}) { if (e <= 0 || size * Math.exp(-calm * e) < 0.5) return o; const q = new Line(o.n), a = size * Math.exp(-calm * e) * cos(e * speed * TAU); q.step = o.step; q.k = o.k; q.x.set(o.x); q.y.set(o.y); q.z.set(o.z); for (let i = 0; i < o.n; i++) { const u = clamp((i * o.step - from) / max(1, to - from)); if (u > 0 && u < 1) { const v = a * sin(PI * u * waves), g = max(1, i), h = min(o.n - 1, i + 1), t = atan2(o.y[h] - o.y[g - 1], o.x[h] - o.x[g - 1]); q.x[i] -= sin(t) * v; q.y[i] += cos(t) * v; } } return q; }
/** A wire wound round another one. */
export function coil(o, at, turns = 3, { w = GAUGE, gap = 1.12, z = 0 } = {}) { const n = round(turns * 22), pts = []; for (let i = 0; i <= n; i++) { const a = i / 22 * TAU, l = at + i / 22 * w * gap, s = spot(o, l), r = w * 0.92; pts.push([s.x - sin(s.a) * r * cos(a), s.y + cos(s.a) * r * cos(a), s.z + z + r * sin(a)]); } const q = new Line(pts.length); pts.forEach((p, i) => { q.x[i] = p[0]; q.y[i] = p[1]; q.z[i] = p[2]; }); q.step = 2.7; return q; }

// ------------------------------------------------------------------ the picture: wall, shadows, wire, paper
export const INK = { steel: [44, 45, 51], blue: [22, 88, 196], pale: [196, 200, 208], far: [118, 124, 140] };
export const tick = t => max(0, floor(t * FPS + 1e-3) / FPS);
/** An ease for things that a hand moves: off quickly, a little too far, back. */
export const EASE = { move: p => p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), out: p => 1 - (1 - p) ** 3, in: p => p * p * p, snap: p => { const q = p - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; }, line: p => p };
const div = (css, parent, cls = '', html = '') => { const e = document.createElement('div'); if (cls) e.className = cls; e.style.cssText = css; e.innerHTML = html; parent?.appendChild(e); return e; };
const set = (e, k, v) => { const c = e._k ??= {}; if (c[k] !== v) { c[k] = v; e.style[k] = v; } };

/** One wire with a life of its own: what shape it has, and when it bends into the next. */
class Strand {
  constructor(st, { color = 'steel', front = false, z = 0, gloss = 1, clip = null, on = null } = {}) { this.st = st; this.clip = clip; this.gate = on ?? st.gate; this.ev = []; this.col = Array.isArray(color) ? color : INK[color]; this.front = front; this.z = z; this.gloss = gloss; this.live = []; }
  add(kind, at, dur, shape, o = {}) { const t0 = max(0, this.st.s.at(at)); this.ev.push({ kind, t0, t1: t0 + dur, shape, o }); this.ev.sort((a, b) => a.t0 - b.t0); return this; }
  /** From this moment it has this shape (a hard cut). shape: a drawing, a Line, or a function of the seconds of the scene. */
  is(at, shape) { return this.add('is', at, 0, shape); }
  /** It bends into the next shape. o: bend()'s how, spread, lift; ease. */
  to(at, shape, dur = 0.7, o) { return this.add('to', at, dur, shape, o); }
  /** It is pushed into the picture, bending as it goes. */
  push(at, shape, dur = 1, o) { return this.add('push', at, dur, shape, o); }
  /** Its end runs back the way it came. o.left: this much stays. */
  pull(at, dur = 0.5, o) { return this.add('pull', at, dur, null, o); }
  /** It runs on through its own shape and out at the far end. */
  run(at, dur = 0.8, o) { return this.add('run', at, dur, null, o); }
  /** Gone (on a cut). */
  off(at) { return this.add('off', at, 0, null); }
  /** It has been hit at this moment and shakes. */
  shake(at, o = {}) { this.live.push([this.st.s.at(at), o]); return this; }
  line(sh, t) { const k = typeof sh === 'function' ? sh(t) : sh; return k ? bent(k) : null; }
  shapeAt(i, t) { for (let j = i; j >= 0; j--) { const e = this.ev[j]; if (e.kind === 'off') return null; if (e.shape) return this.line(e.shape, t); if (e.kind === 'pull') { const o = this.shapeAt(j - 1, t); return o && e.o.left ? piece(o, 0, e.o.left) : null; } if (e.kind === 'run') return null; } return null; }
  pose(t) {
    if (this.gate && !this.gate(t)) return null; let i = -1; while (i + 1 < this.ev.length && this.ev[i + 1].t0 <= t + 1e-4) i++; if (i < 0) return null; const e = this.ev[i], p = e.t1 > e.t0 ? clamp((t - e.t0) / (e.t1 - e.t0)) : 1, q = (EASE[e.o.ease] ?? e.o.ease ?? EASE.move)(p); let o;
    if (e.kind === 'to') { const b = this.line(e.shape, t); if (p >= 1) o = b; else { const a = this.shapeAt(i - 1, t); o = a ? bend(a, b, q, e.o) : b; } }
    else if (e.kind === 'push') { const b = this.line(e.shape, t); o = p >= 1 ? b : pushed(b, (e.o.from ?? 0) + (b.L - (e.o.from ?? 0)) * q, (e.o.tip ?? 130) * (1 - smooth(0.82, 1, q))); }
    else if (e.kind === 'pull') { const a = this.shapeAt(i - 1, t), l = e.o.left ?? 0; o = !a ? null : p >= 1 ? (l ? piece(a, 0, l) : null) : pushed(a, a.L + (l - a.L) * q, 90 * smooth(0, 0.15, q)); }
    else if (e.kind === 'run') { const a = this.shapeAt(i - 1, t); o = !a || p >= 1 ? null : piece(a, a.L * q, a.L); }
    else o = this.shapeAt(i, t);
    if (o) for (const [at, c] of this.live) o = shaken(o, t - at, c); return o;
  }
  sig(t) { if (this.gate && !this.gate(t)) return '-'; let i = -1; while (i + 1 < this.ev.length && this.ev[i + 1].t0 <= t + 1e-4) i++; if (i < 0) return '-'; const e = this.ev[i]; if (t < e.t1 || this.live.some(([a]) => t >= a && t < a + 2)) return i + '@' + t; let j = i; while (j > 0 && !this.ev[j].shape && this.ev[j].kind !== 'off') j--; return typeof this.ev[j].shape === 'function' ? i + '@' + t : '' + i; }
}

/** The stage of a scene. See the head of this file. */
export function stage(s, light = 'open', { at0 = {}, clean = false } = {}) {
  const W = s.W, H = s.H, B = board(W, H), F = board(W, H), fit = 'position:absolute;left:0;top:0;width:100%;height:100%'; B.style.cssText = fit; F.style.cssText = fit + ';pointer-events:none'; s.back.appendChild(B); s.hud.appendChild(F); s.root.style.background = css((typeof light === 'string' ? LIGHT[light] : light).lit);
  const st = { s, W, H, strands: [], papers: [], beads: [], glass: [], under: [], over: [], lights: [[-1, -1, typeof light === 'string' ? LIGHT[light] : light]], shades: [], last: null, F, B };
  st.wire = function (o) { const w = new Strand(this, o); st.strands.push(w); return w; };
  /** Another hour: at once, or over dur seconds. */
  st.light = (at, l, dur = 0) => { const t = at === -1 ? -1 : s.at(at); st.lights.push([t, t + dur, typeof l === 'string' ? LIGHT[l] : l]); return st; };
  st.lightAt = t => { let L = st.lights[0][2]; for (const [a, b, l] of st.lights) if (t >= a - 1e-3) L = b > a && t < b ? between(L, l, smooth(0, 1, (t - a) / (b - a))) : l; if (typeof L.lamp === 'function') L = { ...L, lamp: L.lamp(tick(t)) }; return L; };
  /** The next of the twelve pictures a second: where a cut may stand. */
  st.snap = t => ceil(s.at(t) * FPS - 1e-3) / FPS;
  /** One shot, from a to b (cues or seconds; b may be left out): a hard cut to the camera `cam`, and a stage of its own. Everything made on it (wire, bead, paper, ring, shade ...) is there only while the shot lasts. light: another hour. */
  st.shot = (a, b, { cam, light, keepCam = false } = {}) => { const A = a === 0 ? 0 : st.snap(a), E = b == null ? 1e9 : st.snap(b), o = Object.create(st); o.a = A; o.b = E; o.gate = t => t > A - 1e-3 && t < E - 1e-3; const c = { x: W / 2, y: H / 2, zoom: 1, rot: 0, ...cam }; if (!keepCam) A === 0 ? s.camSet(c) : s.camTo(c, A - 5e-4, 0); if (light) st.light(A === 0 ? -1 : A, light);
    /** A glide of the camera that never runs on into the next shot. */
    o.glide = (to, at, dur = 1, ease = 'inout') => { const t = max(A + 1e-3, s.at(at)); s.camTo(to, t, max(0.05, min(dur, E - 2e-3 - t)), ease); return o; }; return o; };
  const times = (o, a, b) => ({ a: a == null ? (o.a ? o.a : -1) : a === 0 ? -1 : s.at(a), b: b == null ? o.b ?? 1e9 : s.at(b) });
  /** Shade over the whole wall except for some patches of light: patches, or patches(t) -> [[x, y], ...][] in pixels of the wall. soft: pixels. */
  st.shade = function (patches, { from, until, soft = 5, deep = 0.9 } = {}) { st.shades.push({ ...times(this, from, until), patches, soft, deep }); return this; };
  /** The sun through a window: patches of light on the wall, the rest in a light shade. x, y: the upper left corner; its upper and lower edges run the way the shadows fall. cols, rows, bar: the panes and the wood between them. */
  st.sunlight = function ({ x = 120, y = -120, w = 1500, h = 900, cols = 2, rows = 2, bar = 26, deep = 0.52, soft = 7, from, until, slope } = {}) { const L = st.lightAt(max(0, from == null ? this.a ?? 0 : s.at(from))), k = slope ?? clamp(L.cast[1] / (Math.abs(L.cast[0]) < 0.12 ? 0.12 * Math.sign(L.cast[0] || 1) : L.cast[0]), -0.62, 0.62), P = []; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const pw = (w - bar * (cols - 1)) / cols, ph = (h - bar * (rows - 1)) / rows, a = x + i * (pw + bar), b = y + j * (ph + bar), f = X => b + (X - x) * k; P.push([[a, f(a)], [a + pw, f(a + pw)], [a + pw, f(a + pw) + ph], [a, f(a) + ph]]); } return this.shade(P, { from, until, soft, deep }); };
  /** Draw something of your own on the wall ('under', before the shadows) or over everything ('over'): fn(g, t, view, L) with the camera already in g. still: it does not move. */
  st.paint = function (where, fn, { from, until, still = false } = {}) { st[where].push({ ...times(this, from, until), fn, sig: still ? 'still' : '' }); return this; };
  st.view = () => { const c = s.cam, d = s.driftV, z = c.zoom * d.z, r = c.rot * PI / 180; return { x: c.x + d.x, y: c.y + d.y, z, c: cos(r) * z, s: sin(r) * z }; };
  const cam = (g, v) => g.setTransform(v.c, v.s, -v.s, v.c, W / 2 - v.x * v.c + v.y * v.s, H / 2 - v.x * v.s - v.y * v.c);
  const wallpaper = (g, L, v, a = 1) => { const tile = wall(L), k = v.z; g.globalAlpha = a; const pat = g.createPattern(tile, 'repeat'); g.setTransform(1, 0, 0, 1, 0, 0); pat.setTransform(new DOMMatrix([v.c, v.s, -v.s, v.c, W / 2 - v.x * v.c + v.y * v.s, H / 2 - v.x * v.s - v.y * v.c])); g.fillStyle = pat; g.fillRect(0, 0, W, H); const near = smooth(1.5, 3.2, k); if (near > 0) { const p2 = g.createPattern(tile, 'repeat'), m = 0.31; p2.setTransform(new DOMMatrix([v.c * m, v.s * m, -v.s * m, v.c * m, W / 2 - v.x * v.c + v.y * v.s, H / 2 - v.x * v.s - v.y * v.c])); g.globalAlpha = a * 0.62 * near; g.fillStyle = p2; g.fillRect(0, 0, W, H); } g.globalAlpha = 1; };
  const poly = (g, pts) => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // What stands still is kept, what moves is drawn again. Which is which depends on the moment alone, so a frame looks the same however the film got there.
  const kept = {}, keep = (n, key, fn) => { const c = kept[n] ??= { c: board(W, H), key: null }; if (c.key !== key) { c.key = key; c.c.g.setTransform(1, 0, 0, 1, 0, 0); c.c.g.globalAlpha = 1; c.c.g.clearRect(0, 0, W, H); fn(c.c.g); } return c.c; };
  st.frame = t0 => {
    const t = tick(t0), v = st.view(), on = o => t >= o.a - 1e-3 && t < o.b - 1e-3, L = st.lightAt(t), lit = st.lights.some(([a, b]) => t >= a && t < b) ? t : '', live = o => o.filter(on), sh = live(st.shades), un = live(st.under), ov = live(st.over), pp = st.papers.filter(p => p.step(t)), bs = st.beads.map(b => b.pose(t)).filter(Boolean);
    const base = [v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(5), v.s.toFixed(5), lit, st.lights.findLastIndex(l => t >= l[0] - 1e-3), L.lamp ? L.lamp.map(q => q.toFixed(1)) : ''].join(), sg = st.strands.map(w => w.sig(t)), S0 = 'w' + base + un.map(x => 'u' + x.a + (x.sig === 'still' ? '' : t)), S1 = base + sh.map(x => 's' + x.a + (typeof x.patches === 'function' ? t : '')), still = sg.map((k, i) => k.includes('@') ? '' : i + ':' + k + (typeof st.strands[i].clip === 'function' ? '@' : '')).filter(k => k && !k.endsWith('@')).join('/');
    const sig = [S0, S1, ...sg, ...ov.map(x => 'o' + x.a + (x.sig === 'still' ? '' : t)), ...pp.map(p => p.sig), ...bs.map(b => b.sig)].join('|'); if (sig === st.last) return; st.last = sig;
    const g = B.g, items = st.strands.map((w, i) => ({ o: w.pose(t), col: w.col, z: w.z, front: w.front, gloss: w.gloss, clip: typeof w.clip === 'function' ? w.clip(t) : w.clip, live: sg[i].includes('@') || typeof w.clip === 'function' })).filter(i => i.o), inner = items.filter(i => !i.clip), outer = [...new Set(items.filter(i => i.clip).map(i => i.clip))], SS = Shade.of(W, H), R = Rod.of(W, H), home = g => g.setTransform(1, 0, 0, 1, 0, 0), inside = (g, polys, fn) => { g.save(); cam(g, v); g.beginPath(); for (const q of polys) poly(g, q); g.clip(); home(g); fn(); g.restore(); };
    let clip = null; for (const x of sh) clip = typeof x.patches === 'function' ? x.patches(t) : x.patches; const shadows = (g, l) => { if (!l.length) return; const M = SS.draw(l, v, L); if (clip) { g.globalAlpha = 0.26; home(g); g.drawImage(M, 0, 0, W, H); g.globalAlpha = 1; inside(g, clip, () => g.drawImage(M, 0, 0, W, H)); } else { home(g); g.drawImage(M, 0, 0, W, H); } };
    // the wall and what is painted on it
    home(g); g.globalAlpha = 1; g.drawImage(keep('wall', S0, g => {
      if (L.from) { wallpaper(g, L.from, v); wallpaper(g, { ...L, ...st.lights.findLast(l => t >= l[0] - 1e-3)[2] }, v, L.p); } else wallpaper(g, L, v);
      if (L.lamp) { const [lx, ly] = L.lamp, X = W / 2 + (lx - v.x) * v.c, Y = H / 2 + (ly - v.y) * v.c, R = L.reach * v.z, k = L.from ? 1 - L.p : 1, gr = g.createRadialGradient(X, Y, R * 0.12, X, Y, R), [r, gg, b] = L.dim; for (let i = 0; i <= 12; i++) { const u = i / 12; gr.addColorStop(u, `rgba(${r},${gg},${b},${(k * 0.97 * (1 - 1 / (1 + (u * 2.05) ** 3.2))).toFixed(3)})`); } home(g); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      for (const p of un) { g.save(); cam(g, v); p.fn(g, t, v, L); g.restore(); } }), 0, 0);
    for (const c of outer) { const l = items.filter(i => i.clip === c); inside(g, c, () => { g.drawImage(SS.draw(l, v, L), 0, 0, W, H); g.drawImage(R.draw(l, v, L), 0, 0); }); }                                    // what goes by outside
    const rest = inner.filter(i => !i.live), moving = inner.filter(i => i.live), before = i => i.front, behind = i => !i.front;
    // the shade, and the shadows of what stands still
    home(g); g.drawImage(keep('shade', S1 + still, g => { for (const x of sh) { const pts = typeof x.patches === 'function' ? x.patches(t) : x.patches; if (!pts) continue; const k = 0.25, h = board(W * k, H * k); h.g.setTransform(v.c * k, v.s * k, -v.s * k, v.c * k, (W / 2 - v.x * v.c + v.y * v.s) * k, (H / 2 - v.x * v.s - v.y * v.c) * k); h.g.fillStyle = css(L.dim); h.g.beginPath(); h.g.rect(v.x - 4000 / v.z, v.y - 4000 / v.z, 8000 / v.z, 8000 / v.z); for (const q of pts) poly(h.g, q); h.g.filter = `blur(${max(0.4, x.soft * v.z * k)}px)`; h.g.fill('evenodd'); h.g.filter = 'none'; g.globalAlpha = x.deep; home(g); g.imageSmoothingQuality = 'medium'; g.drawImage(h, 0, 0, W, H); g.globalAlpha = 1; } shadows(g, rest); }), 0, 0);
    shadows(g, moving); for (const b of bs) b.cast(g, v, L, cam); for (const p of pp) if (p.z > 0) p.cast(g, v, L, cam);
    // the wire on the wall, then the paper, then what is in front of the paper
    home(g); const rb = rest.filter(behind), mb = moving.filter(behind); if (rb.length) g.drawImage(keep('rods', base + still, g => g.drawImage(R.draw(rb, v, L), 0, 0)), 0, 0); if (mb.length) g.drawImage(R.draw(mb, v, L), 0, 0); for (const b of bs) if (!b.front) b.draw(g, v, L, cam);
    const fr = rest.filter(before), fm = moving.filter(before); for (const p of pp) { p.draw(g, v, L, cam); if ((fr.length || fm.length) && !p.bare) { g.save(); cam(g, v); g.beginPath(); p.path(g); g.clip('evenodd'); home(g); g.globalAlpha = 0.75; g.drawImage(SS.draw([...fr, ...fm], v, L, { on: p.z, tone: p.shade(L) }), 0, 0, W, H); g.restore(); } }
    const f = F.g; home(f); f.clearRect(0, 0, W, H); if (fr.length) f.drawImage(keep('front', base + still, g => g.drawImage(R.draw(fr, v, L), 0, 0)), 0, 0); if (fm.length) f.drawImage(R.draw(fm, v, L), 0, 0); for (const b of bs) if (b.front) b.draw(f, v, L, cam); for (const p of ov) { f.save(); cam(f, v); p.fn(f, t, v, L); f.restore(); }
  };
  s.onFrame(t => st.frame(t)); return st;
}
