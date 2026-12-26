// paper.js: what the album is made of. Card, papers, the tooth that pencil catches on, shadows, the light of the window.
// Everything is worked out once from assets/card.webp and kept: it is the same in every scene, so a second mount misses nothing.
// A unit is a pixel at zoom 1, and about 1/14 of a millimetre of the real thing: a stamp is 300 units wide, a typed line 56 high.

const HERE = new URL('.', import.meta.url).href, got = new Map();
export const asset = n => { if (!got.has(n)) got.set(n, fetch(HERE + 'assets/' + n).then(async r => { if (!r.ok) throw new Error(`the album has no assets/${n}`); return n.endsWith('.json') ? r.json() : n.endsWith('.bin') ? r.arrayBuffer() : createImageBitmap(await r.blob()); })); return got.get(n); };

export const C = {                       // the few colours, and whose they are
  white: [245, 245, 240],                // white pencil: the person who keeps the album, and explains
  yellow: [246, 204, 74],                // yellow pencil: look here. Never a second voice
  ochre: [222, 160, 14],                 // the same yellow pencil, on white paper
  lead: [46, 48, 54],                    // a soft black pencil, on white paper only: it crosses out names, and it is what the archive wrote on the back of a photograph
  ink: [25, 34, 60],                     // blue-black ink: Elinore, and nobody else
  type: [28, 28, 32],                    // the ribbon of a typewriter: what the AI wrote
  carmine: [178, 38, 52],                // stamps, two cents: things that are counted
  cancel: [22, 24, 28],                  // the postmark: this one is spent
};
export const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Dice that always fall the same way: rnd(seed) gives a function, noise(seed, x) one smooth value from -1 to 1. */
export const rnd = seed => { let a = (seed * 2654435761 + 1013904223) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const at1 = (s, i) => { let h = Math.imul(i | 0, 374761393) + Math.imul(s | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 2147483648 - 1; };
export const noise = (seed, x) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return lerp(at1(seed, i), at1(seed, i + 1), k); };
export const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

export const sheetOf = (w, h) => { const c = new OffscreenCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))); c.ctx = c.getContext('2d', { willReadFrequently: true }); return c; };
const keep = new Map(); export const once = (key, fn) => { if (!keep.has(key)) keep.set(key, fn()); return keep.get(key); };

/** Take the clouds out of a tile (box blur that runs round the edges), so that nobody sees it repeat. */
const flat = (f, n, r, k) => { const m = n - 1, w = 2 * r + 1, b = new Float32Array(f.length), c = new Float32Array(f.length); let mean = 0; for (const v of f) mean += v; mean /= f.length; for (let y = 0; y < n; y++) { let s = 0; for (let x = -r; x <= r; x++) s += f[y * n + (x & m)]; for (let x = 0; x < n; x++) { b[y * n + x] = s / w; s += f[y * n + (x + r + 1 & m)] - f[y * n + (x - r & m)]; } } for (let x = 0; x < n; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[(y & m) * n + x]; for (let y = 0; y < n; y++) { c[y * n + x] = s / w; s += b[(y + r + 1 & m) * n + x] - b[(y - r & m) * n + x]; } } for (let i = 0; i < f.length; i++) f[i] -= (c[i] - mean) * k; };
export const T = { n: 0, h: null, a: null };                // the tile: height, and how light its hairs are
let READY; export const ready = () => READY ||= (async () => {
  const [im, hands, photos, voices, glass, people, tools] = await Promise.all(['card.webp', 'hands.json', 'photos.json', 'voices.json', 'glassine.webp', 'people.json', 'things.json'].map(asset)); const n = im.height, c = sheetOf(n * 2, n), h = new Float32Array(n * n), a = new Float32Array(n * n); c.ctx.drawImage(im, 0, 0); const d = c.ctx.getImageData(0, 0, n * 2, n).data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { h[y * n + x] = d[(y * n * 2 + x) * 4] / 255; a[y * n + x] = d[(y * n * 2 + x + n) * 4] / 255; } flat(h, n, 22, .85); flat(a, n, 16, .85); Object.assign(T, { n, h, a, hands, photos, voices, glass, people, tools });
  await Promise.all(['400 60px "Album Ink"', '400 60px "Album Pencil"', '400 60px "Album Type"', '400 60px "IBM Plex Sans"', '600 60px "IBM Plex Sans"', '400 60px "Schola"', '700 60px "Schola"'].map(f => document.fonts.load(f)));
})();

