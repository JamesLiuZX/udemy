// Drawings of lecture 10.4: a sticking plaster that can be peeled off, the cut under it that opens like an eye, the sheet with eight plasters,
// the fat policy with its spider, and the eight things from earlier lectures (each one copied from the lecture that is named beside it).
// "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1. The small helpers come from lecture 10.3.
import { gsap } from 'gsap';
import { clamp, lerp, noise } from 'kit/core.js';
import { Group, dice } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';
import * as C from '../../shared.js';
import * as P from '../10.3-what-never-to-paste/parts.js';

const { O, rect, disc, box, round, both, eyes, fit, cut, tent, EVER } = P;
export const YEL = '#ffe45c', PALE = '#fff3ad', STICKY = '#f1e3a0', WOOD = '#c98f4a', TINT = '#e6edf6';
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
/** A number that changes in steps: S.to(at, value, dur, ease), S.at(T). */
export const dial = first => { const st = [], S = { first, to: (at, v, dur = 0.4, ease = 'power1.inOut') => { st.push({ t: at, v, d: Math.max(1e-4, dur), e: gsap.parseEase(ease) }); st.sort((a, c) => a.t - c.t); return S; }, at: T => { let q = S.first; for (const s of st) { if (T <= s.t) break; q = lerp(q, s.v, s.e(clamp((T - s.t) / s.d))); } return q; } }; return S; };

// ------------------------------------------------------------------ the plaster
/** What is printed on a plaster: strip, pad, eight dots. pad: its share of the width. */
export function strip(g, { w = 520, h = 58, pad = 0.34, wt = 6, fill = YEL, padFill = 'paper', dots = [-1, 1], ink = 'ink' } = {}) {
  const x = w * pad / 2, e = w / 2 - x; g.solid(round(-w / 2, -h / 2, w, h, h * 0.46), wt, { fill, c: ink }); g.add().solid(box(-x, -h / 2, 2 * x, h), wt * 0.8, { fill: padFill, c: ink });
  for (const s of dots) for (const a of [-1, 1]) for (const c of [-1, 1]) g.dot(s * (x + e * 0.46) + a * Math.min(e * 0.2, h * 0.17), c * h * 0.17, h * 0.05, ink); return g;
}
/** A strip that can be peeled off. .front: what is seen while it sticks; .back: the sticky side (drawn as if it was the front, it is turned over by itself).
 *  a: from which side, in degrees (0 from the right, 90 from below, 180 from the left). peel(at, v, dur): v 0 it sticks, 1 all of it is off. flap(T): where the loose end is, in wall coordinates. */
