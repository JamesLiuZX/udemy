// Drawings of lecture 5.1: the stairs, the wooden boxes with numbers on them, Ines from head to shoes with legs that bend, the door at the top.
//   import * as K from './parts.js';     "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { clamp, lerp, noise } from 'kit/core.js';
import { flatten } from 'kit/looks/marker.js';
import * as P from '../10.3-what-never-to-paste/parts.js';
import * as C from '../../shared.js';

const { O, disc, box, round, both, flip, cut, stir, awake, eyes, SEAT } = P, { BLUE, YELLOW, RED, rect } = C;
export const WOOD = '#f6dfa8', LID = '#fbeecb', SIDE = '#dfc286', PALE = '#e9eef5', DARK = '#17191e', EVER = 1e9;

// ------------------------------------------------------------------ painted anew for every frame (as in lecture 5.3)
/** Something that is painted anew for every frame. fn(canvas, film second, number of the redrawing, zoom). It moves only between the times given to stir() or awake(). */
export class Live { constructor(fn, b = [-1100, -700, 1100, 900]) { Object.assign(this, { fn, kind: 'live', layer: 2, phase: 1, len: 0, free: true, t0: -Infinity, t1: -Infinity, box: b }); } tip() { return [0, 0]; } paint(c, T, k, z) { c.save(); this.fn(c, T, k, z); c.restore(); } }
export const live = (g, fn, b) => { g.kids.push(new Live(fn, b)); return g; };
const wob = (i, k, a = 1.5) => (noise(i * 1.7, k * 3 + i) - 0.5) * a, smooth = u => u * u * (3 - 2 * u), TAU = Math.PI * 2;
/** A value that goes from one place to the next: track(first, [[film second, value, seconds], ...]) gives a function of the time. */
export const track = (first, steps) => T => { let v = first; for (const [t, to, d] of steps) { if (T <= t) break; v = lerp(v, to, smooth(clamp((T - t) / Math.max(d, 1e-3)))); } return v; };
/** A thick line with an outline: a leg, a sleeve. */
const limb = (c, pts, w, lw, fill, k, seed = 1, pass) => { c.beginPath(); pts.forEach(([x, y], i) => { const X = x + wob(seed + i, k), Y = y + wob(seed + i + 7, k); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.lineJoin = c.lineCap = 'round'; if (pass !== 'fill') { c.strokeStyle = DARK; c.lineWidth = w + lw * 2; c.stroke(); } if (pass !== 'ink') { c.strokeStyle = fill; c.lineWidth = w; c.stroke(); } };
/** Hip, knee and ankle: the knee goes towards dir. */
const bend = (hx, hy, ax, ay, L, dir) => { let dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy) || 1; const m = 2 * L * 0.998; if (d > m) { ax = hx + dx * m / d; ay = hy + dy * m / d; dx = ax - hx; dy = ay - hy; d = m; } const h = Math.sqrt(Math.max(0, L * L - d * d / 4)); return [[hx, hy], [(hx + ax) / 2 + dy / d * dir * h, (hy + ay) / 2 - dx / d * dir * h], [ax, ay]]; };

// ------------------------------------------------------------------ the boxes and the stairs
/** A wooden box with a number on it. Origin: the middle of its lower edge. The number decides how wide it is: g.w and g.h. */
export function crate(g, text, { size = 40, h = size * 1.34, pad = 0.42, min = 1.36, c = 'blue', read = false, lid = true } = {}) {
  const top = g.add(), f = g.add(), q = g.add(), t = q.write(text, { x: 0, y: -h * 0.5 + size * 0.35, size, align: 'center', pen: c, read }), w = Math.max(min * size, t.w + size * pad * 2), d = size * 0.36, e = d * 0.6, lw = clamp(size * 0.12, 4.2, 10);
  if (lid) top.solid(`M${-w / 2},${-h} L${-w / 2 + d},${-h - e} L${w / 2 + d},${-h - e} L${w / 2},${-h} Z`, lw, { fill: LID }).solid(`M${w / 2},${-h} L${w / 2 + d},${-h - e} L${w / 2 + d},${-e} L${w / 2},0 Z`, lw, { fill: SIDE });
  f.solid(box(-w / 2, -h, w, h), lw, { fill: WOOD }); f.pen(`M${-w / 2 + lw},${-h * 0.87} L${w / 2 - lw},${-h * 0.87} M${-w / 2 + lw},${-h * 0.13} L${w / 2 - lw},${-h * 0.13}`, lw * 0.5, { c: '#b08d4c', taper: [0, 0] }); g.w = w; g.h = h; g.words = t; return g;
}
/** A small box with a scribble instead of a number: for a page full of them. Origin: middle of the lower edge. */
export function cratelet(g, w = 80, h = 54) { const d = 16, e = 10, lw = 6; return g.solid(`M${-w / 2},${-h} L${-w / 2 + d},${-h - e} L${w / 2 + d},${-h - e} L${w / 2},${-h} Z`, lw, { fill: LID }).solid(`M${w / 2},${-h} L${w / 2 + d},${-h - e} L${w / 2 + d},${-e} L${w / 2},0 Z`, lw, { fill: SIDE }).solid(box(-w / 2, -h, w, h), lw, { fill: WOOD }).pen(`M${-w * 0.28},${-h * 0.46} C${-w * 0.1},${-h * 0.62} ${w * 0.05},${-h * 0.32} ${w * 0.27},${-h * 0.5}`, 8, { c: 'blue' }); }
/** The place of a small box that is not there. Same origin as a box. */
export const gapbox = (g, w = 70, h = 54, { lw = 6, c = 'ink', p = 22 } = {}) => P.dashed(g, [[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]], { w: lw, c, p });
/** The places of a staircase from the side. x, y: the foot of the first step. u: its size (1: Ines is 0.54, a digit 40 high). step(i): [middle, height] of step i, from 0; land: the edge of the landing; rail(X): the height of the rail there. */
export const steps = (x, y, u = 1, n = 8) => { const t = 112 * u, r = 44 * u; return { u, t, r, n, x, y, step: i => [x + (i + 0.5) * t, y - (i + 1) * r], land: [x + n * t, y - n * r], floor: y, rail: X => y - Math.min((X - x) / t + 0.5, n) * r - 112 * u }; };
/** A staircase from the side, on the wall: { g, ...steps }. */
export function stairs(b, x, y, { u = 1, n = 8, left = 700, right = 560, drop = 520, rail = true, z = 0, fill = PALE } = {}) {
  const S = steps(x, y, u, n), { t, r } = S, g = b.add(x, y, { z }), X = n * t, Y = -n * r, w = 7 + 3.2 * u; let line = `M${-left},0 L0,0`; for (let i = 0; i < n; i++) line += ` L${i * t},${-(i + 1) * r} L${(i + 1) * t},${-(i + 1) * r}`; line += ` L${X + right},${Y}`;
  if (rail) { const R = g.add(), H = 112 * u; for (let i = 0; i < n; i++) R.pen(`M${(i + 0.5) * t},${-(i + 1) * r} L${(i + 0.5) * t},${-(i + 1) * r - H}`, 3 + 2 * u, { c: '#b4bdc9', taper: [0, 0] }); for (let q = X + t * 0.7; q < X + right; q += t * 1.2) R.pen(`M${q},${Y} L${q},${Y - H}`, 3 + 2 * u, { c: '#b4bdc9', taper: [0, 0] }); R.pen(`M${t * 0.5 - 34 * u},${-r - H + 13 * u} L${(n - 0.5) * t},${Y - H} L${X + right},${Y - H}`, 7 + 5 * u, { c: '#8b97a8', taper: [0, 0] }); }
  g.add().mask(line + ` L${X + right},${drop} L${-left},${drop} Z`, { c: fill }); const q = g.add(); for (let i = 0; i < n; i++) q.pen(`M${i * t + 6},${-(i + 1) * r + 11 * u} L${(i + 1) * t - 4},${-(i + 1) * r + 11 * u}`, 3 + 1.6 * u, { c: '#b9c4d4', taper: [0, 0] }); g.add().pen(line, w, { taper: [0, 0] }); g.done(); return { g, ...S };
}
/** Which box stands on which step, from the lowest one up. The thirteen come in the order in which the answer names them (stairs, report: stairs, run 9). */
export const ORDER = ['59', '26', '2', '38', '8', '7,370', '10', '10,800', '32%', '1,890', '1,670', '3,100', '640'];
export const PACK = [['59'], ['26', '1,890'], ['2', '32%'], ['38', '1,670'], ['8', '3,100'], ['7,370'], ['10', '640'], ['10,800']];
/** Where the box with this number stands: [x, y, how far in front]. A box on a higher step lies over the side of the one below it, never over its number. */
export function place(st, name, { pack = PACK, size = 40, small = 29 } = {}) { const i = pack.findIndex(q => q.includes(name)), j = pack[i].indexOf(name), [x, y] = st.step(i), under = pack[i].slice(0, j).reduce((a, q) => a + (q === '32%' ? small : size) * 1.34 * st.u, 0); return [x + (name === '10,800' ? 26 : j ? -12 : 0) * st.u, y - under, i * 0.02 + j * 0.01]; }

// ------------------------------------------------------------------ people
const SHOE = { ines: [32, 1, 10, DARK], kofi: [34, 1.08, 4, 'white'], you: [34, 1.08, 12, DARK], bram: [48, 1.3, 14, '#9aa2ab'], fay: [36, 1.08, 14, DARK], banker: [32, 1, 12, DARK] }, CLOTH = { ines: '#8b939c', kofi: '#5d656f', you: '#8b939c', bram: '#aab2bb', fay: '#aab2bb', banker: '#5d656f' }, TOE = 'M-23,0 C-29,-22 -20,-41 0,-41 C20,-41 29,-22 23,0 Z';
/** One of our people from head to shoes, from the front, as in lecture 4.1. Origin: the floor between the feet; about 540 high. step(from, to): the legs walk. */
export function stand(g, name, { pose = 'down', leg = 210, mood, side, sheet } = {}) {
  const Q = O.CAST[name], [gap, k, turn, shoe] = SHOE[name], c = CLOTH[name], w = Q.arm[0] + (pose === 'down' ? 38 : 22), a = gap + 27 * k, i = gap - 19 * k, low = g.add(), feet = [-1, 1].map(s => low.add(s * gap, 0, { r: s * turn, k }, q => q.solid(TOE, 6, { fill: shoe })));
  low.add().solid(`M${-w},${-leg - 2} L${w},${-leg - 2} C${w + 4},${-leg + 60} ${a + 12},-110 ${a},-30 L${i},-28 C${i},-80 6,${-leg + 120} 0,${-leg + 92} C-6,${-leg + 120} ${-i},-80 ${-i},-28 L${-a},-30 C${-a - 12},-110 ${-w - 4},${-leg + 60} ${-w},${-leg - 2} Z`, 7, { fill: c }); const up = g.add(0, -leg), H = O.cast(up, name, { pose, mood, side, sheet });
  if (pose === 'down') { const f = g.add(); for (const s of [-1, 1]) f.mask(`M${s * (Q.arm[0] - 6)},${-leg + 8} L${s * (w - 2)},${-leg - 8} L${s * (w - 3)},${-leg + 74} L${s * (Q.arm[0] - 8)},${-leg + 74} Z`, { c }).pen(`M${s * (Q.arm[0] - 10)},${-leg + 10} L${s * (w + 1)},${-leg - 9}`, 6).pen(`M${s * w},${-leg - 8} L${s * (w + 1)},${-leg + 74}`, 7); }
  return Object.assign(H, { g, up, leg, step: (t0, t1) => { feet.forEach((f, n) => stir(f, t0, t1, (t, s) => { s.y -= 34 * Math.max(0, Math.sin(t * 17 + n * Math.PI)); s.r += 10 * Math.sin(t * 17 + n * Math.PI); })); stir(g, t0, t1, (t, s) => { s.y -= 12 * Math.abs(Math.sin(t * 17)); s.r += 2 * Math.sin(t * 8.5); }); } });
}
// The arms of the kit, for poses that it doesn't have: a copy of tube(), arm() and four of the hands of marker-office.js, which are not exported.
const HANDS = { none: () => {},
  open: g => g.solid('M-15,3 C-17,-8 -20,-17 -24,-23 C-36,-29 -46,-41 -42,-48 C-36,-55 -24,-46 -14,-37 C-16,-52 -18,-69 -11,-73 C-3,-76 1,-62 2,-48 C4,-64 7,-79 15,-78 C23,-76 19,-58 16,-46 C21,-58 28,-69 35,-65 C41,-60 33,-46 28,-36 C35,-42 44,-46 47,-40 C49,-32 37,-20 28,-10 C23,-5 19,-1 16,3 Z', 6),
  fist: g => g.solid('M-15,3 C-22,-8 -27,-20 -25,-32 C-24,-46 -12,-52 2,-50 C16,-52 26,-44 25,-32 C27,-20 21,-7 15,3 Z', 6).pen('M-25,-34 C-14,-29 -4,-30 4,-34', 4).pen('M-24,-21 C-14,-16 -4,-17 3,-21', 4).pen('M2,-49 C10,-42 10,-26 3,-17', 4),
  flat: g => g.solid('M-17,3 C-20,-6 -23,-14 -24,-20 C-34,-24 -40,-34 -35,-40 C-30,-44 -24,-38 -21,-33 C-22,-46 -20,-60 -13,-60 C-7,-60 -6,-52 -6,-44 C-6,-58 -2,-68 5,-67 C12,-66 11,-54 10,-45 C13,-56 18,-62 24,-59 C30,-55 26,-44 24,-36 C28,-42 34,-42 35,-36 C36,-26 25,-10 18,3 Z', 6),
  plate: g => g.solid('M-16,4 C-22,-10 -40,-16 -58,-18 C-68,-20 -66,-34 -54,-33 C-30,-34 26,-34 52,-32 C64,-32 64,-18 52,-17 C36,-14 22,-8 16,4 Z', 6) };
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
function tube(S, E, W, a, b, rnd, bnd = 0.46) {
  const u = mix(E, S, bnd), v = mix(E, W, bnd), Q = []; for (let i = 0; i < 6; i++) Q.push(mix(S, u, i / 6)); for (let i = 0; i <= 8; i++) Q.push(mix(mix(u, E, i / 8), mix(E, v, i / 8), i / 8)); for (let i = 1; i <= 6; i++) Q.push(mix(v, W, i / 6));
  const n = Q.length - 1, N = Q.map((_, i) => { const q = Q[Math.max(0, i - 1)], r = Q[Math.min(n, i + 1)], L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[1] - q[1]) / L, (q[0] - r[0]) / L]; }), off = k => Q.map((p, i) => { const w = lerp(a, b, i / n) * k; return [p[0] + N[i][0] * w, p[1] + N[i][1] * w]; });
  const ahead = L => L.filter((p, i) => !i || (p[0] - L[i - 1][0]) * -N[i][1] + (p[1] - L[i - 1][1]) * N[i][0] > 0), out = off(1), inn = off(-1), cap = (rnd ? [180, 150, 120, 90, 60, 30] : [80, 55, 28]).map(d => { const q = d * Math.PI / 180, [x, y] = N[0]; return [S[0] + a * (Math.cos(q) * x + Math.sin(q) * y), S[1] + a * (Math.cos(q) * y - Math.sin(q) * x)]; });
  return { all: [...cap, ...ahead(out), ...ahead(inn).reverse()], edge: [...cap, ...ahead(out), ...ahead(rnd ? inn : inn.slice(5)).reverse()], out, inn };
}
/** One arm of a person of the cast: E and W are the elbow and the wrist of an arm on the right; side -1 mirrors them. Returns { hand, sleeve }. */
export function arm(g, who, side, E, W, hand = 'none', turn = 0, up) {
  const Q = O.CAST[who], [x, y, a, b] = Q.arm, m = L => L.map(p => [p[0] * side, p[1]]), u = [x - E[0], y - E[1]], v = [W[0] - E[0], W[1] - E[1]], two = up || (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) > 0.5, c = (a + b) / 2 + 1;
  const piece = (q, t, cuff) => { q.mask([m(t.all)]); Q.cloth(q, [m(t.all)], (i, j = i) => [m([t.out[i], t.inn[j]])]); q.pen([m(t.edge)], 7); if (cuff) q.pen([m([t.out[18], mix(t.out[18], t.inn[18], 0.5), t.inn[18]])], 4, { phase: 1 }); };
  if (two) piece((up || g).add(), tube([x, y], mix([x, y], E, 0.5), E, a, c)); const H = g.add(W[0] * side, W[1], { r: side * (Math.atan2(v[0], -v[1]) * 57.3 + turn) }), F = g.add(); H.base.sx = side; HANDS[hand](H); piece(F, two ? tube(E, mix(E, W, 0.5), W, c, b, true) : tube([x, y], E, W, a, b), hand !== 'none'); return { hand: H, sleeve: F };
}
/** A small telephone in a hand. Origin: the wrist; it stands up from it. */
export const mobile = g => { g.solid(round(-19, -92, 38, 70, 9), 6, { fill: DARK }).mask(round(-12, -84, 24, 50, 4), { c: '#cfe0f6' }); return g; };

