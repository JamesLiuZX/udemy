// The master picture of this lecture: ten doors in a row, one for every step of the agent, seen from the front.
// The same hundred tickets walk from door to door. Every opening holds exactly a hundred of them, five to a row, so an open door is
// also a gauge: blue is still right, red has gone wrong, and the red comes down like a blind. Nothing here is drawn by eye: the
// numbers come from after(rate, steps), and a hundred tickets means a hundred tickets.
import { HUE, line, poly, plate, box, disc, hatch, slip, prog, clamp, lerp, noise, mix, range } from 'kit/looks/page.js';
import { text, reveal } from 'kit/type.js';

/** The flat tint of a shut door. */
export const FACE = '#e4eaf1';
export const D = { w: 138, h: 420, top: 330, floor: 750, pitch: 168 };
export const LEFT = k => 135 + (k - 1) * D.pitch, MID = k => LEFT(k) + D.w / 2, DOORS = range(1, 11);
/** Whole tickets out of a hundred that are still right after n steps at this rate. */
export const after = (rate, n) => Math.round(100 * rate ** n);
export const LEVEL = range(0, 11).map(n => after(0.95, n));                    // 100, 95, 90, 86, 81, 77, 74, 70, 66, 63, 60
/** The door at which ticket j goes wrong. 99: never. Ticket 0 is the first at the top of the stack. */
export const FALL = range(0, 100).map(j => { for (let k = 1; k <= 10; k++) if (j < 100 - LEVEL[k]) return k; return 99; });
export const SLIP = [22.5, 16.5], cell = (k, j) => [LEFT(k) + 1.5 + 27 * (j % 5 + 0.5), D.top + 21 * (Math.floor(j / 5) + 0.5)];
export const STEPS = ['Read the email', 'Find the account', 'Pull the orders', 'Find the charge', 'Look for refunds', 'Decide', 'Send the money', 'Check it arrived', 'Flag fraud', 'Email the customer'];

/** One door. open: 0 shut, 1 swung right round towards us. drawn: 0 to 1 while its black lines are being printed. */
export function door(g, x, { open = 0, drawn = 1, top = D.top, floor = D.floor, w = D.w, ink = HUE.ink, lw = 3 } = {}) {
  if (drawn <= 0) return; const h = floor - top;
  poly(g, [[x - 11, floor], [x - 11, top - 11], [x + w + 11, top - 11], [x + w + 11, floor]], { p: drawn, lw, stroke: ink }); poly(g, [[x - 2, floor], [x - 2, top - 2], [x + w + 2, top - 2], [x + w + 2, floor]], { p: drawn, lw: lw * 0.6, stroke: ink });
  if (drawn > 0.5) box(g, x - 17, top - 27, w + 34, 16, { p: (drawn - 0.5) * 2, fill: HUE.paper, lw, stroke: ink });
  const a = open * 1.71, c = Math.cos(a), d = 24 * Math.sin(a), P = (u, v) => [x + u * w * c, lerp(top, floor, v) + (v - 0.5) * 2 * d * u], q = clamp(drawn * 1.6 - 0.6); if (q <= 0) return;
  const leaf = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]; if (q >= 1) { poly(g, leaf, { close: true, fill: HUE.paper, stroke: null }); plate(g, leaf, mix(FACE, HUE.rule, Math.sin(a) * 0.9)); } poly(g, leaf, { close: true, p: q, lw: lw * 0.85, stroke: ink }); if (q < 1) return;
  if (Math.abs(c) > 0.12) for (const [u0, u1] of [[0.13, 0.45], [0.55, 0.87]]) for (const [v0, v1] of [[0.05, 0.45], [0.57, 0.95]]) poly(g, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], { close: true, lw: lw * 0.5, stroke: ink });
  const k = P(0.91, 0.51); disc(g, k[0], k[1], 6.5, { fill: ink, stroke: null, sx: Math.max(0.35, Math.abs(c)) });
}
/** The floor that all doors stand on: one heavy line and a strip of shade. */
export const floor = (g, p = 1, y = D.floor, x0 = 60, x1 = 1860) => { if (p <= 0) return; const X = lerp(x0, x1, p); hatch(g, x0, y + 3, X - x0, 11, { gap: 8, lw: 1.5 }); line(g, x0, y, X, y, 5); };

