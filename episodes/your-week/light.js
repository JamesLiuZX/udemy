// The lamp. The same light that photographed the patches (bake/loom.py), small enough to run in the browser: it stands low on the left and never moves.
// Whatever is typed, stitched or cut while a scene is being set up goes under it: a height map, its colours and the direction of its threads become one bitmap.
//
//   const p = new Plate(300, 80, { res: 2 })             300 x 80 pixels of the film, drawn at twice that size
//   const m = p.mask(c => c.fillText('Phone', 20, 60))   a shape, drawn with an ordinary 2D context: 0..1 for every pixel
//   p.felt(m, '#8d382d', { thick: 5 })                   a layer of felt cut in that shape
//   p.cord([[10, 40], [290, 44]], { r: 3, color: '#fff' }) a twisted thread that lies on it and dives into the cloth at both ends
//   const bmp = p.light({ sheen: .4 })                   the photograph, an OffscreenCanvas
//
// Everything is a pure function of its arguments and is worked out once: keep the result (see `once` below).

export const AZ = 202 * Math.PI / 180, EL = 27 * Math.PI / 180;                      // 180 is exactly left, 202 a little above left
const LX = Math.cos(AZ) * Math.cos(EL), LY = Math.sin(AZ) * Math.cos(EL), LZ = Math.sin(EL), KEY = [1.06, 1, .90], SKY = [.80, .93, 1.14];
const l1 = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
export const lin = c => { if (Array.isArray(c)) return c; const h = c.replace('#', ''); return [0, 2, 4].map(i => l1(parseInt(h.slice(i, i + 2), 16) / 255)); };
const TONE = new Uint8ClampedArray(4097); for (let i = 0; i <= 4096; i++) { let c = i / 4096 * 2.2; const s = .72, k = 1 - s; if (c > s) c = s + k * (1 - Math.exp(-(c - s) / k)); TONE[i] = Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)); }
/** The colour that a flat cloth of this colour has under the lamp: for plain canvas drawing beside photographed things. */
export const lit = (c, k = 1) => { const q = lin(c), e = KEY.map((v, i) => v * .8 + SKY[i] * .235); return `rgb(${q.map((v, i) => TONE[Math.min(4096, Math.round(v * e[i] * k / 2.2 * 4096))]).join(',')})`; };
export const h2 = (x, y, s = 1) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const vn = (x, y, s = 1) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const CACHE = new Map(); let tick = 0, news = 0;
/** How many bytes of pictures hang on something. */
const weigh = (v, seen, deep = 0) => { if (!v || typeof v !== 'object' || seen.has(v) || deep > 4) return 0; seen.add(v); if (ArrayBuffer.isView(v)) return v.byteLength; if (v instanceof OffscreenCanvas || v instanceof ImageBitmap) return v.width * v.height * 4; let n = 0; for (const q of v instanceof Map ? v.values() : Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype ? Object.values(v) : []) n += weigh(q, seen, deep + 1); return n; };
/** A film has forty scenes, and a page that keeps the cloth of all of them is killed for its size. So what was not used for longest is forgotten above KEEP.bytes, and made again if a scene asks for it: the same thing, it only takes a moment. */
export const KEEP = { bytes: 200e6, now: 0 };
const tidy = () => { const seen = new Set(), L = [...CACHE].map(([k, e]) => [k, e.t, weigh(e.v, seen)]); let sum = L.reduce((a, q) => a + q[2], 0); if (sum > KEEP.bytes) for (const [k, , n] of L.filter(q => q[2] > 2e5).sort((a, b) => a[1] - b[1])) { if (sum < KEEP.bytes * .8) break; CACHE.delete(k); sum -= n; } KEEP.now = sum; };
/** Work something out once: once('label:Phone', () => ...). The key has to name everything the result depends on, and nothing may be kept in it that a scene must not lose. */
export const once = (key, f) => { let e = CACHE.get(key); if (!e) { CACHE.set(key, e = { v: f(), t: 0 }); if (++news % 6 === 0) { e.t = ++tick; tidy(); } } e.t = ++tick; return e.v; };

