// More of the world, for the last act: the pool and its thousands of sisters, the stall, the wall, the terms, the test.
import { clamp } from 'kit';
import { art, dice, part, curve } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';
import * as W from './world.js';
import { sow } from './data.js';
import { INK, YOU, LOST, VAULT, DEEP, MONEY, PAPER, GREY } from './world.js';

const box = (x, y, w, h, r = 0) => { const p = new Path2D(); r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h); return p; };
const disc = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; };
const WATER = '#a3d5e8';

// ------------------------------------------------------------------ the pool
/** A swimming pool from above, as an engraver would cut it. word: painted on its floor. */
export const pool = ({ w = 1180, h = 720, k = 1.3, word = '', rim = 46, seed = 1 } = {}) => art(`pool|${w}|${h}|${k}|${word}|${rim}`, w, h, g => {
  const out = box(2, 2, w - 4, h - 4, 66), inn = box(rim, rim, w - 2 * rim, h - 2 * rim, 40), r = dice(seed + 5);
  g.fillStyle = W.stock(g, 'white', seed); g.fill(out); g.save(); g.clip(out); g.strokeStyle = 'rgba(28,48,40,.42)'; g.lineWidth = 2.2; g.beginPath(); for (let x = 90; x < w - 40; x += 78) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = 90; y < h - 40; y += 78) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); g.restore();
  g.fillStyle = W.stock(g, WATER, seed + 1); g.fill(inn); g.save(); g.clip(inn);
  // two rows of tiles along the wall
  g.strokeStyle = 'rgba(28,92,140,.55)'; g.lineWidth = 1.8; for (const m of [12, 24]) g.stroke(box(rim + m, rim + m, w - 2 * rim - 2 * m, h - 2 * rim - 2 * m, 40 - m)); g.lineWidth = 24; g.setLineDash([2, 10]); g.strokeStyle = 'rgba(28,92,140,.42)'; g.stroke(box(rim + 12, rim + 12, w - 2 * rim - 24, h - 2 * rim - 24, 30)); g.setLineDash([]);
  if (word) { W.font(g, { size: h * 0.4, stretch: 'condensed', track: 0.1 }); g.textAlign = 'center'; g.fillStyle = 'rgba(28,92,140,.88)'; g.fillText(word, w / 2 + h * 0.02, h / 2 + h * 0.142); g.textAlign = 'left'; }
  g.strokeStyle = '#1c5c8c'; g.lineCap = 'round'; for (let y = rim + 52; y < h - rim - 30; y += 27) { let x = rim + 34 + r(0, 90); while (x < w - rim - 50) { const L = Math.min(r(44, 170), w - rim - 34 - x); g.globalAlpha = r(0.2, 0.5); g.lineWidth = r(1.6, 3.4); g.beginPath(); for (let u = 0; u <= L; u += 8) { const Y = y + 5 * Math.sin((x + u) / 19 + y * 0.7); u ? g.lineTo(x + u, Y) : g.moveTo(x + u, Y); } g.stroke(); x += L + r(26, 130); } }
  g.globalAlpha = 1; if (word) { g.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 46; i++) { const x = r(w * 0.2, w * 0.8), y = r(h * 0.32, h * 0.68), L = r(30, 90); g.lineWidth = r(2, 4); g.beginPath(); for (let u = 0; u <= L; u += 8) { const Y = y + 4 * Math.sin((x + u) / 17 + y); u ? g.lineTo(x + u, Y) : g.moveTo(x, Y); } g.stroke(); } }
  // the shade that the rim throws on the water
  const sh = new Path2D(); sh.rect(0, 0, w, h); sh.addPath(box(rim, rim, w - 2 * rim, h - 2 * rim, 40), new DOMMatrix().translate(16, 20)); g.fillStyle = 'rgba(16,52,82,.24)'; g.fill(sh, 'evenodd'); g.restore();
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke(inn); g.stroke(out);
  // a ladder at the right end
  const L = [w - rim - 92, h * 0.5]; g.save(); g.translate(...L); for (const y of [-52, 52]) { g.fillStyle = 'rgba(16,40,60,.3)'; g.fill(box(2, y + 4, 130, 13, 6)); const q = g.createLinearGradient(0, y - 7, 0, y + 7); q.addColorStop(0, '#fbe9b8'); q.addColorStop(1, '#8a5f14'); g.fillStyle = q; g.fill(box(0, y - 7, 130, 14, 7)); g.strokeStyle = 'rgba(50,30,2,.8)'; g.lineWidth = 2.4; g.stroke(box(0, y - 7, 130, 14, 7)); } for (const x of [10, 38]) { g.fillStyle = '#d2a044'; g.fill(box(x, -50, 9, 100, 4)); g.stroke(box(x, -50, 9, 100, 4)); } g.restore();
}, k);
/** The line of floats that parts a pool. */
export const rope = (h, k = 1.5) => art(`rope|${h}|${k}`, 52, h, g => { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(26, 0); g.lineTo(26, h); g.stroke(); const n = Math.round(h / 44), p = h / n; for (let i = 0; i < n; i++) { const y = (i + 0.5) * p; g.fillStyle = i % 2 ? PAPER : LOST; const b = box(7, y - p * 0.36, 38, p * 0.72, 12); g.fill(b); W.hatch(g, b, [7, y - p, 45, y + p], { gap: 5, a: 0, lw: 1.2, alpha: 0.3 }); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(b); } }, k);
/** Many small discs in one go. Each item tells where it is: t => null | { x, y, kind: 0 coin or 1 token, kx, h, r, cut }. cut: only this much of it, from below. */
export function discs(d, items, { R = 30, from, to, z = 5, step = 2, sign, hue = YOU } = {}) {
  return d.draw((g, t) => { const C = W.coin({ R: 60, k: 1.2 }), T = W.token({ k: 0.75, hue }); for (const f of items) { const q = f(t); if (!q) continue; const { x, y, kind = 0, kx = 1, h = 0, r = 0, cut = 1 } = q, a = kind ? T : C, S = R * 2 * (1 + h / 520), s = S * (kind ? 254 / 248 : 128 / 120); if (kx < 0.02) continue;
    g.fillStyle = 'rgba(20,34,28,.3)'; g.beginPath(); g.ellipse(x + 3 + h * 0.3, y + 5 + h * 0.55, S / 2 * kx, S / 2, 0, 0, 7); if (cut >= 1) g.fill(); g.save(); g.translate(x, y); if (r) g.rotate(r * Math.PI / 180); g.scale(kx, 1); if (cut < 1) { g.beginPath(); g.rect(-S, S / 2 - S * cut, 2 * S, S * cut + 1); g.clip(); } g.drawImage(a.c, -s / 2, -s / 2, s, s); if (cut < 1) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-S / 2, S / 2 - S * cut + 1); g.lineTo(S / 2, S / 2 - S * cut + 1); g.stroke(); } g.restore(); } }, { z, from, to, step, sign });
}
/** n places inside a rectangle, evenly, like things that float apart. */
export const afloat = (n, x, y, w, h, seed = 1) => { const r = dice(seed * 17 + 3), c = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / c), o = []; for (let i = 0; i < n; i++) { const j = Math.floor(i / c), m = j === rows - 1 ? n - c * (rows - 1) : c, u = i - j * c, px = w / m, py = h / rows; o.push([x + (u + 0.5) * px + (j % 2 ? 0.16 : -0.16) * px * (m === c ? 1 : 0) + r(-0.1, 0.1) * px, y + (j + 0.5) * py + r(-0.1, 0.1) * py]); } return o; };

