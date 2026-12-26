// Handwriting as a hand makes it: every letter is a path of the pen, in the order in which it is written. No font. Units: the small letters are 100 high, y goes up, the line is y 0.
//   strokes('I used AI for this.', { hand: 'vera', size: 120, w: 1500 }) -> { S: [{ p: [[x, y, press], …], len, word, late }], words: [{ t, x, y, w, h, line, a, b }], w, h, lines }
// A letter: 'x,y x,y …' is one stroke through these points, '!' after a point is a corner, ' | ' lifts the pen, ' ~ ' comes at the end of the word (dots and bars: she goes back for them, as people do).
import { noise, lerp, clamp } from 'kit';

const G = {
  a: ['70,84 47,98 20,82 8,46 19,8 42,2 62,24 73,82! 71,42 77,8 90,1 106,15', 92, 'b'],
  b: ['17,206 14,120 12,14! 17,54 38,90 62,86 74,54 62,14 38,-1 13,14', 88],
  c: ['73,79 55,97 28,88 9,50 20,10 46,-1 80,17', 76, 'b'],
  d: ['70,84 47,98 20,82 8,46 19,8 42,2 63,26 74,96 78,208! 75,110 74,34 82,3 104,15', 92, 'b'],
  e: ['11,45 42,50 70,64 62,92 38,98 13,74 9,34 30,1 56,1 88,19', 80, 'b'],
  f: ['82,184 66,206 46,190 38,134 36,50 34,-4 ~ 8,96 40,97 72,101', 62],
  g: ['70,84 47,98 20,82 8,46 19,9 42,4 62,28 73,84! 72,16 69,-54 50,-92 22,-86 6,-62', 86],
  h: ['17,206 14,110 12,1! 17,50 40,90 62,94 72,68 70,22 80,1 102,15', 88, 'b'],
  i: ['14,95 12,40 18,4 34,1 52,15 ~ 19,146 22,138', 42, 'b'],
  j: ['24,95 22,0 16,-58 -4,-92 -26,-80 ~ 30,146 33,138', 42],
  k: ['17,206 14,100 12,1 | 68,94 42,62 17,42! 38,34 58,8 76,1 94,13', 82, 'b'],
  l: ['17,206 14,100 14,26 26,1 50,14', 42, 'b'],
  m: ['13,94 14,50 12,1! 17,54 34,90 50,93 58,70 56,3! 61,54 80,91 98,92 105,66 104,20 113,1 134,15', 122, 'b'],
  n: ['13,94 14,50 12,1! 17,52 38,90 60,94 71,68 70,22 80,1 102,15', 88, 'b'],
  o: ['47,98 19,84 7,46 20,8 46,-1 74,20 82,58 64,92 44,97', 90],
  p: ['15,94 14,10 12,-94! 15,34 36,88 62,92 77,58 66,14 42,-1 16,12', 88],
  q: ['70,84 47,98 20,82 8,46 19,9 42,4 62,28 74,88! 72,0 70,-94! 80,-80 92,-66', 88],
  r: ['14,94 14,50 12,1! 16,48 34,86 52,97 70,88', 66],
  s: ['67,82 48,98 24,91 20,70 42,54 66,38 66,14 44,-1 20,3 6,17', 76],
  t: ['32,152 29,60 33,10 48,0 70,14 ~ 2,97 34,99 68,104', 60, 'b'],
  u: ['13,94 10,40 21,5 42,4 62,28 72,92! 71,34 79,2 100,15', 88, 'b'],
  v: ['7,94 24,38 38,2! 54,46 72,94', 76],
  w: ['7,94 16,24 33,2 50,28 57,74! 62,26 78,2 98,34 106,94', 112],
  x: ['8,94 32,54 68,1 | 67,94 36,46 6,1', 76],
  y: ['13,94 12,40 24,10 44,9 63,34 73,94! 70,16 61,-54 38,-92 8,-80', 86],
  z: ['8,93 38,95 70,95! 40,50 6,2! 40,1 76,5', 80],
  A: ['4,0 34,94 60,184! 82,92 104,0 ~ 24,64 58,66 92,68', 110],
  B: ['18,180 15,90 13,0 | 12,176 52,184 80,158 64,112 20,97! 66,96 96,68 86,20 50,-3 12,2', 104],
  C: ['110,150 84,182 44,170 13,116 14,54 46,4 86,2 118,30', 118],
  D: ['20,180 17,90 16,0 | 8,175 58,180 106,148 118,84 92,22 48,-1 10,2', 126],
  E: ['90,178 54,180 20,178! 17,90 16,2! 52,0 94,5 | 20,95 48,96 76,98', 98],
  F: ['20,178 17,90 15,0 | 18,178 56,180 96,182 | 19,98 46,99 74,102', 88],
  G: ['110,150 82,182 42,168 12,114 14,50 46,3 86,8 110,40 112,82! 90,84 66,82', 124],
  H: ['19,180 16,90 15,0 | 108,182 105,90 103,0 | 16,94 60,96 106,98', 124],
  I: ['33,180 31,90 29,0 | 8,178 32,181 58,182 | 4,0 28,-1 56,2', 62],
  J: ['68,180 66,60 54,10 30,-3 6,20 | 38,180 68,181 98,184', 92],
  K: ['20,180 17,90 15,0 | 102,180 60,122 19,84! 62,50 110,0', 110],
  L: ['20,180 16,60 17,2! 56,0 96,6', 96],
  M: ['12,0 20,100 28,180! 50,110 74,48! 98,112 122,182! 130,90 138,0', 150],
  N: ['16,0 18,100 19,180! 62,90 106,2! 108,100 110,184', 126],
  O: ['70,182 30,168 9,110 14,42 48,1 92,10 120,62 114,132 80,178 60,182', 128],
  P: ['19,178 16,90 14,0 | 16,176 60,184 94,156 88,108 50,88 17,90', 96],
  Q: ['70,182 30,168 9,110 14,42 48,1 92,10 120,62 114,132 80,178 60,182 | 74,46 98,18 126,-14', 130],
  R: ['19,178 16,90 14,0 | 16,176 60,184 92,158 84,112 50,92 18,92! 58,56 106,0', 108],
  S: ['90,154 66,183 32,174 18,138 38,104 74,82 94,48 78,10 42,-3 8,22', 102],
  T: ['4,178 60,180 118,183 | 63,180 61,90 60,0', 112],
  U: ['17,180 14,70 34,8 66,-3 98,30 108,182', 122],
  V: ['7,180 36,80 58,0! 84,90 108,182', 112],
  W: ['7,180 26,80 42,0! 62,70 78,132! 96,70 116,0! 134,90 150,184', 154],
  X: ['10,180 60,90 108,0 | 106,182 58,92 5,0', 112],
  Y: ['7,180 32,120 58,88 | 108,184 72,104 34,0', 110],
  Z: ['11,177 58,178 104,181! 56,90 7,2! 60,0 110,5', 114],
  0: ['46,164 16,136 7,76 22,12 50,-1 79,36 80,104 60,156 38,163', 90],
  1: ['8,124 38,165! 36,80 35,0', 56],
  2: ['11,124 30,158 58,158 72,122 48,68 8,2! 44,3 84,5', 90],
  3: ['11,148 40,166 68,146 60,104 32,88! 66,80 82,42 56,3 24,-1 3,22', 88],
  4: ['54,165 32,110 6,54! 50,52 92,57 | 66,108 63,50 61,-8', 94],
  5: ['28,162 22,120 18,92! 44,104 76,84 80,42 52,3 22,-1 3,20 ~ 27,161 52,163 80,166', 86],
  6: ['68,162 34,122 11,64 18,14 46,-1 75,24 72,68 46,84 16,58', 88],
  7: ['7,160 42,161 80,164! 52,90 32,0', 82],
  8: ['68,140 42,165 17,144 22,108 52,84 78,50 66,9 38,-1 11,22 20,64 52,92 73,122 66,148', 88],
  9: ['72,130 48,162 18,144 13,102 38,80 64,98 75,136! 71,70 60,0', 86],
  '.': ['12,5 15,1', 34], '…': ['12,6 15,2 | 48,5 51,1 | 84,6 87,2', 104], ',': ['16,8 15,-10 4,-30', 34],
  // '0.0' is the point inside a number: pressed firmly, or 1.53 reads as 153 when it is small
  '0.0': ['9,14 18,17 23,8 14,2 8,10 17,11', 40], ':': ['14,74 17,69 | 12,6 15,1', 36], ';': ['16,74 19,69 | 17,8 16,-10 5,-30', 36],
  "'": ['14,204 8,164', 26], '"': ['12,204 8,166 | 34,204 30,166', 44], '?': ['6,146 32,182 66,164 60,118 36,86 33,48 | 32,7 35,2', 78], '!': ['16,184 13,50 | 12,7 15,2', 32],
  '-': ['8,58 32,59 56,62', 66], '%': ['98,170 56,84 14,0 | 26,166 6,150 10,122 30,112 44,134 34,162 20,164 | 88,58 68,42 72,12 92,2 108,24 98,52 82,56', 116], '&': ['96,60 66,8 34,-2 10,22 26,68 62,110 62,160 36,166 26,134 56,70 104,0', 112],
  '(': ['36,204 14,130 14,30 38,-40', 44], ')': ['8,204 32,130 32,30 8,-40', 44], '/': ['64,190 6,-20', 70], '+': ['8,60 78,62 | 44,98 42,22', 88], '=': ['8,78 74,80 | 8,40 74,42', 84], '£': ['86,144 66,170 42,152 36,90 24,18 6,2! 50,0 92,8 | 12,84 64,86', 98],
};

