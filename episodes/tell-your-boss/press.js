// How ink meets paper. Every function here takes something flat (shapes, words, the path of a pen) and gives back a finished picture of it: a "sprite" { cv, x, y, w, h, d }, where
// x, y, w, h are units of the form and d is how many pixels one unit has. Nothing here knows about time, and nothing here is drawn again while the film runs: a sprite is made once and then moved.
//
//   paper + green print   sheetOf({ x, y, w, h, d, paper, draw })       the only opaque one
//   ballpoint             ballpoint(strokes, { d, copy: 1 | 2 | 3 })    1 is the ink itself with its groove, 2 and 3 are what arrives on the yellow and on the pink sheet
//   typewriter            typebar(chars, { d })                         every letter struck on its own, with the weave of the ribbon in it
//   red pencil            crayon(lines, { d })
//   rubber stamp          rubber(draw, { x, y, w, h, d })
//   a hole                punched(...) in things.js uses edge()
//
// The light always comes from the upper left and very low. So a groove is dark on its upper left side and bright on its lower right side, and paper is never quite white: there has to be room for the bright side.
import { noise, lerp, clamp } from 'kit';

export const HERE = new URL('./assets/', import.meta.url).pathname;
export const PAPERS = { white: [245, 246, 242], yellow: [250, 232, 146], pink: [248, 203, 209], toner: [238, 239, 238], carbon: [44, 47, 72] };
export const INKS = { form: [6, 116, 66], pen: [24, 52, 158], red: [206, 38, 28], machine: [30, 27, 34], steel: [120, 128, 132] };
export const css = (c, a = 1) => `rgba(${c.join()},${a})`;

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const pen2d = c => c.getContext('2d', { willReadFrequently: true });
export const lazy = fn => { let v; return () => (v ??= fn()); };

// ------------------------------------------------------------------ the paper, read once for the whole page
const grey = async f => { const im = new Image(); im.src = HERE + f; await im.decode(); const c = canvas(1024, 1024), g = pen2d(c); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, 1024, 1024).data, o = new Uint8Array(1 << 20); for (let i = 0; i < o.length; i++) o[i] = d[i * 4]; return o; };
export let PAPER = null, FIBRE = null, TOOTH = null;
export const ready = lazy(() => Promise.all(['paper.webp', 'fibre.webp', 'tooth.webp'].map(grey)).then(a => { [PAPER, FIBRE, TOOTH] = a; }));
/** For every pixel of a sprite: where it lies in the 1:1 pictures and in the 4:1 pictures of the paper. */
const rows = (n, from, d) => { const a = new Int32Array(n), b = new Int32Array(n), c = new Int32Array(n); for (let i = 0; i < n; i++) { const u = from + (i + 0.5) / d; a[i] = Math.floor(u) & 1023; b[i] = Math.floor(u * 4) & 1023; c[i] = Math.floor(u * 7.3) & 1023; } return [a, b, c]; };

const alpha = (c, blur = 0) => { let s = c; if (blur > 0.2) { s = canvas(c.width, c.height); const g = pen2d(s); g.filter = `blur(${blur.toFixed(2)}px)`; g.drawImage(c, 0, 0); g.filter = 'none'; } const d = pen2d(s).getImageData(0, 0, c.width, c.height).data, o = new Uint8Array(c.width * c.height); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3]; return o; };
const smooth = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
const table = (n, f) => { const t = new Float32Array(n); for (let i = 0; i < n; i++) t[i] = f(i); return t; };

// ------------------------------------------------------------------ the sheet with its print
/** A piece of the form: paper, the pale tint, the green lines and letters. draw(ink, tint) gets two pens whose units are those of the form. The tint is its own plate and sits a little off.
 *  In the tint only the transparency counts: 0.16 becomes dots that cover 16% of the paper. */