// ------------------------------------------------------------------ Ines on the stairs: legs that bend
/** Where two feet are. p: the two places at the start, on the wall; S: [[film second, foot (0 left, 1 right), x, y, seconds, how high it is lifted], ...]. A foot goes up first and then across, and down the other way round. */
function gait(p, S, k) {
  const F = [0, 1].map(i => S.filter(q => q[1] === i).sort((a, b) => a[0] - b[0]));
  const foot = (i, T) => { let [x, y] = p[i], up = 0, turn = 0; for (const [t, , X, Y, d, l = 26 * k] of F[i]) { if (T <= t) break; const u = clamp((T - t) / d), v = Y < y ? smooth(clamp(u * 1.45)) : smooth(clamp(u * 1.45 - 0.45)); x = lerp(x, X, smooth(u)); y = lerp(y, Y, v); if (u < 1) { up = l * 4 * u * (1 - u); turn = 20 * Math.sin(u * TAU); break; } } return [x, y - up, y, turn]; };
  const raw = T => { const a = foot(0, T), c = foot(1, T); return [(a[0] + c[0]) / 2, Math.max(a[2], c[2])]; }, t0 = Math.min(EVER, ...S.map(q => q[0])) - 0.15, t1 = Math.max(-EVER, ...S.map(q => q[0] + q[4])) + 0.15;
  return { foot, t0, t1, body: T => { let x = 0, y = 0; for (let j = -3; j <= 3; j++) { const q = raw(T + j * 0.04); x += q[0] / 7; y += q[1] / 7; } return [x, y]; } };
}
const SOLE = 'M-20,-40 L17,-41 C19,-27 45,-26 52,-11 C54,-3 51,0 45,0 L-20,0 C-28,0 -27,-22 -20,-40 Z';
/** Ines (or somebody else with plain sleeves) from head to shoes. Her feet go where S says, and the body follows. at: the two feet at the start, on the wall. dir 1: to the right.
 *  hands: { L: [x, y] or T => [x, y], R: ..., } the wrists in units of the body; hold: { R: g => drawing in that hand }; kind: { L: 'fist' }; lean(T): degrees. more: movement outside of S, [[from, to], ...].
 *  Returns the handles of O.cast with { low, up, hip(T), at(T, x, y): a point of the body on the wall }. */