export class Peel extends Group {
  constructor(board, o, { w, h, a = 0, wt = 8, d } = {}) { super(board, o); const r = a * Math.PI / 180; Object.assign(this, { n: [Math.cos(r), Math.sin(r)], e: Math.abs(Math.cos(r)) * w / 2 + Math.abs(Math.sin(r)) * h / 2, wt, shape: new Path2D(d || round(-w / 2, -h / 2, w, h, h * 0.46)), v: dial(0), end: [Math.cos(r) * w / 2, Math.sin(r) * h / 2] }); this.front = this.add(); this.back = this.add(); }
  peel(at, v, dur = 0.4, ease) { this.v.to(at, v, dur, ease); return this.move(at, {}, dur); }
  fold(T) { return this.e * (1 - 2 * this.v.at(T)); }
  flap(T) { const f = this.fold(T), [x, y] = this.end, q = 2 * (x * this.n[0] + y * this.n[1] - f); return this.world(T, x - q * this.n[0], y - q * this.n[1]); }
  kidsPaint(R, T, M, z) {
    const v = this.v.at(T); if (v <= 0.001) { this.front.paint(R, T, M); return; } const { c } = R, [n, m] = this.n, f = this.fold(T), B = 6000, at = (p, q) => [n * p - m * q, m * p + n * q], keep = new Path2D(); [[f, -B], [f, B], [f - 2 * B, B], [f - 2 * B, -B]].forEach((p, i) => { const [x, y] = at(...p); i ? keep.lineTo(x, y) : keep.moveTo(x, y); }); keep.closePath();
    c.save(); c.setTransform(...M); c.clip(keep); this.front.paint(R, T, M); c.restore();
    const flip = mul(M, [1 - 2 * n * n, -2 * n * m, -2 * n * m, 1 - 2 * m * m, 2 * f * n, 2 * f * m]);
    c.save(); c.setTransform(...M); c.clip(keep); c.setTransform(...mul([1, 0, 0, 1, 9 * z, 13 * z], flip)); c.fillStyle = 'rgba(23,25,30,.13)'; c.fill(this.shape); this.back.paint(R, T, flip);
    c.setTransform(...flip); c.clip(this.shape); c.beginPath(); for (const s of [[f + 1, this.wt * 1.1, 1], [f + this.wt * 2.2, this.wt * 2.6, 0.12]]) { const [x0, y0] = at(s[0], -B), [x1, y1] = at(s[0], B); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = s[1]; c.strokeStyle = `rgba(23,25,30,${s[2]})`; c.stroke(); } c.restore();
  }
}
/** A plaster on the sheet: 520 by 58, or as you say. on: yellow; without it, only its outline is there. */
export const plaster = (g, x, y, { w = 520, h = 58, on = true, a = 0, pad = 0.34, wt = 6, k = 1, r = 0, note = true, seed = 1 } = {}) => {
  const q = new Peel(g.board, { x, y, k, r }, { w, h, a, wt }); g.kids.push(q); strip(q.front, { w, h, pad, wt, fill: on ? YEL : 'paper', ink: on ? 'ink' : '#c3c9d1' }); if (on && note) A.scrawl(q.front.add(), -w * pad / 2 + 14, h * 0.16, w * pad - 28, { h: h * 0.3, seed, pen: 'ink', wt: 3.4 }); strip(q.back, { w, h, pad, wt, fill: STICKY, dots: [] }); return q;
};
/** The same plaster, close: 1720 by 520, with its number and the line of the page. rows: the words, broken as they stand. Returns { peel, words }: words.draw() writes them. */
export function big(b, x, y, n, rows, { size = 110, z = 2, w = 1720, h = 520, pad = 0.76, a = 0, read, shiny = false, pen = 'ink' } = {}) {
  const q = new Peel(b, { x, y, z }, { w, h, a, wt: 11 }); b.kids.push(q); strip(q.front, { w, h, pad, wt: 11, dots: n ? [1] : [-1, 1] }); strip(q.back, { w, h, pad, wt: 11, fill: STICKY, dots: [] }); if (n) q.front.add().write(String(n), { x: -w / 2 + w * (1 - pad) / 4 + 6, y: 78, size: 230, align: 'center', pen: 'red', read: false });
  if (shiny) for (const s of [-1, 1]) q.front.add().pen(`M${s * w * 0.44 - 46},-118 C${s * w * 0.44 - 20},-150 ${s * w * 0.44 + 6},-158 ${s * w * 0.44 + 34},-150`, 15, { c: 'white' }); q.done(); const lh = size * 1.14, words = q.front.add(0, 0, {}, g => g.write(rows.join('\n'), { x: 0, y: -(rows.length - 1) * lh / 2 + size * 0.36, size, align: 'center', line: 1.14, pen, ...(read ? { read } : {}) })); return { q, words };
}

// ------------------------------------------------------------------ the cut
/** A cut in the paper that opens like an eye. Closed, it is a red slit. Whatever is drawn in it shows only inside. open(at, v, dur): v 0 closed, 1 open. w, h: its size when it is open; w0: when it is closed. */
export class Wound extends Group {
  constructor(board, o, { w = 1700, h = 790, w0 = 700, wt = 1, seed = 3, tint = TINT, c = '#d64a2a' } = {}) { super(board, o); Object.assign(this, { w, h, w0, wt, seed, tint, red: c, v: dial(0) }); }
  open(at, v = 1, dur = 0.34, ease = 'back.out(1.25)') { this.v.to(at, v, dur, ease); return this.move(at, {}, dur); }
  edge(T, k) { const o = this.v.at(T), W = lerp(this.w0, this.w, clamp(o)), n = 64, up = [], low = [], j = Math.min(1, Math.max(0, o) * 5); for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, H = this.h / 2 * o * (1 - Math.abs(u) ** 3.4) ** 0.72, mid = 11 * Math.sin(u * 4.4 + this.seed) * (1 - j) * this.wt, q = s => (noise(i * 1.7, this.seed + s) - 0.5) * 15 * j * this.wt + (noise(i * 0.9 + k * 7, this.seed + s + 2) - 0.5) * 2.4 * this.wt; up.push([u * W / 2, mid - H + q(5)]); low.push([u * W / 2, mid + H + q(9)]); } return { o, up, low }; }
  kidsPaint(R, T, M, z) {
    const { c } = R, { o, up, low } = this.edge(T, R.k), ribbon = (L, s) => { const p = new Path2D(), t = L.map((_, i) => { const u = -1 + 2 * i / (L.length - 1); return (4.2 + 6.4 * noise(i * 0.62, this.seed + s)) * this.wt * Math.max(0.06, 1 - Math.abs(u) ** 9); }); L.forEach(([x, y], i) => i ? p.lineTo(x, y - t[i]) : p.moveTo(x, y - t[i])); for (let i = L.length - 1; i >= 0; i--) p.lineTo(L[i][0], L[i][1] + t[i]); p.closePath(); return p; };
    if (o > 0.01) { const d = new Path2D(); [...up, ...low.slice().reverse()].forEach(([x, y], i) => i ? d.lineTo(x, y) : d.moveTo(x, y)); d.closePath(); c.save(); c.setTransform(...M); c.clip(d); c.fillStyle = this.tint; c.fill(d); super.kidsPaint(R, T, M, z); c.restore(); }
    c.setTransform(...M); c.fillStyle = this.red; c.fill(ribbon(up, 1)); c.fill(ribbon(low, 2));
  }
}
export const wound = (b, x, y, o = {}, { z = 1, k = 1, r = 0 } = {}) => { const g = new Wound(b.board || b, { x, y, z, k, r }, o); b.kids.push(g); return g; };
/** A cut that has healed: a thin grey line with a few stitches. */
export const scar = (g, w = 240, { wt = 4 } = {}) => { g.pen(`M${-w / 2},2 C${-w * 0.2},-7 ${w * 0.2},8 ${w / 2},-2`, wt, { c: 'grey' }); for (let i = 0; i < 5; i++) { const x = -w * 0.38 + i * w * 0.19; g.pen(`M${x - 3},-11 L${x + 4},12`, wt * 0.85, { c: 'grey' }); } return g; };