export function sheetOf({ x, y, w, h, d, paper = 'white', ink = INKS.form, draw, off = [2.6, -1.8], wear = 1, screen = 6.6, clear = false }) {      // screen: distance of the lines in the pale tint. clear: no paper, only the ink, for things that move over the sheet; draw then gets a third pen, and what it fills is paper that hides what is behind

  const W = Math.ceil(w * d), H = Math.ceil(h * d), ci = canvas(W, H), ct = canvas(W, H), gi = pen2d(ci), gt = pen2d(ct), cp = clear ? canvas(W, H) : null, gp = cp && pen2d(cp); gp?.setTransform(d, 0, 0, d, -x * d, -y * d); gi.setTransform(d, 0, 0, d, -x * d, -y * d); gt.setTransform(d, 0, 0, d, (off[0] - x) * d, (off[1] - y) * d); gi.fillStyle = gi.strokeStyle = gt.fillStyle = gt.strokeStyle = '#000'; draw?.(gi, gt, gp);
  const A = alpha(ci, 0.42 * d), B = alpha(ct), C = cp ? alpha(cp) : null, out = pen2d(ci).createImageData(W, H), o = out.data, [x1, x4] = rows(W, x, d), [y1, y4] = rows(H, y, d), [pr, pg, pb] = PAPERS[paper] ?? paper, near = clamp((d - 0.7) / 1.5), rough = clamp((d - 0.45) / 0.5) * wear, flat = 1 - rough;
  const K = [1 - ink[0] / 255, 1 - ink[1] / 255, 1 - ink[2] / 255], LP = table(256, i => 1 + (i - 128) * (0.0009 + 0.0007 * wear)), LF = table(256, i => (i - 128) * 0.0027 * near), P = screen, dots = clamp((P * d - 4.2) / 3.2) * 0.86, sharp = 1.05 * d * P;      // the tint is a screen of fine slanted lines; from far away they are one pale colour
  for (let j = 0, k = 0, q = 0; j < H; j++) {
    const a = y1[j] << 10, b = y4[j] << 10, vy = y + (j + 0.5) / d;
    for (let i = 0; i < W; i++, k++, q += 4) {
      const t = TOOTH[b | x4[i]], pp = PAPER[a | x1[i]]; let s = LP[pp] + LF[FIBRE[b | x4[i]]], c = 0; const v = A[k], u = B[k];
      if (u) { let e = u / 255; if (dots) { let f = ((x + (i + 0.5) / d) * 0.8 - vy * 0.6) / P; f -= Math.floor(f); f = f > 0.5 ? 1 - f : f; const m = clamp((e * 0.62 - f) * sharp + 0.5 + (t - 128) * 0.0022) * 0.80; e = lerp(e, m, dots); } c = e * (0.92 + (t - 128) * 0.0012 + (pp - 128) * 0.010); }
      if (v) { let m = v / 255; if (rough) { m = lerp(m, clamp((m + (t - 128) * 0.0012 - 0.24) / 0.52), rough); m *= 0.93 + (v > 60 && v < 236 ? 0.07 : 0) + (pp - 128) * 0.005 * wear; if (t < 18) m *= 1 - (18 - t) * 0.026 * wear * (0.30 + near); } if (m > c) c = m; }
      if (c > 1) c = 1; else if (c < 0) c = 0; if (clear) { const h = Math.max(c, C[k] / 255); if (h < 0.004) continue; const f = c / h; o[q] = pr * s * (1 - f * K[0]); o[q + 1] = pg * s * (1 - f * K[1]); o[q + 2] = pb * s * (1 - f * K[2]); o[q + 3] = h * 255; continue; } o[q] = pr * s * (1 - c * K[0]); o[q + 1] = pg * s * (1 - c * K[1]); o[q + 2] = pb * s * (1 - c * K[2]); o[q + 3] = 255;
    }
  }
  gi.setTransform(1, 0, 0, 1, 0, 0); gi.putImageData(out, 0, 0); return { cv: ci, x, y, w: W / d, h: H / d, d };
}

// ------------------------------------------------------------------ the pen
const boundsOf = (S, pad) => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const s of S) for (const [x, y] of s.p) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } return { x: a - pad, y: b - pad, w: c - a + 2 * pad, h: e - b + 2 * pad }; };
const normals = p => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
/** One line of even or changing width through points [x, y, press]. */
export function trace(g, p, width) { g.lineCap = g.lineJoin = 'round'; if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], width(p[0]) / 2, 0, 7); g.fill(); return; } for (let i = 1; i < p.length; i++) { g.lineWidth = width(p[i]); g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke(); } }