// ------------------------------------------------------------------ 5,484 pools from the air: 78 of them hold 81 percent
export const FIELD = { w: 1860, h: 900, big: [82, 55], small: [4.8, 3.2] };
export const fieldOf = () => { const r = dice(21), big = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 13; i++) big.push([FIELD.w / 2 + (i - 6) * 116 + (j % 2 ? 22 : -22) + r(-9, 9), FIELD.h / 2 + (j - 2.5) * 94 + r(-7, 7), r(-9, 9)]); const small = sow(5484 - big.length, FIELD.w, FIELD.h, (x, y) => !big.some(b => Math.abs(b[0] - x) < 49 && Math.abs(b[1] - y) < 36)); return { big, small }; };
/** gold: how much of the water of big pool i has turned to money. */
export function paintField(g, F, X, Y, sc, view, gold) {
  const [w, h] = FIELD.big, [u, v] = FIELD.small; g.translate(X - FIELD.w / 2, Y - FIELD.h / 2); const s = new Path2D(), e = new Path2D(); for (const [x, y] of F.small) { if (Math.abs(x - view[0]) > view[2] || Math.abs(y - view[1]) > view[3]) continue; s.rect(x - u / 2, y - v / 2, u, v); if (sc > 2) e.rect(x - u / 2, y - v / 2, u, v); } g.fillStyle = '#2b7fae'; g.fill(s); if (sc > 2) { g.strokeStyle = PAPER; g.lineWidth = 0.5; g.stroke(e); }
  F.big.forEach(([x, y, a], i) => { if (Math.abs(x - view[0]) > view[2] + 60 || Math.abs(y - view[1]) > view[3] + 60) return; const p = gold(i); g.save(); g.translate(x, y); g.rotate(a * Math.PI / 180); g.fillStyle = 'rgba(20,34,28,.25)'; g.fill(box(-w / 2 + 2, -h / 2 + 4, w + 4, h + 4, 9)); g.fillStyle = PAPER; g.fill(box(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 9)); g.fillStyle = '#7fc0dc'; const q = box(-w / 2, -h / 2, w, h, 7); g.fill(q); W.hatch(g, q, [-w / 2, -h / 2, w / 2, h / 2], { gap: 6, a: 0, lw: 1.3, color: YOU, alpha: 0.45 }); if (p > 0) { g.save(); g.clip(q); g.fillStyle = '#dba93e'; g.fillRect(-w / 2, h / 2 - h * p, w, h * p); g.fillStyle = '#f6dd9c'; g.strokeStyle = '#8a5f14'; g.lineWidth = 1; for (let k = 0; k < 28; k++) { const cx = -w / 2 + 6 + (k % 7) * 11.7 + (Math.floor(k / 7) % 2) * 5, cy = h / 2 - 7 - Math.floor(k / 7) * 13.6; if (cy < h / 2 - h * p) continue; g.beginPath(); g.arc(cx, cy, 5.2, 0, 7); g.fill(); g.stroke(); } g.restore(); } g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(q); g.restore(); });
}

