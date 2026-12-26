// The light of this film, the wall it falls on, and the rod that it runs along. Used by wire.js; explained there.
import { clamp, lerp } from 'kit';
export const FPS = 12, GAUGE = 9, PAR = 1 / 1700;                          // twelve pictures a second; how thick the wire is at zoom 1; how much nearer a wire looks for every pixel it stands off the wall
export const HERE = new URL('./assets/', import.meta.url).pathname;
const { sin, cos, hypot, PI, max, min, abs, floor, round, ceil, sqrt } = Math, TAU = 2 * PI;
export const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a)); return p * p * (3 - 2 * p); };
export const css = (c, a = 1) => a >= 1 ? `rgb(${c.map(v => round(clamp(v, 0, 255))).join(',')})` : `rgba(${c.map(v => round(clamp(v, 0, 255))).join(',')},${a})`;
export const board = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, ceil(w)); c.height = Math.max(1, ceil(h)); c.g = c.getContext('2d'); return c; };
const RND = new Float32Array(4096); { let a = 77; for (let i = 0; i < 4096; i++) { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; RND[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; } }
/** Slow noise over the plane, -1 to 1. */
export const grid = (x, y, seed = 0) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), n = (p, q) => RND[(p * 157 + q * 311 + seed * 1031) & 4095]; return lerp(lerp(n(i, j), n(i + 1, j), a), lerp(n(i, j + 1), n(i + 1, j + 1), a), b) * 2 - 1; };

// ------------------------------------------------------------------ the hours
const sun = (sx, sy, soft, lit, dim, o = {}) => { const n = hypot(sx, sy, 1); return { cast: [sx, sy], soft, lit, dim, sun: [-sx / n, -sy / n, 1 / n], deep: 0.92, relief: 1, ...o }; };
/** cast: how far a shadow moves for every pixel that the wire stands off the wall. soft: how fast it blurs. lit, dim: the wall in the light and in the shade. lamp: a lamp instead of the sun, at x, y of the wall and z in front of it; reach: how far its light goes. */
export const LIGHT = {
  open:   sun(2.35, 0.62, 0.13, [250, 248, 243], [158, 171, 197]),
  check:  sun(1.25, 0.86, 0.12, [250, 250, 247], [166, 177, 198]),
  write:  sun(0.68, 1.12, 0.11, [251, 251, 249], [171, 180, 198]),
  learn:  sun(0.05, 1.22, 0.10, [253, 253, 251], [173, 181, 196]),
  marked: sun(-1.05, 1.02, 0.12, [252, 248, 240], [172, 176, 194]),
  tell:   sun(-2.45, 0.74, 0.14, [255, 224, 203], [158, 140, 176]),
  keys:   { cast: [0, 0], soft: 0.10, lit: [255, 214, 158], dim: [46, 52, 84], sun: [-0.6, 0.1, 0.8], deep: 0.94, relief: 0.9, lamp: [420, 640, 190], reach: 980 },
  dusk:   sun(-3.1, 0.35, 0.2, [226, 170, 158], [92, 92, 138]),
  blue:   sun(1.4, 0.3, 0.9, [128, 152, 200], [92, 114, 166], { deep: 0.55 }),
  dawn:   sun(2.6, 0.30, 0.16, [255, 243, 226], [150, 166, 205]),
  inside: sun(1.25, 0.86, 0.12, [250, 250, 247], [150, 162, 188]),
};
/** The night, with its one lamp somewhere else: [x, y of the wall, how far in front of it], or a function of the seconds, for a lamp that swings. The nearer it hangs to the wall, the larger the shadows. */
export const lampAt = (lamp, reach = 1100, o = {}) => ({ ...LIGHT.keys, lamp, reach, ...o });
/** Between two hours. */
export const between = (A, B, p) => { if (p <= 0) return A; if (p >= 1) return B; const m = (a, b) => a.map((v, i) => lerp(v, b[i], p)), o = { ...B }; for (const k of ['cast', 'lit', 'dim', 'sun']) o[k] = m(A[k], B[k]); for (const k of ['soft', 'deep']) o[k] = lerp(A[k], B[k], p); if (A.lamp && !B.lamp) { o.lamp = A.lamp; o.reach = A.reach; } o.from = A; o.p = p; return o; };
/** Where the shadow of x, y, z falls on something that stands `on` pixels in front of the wall. Third value: how much larger it is. */
export function fall(L, x, y, z, on = 0) { const h = max(0, z - on); if (L.lamp) { const [lx, ly, lz] = L.lamp, k = min(4, (lz - on) / max(20, lz - on - h)); return [lx + (x - lx) * k, ly + (y - ly) * k, k]; } return [x + L.cast[0] * h, y + L.cast[1] * h, 1]; }

