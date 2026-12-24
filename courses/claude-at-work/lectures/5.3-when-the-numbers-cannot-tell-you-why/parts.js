// Drawings of lecture 5.3: the police line-up with its lamp, the barrel and the cork, the door on the stairs, the web form on two legs.
//   import * as Q from './parts.js';        "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { clamp, lerp, noise } from 'kit/core.js';
import { flatten } from 'kit/looks/marker.js';
import * as P from '../10.3-what-never-to-paste/parts.js';
import * as C from '../../shared.js';

const { O, disc, box, round, both, cut, stir, eyes, SEAT } = P, { BLUE, rect } = C;
export const WATER = '#a9c8f5', WALL = '#f4f6f8', FLOOR = '#e3e8ee', CORK = '#ecd9b0', DARK = '#17191e';

/** A value that goes from one place to the next: track(first, [[film second, value, seconds], ...]) gives a function of the time. */
export const track = (first, steps) => T => { let v = first; for (const [t, to, d] of steps) { if (T <= t) break; const u = clamp((T - t) / Math.max(d, 1e-3)); v = lerp(v, to, u * u * (3 - 2 * u)); } return v; };
/** Something that is painted anew for every frame. fn(canvas, film second, number of the redrawing, zoom). It moves only between the times given to stir(). */
export class Live { constructor(fn, b = [-1100, -700, 1100, 900]) { Object.assign(this, { fn, kind: 'live', layer: 2, phase: 1, len: 0, free: true, t0: -Infinity, t1: -Infinity, box: b }); } tip() { return [0, 0]; } paint(c, T, k, z) { c.save(); this.fn(c, T, k, z); c.restore(); } }
export const live = (g, fn, b) => { g.kids.push(new Live(fn, b)); return g; };
const still = () => {}, wob = (i, k, a = 1.6) => (noise(i * 1.7, k * 3 + i) - 0.5) * a;
/** A closed shape by hand, for things that change shape while they move. */
export const poly = (c, pts, k, { fill = '#fdfdfc', w = 8, ink = DARK, seed = 1 } = {}) => { c.beginPath(); pts.forEach(([x, y], i) => { const X = x + wob(i + seed, k), Y = y + wob(i + seed + 9, k); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = ink; c.stroke(); } };

// ------------------------------------------------------------------ people
/** Somebody who stands on the floor, with legs. y: the floor. Returns the handles of O.cast and { g, legs }. */
export function stand(b, name, x, floor, k, { z, ...o } = {}) { const at = (d = 0) => b.add(x, floor - 134 * k, { k, ...(z === undefined ? {} : { z: z + d }) }), l = at(), legs = P.trousers(l); l.done(); const g = at(0.01), h = O.cast(g, name, o); g.done(); h.g = g; h.low = l; h.legs = legs; h.only = (a, z2) => { for (const q of [l, g]) q.only(a, z2); return h; }; h.by = (t, dx, dy, dur, e) => { for (const q of [l, g]) q.move(t, { x: q.base.x + dx, y: q.base.y + dy }, dur, e); return h; }; return h; }
const trunk = (g, d, w = 7.5) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all).pen([L], w).pen([R], w); return all; };
const FACE = 'M-56,-92 C-58,-140 -36,-162 0,-162 C36,-162 58,-140 56,-92 C56,-56 48,-28 32,-11 C21,0 10,4 0,4 C-10,4 -21,0 -32,-11 C-48,-28 -56,-56 -56,-92 Z', EARS = g => both('M-54,-88 C-70,-96 -76,-70 -64,-58 C-60,-54 -55,-56 -52,-60', d => g.solid(d, 6));
const add = (name, o) => { O.CAST[name] = { side: 1, seat: 'fold', tall: 330, label: '', job: '', arm: [64, -98, 21, 16], chin: -124, jaw: 34, cloth: () => {}, skull: FACE, ears: EARS, ...o }; };
/** The two of the crew who were off sick: one under a woolly hat, one under a blanket. The thermometers come from thermometer(). */
add('ned', { tall: 376, body: g => { const d = trunk(g, 'M-32,-124 C-54,-118 -74,-110 -82,-88 C-88,-62 -86,-26 -86,14'); g.hatch(d, { a: 90, gap: 15, w: 3 }); },
  over: g => { const s = 'M-58,-138 C-66,-112 -50,-92 0,-88 C50,-92 66,-112 58,-138 C30,-122 -30,-122 -58,-138 Z', e = 'M10,-96 L46,-100 L58,-26 L24,-20 Z'; g.add().solid(e, 6.5, { fill: BLUE }); g.add().solid(s, 6.5, { fill: BLUE }).pen('M-40,-112 C-14,-100 18,-100 44,-114', 4); },
  hair: g => { const h = 'M-62,-112 C-68,-172 -34,-196 0,-196 C34,-196 68,-172 62,-112 Z'; g.add(0, -204, q => q.solid(disc(0, 0, 19), 6, { fill: '#dfe3e8' })); g.add().solid(h, 7).felt(h, 'grey', { gap: 15, a: 74 }); g.add().solid('M-68,-108 C-30,-124 30,-124 68,-108 L66,-132 C30,-146 -30,-146 -66,-132 Z', 6.5, { fill: '#dfe3e8' }); },
  face: { eye: [22, -78, 6], brow: [22, -94, 5.5, 13, 'M-13,-3 C-6,-7 6,-3 12,5'], mouth: [0, -24, 13], on: f => f.pen('M-9,-62 C-20,-52 -20,-42 -8,-40 C0,-36 8,-40 11,-48', 5.5) } });
