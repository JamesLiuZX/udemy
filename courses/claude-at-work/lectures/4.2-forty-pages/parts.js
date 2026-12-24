// Drawings of lecture 4.2: the brown chair and how it is stacked, the pages on the washing line, threads, a loaf of paper, the leaves of a calendar.
//   import * as P from './parts.js';
// People, the phone that listens and the helpers for time come from lecture 4.1. "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { getStroke } from 'freehand';
import * as K from '../4.1-workflow-1-a-page-of-notes/parts.js';

const { A, O, INK, clamp, lerp, noise, rect, disc, box, round, both, flip, BLUE, RED, YELLOW, SOFT, BROWN, DARK, EVER, awake, turns } = K;
export const RYE = '#a8692c', STRONG = '#1d62c9', PAGES = 42, PITCH = 20;

// ------------------------------------------------------------------ the brown chair
/** The chair of this lecture: brown, and it can be stacked. It looks to the right. Origin: the floor under its seat; 150 wide, 236 high. tail: only the ends of its legs, for one that stands on another. */
export const chair = (g, { tail = false } = {}) => {
  if (tail) g.pen('M50,-108 L56,-84', 8).pen('M-46,-108 L-52,-84', 8); else g.pen('M48,-110 L66,-3', 8.5).pen('M-44,-110 L-68,-3', 8.5).pen('M-58,-46 L58,-48', 5);
  g.add().pen('M-48,-112 L-56,-140', 8).solid('M-46,-134 C-52,-166 -62,-200 -70,-226 C-74,-240 -92,-238 -90,-224 C-84,-196 -74,-160 -66,-130 C-62,-122 -48,-124 -46,-134 Z', 6, { fill: BROWN });
  g.add().solid('M-58,-124 C-30,-130 34,-128 62,-123 C74,-120 74,-107 62,-106 C32,-104 -30,-104 -58,-107 C-68,-109 -68,-121 -58,-124 Z', 6, { fill: BROWN }); return g;
};
/** n chairs, one on the other. Origin: the floor under the lowest. Returns the chairs from the bottom up, each a group of its own, and seat: how high one sits on the top one. */
export function stack(g, n, { sway = 0, seed = 0 } = {}) {
  const all = Array.from({ length: n }, (_, i) => { const q = g.add(i ? sway * 5 * Math.sin(i * 1.3 + seed) : 0, -i * PITCH, { r: i ? sway * 1.6 * Math.sin(i * 2.1 + seed * 3) : 0 }); chair(q, { tail: i > 0 }); return q; }); return { all, seat: 124 + (n - 1) * PITCH };
}
/** They come down one after the other. times(i) says when chair i lands; b makes the noise, quicker and higher the higher the stack. */
export const pile = (b, all, times, { from = 260, gain = -9, noise: loud = true } = {}) => { let was = -1; all.forEach((q, i) => { const t = times(i), y = q.base.y; q.only(t - 0.09, q.to); q.base.y = y - from; q.move(t - 0.09, { y }, 0.09, 'power2.in'); if (loud && t - was > 0.03) { b.sfx(t, 'knock', { gain: gain - (i % 3), rate: 0.86 + 0.5 * i / Math.max(20, all.length) }); was = t; } }); return all; };

/** Somebody who sits on something high, seen from the front, with legs that hang down. Origin: where they sit. shin: how far down the feet hang. Returns the handles of O.cast and legs. */
export function perched(g, name, { pose = 'down', shin = 168, mood, cloth = '#5d656f', shoe = 'white' } = {}) {
  const up = g.add(0, 8), H = O.cast(up, name, { pose, mood }), legs = [-1, 1].map(s => { const q = g.add(s * 34, -6); q.solid(`M-32,-10 C-34,8 -27,26 -24,40 L-19,${shin - 30} L19,${shin - 30} L24,40 C27,26 34,8 32,-10 C20,-20 -20,-20 -32,-10 Z`, 6.5, { fill: cloth }); q.add(0, shin, { r: s * 5 }, t => t.solid('M-25,0 C-31,-24 -21,-44 0,-44 C21,-44 31,-24 25,0 Z', 6, { fill: shoe }).pen('M-23,-11 C-8,-15 8,-15 23,-11', 4).pen('M-9,-35 L8,-30 M9,-35 L-8,-30', 3.4)); return q; }); return Object.assign(H, { up, legs });
}