// ------------------------------------------------------------------ paper that is torn across
/** A sheet, torn at x into a left and a right half. */
export const rip = (key, a, at, k = 1) => [0, 1].map(side => art(`rip|${key}|${side}|${at}`, a.w, a.h, g => { const n = 9, X = i => at + (i % 2 ? 15 : -13) + (i % 3) * 5; g.beginPath(); g.moveTo(side ? a.w : 0, 0); for (let i = 0; i <= n; i++) g.lineTo(X(i), a.h * i / n); g.lineTo(side ? a.w : 0, a.h); g.closePath(); g.save(); g.clip(); g.drawImage(a.c, 0, 0, a.w, a.h); g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= n; i++) { const x = X(i) + (side ? 2 : -2), y = a.h * i / n; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }, k));
/** Your tray: a blue board with a rim. */
export const tray = ({ w = 430, h = 430, k = 1.4, hue = YOU } = {}) => art(`tray|${w}|${h}|${k}|${hue}`, w, h, g => { const p = box(2, 2, w - 4, h - 4, 30), q = box(24, 24, w - 48, h - 48, 16); g.fillStyle = W.stock(g, hue, 1); g.fill(p); g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.stroke(box(4, 4, w - 8, h - 8, 28)); g.restore(); g.fillStyle = 'rgba(8,24,40,.2)'; g.fill(q); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke(q); g.strokeStyle = 'rgba(8,24,40,.6)'; g.lineWidth = 3; g.stroke(p); }, k);

// ------------------------------------------------------------------ the counter with nobody behind it
export const chair = (seed = 1, k = 1.3) => art(`chair|${seed % 3}|${k}`, 220, 210, g => { const s = box(24, 60, 172, 138, 26), b = box(12, 14, 196, 44, 20), c = ['#b9d2dc', '#cfe0d4', '#ecd98e'][seed % 3]; for (const [p, q] of [[s, [24, 60, 196, 198]], [b, [12, 14, 208, 58]]]) { g.fillStyle = W.stock(g, c, seed); g.fill(p); W.hatch(g, p, q, { gap: 8, a: 90, lw: 1.5, alpha: 0.35 }); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(p); } g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.stroke(box(38, 74, 144, 110, 18)); }, k);
export const counter = (w = 3400, h = 380, k = 0.9) => art(`counter|${w}|${h}|${k}`, w, h, g => { const p = box(2, 2, w - 4, h - 4, 18); g.fillStyle = W.stock(g, 'manila', 2); g.fill(p); W.hatch(g, p, [0, 0, w, h], { gap: 15, a: 1.2, lw: 1.6, color: '#7c5410', alpha: 0.3 }); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.stroke(box(12, 12, w - 24, h - 24, 12)); g.strokeStyle = '#4a3206'; g.lineWidth = 6; g.stroke(p); }, k);