// ------------------------------------------------------------------ the sheet on the wall
export const ROW = i => -262 + i * 76;
/** The page of rules as it hangs in the kitchen, as at the end of lecture 10.3: 660 by 700, a strip of tape, eight plasters. Origin: centre. on: which of them are yellow. lines: grey strokes in their place. cuts: a red slit under each of them. Returns { g, slit, row: [eight strips] }. */
export function page8(g, { on = [0, 1, 2, 3, 4, 5, 6, 7], tape = true, lines = false, cuts = false, n = 8, a = {} } = {}) {
  g.solid(rect(660, 700), 10); if (tape) g.solid(box(-70, -376, 140, 52), 6, { fill: PALE }); if (lines) for (let i = 0; i < 8; i++) g.pen(`M-200,${ROW(i)} L250,${ROW(i) - 1}`, 9, { c: '#c9cfd6' }); const slit = cuts ? Array.from({ length: 8 }, (_, i) => wound(g, 0, ROW(i), { w: 330, h: 90, w0: 250, wt: 0.46, seed: 5 + i })) : []; return { g, slit, row: Array.from({ length: n }, (_, i) => plaster(g, 0, ROW(i), { on: on.includes(i), seed: 21 + i, a: a[i] || 0, r: [0.5, -0.6, 0.3, -0.3, 0.6, -0.5, 0.2, -0.4][i % 8] })) };
}
/** The kitchen of lecture 10.3: a wooden shelf, a kettle, a mug of tea. X: middle of the picture. Returns the kettle's group. */
export function kitchen(b, X, { mug = true, hot = false, kx = -560 } = {}) {
  b.add(X, 884).solid(box(-1000, 0, 2000, 34), 10, { fill: WOOD }).done(); const g = b.add(X + kx, 882, { k: 1.3, z: 1 }); P.kettle(g, { hot }); g.done(); if (mug) { O.mug(b.add(X - 270, 882, { k: 0.95, z: 1 }), { text: 'TEA', hot: false }); b.kids.at(-1).done(); } return g;
}