// ------------------------------------------------------------------ the pages
/** One page of the transcript. Origin: the middle of its upper edge, where it hangs; 104 wide, 140 high. n: its number; num: written on it. */
export function page(g, n, { num = false, c = 'grey', fill } = {}) {
  g.solid('M-52,0 L52,1 L51,140 L-51,139 Z', 5, fill ? { fill } : {}); for (let i = 0; i < (num ? 3 : 5); i++) { const y = 26 + i * 21; g.pen(`M-37,${y} L${lerp(-6, 39, noise(n * 3 + 1, i))},${y - 1}`, 5, { c }); } if (num) g.write(String(n), { x: 0, y: 129, size: 54, align: 'center', w: 6.5, read: false }); return g;
}
const PEG = g => g.solid(box(-5.5, -14, 11, 30), 3.6, { fill: '#e6c591' });
/** Where page n (1 to 42) hangs, seen from the middle of the three lines. */
export const spot = n => { const r = Math.floor((n - 1) / 14), c = (n - 1) % 14, u = (c + 0.5) / 14; return [(c - 6.5) * 128, -330 + r * 232 + 34 * 4 * u * (1 - u)]; };
/** Forty-two pages on three washing lines. Origin: their middle; 1850 wide, from 350 above to 300 below. spans: when they flap: [[from, to], ...]. nums: the pages that show their number.
 *  Returns { pages: [group of page 1, ...], ropes, posts }. */
export function washing(b, x, y, { z = 1, spans = [], nums = [], posts = true, only } = {}) {
  const g = b.add(x, y, { z }), poles = g.add(), ropes = g.add(); if (posts) for (const s of [-1, 1]) poles.solid(box(s * 934 - 9, -380, 18, 760), 7, { fill: '#d9b27c' });
  for (let r = 0; r < 3; r++) ropes.pen(Array.from({ length: 40 }, (_, i) => { const u = i / 39; return `${i ? 'L' : 'M'}${lerp(-934, 934, u)},${-330 + r * 232 + 34 * 4 * u * (1 - u)}`; }).join(' '), 5);
  const pages = Array.from({ length: PAGES }, (_, i) => { const [px, py] = spot(i + 1), q = g.add(px, py); page(q, i + 1, { num: nums.includes(i + 1) }); for (const s of [-1, 1]) q.add(s * 34, 0, {}, PEG); q.calm = true; q.live = (T, s) => { s.r += 3.4 * Math.sin(T * 2.1 + i * 0.9 + (i % 5)); s.sx *= 0.97 + 0.03 * Math.sin(T * 3.3 + i * 1.7); }; return q; }); g.done(); for (const [a, e] of spans) awake(g, a, e); if (only) g.only(...only); return { g, pages, ropes, poles, at: n => { const [px, py] = spot(n); return [x + px, y + py]; } };
}
/** A small flag on a stick: something was decided here. Origin: the foot of the stick; 64 high. */
export const flag = (g, c = STRONG) => g.pen('M0,0 L0,-62', 6).solid('M1,-64 L48,-48 L2,-30 Z', 5, { fill: c });
/** A finished page: a title and a list. Origin: its middle; w by h. */
export function list(g, w = 460, h = 620, { rows = 9, seed = 1, stamps = true, head = true } = {}) {
  g.solid(rect(w, h), 8.5); const L = -w / 2 + w * 0.1, R = w / 2 - w * 0.1, y0 = -h / 2 + h * (head ? 0.2 : 0.09), d = (h * (head ? 0.75 : 0.86)) / rows; if (head) g.pen(`M${L},${-h / 2 + h * 0.09} L${L + w * 0.44},${-h / 2 + h * 0.088}`, h * 0.026);
  const at = []; for (let i = 0; i < rows; i++) { const y = y0 + i * d; if (stamps) g.pen(`M${L},${y} L${L + w * 0.15},${y - 1}`, h * 0.017, { c: 'blue' }); g.pen(`M${L + (stamps ? w * 0.22 : 0)},${y} L${lerp(R - w * 0.28, R, noise(seed * 5, i))},${y - 1}`, h * 0.013, { c: 'grey' }); at.push([L, y]); } return { g, at };
}
/** A leaf of a calendar for May. Origin: its middle; 150 wide, 164 high. */
export const leaf = (g, day, { c = 'ink' } = {}) => { g.solid(rect(150, 164), 7); g.mask(box(-71, -78, 142, 33), { c: 'red' }).pen('M-74,-43 L74,-44', 5); for (const x of [-38, 38]) g.pen(`M${x},-66 L${x},-94`, 6); g.write(String(day), { y: 62, size: 128, align: 'center', pen: c, w: 15, read: false }); return g; };