/** Ballpoint. S: the strokes from hand.js. width: of the line, in units. copy 1: the ink with its groove. copy 2 and 3: the blurred blue that arrives on the sheets below; the lighter the hand, the less of it.
 *  A stroke with .soft (0 to 1) was written with less weight: at 0.6 it is still there on the yellow sheet and gone on the pink one, where only the groove tells that something stood there. */
export function ballpoint(S, { d, width = 9, copy = 1, color = INKS.pen, groove = 1, seed = 0 }) {
  const b = boundsOf(S, width * 2.4 + 6), W = Math.ceil(b.w * d), H = Math.ceil(b.h * d), cg = canvas(W, H), gg = pen2d(cg), ci = canvas(W, H), gi = pen2d(ci), at = g => { g.setTransform(d, 0, 0, d, -b.x * d, -b.y * d); g.lineCap = g.lineJoin = 'round'; }; at(gg); at(gi); const soft = s => 1 - (s.soft ?? 0);
  for (const s of S) { const W1 = q => width * (0.55 + 0.55 * q[2]) * (copy === 1 ? 1 : 1.12); gg.globalAlpha = copy === 1 ? clamp(0.92 * soft(s) + 0.08) : 0.92; trace(gg, s.p, W1); if (copy > 1) { const a = 0.92 * (s.soft ? clamp(copy === 2 ? 1 - s.soft * 0.42 : 1 - s.soft * 1.6) : 1); if (a > 0.01) { gi.globalAlpha = a; trace(gi, s.p, W1); } } } gi.globalAlpha = 1;
  if (copy === 1) S.forEach((s, si) => {      // how much ink there is stands in the red channel, where there is any in the transparency
    const p = s.p, n = normals(p), m = p.length; let L = 0; const len = p.map((q, i) => (L += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)), W0 = q => width * (0.50 + 0.52 * q[2]), dens = i => clamp((0.50 + 0.50 * p[i][2]) * (0.93 + 0.14 * noise(Math.floor(len[i] / (width * 2.6)), si + seed)) * (0.45 + 0.55 * soft(s))), tone = v => `rgb(${Math.round(clamp(v) * 255)},0,0)`;
    if (L < width * 0.6) { gi.fillStyle = tone(0.95); gi.beginPath(); gi.ellipse(p[0][0], p[0][1], width * 0.56, width * 0.50, 0.6, 0, 7); gi.fill(); return; }
    for (let i = 1; i < m; i++) { gi.strokeStyle = tone(dens(i)); gi.lineWidth = W0(p[i]); gi.beginPath(); gi.moveTo(p[i - 1][0], p[i - 1][1]); gi.lineTo(p[i][0], p[i][1]); gi.stroke(); }
    for (let j = 0; j < 3; j++) { const f = (noise(j, si + seed + 5) - 0.5) * 0.52; let on = false; for (let i = 1; i < m; i++) { const r = noise(Math.floor(len[i] / (width * 3.4)) + j * 17, si + seed + 9), dry = len[i] < width * 1.1 ? 0.9 : r; if (dry < 0.60) { on = false; continue; } const w = W0(p[i]), x = p[i][0] + n[i][0] * f * w, y = p[i][1] + n[i][1] * f * w; if (on) { gi.strokeStyle = tone(dens(i) * (0.80 - 0.42 * (dry - 0.60) / 0.4)); gi.lineWidth = w * 0.17; gi.beginPath(); gi.moveTo(on[0], on[1]); gi.lineTo(x, y); gi.stroke(); } on = [x, y]; } }
    gi.fillStyle = tone(1); gi.beginPath(); gi.arc(p[m - 1][0], p[m - 1][1], width * 0.26 * p[m - 1][2], 0, 7); gi.fill();
  });
  const G = alpha(cg, width * (copy === 1 ? 0.20 : copy === 2 ? 0.17 : 0.26) * d), wide = alpha(cg, width * (copy === 1 ? 0.46 : 0.40) * d), I = copy === 1 ? alpha(ci, 0.22 * d) : alpha(ci, width * (copy === 2 ? 0.17 : 0.26) * d), D = copy === 1 ? pen2d(ci).getImageData(0, 0, W, H).data : null, out = gi.createImageData(W, H), o = out.data, [, x4, x7] = rows(W, b.x, d), [, y4, y7] = rows(H, b.y, d), e = Math.max(1, Math.round(width * 0.26 * d)), deep = groove * [0, 0.86, 0.50, 0.62][copy];
  const [cr, cg2, cb] = color, thr = [0, 0, 0.40, 0.60][copy], full = [0, 0, 0.80, 0.62][copy];
  for (let j = 0, k = 0, q = 0; j < H; j++) { const t4 = y4[j] << 10, t7 = y7[j] << 10, up = j >= e ? -e * W : 0, dn = j < H - e ? e * W : 0;
    for (let i = 0; i < W; i++, k++, q += 4) {
      const lit = ((wide[k + up - (i >= e ? e : 0)] - wide[k + dn + (i < W - e ? e : 0)]) / 255) * deep; if (!I[k] && Math.abs(lit) < 0.004) continue; const t = TOOTH[t4 | x4[i]], f = TOOTH[t7 | x7[i]]; let a, r = cr, g = cg2, bl = cb;
      if (copy === 1) { const v = I[k] / 255, body = D[q + 3] > 8 ? D[q] / 255 : 0.7, rim = v < 0.93 && v > 0.35 ? 0.10 : 0, den = clamp(body + rim + (t - 128) * 0.0012 - (t < 20 ? (20 - t) * 0.016 : 0)); a = clamp((v + (t - 128) * 0.0008 - 0.10) / 0.72) * (0.70 + 0.30 * den); const u = 1 - den; r = lerp(cr, 88, u); g = lerp(cg2, 118, u); bl = lerp(cb, 214, u); const l = clamp(lit, -0.7, 0.7) * 16; r += l; g += l; bl += l; }
      else { const v = I[k] / 255 + (f - 128) * (copy === 2 ? 0.0024 : 0.0036); a = smooth(thr - 0.20, thr + 0.24, v) * full * (0.80 + f * 0.0010); r = 44; g = 66; bl = copy === 2 ? 148 : 142; }
      // the slope of the groove lies under the ink: white where it faces the light, dark where it does not
      const sa = lit > 0 ? Math.min(0.85, lit * 0.95) : Math.min(0.60, -lit * 0.62), sw = lit > 0 ? 255 : 38, A = a + sa * (1 - a); if (A < 0.004) continue; o[q] = (r * a + sw * sa * (1 - a)) / A; o[q + 1] = (g * a + sw * sa * (1 - a)) / A; o[q + 2] = (bl * a + (lit > 0 ? 252 : 44) * sa * (1 - a)) / A; o[q + 3] = A * 255;
    } }
  gi.setTransform(1, 0, 0, 1, 0, 0); gi.globalAlpha = 1; gi.putImageData(out, 0, 0); return { cv: ci, x: b.x, y: b.y, w: W / d, h: H / d, d };
}