add('pip', { tall: 326, body: g => { trunk(g, 'M-28,-122 C-50,-116 -70,-108 -78,-86 C-84,-60 -82,-26 -82,14'); },
  over: g => { const s = 'M-46,-150 C-84,-128 -104,-96 -106,-60 L-108,16 L108,16 L106,-60 C104,-96 84,-128 46,-150 C44,-112 22,-90 0,-88 C-22,-90 -44,-112 -46,-150 Z'; g.solid(s, 7, { fill: SEAT }).pen('M-98,-44 L98,-46 M-100,-14 L100,-16', 4.5).pen('M-60,-136 L-66,14 M0,-86 L0,14 M60,-136 L66,14', 4); },
  hair: g => { const h = 'M-58,-86 C-74,-126 -62,-156 -44,-162 L-50,-184 L-22,-170 L-8,-194 L8,-170 L34,-186 L36,-162 C66,-152 72,-124 58,-86 C52,-104 48,-116 42,-124 C16,-112 -16,-112 -42,-124 C-48,-116 -52,-104 -58,-86 Z'; g.solid(h, 6.5).felt(h, 'ink', { gap: 13, a: -24, slop: 3 }); },
  face: { eye: [21, -74, 6], brow: [21, -92, 5.5, 12, 'M-12,-3 C-6,-7 6,-3 11,5'], mouth: [0, -24, 12], on: f => f.pen('M-8,-56 C-6,-46 8,-46 10,-56', 5.5) } });
export const thermometer = (h, s = 1) => { const q = h.head.add(s * 8, -20, { r: s > 0 ? 24 : 156 }); q.solid(round(0, -7, 74, 14, 7), 4.6).pen('M34,0 L62,0', 5, { c: 'blue' }); return h; };
/** A constable with a helmet and a moustache. */
add('bobby', { tall: 384, jaw: 38, arm: [72, -98, 23, 17], cloth: (g, d) => g.felt(d, 'ink', { gap: 15 }), body: g => { const d = trunk(g, 'M-34,-126 C-58,-120 -80,-112 -88,-88 C-94,-62 -92,-26 -92,14'); g.felt(d, 'ink', { gap: 18 }); for (const y of [-92, -58, -24]) g.add().solid(disc(0, y, 8), 4.5); g.add().pen('M-54,-96 L-30,-96 M30,-96 L54,-96', 7, { c: 'white' }); },
  over: g => g.add().solid('M-34,-136 C-20,-116 20,-116 34,-136 L30,-116 C16,-102 -16,-102 -30,-116 Z', 6, { fill: '#5d656f' }),
  hair: g => { const h = 'M-60,-116 C-66,-196 -36,-238 0,-240 C36,-238 66,-196 60,-116 Z', br = 'M-82,-104 C-50,-130 50,-130 82,-104 C64,-92 -64,-92 -82,-104 Z'; g.add(0, -246, q => q.solid(disc(0, 0, 11), 6, { fill: '#dfe3e8' })); g.add().solid(h, 7).felt(h, 'ink', { gap: 13, a: -30 }); g.add().solid(disc(0, -160, 25), 6, { fill: '#dfe3e8' }).solid(disc(0, -160, 10), 5); g.add().solid(br, 7).felt(br, 'ink', { gap: 11, a: 4 }); },
  face: { eye: [23, -78, 6], brow: [24, -92, 7, 13], mouth: [0, -20, 15], on: f => { f.pen('M-10,-68 C-24,-58 -22,-44 -8,-44 C0,-40 10,-44 13,-52', 5.5); const m = 'M0,-44 C-12,-52 -36,-48 -42,-34 C-26,-36 -12,-32 0,-36 C12,-32 26,-36 42,-34 C36,-48 12,-52 0,-44 Z'; f.add().solid(m, 5).felt(m, 'ink', { gap: 9, slop: 1 }); } } });