// ------------------------------------------------------------------ threads, as in lecture 3.5
/** A thread. at(T) gives its points at film time T, or null while it is not there. */
class Thread {
  constructor(at, { c = 'blue', w = 6, halo = 5 } = {}) { Object.assign(this, { at, c, w, halo, kind: 'live', layer: 2, phase: 1, len: 90, free: true, t0: -Infinity, t1: -Infinity, box: [-1e5, -1e5, 1e5, 1e5] }); }
  tip(T) { return this.at(T)?.at(-1) || [0, 0]; }
  paint(c, T, k) {
    const P = this.at(T); if (!P || P.length < 2) return; const J = P.map(([x, y], i) => [x + (noise(i, k) - 0.5) * 1.1, y + (noise(i, k + 9) - 0.5) * 1.1, 0.5]);
    const line = (w, col) => { const Q = getStroke(J, { size: w, thinning: 0, smoothing: 0.5, streamline: 0, simulatePressure: false, start: { cap: true }, end: { cap: true }, last: true }); c.beginPath(); Q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); };
    if (this.halo) line(this.w + this.halo * 2, '#fff'); const col = typeof this.c === 'function' ? this.c(T) : this.c; line(this.w, INK[col] || col);
  }
}
/** span: when it moves, so that the wall is painted on every frame. */
export const thread = (g, at, { span, ...o } = {}) => { g.kids.push(new Thread(at, o)); if (span) awake(g, ...span); return g; };
export const rope = (a, b, { sag = 0, bow = 0, wave = 0, ph = 0, n = 34 } = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, q = 4 * u * (1 - u), s = bow * q + wave * Math.sin(u * Math.PI * 3 + ph) * q; return [lerp(a[0], b[0], u) + nx * s, lerp(a[1], b[1], u) + ny * s + sag * q]; }); };
/** Flies from a to b, lands dur after t0 and is pulled tight with a short tremble. tug: later times at which somebody pulls at it. */
export const shoot = (a, b, t0, { dur = 0.32, lift = 70, slack = 34, rest = 16, tug = [] } = {}) => T => {
  if (T < t0) return null; const p = clamp((T - t0) / dur), q = 1 - (1 - p) ** 2.2, tip = [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - Math.sin(Math.PI * q) * lift]; if (p < 1) return rope(a, tip, { sag: slack * 1.5 * Math.sin(p * Math.PI), wave: 16 * (1 - p), ph: -T * 26 });
  const u = T - t0 - dur, late = tug.filter(t => t <= T).at(-1); if (late !== undefined) { const v = T - late; return rope(a, b, { sag: rest * Math.exp(-v * 30), bow: 15 * Math.exp(-v * 4.5) * Math.sin(v * 46) }); } return rope(a, b, { sag: rest + slack * Math.exp(-u * 7), bow: 15 * Math.exp(-u * 6) * Math.sin(u * 42) });
};
/** The same thread, whose far end is let go at time t: it drops and hangs from a, swinging. */
export const letGo = (way, a, b, t, { len = 300, floor = 400 } = {}) => T => { if (T < t) return way(T); const u = T - t, th = 0.9 * Math.exp(-u * 0.9) * Math.cos(u * 4.4) + 0.12, e = [a[0] + Math.sin(th) * len, Math.min(floor, a[1] + Math.cos(th) * len)], f = clamp(u / 0.5) ** 2; return rope(a, [lerp(b[0], e[0], f), lerp(b[1], e[1], f)], { sag: 16 + 90 * Math.sin(f * Math.PI) + 26 * f, wave: 9 * f, ph: T * 2.4 }); };
export const pin = (g, x, y, c = 'blue', r = 11) => g.add(x, y, {}, q => q.dot(0, 0, r, c).dot(-r * 0.3, -r * 0.35, r * 0.26, 'white'));

/** Four hundred threads at once. L: [[x0, y0, x1, y1, second at which it is there], ...]; pluck(T, u): how far a string swings to the side, u from 0 to 1 along the row. */
class Harp {
  constructor(L, pluck, box) { Object.assign(this, { L, pluck, kind: 'live', layer: 2, phase: 1, len: 90, free: true, t0: -Infinity, t1: -Infinity, box }); }
  tip() { return [0, 0]; }
  paint(c, T, k) { c.lineCap = 'round'; for (const [i, [x0, y0, x1, y1, t]] of this.L.entries()) { if (T < t) continue; const p = clamp((T - t) / 0.16), X = lerp(x0, x1, p), Y = lerp(y0, y1, p), j = (noise(i, k) - 0.5) * 1.6, w = this.pluck(T, i / this.L.length, i); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + X) / 2 + w + j, (y0 + Y) / 2, X, Y); c.strokeStyle = i % 5 ? '#4f86d8' : INK.blue; c.lineWidth = i % 5 ? 2 : 2.8; c.stroke(); } }
}
export const harp = (g, L, pluck, spans, reach = [-1000, -600, 1000, 600]) => { g.kids.push(new Harp(L, pluck, reach)); for (const s of spans) awake(g, ...s); return g; };
/** A part of a disc that fills up like the face of a clock. turn(T): how many rounds. Origin: its middle. */
class Sweep {
  constructor(r, turn, cols) { Object.assign(this, { r, turn, cols, kind: 'live', layer: 0, phase: 1, len: 90, free: true, t0: -Infinity, t1: -Infinity, box: [-r, -r, r, r] }); }
  tip() { return [0, 0]; }
  paint(c, T) { const v = this.turn(T); for (let i = 0; i < this.cols.length; i++) { const p = clamp(v - i); if (p <= 0) break; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, this.r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.closePath(); c.fillStyle = this.cols[i]; c.fill(); } }
}
export const sweep = (g, r, turn, cols, span) => { g.kids.push(new Sweep(r, turn, cols)); return awake(g, ...span); };