// ------------------------------------------------------------------ the machine
export const TYPE = { face: "'Form Type'", adv: 0.6, bold: 0.036 };
/** Typewriter. chars: [{ c, x, y }] (x: left end, y: the line they stand on). Each letter is struck by an arm of its own: a little too high or too low, more ink on one side, the threads of the ribbon in it, and a dent in the paper. */
export function typebar(chars, { d, size = 60, color = INKS.machine, seed = 1, strength = 1 }) {
  const pad = size * 0.3, X = chars.map(c => c.x), Y = chars.map(c => c.y), x = Math.min(...X) - pad, y = Math.min(...Y) - size * 0.95 - pad * 0.3, w = Math.max(...X) + size * 0.62 + pad - x, h = Math.max(...Y) + size * 0.32 + pad - y, W = Math.ceil(w * d), H = Math.ceil(h * d), c = canvas(W, H), g = pen2d(c), lost = canvas(W, H), gl = pen2d(lost); g.lineJoin = 'round';
  chars.forEach((o, i) => { if (o.c === ' ') return; const s = o.s ?? i + seed * 91, r = k => noise(s * 1.7, k + seed) - 0.5, dx = r(1) * size * 0.030, dy = r(2) * size * 0.050, a = r(3) * 0.026, hard = 0.80 + 0.36 * noise(s, 4) ** 0.8, cx = (o.x + size * 0.3 - x) * d, cy = (o.y - size * 0.3 - y) * d; g.setTransform(d * Math.cos(a), d * Math.sin(a), -d * Math.sin(a), d * Math.cos(a), (o.x + dx - x) * d, (o.y + dy - y) * d); g.font = `${size}px ${TYPE.face}`; g.globalAlpha = Math.min(1, hard * strength); g.lineWidth = size * (TYPE.bold + 0.014 * r(5)); g.fillText(o.c, 0, 0); g.strokeText(o.c, 0, 0);
    // where the arm hit at an angle, one side of the letter is weaker
    const t = noise(s, 7) * 6.28, R = size * 0.52 * d, m = 0.10 + 0.34 * noise(s, 8) ** 2, lg = gl.createLinearGradient(cx - Math.cos(t) * R, cy - Math.sin(t) * R, cx + Math.cos(t) * R, cy + Math.sin(t) * R); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.45, 'rgba(0,0,0,0)'); lg.addColorStop(1, `rgba(0,0,0,${m})`); gl.fillStyle = lg; gl.fillRect(cx - size * 0.31 * d, cy - size * 0.72 * d, size * 0.62 * d, size * 1.35 * d); });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const A = alpha(c, 0.020 * size * d * 0.55), B = alpha(c, size * 0.028 * d), L = alpha(lost), out = g.createImageData(W, H), o = out.data, [, x4] = rows(W, x, d), [, y4] = rows(H, y, d), e = Math.max(1, Math.round(size * 0.018 * d)), pitch = Math.max(2.1, size * 0.040), wx = table(W, i => Math.cos((x + i / d) * 2 * Math.PI / pitch)), near = clamp((size * d - 40) / 90), [cr, cg, cb] = color;
  for (let j = 0, k = 0, q = 0; j < H; j++) { const t4 = y4[j] << 10, wy = Math.cos((y + j / d) * 2 * Math.PI / pitch), up = j >= e ? -e * W : 0, dn = j < H - e ? e * W : 0;
    for (let i = 0; i < W; i++, k++, q += 4) { const b = B[k], lit = (B[k + up - (i >= e ? e : 0)] - B[k + dn + (i < W - e ? e : 0)]) / 255 * 0.62; if (!A[k] && !b && Math.abs(lit) < 0.004) continue; const t = TOOTH[t4 | x4[i]]; let a = clamp((A[k] / 255 * (1 - L[k] / 255) + (t - 128) * 0.0015 - 0.16) / 0.52); a *= 0.90 - near * 0.20 * (0.5 - 0.5 * wx[i] * wy) - (t < 30 ? (30 - t) * 0.016 : 0); a = Math.max(a, b / 255 * 0.05);
      const sa = lit > 0 ? Math.min(0.7, lit * 0.9) : Math.min(0.4, -lit * 0.5), sw = lit > 0 ? 255 : 40, S = a + sa * (1 - a); if (S < 0.004) continue; const up2 = lit > 0 ? lit * 46 : 0; o[q] = ((cr + up2) * a + sw * sa * (1 - a)) / S; o[q + 1] = ((cg + up2) * a + sw * sa * (1 - a)) / S; o[q + 2] = ((cb + up2) * a + sw * sa * (1 - a)) / S; o[q + 3] = S * 255; } }
  g.putImageData(out, 0, 0); return { cv: c, x, y, w: W / d, h: H / d, d };
}