// ------------------------------------------------------------------ the door at the top of the stairs
/** A door leaf on its hinge, in perspective. Origin: the hinge at the threshold. ang(T): 0 is shut, 90 points at you, more than that is folded back to the left. */
export const leaf = (g, w, h, ang) => live(g, (c, T, k) => {
  const a = ang(T) * Math.PI / 180, eye = -h * 0.52, at = ([u, v]) => { const f = 1 / (1 - 0.15 * u * Math.sin(a)); return [u * w * Math.cos(a) * f, eye + (v - eye) * f]; }, pan = (u0, u1, v0, v1, o) => poly(c, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(at), k, o), th = 13 * Math.sin(a);
  pan(0, 1, -h, 0, { fill: SEAT, w: 9 }); const [ex, y0] = at([1, -h]), y1 = at([1, 0])[1]; if (th > 1) poly(c, [[ex, y0], [ex + th, y0 + 4], [ex + th, y1 - 5], [ex, y1]], k, { fill: '#7f9fd4', w: 7, seed: 5 });
  if (Math.abs(Math.cos(a)) > 0.12) { pan(0.15, 0.85, -h * 0.93, -h * 0.56, { fill: '#bcd1f2', w: 5, seed: 11 }); pan(0.15, 0.85, -h * 0.44, -h * 0.07, { fill: '#bcd1f2', w: 5, seed: 15 }); } const [kx, ky] = at([0.9, -h * 0.5]); c.beginPath(); c.ellipse(kx, ky, 6 + 9 * Math.abs(Math.cos(a)), 15, 0, 0, 7); c.fillStyle = '#ffe45c'; c.fill(); c.lineWidth = 6; c.strokeStyle = DARK; c.stroke();
}, [-w * 1.5, -h * 1.4, w * 1.5, h * 0.5]);
/** The door frame with the stairs behind it. Origin: middle of the threshold. Returns { g, inside, leaf }: whoever is in .inside is cut off by the frame. */
export function doorway(b, x, y, { w = 430, h = 740, z = 0, ang }) {
  const g = b.add(x, y, { z }); g.solid(box(-w / 2 - 30, -h - 30, w + 60, h + 30), 9); const p = cut(g, 0, 0, box(-w / 2, -h, w, h)), q = p.add(); q.mask(box(-w / 2, -h, w, h), { c: '#e9eef5' }); q.add().mask(box(-w / 2, -70, w * 0.56, 80), { c: '#d3dcea' }); q.add().pen(`M${-w / 2},-70 L${w * 0.06},-70 L${w * 0.06},-34 L${w * 0.2},-34 L${w * 0.2},4`, 6);
  const rail = q.add(); for (let i = 0; i < 5; i++) rail.pen(`M${-w / 2 + 24 + i * 52},-300 L${-w / 2 + 24 + i * 52},-70`, 5); for (let i = 0; i < 4; i++) rail.pen(`M${w * 0.14 + i * 40},${-272 + i * 42} L${w * 0.14 + i * 40},${-40 + i * 42}`, 5); rail.pen(`M${-w / 2},-306 L${w * 0.06},-307 L${w / 2 + 10},${-306 + 170}`, 13); rail.solid(box(w * 0.06 - 13, -330, 26, 262), 6, { fill: '#c9d5e8' });
  const inside = p.add(); g.add().pen(box(-w / 2, -h, w, h), 8); g.done(); const l = b.add(x - w / 2, y, { z: z + 1.5 }); leaf(l, w, h, ang); return { g, inside, leaf: l };
}

// ------------------------------------------------------------------ paper
/** One answer among twenty: 152 by 226, origin in the middle. Its foot is empty: something can stand there. */
export const answer = (g, w = 7) => g.solid(rect(152, 226), w).pen('M-54,-88 L30,-89', 10).pen('M-54,-64 L48,-65', 5, { c: 'grey' }).pen('M-54,-46 L22,-47', 5, { c: 'grey' });
/** An envelope, light enough to be there thirty times. 150 by 96, origin in the middle. */
export const letter = (g, { w = 6, fill } = {}) => g.solid(rect(150, 96), w, fill ? { fill } : {}).pen('M-72,-44 L-8,10 C-3,14 3,14 8,10 L72,-44', w * 0.8);
/** Scissors. Origin: where the blades cross; they point right, 230 long, and the rings are on the left. snip(from, to): they cut. */
export function scissors(g) {
  const P2 = [1, -1].map(s => { const q = g.add(0, 0, { r: -s * 9 }); q.solid(`M-24,${10 * s} L228,${3 * s} L30,${-15 * s} L-24,${-9 * s} Z`, 6.5, { fill: '#dfe3e8' }); q.pen(`M-16,0 C-50,${8 * s} -66,${20 * s} -80,${30 * s}`, 21, { c: 'blue', taper: [0, 0] }); q.pen(disc(-122, 46 * s, 50, 36), 20, { c: 'blue', taper: [0, 0] }); return q; }); g.add().solid(disc(0, 0, 10), 5);
  return { snip: (a, z) => { P2.forEach((q, i) => stir(q, a, z, (t, s) => { s.r += (i ? 1 : -1) * (6 + 8 * Math.sin(t * 17)); })); } };
}