// ------------------------------------------------------------------ the wall
const raw = await (async () => { const b = await createImageBitmap(await (await fetch(HERE + 'plaster.webp')).blob()), c = board(b.width, b.height); c.g.drawImage(b, 0, 0); return { w: b.width / 3, h: b.height, d: c.g.getImageData(0, 0, b.width, b.height).data }; })();
const walls = new Map();
/** The plaster in this light: a tile that repeats. */
export function wall(L) {
  const key = [L.lit, L.sun, L.relief, L.dim].join(); if (walls.has(key)) return walls.get(key);
  const { w, h, d } = raw, c = board(w, h), im = c.g.createImageData(w, h), o = im.data, [lx, ly, lz] = L.sun, rel = 0.085 * L.relief * (0.55 + 0.75 * lz), [r0, g0, b0] = L.lit, [r1, g1, b1] = L.dim;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w * 3 + x) * 4, gx = (d[i] - 128) / 85, gy = (d[i + w * 4] - 128) / 85, tn = (d[i + w * 8] - 128) / 26, nx = -gx * rel, ny = -gy * rel; let b = (nx * lx + ny * ly + lz) / lz / sqrt(1 + nx * nx + ny * ny); b = 1 - clamp((b - 1) * 0.9 + tn * 0.012 - 0.022, -0.5, 0.05) * -1; const k = (y * w + x) * 4, s = clamp((1 - b) * 1.6, 0, 1); o[k] = r0 + (r1 - r0) * s; o[k + 1] = g0 + (g1 - g0) * s; o[k + 2] = b0 + (b1 - b0) * s; o[k + 3] = 255; }
  c.g.putImageData(im, 0, 0); if (walls.size > 9) walls.delete(walls.keys().next().value); walls.set(key, c); return c;
}