export function climber(b, name, { k = 0.54, z = 3, at: p, S = [], dir = 1, mood, hands = {}, hold = {}, kind = {}, front = {}, lean = () => 0, lead = 4, more = [], from = -EVER, to = EVER, trousers = CLOTH[name] || '#8b939c' } = {}) {
  const G = gait(p, S, k), H = 231 * k, L = 97 * k, ank = 34 * k, lw = 7 * k, off = 17 * k, shoe = new Path2D(SOLE), low = b.add(0, 0, { z }), up = b.add(0, 0, { z: z + 0.02, k }); let memo = [NaN];
  const hip = T => { if (memo[0] === T) return memo[1]; const [bx, by] = G.body(T), x = bx + lead * k * dir; let y = by - H; for (const i of [0, 1]) { const f = G.foot(i, T), hx = x + (i ? off : -off), m = 2 * L * 0.99, dx = Math.min(Math.abs(f[0] - hx), m * 0.96); y = Math.max(y, f[1] - ank - 12 * k - Math.sqrt(m * m - dx * dx)); } memo = [T, [x, y]]; return memo[1]; };
  live(low, (c, T, q) => {
    const [x, y] = hip(T), leg = i => { const f = G.foot(i, T), a = f[3] * Math.PI / 180; return { pts: bend(x + (i ? off : -off), y + 12 * k, f[0] - Math.sin(a) * ank * 0.4 * dir, f[1] - ank, L, dir), f }; }, far = leg(dir > 0 ? 0 : 1), near = leg(dir > 0 ? 1 : 0);
    const sole = ({ f }) => { c.save(); c.translate(f[0], f[1] - ank * 0.9); c.rotate(f[3] * dir * Math.PI / 180); c.translate(0, ank * 0.9); c.scale(k * dir, k); c.fillStyle = shoeFill; c.fill(shoe); c.lineWidth = 6.5; c.lineJoin = 'round'; c.strokeStyle = DARK; c.stroke(shoe); c.restore(); }, shoeFill = SHOE[name]?.[3] === 'white' ? '#fdfdfc' : '#3a4048';
    sole(far); limb(c, far.pts, 43 * k, lw, shade(trousers), q, 3); sole(near); const pelvis = [[x - 58 * k, y + 14 * k], [x + 58 * k, y + 14 * k]]; limb(c, pelvis, 52 * k, lw, trousers, q, 9, 'ink'); limb(c, near.pts, 46 * k, lw, trousers, q, 5, 'ink'); limb(c, pelvis, 52 * k, lw, trousers, q, 9, 'fill'); limb(c, near.pts, 46 * k, lw, trousers, q, 5, 'fill');
  }, [Math.min(...p.map(q => q[0]), ...S.map(q => q[2])) - 170 * k, Math.min(...p.map(q => q[1]), ...S.map(q => q[3])) - 330 * k, Math.max(...p.map(q => q[0]), ...S.map(q => q[2])) + 170 * k, Math.max(...p.map(q => q[1]), ...S.map(q => q[3])) + 40 * k]);
  const g = up.add(), h = O.cast(g, name, { pose: 'none', mood }), Q = O.CAST[name], wrist = (s, T) => { const w = hands[s], d = s === 'R' ? 1 : -1; return typeof w === 'function' ? w(T) : w || [d * (Q.arm[0] + 24), 10, d * 174]; };
  for (const s of ['L', 'R']) { const d = s === 'R' ? 1 : -1, near = front[s] ?? !!hold[s], A2 = g.kids[1], F2 = near ? h.front : A2, H2 = F2.add(), kindOf = kind[s] || 'fist'; H2.base.sx = d; HANDS[kindOf](H2);
    if (hold[s]) { const w = H2.add(); hold[s](w); if (kindOf !== 'plate') { H2.kids.pop(); H2.kids.unshift(w); } } H2.live = (T, st) => { const [x, y, r = 0] = wrist(s, T); st.x = x; st.y = y; st.r = r; }; H2.calm = true;
    const elbow = T => { const [x, y] = wrist(s, T), S0 = [d * Q.arm[0], Q.arm[1]], score = e => e[1][1] + 0.7 * d * e[1][0], one = bend(...S0, x, y, 76, 1), two = bend(...S0, x, y, 76, -1); return score(one) > score(two) ? one : two; };
    if (near) { live(A2.add(), (c, T, q) => limb(c, elbow(T).slice(0, 2), 34, 7, '#fdfdfc', q, 21 + d), [-400, -500, 400, 300]); live(F2.add(), (c, T, q) => limb(c, elbow(T).slice(1), 31, 7, '#fdfdfc', q, 25 + d), [-400, -500, 400, 300]); } else live(F2.add(), (c, T, q) => limb(c, elbow(T), 33, 7, '#fdfdfc', q, 21 + d), [-400, -500, 400, 300]); }
  up.done(); up.calm = true; up.live = (T, s) => { const [x, y] = hip(T); s.x = x; s.y = y; s.r += lean(T); }; for (const q of [low, up]) { if (S.length) awake(q, G.t0, G.t1); for (const [a, e] of more) awake(q, a, e); q.only(from, to); }
  return Object.assign(h, { low, up, hip, k, feet: G, show: (a, e) => { low.only(a, e); up.only(a, e); } });
}
const shade = c => ({ '#8b939c': '#747c86', '#5d656f': '#4a515a', '#aab2bb': '#929aa4' })[c] || c;
/** Steps for a walk up free stairs: one step each, from step i to step j, starting with the right foot. */
export const upstairs = (st, i, j, t0, pace = 0.42, { lift = 14, x = 0 } = {}) => { const S = []; let t = t0, f = 1; for (let q = i; q <= j; q++) { const [X, Y] = st.step(q); S.push([t, f, X + x * st.u + (f ? 8 : -8) * st.u, Y, pace * 1.05, lift * st.u]); t += pace; f = 1 - f; } const [X, Y] = st.step(j); S.push([t, f, X + x * st.u + (f ? 14 : -14) * st.u, Y, pace * 0.9, lift * st.u]); return S; };