// ------------------------------------------------------------------ the barrel
/** A barrel that leaks. Origin: middle of the floor under it; 660 wide, 720 high. The hole is at its right side: at (322, -270), 110 high, that is the 3,430. */
export function barrel(g, label) {
  const X = y => { const u = (y + 360) / 360; return 262 + 66 * (1 - u * u); }, side = s => Array.from({ length: 25 }, (_, i) => { const y = -710 + i * 29.6; return [s * X(y), y]; }), body = [...side(-1), ...side(1).reverse()]; g.mask([body], { c: '#f6efe0' });
  for (const u of [-0.72, -0.4, -0.06, 0.3, 0.64]) g.pen([Array.from({ length: 25 }, (_, i) => { const y = -700 + i * 29; return [u * X(y), y]; })], 4.5); g.add().solid('M-262,-710 C-262,-746 262,-746 262,-710 C262,-676 -262,-676 -262,-710 Z', 8, { fill: '#efe3c8' }).pen('M-180,-732 L-184,-690 M-60,-738 L-62,-684 M64,-738 L66,-684 M182,-732 L186,-690', 4.5);
  for (const y of [-626, -500, -128, -20]) { const a = X(y), z = X(y + 46), m = 30, q = g.add(), d = `M${-a - 3},${y} C${-a * 0.4},${y + m} ${a * 0.4},${y + m} ${a + 3},${y} L${z + 3},${y + 46} C${z * 0.4},${y + 46 + m} ${-z * 0.4},${y + 46 + m} ${-z - 3},${y + 46} Z`; q.solid(d, 7, { fill: BLUE }); }
  g.add().pen([side(-1)], 9).pen([side(1)], 9).pen('M-262,0 C-120,24 120,24 262,0', 9); const h = g.add(); h.mask(round(268, -325, 76, 110, 16), { c: DARK }); const p = g.add(-26, -384); p.solid(rect(500, 132), 7); p.write(label, { x: 0, y: 32, size: 92, align: 'center' }); for (const x of [-230, 230]) p.dot(x, 0, 5); return g;
}
/** The water out of the hole, the puddle, and what still drips. th(T): how thick the jet is, 0 to 1; pool(T): how large the puddle. Same origin as the barrel. */
export const jet = (g, th, pool, drip) => live(g, (c, T, k) => {
  const r = 300 * pool(T); if (r > 4) { c.beginPath(); c.ellipse(560 + r * 0.25, 6, r, r * 0.085 + 6, 0, 0, 7); c.fillStyle = WATER; c.fill(); c.lineWidth = 6; c.strokeStyle = '#1d62c9'; c.stroke(); }
  const q = th(T); if (q > 0.03) { const D = lerp(60, 330, q), W = 104 * q, N = 22, mid = u => [318 + D * u, -270 + 268 * u * u], P2 = [], Q2 = []; for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = mid(u), dx = D, dy = 536 * u, L = Math.hypot(dx, dy), hw = W / 2 * lerp(1, 0.72, u) + 3 * Math.sin(u * 14 - T * 22); P2.push([x + dy / L * hw, y - dx / L * hw]); Q2.push([x - dy / L * hw, y + dx / L * hw]); } poly(c, [...P2, ...Q2.reverse()], k, { fill: WATER, w: 7, ink: '#1d62c9' });
    c.strokeStyle = '#fdfdfc'; c.lineCap = 'round'; c.lineWidth = 8 * q; for (let j = 0; j < 9; j++) { const a = (T * 2.1 + j * 0.37) % 1.15, o = ((j * 5) % 7 - 3) / 3.4; c.beginPath(); for (let i = 0; i <= 5; i++) { const u = clamp(a - 0.14 + i * 0.028), [x, y] = mid(u), L = Math.hypot(D, 536 * u), hw = W / 2 * lerp(1, 0.72, u) * o * 0.8; const X = x + 536 * u / L * hw, Y = y - D / L * hw; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
    c.strokeStyle = '#1d62c9'; c.lineWidth = 6; for (let j = 0; j < 7; j++) { const u = (T * 2.6 + j / 7) % 1, a = (j / 7 - 0.5) * 2.4; c.beginPath(); c.arc(318 + D + Math.sin(a) * 130 * u, -8 - Math.cos(a) * 150 * u + 170 * u * u, 7 * (1 - u) + 2, 0, 7); c.fillStyle = WATER; c.fill(); c.stroke(); } }
  const d = drip?.(T); if (d) { for (let j = 0; j < 2; j++) { const u = ((T * 1.5 + j * 0.5) % 1), y = -212 + 212 * u * u; c.beginPath(); c.moveTo(344, y - 20); c.bezierCurveTo(364, y + 4, 358, y + 20, 344, y + 20); c.bezierCurveTo(330, y + 20, 324, y + 4, 344, y - 20); c.fillStyle = WATER; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1d62c9'; c.stroke(); } }
}, [-100, -420, 1100, 120]);
/** A cork with a number on it. Origin: the middle of its thin end; it lies to the right of it, 250 long. */
export function cork(g, text) { const d = 'M0,-47 C60,-54 180,-66 250,-70 C262,-40 262,40 250,70 C180,66 60,54 0,47 C-8,20 -8,-20 0,-47 Z'; g.solid(d, 8, { fill: CORK }); for (const [x, y, r] of [[34, -30, 5], [70, 34, 4], [226, -44, 5], [210, 46, 4], [24, 16, 4], [118, -48, 4], [232, 8, 4]]) g.dot(x, y, r, '#b99f6b'); g.write(text, { x: 134, y: 25, size: 72, align: 'center' }); return g; }
/** A drill on the floor. Origin: the floor under its grip; the bit points left; 640 wide with its cable. */
export function drill(g) {
  g.pen('M48,-14 C80,24 150,-26 200,-8 C250,10 250,-44 206,-40 C160,-34 200,18 330,-4', 11).pen('M330,-4 L352,-6', 24); const q = g.add(0, -118, { r: -7 }), d = 'M-122,-54 L66,-62 C98,-62 108,-46 108,-24 L104,6 L62,12 L84,112 C70,122 30,126 14,120 L-4,18 L-122,10 Z'; q.pen('M-160,-22 L-284,-20', 17).pen('M-276,-30 L-262,-12 M-250,-30 L-236,-12 M-224,-31 L-210,-13 M-198,-31 L-184,-13', 6, { c: 'white' }); q.add().solid('M-122,-46 L-164,-36 L-164,-8 L-122,2 Z', 7, { fill: '#9aa2ab' }); q.add().solid(d, 9, { fill: BLUE }); q.add().pen('M-88,-34 L-30,-37 M-88,-20 L-30,-23 M-88,-6 L-30,-9', 6).solid('M-2,18 L-26,24 C-30,42 -14,50 4,48 Z', 6, { fill: DARK }).pen('M30,40 L62,36 M34,60 L66,56 M38,80 L70,76', 5); q.add().solid(disc(72, -28, 13), 5.5, { fill: '#ffe45c' });
  for (const [x, y, s] of [[-330, -12, 1], [-392, -10, -0.8], [-300, 6, -0.7]]) g.add(x, y, { k: Math.abs(s) }, p => { p.base.sx = Math.sign(s); p.pen('M-26,6 C-30,-22 6,-28 8,-6 C8,10 -14,8 -10,-4 M8,-6 C20,14 34,10 40,0', 6, { c: '#b99f6b' }); }); return g;
}

// ------------------------------------------------------------------ the line-up
/** A wedding cake that nobody ordered any more: three tiers and a strip of tape across. Origin: the floor; 250 wide, 253 high. */
export function cake(g, { tape = true } = {}) {
  g.solid('M-122,0 L122,0 L106,-15 L-106,-15 Z', 7, { fill: '#c9cfd6' }); for (const [w, y, h] of [[206, -15, 78], [150, -93, 66], [96, -159, 54]]) { const q = g.add(); q.solid(box(-w / 2, y - h, w, h), 7); let d = `M${-w / 2},${y - h} L${w / 2},${y - h} L${w / 2},${y - h + 16}`; const n = Math.round(w / 30); for (let i = 0; i < n; i++) { const a = w / 2 - i * w / n, e = a - w / n; d += ` Q${(a + e) / 2},${y - h + 40} ${e},${y - h + 16}`; } q.add().solid(d + ' Z', 5, { fill: SEAT }); }
  g.add(0, -232, { k: 0.72 }, q => q.solid(P.HEART, 7, { fill: BLUE })); if (tape) { const t = g.add(0, -106, { r: -21 }); t.solid(box(-164, -23, 328, 46), 7, { fill: '#fff3ad' }); for (let i = -4; i < 5; i++) t.pen(`M${i * 36 - 12},19 L${i * 36 + 12},-19`, 12, { taper: [0, 0] }); } return g;
}
/** Two shoe soles on the floor, seen from above and in front. Origin: between them; 190 wide, 74 high. */
export const soles = (g, { fill = '#8d96a1', w = 6 } = {}) => { both('M-36,-36 C-20,-36 -14,-22 -18,-8 C-22,4 -18,12 -22,24 C-28,38 -70,38 -76,24 C-80,12 -72,4 -68,-8 C-62,-26 -54,-36 -36,-36 Z', d => g.solid(d, w, { fill })); both('M-72,4 L-20,4', d => g.pen(d, w * 0.8, { c: 'white' })); return g; };
/** The web form, as a person: a sheet of paper with fields, a large button and, in its pocket, six letters that nobody has seen. Origin: the floor between its feet; 330 wide, 470 high. A plug hangs out of it.
 *  Returns { eyes, walk(from, to), nod }. */
export function webform(g, { letters = true, plug = true } = {}) {
  const legs = [-1, 1].map(s => g.add(s * 48, -92, {}, q => { q.pen('M0,-6 L1,78', 13); q.add().solid('M-22,74 C-24,56 18,56 24,70 C48,72 52,92 40,92 L-20,92 Z', 7, { fill: '#5d656f' }); })), bob = g.add(0, -92);
  if (plug) { const p = bob.add(); p.pen('M120,-70 C180,-60 150,30 196,40 C230,50 240,74 236,84', 8); p.add(236, 84, { r: 14 }, q => { q.solid(box(-17, 0, 34, 30), 6, { fill: '#5d656f' }).pen('M-9,30 L-10,46', 7).pen('M9,30 L10,37 M14,44 L24,52', 7); }); }
  const arm = (s, d, x, y) => bob.add().pen(d, 10).add().solid(disc(x, y, 15), 6); arm(-1, 'M-128,-190 C-172,-170 -176,-130 -166,-96', -166, -92); arm(1, 'M130,-190 C172,-176 178,-150 168,-116', 168, -112);
  bob.add().solid('M-134,-368 L92,-370 L134,-326 L134,4 L-134,4 Z', 9).solid('M92,-370 L94,-326 L134,-326 Z', 6, { fill: '#dfe3e8' }); const e = eyes(bob, -14, -318, { r: 21, gap: 60, w: 5.5 });
  for (const y of [-272, -224]) bob.add().pen(`M-106,${y - 6} L${y < -250 ? -46 : -20},${y - 7}`, 6, { c: 'grey' }).solid(box(-106, y, 212, 30), 5.5, { fill: '#f1f4f8' }); const bt = bob.add(0, -152); bt.solid(round(-100, -34, 200, 68, 16), 7, { fill: '#1d62c9' }); bt.write('Send', { x: 0, y: 19, size: 58, align: 'center', pen: 'white', w: 7, read: false });
  const pk = bob.add(0, -64); if (letters) for (let i = 0; i < 6; i++) pk.add(-75 + i * 30, -24 - (i % 2) * 12, { k: 0.42, r: [-9, 5, -3, 8, -5, 9][i] }, q => letter(q, { w: 9 })); pk.add().solid('M-108,-14 L108,-14 L102,58 L-102,58 Z', 7).pen('M-100,2 L100,2', 4);
  const W = { g, eyes: e, bob, walk: (a, z) => { legs.forEach((l, i) => stir(l, a, z, (t, s) => { s.r += 26 * Math.sin(t * 17 + i * Math.PI); })); stir(bob, a, z, (t, s) => { s.y -= 10 * Math.abs(Math.sin(t * 17)); s.r += 2.4 * Math.sin(t * 17); }); return W; } }; return W;
}
/** The dark, with a hole in it wherever a lamp shines. beams(T): [[middle at the lamp, half width there, middle on the floor, half width there], ...]; they must not overlap. */
export const night = (g, beams, { y0 = -482, y1 = 366, a = 0.86, w = 1010, right = w, top = -640, foot = 760, tint = 0.2 } = {}) => live(g, (c, T) => {
  const B = beams(T).filter(q => q[3] > 2), path = ([x0, r0, x1, r1]) => { c.moveTo(x0 - r0, y0); c.lineTo(x1 - r1, y1); c.ellipse(x1, y1, r1, Math.min(r1 * 0.15, 46), 0, Math.PI, 0, true); c.lineTo(x0 + r0, y0); c.closePath(); };
  if (B.length && tint) { c.beginPath(); B.forEach(path); c.fillStyle = `rgba(255,228,92,${tint})`; c.globalCompositeOperation = 'multiply'; c.fill(); c.globalCompositeOperation = 'source-over'; } c.beginPath(); c.rect(-w, top, w + right, foot - top); B.forEach(path); c.fillStyle = `rgba(23,25,30,${a})`; c.fill('evenodd');
}, [-1010, -640, 1720, 760]);
/** A lamp with a shade. Origin: the middle of its lower rim, 180 wide. */
export const lamp = g => { g.pen('M0,-54 L0,-400', 7).solid('M-24,-52 L24,-52 L20,-78 L-20,-78 Z', 6, { fill: '#5d656f' }).solid('M-92,0 L92,0 L50,-56 L-50,-56 Z', 8, { fill: '#5d656f' }); g.add().solid('M-60,0 C-50,22 50,22 60,0 Z', 6, { fill: '#ffe45c' }); return g; };
/** The wall of the line-up. Origin: the middle of the picture; the floor is 330 below. x(T) and r(T): where the light falls and how wide it is; moves: when it moves, [[from, to], ...].
 *  gap: the word on the blue line, which is as high as the hole is deep (520), and the tent under it stands to scale: 3,100 of 3,430, the cake 1,670 of it.
 *  stage: whoever comes later stands in here, in front of the wall and behind the dark. */
export const SPOT = { van: -712, sick: -372, cake: -86, tent: 326, empty: 768 }, FL = 330;
export function lineup(b, X, Y, { k = 1, z = 1, gap = '3,430', x, r, moves = [], dark = 0.86, full = true, tentWord } = {}) {
  const g = b.add(X, Y, { k, z }), w = g.add(), F = FL; w.mask(box(-1010, -640, 2450, 640 + F), { c: WALL }); w.mask(box(-1010, F, 2450, 460), { c: FLOOR }); for (let i = 1; i < 7; i++) w.pen(`M-1010,${F - i * 87} L1440,${F - i * 87 - 1}`, 3.4, { c: 'grey' }); w.pen(`M-1010,${F} L1440,${F - 2}`, 10); const ln = g.add(); ln.pen(`M-1010,${F - 521} L1440,${F - 522}`, 10, { c: 'blue' }); if (gap) ln.write(gap, { x: -888, y: F - 546, size: 92, pen: 'blue', read: full ? undefined : false });
  soles(g.add(SPOT.empty, F + 34, { k: 1.02 })); const v = g.add(SPOT.van, F, { k: 0.5 }); O.tollVan(v, { text: 'TOLLIVER', sub: 'TENTS' }); const pl = v.add(-296, -146, { r: -10 }); for (const a of [38, -38]) pl.add(0, 0, { r: a }, q => q.solid(round(-58, -19, 116, 38, 18), 7, { fill: '#fff3ad' }).dot(-8, 0, 3.6).dot(8, 0, 3.6));
  const sick = [['ned', -76, -1, 0.72], ['pip', 76, 1, 0.7]].map(([n, dx, s, q]) => thermometer(stand(g, n, SPOT.sick + dx, F, q, { pose: 'down', mood: 'worry' }), s)), ck = g.add(SPOT.cake, F); cake(ck); const tn = g.add(SPOT.tent, F, { k: 470 / 350 }); O.smallTent(tn); O.bunting(tn.add(), -178, -206, 178, -206, { sag: 46, n: 7, size: 26 }); if (tentWord) tentWord(tn);
  const stage = g.add(), rail = g.add(); rail.pen('M-1010,-560 L1440,-562', 12); const lp = g.add(0, -482); lamp(lp); g.done(); const dk = g.add(); night(dk, T => [[x(T), 92 + Math.max(0, r(T) - 420), x(T), r(T)]], { a: dark, right: 1440 }); g.kids.splice(g.kids.indexOf(lp), 1); g.kids.push(lp); lp.calm = true; lp.live = (T, s) => { s.x = clamp(x(T), -900, 900); }; for (const [a, e] of moves) { stir(dk, a, e, still); P.awake(lp, a, e); } return { g, van: v, sick, cake: ck, tent: tn, stage, lamp: lp, dark: dk, line: ln };
}
/** A flap of a letter box. Origin: middle of the slot; w wide. lift(at, dur): it opens, and one can look into the dark. */
export function flap(g, w = 176, h = 58) { const s = w / 176; g.solid(round(-w / 2 - 16 * s, -h / 2 - 16 * s, w + 32 * s, h + 32 * s, 12 * s), 7, { fill: '#dfe3e8' }); g.add().mask(box(-w / 2, -h / 2, w, h), { c: DARK }).pen(box(-w / 2, -h / 2, w, h), 5.5); const back = g.add(), f = g.add(0, -h / 2), shut = f.add(), open = f.add(); shut.solid(box(-w / 2 + 3, 2, w - 6, h - 4), 6, { fill: '#c3ccd8' }).pen(`M${-w * 0.16},${h * 0.62} L${w * 0.16},${h * 0.62}`, 6); open.solid(`M${-w / 2 + 3},0 L${w / 2 - 3},0 L${w / 2 + 9},${-h * 0.42} L${-w / 2 - 9},${-h * 0.42} Z`, 6, { fill: '#c3ccd8' }); const show = P.turns({ shut, open }, 'shut'); return { back, lift: (at, dur = 0.5) => { show(at, 'open'); show(at + dur, 'shut'); }, set: (at, v) => show(at, v) }; }
/** A tent as a sign, for rows of ten and twenty: striped, like the ones at the fair. Origin: middle of the ground; 120 wide, 118 high. c: colour of the stripes. dash: only an outline that is not there yet. */
export function sign(g, { w = 6, dash = false, c = YEL } = {}) {
  const R = 'M-60,-66 C-34,-76 -10,-92 0,-116 C10,-92 34,-76 60,-66 Z'; if (dash) return P.dashed(g, [[-50, 0], [-50, -60], [-58, -66], [-22, -82], [0, -114], [22, -82], [58, -66], [50, -60], [50, 0]], { w, c: '#7d8691', p: 24 });
  g.pen('M-48,-64 L-48,0 M48,-64 L48,0', w); g.add().solid(R, w).mask('M-34,-70 C-18,-80 -6,-96 0,-112 L-12,-68 Z', { c }).mask('M34,-70 C18,-80 6,-96 0,-112 L12,-68 Z', { c }).pen('M0,-114 L-12,-67 M0,-114 L12,-67 M0,-114 C-8,-92 -24,-76 -36,-70 M0,-114 C8,-92 24,-76 36,-70', w * 0.55); g.add().solid('M-63,-68 L63,-68 L63,-56 Q54,-40 42,-56 Q32,-40 21,-56 Q10,-40 0,-56 Q-10,-40 -21,-56 Q-32,-40 -42,-56 Q-54,-40 -63,-56 Z', w * 0.85); return g;
}
const YEL = '#ffe45c';
// ------------------------------------------------------------------ the letter box, the rows of tents, the ones without a face
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], CAME = [8, 7, 9, 2, 0, 0, 0];
/** Seven days: a slot in the wall, a mat under it, and one letter for every enquiry that came in. Origin: the middle of Thursday, on the mat; 1760 wide. from: the second at which the first letter falls (left out: they lie there).
 *  Returns { flaps, mat(i), end }: the last letter lands at .end. */
export function post(g, { pitch = 252, slots = true, names = 72, from, gap = 0.046, y0 = -480 } = {}) {
  const flaps = [], X = i => (i - 3) * pitch; let n = 0; for (let i = 0; i < 7; i++) { g.add(X(i), 0).solid('M-104,0 L104,0 L122,34 L-122,34 Z', 6.5, { fill: '#c9cfd6' }).pen('M-88,17 L92,17', 4, { c: 'white' }); if (slots) flaps.push(flap(g.add(X(i), y0, { k: 1.06 }))); if (names) g.write(DAYS[i], { x: X(i), y: (slots ? y0 - 76 : -300), size: names, align: 'center' }); }
  for (let i = 0; i < 7; i++) for (let j = 0; j < CAME[i]; j++, n++) { const q = g.add(X(i) + ((j * 7 + i * 3) % 5 - 2) * 5, -34 - j * 27, { k: 0.94, r: ((j * 5 + i) % 7 - 3) * 1.3 }); letter(q); if (from !== undefined) { P.drop(q, from + n * gap, { from: 300 - j * 20, dur: 0.13 }); } }
  return { flaps, x: X, end: (from ?? 0) + n * gap };
}
const LAST = [450, 980, 2150, 520, 1890, 610, 3100, 430, 340, 1670], BEFORE = [640, 1150, 2280, 480, 390, 560, 1940, 720, 880, 1760];
/** The ten bookings of a week as ten tents; the area of a tent is its value. Origin: middle of the ground; 1720 wide at k 1. Returns the ten groups with .x, .k and .h; number 6 of last week is the fair, number 9 the wedding that was called off. */
export function week(g, which = 'last', { space = 46 } = {}) {
  const V = which === 'last' ? LAST : BEFORE, K = V.map(v => 1.78 * Math.sqrt(v / 3100)), all = K.reduce((a, k) => a + 126 * k, 0) + space * 9; let x = -all / 2; g.pen(`M${-all / 2 - 30},4 L${all / 2 + 30},2`, 6); return K.map((k, i) => { x += 63 * k; const q = g.add(x, 0, { k }); sign(q, { w: 6.5 / Math.sqrt(k) }); Object.assign(q, { px: x, pk: k, ph: 118 * k, v: V[i] }); x += 63 * k + space; return q; });
}
/** Somebody without a face, for the reader's own line-up. Origin: the floor; 220 wide, 446 high. */
export const nobody = (g, { fill = '#c9cfd6', card } = {}) => { g.solid('M-30,-336 C-84,-326 -104,-296 -108,-230 L-104,-150 L-70,-150 L-66,0 L-8,0 L0,-130 L8,0 L66,0 L70,-150 L104,-150 L108,-230 C104,-296 84,-326 30,-336 C44,-352 50,-372 50,-392 C50,-424 28,-446 0,-446 C-28,-446 -50,-424 -50,-392 C-50,-372 -44,-352 -30,-336 Z', 8, { fill }); if (card) { const q = g.add(0, -226); q.solid(rect(card.length < 3 ? 190 : 286, 116), 7); q.write(card, { x: 0, y: card.length < 3 ? 32 : 22, size: card.length < 3 ? 92 : 68, align: 'center', pen: card.length < 3 ? 'ink' : 'blue' }); } return g; };
/** A picture frame. Origin: the middle; w by h inside. */
export const frame = (g, w = 330, h = 440) => { g.solid(rect(w + 56, h + 56), 9, { fill: SEAT }).solid(rect(w, h), 7); g.add().pen(`M-26,${-h / 2 - 28} L0,${-h / 2 - 72} L26,${-h / 2 - 28}`, 5).dot(0, -h / 2 - 74, 8); return g; };
