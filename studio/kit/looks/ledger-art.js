// What lies on the desk of the "ledger" look: papers, print, pictures, certificates, register pages, stamps, tags.
// Every function returns a baked picture { c, w, h, k } for desk().add(). It is made once per page and kept, so it may be rich.
// All of it is our own drawing or an archive picture (assets/archive, public domain or CC0): see index.json there.
import { contours } from 'd3';
import { clamp, lerp } from '../core.js';
import { HUE, art, dice, picture, groundTile, sheetOf, free, pen, twine, curve } from './ledger.js';

const hx = c => { const m = /^#(..)(..)(..)/.exec(HUE[c] || c); return m ? [1, 2, 3].map(i => parseInt(m[i], 16)) : [23, 25, 27]; };
const hue = c => HUE[c] || c;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const n1 = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), q = j => { const v = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }; return (q(i) * (1 - u) + q(i + 1) * u) * 2 - 1; };
const poly = (g, p) => { p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
const say = (...a) => a.map(v => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join('|');

// ------------------------------------------------------------------ ink and paper
/** Three seamless tiles of paper tooth, each spread evenly over 0..1. */
let TOOTH; const TN = 512;
function tooth() {
  if (TOOTH) return TOOTH; const N = TN * TN, r = dice(4711);
  const blur = (a, R) => { for (let pass = 0; pass < 2; pass++) for (const [st, ln] of [[1, TN], [TN, 1]]) { const o = new Float32Array(N); for (let q = 0; q < TN; q++) { let sum = 0; const at = i => a[q * ln + ((i + TN) % TN) * st]; for (let i = -R; i <= R; i++) sum += at(i); for (let i = 0; i < TN; i++) { o[q * ln + i * st] = sum; sum += at(i + R + 1) - at(i - R); } } a = o; } return a; };
  const flat = a => { let m = 0, v = 0; for (const x of a) m += x; m /= N; for (const x of a) v += (x - m) ** 2; const sd = Math.sqrt(v / N); return a.map(x => 1 / (1 + Math.exp(-1.7 * (x - m) / sd))); }, noise = () => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = r(); return a; };
  return (TOOTH = { fine: flat(blur(noise(), 1)), mid: flat(blur(noise(), 4)), big: flat(blur(noise(), 34)) });
}
/** Turns a clean black drawing into printed ink. edge: how much the outline swells and starves, wear: share of spots where the ink
 *  did not take, mottle: uneven density, rim: darker outline (rubber stamps), weave: the cloth of a typewriter ribbon, in px. */
export function ink(c, { color = 'ink', edge = 0.5, wear = 0.05, mottle = 0.35, soft = 1, rim = 0, weave = 0, seed = 1 } = {}) {
  const w = c.width, h = c.height, g = pen(c), B = sheetOf(w, h), b = pen(B); b.filter = `blur(${soft}px)`; b.drawImage(c, 0, 0); const S = b.getImageData(0, 0, w, h), d = S.data, T = tooth(), [R, G, L] = hx(color), ox = (seed * 97) & 511, oy = (seed * 61) & 511;
  let deep = null; if (rim) { b.filter = `blur(${soft * 4 + 3}px)`; b.clearRect(0, 0, w, h); b.drawImage(c, 0, 0); deep = b.getImageData(0, 0, w, h).data; }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const a = d[i + 3] / 255; if (a < 0.02) { d[i + 3] = 0; continue; } const j = (((y + oy) & 511) << 9) + ((x + ox) & 511), f = T.fine[j], m = T.mid[j], q = T.big[j];
    let v = clamp((a - 0.5 + (f - 0.5) * edge * 0.4 + (m - 0.5) * edge * 0.3) * 4 + 0.5); if (wear) v *= 1 - 0.94 * clamp(((f * 0.45 + m * 0.55) - (1 - wear * (0.5 + q))) * 12); v *= 1 - mottle * (0.12 + 0.34 * q * f + 0.1 * m);
    if (rim) v *= 1 - rim * 0.42 * smooth(0.72, 1, deep[i + 3] / 255); if (weave) v *= 0.89 + 0.11 * ((Math.floor(x / weave) + Math.floor(y / weave)) & 1);
    d[i] = R; d[i + 1] = G; d[i + 2] = L; d[i + 3] = v * 255;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.putImageData(S, 0, 0); g.restore(); free(B); return c;
}
/** Draw something on a scratch sheet, print it as ink, lay it on g. box: {x, y, w, h} in the units of g, k its pixel density. */
export function printed(g, { x = 0, y = 0, w, h }, k, opt, draw) { const c = sheetOf(w * k, h * k), q = pen(c); q.scale(k, k); q.translate(-x, -y); q.fillStyle = q.strokeStyle = '#000'; draw(q); ink(c, opt); g.drawImage(c, x, y, w, h); free(c); }

const rip = (x, s) => n1(x / 170, s) * 0.5 + n1(x / 58, s + 1) * 0.26 + n1(x / 19, s + 2) * 0.16 + n1(x / 6.5, s + 3) * 0.08;
/** The outline of a sheet. torn: { t, r, b, l } = depth of the tear on that side in units; a side that is left out is cut. */
export function outline(w, h, torn = {}, seed = 1, inner = 0) {
  const out = [], side = (L, A, s, at) => { if (!A) { const m = Math.max(1, Math.round(L / 420)); for (let i = 0; i < m; i++) out.push(at(L * i / m, 1.6 + n1(i, s) * 0.8)); return; } const m = Math.ceil(L / 5); for (let i = 0; i < m; i++) { const u = L * i / m, f = Math.min(1, u / 14, (L - u) / 14); out.push(at(u, 2 + A * (0.5 + 0.5 * rip(u, s)) * f + inner * (0.35 + 0.65 * Math.abs(n1(u / 13, s + 7)) + 0.4 * Math.abs(n1(u / 41, s + 5))))); } };
  side(w, torn.t, seed, (u, d) => [u, d]); side(h, torn.r, seed + 11, (u, d) => [w - d, u]); side(w, torn.b, seed + 22, (u, d) => [w - u, h - d]); side(h, torn.l, seed + 33, (u, d) => [d, h - u]); return out;
}
/** A sheet of paper with thickness, light on its edges, creases and torn sides showing the white core.
 *  stock: 'white', 'cool', 'news', 'manila', or a colour. folds: [{x: 400}, {y: 300}]. draw(g, w, h) puts the print on it. */
export function sheet(key, w, h, { stock = 'white', torn = {}, seed = 1, k = 1, folds = [], fringe = 9, curl = 1 } = {}, draw) {
  return art(key, w, h, (g, W, H, c) => {
    const any = Object.values(torn).some(Boolean), P = outline(w, h, torn, seed), Q = any ? outline(w, h, torn, seed, fringe) : P;
    if (any) { g.save(); g.beginPath(); poly(g, P); g.fillStyle = '#fcfefa'; g.fill(); g.clip(); g.globalAlpha = 0.5; g.fillStyle = pattern(g, 'news'); g.fillRect(0, 0, w, h); g.restore(); }
    g.save(); g.beginPath(); poly(g, Q); g.fillStyle = pattern(g, stock, seed); g.fill(); g.clip(); if (draw) draw(g, w, h, c);
    for (const f of folds) { const v = f.x !== undefined, a = v ? f.x : f.y, gr = v ? g.createLinearGradient(a - 60, 0, a + 60, 0) : g.createLinearGradient(0, a - 60, 0, a + 60); gr.addColorStop(0, 'rgba(30,50,42,0)'); gr.addColorStop(0.49, 'rgba(30,50,42,.09)'); gr.addColorStop(0.51, 'rgba(255,255,255,.11)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; v ? g.fillRect(a - 60, 0, 120, h) : g.fillRect(0, a - 60, w, 120); g.strokeStyle = 'rgba(30,50,42,.2)'; g.lineWidth = 1.2; g.beginPath(); v ? (g.moveTo(a, 0), g.lineTo(a + 1, h)) : (g.moveTo(0, a), g.lineTo(w, a + 1)); g.stroke(); }
    if (curl) { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(28,48,40,${0.075 * curl})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,255,255,.75)'; g.save(); g.translate(1, 1); g.beginPath(); poly(g, Q); g.stroke(); g.restore(); g.strokeStyle = 'rgba(28,48,40,.22)'; g.save(); g.translate(-0.8, -0.8); g.beginPath(); poly(g, Q); g.stroke(); g.restore(); g.restore();
  }, k);
}
function pattern(g, stock, seed = 0) { const p = g.createPattern(groundTile(stock), 'repeat'); p.setTransform(new DOMMatrix().translate(-(seed * 137) % 1900, -(seed * 91) % 1000)); return p; }

// ------------------------------------------------------------------ lettering
const RULER = pen(sheetOf(4, 4));
const setFont = (g, { size, font = 'Archivo', weight = 800, stretch = 'extra-condensed', track = 0, italic = false }) => { g.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${font}"`; g.fontStretch = font === 'Archivo' ? stretch : 'normal'; g.letterSpacing = `${track * size}px`; };
export const measure = (text, o) => { setFont(RULER, o); const m = RULER.measureText(text); return { w: m.width, asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent, l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight }; };
/** Wood type: heavy condensed letters pressed into the paper. Several lines are set solid. x of the first letter is `pad`. */
export function press(text, { size = 300, color = 'ink', wear = 0.045, edge = 0.45, mottle = 0.18, k = 1, seed = 3, lead = 0.8, pad = 10, align = 'left', ...f } = {}) {
  const lines = [].concat(text), M = lines.map(t => measure(t, { size, ...f })), asc = Math.max(...M.map(m => m.asc)), desc = Math.max(0, M.at(-1).desc), wide = Math.max(...M.map(m => m.w)), w = wide + 2 * pad, h = asc + desc + (lines.length - 1) * size * lead + 2 * pad;
  return art(say('press', lines, size, color, wear, edge, k, seed, lead, pad, align, f), w, h, (g, W, H, c) => { g.fillStyle = '#000'; setFont(g, { size, ...f }); lines.forEach((t, i) => g.fillText(t, pad + (align === 'right' ? wide - M[i].w : align === 'center' ? (wide - M[i].w) / 2 : 0), pad + asc + i * size * lead)); ink(c, { color, wear, edge, mottle, seed, soft: Math.max(0.6, size * k / 260) }); return { asc, desc, pad, adv: wide, widths: M.map(m => m.w), base: pad + asc }; }, k);
}
/** Typewriter lettering, straight onto a sheet: each letter a little off its line, some struck harder. Returns the width. */
export function typeOn(g, str, x, y, size, { color = 'ink', seed = 1, weight = 700, hard = 1, align = 'left' } = {}) {
  const r = dice(seed * 13 + str.length), adv = size * 0.6; if (align === 'right') x -= adv * str.length; if (align === 'center') x -= adv * str.length / 2; g.save(); g.font = `${weight} ${size}px "Courier Prime"`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; g.fillStyle = hue(color); const base = g.globalAlpha;
  [...str].forEach((ch, i) => { const dx = r(-0.012, 0.012) * size, dy = r(-0.02, 0.02) * size, a = r(0.88, 1) * hard, q = r(-0.014, 0.014), dbl = r() < 0.35; if (ch === ' ') return; g.save(); g.translate(x + i * adv + dx, y + dy); g.rotate(q); g.globalAlpha = base * a; g.fillText(ch, 0, 0); if (dbl) { g.globalAlpha = base * a * 0.4; g.fillText(ch, size * 0.013, size * 0.004); } g.restore(); }); g.restore(); return adv * str.length;
}
/** One typed letter, good enough for a close-up: cloth ribbon, uneven strike. Letters stand 0.6 of their size apart. */
export function letter(ch, size, { color = 'ink', k = 1, seed = 1 } = {}) {
  const pad = size * 0.08; return art(say('letter', ch, size, color, k, seed), size * 0.6 + 2 * pad, size + 2 * pad, (g, w, h, c) => { const r = dice(seed * 31 + ch.charCodeAt(0)); g.font = `700 ${size}px "Courier Prime"`; g.fillStyle = '#000'; g.translate(w / 2, h * 0.76); g.rotate(r(-0.02, 0.02)); g.textAlign = 'center'; g.fillText(ch, r(-0.01, 0.01) * size, r(-0.02, 0.02) * size); ink(c, { color, wear: 0.02 + 0.03 * r(), edge: 0.5, mottle: 0.16, soft: Math.max(0.7, size * k / 150), weave: Math.max(1, Math.round(size * k / 110)), seed: seed + ch.charCodeAt(0) }); const s = g; s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'destination-out'; const a = r(0, 6.28), W = c.width, H = c.height, gr = s.createLinearGradient(W / 2 - Math.cos(a) * W / 2, H / 2 - Math.sin(a) * H / 2, W / 2 + Math.cos(a) * W / 2, H / 2 + Math.sin(a) * H / 2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.07)'); s.fillStyle = gr; s.fillRect(0, 0, W, H); s.restore(); return { base: h * 0.76 }; }, k);
}

// ------------------------------------------------------------------ pictures
/** A photograph as coarse halftone: black dots on nothing. crop: [x, y, w, h] in shares of the picture. cell: dot pitch in units.
 *  tone: how much grey stays between the dots, which keeps faces readable on a phone. gamma over 1 opens a dark picture,
 *  max under 1 keeps white specks even in its blacks, so that a full-frame photograph never turns the film dark.
 *  tint: (r, g, b, u, v) => colour or null, for the parts that were coloured by hand. Returns a canvas of w x h units at k. */
export function halftone(name, w, h, { crop = [0, 0, 1, 1], cell = 9, angle = 45, lo = 0.05, hi = 0.95, gamma = 1, sharp = 0.25, tone = 0.3, max = 0.94, color = 'ink', k = 1, tint, flip = false } = {}) {
  const im = typeof name === 'string' ? picture(name) : name, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, W = Math.ceil(w * k), H = Math.ceil(h * k), q0 = cell * k;
  const at = r => { const c = sheetOf(W, H), g = pen(c); g.imageSmoothingQuality = 'high'; if (r > 0.4) g.filter = `blur(${r.toFixed(2)}px)`; if (flip) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(im, crop[0] * iw, crop[1] * ih, crop[2] * iw, crop[3] * ih, 0, 0, W, H); return c; }, c = at(q0 * 0.17), g = pen(c);
  const S = g.getImageData(0, 0, W, H), d = S.data, far = at(q0 * 1.3), D = pen(far).getImageData(0, 0, W, H).data, [R, G, B] = hx(color), q = 2 * Math.PI / q0, ca = Math.cos(angle * Math.PI / 180) * q, sa = Math.sin(angle * Math.PI / 180) * q, soft = Math.min(0.3, 2.1 / q0), under = tint ? new ImageData(W, H) : null;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const a = d[i + 3] / 255; if (a < 0.02) { d[i + 3] = 0; continue; }
    if (tint) { const t = tint(d[i], d[i + 1], d[i + 2], x / W, y / H); if (t) { const [p, m, n] = hx(t); under.data[i] = p; under.data[i + 1] = m; under.data[i + 2] = n; under.data[i + 3] = 255 * a; } }
    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], l2 = D[i + 3] > 40 ? 0.299 * D[i] + 0.587 * D[i + 1] + 0.114 * D[i + 2] : l, v = (l + (l - l2) * sharp) / 255, dark = max * clamp((hi - v) / (hi - lo)) ** gamma, s = 0.5 + 0.25 * (Math.cos(x * ca + y * sa) + Math.cos(y * ca - x * sa)), m = smooth(s - soft, s + soft, dark * 1.06 - 0.02);
    d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255 * a * (m + (1 - m) * tone * dark); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.putImageData(S, 0, 0); if (tint) { const u = sheetOf(W, H); pen(u).putImageData(under, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(u, 0, 0); g.globalCompositeOperation = 'source-over'; free(u); } free(far); return c;
}
/** Ruled engraving from a grey drawing: lines swell where it is dark. warp(x, y) bends the lines round the form (units of px). */
export function engrave(gray, { pitch = 6, warp = (x, y) => y, color = 'ink', cross = null, lo = 0.04 } = {}) {
  const W = gray.width, H = gray.height, g = pen(gray), S = g.getImageData(0, 0, W, H), d = S.data, [R, G, B] = hx(color), line = (p, q) => { const f = p / pitch - Math.floor(p / pitch), t = Math.abs(f - 0.5) * 2; return clamp((q - t) * pitch / 2.2 + 0.5); };
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const a = d[i + 3] / 255; if (a < 0.02) { d[i + 3] = 0; continue; } const dark = 1 - (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255; let v = dark < lo ? 0 : line(warp(x, y), dark * 0.94); if (cross && dark > 0.55) v = Math.max(v, line(cross(x, y), (dark - 0.5) * 1.1)); d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255 * a * v; }
  g.putImageData(S, 0, 0); return gray;
}
/** The outer contour of a cut-out as straight snips of the scissors, in units of a picture w wide. */
function snips(im, w, tol = 0.8, crop = [0, 0, 1, 1]) {
  const iw = (im.naturalWidth || im.width) * crop[2], ih = (im.naturalHeight || im.height) * crop[3], gw = 240, gh = Math.max(8, Math.round(gw * ih / iw)), c = sheetOf(gw + 4, gh + 4), g = pen(c); g.imageSmoothingQuality = 'high'; g.drawImage(im, crop[0] * (im.naturalWidth || im.width), crop[1] * (im.naturalHeight || im.height), iw, ih, 2, 2, gw, gh); const d = g.getImageData(0, 0, gw + 4, gh + 4).data, v = new Float32Array((gw + 4) * (gh + 4)); for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3] / 255;
  const rings = contours().size([gw + 4, gh + 4]).thresholds([0.45])(v)[0].coordinates.map(p => p[0]), size = r => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), k = w / gw;
  const thin = (p, a, b, out) => { let far = 0, at = -1; const [x0, y0] = p[a], [x1, y1] = p[b], L = Math.hypot(x1 - x0, y1 - y0) || 1e-6; for (let i = a + 1; i < b; i++) { const e = Math.abs((x1 - x0) * (y0 - p[i][1]) - (x0 - p[i][0]) * (y1 - y0)) / L; if (e > far) { far = e; at = i; } } if (far > tol) { thin(p, a, at, out); out.push(p[at]); thin(p, at, b, out); } };
  return rings.filter(r => size(r) > 30).map(r => { const m = Math.floor(r.length / 2), out = [r[0]]; thin(r, 0, m, out); out.push(r[m]); thin(r, m, r.length - 1, out); return out.map(([x, y]) => [(x - 2) * k, (y - 2) * k]); });
}
/** A figure cut out of a print with scissors: white border, straight snips, halftone or plain grey inside.
 *  screen: false keeps the picture as it is (engravings). under(g, w, h): colour laid below the ink. */
export function cutout(name, { w = 800, border = 9, screen = true, k = 1, tol = 0.8, paper = '#fbfdf9', crop, under, key = '', grey = true, ...o } = {}) {
  const im = picture(name), C = crop || [0, 0, 1, 1], h = w * im.naturalHeight * C[3] / (im.naturalWidth * C[2]), m = border + 3;
  return art(say('cutout', name, w, border, screen, k, key, o), w + 2 * m, h + 2 * m, (g, W, H) => {
    g.translate(m, m); const R = snips(im, w, tol, C); g.fillStyle = g.strokeStyle = paper; g.lineJoin = 'bevel'; g.lineWidth = border * 2; g.beginPath(); for (const r of R) poly(g, r); g.stroke(); g.fill(); if (under) { g.save(); g.beginPath(); for (const r of R) poly(g, r); g.clip(); under(g, w, h); g.restore(); }
    if (screen) { const dots = halftone(name, w, h, { ...o, crop, k }); g.drawImage(dots, 0, 0, w, h); free(dots); } else { g.imageSmoothingQuality = 'high'; if (grey) g.filter = 'grayscale(1) contrast(1.12)'; g.drawImage(im, C[0] * im.naturalWidth, C[1] * im.naturalHeight, C[2] * im.naturalWidth, C[3] * im.naturalHeight, 0, 0, w, h); g.filter = 'none'; } return { m };
  }, k);
}
/** A torn piece of a coloured document (a map, a letter, a note), washed until its paper is as cool and white as the desk is.
 *  crop: [x, y, w, h] in shares of the picture. torn: depth of the tear per side, see outline(). */
export const scrap = (name, w, h, { crop = [0, 0, 1, 1], torn = { t: 34, r: 46, b: 40, l: 30 }, seed = 4, k = 1.2, folds = [], wash = 'brightness(1.07) saturate(.82)' } = {}) => sheet(say('scrap', name, w, h, crop, torn, seed, k), w, h, { torn, seed, k, folds, fringe: 13 }, g => { const p = picture(name); g.save(); g.globalCompositeOperation = 'multiply'; g.filter = wash; g.drawImage(p, crop[0] * p.width, crop[1] * p.height, crop[2] * p.width, crop[3] * p.height, 0, 0, w, h); g.restore(); });

/** A photographic print with a white margin, in halftone. */
export function print(name, w, h, { border = 24, k = 1, seed = 1, folds = [], paper = 'white', ...o } = {}) {
  return sheet(say('print', name, w, h, border, k, o), w, h, { stock: paper, seed, k, folds, curl: 1.4 }, g => { const a = w - 2 * border, b = h - 2 * border, im = picture(name), ar = im.naturalWidth / im.naturalHeight, cr = o.crop || (a / b > ar ? [0, (1 - ar / (a / b)) / 2, 1, ar / (a / b)] : [(1 - (a / b) / ar) / 2, 0, (a / b) / ar, 1]); g.fillStyle = '#e9ede8'; g.fillRect(border, border, a, b); const dots = halftone(name, a, b, { ...o, crop: cr, k }); g.drawImage(dots, border, border, a, b); free(dots); });
}

// ------------------------------------------------------------------ engraving: the share certificate
/** Loops of a geometric lathe between two radii. */
export function rosette(g, x, y, R, { inner = 0.55, n = 12, lines = 18, color = 'green', lw = 1, turn = 0 } = {}) { g.save(); g.translate(x, y); g.strokeStyle = hue(color); g.lineWidth = lw; const st = 6 * n; for (let i = 0; i < lines; i++) { const f = 2 * Math.PI * i / lines; g.beginPath(); for (let j = 0; j <= st * 2; j++) { const t = Math.PI * j / st + turn, r = R * (inner + (1 - inner) * (0.5 + 0.5 * Math.cos(n * t + f))); j ? g.lineTo(r * Math.cos(t), r * Math.sin(t)) : g.moveTo(r * Math.cos(t), r * Math.sin(t)); } g.stroke(); } g.restore(); }
/** A braided band of sine waves along a straight line, as on the border of a banknote. */
function braid(g, x0, y0, x1, y1, A, { wave = 74, lines = 9, color = 'green', lw = 1.2 } = {}) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / wave)), ux = (x1 - x0) / L, uy = (y1 - y0) / L; g.strokeStyle = hue(color); g.lineWidth = lw; for (const [q, amp] of [[1, 1], [2, 0.52]]) for (let i = 0; i < lines; i++) { const f = 2 * Math.PI * i / lines; g.beginPath(); for (let d = 0; d <= L; d += 4) { const s = A * amp * Math.sin(2 * Math.PI * d * n * q / L + f), X = x0 + ux * d - uy * s, Y = y0 + uy * d + ux * s; d ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } }
/** An apple, engraved. It is a fruit with a leaf, not anybody's trade mark. */
function apple(R, k, color = 'ink') {
  const S = R * 2.3, c = sheetOf(S * k, S * k), g = pen(c); g.scale(k, k); g.translate(S / 2, S / 2 + R * 0.1); g.scale(R / 100, R / 100);
  const body = new Path2D('M0,-58 C-26,-88 -98,-84 -102,-14 C-106,46 -60,102 -24,100 C-10,99 10,99 24,100 C60,102 106,46 102,-14 C98,-84 26,-88 0,-58 Z'); let gr = g.createRadialGradient(-38, -34, 6, 6, 14, 128); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.26, '#d9d9d9'); gr.addColorStop(0.62, '#787878'); gr.addColorStop(1, '#101010'); g.fillStyle = gr; g.fill(body); g.save(); g.clip(body); gr = g.createRadialGradient(0, -74, 2, 0, -62, 46); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-60, -100, 120, 90); gr = g.createRadialGradient(80, 70, 4, 70, 60, 60); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(20, 0, 100, 110); g.restore();
  const u = R / 100 * k, cx = c.width / 2; engrave(c, { pitch: Math.max(3.4, 6.2 * u), color, warp: (x, y) => { const q = (x - cx) / (100 * u); return y + q * q * 30 * u; }, cross: (x, y) => { const q = (y - cx) / (100 * u); return x + y * 0.5 + q * q * 20 * u; } });
  g.lineWidth = 3.4; g.strokeStyle = hue(color); g.stroke(body); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -54); g.quadraticCurveTo(2, -84, 16, -104); g.stroke(); const leaf = new Path2D('M10,-78 C20,-116 62,-124 88,-108 C76,-78 40,-66 10,-78 Z'); g.save(); g.fillStyle = '#fff'; g.fill(leaf); g.clip(leaf); g.lineWidth = 2; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(8 + i * 8, -70); g.quadraticCurveTo(26 + i * 8, -96, 34 + i * 8, -126); g.stroke(); } g.restore(); g.lineWidth = 3.4; g.stroke(leaf); g.beginPath(); g.moveTo(12, -79); g.quadraticCurveTo(48, -88, 84, -107); g.stroke(); return { c, S };
}
/** The round picture of the certificate, which is also the face of the token punched out of it. */
export const DISC = 124;
function medal(g, x, y, R, k) {
  g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#f8fbf6'; g.fill(); rosette(g, x, y, R * 0.985, { inner: 0.74, n: 24, lines: 16, lw: 1.1, color: 'green' }); rosette(g, x, y, R * 0.9, { inner: 0.8, n: 18, lines: 8, lw: 1, color: 'deep' }); g.strokeStyle = HUE.deep; g.lineWidth = 4; g.beginPath(); g.arc(x, y, R - 3, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, R * 0.72, 0, 7); g.fillStyle = '#fbfdf9'; g.fill(); g.lineWidth = 2.6; g.stroke();
  g.save(); g.beginPath(); g.arc(x, y, R * 0.7, 0, 7); g.clip(); g.strokeStyle = HUE.green; g.lineWidth = 0.9; g.globalAlpha = 0.6; for (let q = -R; q < R; q += 5.2) { g.beginPath(); g.moveTo(x - R, y + q); g.lineTo(x + R, y + q); g.stroke(); } g.restore(); const A = apple(R * 0.5, k); g.save(); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.ellipse(x, y + R * 0.06, R * 0.53, R * 0.52, 0, 0, 7); g.fillStyle = '#fbfdf9'; g.fill(); g.restore(); g.drawImage(A.c, x - A.S / 2, y - A.S / 2 + R * 0.02, A.S, A.S); g.restore();
}
export const CERT = { w: 1500, h: 940, no: { x: 158, y: 178, w: 456, h: 92, n: 244 }, name: { x: 270, y: 674, w: 960 }, disc: { x: 750, y: 248, r: DISC }, tie: { x: 1262, y: 806 } };
/** A share certificate for one Apple share: our own drawing, marked as a specimen. hole: the token has been punched out. */
export function certificate({ k = 1, hole = false, seed = 1 } = {}) {
  const { w, h } = CERT; return sheet(say('cert', k, hole, seed), w, h, { stock: '#fafdf8', seed, k, folds: [{ x: w * 0.335 }, { x: w * 0.668 }], curl: 1 }, g => {
    const a = 30, b = 128, m = (a + b) / 2, A = (b - a) / 2 - 7; g.fillStyle = 'rgba(47,127,85,.17)'; g.fillRect(a, a, w - 2 * a, b - a); g.fillRect(a, h - b, w - 2 * a, b - a); g.fillRect(a, b, b - a, h - 2 * b); g.fillRect(w - b, b, b - a, h - 2 * b);
    for (const q of [[b, m, w - b, m], [b, h - m, w - b, h - m], [m, b, m, h - b], [w - m, b, w - m, h - b]]) braid(g, ...q, A); g.strokeStyle = HUE.deep; for (const [q, l] of [[a, 5], [a + 9, 1.6], [b, 4], [b + 9, 1.6]]) { g.lineWidth = l; g.strokeRect(q, q, w - 2 * q, h - 2 * q); }
    for (const [x, y] of [[m, m], [w - m, m], [m, h - m], [w - m, h - m]]) { g.beginPath(); g.arc(x, y, 62, 0, 7); g.fillStyle = '#fafdf8'; g.fill(); rosette(g, x, y, 62, { inner: 0.5, n: 12, lines: 14, lw: 1.2, color: 'deep' }); g.beginPath(); g.arc(x, y, 31, 0, 7); g.fillStyle = HUE.deep; g.fill(); g.fillStyle = '#fafdf8'; setFont(g, { size: 52 }); g.textAlign = 'center'; g.fillText('1', x, y + 18); g.textAlign = 'left'; }
    // tint behind the words
    g.save(); g.globalAlpha = 0.2; rosette(g, w / 2, 600, 330, { inner: 0.35, n: 16, lines: 22, lw: 1.1 }); g.restore();
    const B = CERT.no; g.strokeStyle = HUE.ink; g.lineWidth = 2.4; g.strokeRect(B.x, B.y, B.w, B.h); g.lineWidth = 1; g.strokeRect(B.x + 6, B.y + 6, B.w - 12, B.h - 12); setFont(g, { size: 42, font: 'Schola', weight: 700, italic: true }); g.fillStyle = HUE.ink; g.fillText('No.', B.x + 17, B.y + 60); g.lineWidth = 2.4; g.strokeRect(w - B.x - 236, B.y, 236, B.h); setFont(g, { size: 60, stretch: 'condensed' }); g.textAlign = 'center'; g.fillText('1 SHARE', w - B.x - 118, B.y + 67);
    medal(g, CERT.disc.x, CERT.disc.y, DISC, k);
    // the name of the company in shaded capitals
    setFont(g, { size: 130, stretch: 'condensed', track: 0.045 }); g.fillStyle = HUE.green; for (let i = 7; i > 0; i--) g.fillText('APPLE INC.', w / 2 + i * 0.9, 484 + i); g.fillStyle = HUE.ink; g.fillText('APPLE INC.', w / 2, 484);
    setFont(g, { size: 38, font: 'Schola', weight: 400, italic: true }); g.fillText('This certifies that', w / 2, 534); const N = CERT.name; g.lineWidth = 2.4; g.strokeStyle = HUE.red; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(N.x, N.y); g.lineTo(N.x + N.w, N.y); g.stroke(); g.globalAlpha = 1;
    g.fillText('is the owner of', w / 2, 726); setFont(g, { size: 66, stretch: 'condensed', track: 0.02 }); g.fillText('ONE SHARE', w / 2, 788); g.textAlign = 'left'; setFont(g, { size: 25, font: 'IBM Plex Mono', weight: 600 }); g.fillStyle = '#fafdf8'; g.fillRect(w / 2 - 74, h - m - 19, 148, 38); g.strokeStyle = HUE.deep; g.lineWidth = 2; g.strokeRect(w / 2 - 74, h - m - 19, 148, 38); g.fillStyle = HUE.deep; g.textAlign = 'center'; g.fillText('SPECIMEN', w / 2, h - m + 9); g.textAlign = 'left';
    if (hole) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(CERT.disc.x, CERT.disc.y, DISC + 1, 0, 7); g.fill(); g.restore(); g.strokeStyle = 'rgba(28,48,40,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(CERT.disc.x, CERT.disc.y, DISC + 2, 0, 7); g.stroke(); }
  });
}
/** The token: the round picture, punched out. */
export const token = (k = 1.4) => art(say('token', k), 2 * DISC + 6, 2 * DISC + 6, (g, w, h) => { g.save(); g.beginPath(); g.arc(w / 2, h / 2, DISC, 0, 7); g.clip(); medal(g, w / 2, h / 2, DISC, k); g.restore(); }, k);