/** Who writes. slant: to the right in degrees. wide, up: the shape of the letters. join: how often two letters are written in one go. loose: how far a point may stray, in units. drift: how far the line wanders. word: the gap between words. press: how hard. */
export const HANDS = {
  vera: { slant: 5, wide: 0.97, up: 0.94, join: 0.86, loose: 1.5, drift: 2.2, word: 50, press: 1, gap: 0, seed: 3 },
  boss: { slant: 17, wide: 1.12, up: 1.06, join: 0.97, loose: 4.2, drift: 5, word: 58, press: 0.82, gap: 3, seed: 21, round: 0.9 },
  enid: { slant: -4, wide: 1.1, up: 0.80, join: 0.25, loose: 2.4, drift: 3, word: 54, press: 0.92, gap: 5, seed: 55 },
};

/** Typographic signs that a hand writes like the plain ones. A sign that nobody has drawn yet is written as an o, and says so: the check reports it. */
const SAME = { '\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-' };
const parse = (() => { const m = new Map(); return c => { if (m.has(c)) return m.get(c); const g = G[SAME[c] ?? c]; if (!g) { console.error(`hand.js has no sign for "${c}"`); m.set(c, null); return null; } const [now, late] = g[0].split(' ~ '), one = q => q.split(' | ').map(l => l.trim().split(/\s+/).map(v => { const c = v.endsWith('!'), [x, y] = (c ? v.slice(0, -1) : v).split(',').map(Number); return [x, y, c ? 1 : 0]; })); const o = { now: one(now), late: late ? one(late) : [], w: g[1], join: g[2] === 'b' }; m.set(c, o); return o; }; })();