// ------------------------------------------------------------------ the fat policy, and who lives there
/** Forty pages with a cover, closed, seen from the front and a little from above. Origin: middle of the foot; 640 wide, 60 + 8 * n high. n: how many leaves. Returns { cover, top }. */
export function fat(g, { n = 40, w = 640, step = 8, title = 'Policy' } = {}) {
  const H = n * step, r = dice(5), leaves = []; for (let i = 0; i < n; i++) { const y = -i * step, j = r(-5, 5), q = g.add(); q.mask(box(-w / 2 + j, y - step - 1, w, step + 1)); q.pen(`M${-w / 2 + j},${y - step} L${-w / 2 + j},${y} L${w / 2 + j},${y} L${w / 2 + j},${y - step}`, i % 4 ? 2.6 : 4, { c: i % 4 ? '#7f8893' : 'ink' }); leaves.push(q); }
  const c = g.add(0, -H); c.solid(`M${-w / 2 - 8},0 L${-w / 2 + 74},-196 L${w / 2 - 74},-196 L${w / 2 + 8},0 Z`, 9, { fill: '#c9cfd6' }); c.pen(`M${-w / 2 - 8},0 L${-w / 2 - 6},15 L${w / 2 + 6},15 L${w / 2 + 8},0`, 7); if (title) c.add(0, -62).write(title, { x: 0, y: 0, size: 122, align: 'center', read: false }); return { cover: c, leaves, top: -H, H };
}
/** A spider's web between two edges that meet at the origin: one edge goes down by h, the other to the right by w. */
export const web = (g, w = 420, h = 420, { n = 5, rings = 5, wt = 4 } = {}) => { const E = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), s = 1 - 0.18 * Math.sin(u * Math.PI); return [w * Math.sin(u * Math.PI / 2) * s, h * Math.cos(u * Math.PI / 2) * s]; }); for (const [x, y] of E) g.pen(`M0,0 L${x},${y}`, wt); for (let k = 1; k <= rings; k++) { const f = 0.2 + 0.72 * k / rings; for (let i = 0; i + 1 < n; i++) { const [a, c] = E[i], [d, e] = E[i + 1]; g.pen(`M${a * f},${c * f} Q${(a + d) / 2 * f * 0.86},${(c + e) / 2 * f * 0.86} ${d * f},${e * f}`, wt * 0.8); } } return g; };
/** A spider. Origin: its middle; 120 wide with legs. walk(from, to) moves the legs. */
export function spider(g, { thread = 0, bag = false } = {}) {
  const T = g.add(); if (thread) T.pen(`M0,-20 L0,${-thread}`, 3.6); const legs = [-1, 1].flatMap(s => [0, 1, 2, 3].map(i => g.add(s * 18, -4 + i * 5, {}, q => q.pen(`M0,0 L${s * [30, 38, 38, 28][i]},${[-34, -20, -2, 14][i]} L${s * [44, 60, 62, 46][i]},${[-6, 12, 30, 44][i]}`, 5)))); g.add().solid(disc(0, 0, 32, 28), 6, { fill: '#17191e' }); const e = eyes(g, 0, -6, { r: 11, gap: 26, w: 3 }); if (bag) g.add(58, 38, {}, q => q.pen('M-10,-24 C-10,-36 10,-36 10,-24', 5).solid(box(-26, -24, 52, 36), 5, { fill: WOOD }));
  return { e, thread: T, walk: (a, z) => { legs.forEach((l, i) => P.stir(l, a, z, (t, s) => { s.r += 15 * Math.sin(t * 22 + i * 2.1); })); } };
}

// ------------------------------------------------------------------ eight things that you have seen. Origin: centre
/** 2.3: a price tag on a string, with eyes. Origin: the hole; 300 wide, 250 high. */
export function price(g, p, { string = 170 } = {}) { if (string) g.pen(`M0,0 C-14,${-string * 0.4} 10,${-string * 0.7} 0,${-string}`, 5); g.solid('M-92,-34 L92,-34 L150,26 L150,226 L-150,226 L-150,26 Z', 8).pen(disc(0, 0, 13), 5); const e = eyes(g, 0, 62, { r: 23, gap: 64 }); fit(g.write(p, { x: 0, y: 194, size: 118, align: 'center', pen: 'blue', read: false }), 250); return e; }
/** 10.1: the January report, 440 by 580. ring(i, how): the place of mistake i, dashed (hole) or found. */
export function report(g, { w = 440, h = 580 } = {}) { O.pageOf(g, { w, h, lines: 9, title: 'January', wt: 9 }); const at = [[0.2, 0], [-0.22, 1], [0.24, 2], [-0.1, 3], [0.22, 4], [-0.24, 5], [0.16, 6], [-0.12, 7]].map(([x, i]) => [w * x, g.y[i] - 12]), m = g.add(); return { ring: (i, found) => { const q = m.add(...at[i]); if (found) q.oval(0, 0, 62, 28, 9, { c: 'red' }); else for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9; q.pen([0, 0.2, 0.4].map(u => [Math.cos(a + u) * 62, Math.sin(a + u) * 28]), 6, { c: '#e59a86', taper: [0, 0] }); } return q; } }; }
/** 10.1: the four papers, small, so that you know which is which: a list, prices, notes, a letter. */
const MINI = [
  (g, w, h) => { for (let i = 0; i < 6; i++) g.pen(`M${-w * 0.38},${-h * 0.16 + i * h * 0.105} L${w * 0.38},${-h * 0.163 + i * h * 0.105}`, 4, { c: 'grey' }); for (const x of [-0.14, 0.14]) g.pen(`M${w * x},${-h * 0.16} L${w * x},${h * 0.37}`, 4, { c: 'grey' }); },
  (g, w, h) => { for (let i = 0; i < 5; i++) { const y = -h * 0.12 + i * h * 0.12; g.pen(`M${-w * 0.38},${y} L${-w * (0.02 + 0.1 * (i % 2))},${y}`, 5, { c: 'grey' }).pen(`M${w * 0.14},${y} L${w * 0.36},${y}`, 8, { c: 'blue' }); } },
  (g, w, h) => { for (let i = 0; i < 4; i++) { const y = -h * 0.11 + i * h * 0.145; g.dot(-w * 0.34, y, w * 0.026).pen(`M${-w * 0.24},${y} L${w * [0.34, 0.2, 0.37, 0.12][i]},${y - 1}`, 5, { c: 'grey' }); } },
  (g, w, h) => { C.quotes(g.add(0, h * 0.02, { k: w / 230 }), 76, 1, 'blue'); for (const [y, x] of [[0.16, 0.36], [0.27, 0.2]]) g.pen(`M${-w * 0.36},${h * y} L${w * x},${h * y}`, 5, { c: 'grey' }); },
];
export const mini = (g, i, w = 250, h = 320) => { g.solid(rect(w, h), Math.max(6, w / 34)); g.add().pen(`M${-w * 0.38},${-h * 0.36} L${w * [0.24, 0.02, 0.3, 0.1][i]},${-h * 0.363}`, w * 0.055, { c: 'blue' }); MINI[i](g.add(), w, h); return g; };