export function blur(src, w, h, sig, pass = 3) {                                      // three box blurs are as good as a Gaussian
  let a = Float32Array.from(src), b = new Float32Array(src.length); const r = Math.max(1, Math.round(sig * Math.sqrt(12 / pass + 1e-9) / 2)), n = 2 * r + 1;
  for (let q = 0; q < pass; q++) {
    for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let i = -r; i <= r; i++) s += a[o + cl(i, 0, w - 1)]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += b[cl(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
  }
  return a;
}
function edt(f, w, h) {                                                                // squared distance to the nearest zero (Felzenszwalb and Huttenlocher)
  const n = Math.max(w, h), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
  const row = m => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < m; q++) { let s; do { const p = v[k]; s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; } };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) g[y] = f[y * w + x]; row(h); for (let y = 0; y < h; y++) f[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) g[x] = f[y * w + x]; row(w); for (let x = 0; x < w; x++) f[y * w + x] = d[x]; }
  return f;
}
/** Distance to the edge of a shape, positive inside, in pixels of the bitmap. */
export function dist(m, w, h) { const a = new Float64Array(m.length), b = new Float64Array(m.length); for (let i = 0; i < m.length; i++) { a[i] = m[i] > .5 ? 1e12 : 0; b[i] = m[i] > .5 ? 0 : 1e12; } edt(a, w, h); edt(b, w, h); const o = new Float32Array(m.length); for (let i = 0; i < o.length; i++) o[i] = m[i] > .5 ? Math.sqrt(a[i]) - 1 + cl(m[i]) : -Math.sqrt(b[i]) + cl(m[i]); return o; }