// ------------------------------------------------------------------ the register
/** A black bar over a name. The typed letters under it still show at its edges. */
export function redact(g, x, y, w, size, seed = 1) { const r = dice(seed * 17 + 3), n = Math.max(2, Math.floor(w / (size * 0.6))), abc = 'ABCDEFGHIJKLMNOPRSTUVWY'; typeOn(g, Array.from({ length: n }, () => abc[Math.floor(r() * abc.length)]).join(''), x, y, size, { seed, hard: 0.9 }); const t = y - size * 0.62, b = y + size * 0.13, p = [[x - r(6, 14), t + r(-2, 3)]]; for (let i = 1; i < 5; i++) p.push([x + w * i / 5, t + r(-3, 3)]); p.push([x + w + r(4, 14), t + r(-3, 3)], [x + w + r(2, 12), b + r(-3, 3)]); for (let i = 4; i > 0; i--) p.push([x + w * i / 5, b + r(-3, 3)]); p.push([x - r(4, 12), b + r(-2, 3)]); g.save(); g.fillStyle = '#141617'; g.globalAlpha = 0.97; g.beginPath(); poly(g, p); g.fill(); g.globalAlpha = 0.16; g.fillStyle = '#fff'; g.fillRect(x, lerp(t, b, 0.48), w * r(0.6, 1), 1.6); g.restore(); }
export const REG = { row: 118, no: 316, name: 400, right: 1330, size: 66 };
/** A page of the register. rows: [{ no: '21,456', bars: [230, 340] | name: 'CEDE & CO.' | nothing for an open line }]. top: height above the first row.
 *  head: draw the title. Row i has its line at page.line(i); its letters stand on page.base(i). */