// ------------------------------------------------------------------ things
/** A bunch of balloons. Origin: the knot that holds the strings; 470 wide, 640 high. */
export function balloons(g, n = 74) {
  const P = Array.from({ length: n }, (_, i) => { const a = i * 2.39996, r = 25.5 * Math.sqrt(i + 0.4); return [Math.cos(a) * r, -430 + Math.sin(a) * r * 0.94]; }).sort((a, b) => a[1] - b[1]); for (const [i, [x, y]] of P.entries()) if (i % 3 === 0) g.pen(`M0,0 C${x * 0.2},-90 ${x * 0.7},${y * 0.5} ${x},${y}`, 2.8, { c: 'grey' });
  P.forEach(([x, y], i) => { const q = g.add(x, y, { r: x * 0.05 }); q.solid('M0,40 C-26,22 -34,2 -32,-12 C-30,-32 -14,-42 0,-42 C14,-42 30,-32 32,-12 C34,2 26,22 0,40 Z', 4.4, { fill: [YELLOW, '#a9cbf8', '#ffffff', SOFT, BLUE][(i * 7) % 5] }).pen('M-18,-16 C-16,-26 -10,-30 -4,-31', 4, { c: 'white' }); }); return g;
}
/** Half a bun. Origin: the middle of its foot; it is 150 wide, 104 high, and shows its cut side on the left. */
export const halfBun = g => { g.solid('M-40,0 C-46,-34 -38,-88 -16,-100 C34,-106 80,-78 84,-34 C86,-10 74,0 56,0 Z', 7, { fill: '#dba055' }).solid('M-40,0 C-58,-14 -58,-84 -16,-100 C-2,-84 -2,-20 -40,0 Z', 6, { fill: '#fdf0d2' }); for (const [x, y] of [[-34, -34], [-26, -62], [-18, -40], [-30, -20]]) g.dot(x, y, 4, '#c98f4a'); for (const [x, y] of [[26, -78], [48, -66], [38, -52], [64, -44], [18, -58]]) g.pen(`M${x},${y} L${x + 7},${y + 4}`, 5, { c: '#fdf0d2' }); return g; };
export const bun = g => { g.solid('M-66,0 C-92,-8 -92,-86 -4,-96 C86,-88 92,-8 68,0 Z', 7, { fill: '#dba055' }); for (const [x, y] of [[-34, -64], [-8, -76], [20, -68], [-20, -50], [6, -54], [38, -50]]) g.pen(`M${x},${y} L${x + 7},${y + 3}`, 5, { c: '#fdf0d2' }); return g; };
/** Crumbs that jump. They lie at rest dur later. */
export const crumbs = (b, x, y, at, { n = 9, w = 130, seed = 1, z = 4 } = {}) => { for (let i = 0; i < n; i++) { const g = b.add(x, y, { z }), X = x + (noise(i, seed) - 0.5) * 2 * w, r = 4 + 5 * noise(i, seed + 5); g.dot(0, 0, r, i % 2 ? '#c98f4a' : '#e6c591'); g.done().only(at); const dur = 0.3 + 0.2 * noise(i, seed + 2); g.move(at, { x: X }, dur, 'none').move(at, { y: y - 40 - 90 * noise(i, seed + 8) }, dur * 0.45, 'power2.out').move(at + dur * 0.45, { y }, dur * 0.55, 'power2.in'); } };
/** A quarter of the paper loaf: sheets that stand on their edges. Origin: the middle of its foot; 296 wide, 300 high. i: 0 to 3, the first and the last have a crust. */
export function slice(g, i, { w = 296, h = 300 } = {}) { const crust = i === 0 ? -1 : i === 3 ? 1 : 0, top = x => -h - 14 * Math.sin((x / w + 0.5) * Math.PI) - 8 * noise(i, Math.round(x)); g.solid(`M${-w / 2},0 L${-w / 2},${-h} C${-w * 0.2},${-h - 16} ${w * 0.2},${-h - 16} ${w / 2},${-h} L${w / 2},0 Z`, 8); for (let j = 1; j < 11; j++) { const x = -w / 2 + j * w / 11; g.pen(`M${x},${top(x) + 16} L${x + 1},-5`, 3.6, { c: j % 3 ? 'grey' : 'ink' }); } if (crust) { const x = crust * w / 2; g.add().solid(`M${x - crust * 6},0 C${x + crust * 34},-20 ${x + crust * 34},${-h + 20} ${x - crust * 6},${-h - 4} Z`, 7, { fill: '#dba055' }); } return g; }
/** Quarters of the loaf that are still one piece: n of them, from quarter i on. Origin: the middle of the foot of quarter i, so that it can stand in for the slices. */
export function block(g, i, n, { w = 296, h = 300 } = {}) {
  const a = -w / 2, W = n * w, z = a + W, top = x => -h - 26 * Math.sin((x - a) / W * Math.PI); g.solid(`M${a},0 L${a},${-h} C${a + W * 0.28},${-h - 34} ${z - W * 0.28},${-h - 34} ${z},${-h} L${z},0 Z`, 8); for (let j = 1; j < 11 * n; j++) { const x = a + j * w / 11; g.pen(`M${x},${top(x) + 16} L${x + 1},-5`, 3.6, { c: j % 3 ? 'grey' : 'ink' }); }
  for (const c of [i === 0 ? -1 : 0, i + n === 4 ? 1 : 0]) if (c) { const x = c < 0 ? a : z; g.add().solid(`M${x - c * 6},0 C${x + c * 34},-20 ${x + c * 34},${-h + 20} ${x - c * 6},${-h - 4} Z`, 7, { fill: '#dba055' }); } return g;
}
/** Half of the mug of the kit: broken from top to bottom, the left side is left. Origin: as O.mug. */
export const halfMug = g => { const d = 'M-46,-98 C-45,-64 -44,-34 -39,-8 C-37,-1 -20,0 2,0 L-7,-19 L6,-38 L-7,-58 L7,-78 L-1,-98 Z'; g.add().solid(d, 7.5).felt(d, 'blue', { gap: 14 }); g.add().solid('M-46,-98 C-46,-105 -26,-109 2,-109 L-4,-99 L1,-87 C-26,-87 -46,-91 -46,-98 Z', 6.5).pen('M-32,-95 C-22,-91 -12,-90 -4,-90', 4); return g; };
/** A bread knife that comes from above, tip down. Origin: the tip; the blade is 400 long, a fist holds it. */
export const knife = g => { let d = 'M-20,-396 '; for (let i = 0; i < 11; i++) d += `L-20,${-396 + i * 33} L-31,${-380 + i * 33} `; g.solid(d + 'L-20,-40 C-14,-16 4,-4 22,0 C26,-30 26,-60 26,-396 Z', 7, { fill: '#e3e8ed' }).pen('M10,-380 L10,-60', 4, { c: 'grey' }); g.add().solid(round(-30, -590, 66, 202, 18), 7, { fill: '#5d656f' }).dot(3, -430, 6, 'white').dot(3, -548, 6, 'white'); const h = g.add(6, -612, { r: 180 }); K.hand(h, 'fist', { c: 'grey', k: 3, sleeve: 300 }); return g; };
/** The barn at Overy Farm, with its green doors. Origin: the middle of its foot; 760 wide, 560 high. */
export function barn(g) {
  g.solid('M-340,0 L-340,-270 L340,-270 L340,0 Z', 9, { fill: '#f1e5d2' }); for (let i = -4; i < 5; i++) g.pen(`M${i * 74},-262 L${i * 74 + 1},-6`, 3.4, { c: '#c9ab80' }); const R = 'M-392,-250 L-286,-430 L0,-560 L286,-430 L392,-250 L340,-262 L262,-404 L0,-520 L-262,-404 L-340,-262 Z'; g.add().solid('M-340,-262 L-262,-404 L0,-520 L262,-404 L340,-262 Z', 8, { fill: '#f1e5d2' }); g.add().solid(R, 9, { fill: DARK }); const w = g.add(0, -350); w.solid(rect(130, 110), 7, { fill: DARK }).pen('M-65,0 L65,0 M0,-55 L0,55', 5, { c: 'white' });
  const door = [-1, 1].map(s => { const q = g.add(s * 170, 0); q.base.sx = -s; q.solid(box(0, -222, 170, 222), 8, { fill: '#5f9f73' }).pen('M12,-210 L158,-12 M158,-210 L12,-12', 6).pen(box(12, -210, 146, 198), 5).dot(148, -110, 7); return q; }); return { door };
}
/** A bird. Origin: its feet; it looks to the left; 70 wide. */
export const bird = g => g.solid('M-34,-34 C-32,-54 -8,-56 0,-42 C14,-40 34,-30 52,-36 C40,-16 20,-8 2,-8 C-14,-8 -26,-16 -28,-28 L-44,-28 Z', 5, { fill: '#a9cbf8' }).dot(-18, -38, 3.6).pen('M-4,-8 L-6,2 M8,-9 L8,2', 4).pen('M4,-30 C14,-22 26,-24 34,-30', 4);
/** A magpie of a sun on the horizon, a road and two gate posts with an open gate: the yard, looking out. Origin: the middle of the road at the gate. 560 wide, 430 high. */
export function gateway(g) {
  g.pen('M-420,-150 C-300,-170 -220,-140 -160,-150 M160,-152 C240,-170 330,-140 430,-156', 6); g.solid('M-86,-150 A86,86 0 0 1 86,-150 Z', 7, { fill: YELLOW }); for (const a of [-70, -38, 0, 38, 70]) { const s = Math.sin(a / 57.3), c = Math.cos(a / 57.3); g.pen(`M${s * 112},${-150 - c * 112} L${s * 146},${-150 - c * 146}`, 6, { c: '#e0b62a' }); } g.pen('M-160,-150 L160,-151', 6).pen('M-56,-150 L-196,0', 6).pen('M56,-150 L196,0', 6).pen('M0,-128 L0,-108 M0,-84 L0,-52 M0,-26 L0,0', 6, { c: 'grey' });
  for (const s of [-1, 1]) { const q = g.add(s * 236, 0); q.solid(box(-34, -330, 68, 336), 8, { fill: '#e9d2bd' }); for (let i = 0; i < 6; i++) q.pen(`M-32,${-276 + i * 54} L32,${-276 + i * 54}`, 3.4, { c: '#b98f6a' }).pen(`M${i % 2 ? -8 : 12},${-276 + i * 54} L${i % 2 ? -8 : 12},${Math.min(0, -224 + i * 54)}`, 3.4, { c: '#b98f6a' }); q.add().solid(box(-46, -352, 92, 26), 7, { fill: '#c9cfd6' }); const w = g.add(s * 272, 0); w.base.sx = s; for (const y of [-268, -40]) w.solid(box(0, y - 9, 150, 18), 5.5, { fill: BLUE }); for (let i = 0; i < 4; i++) w.add().solid(box(12 + i * 36, -290, 13, 290), 5, { fill: BLUE }); } return g;
}
/** One of the helpers' gloves, hanging by its cuff. Origin: the middle of the cuff's upper edge; 90 wide, 110 high. */
export const glove = g => { const q = g.add(0, 26, { r: 180 }); q.add().solid('M-20,-2 L20,-2 L23,24 L-23,24 Z', 5, { fill: 'white' }).pen('M-21,10 L21,10', 3.4); q.add().solid('M-17,3 C-19,-8 -21,-17 -24,-23 C-36,-29 -46,-41 -42,-48 C-36,-55 -24,-46 -14,-37 C-16,-52 -18,-69 -11,-73 C-3,-76 1,-62 2,-48 C4,-64 7,-79 15,-78 C23,-76 19,-58 16,-46 C21,-58 28,-69 35,-65 C41,-60 33,-46 28,-36 C35,-42 44,-46 47,-40 C49,-32 37,-20 28,-10 C23,-5 20,-1 18,3 Z', 5, { fill: '#a9cbf8' }); return g; };
/** You, with both arms stretched out like a hat stand, two pairs of gloves on each. Origin: the floor between your feet; 760 wide. Returns the handles of O.cast and pairs: four groups. */
export function hatStand(g) {
  const H = K.stand(g, 'you', { pose: 'none' }), leg = 210, y = -leg - 88, pairs = [], back = H.up; for (const s of [-1, 1]) { const arm = back.add(); arm.pen(`M${s * 54},-88 C${s * 130},-96 ${s * 240},-98 ${s * 316},-94`, 52, { taper: [0, 0], flow: 0, rough: 0.4 }).pen(`M${s * 50},-88 C${s * 130},-96 ${s * 240},-98 ${s * 312},-94`, 38, { c: RED, taper: [0, 0], flow: 0, rough: 0.4 }); const h = back.add(s * 322, -94, { r: s * 90, k: 0.95 }); h.base.sx = s; h.solid('M-15,3 C-17,-8 -20,-17 -24,-23 C-36,-29 -46,-41 -42,-48 C-36,-55 -24,-46 -14,-37 C-16,-52 -18,-69 -11,-73 C-3,-76 1,-62 2,-48 C4,-64 7,-79 15,-78 C23,-76 19,-58 16,-46 C21,-58 28,-69 35,-65 C41,-60 33,-46 28,-36 C35,-42 44,-46 47,-40 C49,-32 37,-20 28,-10 C23,-5 19,-1 16,3 Z', 6);
    for (const x of [136, 250]) { const p = back.add(s * x, -78); for (const t of [-1, 1]) glove(p.add(t * 24, 0, { k: 1.06, r: t * -5 })); p.solid(box(-46, -16, 92, 20), 5, { fill: YELLOW }); p.calm = true; const i = pairs.length; p.live = (T, q) => { q.r += 5 * Math.sin(T * 2.6 + i * 1.3); }; pairs.push(p); } } void y; return Object.assign(H, { pairs });
}
/** Bram's nephew: as wide as a door, at a desk that is much too small. Origin: the floor under the desk; about 640 wide, 700 high. count(at, n): so many fingers of his hand are up. Returns { head, look, blink, count }. */
export function nephew(g, { from = 0, to = 1 } = {}) {
  const G = '#8fb8b0', H = '#d9a441', legs = g.add(); for (const s of [-1, 1]) { legs.solid(`M${s * 60},-262 C${s * 200},-300 ${s * 268},-250 ${s * 250},-196 L${s * 214},-34 L${s * 150},-34 L${s * 168},-190 L${s * 60},-196 Z`, 8, { fill: DARK }); legs.add(s * 196, 0, { r: s * 6, k: 1.7 }, q => q.solid('M-23,0 C-29,-22 -20,-41 0,-41 C20,-41 29,-22 23,0 Z', 5, { fill: 'white' }).pen('M-21,-10 C-8,-14 8,-14 21,-10', 3)); }
  const body = g.add(); body.solid('M-84,-516 C-150,-506 -206,-486 -222,-440 C-240,-380 -226,-300 -214,-218 L214,-218 C226,-300 240,-380 222,-440 C206,-486 150,-506 84,-516 Z', 9, { fill: G }).pen('M-46,-514 C-30,-486 30,-486 46,-514', 7).pen('M-20,-494 L-26,-440 M20,-494 L26,-446', 6);
  const head = g.add(0, -516), h = head.add(); h.solid('M-34,-26 L34,-26 L40,20 L-40,20 Z', 7); both('M-74,-96 C-104,-104 -102,-56 -72,-60', d => h.add().solid(d, 7)); h.add().solid('M-78,-98 C-80,-160 -46,-186 0,-186 C46,-186 80,-160 78,-98 C76,-46 46,-8 0,-8 C-46,-8 -76,-46 -78,-98 Z', 8); const hair = 'M-82,-112 C-92,-190 -44,-216 0,-214 C50,-216 92,-188 82,-112 C70,-140 62,-150 40,-152 C10,-140 -30,-146 -48,-156 C-66,-146 -74,-134 -82,-112 Z'; h.add().solid(hair, 7, { fill: H }); for (const [x, y] of [[-48, -66], [-38, -56], [-56, -56], [48, -66], [38, -56], [56, -56]]) h.dot(x, y, 3, '#c98f4a');
  const face = h.add(), open = face.add(), shut = face.add(); for (const s of [-1, 1]) { open.dot(s * 28, -92, 7); shut.pen(`M${s * 28 - 10},-93 C${s * 28 - 4},-86 ${s * 28 + 4},-86 ${s * 28 + 10},-93`, 5.5); face.pen(`M${s * 14},-116 C${s * 24},-124 ${s * 38},-122 ${s * 44},-114`, 7, { c: H }); } face.pen('M-3,-88 C-12,-72 -10,-66 4,-66', 5).pen('M-14,-38 C-6,-42 8,-42 16,-36', 6).solid('M4,-39 C4,-26 18,-26 17,-36 Z', 4, { fill: '#f3a9a0' }); shut.only(EVER);
  const desk = g.add(); desk.solid(box(-150, -250, 300, 26), 8, { fill: '#e6c591' }); for (const s of [-1, 1]) desk.solid(box(s * 128 - 9, -224, 18, 222), 7, { fill: '#c9cfd6' }); const pa = desk.add(-28, -252); pa.solid('M-84,0 L-60,-26 L92,-26 L84,0 Z', 5).pen('M-46,-10 L20,-10 M-40,-18 L52,-18', 3.6, { c: 'grey' });
  // the arm with the hand he counts on
  const arm = g.add(); arm.pen('M-196,-420 C-268,-330 -250,-268 -150,-306', 84, { taper: [0, 0], flow: 0, rough: 0.4 }).pen('M-196,-420 C-268,-330 -250,-268 -154,-304', 69, { c: G, taper: [0, 0], flow: 0, rough: 0.4 }); const fist = g.add(-118, -330, { r: 12 }), F = [[-46, -34, -30], [-26, -64, -10], [0, -70, 0], [25, -64, 9], [46, -50, 20]].map(([x, y, r]) => { const q = fist.add(x * 0.8, y * 0.42, { r }); q.solid(`M-12,6 L-12,-52 C-12,-70 12,-70 12,-52 L12,6 Z`, 5.5); return q; }); fist.add().solid('M-46,-8 C-50,-40 -30,-48 0,-48 C32,-48 50,-40 46,-6 C44,26 24,40 0,40 C-26,40 -44,24 -46,-8 Z', 6.5).pen('M-20,-44 L-20,-26 M4,-46 L4,-28 M26,-42 L25,-26', 4);
  const other = g.add(); other.pen('M196,-420 C270,-330 250,-262 150,-276', 84, { taper: [0, 0], flow: 0, rough: 0.4 }).pen('M196,-420 C270,-330 250,-262 154,-277', 69, { c: G, taper: [0, 0], flow: 0, rough: 0.4 }); other.add(118, -280, { r: -76, k: 1.5 }, q => q.solid('M-24,2 C-30,-14 -30,-40 -20,-46 C-14,-52 -6,-50 -4,-46 C0,-52 10,-51 12,-46 C18,-50 28,-44 27,-34 C31,-22 28,-8 24,2 Z', 5));
  const ev = F.map(() => []), R = { head: h, count: (at, n) => { ev.forEach(e => e.push([at, n])); F.forEach((q, i) => { const E = ev[i], sp = []; E.forEach(([t, m], j) => { if (i < m) sp.push([t, E[j + 1]?.[0] ?? EVER]); }); q.only().during(...(sp.length ? sp : [[EVER, EVER]])); }); return R; }, look: (at, dx, dy, dur = 0.2) => { face.move(at, { x: dx, y: dy }, dur); return R; }, blink: (...ts) => { open.during(...[-EVER, ...ts.map(t => t + 0.12)].map((t, i) => [t, ts[i] ?? EVER])); shut.only().during(...ts.map(t => [t, t + 0.12])); return R; } }; F.forEach(q => q.only(EVER)); void from; void to; return R;
}