export class Plate {
  constructor(w, h, { res = 1, clear = false, color = '#ffffff', z = 0 } = {}) {
    this.res = res; this.w = Math.max(2, Math.ceil(w * res)); this.h = Math.max(2, Math.ceil(h * res)); const n = this.n = this.w * this.h; this.H = new Float32Array(n).fill(z); this.C = new Float32Array(n * 3); this.A = new Float32Array(n); this.G = new Float32Array(n); this.a = new Float32Array(n).fill(clear ? 0 : 1);
    const c = lin(color); for (let i = 0; i < n; i++) { this.C[3 * i] = c[0]; this.C[3 * i + 1] = c[1]; this.C[3 * i + 2] = c[2]; }
  }
  /** Draw a shape with a 2D context in pixels of the film; returns 0..1 for every pixel of the bitmap. */
  mask(draw) { const cv = new OffscreenCanvas(this.w, this.h), c = cv.getContext('2d', { willReadFrequently: true }); c.scale(this.res, this.res); c.fillStyle = c.strokeStyle = '#000'; c.lineJoin = c.lineCap = 'round'; c.textBaseline = 'alphabetic'; draw(c); const d = c.getImageData(0, 0, this.w, this.h).data, m = new Float32Array(this.n); for (let i = 0; i < this.n; i++) m[i] = d[4 * i + 3] / 255; return m; }
  each(f) { for (let y = 0, i = 0; y < this.h; y++) for (let x = 0; x < this.w; x++, i++) f(i, x, y); return this; }
  set(i, c, k = 1) { this.C[3 * i] = c[0] * k; this.C[3 * i + 1] = c[1] * k; this.C[3 * i + 2] = c[2] * k; }
  mix(i, c, q, k = 1) { const C = this.C, j = 3 * i; C[j] += (c[0] * k - C[j]) * q; C[j + 1] += (c[1] * k - C[j + 1]) * q; C[j + 2] += (c[2] * k - C[j + 2]) * q; }
  /** Woven cloth, one thread over and one under (kind 'plain'), or a twill (kind 'twill'). warp: (thread number) -> colour, or one colour. d: distances that limit it to a shape. */
  weave({ warp = '#eceff0', weft, pitch = 2.2, kind = 'plain', deep = .42, tone = .12, seed = 1, in: m = null, base = null } = {}) {
    const p = pitch * this.res, W = typeof warp === 'function' ? k => lin(warp(k)) : () => W0, W0 = typeof warp === 'function' ? null : lin(warp), F = lin(weft || (W0 ? warp : warp(0))), memo = {}, amp = deep * p;
    return this.each((i, x, y) => {
      if (m && m[i] < .5) return; const X = x + 1.6 * p * (vn(y / p / 9, 3, seed) - .5), Y = y + 1.6 * p * (vn(x / p / 9, 7, seed) - .5), cx = Math.floor(X / p), cy = Math.floor(Y / p), u = X / p - cx - .5, v = Y / p - cy - .5, over = kind === 'plain' ? (cx + cy) & 1 : ((cx + cy) % 4 + 4) % 4 < 2, a = over ? u : v, b = over ? v : u, z = Math.sqrt(Math.max(0, 1 - 3.3 * a * a)) * (1 - 1.5 * b * b), t = 1 + tone * (vn(over ? cx * 7.1 : X / p / 6, over ? Y / p / 6 : cy * 5.3, seed + 5) - .5) * 2, c = over ? (memo[cx] ||= W(cx)) : F;
      this.H[i] = (base ? base[i] : this.H[i]) + amp * z; this.set(i, c, t * (.70 + .30 * z)); this.A[i] = over ? 1.57 : 0;
    });
  }
  /** A layer of felt (or of any soft cloth: pass paint) with a cut edge. m: a mask. thick, edge: how high it lies and how quickly the edge falls. nap: its roughness. Returns the distances to its edge. */
  felt(m, color, { thick = 4, edge = 2.6, nap = .55, tone = .10, seed = 1, paint = null, gloss = 0, dir = null, lap = 1 } = {}) {
    const r = this.res, d = m.length === this.n && m.isDist ? m : dist(m, this.w, this.h), c = lin(color), base = blur(this.H, this.w, this.h, 3 * r, 2);
    this.each((i, x, y) => {
      const q = cl(d[i] + .5); if (q <= 0) { this.H[i] -= lap * r * Math.exp(d[i] / (2.2 * r)); return; }
      const f = vn(x / (1.7 * r), y / (1.7 * r), seed) - .5, g = vn(x / (.8 * r), y / (.8 * r), seed + 1) - .5, l = vn(x / (24 * r), y / (24 * r), seed + 2) - .5, z = base[i] + r * (thick * (1 - Math.exp(-d[i] / (edge * r))) + nap * (f + .6 * g)); this.H[i] += (z - this.H[i]) * q;
      const k = 1 + tone * (1.3 * f + g + 1.1 * l), pc = paint ? paint(x / r, y / r, i) : c; if (pc) this.mix(i, pc, q, k); this.G[i] = gloss * q; if (dir != null) this.A[i] = dir; this.a[i] = Math.max(this.a[i], q);
    });
    d.isDist = true; return d;
  }
  /** A twisted thread along pts. It dives into the cloth at both ends (ends: 0 lets it lie loose). lay: it follows the relief below it. */
  cord(pts, { r = 3, color = '#f3eedf', ends = 1, twist = 1, ply = 3.4, dark = .35, gloss = 0, seed = 1, lift = 0, B = null } = {}) {
    const R = r * this.res, c = lin(color), { w, h, H } = this, P = pts.map(q => [q[0] * this.res, q[1] * this.res]), n = P.length, S = [0]; for (let k = 1; k < n; k++) S.push(S[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])); const len = S[n - 1], pad = R * 2.2, sink = R * 1.5, ph0 = h2(seed, 3, 7) * 6.2832;
    const x0 = Math.max(0, Math.floor(Math.min(...P.map(q => q[0])) - pad)), x1 = Math.min(w, Math.ceil(Math.max(...P.map(q => q[0])) + pad)), y0 = Math.max(0, Math.floor(Math.min(...P.map(q => q[1])) - pad)), y1 = Math.min(h, Math.ceil(Math.max(...P.map(q => q[1])) + pad)), bw = x1 - x0; if (bw <= 0 || y1 <= y0) return this;
    const best = new Float32Array(bw * (y1 - y0)).fill(1e9), at = new Float32Array(best.length), sd = new Float32Array(best.length), an = new Float32Array(best.length);
    for (let k = 1; k < n; k++) {
      const [ax, ay] = P[k - 1], bx = P[k][0] - ax, by = P[k][1] - ay, q = bx * bx + by * by + 1e-9, L = Math.sqrt(q), th = Math.atan2(by, bx), X0 = Math.max(x0, Math.floor(Math.min(ax, ax + bx) - pad)), X1 = Math.min(x1, Math.ceil(Math.max(ax, ax + bx) + pad)), Y0 = Math.max(y0, Math.floor(Math.min(ay, ay + by) - pad)), Y1 = Math.min(y1, Math.ceil(Math.max(ay, ay + by) + pad));
      for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const t = cl(((x - ax) * bx + (y - ay) * by) / q), ex = x - ax - t * bx, ey = y - ay - t * by, d = Math.sqrt(ex * ex + ey * ey), j = (y - y0) * bw + x - x0; if (d < best[j]) { best[j] = d; at[j] = S[k - 1] + t * L; sd[j] = Math.sign(bx * ey - by * ex); an[j] = th; } }
    }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const j = (y - y0) * bw + x - x0, d = best[j]; if (d > R * 1.9) continue; const i = y * w + x, s = at[j]; let f = ends ? Math.min(1, Math.min(s, len - s) / sink) : 1; f = f * (2 - f); const rr = R * (.72 + .28 * f), base = B ? B[i] : H[i];
      if (d < rr) {
        const a = d * sd[j] / rr; let z = Math.sqrt(1 - a * a), top = -9, g = 0; if (R > 1.1) { for (const q of [0, 3.1416]) { const ph = 6.2832 * s / (R * ply) + q + ph0, e = (a - .46 * Math.sin(ph)) / .6, hh = .42 * Math.cos(ph) + (e > -1 && e < 1 ? Math.sqrt(1 - e * e) * .62 : -9); if (hh > top) { top = hh; g = e; } } z = z * (1 - .62 * twist) + Math.max(top, 0) * .62 * twist; }
        const fb = vn(s / (R * .8) + g * 1.5, g * 5.2 + seed, 31) - .5, q = cl((rr - d) + .5), Z = (B ? B[i] : base * .0 + this.base(i, R)) - R * .9 * (1 - f) + R * 1.35 * z * (.45 + .55 * f) + fb * .16 * R + lift * this.res, k = (1 + .40 * fb) * (.72 + .28 * f) * (.74 + .26 * z);
        if (Z > H[i] - R * .4) { H[i] = Math.max(Z, H[i] - R * .4) * q + H[i] * (1 - q); this.mix(i, c, q, k); this.A[i] = an[j] + .6 * twist; this.G[i] = gloss; this.a[i] = Math.max(this.a[i], q); }
      } else { const q = 1 - (d - rr) / (R * 1.9 - rr); H[i] -= R * dark * q * q; }
    }
    return this;
  }
  base(i, R) { if (!this._b || this._bn > 60) { this._b = blur(this.H, this.w, this.h, Math.max(2, this.res * 3), 2); this._bn = 0; } return this._b[i]; }
  rebase() { this._b = null; return this; }
  /** The photograph. sheen: the pale rim of wool. gloss: see G. fine: nearer to 1 gives a smoother shadow on large, polished things (and takes longer). */
  light({ sheen = 0, p = 22, key = 1, ao: AO = 1, fine = 1.28 } = {}) {
    const { w, h, H, C, A, G, a, n, res } = this, cv = new OffscreenCanvas(w, h), cx = cv.getContext('2d'), im = cx.createImageData(w, h), D = im.data; let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { if (H[i] < lo) lo = H[i]; if (H[i] > hi) hi = H[i]; }
    const t0 = Math.tan(EL - .192), t1 = Math.tan(EL + .192), far = Math.min(150 * res, (hi - lo) / t0 + 2), st = []; for (let s = 1; s < far; s = Math.max(s + 1, s * fine)) st.push([Math.round(Math.cos(AZ) * s), Math.round(Math.sin(AZ) * s), 1 / s]);
    const b1 = blur(H, w, h, 2.6 * res, 2), b2 = blur(H, w, h, 9 * res, 2), flat = (LZ + .16) / 1.16, hx = LX, hy = LY, hz = LZ + 1, hl = Math.hypot(hx, hy, hz);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      if (a[i] <= 0) continue; const xl = x ? i - 1 : i, xr = x < w - 1 ? i + 1 : i, yu = y ? i - w : i, yd = y < h - 1 ? i + w : i, gx = (H[xr] - H[xl]) / (xr - xl || 1), gy = (H[yd] - H[yu]) / ((yd - yu) / w || 1), nz = 1 / Math.sqrt(1 + gx * gx + gy * gy), nx = -gx * nz, ny = -gy * nz, z = H[i]; let m = 0;
      for (const [ox, oy, k] of st) { const X = x + ox, Y = y + oy; if (X < 0 || Y < 0 || X >= w || Y >= h) break; const q = (H[Y * w + X] - z) * k; if (q > m) m = q; }
      let v = cl((t1 - m) / (t1 - t0)); v = v * v * (3 - 2 * v); const occ = 1 / (1 + AO * (.42 * Math.max(0, b1[i] - z) + .16 * Math.max(0, b2[i] - z)) / res), lam = nx * LX + ny * LY + nz * LZ, dif = Math.max(0, (lam + .16) / 1.16) * v / flat * .8 * key, sky = occ * (.55 + .45 * nz) * .235; let sp = 0;
      if (G[i] > 0) { let tx = Math.cos(A[i]), ty = Math.sin(A[i]), dn = tx * nx + ty * ny, tz = -dn * nz; tx -= dn * nx; ty -= dn * ny; const L = Math.hypot(tx, ty, tz) || 1, th = (tx * hx + ty * hy + tz * hz) / hl / L; sp = Math.max(0, 1 - th * th) ** (p / 2) * v * G[i] * 1.5; }
      const j = 3 * i, mx = Math.max(C[j], C[j + 1], C[j + 2]), rim = sheen ? sheen * (1 - nz) ** 1.5 * (.35 + v) * occ : 0;
      for (let k = 0; k < 3; k++) { const c = C[j + k], e = c * (dif * KEY[k] + sky * SKY[k]) + rim * (c * .5 + .1) + sp * (c * .92 + .08 * mx) * KEY[k]; D[4 * i + k] = TONE[e >= 2.2 ? 4096 : (e / 2.2 * 4096) | 0]; }
      D[4 * i + 3] = a[i] * 255;
    }
    cx.putImageData(im, 0, 0); return cv;
  }
}
/** A light map (a white cloth photographed in black and white) becomes a cloth of any colour: warm where the lamp falls, cool in the shade. */
export function dye(bmp, color, depth = 1) {
  const cv = new OffscreenCanvas(bmp.width, bmp.height), x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0); const im = x.getImageData(0, 0, cv.width, cv.height), D = im.data, c = lin(color), T = new Uint8ClampedArray(768);
  for (let v = 0; v < 256; v++) { let e = l1(v / 255) * 1.55; e = .55 * (e / .55) ** depth; const w = cl((e - .12) / .6), q = SKY.map((s, i) => s * (1 - w) + (KEY[i] * .82 + s * .18) * w); for (let k = 0; k < 3; k++) T[3 * v + k] = TONE[Math.min(4096, (c[k] * e * q[k] * 1.42 / 2.2 * 4096) | 0)]; }
  for (let i = 0; i < D.length; i += 4) { const v = D[i] * 3; D[i] = T[v]; D[i + 1] = T[v + 1]; D[i + 2] = T[v + 2]; } x.putImageData(im, 0, 0); return cv;
}
/** Half the size, as often as needed: a small copy that doesn't flicker. */
export function mip(bmp, w) { let c = bmp; while (c.width / 2 >= w) { const o = new OffscreenCanvas(Math.max(1, c.width >> 1), Math.max(1, c.height >> 1)), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); c = o; } return c; }