/** The album card as a canvas that repeats. mip: 0.5 (a whole page), 1, 2 (the camera very near). */
export const card = (mip = 1) => once('card' + mip, () => {
  const { n, h, a } = T, N = n * (mip === 2 ? 2 : 1), c = sheetOf(N, N), im = c.ctx.createImageData(N, N), d = im.data, base = [78, 87, 81], w = n - 1;
  if (mip === 0.5) { const s = sheetOf(n / 2, n / 2); s.ctx.imageSmoothingQuality = 'high'; s.ctx.drawImage(card(1), 0, 0, n / 2, n / 2); return s; }
  const H = mip === 2 ? (x, y) => { const X = x >> 1, Y = y >> 1, u = x & 1, v = y & 1, p = h[(Y & w) * n + (X & w)], q = h[(Y & w) * n + (X + u & w)], r = h[(Y + v & w) * n + (X & w)], z = h[(Y + v & w) * n + (X + u & w)]; return (p + q + r + z) / 4 + (h[(y * 3 & w) * n + (x * 3 & w)] - 0.5) * 0.10; } : (x, y) => h[(y & w) * n + (x & w)], k = mip === 2 ? 2.4 : 1.6;
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { const hh = H(x, y), s = (1 + k * ((H(x + 1, y) - H(x + N - 1, y)) * 0.8 + (H(x, y + 1) - H(x, y + N - 1)) * 0.62)) * (1 + (hh - 0.5) * 0.35), v = a[((mip === 2 ? y >> 1 : y) & w) * n + ((mip === 2 ? x >> 1 : x) & w)] - 0.42; d[i] = base[0] * s * (1 + v * 2.6); d[i + 1] = base[1] * s * (1 + v * 2.5); d[i + 2] = base[2] * s * (1 + v * 2.45); d[i + 3] = 255; }
  c.ctx.putImageData(im, 0, 0); return c;
});