// ------------------------------------------------------------------ the chat, alive, as in lecture 2.3
const alive = (g, fn, ...spans) => { if (fn) g.live = fn; g.calm = true; for (const [t0, t1] of spans) awake(g, t0, t1); return g; };
function eyes(g, x, y, { r = 20, gap = 54, w = 5.5 } = {}) {
  const all = g.add(x, y), open = all.add(), shut = all.add(), P = [], ts = []; for (const s of [-1, 1]) { const X = s * gap / 2; open.solid(disc(X, 0, r, r * 1.12), w); shut.pen(`M${X - r * 0.9},-2 C${X - r * 0.4},${r * 0.6} ${X + r * 0.4},${r * 0.6} ${X + r * 0.9},-2`, w); } for (const s of [-1, 1]) P.push(open.add(s * gap / 2, 0, {}, q => q.dot(0, 0, r * 0.52))); const X = [];
  const set = () => { const L = [...ts.map(v => [v, v + 0.12]), ...X].sort((a, c) => a[0] - c[0]); open.during(...[-EVER, ...L.map(v => v[1])].map((v, i) => [v, L[i]?.[0] ?? EVER])); shut.only().during(...L); }; shut.only(EVER);
  const E = { all, look: (at, dx, dy = 0, dur = 0.16) => { P.forEach((p, i) => p.move(at, { x: (i ? 1 : -1) * gap / 2 + dx * r * 0.44, y: dy * r * 0.44 }, dur)); return E; }, blink: (...t) => { ts.push(...t); set(); return E; }, close: (a, z) => { X.push([a, z]); set(); return E; } }; return E;
}
/** A chat, alive: a blue bubble on two legs. Origin: the floor between its feet; 250 wide, 275 high. */
export function chatty(g, { smile = true } = {}) {
  const legs = [-1, 1].map(s => g.add(s * 36, -54, {}, q => q.pen('M0,-8 L1,46 L18,50', 9))), bob = g.add(0, -48); bob.solid('M-82,-176 L82,-178 C112,-178 124,-164 124,-138 L123,-50 C123,-26 110,-12 84,-12 L-22,-11 C-36,10 -58,24 -90,28 C-74,12 -68,2 -68,-11 L-84,-12 C-110,-12 -123,-26 -123,-50 L-124,-138 C-124,-164 -112,-178 -82,-176 Z', 8, { fill: BLUE });
  const e = eyes(bob, 2, -106, { r: 25, gap: 68 }), steps = [], step = t => steps.find(([a, z]) => t > a && t < z), mouth = bob.add(2, -46); mouth.pen(smile ? 'M-22,-6 C-10,6 10,6 22,-6' : 'M-18,0 L18,-1', 6.5); legs.forEach((l, i) => alive(l, (t, s) => { const q = step(t); if (q) s.r += 30 * Math.sin((t - q[0]) * 19 + i * Math.PI); })); alive(bob, (t, s) => { const q = step(t); if (q) s.y -= 9 * Math.abs(Math.sin((t - q[0]) * 19)); });
  const h = { ...e, g, bob, mouth, walk: (a, z) => { steps.push([a, z]); alive(bob, null, [a, z]); return h; }, nod: (at, n = 2) => { for (let i = 0; i < n; i++) bob.move(at + i * 0.26, { y: -32 }, 0.12).move(at + i * 0.26 + 0.12, { y: -48 }, 0.13); return h; } }; for (const k of ['look', 'blink', 'close']) h[k] = (...a) => { e[k](...a); return h; }; return h;
}
/** A note of music. Origin: its head; 100 high. As in lecture 10.4. */
export const tune = (g, two) => { const head = (x, y) => g.add(x, y, { r: -20 }).solid(disc(0, 0, 22, 16), 5, { fill: '#17191e' }); head(0, 0); g.pen('M20,-6 L20,-108', 8); if (two) { head(74, -10); g.pen('M94,-16 L94,-120', 8).pen('M20,-104 L94,-116', 17); } else g.pen('M20,-108 C32,-78 66,-76 54,-36', 9); return g; };
export { K, turns, flip };