// ------------------------------------------------------------------ the stall
/** A striped awning, seen from above, with a scalloped edge in front. */
export const awning = ({ w = 1800, h = 420, k = 1.1, hue = VAULT } = {}) => art(`awning|${w}|${h}|${k}|${hue}`, w, h, g => { const n = 15, p = w / n, P = new Path2D(); P.moveTo(2, 2); P.lineTo(w - 2, 2); P.lineTo(w - 2, h - 62); for (let i = n - 1; i >= 0; i--) P.arc((i + 0.5) * p, h - 62, p / 2 - 1, 0, Math.PI); P.closePath(); g.fillStyle = W.stock(g, 'white', 3); g.fill(P); g.save(); g.clip(P); for (let i = 0; i < n; i += 2) { g.fillStyle = W.stock(g, hue, i); g.fillRect(i * p, 0, p, h); } g.fillStyle = 'rgba(16,40,28,.2)'; g.fillRect(0, h - 74, w, 12); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, 0, w, 40); g.restore(); W.hatch(g, P, [0, 0, w, h], { gap: 9, a: 90, lw: 1.3, alpha: 0.16 }); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(P); }, k);
/** What is engraved on the other tokens of the market: six trades, no company. Apple said no to this market, so there is no apple here. */
const TRADE = {
  gear: () => { const p = new Path2D(), n = 9; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, q = 2 * Math.PI / n, P = (r, f) => [Math.cos(a + q * f) * r, Math.sin(a + q * f) * r]; for (const [r, f] of [[40, -0.3], [55, -0.2], [55, 0.2], [40, 0.3]]) i || r !== 40 || f > 0 ? p.lineTo(...P(r, f)) : p.moveTo(...P(r, f)); } p.closePath(); p.moveTo(17, 0); p.arc(0, 0, 17, 0, 7); return [p]; },
  cup: () => [new Path2D('M-46,-18 L-39,30 Q-37,42 -25,42 L13,42 Q25,42 27,30 L34,-18 Z'), new Path2D('M33,-8 C60,-12 60,26 28,24 M-24,-30 C-34,-40 -14,-46 -24,-56 M-4,-30 C-14,-40 6,-46 -4,-56 M16,-30 C6,-40 26,-46 16,-56')],
  umbrella: () => [new Path2D('M-56,6 A56,54 0 0 1 56,6 Q46,-8 37,6 Q28,-8 18,6 Q9,-8 0,6 Q-9,-8 -18,6 Q-28,-8 -37,6 Q-46,-8 -56,6 Z'), new Path2D('M0,-58 L0,-48 M0,6 L0,42 Q0,54 12,54 Q24,54 24,42')],
  anchor: () => [new Path2D('M-52,8 L-34,2 L-32,20 Q-22,36 -6,38 L-6,-14 L-24,-14 L-24,-26 L-6,-26 L-6,-34 L6,-34 L6,-26 L24,-26 L24,-14 L6,-14 L6,38 Q22,36 32,20 L34,2 L52,8 Q44,50 0,56 Q-44,50 -52,8 Z'), new Path2D('M11,-45 A11,11 0 1 1 -11,-45 A11,11 0 1 1 11,-45')],
  bulb: () => [new Path2D('M-15,26 Q-16,14 -26,4 A35,35 0 1 1 26,4 Q16,14 15,26 Z'), new Path2D('M-14,35 L14,35 M-14,44 L14,44 M-7,53 L7,53 M-9,24 L-12,-6 L0,4 L12,-6 L9,24')],
  leaf: () => [new Path2D('M-46,44 C-56,-10 -14,-54 52,-52 C54,12 12,56 -46,44 Z'), new Path2D('M-56,56 C-30,24 0,-6 34,-36 M-22,18 L-26,-14 M-22,18 L10,24 M2,-6 L0,-32 M2,-6 L30,-2')],
};
export const trade = (name, { k = 1, hue = YOU } = {}) => art(`trade|${name}|${k}|${hue}`, W.TOK, W.TOK, g => {
  const c = W.TOK / 2, R = A.DISC, D = disc(c, c, R); g.drawImage(A.token(k).c, 0, 0, W.TOK, W.TOK); const [p, q] = TRADE[name]();
  g.save(); g.translate(c, c); g.fillStyle = '#fbfdf9'; g.fill(disc(0, 0, R * 0.705)); g.save(); g.clip(disc(0, 0, R * 0.7)); g.strokeStyle = 'rgba(47,127,85,.6)'; g.lineWidth = 0.9; for (let y = -R; y < R; y += 5.2) { g.beginPath(); g.moveTo(-R, y); g.lineTo(R, y); g.stroke(); } g.restore();
  g.scale(1.12, 1.12); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#fbfdf9'; g.lineWidth = 13; g.stroke(p); if (q) g.stroke(q); g.fillStyle = '#ccd5cf'; g.fill(p, 'evenodd'); g.save(); g.clip(p, 'evenodd'); g.strokeStyle = 'rgba(20,24,26,.75)'; g.lineWidth = 2; for (let y = -60; y < 60; y += 4.6) { g.beginPath(); g.moveTo(-60, y); g.quadraticCurveTo(0, y + 7, 60, y); g.stroke(); } g.restore(); g.strokeStyle = INK; g.lineWidth = 5.4; g.stroke(p); if (q) g.stroke(q); g.restore();
  if (hue !== VAULT) { g.save(); g.clip(D); g.globalCompositeOperation = 'color'; g.fillStyle = hue; g.fill(disc(c, c, R + 1)); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.12; g.fill(D); g.restore(); }
}, k);
/** A crate with tokens of one colour and one trade. */
export const crate = (i, k = 1.3) => art(`crate|${i}|${k}`, 400, 300, g => { const p = box(3, 3, 394, 294, 10), hue = [YOU, VAULT, '#8a5f14', '#7a3b6a'][i % 4]; g.fillStyle = W.stock(g, 'manila', i); g.fill(p); W.hatch(g, p, [0, 0, 400, 300], { gap: 12, a: 0, lw: 1.8, color: '#7c5410', alpha: 0.4 }); g.fillStyle = 'rgba(60,38,4,.18)'; g.fill(box(20, 20, 360, 260, 6)); g.strokeStyle = '#4a3206'; g.lineWidth = 5; g.stroke(p); g.lineWidth = 3; g.stroke(box(20, 20, 360, 260, 6)); const T = trade(['gear', 'cup', 'umbrella', 'anchor', 'bulb', 'leaf'][(i * 5 + (i > 5 ? 3 : 0)) % 6], { k: 1, hue }), r = dice(i * 9 + 2); for (let j = 0; j < 12; j++) { const x = 72 + (j % 4) * 85 + r(-6, 6), y = 68 + Math.floor(j / 4) * 80 + r(-5, 5); g.fillStyle = 'rgba(30,20,4,.3)'; g.fill(disc(x + 3, y + 6, 46)); g.save(); g.translate(x, y); g.rotate(r(-0.6, 0.6)); g.drawImage(T.c, -47, -47, 94, 94); g.restore(); } }, k);
/** An in-tray of brass wire with a paper label. */
export const intray = ({ k = 1.3 } = {}) => art('intray|' + k, 980, 640, g => { const p = box(8, 8, 964, 624, 34); g.fillStyle = 'rgba(28,48,40,.12)'; g.fill(p); g.lineWidth = 3; g.strokeStyle = 'rgba(124,84,16,.75)'; g.beginPath(); for (let x = 60; x < 960; x += 52) { g.moveTo(x, 14); g.lineTo(x, 626); } for (let y = 60; y < 620; y += 52) { g.moveTo(14, y); g.lineTo(966, y); } g.stroke(); for (const [c, l] of [['#6d4a0c', 20], ['#d9a94a', 13], ['#fbe9b8', 4]]) { g.strokeStyle = c; g.lineWidth = l; g.stroke(box(12, 12, 956, 616, 34)); } }, k);
/** A dollar that moves as a token. */
export const dollarToken = ({ k = 2 } = {}) => art('dollartoken|' + k, W.TOK, W.TOK, g => { const a = W.token({ k, hue: MONEY }); g.drawImage(a.c, 0, 0, W.TOK, W.TOK); const c = W.TOK / 2; g.fillStyle = '#fdf4d8'; g.fill(disc(c, c, 82)); g.strokeStyle = '#7c5410'; g.lineWidth = 3; g.stroke(disc(c, c, 82)); A.typeOn(g, '$', c - 43, c + 50, 142, { seed: 4, color: '#7c5410' }); }, k);
/** A form with a question that nobody has answered. */
export const reason = ({ k = 1.5 } = {}) => art('reason|' + k, 900, 760, g => { const p = box(2, 2, 896, 756); g.fillStyle = W.stock(g, 'white', 6); g.fill(p); g.strokeStyle = 'rgba(28,48,40,.35)'; g.lineWidth = 3; g.stroke(p); g.fillStyle = YOU; g.fillRect(60, 180, 780, 7); W.font(g, { size: 104, stretch: 'condensed', track: 0.01 }); g.fillStyle = INK; g.fillText('REASON, IN PUBLIC', 60, 146, 780); g.strokeStyle = W.LINE; g.lineWidth = 3; for (let y = 290; y < 700; y += 92) { g.beginPath(); g.moveTo(60, y); g.lineTo(840, y); g.stroke(); } }, k);