/** A smooth line through points, with corners where they are asked for. step: units between two points of the result. */
function spline(P, step) {
  const out = [], n = P.length; if (n === 1) return [[...P[0]]];
  for (let i = 0; i < n - 1; i++) {
    const p1 = P[i], p2 = P[i + 1], d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1e-3, p0 = i && !p1[2] ? P[i - 1] : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]], p3 = i + 2 < n && !p2[2] ? P[i + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
    const a = Math.sqrt(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])) || 1e-3, b = Math.sqrt(d), c = Math.sqrt(Math.hypot(p3[0] - p2[0], p3[1] - p2[1])) || 1e-3;      // centripetal: no loops where two points are close together
    const tan = k => { const m1 = b * ((p1[k] - p0[k]) / a - (p2[k] - p0[k]) / (a + b) + (p2[k] - p1[k]) / b), m2 = b * ((p2[k] - p1[k]) / b - (p3[k] - p1[k]) / (b + c) + (p3[k] - p2[k]) / c); return [m1, m2]; }, [ax, bx] = tan(0), [ay, by] = tan(1), m = Math.max(2, Math.ceil(d / step));
    for (let j = i ? 1 : 0; j <= m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; out.push([h[0] * p1[0] + h[1] * ax + h[2] * p2[0] + h[3] * bx, h[0] * p1[1] + h[1] * ay + h[2] * p2[1] + h[3] * by]); }
  }
  return out;
}
const slow = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (lerp(noise(i, s), noise(i + 1, s), u) - 0.5) * 2; };

/** The path of the pen for a text. size: height of a capital, about, in px (the small letters are 0.52 of it). w: where the line ends (the text is broken there). lead: from line to line, in sizes. x, y: where the first line stands (its left end, on the line).
 *  Everything comes back in px. words[i] = { t, x, y, w, h, line, a, b }: its box, and which strokes belong to it (a to b, b not included). */