/** The table under the album: three boards of old pine, scrubbed until they went grey, like the wall in the photograph. */
export const table = () => once('table', () => {
  const N = 2048, M = 1536, B = 512, { n, h } = T, m = n - 1, c = sheetOf(N, M), im = c.ctx.createImageData(N, M), d = im.data, str = (x, y) => { const i = Math.floor(x), f = x - i, r = (y & m) * n; return h[r + (i & m)] * (1 - f) + h[r + (i + 1 & m)] * f; }, r = rnd(17);
  const knots = [0, 1, 2].map(b => [...Array(b === 1 ? 2 : 1)].map((_, i) => ({ x: (.18 + .5 * i + .24 * r()) * N, y: B * (.24 + .5 * r()), a: 26 + 22 * r(), s: 90 + 60 * r() }))), wave = [0, 1, 2].map(b => Float32Array.from({ length: N * 2 + 800 }, (_, x) => noise(b * 7 + 3, x / 330) * 13 + noise(b * 7 + 5, x / 90) * 2.4)), L = new Float32Array(N);
  const at = (X, y, b, x) => { let yy = y + wave[b][X + N], dark = 0; for (const k of knots[b]) { const dx = (x - k.x) / k.s, dy = y - k.y, q = Math.exp(-dx * dx), e = Math.hypot((x - k.x) / 1.5, dy) / k.a; yy -= dy * q * .62 * Math.exp(-Math.abs(dy) / (k.a * 2.6)); if (e < 1.5) dark = Math.max(dark, e < 1 ? .34 + .12 * Math.sin(e * 15 + noise(b, e * 4) * 2) : .34 * (1.5 - e) * 2); }
    const g1 = str(X * .017, yy * 1.3 + b * 97 | 0) - .5, g2 = str(X * .006 + 40, yy * .36 + 200 + b * 57 | 0) - .5, g3 = str(X * .06, y * 2.3 + b * 31 | 0) - .5, ring = yy * .058 + 2.2 * g2 + b * .4, f = ring - Math.floor(ring), late = f > .72 ? (f - .72) / .28 : 0, crack = g1 < -.21 && g2 < .05 ? clamp((-.21 - g1) * 9) : 0; return 1 + g1 * .56 + g2 * .52 + g3 * .22 - late * late * .24 - dark - crack * .55; };
  for (let y = 0, i = 0; y < M; y++) { const b = Math.floor(y / B), v = y % B, tone = [1, .93, 1.05][b], seam = v < 5 ? .16 + .07 * v : v < 10 ? 1.10 : v > B - 7 ? .58 : 1; for (let x = 0; x < N; x++, i += 4) { const X = x + b * 377, q = step(N - 300, N, x); let l = at(X, v, b, x); if (q) l = lerp(l, at(X - N, v, b, x - N), q); const up = L[x]; L[x] = l; const e = l + (y ? clamp((up - l) * .9, -.2, .2) : 0), k = e * tone * seam; d[i] = 132 * k; d[i + 1] = 128 * k; d[i + 2] = 119 * k; d[i + 3] = 255; } }
  c.ctx.putImageData(im, 0, 0); const g = c.ctx; for (const [x, y] of [[96, 90], [104, 420], [90, 610], [98, 930], [100, 1110], [92, 1440]]) { g.fillStyle = 'rgba(20,20,20,.5)'; g.beginPath(); g.ellipse(x + 2, y + 2, 9, 8, 0, 0, 7); g.fill(); g.fillStyle = 'rgb(58,57,56)'; g.beginPath(); g.ellipse(x, y, 7, 6.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,200,196,.35)'; g.beginPath(); g.ellipse(x - 2, y - 2.4, 3, 2, 0, 0, 7); g.fill(); } return c; });

/** The clouds of the card, for the whole page: where it was handled, where it dried unevenly. */
export const clouds = () => once('clouds', () => { const w = 300, h = 170, c = sheetOf(w, h), im = c.ctx.createImageData(w, h), d = im.data, v2 = (s, x, y) => { const j = Math.floor(y), g = y - j, k = g * g * (3 - 2 * g); return lerp(noise(s + j * 131, x), noise(s + (j + 1) * 131, x), k); }; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const v = v2(3, x / 42, y / 42) * .5 + v2(9, x / 17, y / 17) * .32 + v2(27, x / 7, y / 7) * .22; d[i] = d[i + 1] = d[i + 2] = v > 0 ? 235 : 0; d[i + 1] += v > 0 ? 10 : 0; d[i + 3] = Math.min(255, Math.abs(v) * (v > 0 ? 24 : 58)); } c.ctx.putImageData(im, 0, 0); return c; });

const PAPERS = { bond: { rgb: [246, 246, 241], rel: 0.42, mot: 0.05, k: 2 }, thin: { rgb: [225, 232, 231], rel: 0.34, mot: 0.09, k: 1 }, print: { rgb: [238, 238, 234], rel: 0.10, mot: 0.03, k: 1 }, news: { rgb: [227, 224, 212], rel: 0.55, mot: 0.10, k: 1 }, black: { rgb: [34, 36, 36], rel: 0.9, mot: 0.2, k: 1 }, tag: { rgb: [205, 190, 158], rel: 0.7, mot: 0.16, k: 1 } };
/** A repeating piece of one of the papers: 'bond' (the AI's slips), 'thin' (her letter paper), 'print' (the edge of a photograph), 'news' (a cutting), 'black' (paper corners), 'tag' (luggage tag). */
export const paper = kind => once('paper' + kind, () => {
  const { n, h, a } = T, p = PAPERS[kind], c = sheetOf(n, n), im = c.ctx.createImageData(n, n), d = im.data, w = n - 1, s = p.k; const H = (x, y) => h[((y * s | 0) & w) * n + ((x * s | 0) & w)];      // finer or coarser pulp out of the same tile: the seam lies outside the pieces that we cut
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const l = 1 + p.rel * ((H(x + 1, y) - H(x, y)) * 0.8 + (H(x, y + 1) - H(x, y)) * 0.62) + (h[((y >> 2) & w) * n + ((x >> 2) & w)] - 0.5) * p.mot + (a[((y * s | 0) & w) * n + ((x * s | 0) & w)] - 0.42) * p.mot * 1.6; d[i] = p.rgb[0] * l; d[i + 1] = p.rgb[1] * l; d[i + 2] = p.rgb[2] * l; d[i + 3] = 255; }
  c.ctx.putImageData(im, 0, 0); return c;
});
/** Fill the current path of a context (in units, already scaled by res) with paper. */
export const fillPaper = (c, kind, seed = 0, k = 1) => { const p = c.createPattern(paper(kind), 'repeat'), r = rnd(seed + 11); p.setTransform(new DOMMatrix().translate(-r() * 300, -r() * 300).scale(k)); c.fillStyle = p; c.fill(); };

/** A soft copy of a silhouette. r: how soft, in units. */
const soft = (src, w, h, r, ink) => { const q = Math.max(1, Math.min(6, r / 2.2)), m = r * 2.4, c = sheetOf((w + 2 * m) / q, (h + 2 * m) / q); c.ctx.filter = `blur(${r / q}px)`; c.ctx.drawImage(src, m / q, m / q, w / q, h / q); c.ctx.filter = 'none'; c.ctx.globalCompositeOperation = 'source-in'; c.ctx.fillStyle = ink; c.ctx.fillRect(0, 0, c.width, c.height); return { c, m, q }; };
/** The three shadows of a flat thing: where it touches, just above, and far above the page. src: its picture, w x h: its size in units. lift: how far the lower right corner stands up by itself. */
export const shadowOf = (src, w, h, curl = 1) => ({ w, h, curl, a: soft(src, w, h, 2.4, '#050807'), b: soft(src, w, h, 9, '#060a08'), c: soft(src, w, h, 30, '#060a08') });
export const castShadow = (c, S, x, y, lift, k = 1) => {
  const put = (s, dx, dy, a, g = 1) => { if (a < 0.012) return; c.globalAlpha = a * k; const W = s.c.width * s.q * g, H = s.c.height * s.q * g; c.drawImage(s.c, x - s.m * g + dx, y - s.m * g + dy, W, H); }, u = S.curl, A = c.globalAlpha;
  put(S.a, 2.4 + lift * 16, 2 + lift * 13, 0.62 * (1 - clamp(lift * 5)) * A); put(S.b, 5 * u + lift * 46, 4.4 * u + lift * 38, (0.44 - 0.12 * clamp(lift * 1.5)) * (1 - clamp((lift - 0.35) * 2.2)) * A); put(S.c, 9 * u + lift * 118, 8 * u + lift * 96, (0.16 + 0.24 * clamp(lift * 2.2)) * A); c.globalAlpha = A;
};

/** The light: the sun through one window at the left, low. It lies on the page like everything else, so it moves with the page under the camera: a slanting field of six panes, their bars, soft edges that get softer the further they are from the window.
 *  Drawn in units of the page from LIGHT.x, LIGHT.y; multiplied over all things. */
export const LIGHT = { x: -5200, y: -2200, w: 10200, h: 6400, q: 12 };
export const light = () => once('light', () => {
  const { x, y, w, h, q } = LIGHT, s = sheetOf(w / q, h / q), im = s.ctx.createImageData(s.width, s.height), d = im.data, sl = 0.50, edge = (v, a, soft) => step(a - soft, a + soft, v), bar = (v, a, wd, soft) => Math.max(0, edge(v, a - wd / 2, soft) - edge(v, a + wd / 2, soft));
  for (let j = 0, i = 0; j < s.height; j++) for (let k = 0; k < s.width; k++, i += 4) {
    const X = x + k * q, Y = y + j * q, u = X - 0.10 * Y, v = Y - sl * X, far = clamp((X + 400) / 4600), soft = 34 + 190 * far, sun = edge(v, -1240, soft) * (1 - edge(v, 1500, soft * 1.1)) * (1 - edge(u, 4150, 260)) * edge(u, -3500, 60), b = Math.max(bar(v, 60, 92 + 30 * far, soft * 0.62) * (0.92 - 0.45 * far), bar(u, 1190, 84, 70) * 0.74, bar(u, 2760, 92, 124) * 0.52, bar(u, -380, 80, 44) * 0.86, bar(u, -1950, 78, 38) * 0.9);
    const l = sun * (1 - b * 0.82), fall = 1 - 0.10 * far, r = 0.655 + l * 0.345, g = 0.690 + l * 0.306, bl = 0.730 + l * 0.256; d[i] = 255 * r * fall; d[i + 1] = 255 * g * fall; d[i + 2] = 255 * bl * fall; d[i + 3] = 255; }
  s.ctx.putImageData(im, 0, 0); return s;
});