// ------------------------------------------------------------------ the wall
/** A wall with a name on it: the strip from the top line of the register, as long as a street. gap: the hatch in it. */
export const wallHalf = (w, h, side, { k = 1.2, hue = VAULT } = {}) => art(`wallhalf|${w}|${h}|${side}|${k}`, w, h, g => { const p = box(0, 2, w, h - 4); g.fillStyle = W.stock(g, hue, 1 + side); g.fill(p); g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 14); g.lineTo(w, 14); g.moveTo(0, h - 14); g.lineTo(w, h - 14); g.stroke(); g.strokeStyle = 'rgba(12,40,26,.4)'; g.lineWidth = 3; g.beginPath(); for (let j = 0; j < 3; j++) { const y = 14 + (j + 1) * (h - 28) / 3; if (j < 2) { g.moveTo(0, y); g.lineTo(w, y); } for (let x = (j % 2 ? 60 : 130); x < w; x += 150) { g.moveTo(x, y - (h - 28) / 3); g.lineTo(x, y); } } g.stroke(); g.restore(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(p); }, k);
export const hatchDoor = (w, h, k = 1.4) => art(`hatchdoor|${w}|${h}`, w, h, g => { const p = box(3, 3, w - 6, h - 6, 8); g.fillStyle = W.stock(g, '#ecd98e', 3); g.fill(p); W.hatch(g, p, [0, 0, w, h], { gap: 11, a: 90, lw: 1.6, color: '#7c5410', alpha: 0.35 }); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(p); g.lineWidth = 3; g.stroke(box(18, 18, w - 36, h - 36, 6)); g.fillStyle = '#c9983c'; g.fill(disc(w - 46, h / 2, 17)); g.stroke(disc(w - 46, h / 2, 17)); }, k);