export function strokes(text, { hand = 'vera', size = 100, w = 1e9, lead = 1.28, x = 0, y = 0, seed = 0, lines: fixed } = {}) {
  const H = typeof hand === 'string' ? HANDS[hand] : { ...HANDS.vera, ...hand }, k = size / 190, tan = Math.tan(H.slant * Math.PI / 180), sd = H.seed + seed * 17, S = [], words = [], wide = t => { let a = 0; for (const c of t) a += ((parse(c) ?? parse('o')).w * H.wide + H.gap); return a; };
  const rows = fixed ?? text.split('\n').flatMap(par => { const out = []; let row = []; for (const t of par.split(/\s+/).filter(Boolean)) { if (row.length && wide([...row, t].join('')) + row.length * H.word > w / k) { out.push(row); row = []; } row.push(t); } out.push(row); return out; });
  let ch = 0;
  rows.forEach((row, line) => { const r = Array.isArray(row) ? row : row.split(' '); let cx = slow(line * 0.7, sd + 5) * 7; const y0 = y + line * lead * size;
    for (const t of r) {
      const a = S.length, x0 = cx, late = []; let run = null; const flush = () => { if (run) { S.push({ q: run }); run = null; } };
      for (let i = 0; i < t.length; i++, ch++) {
        const g = parse(t[i] === '.' && /\d/.test(t[i - 1] || '') && /\d/.test(t[i + 1] || '') ? '0.0' : t[i]) ?? parse('o'), sc = 1 + slow(ch * 1.3, sd + 1) * 0.045, sx = H.wide * (1 + slow(ch * 0.9, sd + 2) * 0.05), dy = slow(cx / 260, sd + 3) * H.drift + (noise(ch, sd + 4) - 0.5) * H.loose, tilt = slow(ch * 0.8, sd + 6) * 0.03;
        const place = (P, si) => P.map(([px, py, c], j) => { const e = H.loose, X = px + (noise(ch * 31 + si * 7 + j, sd) - 0.5) * e * 2, Y = (py > 100 ? 100 + (py - 100) * H.up : py < 0 ? py * H.up : py) + (noise(ch * 29 + si * 5 + j, sd + 9) - 0.5) * e * 2, yy = Y * sc + dy; return [cx + X * sx + yy * (tan + tilt), yy, c]; });
        g.now.forEach((P, si) => { const q = place(P, si); if (run && si === 0) { run[run.length - 1][2] = 0; run.push(...q); } else { flush(); run = q; } if (si < g.now.length - 1) flush(); });
        const next = t[i + 1], low = /[eijmnprtuvwxy]/.test(next || '');
        if (!(g.join && low && noise(ch, sd + 11) < H.join)) flush();
        g.late.forEach((P, si) => late.push(place(P, si + 5))); cx += g.w * sx + H.gap + (noise(ch, sd + 12) - 0.5) * 3;
      }
      flush(); for (const q of late) S.push({ q, late: true }); const wd = { t, line, a, b: S.length }; words.push(wd); wd.x = x + x0 * k; wd.w = (cx - x0) * k; wd.y = y0 - size * 0.98; wd.h = size * 1.05; for (let i = a; i < S.length; i++) S[i].word = words.length - 1; cx += H.word * (1 + (noise(ch, sd + 13) - 0.5) * 0.24);
    } });
  // from letters to ink: the way of the pen in px, and how hard it presses. Down is harder than up, a stroke begins with a small stop and ends in the air.
  S.forEach((s, si) => {
    const y0 = y + words[s.word].line * lead * size, Q = spline(s.q, 5), n = Q.length; let L = 0; const p = []; for (let i = 0; i < n; i++) { const [X, Y] = Q[i], q = Q[Math.max(0, i - 1)], r = Q[Math.min(n - 1, i + 1)]; if (i) L += Math.hypot(X - q[0], Y - q[1]); const dx = r[0] - q[0], dy = r[1] - q[1], d = Math.hypot(dx, dy) || 1; p.push([x + X * k, y0 - Y * k, 0.80 - 0.26 * dy / d, L]); }
    const tot = L || 1; for (const q of p) { const a = q[3], b = tot - a; q[2] = clamp((q[2] + 0.10 * slow(a / 70, sd + si)) * H.press * (1 + 0.22 * Math.exp(-a / 9)) * (tot < 30 ? 1.12 : 1 - 0.5 * Math.exp(-b / 12)), 0.12, 1.25); }
    for (let i = 1; i < p.length - 1; i++) p[i][2] = (p[i - 1][2] + 2 * p[i][2] + p[i + 1][2]) / 4; s.p = p.map(q => [q[0], q[1], q[2]]); s.len = L * k; delete s.q;
  });
  return { S, words, lines: rows.length, w: Math.max(0, ...words.map(q => q.x + q.w)) - x, h: rows.length * lead * size, size, lead };
}