/** The hundred on their way. T[k]: when they stand at door k. They leave a pale print at every door that they have passed.
 *  shift(k): how far door k has moved sideways. full(k): 0 the print is pale, 1 it is inked again. from: where they start, (j) => [x, y, scale].
 *  turnAt(k): when the ones that fail at door k turn red, if that is not the moment they arrive. */
export function walk(g, t, T, { shift = () => 0, full = () => 0, from = j => cell(0, j), fly = 0.5, first = 1, last = 10, start = 'right', fall = FALL, show = () => true, turnAt = k => T[k] } = {}) {
  const live = []; for (let j = 0; j < 100; j++) {
    if (!show(j)) continue; const lag = (4 - j % 5) * 0.03 + noise(j, 5) * 0.08; let [x, y, z = 1] = from(j, t), at = first - 1;
    for (let k = first; k <= last; k++) { const t0 = T[k] - fly - 0.17 + lag; if (t < t0) break; const q = prog(t, t0, fly, 'inout'), c = cell(k, j); if (at >= first) ghost(g, at, j, fall, shift, full); x = lerp(x, c[0] + shift(k), q); y = lerp(y, c[1], q) - Math.sin(Math.PI * q) * (10 + 16 * noise(j, k)); z = lerp(z, 1, q); at = k; }
    const f = fall[j], bad = f <= at, turn = f <= last && f >= first ? clamp((t - turnAt(f) + 0.04 - (j - fall.indexOf(f)) * 0.035) / 0.24) : 1; live.push([x, y, z, bad && turn > 0 ? 'wrong' : start, bad ? turn : 0]);
  }
  for (const [x, y, z, kind, turn] of live) slip(g, x, y, SLIP[0] * z, SLIP[1] * z, kind, { turn, from: start });
}
const ghost = (g, k, j, fall, shift, full) => { const c = cell(k, j); slip(g, c[0] + shift(k), c[1], ...SLIP, fall[j] <= k ? 'wrong' : 'right', { ghost: 1 - full(k) }); };
/** The stack that stands in door k, without any walking. */
export const stack = (g, k, { x = 0, ghosted = 0, level = LEVEL[k], shut = false } = {}) => { for (let j = 0; j < 100; j++) { const c = cell(k, j); slip(g, c[0] + x, c[1], ...SLIP, shut ? 'shut' : j < 100 - level ? 'wrong' : 'right', { ghost: ghosted }); } };