// ------------------------------------------------------------------ the terms, and our test
/** A page of small print. The lines say nothing: they are only lines. */
export const smallPrint = (seed = 1, { w = 900, h = 1180, k = 1.1, head = '', size = 15, tint = 'white' } = {}) => art(`print|${seed}|${w}|${h}|${k}|${head}|${size}`, w, h, g => { const r = dice(seed * 29 + 3), p = box(2, 2, w - 4, h - 4); g.fillStyle = W.stock(g, tint, seed); g.fill(p); g.strokeStyle = 'rgba(28,48,40,.35)'; g.lineWidth = 2.6; g.stroke(p); const m = w * 0.09; let y = m * 1.1; if (head) { W.font(g, { size: w * 0.1, stretch: 'condensed', track: 0.02 }); g.fillStyle = INK; g.fillText(head, m, y + w * 0.055); y += w * 0.12; } g.fillStyle = '#39443f'; while (y < h - m) { const last = r() < 0.17, L = (w - 2 * m) * (last ? r(0.3, 0.8) : 1); let x = m; while (x < m + L - size) { const a = Math.min(size * r(1.2, 4.6), m + L - x); g.globalAlpha = r(0.5, 0.78); g.fillRect(x, y, a, size * 0.42); x += a + size * 0.5; } g.globalAlpha = 1; y += size * (last ? 2.5 : 1.45); } }, k);
/** The strip in which one looks for a word. */
export const finder = (w = 1180, { k = 1.6, h = 150 } = {}) => art(`finder|${w}|${k}`, w, h, g => { const p = box(3, 3, w - 6, h - 6, h / 2); g.fillStyle = W.stock(g, 'white', 2); g.fill(p); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(p); g.lineWidth = 9; g.strokeStyle = YOU; g.stroke(disc(84, 66, 27)); g.lineCap = 'round'; g.beginPath(); g.moveTo(104, 88); g.lineTo(126, 112); g.stroke(); }, k);
/** The sheet with the four questions: four ruled rows and nothing on them yet. */
export const QUIZ = { w: 1500, h: 800, word: [84, 268], q: 420, lead: 112 };
/** One of the four questions: a card, blank, or with its question mark while it lies face down. */
export const quizCard = (back = false, seed = 1, { k = 1.5 } = {}) => art(`quiz|${back}|${seed}|${k}`, QUIZ.w, QUIZ.h, g => { const { w, h } = QUIZ, p = box(2, 2, w - 4, h - 4, 10); g.fillStyle = W.stock(g, back ? '#dfe9f0' : 'white', seed); g.fill(p); g.strokeStyle = 'rgba(28,48,40,.4)'; g.lineWidth = 3; g.stroke(p); g.lineWidth = back ? 5 : 3; g.strokeStyle = back ? YOU : W.LINE; if (back) { g.stroke(box(34, 34, w - 68, h - 68, 6)); g.lineWidth = 1.6; g.stroke(box(48, 48, w - 96, h - 96, 4)); A.typeOn(g, '?', w / 2 - 156, h / 2 + 170, 520, { seed: 4 + seed, color: LOST }); } else for (let y = 314; y < h - 40; y += 112) { g.beginPath(); g.moveTo(24, y); g.lineTo(w - 24, y); g.stroke(); } }, k);
/** A big tick, drawn by p. */
export function check(g, x, y, s, p, hue = VAULT) { if (p <= 0) return; const c = part(curve([[x - s, y], [x - s * 0.35, y + s * 0.62], [x + s * 0.2, y - s * 0.1], [x + s, y - s * 0.95]], 6), 0, p); g.save(); g.strokeStyle = hue; g.lineWidth = s * 0.34; g.lineCap = g.lineJoin = 'round'; g.beginPath(); c.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); g.restore(); }

// ------------------------------------------------------------------ a weekend
export const weekend = ({ k = 1.4 } = {}) => art('weekend|' + k, 1760, 560, g => { const D = ['FRIDAY', 'SATURDAY', 'SUNDAY', 'MONDAY'], w = 440; D.forEach((n, i) => { const off = i === 1 || i === 2, p = box(i * w + 3, 3, w - 6, 554); g.fillStyle = W.stock(g, off ? '#f0b7aa' : 'white', i); g.fill(p); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(p); g.fillStyle = off ? LOST : DEEP; g.fillRect(i * w + 3, 3, w - 6, 104); W.font(g, { size: 70, stretch: 'condensed', track: 0.03 }); g.fillStyle = PAPER; g.textAlign = 'center'; g.fillText(n, (i + 0.5) * w, 80); g.textAlign = 'left'; }); }, k);
export { clamp, GREY };