export function registerPage(key, { w = 1640, rows = [], top = 60, bottom = 60, head = false, k = 1, seed = 1, torn = {}, folds = [], count } = {}) {
  const n = count ?? rows.length, H = top + n * REG.row + bottom, line = i => top + (i + 1) * REG.row, page = sheet(say('register', key, k), w, H, { stock: 'cool', seed, k, torn, folds, curl: 1.2 }, g => {
    g.strokeStyle = '#7fa9a3'; g.lineWidth = 2; g.beginPath(); for (let i = -1; i < n; i++) { g.moveTo(0, line(i)); g.lineTo(w, line(i)); } g.stroke(); g.strokeStyle = '#cf5b45'; g.lineWidth = 2; const y0 = head ? top - 78 : 0; for (const x of [REG.no + 34, REG.no + 42, REG.right, REG.right + 8, w - 60]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, H); g.stroke(); }
    if (head) { g.fillStyle = HUE.ink; g.fillRect(56, top - 86, w - 112, 7); g.fillRect(56, top - 74, w - 112, 2); setFont(g, { size: 40, font: 'IBM Plex Mono', weight: 600 }); g.fillText('No.', 200, top - 22); g.fillText('Name of the holder', REG.name, top - 22); g.fillText('Shares', REG.right + 40, top - 22);
      printed(g, { x: 40, y: 50, w: w - 80, h: 300 }, k, { wear: 0.04, edge: 0.45, mottle: 0.16, soft: 1.2, seed: 5 }, q => { setFont(q, { size: 392, stretch: 'extra-condensed', track: 0.012 }); const m = q.measureText('REGISTER'); q.save(); q.translate(58, 338); q.scale((w - 120) / m.width, 1); q.fillText('REGISTER', 0, 0); q.restore(); }); typeOn(g, 'APPLE INC.', 62, 424, 62, { seed: 8 }); typeOn(g, 'SHAREHOLDERS OF RECORD', w - 60, 424, 62, { seed: 9, align: 'right' }); }
    rows.forEach((q, i) => { const y = line(i) - REG.row * 0.25; if (q.no) typeOn(g, q.no, REG.no, y, REG.size, { seed: i + seed * 7, align: 'right', color: q.open ? 'red' : 'ink' }); if (q.name) typeOn(g, q.name, REG.name, y, REG.size, { seed: i + 40 }); if (q.bars) { let x = REG.name; q.bars.forEach((b, j) => { redact(g, x, y, b, REG.size, seed * 100 + i * 7 + j); x += b + 34; }); redact(g, REG.right + 44, y, q.sh ?? 120, REG.size * 0.9, seed * 200 + i); } });
  }); return Object.assign(page, { line, base: i => line(i) - REG.row * 0.25 });
}
/** Bars of a believable length for row i. */
export const bars = (i, seed = 1) => { const r = dice(i * 7 + seed * 1009); return { bars: [Math.round(r(150, 330)), Math.round(r(210, 470))], sh: Math.round(r(70, 170)) }; };