/** A small door that is only a gauge: twenty rows of five, so one line is five tickets. level: 0 to 100, open: 0 to 1. */
export function small(g, x, y, w, h, level, { open = 1, drawn = 1, right = HUE.blue, wrong = HUE.red } = {}) {
  if (drawn <= 0) return; if (open > 0) { const cut = y + h * (1 - level / 100) , W = w * open; g.fillStyle = wrong; g.fillRect(x + 2, y, W, cut - y); g.fillStyle = right; g.fillRect(x + 2, cut + 1, W, y + h - cut); g.beginPath(); for (let i = 1; i < 20; i++) { const Y = y + h * i / 20; g.moveTo(x, Y); g.lineTo(x + W + 2, Y); } g.strokeStyle = HUE.paper; g.lineWidth = h > 200 ? 2 : 1.2; g.stroke(); }
  poly(g, [[x - 5, y + h], [x - 5, y - 5], [x + w + 5, y - 5], [x + w + 5, y + h]], { p: drawn, lw: 2.6 }); if (open < 1 && drawn >= 1) { const q = 1 - open; box(g, x + w * open, y, w * q, h, { fill: FACE, lw: 1.8 }); if (q > 0.5) disc(g, x + w - 13, y + h * 0.52, 4.5, { fill: HUE.ink, stroke: null }); }
}
/** The check: an ochre gate that stands between two doors. up: 0 it is down, 1 it is raised. */
export function gate(g, x, { up = 0, drawn = 1, w = 86, top = D.top - 34, bottom = D.floor } = {}) {
  if (drawn <= 0) return; const L = x - w / 2, H = bottom - top, lift = up * (H - 70), c = HUE.ochre; for (const X of [L, L + w]) line(g, X, bottom, X, lerp(bottom, top - 14, drawn), 9, c); if (drawn < 1) return; line(g, L - 14, top, L + w + 14, top, 9, c);
  const y1 = bottom - lift - 8; for (const i of [1, 2, 3]) line(g, L + w * i / 4, top + 4, L + w * i / 4, y1, 4.5, c); for (let y = y1 - 26; y > top + 14; y -= 62) line(g, L, y, L + w, y, 4.5, c); for (const i of [1, 2, 3]) poly(g, [[L + w * i / 4 - 6, y1 - 2], [L + w * i / 4, y1 + 9], [L + w * i / 4 + 6, y1 - 2]], { close: true, fill: c, stroke: null });
}
/** A door seen from its edge, standing on the floor and tipped by an angle: a domino with a knob. face: 1 the whole front, 0 the bare edge. */
export function edge(g, k, { tip = 0, face = 0, tone = FACE } = {}) {
  const w = lerp(30, D.w, face), h = D.h, x = MID(k) - w / 2, px = x + w; g.save(); g.translate(px, D.floor); g.rotate(tip); g.translate(-px, -D.floor); box(g, x, D.top, w, h, { fill: tone, lw: 3.4 });
  if (face > 0.25) for (const [u0, u1] of [[0.13, 0.45], [0.55, 0.87]]) for (const [v0, v1] of [[0.05, 0.45], [0.57, 0.95]]) box(g, x + u0 * w, D.top + v0 * h, (u1 - u0) * w, (v1 - v0) * h, { lw: 1.5 }); else hatch(g, x + 4, D.top + 4, w * 0.36, h - 8, { gap: 8, lw: 1.4 });
  disc(g, lerp(px + 7, x + 0.91 * w, face), D.top + h * 0.51, 6.5, { fill: HUE.ink, stroke: null }); g.restore();
}
/** A curtain on a rail, drawn in folds. It hangs from x0 to x1 and is drawn aside by moving x0. */
export function curtain(g, x0, x1, t, { top = 232, bottom = D.floor - 4, folds = 26 } = {}) {
  const w = x1 - x0, n = folds, X = i => x0 + w * i / n; g.beginPath(); g.moveTo(x0, top); for (let i = 0; i <= n; i++) g.lineTo(X(i), top); for (let i = n; i >= 0; i--) g.lineTo(X(i), bottom - (i % 2 ? 0 : 13)); g.closePath(); g.fillStyle = HUE.panel; g.fill(); g.strokeStyle = HUE.ink; g.lineWidth = 3; g.stroke();
  for (let i = 1; i < n; i++) { const a = X(i), s = (i % 2 ? 1 : -1) * Math.min(9, w / n * 0.35) + Math.sin(t * 2 + i) * 1.6 * (w < 700 ? 1 : 0); g.beginPath(); g.moveTo(a, top); g.bezierCurveTo(a + s, lerp(top, bottom, 0.35), a - s, lerp(top, bottom, 0.7), a, bottom - (i % 2 ? 0 : 13)); g.lineWidth = i % 2 ? 2.6 : 1.4; g.stroke(); }
  line(g, 560, top - 12, 1880, top - 12, 7); for (let i = 0; i <= n; i += 2) disc(g, X(i), top - 10, 8, { lw: 3 });
}
/** A die. face 1 to 6. */
export function die(g, x, y, a, face, r = 0) {
  g.save(); g.translate(x, y); g.rotate(r); box(g, -a / 2, -a / 2, a, a, { fill: HUE.paper, lw: 4 }); hatch(g, -a / 2, a / 2 - 9, a, 9, { gap: 6, lw: 1.3 }); const q = a * 0.26, on = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[face];
  for (const [u, v] of on) disc(g, u * q, v * q, a * 0.085, { fill: HUE.ink, stroke: null }); g.restore();
}

// ------------------------------------------------------------------ the words that belong to the doors
const mid = (s, html, k, y, cls, o) => text(s, html, { x: MID(k) - 84, y, w: 168, align: 'center', cls, ...o });
/** The counts over the doors. at(k): when the number for door k is said. */
export const counts = (s, at, { parent, y = 214, level = LEVEL, doors = DOORS, size = 78, color, mode = 'pop' } = {}) => doors.map(k => { const el = mid(s, String(level[k]), k, y, 't-num', { parent, color, style: `font-size:${size}px;line-height:1` }); if (at) reveal(s, el, at(k), { mode, dur: 0.4 }); return el; });
/** The numbers of the steps under the floor. */
export const numbers = (s, at, { parent, y = 778, doors = DOORS, size = 42 } = {}) => doors.map((k, i) => { const el = mid(s, String(k), k, y, 't-num', { parent, color: 'ink-2', style: `font-weight:400;font-size:${size}px;line-height:1` }); if (at !== undefined) reveal(s, el, s.at(at) + i * 0.05, { mode: 'fade', dur: 0.2 }); return el; });