// ------------------------------------------------------------------ two new people
const trunk = (g, d, w = 7.5) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all).pen([L], w).pen([R], w); return all; };
const add = (name, o) => { O.CAST[name] = { side: 1, seat: 'fold', tall: 330, label: '', job: '', arm: [66, -98, 21, 16], chin: -124, jaw: 34, cloth: () => {}, skull: 'M-56,-92 C-58,-140 -36,-162 0,-162 C36,-162 58,-140 56,-92 C56,-56 48,-28 32,-11 C21,0 10,4 0,4 C-10,4 -21,0 -32,-11 C-48,-28 -56,-56 -56,-92 Z', ears: g => both('M-54,-88 C-70,-96 -76,-70 -64,-58 C-60,-54 -55,-56 -52,-60', d => g.solid(d, 6)), ...o }; };
/** From the fair: a straw hat with a blue band and a flower, a striped shirt, a bow tie. */
add('fay', { tall: 362, jaw: 38, arm: [68, -98, 22, 16], cloth: (g, d) => g.hatch(d, { a: 90, gap: 13, w: 4, c: 'blue' }), body: g => { const d = trunk(g.add(), 'M-32,-126 C-54,-118 -76,-110 -84,-88 C-90,-62 -88,-26 -88,14'); g.kids.at(-1).hatch(d, { a: 90, gap: 16, w: 4.4, c: 'blue' }); },
  over: g => { g.add(0, 0, q => both('M-30,-134 L-2,-104 L-22,-84 L-46,-118 Z', d => q.solid(d, 6))); g.add(0, -100, q => { both('M0,0 C-14,-18 -40,-24 -44,-14 C-46,0 -46,10 -42,18 C-34,24 -14,12 0,0 Z', d => q.solid(d, 5.5, { fill: YELLOW })); q.solid(disc(0, 0, 9), 5, { fill: YELLOW }); }); },
  hair: g => { const c = 'M-52,-126 L-50,-186 C-20,-194 20,-194 50,-186 L52,-126 Z', r = 'M-100,-122 C-96,-138 -40,-144 0,-144 C40,-144 96,-138 100,-122 C92,-106 40,-104 0,-104 C-40,-104 -92,-106 -100,-122 Z'; both('M-56,-104 C-70,-96 -72,-78 -62,-66 L-52,-72 L-50,-104 Z', d => g.solid(d, 6, { fill: '#9aa2ab' })); const h = g.add(0, 0, { r: -4 }); h.add().solid(c, 7, { fill: '#f7e6b4' }); h.add().solid('M-52,-150 C-20,-158 20,-158 52,-150 L52,-124 C20,-132 -20,-132 -52,-124 Z', 6, { fill: BLUE }); h.add().solid(r, 7, { fill: '#f7e6b4' }).pen('M-70,-122 C-30,-116 30,-116 70,-122', 3.6, { c: '#b08d4c' }); h.add(44, -160, { k: 0.62 }, q => { for (let i = 0; i < 6; i++) q.add(0, 0, { r: i * 60 }, p => p.solid('M-8,-10 C-20,-30 -10,-42 0,-42 C10,-42 20,-30 8,-10 Z', 7)); q.solid(disc(0, 0, 13), 7, { fill: YELLOW }); }); },
  face: { eye: [22, -74, 6.5], brow: [23, -92, 7, 13], mouth: [0, -26, 22], on: f => { f.pen('M-10,-62 C-22,-54 -20,-42 -8,-42 C0,-38 8,-42 11,-48', 5.5); both('M-44,-46 C-38,-40 -30,-40 -26,-46', d => f.pen(d, 3.6)); } } });