// ------------------------------------------------------------------ the judge
/** A judge's gavel, turned from pale wood: it lies on its side, and the handle runs out to the right. */
export const gavel = ({ k = 1.6 } = {}) => art(`gavel|${k}`, 1060, 460, g => {
  const wood = '#edcb87', dark = '#5b430f', edge = (p, w = 5) => { g.strokeStyle = '#3a2b0a'; g.lineWidth = w; g.stroke(p); }, turned = (p, b, a) => { g.fillStyle = W.stock(g, wood, 4); g.fill(p); W.hatch(g, p, b, { gap: 9, a, lw: 2, color: dark, alpha: 0.34 }); };
  // the handle: thin at the head, thicker where the hand is
  const h = new Path2D('M300,206 C470,214 560,200 700,186 C840,172 1000,170 1040,196 C1056,210 1056,250 1040,264 C1000,290 840,288 700,274 C560,260 470,246 300,254 Z'); turned(h, [300, 160, 1060, 300], 2); g.save(); g.clip(h); g.fillStyle = 'rgba(58,43,10,.26)'; g.fillRect(300, 238, 760, 70); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(300, 190, 760, 16); g.restore(); edge(h);
  // the head: a barrel with two rings and two striking faces
  const body = new Path2D('M92,40 C140,26 252,26 300,40 C322,150 322,310 300,420 C252,434 140,434 92,420 C70,310 70,150 92,40 Z'); turned(body, [60, 20, 330, 440], 90); g.save(); g.clip(body); const q = g.createLinearGradient(70, 0, 322, 0); q.addColorStop(0, 'rgba(255,255,255,.45)'); q.addColorStop(0.35, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(58,43,10,.42)'); g.fillStyle = q; g.fillRect(60, 20, 270, 420);
  for (const [y, hh, c] of [[96, 26, '#c9983c'], [338, 26, '#c9983c']]) { g.fillStyle = c; g.fillRect(60, y, 270, hh); g.strokeStyle = '#3a2b0a'; g.lineWidth = 3.4; g.strokeRect(50, y, 290, hh); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(96, y + 4, 60, hh - 8); } g.strokeStyle = 'rgba(58,43,10,.6)'; g.lineWidth = 3; for (const y of [70, 152, 308, 390]) { g.beginPath(); g.moveTo(60, y); g.quadraticCurveTo(196, y + (y < 230 ? -12 : 12), 332, y); g.stroke(); } g.restore(); edge(body, 6);
}, k);

// ------------------------------------------------------------------ the terms and the law
/** Rows of print that nobody reads, between y0 and y1. */
const rows = (g, r, m, w, y0, y1, size, alpha = 1) => { let y = y0; g.fillStyle = '#39443f'; while (y < y1) { const last = r() < 0.17, L = (w - 2 * m) * (last ? r(0.3, 0.8) : 1); let x = m; while (x < m + L - size) { const a = Math.min(size * r(1.2, 4.6), m + L - x); g.globalAlpha = r(0.5, 0.78) * alpha; g.fillRect(x, y, a, size * 0.42); x += a + size * 0.5; } g.globalAlpha = 1; y += size * (last ? 2.5 : 1.45); } };
/** A long page of small print with one sentence on it that can be read. Works with W.read and W.mark like a quotation sheet.
 *  y: top of the sentence. title: large, at the head of the page. head: right above the sentence. gutter: it is the right-hand page of a book. */
export function textPage(key, text, { w, h, y, size, padX, k = 1.2, title = '', head = '', headSize = 64, bars = 24, faint = 0.6, gutter = false, seed = 1, lead = 1.34 } = {}) {
  const T = W.setLines(text, { size, width: w - 2 * padX, lead }), at = [padX, y + size * 0.78], a = art(`textpage|${key}|${k}`, w, h, g => {
    const r = dice(seed * 31 + 7), p = box(2, 2, w - 4, h - 4, 4); g.fillStyle = W.stock(g, 'white', seed); g.fill(p); g.strokeStyle = 'rgba(28,48,40,.35)'; g.lineWidth = 2.6; g.stroke(p); let top = padX * 0.9;
    if (title) { W.font(g, { size: 210, stretch: 'condensed', track: 0.02 }); g.fillStyle = INK; g.fillText(title, padX, 260); top = 350; }
    rows(g, r, padX, w, top, y - (head ? headSize * 2.1 : size * 0.55), bars, faint); rows(g, r, padX, w, y + T.h + size * 0.55, h - padX, bars, faint);
    if (head) { g.font = `700 ${headSize}px "Schola"`; g.letterSpacing = '0px'; g.fontStretch = 'normal'; g.fillStyle = INK; g.fillText(head, padX, y - headSize * 0.62); }
    g.font = `italic 400 ${size}px "Schola"`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; g.fillStyle = INK; for (const q of T.words) g.fillText(q.w, at[0] + q.x, at[1] + q.y);
    if (gutter) { const v = g.createLinearGradient(0, 0, 90, 0); v.addColorStop(0, 'rgba(28,48,40,.42)'); v.addColorStop(0.35, 'rgba(28,48,40,.14)'); v.addColorStop(1, 'rgba(28,48,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 90, h); }
  }, k); return Object.assign(a, { T, at });
}
/** The law book: slate cloth, gilt letters. LAW.words: where they stand, for the machine that checks what is readable. */
export const LAW = { w: 1180, h: 1500, cx: 630, words: [['UNIFORM', 256, 168], ['COMMERCIAL CODE', 376, 91], ['UNITED STATES', 1368, 74]] };
const cloth = (g, P, w, h) => { g.fillStyle = W.stock(g, '#26343c', 3); g.fill(P); W.hatch(g, P, [0, 0, w, h], { gap: 4, a: 45, lw: 1, color: '#ffffff', alpha: 0.06 }); W.hatch(g, P, [0, 0, w, h], { gap: 4, a: -45, lw: 1, color: '#000000', alpha: 0.12 }); g.strokeStyle = 'rgba(8,16,20,.6)'; g.lineWidth = 3; g.stroke(P); };
export const lawCover = ({ k = 1 } = {}) => art(`lawcover|${k}`, LAW.w, LAW.h, g => {
  const { w, h, cx } = LAW, P = box(2, 2, w - 4, h - 4, 14), gold = '#dfb45c'; cloth(g, P, w, h);
  const q = g.createLinearGradient(0, 0, 118, 0); q.addColorStop(0, 'rgba(0,0,0,.4)'); q.addColorStop(0.45, 'rgba(255,255,255,.14)'); q.addColorStop(0.82, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(3, 3, 118, h - 6);
  g.strokeStyle = gold; g.lineWidth = 8; g.stroke(box(150, 70, w - 220, h - 140, 8)); g.lineWidth = 2.6; g.stroke(box(170, 90, w - 260, h - 180, 4));
  g.textAlign = 'center'; const gilt = (t, y) => { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(t, cx + 3, y + 5); g.fillStyle = gold; g.fillText(t, cx, y); };
  LAW.words.forEach(([t, y, size]) => { W.font(g, { size, stretch: 'condensed', track: 0.03 }); gilt(t, y); }); g.letterSpacing = '0px'; g.fontStretch = 'normal'; g.font = '700 780px "Schola"'; gilt('\u00a7', 1070); g.textAlign = 'left';
}, k);
/** A board of the same cloth: the inside of the cover with its white end paper, or the book that a page lies in. */
export const lawBoard = (w, h, { k = 1, paper = 0, round = 10 } = {}) => art(`lawboard|${w}|${h}|${k}|${paper}|${round}`, w, h, g => { cloth(g, box(2, 2, w - 4, h - 4, round), w, h); if (paper) { g.fillStyle = W.stock(g, 'cool', 5); g.fill(box(paper, paper, w - paper, h - 2 * paper)); const v = g.createLinearGradient(w - 90, 0, w, 0); v.addColorStop(0, 'rgba(28,48,40,0)'); v.addColorStop(1, 'rgba(28,48,40,.4)'); g.fillStyle = v; g.fillRect(w - 90, paper, 90, h - 2 * paper); } }, k);

/** A reading glass that enlarges: what lies under the lens is drawn again, m times as large, inside the ring. gl: a piece made of W.glass(). under: the pieces below it, lowest first. */
export function enlarge(gl, under, { m = 1.35, ground = '#ffe995' } = {}) {
  const c = 280, R = 234; gl.after = (g, t) => {
    const back = gl.matrix(t).inverse(), [X, Y] = gl.spot(c, c, t), put = q => g.transform(q.a, q.b, q.c, q.d, q.e, q.f);
    g.save(); g.clip(disc(c, c, R)); put(back); g.translate(X, Y); g.scale(m, m); g.translate(-X, -Y); g.fillStyle = W.stock(g, ground, 1); g.fillRect(X - 420, Y - 420, 840, 840);
    for (const p of under) if (p.live(t)) { const a = p.art(t); g.save(); put(p.matrix(t)); g.fillStyle = 'rgba(40,44,30,.3)'; if (p.thick) g.fillRect(14, 18, a.w, p.solid ? a.h : 0); g.drawImage(a.c, 0, 0, a.w, a.h); g.restore(); }
    g.restore(); g.lineCap = 'round'; g.strokeStyle = 'rgba(28,48,40,.28)'; g.lineWidth = 9; g.stroke(disc(c, c, R - 3)); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 200, 3.5, 4.4); g.stroke();
  };
  return gl;
}