/** 1.2: the finished list with something under the dotted line. 620 by 820. */
const ROWS = Array.from({ length: 8 }, (_, i) => -262 + i * 58), LINEY = 214;
export const finished = (g, { foot = true } = {}) => { g.solid(rect(620, 820), 9).pen('M-240,-340 L40,-342', 20); ROWS.forEach((y, i) => { g.dot(-232, y, 8).pen(`M-200,${y} L${-200 + [360, 300, 400, 330, 410, 280, 380, 340][i]},${y - 1}`, 10); }); for (let i = 0; i < 17; i++) g.pen(`M${-258 + i * 31},${LINEY} L${-240 + i * 31},${LINEY}`, 6); if (foot) for (const [d, w] of [[-26, 430], [6, 360], [38, 260]]) g.pen(`M-225,${304 + d} L${-225 + w},${304 + d}`, 17, { c: 'red' }); return g; };
/** 3.1: one leaf of the wall calendar, 640 by 720. */
export const day = (g, month, n, name) => { const R = rect(640, 720), H = 'M-318,-356 L320,-354 L320,-236 L-320,-236 Z'; g.solid(R, 11).felt(H, 'blue', { gap: 24, a: -8 }).pen('M-320,-234 L320,-234', 7); g.write(month, { x: 0, y: -262, size: 84, align: 'center', pen: 'white', read: false }); g.write(n, { x: 0, y: 116, size: n.length > 1 ? 330 : 380, align: 'center', read: false }); g.write(name, { x: 0, y: 290, size: 128, align: 'center', face: 'note', read: false }); for (const x of [-200, 0, 200]) g.add().pen(`M${x},-330 C${x - 34},-350 ${x - 34},-432 ${x},-436 C${x + 32},-432 ${x + 28},-372 ${x + 8},-352`, 13); return g; };
/** 7.2: a page of the lease with its black tab, 560 by 720. */
export const lease = (g, n, big, { read } = {}) => { g.solid(rect(560, 720), 10); g.add(150, -300).solid(rect(232, 98), 6, { fill: '#17191e' }).write('page ' + n, { y: 19, size: 58, align: 'center', pen: 'white', read: false, w: 5.5 }); for (const [y, w] of [[-268, 170], [-222, 130]]) g.pen(`M-230,${y} L${-230 + w},${y - 1}`, 9, { c: 'grey' }); g.write(big, { x: 0, y: 122, size: 400, align: 'center', pen: 'blue', w: 36, read: false }); g.write('months', { x: 0, y: 232, size: 124, align: 'center', face: 'note', pen: 'blue', ...(read ? { read } : { read: false }) }); g.pen('M-230,292 L220,290', 9, { c: 'grey' }); return g; };
/** 3.1: the supplier's invoice on its hook. Origin: the eye of the hook; the sheet hangs under it, 860 by 780; all of it is 1000 high. Returns { sheet }. */
export function invoice(g, { line = 900 } = {}) {
  g.pen(`M0,${-line} L0,-20`, 7); const s = g.add(0, 565); s.solid(rect(860, 780), 10); s.write('Peg & Pole Supplies', { x: -370, y: -212, size: 74, read: false }).base.k = 1; s.write('invoice 2231', { x: -370, y: -126, size: 68, face: 'note', read: false }); s.pen('M-370,-94 L370,-96', 6); s.write('1,860', { x: 366, y: 22, size: 128, align: 'right', read: false }); s.write('pay to', { x: -370, y: 10, size: 72, face: 'note', read: false }); s.write('our old account', { x: -370, y: 146, size: 84, read: false }); s.add().pen('M-388,124 C-200,102 60,138 270,108', 13); s.write('our new account', { x: -372, y: 318, size: 134, face: 'note', pen: 'blue', r: -3, read: false }); g.add().oval(0, 0, 19, 19, 11).pen('M0,20 L2,116 C2,216 -112,216 -112,120 L-112,74 L-76,122', 21); return { sheet: s };
}
/** A bowler hat. Origin: middle of its brim; 150 wide. */
export const bowler = g => { const d = 'M-48,0 C-54,-62 -34,-82 0,-82 C34,-82 54,-62 48,0 Z', r = 'M-78,-4 C-50,-16 50,-16 78,-4 C60,14 -60,14 -78,-4 Z'; g.solid(d, 7).felt(d, 'ink', { gap: 13, a: -40, slop: 2 }); g.add().solid(r, 7).felt(r, 'ink', { gap: 10, a: 4, slop: 2 }); return g; };