/** Cash-ruled paper: numbers set one digit to a column, so that two of them can be compared by eye.
 *  bands: [{ head: 'Apple shares', digits: '14,532,182,000', color: 'deep' }, { head: 'Names on the list' }]. A band without digits is
 *  left open for digit() cards. sheet.cell(band, i) is the middle of column i, counted from the left; sheet.comma(band, i) sits after it. */
export function cashSheet(key, { cols = 11, cell = 146, gutter = 46, rowH = 296, headH = 106, bands = [], k = 1, margin = 44, digit: dz = 346 } = {}) {
  const third = i => Math.floor((i + (3 - cols % 3) % 3) / 3), left = i => margin + i * cell + third(i) * gutter, w = left(cols - 1) + cell + margin, drop = 26, h = bands.length * (rowH + headH + drop) - drop + 50, top = i => i * (rowH + headH + drop) + headH, cx = i => left(i) + cell / 2, base = i => top(i) + rowH - 28;
  const a = sheet(say('cash', key, k, bands), w, h, { stock: 'cool', seed: 3, k, curl: 1 }, g => {
    bands.forEach((b, i) => { const y = top(i); g.fillStyle = 'rgba(255,255,255,.5)'; for (let c = 0; c < cols; c++) g.fillRect(left(c), y, cell, rowH); g.fillStyle = HUE.ink; g.fillRect(margin, y - 7, w - 2 * margin, 7); g.fillRect(margin, y + rowH, w - 2 * margin, 4); g.lineWidth = 2.4; for (let c = 0; c <= cols; c++) { const X = c < cols ? left(c) : w - margin, th = c > 0 && c < cols && third(c) !== third(c - 1); g.strokeStyle = '#7ea8a1'; g.beginPath(); g.moveTo(X, y); g.lineTo(X, y + rowH); if (th) { g.moveTo(X - gutter, y); g.lineTo(X - gutter, y + rowH); } g.stroke(); }
      setFont(g, { size: 70, stretch: 'condensed', track: 0.01 }); g.fillStyle = HUE.ink; g.fillText(b.head, margin + 2, y - 30); if (b.note) typeOn(g, b.note, w - margin, y - 32, 46, { seed: i, align: 'right', color: '#3b4542' });
      if (b.digits) printed(g, { x: 0, y, w, h: rowH + 60 }, k, { color: b.color || 'ink', wear: 0.04, edge: 0.45, mottle: 0.18, soft: 1.2, seed: 7 + i }, q => { setFont(q, { size: dz }); q.textAlign = 'center'; let c = 0; for (const ch of b.digits) if (ch === ',') q.fillText(',', left(c) - gutter / 2, base(i)); else q.fillText(ch, cx(c++), base(i)); }); });
  }); return Object.assign(a, { cell: (b, i) => [cx(i), top(b) + rowH / 2], comma: (b, i) => [left(i + 1) - gutter / 2, base(b)], top, rowH, cellW: cell, margin, base, left });
}
/** One digit on its own bit of paper. */
export const digit = (ch, { size = 346, w = 142, h = 284, color = 'ink', k = 1, seed = 1 } = {}) => sheet(say('digit', ch, size, w, h, color, k, seed), w, h, { stock: 'white', seed: seed + ch.charCodeAt(0), k, curl: 0.6 }, g => { const p = press(ch, { size, color, k, seed: seed + 3 }); g.drawImage(p.c, w / 2 - p.pad - p.adv / 2, h - 22 - p.base, p.w, p.h); });
/** Red twine round a sheet, like a parcel, with a knot at x, y (units of the sheet). For piece.after. */
export const tied = (x, y, w = 15, show = () => 1) => (g, t, a) => { const p = show(t); if (p <= 0) return; g.save(); const wob = curve([[x + 5, -6], [x - 4, a.h * 0.3], [x + 2, y], [x + 7, a.h * 0.72], [x - 1, a.h + 6]], 7), side = curve([[-6, y + 4], [a.w * 0.3, y - 4], [a.w * 0.62, y + 3], [x, y], [a.w + 6, y - 5]], 7); if (p > 0.3) twine(g, side, { w, h: 0 }); twine(g, wob, { w, h: 0 }); if (p >= 1) for (const q of [[[x, y], [x - 74, y - 66], [x - 112, y - 10], [x - 20, y + 4], [x, y]], [[x, y], [x + 60, y - 78], [x + 108, y - 34], [x + 22, y + 2], [x, y]], [[x, y], [x - 34, y + 62], [x - 22, y + 118]]]) twine(g, curve(q, 7), { w: w * 0.86, h: 2 }); g.restore(); };