/** From the bank: round glasses, a parting as straight as a ruler, a dark suit, a pencil behind the ear. */
add('banker', { tall: 320, jaw: 27, chin: -126, arm: [64, -98, 21, 16], cloth: (g, d) => g.felt(d, 'ink', { gap: 14, a: -58 }), body: g => { const q = g.add(), d = trunk(q, 'M-28,-128 C-48,-120 -72,-112 -80,-88 C-86,-62 -84,-26 -84,14'); q.felt(d, 'ink', { gap: 18, a: -58 }); },
  over: g => { g.add().solid('M-27,-128 C-12,-104 12,-104 27,-128 L4,-20 L-4,-20 Z', 6); g.add(0, 0, q => both('M-25,-136 L-2,-104 L-18,-84 L-38,-120 Z', d => q.solid(d, 6))); const t = 'M-9,-100 L9,-100 L6,-86 L13,-40 L0,-22 L-13,-40 L-6,-86 Z'; g.add().solid(t, 5.5, { fill: BLUE }); g.add().pen('M40,-52 L62,-56', 5, { c: 'white' }); },
  skull: 'M-48,-96 C-50,-138 -30,-158 0,-158 C30,-158 50,-138 48,-96 C48,-60 38,-30 22,-10 C13,0 6,4 0,4 C-6,4 -13,0 -22,-10 C-38,-30 -48,-60 -48,-96 Z', ears: g => both('M-46,-88 C-64,-98 -70,-68 -56,-56 C-51,-52 -46,-54 -43,-59', d => g.solid(d, 6)),
  hair: g => { const h = 'M-50,-92 C-62,-146 -36,-172 -6,-170 L4,-160 L12,-170 C40,-170 62,-144 50,-92 C48,-112 42,-126 30,-132 C14,-136 4,-140 2,-154 C0,-138 -14,-136 -30,-132 C-42,-126 -48,-112 -50,-92 Z'; g.solid(h, 6.5).felt(h, 'ink', { gap: 12, a: -70, slop: 2 }); g.add(62, -96, { r: 64 }, q => { q.solid('M-6,-40 L6,-40 L6,34 L0,50 L-6,34 Z', 4.6, { fill: YELLOW }).dot(0, 46, 2.6); }); },
  face: { eye: [22, -76, 5.5], brow: [23, -104, 5, 12, 'M-12,4 C-6,-8 5,-8 12,1'], mouth: [0, -24, 17], on: f => { f.oval(-22, -76, 20, 20, 5).oval(22, -76, 20, 20, 5).pen('M-3,-79 C-1,-83 1,-83 3,-79', 5).pen('M0,-62 L10,-46 C5,-41 -2,-42 -5,-45', 5); } } });