/** The square hole of lecture 4.6, with an eye behind it. Origin: its middle; 128 square. Returns { look(at, dx, dy), blink(...t) }. */
export function peephole(g, { s = 128, w = 8 } = {}) {
  const q = cut(g, 0, 0, box(-s / 2, -s / 2, s, s)); q.mask(box(-s / 2, -s / 2, s, s), { c: 'white' }); const k = s / 128, open = q.add(0, 6, { k }), shut = q.add(0, 6, { k }), ts = []; open.solid('M-52,2 C-30,-32 30,-32 52,2 C30,28 -30,28 -52,2 Z', 7); const p = open.add(); p.dot(0, 0, 17, 'blue').add().dot(0, 0, 9); shut.pen('M-50,4 C-28,24 28,24 50,4', 7); q.add(0, 0, { k }).pen('M-46,-40 C-22,-56 22,-54 48,-38', 11); shut.only(EVER);
  for (let i = 0; i < 4; i++) g.add(0, 0, { r: i * 90 }).pen(`M${-s / 2 - 5},${-s / 2} L${s / 2 + 5},${-s / 2 - 1}`, w); const E = { look: (at, x, y = 0, dur = 0.16) => { p.move(at, { x: x * 22, y: y * 10 }, dur); return E; }, blink: (...t) => { ts.push(...t); ts.sort((a, c) => a - c); open.during(...[-EVER, ...ts.map(v => v + 0.13)].map((v, i) => [v, ts[i] ?? EVER])); shut.only().during(...ts.map(v => [v, v + 0.13])); return E; } }; return E;
}
/** The friendly letter to the farmer: a lamb, a lantern, and the hole in the middle. Origin: centre; 520 by 640. */
export function gapLetter(g, { w = 520, h = 640 } = {}) {
  g.solid(rect(w, h), 9).pen(`M${-w * 0.4},${-h * 0.41} L${-w * 0.1},${-h * 0.413}`, 13); const L = [[-0.32, 0.8], [-0.255, 0.7], [0.215, 0.78], [0.28, 0.62], [0.345, 0.36]]; for (const [y, q] of L) g.pen(`M${-w * 0.4},${h * y} L${-w * 0.4 + w * q},${h * y - 1}`, 9, { c: 'grey' }); for (const y of [-0.12, -0.04, 0.04, 0.12]) g.pen(`M${-w * 0.4},${h * y} L${-w * 0.2},${h * y - 1}`, 9, { c: 'grey' }).pen(`M${w * 0.2},${h * y} L${w * [0.4, 0.36, 0.4, 0.3][Math.round((y + 0.12) / 0.08)]},${h * y - 1}`, 9, { c: 'grey' });
  O.sheep(g.add(w * 0.24, h * 0.44, { k: 0.5 })); return g;
}

// ------------------------------------------------------------------ people and hands
/** Gil from the farm shop: a flat cap, a white moustache like a brush, a checked shirt. */
{ const D = 'M-34,-124 C-58,-118 -82,-110 -90,-88 C-96,-62 -94,-26 -94,14';
  O.CAST.gil = { side: 1, seat: 'fold', tall: 326, label: '', job: '', arm: [72, -98, 23, 17], chin: -124, jaw: 40, cloth: (g, d) => g.hatch(d, { a: 45, gap: 14, w: 3 }).hatch(d, { a: -45, gap: 14, w: 3 }), body: g => { const d = D + ' L94,14 C94,-26 96,-62 90,-88 C82,-110 58,-118 34,-124 Z'; g.mask(d); g.hatch(d, { a: 45, gap: 16, w: 3 }).hatch(d, { a: -45, gap: 16, w: 3 }); both(D, q => g.pen(q, 7.5)); },
    skull: 'M-58,-92 C-60,-138 -38,-160 0,-160 C38,-160 60,-138 58,-92 C58,-54 52,-26 38,-10 C26,2 12,6 0,6 C-12,6 -26,2 -38,-10 C-52,-26 -58,-54 -58,-92 Z', ears: g => both('M-56,-86 C-76,-96 -84,-64 -68,-52 C-62,-48 -56,-51 -53,-56', d => g.solid(d, 6)),
    hair: g => { const c = 'M-66,-112 C-78,-156 -34,-186 14,-180 C60,-176 82,-146 70,-116 C40,-130 -30,-128 -66,-112 Z', p = 'M-84,-104 C-60,-134 30,-136 74,-114 C62,-100 -20,-104 -84,-104 Z'; g.add().solid(c, 7, { fill: '#6d9be0' }).hatch(c, { a: 64, gap: 15, w: 3 }); g.add().solid(p, 6.5, { fill: '#6d9be0' }); },
    face: { eye: [24, -80, 6], brow: [25, -98, 9, 15], mouth: [0, -18, 16], on: f => { f.pen('M-9,-72 C-26,-58 -24,-42 -10,-40 C-2,-36 8,-38 13,-46', 5.5); const m = 'M0,-42 C-14,-54 -44,-46 -48,-24 C-30,-32 -14,-28 0,-34 C14,-28 30,-32 48,-24 C44,-46 14,-54 0,-42 Z'; f.add().solid(m, 5.5).hatch(m, { a: 80, gap: 8, w: 2.6 }); } } }; }