// ------------------------------------------------------------------ slips, labels, tags, stamps
/** A strip torn from a page with wood type on it. */
export function strip(text, { size = 300, stock = 'white', padX = 60, padY = 34, torn = { l: 26, r: 30 }, seed = 2, k = 1, color = 'ink', w, ...o } = {}) { const m = measure(text, { size, ...o }), W = w ?? m.w + 2 * padX, H = m.asc + Math.min(m.desc, padY * 1.2) + 2 * padY, a = sheet(say('strip', text, size, stock, padX, padY, seed, k, color, w, torn, o), W, H, { stock, torn, seed, k }, g => { const p = press(text, { size, color, k, ...o }); g.drawImage(p.c, padX - p.pad, padY - p.pad, p.w, p.h); }); return Object.assign(a, { adv: m.w, x0: padX, base: padY + m.asc, asc: m.asc, size }); }
/** A small printed slip: condensed capitals on a flat colour. */
export function label(text, { bg = 'red', color = '#fbfdf9', size = 84, padX = 30, padY = 20, seed = 4, k = 1, stretch = 'condensed', track = 0.01, weight = 800, font = 'Archivo' } = {}) { const m = measure(text, { size, stretch, track, weight, font }), w = m.w + 2 * padX, h = m.asc + 2 * padY; return Object.assign(sheet(say('label', text, bg, color, size, padX, padY, seed, k, stretch, font, weight), w, h, { stock: 'white', seed, k, curl: 0.4 }, g => { printed(g, { w, h }, k, { color: bg, wear: 0.012, mottle: 0.2, edge: 0.2, seed }, q => q.fillRect(-4, -4, w + 8, h + 8)); g.fillStyle = hue(color); setFont(g, { size, stretch, track, weight, font }); g.fillText(text, padX, padY + m.asc); }), { base: padY + m.asc }); }
/** The slip on which something is typed. Give the letters time with typed(). */
export const slip = (w, h, { seed = 6, k = 1, stock = 'white', torn = {} } = {}) => sheet(say('slip', w, h, seed, k, stock, torn), w, h, { stock, seed, k, torn });
/** Type letter by letter on a piece. x, y: the start of the line in the units of the host. Returns the letters. cps null: all at once at `t`. */
export function typed(host, str, { x, y, size, t = 0, step = 0.07, k = 1, color = 'ink', seed = 1, sfx = 'typewriter', gain = -3 } = {}) { const t0 = host.s.at(t); return [...str].map((ch, i) => { const at = typeof step === 'function' ? step(i) : t0 + i * step; if (ch === ' ') return null; const a = letter(ch, size, { color, k, seed: seed + i }), p = host.add(a, { x: x + size * 0.6 * (i + 0.5), y: y - a.base + a.h / 2, step: 0 }).show(at); if (sfx) host.s.sfx(sfx, at, { gain }); return p; }).filter(Boolean); }
/** The evidence tag on its twine: this is you. Its eye is at tag.eye. */
export function tag(text = 'YOUR NAME', { size = 92, k = 1, seed = 3, w } = {}) { const W = w ?? text.length * size * 0.6 + 196, h = 176, c = 46; return Object.assign(art(say('tag', text, size, k, W), W, h, g => { const P = [[c, 3], [W - 5, 2], [W - 3, h - 4], [c, h - 3], [3, h - c], [3, c]]; g.save(); g.beginPath(); poly(g, P); g.fillStyle = g.createPattern(groundTile('manila'), 'repeat'); g.fill(); g.clip(); g.strokeStyle = 'rgba(120,84,30,.45)'; g.lineWidth = 3; g.strokeRect(116, 20, W - 140, h - 42); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.beginPath(); poly(g, P); g.stroke(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(70,40,0,.14)'); g.fillStyle = gr; g.fillRect(0, 0, W, h); g.restore(); g.beginPath(); g.arc(62, h / 2, 31, 0, 7); g.fillStyle = HUE.red; g.fill(); g.strokeStyle = 'rgba(90,20,8,.5)'; g.lineWidth = 2; g.stroke(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(62, h / 2, 14, 0, 7); g.fill(); g.restore(); typeOn(g, text, 142 + (W - 172 - text.length * size * 0.6) / 2, h / 2 + size * 0.23, size, { seed }); }, k), { eye: [62, h / 2] }); }
/** Exhibit sticker. */
export function exhibit(letterName, { k = 1.4 } = {}) { const w = 300, h = 118; return sheet(say('exhibit', letterName, k), w, h, { stock: '#ffffff', k, seed: 5, curl: 0.5 }, g => { g.strokeStyle = HUE.red; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.6; g.strokeRect(18, 18, w - 36, h - 36); g.fillStyle = HUE.red; setFont(g, { size: 46, stretch: 'condensed', track: 0.03 }); g.fillText('EXHIBIT', 34, 76); setFont(g, { size: 74, stretch: 'condensed' }); g.textAlign = 'center'; g.fillText(letterName, w - 58, 86); g.textAlign = 'left'; }); }
/** What a rubber stamp leaves behind. Lay it with blend: 'multiply'. */
export function rubber(text, { size = 150, color = '#e2371a', frame = true, k = 1, wear = 0.17, seed = 9, padX = 46, padY = 34, lead = 0.92, stretch = 'condensed', track = 0.025, sub, align = 'center', solid = false } = {}) { const L = [].concat(text), M = L.map(t => measure(t, { size, stretch, track })), wide = Math.max(...M.map(m => m.w), sub ? measure(sub, { size: size * 0.34, stretch: 'normal', track: 0.06 }).w : 0), w = wide + 2 * padX + 20, sh = sub ? size * 0.5 : 0, h = M[0].asc + (L.length - 1) * size * lead + 2 * padY + 20 + sh; return art(say('rubber', L, size, color, frame, k, wear, seed, sub, stretch, align, padX, padY, solid), w, h, (g, W, H, c) => { g.fillStyle = g.strokeStyle = '#000'; if (solid) { g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 12); g.fill(); g.globalCompositeOperation = 'destination-out'; } else if (frame) { const rr = (m, l, r) => { g.lineWidth = l; g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, r); g.stroke(); }; rr(9, 10, 16); rr(23, 3.5, 8); } setFont(g, { size, stretch, track }); g.textAlign = align; const X = align === 'center' ? w / 2 + track * size / 2 : padX + 10; L.forEach((t, i) => g.fillText(t, X, 10 + padY + M[0].asc + i * size * lead)); if (sub) { setFont(g, { size: size * 0.34, stretch: 'normal', track: 0.06 }); g.fillText(sub, X, h - 10 - padY * 0.9); } g.textAlign = 'left'; g.globalCompositeOperation = 'source-over'; ink(c, { color, wear, edge: 0.75, mottle: 0.42, rim: solid ? 0 : 0.5, soft: 1.3 * k, seed }); }, k); }
/** A paper clip, standing: put it over the top edge of a sheet, its middle on the edge. */
export const clip = (k = 1.5) => art(say('clip', k), 70, 190, g => { const P = new Path2D('M46,66 L46,150 C46,176 20,176 20,150 L20,36 C20,6 58,6 58,36 L58,140'); g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.translate(3, 5); g.strokeStyle = 'rgba(20,35,28,.32)'; g.lineWidth = 9; g.stroke(P); g.restore(); for (const [c, l, o] of [['#4e575b', 8.5, 0], ['#a8b1b4', 6, -0.6], ['#f3f7f7', 2, -1.8]]) { g.save(); g.translate(o, o); g.strokeStyle = c; g.lineWidth = l; g.stroke(P); g.restore(); } }, k);
/** A steel map pin seen from above. */
export const pin = (color = '#23282b', k = 2) => art(say('pin', color, k), 48, 48, g => { g.beginPath(); g.arc(24, 24, 20, 0, 7); g.fillStyle = color; g.fill(); const gr = g.createRadialGradient(17, 15, 1, 24, 24, 21); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.22, 'rgba(255,255,255,.28)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = gr; g.fill(); }, k);

// ------------------------------------------------------------------ the crayon
/** Wax pencil along a line of points, drawn between two times on a piece (or on the desk). pts are in the units of the host. */
export function crayon(host, pts, t, dur = 0.45, { w = 15, color = 'red', k = 1, seed = 2, step = 1, sfx = 'pencil', gain = -2, z = 30, wear = 0.3, blend = 'multiply' } = {}) {
  const s = host.s, u = s.at(t), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = w * 1.5, x = Math.min(...xs) - m, y = Math.min(...ys) - m, W = Math.max(...xs) - x + m, H = Math.max(...ys) - y + m, N = Math.max(3, Math.round(dur * 30 / Math.max(1, step))), key = say('crayon', pts.map(p => p.map(v => Math.round(v))), w, color, seed, k); let L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const make = i => art(key + '#' + i, W, H, (g, a, b, c) => { const T = L.at(-1) * i / N; g.translate(-x, -y); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000'; for (const [o, l] of [[0, 1], [0.18, 0.7], [-0.2, 0.62]]) { g.beginPath(); g.lineWidth = w * l; for (let j = 0; j < pts.length; j++) { let p = pts[j]; const nx = n1(j * 0.7, seed) * w * 0.12 + o * w, ny = n1(j * 0.7, seed + 4) * w * 0.12 + o * w; if (L[j] > T) { const q = (T - L[j - 1]) / (L[j] - L[j - 1]); p = [lerp(pts[j - 1][0], p[0], q), lerp(pts[j - 1][1], p[1], q)]; g.lineTo(p[0] + nx, p[1] + ny); break; } j ? g.lineTo(p[0] + nx, p[1] + ny) : g.moveTo(p[0] + nx, p[1] + ny); } g.stroke(); } ink(c, { color, wear, edge: 0.95, mottle: 0.6, soft: 0.9, seed }); }, k);
  const p = host.add(make(N), { x: x + W / 2, y: y + H / 2, z, step, flat: true, blend }).show(u); p.a = T => make(clamp(Math.ceil((T - u) / dur * N + 0.01), 1, N)); if (sfx) s.sfx(sfx, u, { gain }); return p;
}
/** Points for a hand-drawn line, ring, bracket, or cross-out, for crayon(). */
export const mark = {
  line: (x0, y0, x1, y1, bow = 6, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const p = i / n; return [lerp(x0, x1, p), lerp(y0, y1, p) + Math.sin(p * Math.PI) * bow]; }),
  ring: (cx, cy, rx, ry, turns = 1.12, from = -2.4, n = 52) => Array.from({ length: n + 1 }, (_, i) => { const a = from + i / n * 2 * Math.PI * turns, k = 1 + 0.05 * Math.sin(a * 2 + 1) - 0.07 * i / n; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }),
  bracket: (x0, y, x1, drop = 46) => [...mark.line(x0, y - drop, x0 + 3, y, 0, 4), ...mark.line(x0 + 3, y, x1, y + 4, 7, 20).slice(1), ...mark.line(x1, y + 4, x1 - 2, y - drop, 0, 4).slice(1)],
  /** A double-headed arrow: how much is missing between here and there. */
  span: (x0, x1, y, a = 46) => [...mark.line(x0 + a, y - a * 0.8, x0, y, 0, 4), ...mark.line(x0, y, x0 + a, y + a * 0.8, 0, 4).slice(1), ...mark.line(x0 + a, y + a * 0.8, x0 + 4, y, 0, 3).slice(1), ...mark.line(x0 + 4, y, x1 - 4, y + 3, 8, 22).slice(1), ...mark.line(x1 - 4, y + 3, x1 - a, y - a * 0.8, 0, 4).slice(1), ...mark.line(x1 - a, y - a * 0.8, x1, y, 0, 4).slice(1), ...mark.line(x1, y, x1 - a, y + a * 0.8, 0, 4).slice(1)],
  zed: (x0, y0, x1, y1) => [...mark.line(x0, y0, x1, y0 + 4, 5, 10), ...mark.line(x1, y0 + 4, x0, y1, 0, 12).slice(1), ...mark.line(x0, y1, x1, y1 - 3, 5, 10).slice(1)],
};

// ------------------------------------------------------------------ the app, as a print cut out with scissors
export const PHONE = { w: 800, h: 1500, row: { x: 62, y: 560, w: 676, h: 236 }, thumb: { x: 178, y: 678, w: 190 }, buy: { x: 62, y: 884, w: 676, h: 128 } };
export function phone({ k = 1.4, name = '', key = '' } = {}) {
  const { w, h, row, buy } = PHONE; return art(say('phone', k, name, key), w, h, g => {
    const rr = (x, y, a, b, r, c) => { g.beginPath(); g.roundRect(x, y, a, b, r); g.fillStyle = c; g.fill(); }; g.lineJoin = 'bevel'; g.strokeStyle = g.fillStyle = '#fbfdf9'; g.lineWidth = 14; g.beginPath(); poly(g, [[14, 96], [40, 40], [96, 12], [400, 9], [706, 12], [762, 42], [788, 98], [791, 700], [788, 1490], [12, 1490], [9, 760]]); g.stroke(); g.fill();
    rr(20, 20, w - 40, h - 20, 96, '#17191b'); rr(40, 40, w - 80, h - 40, 78, '#fdfefd'); rr(w / 2 - 74, 62, 148, 40, 20, '#17191b'); g.fillStyle = HUE.ink; const f = (sz, wt, x, y, t, c = HUE.ink, al = 'left') => { g.font = `${wt} ${sz}px "Schibsted Grotesk"`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); g.textAlign = 'left'; };
    f(30, 700, 96, 96, '9:41'); g.lineWidth = 3; g.strokeStyle = HUE.ink; g.beginPath(); g.roundRect(w - 136, 74, 44, 22, 7); g.stroke(); g.fillRect(w - 131, 79, 27, 12);
    f(62, 750, 66, 216, 'Portfolio'); const px = [0, 9, 4, 16, 12, 25, 21, 18, 30, 27, 41, 36, 47, 44, 40, 52, 60, 55, 66, 71, 64, 74, 82, 78, 88]; g.beginPath(); px.forEach((v, i) => { const X = 66 + i * 27.6, Y = 470 - v * 2.1; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.lineWidth = 8; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = HUE.green; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#cfd8d1'; g.beginPath(); g.moveTo(66, 494); g.lineTo(w - 66, 494); g.stroke();
    rr(row.x, row.y, row.w, row.h, 26, '#e9f0ea'); g.strokeStyle = '#9fb7aa'; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); g.roundRect(row.x + 22, row.y + 24, 192, row.h - 48, 14); g.stroke(); g.setLineDash([]); if (name) { f(66, 750, row.x + 246, row.y + 106, name); f(42, 500, row.x + 246, row.y + 168, '1 Apple share', '#4c5952'); }
    rr(buy.x, buy.y, buy.w, buy.h, 26, HUE.ink); f(52, 700, buy.x + buy.w / 2, buy.y + 82, 'Buy', '#fdfefd', 'center'); for (let i = 0; i < 4; i++) { rr(66, 1080 + i * 104, 66, 66, 16, '#e3ebe4'); rr(158, 1090 + i * 104, 210 + (i * 73) % 120, 20, 6, '#cfd9d1'); rr(158, 1122 + i * 104, 140, 16, 6, '#e0e7e1'); rr(w - 200, 1100 + i * 104, 134, 22, 6, '#cfd9d1'); }
  }, k);
}

// ------------------------------------------------------------------ 1968: what the paper was
/** Twelve kinds of back-office paper for a flood: order slips, carbons, transfer forms, punched cards, typed pages of figures. */
export function slips(i, k = 1) {
  i = [2, 3, 4, 6, 9, 10].includes(i % 12) ? i % 12 : i % 48;
  const r = dice(i * 77 + 5), num = n => Array.from({ length: n }, () => Math.floor(r() * 10)).join(''), kind = i % 12, form = (key, w, h, o, title, c, body) => sheet(say('slips', key, i, k), w, h, { seed: i + 3, k, ...o }, g => { printed(g, { w, h }, k, { color: c, wear: 0.03, mottle: 0.25, edge: 0.35, seed: i }, q => { q.lineWidth = 3; q.strokeRect(26, 26, w - 52, h - 52); setFont(q, { size: 118, stretch: 'extra-condensed' }); q.fillText(title, 48, 150); q.fillRect(26, 178, w - 52, 6); for (let y = 262; y < h - 60; y += 84) q.fillRect(26, y, w - 52, 2); q.fillRect(w * 0.56, 178, 2, h - 204); }); body(g, w, h); });
  const lines = (g, x, y, n, size, w, c, gap = 1.5) => { for (let j = 0; j < n; j++) typeOn(g, Array.from({ length: Math.floor(w / size / 0.6) }, () => (r() < 0.16 ? ' ' : '0123456789'[Math.floor(r() * 10)])).join(''), x, y + j * size * gap, size, { color: c, seed: i * 9 + j, weight: 400 }); };
  const scrawl = (g, x, y, w, c = '#24407a') => { g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); let X = x; g.moveTo(X, y); while (X < x + w) { const q = r(10, 24); g.bezierCurveTo(X + q * 0.2, y - r(14, 50), X + q * 0.9, y - r(10, 46), X + q * 0.6, y + r(-4, 10)); X += q; g.lineTo(X, y - r(0, 6)); } g.stroke(); };
  if (kind === 0) return form('buy', 560, 640, { stock: 'white' }, 'BUY', 'deep', g => { typeOn(g, num(1) + '00', 60, 244, 62, { seed: i }); typeOn(g, num(2) + ' 5/8', 350, 244, 54, { seed: i + 1 }); lines(g, 60, 330, 3, 46, 250, 'ink', 1.83); scrawl(g, 300, 590, 200); });
  if (kind === 1) return form('sell', 560, 640, { stock: 'pink' }, 'SELL', 'red', g => { typeOn(g, num(1) + '00', 60, 244, 62, { seed: i }); typeOn(g, num(2) + ' 1/4', 350, 244, 54, { seed: i + 1 }); lines(g, 60, 330, 3, 46, 250, 'ink', 1.83); scrawl(g, 80, 590, 230); });
  if (kind === 2) return sheet(say('slips', 'transfer', k), 760, 620, { stock: 'white', seed: 4, k, folds: [{ y: 310 }] }, g => { const im = picture('share-back-1922.jpg'); g.save(); g.globalCompositeOperation = 'multiply'; g.filter = 'grayscale(1) contrast(1.35) brightness(1.08)'; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 760, 624); g.restore(); });
  if (kind === 3 || kind === 9) return sheet(say('slips', 'share', kind, k), 860, 520, { stock: kind === 3 ? '#f3f8f1' : 'sky', seed: i, k, folds: [{ x: 430 }] }, g => { const im = picture('share-1870-ink.png'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 860, 520); });
  if (kind === 4 || kind === 10) return sheet(say('slips', 'figures', kind, k), 620, 800, { stock: 'cool', seed: i, k, torn: kind === 10 ? { b: 24 } : {} }, g => { g.strokeStyle = '#8db5ae'; g.lineWidth = 1.6; g.beginPath(); for (let y = 90; y < 800; y += 46) { g.moveTo(0, y); g.lineTo(620, y); } g.stroke(); g.strokeStyle = '#cf5b45'; for (const x of [70, 76, 330, 336, 560]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 800); g.stroke(); } for (let j = 0; j < 15; j++) { typeOn(g, num(6), 96, 82 + j * 46, 36, { seed: i + j, weight: 400 }); typeOn(g, num(5), 545, 82 + j * 46, 36, { seed: i + j + 20, weight: 400, align: 'right' }); } });
  if (kind === 5) return sheet(say('slips', 'card', i, k), 820, 370, { stock: 'manila', seed: i, k }, g => { g.save(); g.fillStyle = '#5b513b'; g.font = '500 17px "IBM Plex Mono"'; for (let y = 0; y < 8; y++) for (let x = 0; x < 40; x++) g.fillText(String(y), 36 + x * 19.2, 80 + y * 36); g.fillStyle = '#2b332e'; for (let x = 0; x < 40; x++) if (r() < 0.8) g.fillRect(34 + x * 19.2, 62 + Math.floor(r() * 8) * 36, 12, 25); g.restore(); });
  if (kind === 6) return sheet(say('slips', 'carbon', k), 600, 760, { stock: 'canary', seed: i, k }, g => { g.globalAlpha = 0.85; lines(g, 60, 110, 13, 40, 480, '#33457e', 1.32); g.globalAlpha = 1; });
  if (kind === 7) return sheet(say('slips', 'tape', i, k), 1080, 122, { stock: 'white', seed: i, k, torn: { l: 10, r: 12 } }, g => { const im = picture('ticker-tape-1922-cut.png'), y = [20, 233, 461, 694][Math.floor(i / 12) % 4]; g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.filter = 'contrast(1.3)'; g.drawImage(im, 20, y + 6, 1560, 168, 0, 0, 1080, 118); g.restore(); });
  if (kind === 8) return form('advice', 640, 560, { stock: 'sky' }, 'TRANSFER', 'blue', g => { lines(g, 60, 246, 4, 48, 300, 'ink', 1.75); scrawl(g, 380, 480, 190); });
  if (kind === 11) return form('ticket', 540, 600, { stock: 'news' }, 'FAILED', 'ink', g => { lines(g, 56, 244, 4, 44, 260, 'ink', 1.9); });
}
/** A block: a card with two eyes for the twine and a place for a token. */
export const CARD = { w: 560, h: 620, eye: 40, disc: { x: 280, y: 330 } };
export function block(n, hash, prev, { k = 1 } = {}) { const { w, h } = CARD; return art(say('block', n, hash, prev, k), w, h, g => { const s = sheet(say('blockcard', n, k), w, h, { stock: '#f7faf7', seed: n + 8, k, curl: 0.8 }, q => { q.fillStyle = HUE.blue; q.fillRect(0, 0, w, 128); q.fillStyle = '#f7faf7'; setFont(q, { size: 104, stretch: 'condensed', track: 0.01 }); q.fillText('BLOCK ' + n, 34, 100); q.strokeStyle = HUE.blue; q.lineWidth = 3; q.setLineDash([12, 10]); q.beginPath(); q.arc(CARD.disc.x, CARD.disc.y, DISC + 10, 0, 7); q.stroke(); q.setLineDash([]); q.fillStyle = '#9fbccb'; q.fillRect(34, 520, w - 68, 2); typeOn(q, prev + ' > ' + hash, w / 2, 578, 42, { seed: n, align: 'center', color: '#1f3f56' }); }); g.drawImage(s.c, 0, 0, w, h); for (const x of [CARD.eye, w - CARD.eye]) { g.beginPath(); g.arc(x, h / 2 + 20, 23, 0, 7); g.fillStyle = '#dbe5e6'; g.fill(); g.strokeStyle = '#8aa3ab'; g.lineWidth = 2; g.stroke(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, h / 2 + 20, 11, 0, 7); g.fill(); g.restore(); } }, k); }
/** A wave cut out of a heap of paper. Several of them, sliding against each other, are the sea of a toy theatre. */
export function wave(i, { w = 2700, h = 760, len = 560, amp = 62, k = 1, fill = 62 } = {}) {
  return art(say('wave', i, w, h, len, amp, k), w, h, g => {
    const r = dice(i * 31 + 7), ph = i * 1.9, y = x => { const u = x / len * 2 * Math.PI + ph, c = 0.5 + 0.5 * Math.sin(u + 0.55 * Math.sin(u)); return 24 + amp * (1 - c ** 1.7) + n1(x / 23, i) * 5 + n1(x / 6, i + 3) * 2; }, P = o => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, y(x) + o); g.lineTo(w, h); g.closePath(); };
    P(0); g.fillStyle = '#fdfefb'; g.fill(); g.save(); P(13); g.clip(); g.fillStyle = hue(['sky', 'cool', 'canary', 'white'][i % 4]); g.fillRect(0, 0, w, h); for (let j = 0; j < fill; j++) { const s = slips(Math.floor(r() * 24), 1), z = r(0.72, 0.98); g.save(); g.translate((j + 0.5) * w / fill * 1 + r(-60, 60), r(0.1, 1) * h * 0.8 + 60); g.rotate(r(-0.5, 0.5)); g.scale(z, z); g.shadowColor = 'rgba(27,43,35,.35)'; g.shadowBlur = 12; g.shadowOffsetX = 4; g.shadowOffsetY = 7; g.imageSmoothingQuality = 'high'; g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore(); } g.restore();
    g.save(); g.strokeStyle = 'rgba(28,48,40,.28)'; g.lineWidth = 2; P(13); g.stroke(); g.restore();
  }, k);
}