// ------------------------------------------------------------------ the door at the top (the same as in lecture 5.3)
const poly = (c, pts, k, { fill = '#fdfdfc', w = 8, seed = 1 } = {}) => { c.beginPath(); pts.forEach(([x, y], i) => { const X = x + wob(i + seed, k), Y = y + wob(i + seed + 9, k); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = DARK; c.stroke(); } };
/** A door leaf on its hinge, in perspective. Origin: the hinge at the threshold. ang(T): 0 is shut, 90 points at you, more than that is folded back. */
export const leaf = (g, w, h, ang, side = 1) => { const q = h / 740; return live(g, (c, T, k) => {
  c.scale(side, 1); const a = ang(T) * Math.PI / 180, eye = -h * 0.52, at = ([u, v]) => { const f = 1 / (1 - 0.15 * u * Math.sin(a)); return [u * w * Math.cos(a) * f, eye + (v - eye) * f]; }, pan = (u0, u1, v0, v1, o) => poly(c, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(at), k, o), th = 13 * q * Math.sin(a), W = 4 + 5 * q;
  pan(0, 1, -h, 0, { fill: SEAT, w: W }); const [ex, y0] = at([1, -h]), y1 = at([1, 0])[1]; if (th > 1) poly(c, [[ex, y0], [ex + th, y0 + 4 * q], [ex + th, y1 - 5 * q], [ex, y1]], k, { fill: '#7f9fd4', w: W * 0.8, seed: 5 });
  if (Math.abs(Math.cos(a)) > 0.12) { pan(0.15, 0.85, -h * 0.93, -h * 0.56, { fill: '#bcd1f2', w: W * 0.56, seed: 11 }); pan(0.15, 0.85, -h * 0.44, -h * 0.07, { fill: '#bcd1f2', w: W * 0.56, seed: 15 }); } const [kx, ky] = at([0.9, -h * 0.5]); c.beginPath(); c.ellipse(kx, ky, (6 + 9 * Math.abs(Math.cos(a))) * q, 15 * q, 0, 0, 7); c.fillStyle = YELLOW; c.fill(); c.lineWidth = W * 0.7; c.strokeStyle = DARK; c.stroke();
}, [-w * 1.5, -h * 1.4, w * 1.5, h * 0.5]); };
/** A door in its frame. Origin: middle of the threshold. room: what is behind it (a colour). Returns { g, inside, leaf }: whoever is in .inside is cut off by the frame. moves: when the leaf moves, [[from, to], ...]. */
export function doorway(b, x, y, { w = 430, h = 740, z = 1, ang = () => 0, room = '#fff4cf', side = 1, moves = [] } = {}) {
  const q = h / 740, g = b.add(x, y, { z }); g.solid(box(-w / 2 - 30 * q, -h - 30 * q, w + 60 * q, h + 30 * q), 4 + 5 * q); const p = cut(g, 0, 0, box(-w / 2, -h, w, h)); p.add().mask(box(-w / 2, -h, w, h), { c: room }); p.add().mask(box(-w / 2, -70 * q, w, 70 * q), { c: '#e7dcb8' }).pen(`M${-w / 2},${-70 * q} L${w / 2},${-71 * q}`, 5 * q + 1);
  const inside = p.add(); g.add().pen(box(-w / 2, -h, w, h), 4 + 4 * q); g.done(); const l = b.add(x - side * w / 2, y, { z: z + 0.6 }); leaf(l, w, h, ang, side); for (const [a, e] of moves) awake(l, a, e); return { g, inside, leaf: l };
}

// ------------------------------------------------------------------ paper
/** One answer among twenty: 152 by 226, origin in the middle. Its foot is empty: a small box can stand there. The same as in lecture 5.3. */
export const answer = (g, w = 7) => g.solid(rect(152, 226), w).pen('M-54,-88 L30,-89', 10).pen('M-54,-64 L48,-65', 5, { c: 'grey' }).pen('M-54,-46 L22,-47', 5, { c: 'grey' });
/** One report among eighty, with three or four boxes in it: 72 by 132, origin in the middle. */
export const report = (g, n) => { g.solid(rect(72, 132), 5).pen('M-24,-50 L12,-50', 7).pen('M-24,-34 L24,-35', 4, { c: 'grey' }); for (let i = 0; i < n; i++) g.solid(box(-27 + (i % 2) * 29, -18 + Math.floor(i / 2) * 32, 25, 26), 4, { fill: WOOD }); return g; };
/** The web form as in lecture 5.3, on its own: a sheet with two fields and a blue button. Origin: the middle; 268 by 372. */
export const form = (g, { word = true } = {}) => { g.solid('M-134,-186 L92,-188 L134,-144 L134,186 L-134,186 Z', 9).solid('M92,-188 L94,-144 L134,-144 Z', 6, { fill: '#dfe3e8' }); for (const y of [-92, -20]) g.pen(`M-104,${y - 12} L${y < -50 ? -40 : -14},${y - 13}`, 7, { c: 'grey' }).solid(box(-104, y, 208, 36), 6, { fill: '#f1f4f8' }); const bt = g.add(0, 98); bt.solid(round(-100, -38, 200, 76, 18), 7, { fill: '#1d62c9' }); if (word) bt.write('Send', { x: 0, y: 21, size: 62, align: 'center', pen: 'white', w: 7, read: false }); return g; };
/** A cobweb in a corner, and who lives there (as in lecture 3.2). */
export const web = (g, { r = 230 } = {}) => { const R = [2, 24, 46, 68, 88].map(a => a * Math.PI / 180), at = (a, q) => [Math.cos(a) * q, Math.sin(a) * q]; for (const a of R) { const [x, y] = at(a, r * (a > 0.5 && a < 1.3 ? 1.1 : 1)); g.pen(`M0,0 L${x},${y}`, 4, { taper: [0, 0] }); } for (const q of [0.3, 0.5, 0.7, 0.9]) for (let i = 0; i < 4; i++) { const [a, b] = at(R[i], r * q), [c, d] = at(R[i + 1], r * q), [m, n] = at((R[i] + R[i + 1]) / 2, r * q * 0.86); g.pen(`M${a},${b} Q${m},${n} ${c},${d}`, 3.4, { taper: [0, 0] }); } return g; };
export const spider = (g, len = 170) => { const q = g.add(); q.pen(`M0,0 L0,${len}`, 3.4, { taper: [0, 0] }); const s = q.add(0, len + 18); for (const k of [-1, 1]) for (const [x, y, u, v] of [[26, -20, 34, 4], [32, -8, 42, 14], [30, 8, 38, 30], [22, 18, 26, 42]]) s.pen(`M${k * 8},2 L${k * x},${y} L${k * u},${v}`, 4); s.solid(disc(0, 4, 19, 21), 5, { fill: '#3a3f46' }).dot(-7, 8, 5, 'white').dot(7, 8, 5, 'white').dot(-7, 9, 2).dot(7, 9, 2); q.live = (T, st) => { st.r += 7 * Math.sin(T * 1.7); }; return q; };
/** A page of your notes with the ring of a coffee cup on it. Origin: the middle. Lines nobody has to read are scribbled; line(i): the height of line i. */
export function notebook(g, { w = 900, h = 760, n = 7, own = [] } = {}) {
  g.solid(rect(w, h), 9, { fill: '#fffaf0' }); const L = -w / 2, Y = i => -h / 2 + 120 + i * ((h - 170) / (n - 1)); for (let i = 0; i < n; i++) g.pen(`M${L + 24},${Y(i) + 22} L${w / 2 - 24},${Y(i) + 21}`, 3, { c: '#c3d2e8', taper: [0, 0] }); g.pen(`M${L + 86},${-h / 2 + 8} L${L + 85},${h / 2 - 8}`, 4, { c: '#e9b5a6', taper: [0, 0] });
  const s = g.add(); for (let i = 0; i < n; i++) { if (own.includes(i)) continue; let x = L + 116; const end = L + w * (0.56 + 0.3 * noise(i, 3)); while (x < end) { const m = 46 + 70 * noise(x, i); let d = `M${x},${Y(i) + 6}`; for (let q = 0; q < m; q += 17) d += ` Q${x + q + 5},${Y(i) - 22 + 8 * noise(q, i)} ${x + q + 9},${Y(i) - 4} T${x + q + 17},${Y(i) + 4}`; s.pen(d, 5.5, { c: '#5d656f' }); x += m + 34; } }
  const r = g.add(w / 2 - 150, h / 2 - 140); r.oval(0, 0, 112, 106, 11, { c: '#d9b98c' }).oval(5, 4, 100, 96, 5, { c: '#e6cda8', from: 40, turn: 250 }).dot(118, 70, 9, '#d9b98c').dot(136, 90, 5, '#d9b98c'); return { g, line: Y, left: L + 112 };
}

// ------------------------------------------------------------------ the trolley
/** A flat trolley. Origin: the floor under its middle; the platform is 74 above it. */
export function trolley(g, { w = 640 } = {}) { const bar = g.add(); bar.pen(`M${-w / 2 + 26},-80 L${-w / 2 - 18},-430 L${-w / 2 - 74},-432`, 17, { c: BLUE, taper: [0, 0] }).pen(`M${-w / 2 + 26},-80 L${-w / 2 - 18},-430 L${-w / 2 - 74},-432`, 4, { c: '#3f6fbd', taper: [0, 0] }); for (const s of [-1, 1]) g.add(s * (w / 2 - 92), -30, {}, q => q.solid(disc(0, 0, 31), 9, { fill: '#5d656f' }).solid(disc(0, 0, 10), 6)); g.add().solid(box(-w / 2, -76, w, 26), 9, { fill: '#a9c3ee' }); return g; }
/** A note of a tune. */
export const tune = (g, two = false) => { g.solid(disc(0, 0, 15, 12), 5, { fill: DARK }).pen('M13,-2 L15,-74', 6.5); if (two) g.pen('M15,-74 L63,-86', 12).pen('M63,-86 L61,-12', 6.5).solid(disc(48, -10, 15, 12), 5, { fill: DARK }); else g.pen('M15,-74 C22,-56 44,-58 38,-32', 6.5); return g; };
/** A box that can look and be sorry: eyes, a mouth and two short arms. Origin: the middle of its lower edge. arms(T): degrees, 0 hangs, 100 is a shrug. */
export function person(g, text, { size = 150, moves = [], shrug } = {}) {
  const back = g.add(), q = g.add(); crate(q, text, { size, h: size * 2.5, pad: 0.5, read: undefined }); q.words.base.y = -size * 0.5; const H = size * 2.5, w = q.w, e = eyes(q, 0, -H * 0.775, { r: size * 0.2, gap: size * 0.62, w: 7 }), m = q.add(0, -H * 0.572); m.pen(`M${-size * 0.2},4 C${-size * 0.06},-8 ${size * 0.06},-8 ${size * 0.2},5`, 7.5);
  live(back, (c, T, k) => { const a = shrug(T); for (const s of [-1, 1]) { const x0 = s * w / 2, y0 = -H * 0.4, r1 = size * 0.42, ax = x0 + s * r1 * 1.0, ay = y0 + r1 * lerp(0.55, 0.15, a), hx = ax + s * r1 * lerp(0.2, 0.75, a), hy = ay + r1 * lerp(0.95, -0.62, a); limb(c, [[x0 - s * 6, y0], [ax, ay], [hx, hy]], 9, 0, DARK, k, 31 + s, 'fill'); c.beginPath(); c.ellipse(hx, hy, size * 0.115, size * 0.1, 0, 0, 7); c.fillStyle = '#fdfdfc'; c.fill(); c.lineWidth = 7; c.strokeStyle = DARK; c.stroke(); } }, [-900, -900, 900, 200]); for (const [a, z] of moves) awake(back, a, z); return { g, eyes: e, w, H };
}