/** A crate of tent pegs in somebody's hands: draw it on h.paper of a cast member with pose 'hold'. w, h: the size of that sheet. */
export const crate = (p, w = p.w, h = p.h) => { const q = p.add(); q.solid(box(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12), 7, { fill: WOOD }); q.pen(`M${-w / 2},${-h * 0.12} L${w / 2},${-h * 0.13} M${-w / 2},${h * 0.2} L${w / 2},${h * 0.19}`, 4.5); tent(q.add(0, h * 0.24, {}), h / 150, 6); return q; };
/** A computer mouse with a hand on it, seen from above. Origin: middle of the mouse; the sleeve goes down out of the picture. c: colour of the sleeve. Returns { finger }: press it by moving .finger. */
export function mouseHand(g, c = 'grey', { sleeve = 520, fill } = {}) {
  const M = 'M-58,-20 C-58,-92 58,-92 58,-20 L58,56 C58,118 -58,118 -58,56 Z', arm = 'M-52,128 L52,128 L72,' + sleeve + ' L-72,' + sleeve + ' Z'; g.solid(M, 7).pen('M0,-74 L0,-22', 4.5).solid(round(-8, -62, 16, 30, 8), 4.5); const f = g.add(); f.solid('M-50,70 C-62,30 -58,-24 -40,-42 C-28,-50 -16,-42 -16,-26 L-14,18 C-6,14 6,14 14,18 L16,-22 C18,-40 32,-46 42,-36 C58,-18 62,34 50,76 C44,104 40,118 38,134 L-38,134 C-40,116 -44,96 -50,70 Z', 6.5); f.pen('M-14,18 L-13,40 M14,18 L13,42', 4.5); const s = g.add(); s.solid(arm, 7, fill ? { fill } : {}); if (c) s.felt(arm, c, { gap: 19 }); s.add().solid(box(-58, 112, 116, 30), 6); return { finger: f };
}
/** The folded note that does not say its name: a face with a finger on its lips, and an empty line for the name. at: [when, how long] the words are written. Origin: centre; 470 by 420. */
export function hush(g, rows, { read, at, y = 30, size = 64 } = {}) {
  g.solid('M-235,-210 L215,-208 L235,-188 L234,210 L-234,208 Z', 8.5, { fill: PALE }).pen('M-234,-60 L234,-62', 4, { c: '#c9b56a' }); const f = g.add(0, -128); f.solid(disc(0, 0, 62, 60), 7).dot(-21, -14, 6).dot(21, -14, 6).pen('M-12,24 L12,24', 7); const h = f.add(2, 20, { k: 0.62 }); h.solid('M-15,70 L-13,-6 C-12,-20 12,-20 13,-6 L15,44 C30,40 44,46 42,60 C52,66 50,84 40,88 C38,106 24,112 8,112 C-14,112 -20,96 -15,70 Z', 8).pen('M15,46 L14,64', 5); g.pen('M-70,176 L190,174', 5, { c: 'grey' }); if (rows) { const w = g.add().write(rows, { x: 0, y, size, face: 'note', align: 'center', line: 1.12, ...(read ? { read } : {}) }); if (at) w.draw(at[0], at[1], { hands: 1.1 }); } return g;
}