// ------------------------------------------------------------------ the rod: every pixel of the wire has its own light
const CAP = 90000, GX = new Float32Array(CAP), GY = new Float32Array(CAP), GR = new Float32Array(CAP), GZ = new Float32Array(CAP), GM = new Float32Array(CAP), TX = new Float32Array(CAP), TY = new Float32Array(CAP), MK = new Uint8Array(CAP), MW = new Uint8Array(CAP);
const along = (l, k) => { const i = floor(l), f = l - i, u = f * f * (3 - 2 * f), a = RND[(i + k) & 4095]; return a + (RND[(i + k + 1) & 4095] - a) * u; };
const pictures = new Map();
const amb = (L, v, dx, dy) => { if (!L.lamp) return 1; const X = v.x + (dx * v.c + dy * v.s) / (v.z * v.z), Y = v.y + (dy * v.c - dx * v.s) / (v.z * v.z), u = hypot(X - L.lamp[0], Y - L.lamp[1]) / L.reach, f = 0.5 + 0.55 / (1 + (u * 2.05) ** 3.2); return L.from ? lerp(f, 1, L.p) : f; };
/** A picture made of wire, W x H. draw(items, view, L) -> a canvas. items: { o: Line, col, z }. */
export class Rod {
  static of(W, H, n = 0) { const k = W + 'x' + H + '.' + n; if (!pictures.has(k)) pictures.set(k, new Rod(W, H)); return pictures.get(k); }
  constructor(W, H) { this.W = W; this.H = H; this.c = board(W, H); this.im = new ImageData(W, H); this.zb = new Float32Array(W * H); this.id = new Int32Array(W * H); this.box = null; }
  draw(items, view, L) {
    const { W, H, im, zb, id } = this, px = im.data; if (this.box) { const [a, b, c, d] = this.box; for (let y = b; y < d; y++) { px.fill(0, (y * W + a) * 4, (y * W + c) * 4); id.fill(0, y * W + a, y * W + c); } this.c.g.clearRect(a, b, c - a, d - b); }
    let n = 1, X0 = W, Y0 = H, X1 = 0, Y1 = 0; const runs = [], S = view.z;
    for (const it of items) {
      const o = it.o; if (!o || o.n < 2) continue; const stride = max(1, floor(1.7 / (o.step * S))), a = n, zz = it.z ?? 0;
      for (let i = 0; ; i += stride) { if (i > o.n - 1) { if (i - stride >= o.n - 1) break; i = o.n - 1; } if (n >= CAP - 2) break; const p = 1 + o.z[i] * PAR, x = o.x[i] - view.x, y = o.y[i] - view.y; GX[n] = W / 2 + (x * view.c - y * view.s) * p; GY[n] = H / 2 + (x * view.s + y * view.c) * p; GR[n] = GAUGE / 2 * S * p * (o.k ? o.k[i] : 1); GZ[n] = o.z[i] + zz + n * 0.004; GM[n] = o.flow + i * o.step; n++; }
      if (n - a < 2) { n = a; continue; } runs.push([a, n, it]); n += 40;
    }
    for (const [a, b] of runs) for (let i = a; i < b; i++) { const p = max(a, i - 1), q = min(b - 1, i + 1), dx = GX[q] - GX[p], dy = GY[q] - GY[p], l = hypot(dx, dy) || 1; TX[i] = dx / l; TY[i] = dy / l; }
    // where the light comes from, as the rod sees it: the sun, and a little of the sky from above
    let [lx, ly, lz] = L.sun; { const f = max(lz, 0.42), g = sqrt(max(0, 1 - f * f)) / (hypot(lx, ly) || 1); lx *= g; ly *= g; lz = f; } let hx = lx, hy = ly, hz = lz + 1; { const l = hypot(hx, hy, hz); hx /= l; hy /= l; hz /= l; } const kx = -0.10, ky = -0.52, kz = 0.848; let any = 0; MK.fill(0, 0, n + 1);
    for (const [a, b, it] of runs) {
      const [cr, cg, cb] = it.col, G = it.gloss ?? 1, sr = 214 * G, sg = 219 * G, sb = 228 * G;
      for (let i = a; i < b - 1; i++) {
        const x0 = GX[i], y0 = GY[i], x1 = GX[i + 1], y1 = GY[i + 1], r = (GR[i] + GR[i + 1]) / 2, R = r + 0.5; let ax = floor((x0 < x1 ? x0 : x1) - R - 0.5), ay = floor((y0 < y1 ? y0 : y1) - R - 0.5), bx = ceil((x0 > x1 ? x0 : x1) + R), by = ceil((y0 > y1 ? y0 : y1) + R); if (bx < 0 || by < 0 || ax >= W || ay >= H) continue; if (ax < 0) ax = 0; if (ay < 0) ay = 0; if (bx > W) bx = W; if (by > H) by = H;
        const dx = x1 - x0, dy = y1 - y0, len = hypot(dx, dy) || 1e-6, ux = dx / len, uy = dy / len, tx0 = TX[i], ty0 = TY[i], tx1 = TX[i + 1], ty1 = TY[i + 1], z = GZ[i], far0 = L.lamp ? amb(L, view, (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2) : 1;
        const ca = ux * ly - uy * lx, ha = ux * hy - uy * hx, ka = ux * ky - uy * kx, m = along(GM[i] * 0.16, 0), m2 = along(GM[i] * 0.021, 901), sh = 0.42 + 0.5 * m2 + 0.3 * m, tn = 0.92 + 0.16 * m2; if (ax < X0) X0 = ax; if (ay < Y0) Y0 = ay; if (bx > X1) X1 = bx; if (by > Y1) Y1 = by; let hit = 0;
        for (let y = ay; y < by; y++) {
          const qy = y + 0.5 - y0, wy = y + 0.5 - y1; let lo = ax + 0.5, hi = bx - 0.5, q;                                   // the part of this row that belongs to this piece: four straight borders
          if (tx0 > 1e-4) { q = x0 - qy * ty0 / tx0; if (q > lo) lo = q; } else if (tx0 < -1e-4) { q = x0 - qy * ty0 / tx0; if (q < hi) hi = q; } else if (qy * ty0 < 0) continue;
          if (tx1 > 1e-4) { q = x1 - wy * ty1 / tx1; if (q < hi) hi = q; } else if (tx1 < -1e-4) { q = x1 - wy * ty1 / tx1; if (q > lo) lo = q; } else if (wy * ty1 >= 0) continue;
          if (uy > 1e-4) { q = x0 + (qy * ux - R) / uy; if (q > lo) lo = q; q = x0 + (qy * ux + R) / uy; if (q < hi) hi = q; } else if (uy < -1e-4) { q = x0 + (qy * ux + R) / uy; if (q > lo) lo = q; q = x0 + (qy * ux - R) / uy; if (q < hi) hi = q; }
          const xe = ceil(hi - 0.5); for (let x = ceil(lo - 0.5), k = y * W + x; x < xe; x++, k++) { const qx = x + 0.5 - x0;
          const d = qy * ux - qx * uy, ad = d < 0 ? -d : d; let c = R - ad; if (c <= 0) continue; if (c > 1) c = 1; let u = d / r; if (u > 1) u = 1; else if (u < -1) u = -1; const nz = sqrt(1 - u * u); let df = ca * u + lz * nz; if (df < 0) df = 0; let sp = ha * u + hz * nz; sp *= sp; sp *= sp; sp *= sp; sp *= sp; const s2 = sp * sp; sp = 0.35 * sp + 0.85 * s2; let sk = ka * u + kz * nz; if (sk < 0) sk = 0; sk *= sk; sk *= sk; sk *= sk; const e = 1 - nz, v = (0.44 + 0.8 * df + 0.5 * e * e) * tn * far0, w = (sp * sh + sk * 0.1) * far0; let R0 = cr * v + sr * w, G0 = cg * v + sg * w, B0 = cb * v + sb * w; if (R0 > 255) R0 = 255; if (G0 > 255) G0 = 255; if (B0 > 255) B0 = 255;
          const j = k * 4, old = px[j + 3]; if (!old) { px[j] = R0; px[j + 1] = G0; px[j + 2] = B0; px[j + 3] = c * 255; zb[k] = z; id[k] = i; continue; }
          const A = old / 255; let far = id[k] - i; if (far < 0) far = -far; if (far > 9) { hit = 1; MK[id[k]] = 1; }
          if (z >= zb[k]) { const o = A * (1 - c), t = c + o; px[j] = (R0 * c + px[j] * o) / t; px[j + 1] = (G0 * c + px[j + 1] * o) / t; px[j + 2] = (B0 * c + px[j + 2] * o) / t; px[j + 3] = t * 255; if (c > 0.5) { zb[k] = z; id[k] = i; } } else { const o = c * (1 - A), t = A + o; if (t > 0) { px[j] = (px[j] * A + R0 * o) / t; px[j + 1] = (px[j + 1] * A + G0 * o) / t; px[j + 2] = (px[j + 2] * A + B0 * o) / t; px[j + 3] = t * 255; } }
        } }
        if (hit) { MK[i] = 1; any = 1; }
      }
    }
    // where one piece passes over another it throws a small shadow on it
    if (any) { const ox = clamp(L.cast[0], -1.4, 1.4), oy = clamp(L.cast[1], -1.4, 1.4); MW.fill(0, 0, n + 1); for (let c = 1; c < n; c++) if (MK[c]) { const w = 2 + ceil(3 * GR[c] / max(0.5, hypot(GX[c + 1] - GX[c], GY[c + 1] - GY[c]))), e = min(n - 1, c + w); for (let j = max(1, c - w); j <= e; j++) MW[j] = 1; }
      for (let i = 1; i < n; i++) { if (!MW[i] || !GR[i] || !GR[i + 1]) continue; const x0 = GX[i], y0 = GY[i], x1 = GX[i + 1], y1 = GY[i + 1], r = GR[i], len = hypot(x1 - x0, y1 - y0); if (len > 60 || len < 1e-4) continue; const E = r * 2.3, ux = (x1 - x0) / len, uy = (y1 - y0) / len, sx = ox * r * 0.8, sy = oy * r * 0.8, ax = max(0, floor(min(x0, x1) - E - abs(sx))), ay = max(0, floor(min(y0, y1) - E - abs(sy))), bx = min(W, ceil(max(x0, x1) + E + abs(sx))), by = min(H, ceil(max(y0, y1) + E + abs(sy))), z = GZ[i];
        for (let y = ay; y < by; y++) for (let x = ax, k = y * W + ax; x < bx; x++, k++) { const o = id[k]; if (!o || zb[k] >= z || abs(o - i) < 10) continue; const qx = x + 0.5 - x0 - sx, qy = y + 0.5 - y0 - sy; if (qx * TX[i] + qy * TY[i] < 0 || (x + 0.5 - x1 - sx) * TX[i + 1] + (y + 0.5 - y1 - sy) * TY[i + 1] >= 0) continue; const d = abs(qy * ux - qx * uy); if (d >= E) continue; const f = 1 - 0.8 * smooth(E, r * 0.7, d), j = k * 4; px[j] *= f; px[j + 1] *= f; px[j + 2] *= f; } }
    }
    this.box = X1 > X0 ? [max(0, X0), max(0, Y0), min(W, X1), min(H, Y1)] : null; if (this.box) { const [a, b, c, d] = this.box; this.c.g.putImageData(im, 0, 0, a, b, c - a, d - b); } return this.c;
  }
}

/** The shadows of the wire, half as fine as the picture. draw(items, view, L, { on, touch }) -> a canvas in the colour of the shade. */
export class Shade {
  static of(W, H, n = 0) { const k = 's' + W + 'x' + H + '.' + n; if (!pictures.has(k)) pictures.set(k, new Shade(W, H)); return pictures.get(k); }
  constructor(W, H) { this.W = W; this.H = H; const w = this.w = W >> 1, h = this.h = H >> 1; this.c = board(w, h); this.im = new ImageData(w, h); this.a = new Float32Array(w * h); this.b = new Float32Array(w * h); this.box = null; }
  draw(items, view, L, { on = 0, touch = true, tone = L.dim, deep = L.deep, only } = {}) {
    const { w, h, a: A, b: B, im } = this, S = view.z / 2; if (this.box) { const [a, b, c, d] = this.box; for (let y = b; y < d; y++) { A.fill(0, y * w + a, y * w + c); B.fill(0, y * w + a, y * w + c); im.data.fill(0, (y * w + a) * 4, (y * w + c) * 4); } this.c.g.clearRect(a, b, c - a, d - b); }
    let X0 = w, Y0 = h, X1 = 0, Y1 = 0; 
    const stroke = (M, x0, y0, x1, y1, R, b, k) => { const E = R + b; let ax = floor(min(x0, x1) - E), ay = floor(min(y0, y1) - E), bx = ceil(max(x0, x1) + E) + 1, by = ceil(max(y0, y1) + E) + 1; if (bx < 0 || by < 0 || ax >= w || ay >= h) return; ax = max(0, ax); ay = max(0, ay); bx = min(w, bx); by = min(h, by); X0 = min(X0, ax); Y0 = min(Y0, ay); X1 = max(X1, bx); Y1 = max(Y1, by); const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-9, E2 = E * E, ib = 0.5 / b;
      const ln = sqrt(l2), vx = dx / ln, vy = dy / ln;
      for (let y = ay; y < by; y++) { const py = y + 0.5 - y0; let xa = ax, xb = bx; if (abs(vy) > 0.05) { const m = x0 + py * vx / vy, h = E / abs(vy) + 1; if (m - h > xa) xa = floor(m - h); if (m + h < xb) xb = ceil(m + h); } for (let x = xa, i = y * w + xa; x < xb; x++, i++) { const px = x + 0.5 - x0; let t = (px * dx + py * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = px - dx * t, qy = py - dy * t, d2 = qx * qx + qy * qy; if (d2 >= E2) continue; let v = (E - sqrt(d2)) * ib; if (v > 1) v = 1; v = v * v * (3 - 2 * v) * k; if (v > M[i]) M[i] = v; } } };
    for (const it of items) { const o = it.o; if (!o || o.n < 2 || it.ghost) continue; const st = max(1, floor(2.2 / (o.step * S))); let lx, ly, mx, my, had = 0; const K = o.k;
      for (let i = 0; ; i += st) { if (i > o.n - 1) { if (i - st >= o.n - 1) break; i = o.n - 1; } const z = o.z[i] + (it.z ?? 0), hh = max(0, z - on), [fx, fy, mg] = fall(L, o.x[i], o.y[i], z, on), g = K ? K[i] : 1, X = w / 2 + ((fx - view.x) * view.c - (fy - view.y) * view.s) / 2, Y = h / 2 + ((fx - view.x) * view.s + (fy - view.y) * view.c) / 2, R = GAUGE / 2 * S * g * mg, b = max(0.7, L.soft * hh * S * mg * 1.2 + 0.35); if (had) stroke(A, lx, ly, X, Y, R, b, R / (R + 0.22 * b)); lx = X; ly = Y;
        if (touch && hh < 16) { const U = w / 2 + ((o.x[i] - view.x) * view.c - (o.y[i] - view.y) * view.s) / 2 + 0.6 * S * 3, V = h / 2 + ((o.x[i] - view.x) * view.s + (o.y[i] - view.y) * view.c) / 2 + 0.9 * S * 3; if (had === 2) stroke(B, mx, my, U, V, R * 1.05, 5 * S + 1, 0.5 * (1 - hh / 16)); mx = U; my = V; had = 2; } else had = 1; } }
    this.box = X1 > X0 ? [X0, Y0, X1, Y1] : null; if (this.box) { const d = im.data, [r, g, b] = tone; for (let y = Y0; y < Y1; y++) for (let x = X0, i = y * w + X0; x < X1; x++, i++) { const v = A[i], c = B[i]; if (!v && !c) continue; const j = i * 4; d[j] = r * (1 - 0.35 * c); d[j + 1] = g * (1 - 0.35 * c); d[j + 2] = b * (1 - 0.32 * c); d[j + 3] = 255 * (1 - (1 - v * deep) * (1 - c)); } this.c.g.putImageData(im, 0, 0, X0, Y0, X1 - X0, Y1 - Y0); } return this.c;
  }
}