// ------------------------------------------------------------------ the red pencil, and the rubber stamp
/** Coloured pencil: it takes on the hills of the paper and leaves the valleys. lines: [{ p: [[x, y, press], …] }]. light (0 to 1): the lead held flat and without weight.
 *  free: [{ S, width }], strokes that somebody has pressed into the paper before: a pencil that rubs over them cannot reach the ground of the groove, and the writing stands there in the colour of the paper. */
export function crayon(lines, { d, width = 13, color = INKS.red, seed = 0, light = 0, free }) {
  const b = boundsOf(lines, width * 1.6 + 4), W = Math.ceil(b.w * d), H = Math.ceil(b.h * d), c = canvas(W, H), g = pen2d(c); g.setTransform(d, 0, 0, d, -b.x * d, -b.y * d);
  for (const s of lines) { g.globalAlpha = 0.92 - light * 0.34; trace(g, s.p, q => width * (0.62 + 0.42 * q[2])); }
  let F = null; if (free) { const cf = canvas(W, H), gf = pen2d(cf); gf.setTransform(d, 0, 0, d, -b.x * d, -b.y * d); for (const f of free) for (const s of f.S) trace(gf, s.p, q => f.width * (0.82 + 0.62 * q[2])); F = alpha(cf, free[0].width * 0.12 * d); }
  const A = alpha(c, width * (light ? 0.05 : 0.13) * d), out = g.createImageData(W, H), o = out.data, [, x4, x7] = rows(W, b.x, d), [, y4, y7] = rows(H, b.y, d), up = light * 0.10, fine = 0.62 + light * 0.50;
  for (let j = 0, k = 0, q = 0; j < H; j++) { const t4 = y4[j] << 10, t7 = y7[j] << 10; for (let i = 0; i < W; i++, k++, q += 4) { if (!A[k]) continue; const v = A[k] / 255, t = TOOTH[t4 | x4[i]] / 255, f = TOOTH[t7 | x7[i]] / 255; let a = smooth(0.42 + up, 0.80 + up, v * 0.98 + (t - 0.5) * fine + (f - 0.5) * 0.26) * (0.80 + 0.2 * t); if (F && F[k]) { const m = F[k] / 255; a *= m < 0.30 ? 1 + m * 0.7 : 1.21 * (1 - smooth(0.30, 0.66, m) * 0.97); } if (a < 0.01) continue; if (a > 1) a = 1; o[q] = color[0] + (1 - v) * 14; o[q + 1] = color[1] + (1 - t) * 22; o[q + 2] = color[2] + (1 - t) * 16; o[q + 3] = a * 250; } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.putImageData(out, 0, 0); return { cv: c, x: b.x, y: b.y, w: W / d, h: H / d, d };
}
/** Rubber stamp ink. draw(g) prints it in units of the form. Edges take more ink than the middle, and one side presses harder than the other (tilt, in radians: the side that is weak). */
export function rubber(draw, { x, y, w, h, d, color = INKS.machine, tilt = 0.6, loss = 0.5, seed = 1 }) {
  const W = Math.ceil(w * d), H = Math.ceil(h * d), c = canvas(W, H), g = pen2d(c); g.setTransform(d, 0, 0, d, -x * d, -y * d); g.fillStyle = g.strokeStyle = '#000'; draw(g); g.setTransform(1, 0, 0, 1, 0, 0);
  const A = alpha(c, 0.5 * d), E = alpha(c, 5 * d), out = g.createImageData(W, H), o = out.data, [x1, x4, x7] = rows(W, x + seed * 131, d), [y1, y4, y7] = rows(H, y + seed * 57, d), ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let j = 0, k = 0, q = 0; j < H; j++) { const a1 = y1[j] << 10, t4 = y4[j] << 10, t7 = y7[j] << 10, v0 = (j / H - 0.5) * st; for (let i = 0; i < W; i++, k++, q += 4) { if (A[k] < 4) continue; const v = A[k] / 255, edge = 1 - E[k] / 255, weak = clamp(((i / W - 0.5) * ct + v0) * 1.5 + 0.1) * loss, t = TOOTH[t4 | x4[i]] / 255, f = TOOTH[t7 | x7[i]] / 255, p = (PAPER[a1 | x1[i]] - 128) / 28;
      let a = clamp((v + (t - 0.5) * 0.4 - 0.26) / 0.4) * smooth(-0.12, 0.42, 0.62 + edge * 0.5 + p * 0.30 + (t - 0.5) * 0.55 + (f - 0.5) * 0.3 - weak * 1.35); if (a < 0.01) continue; o[q] = color[0]; o[q + 1] = color[1]; o[q + 2] = color[2]; o[q + 3] = a * 236; } }
  g.putImageData(out, 0, 0); return { cv: c, x, y, w: W / d, h: H / d, d };
}