/** Our own marking sheet of lecture 3.1: nine questions about the inbox, each with a box to tick. Origin: centre; 620 by 800. Returns { strike(i, at) }: rows count from 0; the fifth and the sixth were wrong. */
export function checks(g, { k = 1 } = {}) {
  const q = g.add(0, 0, { k }); q.solid(rect(620, 800), 10).pen('M-250,-330 L40,-333', 19); const Y = i => -250 + i * 72; for (let i = 0; i < 9; i++) { q.solid(box(-254, Y(i) - 20, 40, 40), 5.5); O.tick(q.add(-232, Y(i) - 4), { s: 40, w: 8 }); q.pen(`M-184,${Y(i)} L${[230, 170, 246, 196, 238, 214, 180, 240, 150][i]},${Y(i) - 1}`, 10, { c: 'grey' }); }
  return { strike: (i, at) => q.add().pen(`M-276,${Y(i) + 10} C-120,${Y(i) - 14} 90,${Y(i) + 16} 276,${Y(i) - 10}`, 19, { c: 'red' }).draw(at, 0.26) };
}

/** A glint. Origin: its middle; 60 wide. */
export const star = g => g.solid('M0,-34 C4,-8 8,-4 34,0 C8,4 4,8 0,34 C-4,8 -8,4 -34,0 C-8,-4 -4,-8 0,-34 Z', 5, { fill: '#ffffff' });
/** A note of music: it sounds good. Origin: its head; 100 high. two: a pair with a beam. */
export const tune = (g, two) => { const head = (x, y) => g.add(x, y, { r: -20 }).solid(disc(0, 0, 22, 16), 5, { fill: '#17191e' }); head(0, 0); g.pen('M20,-6 L20,-108', 8); if (two) { head(74, -10); g.pen('M94,-16 L94,-120', 8).pen('M20,-104 L94,-116', 17); } else g.pen('M20,-108 C32,-78 66,-76 54,-36', 9); return g; };
/** What a line costs: a tag with a clock on it. Origin: its hole; it lies to the right, 176 wide, 66 high. run(from, to, seconds per round). */
export function fee(g) { g.solid('M-14,0 L14,-33 L160,-33 L160,33 L14,33 Z', 6).solid(disc(16, 0, 7), 4); const c = g.add(112, 0); c.solid(disc(0, 0, 26), 5, { fill: '#cfe0f6' }); c.add().pen('M0,0 L12,8', 5); const m = c.add(); m.pen('M0,4 L0,-19', 4.6); g.pen('M42,-10 L74,-10', 5, { c: 'grey' }).pen('M42,10 L66,10', 5, { c: 'grey' }); const F = { run: (a, z, s) => { m.live = (T, q) => { q.r += 360 * (clamp(T, a, z) - a) / s; }; return F; } }; return F; }
/** The back of a chair, for a place where nobody sits. Origin: the edge of the table; 170 wide, 240 high. */
export const chair = g => { g.solid('M-84,14 L-92,-196 C-70,-232 70,-232 92,-196 L84,14 Z', 9, { fill: WOOD }); const h = g.add(); h.solid('M-58,14 L-64,-150 C-40,-168 40,-168 64,-150 L58,14 Z', 7); for (const x of [-22, 22]) g.add().solid(box(x - 9, -162, 18, 176), 6, { fill: WOOD }); return g; };
/** Soap on a window, out of which a round piece is wiped. wipe(at, dur); angle(T): where the hand is. */
export class Soap extends Group {
  constructor(board, o, { w, h, cx, cy, r }) { super(board, o); Object.assign(this, { bw: w, bh: h, cx, cy, rr: r, v: dial(0) }); }
  wipe(at, dur) { this.v.to(at, 1, dur, 'power1.inOut'); return this.move(at, {}, dur); }
  angle(T) { return -1.2 + this.v.at(T) * Math.PI * 2.05; }
  kidsPaint(R, T, M, z) { const v = this.v.at(T), { c } = R; if (v <= 0.001) return super.kidsPaint(R, T, M, z); const a0 = -1.2, a1 = this.angle(T), n = 48, d = new Path2D(), at = (a, r) => [this.cx + Math.cos(a) * r, this.cy + Math.sin(a) * r]; d.rect(-this.bw / 2, -this.bh / 2, this.bw, this.bh); if (v >= 0.98) { for (let i = 0; i <= n; i++) { const [x, y] = at(-i * 2 * Math.PI / n, this.rr * (1 + 0.03 * Math.sin(i * 1.7))); i ? d.lineTo(x, y) : d.moveTo(x, y); } d.closePath(); } else { for (let i = 0; i <= n; i++) { const [x, y] = at(a0 + (a1 - a0) * i / n, this.rr * (1 + 0.03 * Math.sin(i * 1.7))); i ? d.lineTo(x, y) : d.moveTo(x, y); } for (let i = n; i >= 0; i--) { const [x, y] = at(a0 + (a1 - a0) * i / n, this.rr * 0.12); d.lineTo(x, y); } d.closePath(); } c.save(); c.setTransform(...M); c.clip(d, 'evenodd'); super.kidsPaint(R, T, M, z); c.restore(); }
}
