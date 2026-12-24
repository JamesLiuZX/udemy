// Drawings of lecture 4.3, "Who said yes?": big hands that are held out, taken, shaken and slapped, the arms that carry them, the lorry, the rubber doll, the tipi on a napkin.
//   import * as D from './parts.js';
// People, the telephone, the council and the helpers for time come from lecture 4.1; the washing line, half a bun, the yard gate and the chat on two legs from 4.2.
// "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { getStroke } from 'freehand';
import { Group, flatten } from 'kit/looks/marker.js';
import * as K from '../4.1-workflow-1-a-page-of-notes/parts.js';
import * as P from '../4.2-forty-pages/parts.js';

export const { A, O, C, INK, clamp, lerp, noise, rect, disc, box, round, flip, both, BLUE, RED, YELLOW, SOFT, BROWN, DARK, EVER, UI, MADE, safe, awake, stir, shiver, drop, rise, slide, turns, ground, flies, follows, inQuad, outQuad, inOut } = K;
export { K, P };
export const TABLE = '#f1e5d2', GRAIN = '#c9ab80', STEEL = '#c9cfd6', PINK = '#f3a9a0', WOOD = '#ecd2a4', OCHRE = '#d9b27c', SAGE = '#8fb8b0', PALE = '#dbe8fb';

/** A group that shows only what lies inside a path of its own. */
class Cut extends Group { constructor(b, o, d) { super(b, o); this.hole = new Path2D(d); } kidsPaint(R, T, M, z) { const { c } = R; c.save(); c.setTransform(...M); c.clip(this.hole); super.kidsPaint(R, T, M, z); c.restore(); } }
export const cut = (g, x, y, d, o = {}) => { const q = new Cut(g.board, { x, y, ...o }, d); g.kids.push(q); return q; };
/** The outline of a shape in short strokes: something that isn't there. */
export const dashed = (g, d, { w = 8, c = 'red', on = 21, off = 15 } = {}) => { for (const L of flatten(d, 3)) { let run = 0, seg = [L[0]], pen = true; for (let i = 1; i < L.length; i++) { run += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (pen) seg.push(L[i]); if (run > (pen ? on : off)) { if (pen && seg.length > 1) g.pen([seg.slice()], w, { c, taper: [0, 0], flow: 0, rough: 0.4 }); pen = !pen; run = 0; seg = [L[i]]; } } } return g; };
/** The wooden table that fills the lower part of a picture. Origin: the middle of its far edge. */
export const slab = (b, X, y, { z = 1.5, w = 2200, h = 800 } = {}) => { const t = b.add(X, y, { z }); t.solid(box(-w / 2, 0, w, h), 11, { fill: TABLE }); for (let i = 0; i < w / 440; i++) for (const [a, c, v] of [[20, 330, 74], [180, 400, 250], [60, 250, 420]]) { const u = -w / 2 + i * 440 + 60 * noise(i, v); t.pen(`M${u + a},${v} C${u + lerp(a, c, 0.3)},${v - 8} ${u + lerp(a, c, 0.7)},${v + 8} ${u + c},${v}`, 4, { c: GRAIN }); } return t.done(); };

// ------------------------------------------------------------------ big hands, seen from the side
const LINE = 5.5, EDGE = 8.5;
export const OPEN = 'M-14,-44 C16,-50 40,-58 56,-74 C72,-92 88,-122 108,-138 C123,-148 141,-137 139,-118 C136,-98 122,-80 117,-62 C152,-67 204,-61 250,-51 C274,-46 295,-39 293,-23 C291,-10 274,-7 257,-10 C284,-7 309,1 306,17 C303,31 282,29 259,25 C278,31 291,40 286,53 C280,64 262,59 243,54 C255,60 263,69 256,79 C247,89 224,81 204,75 C168,67 130,77 92,71 C54,65 26,54 -14,46 Z';
/** The pencil of this course, short. Origin: its tip; it stands up; 250 long. */
export const pencil = (g, L = 250) => g.solid('M0,0 L-13,-34 L13,-34 Z', 5, { fill: '#f1d9b4' }).solid('M0,0 L-5,-12 L5,-12 Z', 4, { fill: '#17191e' }).solid(box(-13, -L + 24, 26, L - 58), 6.5, { fill: YELLOW }).pen(`M-3,${-L + 28} L-3,-38`, 3.4).solid(box(-13, -L + 2, 26, 22), 5.5, { fill: STEEL }).solid(`M-13,${-L + 2} C-14,${-L - 18} 14,${-L - 18} 13,${-L + 2} Z`, 5.5, { fill: PINK });
/** A ballpoint pen. Origin: its tip; it stands up; 250 long. */
export const biro = g => g.solid('M0,0 L-9,-34 L9,-34 Z', 5, { fill: STEEL }).solid(box(-13, -170, 26, 138), 6.5, { fill: '#5d656f' }).solid(box(-13, -232, 26, 64), 6.5, { fill: BLUE }).solid(box(-6, -254, 12, 22), 5, { fill: STEEL }).pen('M20,-226 L20,-166', 7);
/** A hand that holds somebody else by the sleeve: four fingers from behind. Origin: the middle of what it holds. It comes from the left. */
export const grab = g => { g.solid('M-96,-40 C-70,-58 -40,-66 -14,-62 L-10,58 C-40,62 -70,54 -96,40 Z', EDGE); [-44, -14, 16, 45].forEach((y, i) => g.add().solid(`M-22,${y - 15} L${32 - Math.abs(i - 1.4) * 5},${y - 15} C${52 - i * 2},${y - 14} ${52 - i * 2},${y + 14} ${32 - Math.abs(i - 1.4) * 5},${y + 15} L-22,${y + 15} C-32,${y + 8} -32,${y - 8} -22,${y - 15} Z`, LINE + 1.5)); return g; };
/** Every hand points to the right, thumb up. Origin: the wrist; about 300 long. Turn it with r, mirror it with sx -1. */
export const HAND = {
  /** held out: take it, or don't */
  offer: g => g.solid(OPEN, EDGE).pen('M257,-10 C228,-16 192,-22 160,-22', LINE).pen('M259,25 C230,18 198,13 168,11', LINE).pen('M243,54 C218,46 194,41 172,39', LINE).pen('M117,-62 C107,-46 95,-36 80,-31', LINE),
  /** flat on the table, palm down */
  flat: g => g.solid('M-14,-40 C30,-50 84,-58 128,-54 C176,-50 236,-34 266,-16 C284,-4 280,14 260,16 C220,20 120,24 60,26 C30,28 8,30 -14,34 Z', EDGE).pen('M262,-14 C244,-22 226,-26 208,-28', LINE).pen('M236,-28 C218,-36 202,-39 186,-40', LINE).add().solid('M44,-8 C80,-16 126,-4 148,12 C158,24 146,34 128,32 C100,30 66,26 40,24 Z', EDGE * 0.85),
  /** it holds a thing between the thumb and the fingers: the thing goes into .in, which lies between them, about (130, 0) */
  hold: g => { g.solid('M-14,-44 C20,-54 56,-66 92,-62 C132,-58 170,-44 188,-26 C200,-12 192,2 176,2 C190,10 192,26 176,30 C184,40 178,54 160,54 C160,66 146,74 126,72 C80,72 26,56 -14,46 Z', EDGE).pen('M176,2 C156,0 138,-4 122,-8', LINE).pen('M176,30 C156,28 138,24 122,20', LINE).pen('M160,54 C146,52 132,48 120,44', LINE); g.in = g.add(); g.add().solid('M30,-30 C58,-46 104,-58 144,-56 C162,-54 166,-36 150,-30 C124,-22 92,-14 66,4 C48,14 24,2 30,-30 Z', EDGE * 0.85); return g; },
  point: g => g.solid('M-14,-44 C22,-54 48,-62 66,-78 C82,-96 98,-112 116,-110 C130,-106 126,-88 112,-66 C160,-64 222,-58 262,-50 C284,-45 283,-22 262,-21 C228,-20 192,-20 164,-18 C178,-12 178,8 162,13 C170,24 160,42 142,40 C138,56 116,62 98,56 C60,60 24,54 -14,46 Z', EDGE).pen('M164,-18 C146,-18 132,-20 118,-22', LINE).pen('M162,13 C146,12 132,10 120,6', LINE).pen('M142,40 C130,38 120,35 112,31', LINE),
  fist: g => g.solid('M-14,-44 C18,-54 54,-70 92,-68 C128,-66 156,-50 158,-24 C166,-14 166,6 156,14 C158,32 148,44 134,46 C126,62 104,68 84,64 C50,64 20,54 -14,46 Z', EDGE).pen('M158,-24 C142,-26 126,-28 110,-26', LINE).pen('M156,14 C140,12 126,10 112,10', LINE).pen('M134,46 C124,44 114,42 106,40', LINE).add().solid('M40,-38 C70,-54 108,-54 128,-42 C138,-30 128,-18 112,-18 C92,-18 78,-10 62,0 C44,6 28,-14 40,-38 Z', EDGE * 0.85),
  /** a flat hand that comes down on another one */
  slap: g => g.solid('M-14,-40 C24,-48 74,-56 120,-54 C176,-52 236,-46 276,-36 C296,-30 294,-12 276,-11 C296,-8 304,8 288,14 C296,22 290,36 270,36 C262,48 240,50 214,46 C150,50 60,50 -14,42 Z', EDGE).pen('M276,-11 C246,-16 210,-18 176,-18', LINE).pen('M288,14 C254,12 214,10 182,10', LINE).pen('M270,36 C244,34 214,32 190,32', LINE).add().solid('M50,-44 C70,-70 96,-92 120,-96 C136,-94 134,-76 118,-60 C104,-46 92,-38 78,-30 Z', EDGE * 0.85),
  /** with a pencil, whose tip is at (212, 92) */
  biro: g => HAND.write(g, biro),
  write: (g, tool = pencil) => { g.add(212, 92, { r: -35.4 }, q => tool(q)); g.add().solid('M-14,-44 C22,-58 60,-74 104,-66 C140,-58 172,-18 192,24 C200,42 182,54 166,42 C172,60 156,74 136,66 C120,76 84,70 60,64 C34,60 8,54 -14,46 Z', EDGE).pen('M166,42 C154,34 142,24 134,14', LINE).pen('M136,66 C126,60 116,52 110,46', LINE); g.add().solid('M34,-30 C60,-46 104,-42 136,-14 C152,2 158,22 144,30 C128,36 108,12 86,6 C60,2 32,-2 34,-30 Z', EDGE * 0.85); return g; },
  /** it holds somebody else by the wrist: the middle of that is at (92, 0) */
  grab: g => { grab(g.add(92, 0)); return g; },
};
/** Two hands that hold each other. Origin: their middle; the cuffs meet it 150 to the left and to the right. */
export function shake(g) {
  g.add().solid('M164,-46 C124,-56 96,-76 58,-82 C30,-85 6,-76 -8,-58 L-24,44 C18,86 92,78 164,48 Z', EDGE);
  g.add().solid('M-164,-46 C-126,-52 -100,-64 -74,-82 C-44,-100 -8,-94 18,-72 C40,-52 56,-34 62,-12 C66,6 54,18 38,14 C34,46 6,72 -34,76 C-82,78 -124,64 -164,48 Z', EDGE);
  [[-24, -46], [4, -54], [32, -50], [57, -36]].forEach(([y, x], i) => { const q = g.add(0, 0, { r: -7 }); q.mask(`M52,${y - 13} L${x + 14},${y - 14} C${x - 6},${y - 14} ${x - 6},${y + 14} ${x + 14},${y + 14} L${44 - i * 5},${y + 13} Z`).pen(`M${50 - i * 5},${y - 13} C20,${y - 15} ${x + 40},${y - 15} ${x + 14},${y - 14} C${x - 7},${y - 13} ${x - 7},${y + 13} ${x + 14},${y + 14} C${x + 40},${y + 15} 14,${y + 14} ${42 - i * 7},${y + 13}`, LINE + 1); });
  g.add().solid('M70,-80 C48,-106 16,-122 -12,-118 C-34,-114 -34,-90 -14,-86 C10,-82 28,-70 42,-52 Z', EDGE * 0.9).pen('M70,-80 C82,-74 96,-68 110,-62', LINE); return g;
}

// ------------------------------------------------------------------ arms
/** What everybody wears on their arms: the colour, and what is drawn on it. 'wire' is the thin arm of a chat or of a list. */
const WEAR = { ines: ['#ffffff', 'fold'], bram: ['#b4bbc3', 'felt'], kofi: ['#4b82d3', 'felt'], mei: ['#ffe97f', 'felt'], luca: ['#ffffff', 'pin'], asha: ['#ffffff', 'stripe'], you: ['#dc6a50', 'felt'], driver: [OCHRE, 'felt'], council: ['#4a5262', 'felt'], wire: [INK.blue, 'wire'], legs: [INK.ink, 'wire'] };
const inked = (c, Q, w, colour = INK.ink, tail = 0.7) => { const S = getStroke(Q.map(([x, y]) => [x, y, 0.5]), { size: w, thinning: 0.3, smoothing: 0.5, streamline: 0, simulatePressure: false, start: { taper: w * tail, cap: true }, end: { taper: w * tail, cap: true }, last: true }); c.beginPath(); S.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = colour; c.fill(); };
const bent = (p, q, m, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [0, 1].map(j => u * u * p[j] + 2 * u * t * m[j] + t * t * q[j]); });
const swing = (x, s) => Math.sin(x * 1.7 + s * 2.3) * 0.6 + Math.sin(x * 3.1 + s) * 0.4;
/** A sleeve between a shoulder and a hand, drawn anew for every frame. way(T): { S, W: [x, y], d: the direction in which it ends, out: how it leaves the shoulder, a, b: half its width there and here }. */
class Sleeve {
  constructor(way, who, w) { Object.assign(this, { way, who, w, kind: 'live', layer: 2, phase: 1, len: 0, free: true, t0: -Infinity, t1: -Infinity, box: [-1e6, -1e6, 1e6, 1e6] }); }
  tip() { return [0, 0]; }
  paint(c, T, k) {
    const { S, W, d, out, a, b, pull } = this.way(T), L = Math.hypot(W[0] - S[0], W[1] - S[1]) || 1, p1 = [S[0] + out[0] * L, S[1] + out[1] * L], p2 = [W[0] - d[0] * L * pull, W[1] - d[1] * L * pull], n = 44, M = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = 1 - t; return [0, 1].map(j => q ** 3 * S[j] + 3 * q * q * t * p1[j] + 3 * q * t * t * p2[j] + t ** 3 * W[j]); }), [colour, what] = WEAR[this.who];
    if (what === 'wire') { inked(c, M.map(([x, y], i) => [x + swing(i * 0.3, k * 5) * 1.2, y + swing(i * 0.3, k * 5 + 9) * 1.2]), b, colour, 0.1); return; }
    const N = M.map((_, i) => { const u = M[Math.max(0, i - 1)], v = M[Math.min(n, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[1] - u[1]) / l, (u[0] - v[0]) / l]; }), edge = s => M.map((q, i) => { const h = lerp(a, b, (i / n) ** 0.8) * s; return [q[0] + N[i][0] * h + swing(i * 0.34, k * 5 + s) * 1.3, q[1] + N[i][1] * h + swing(i * 0.34, k * 5 + s + 9) * 1.3]; }), U = edge(1), V = edge(-1), [nx, ny] = N[0];
    const cap = Array.from({ length: 11 }, (_, i) => { const f = Math.PI * (i + 1) / 12; return [S[0] + a * (nx * Math.cos(f) + ny * Math.sin(f)), S[1] + a * (ny * Math.cos(f) - nx * Math.sin(f))]; }), rim = [...U.slice().reverse(), ...cap, ...V], shape = new Path2D(); rim.forEach((q, i) => i ? shape.lineTo(...q) : shape.moveTo(...q)); shape.closePath(); c.fillStyle = colour; c.fill(shape);
    const at = (E, u) => { const x = clamp(u, 0, n), i = Math.min(n - 1, Math.floor(x)), f = x - i; return [lerp(E[i][0], E[i + 1][0], f), lerp(E[i][1], E[i + 1][1], f)]; }, per = L / n * 1.1, bar = (Q, w, ink) => { c.beginPath(); Q.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = w; c.strokeStyle = ink; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
    c.save(); c.clip(shape); if (what === 'felt') for (let i = 0, u = -6; u < n + 6; i++, u += 24 / per) bar([at(U, u + 60 / per), at(V, u - 60 / per)], 2 + 3 * noise(i, 4), 'rgba(255,255,255,.42)'); if (what === 'pin') for (let u = -4; u < n + 4; u += 21 / per) bar([at(U, u + 30 / per), at(M, u), at(V, u - 30 / per)], 3.4, INK.ink); if (what === 'stripe') for (let u = 30 / per; u < n; u += 46 / per) bar([at(U, u), at(M, u + 4 / per), at(V, u)], 11, INK.ink); c.restore();
    if (what === 'fold') for (const [u, m] of [[0.44, 1], [0.6, -1], [0.75, 1]]) { const E = m > 0 ? U : V, p = at(E, n * u), q = at(M, n * u + 40 / per); inked(c, bent(p, [lerp(p[0], q[0], 0.8), lerp(p[1], q[1], 0.8)], at(E, n * u + 34 / per)), 5, INK.ink, 1.6); }
    inked(c, rim, this.w); const m = at(M, n), e = n - 26 / per, h = at(M, e); inked(c, bent(U[n], V[n], [m[0] + d[0] * 14, m[1] + d[1] * 14]), this.w * 0.9); inked(c, bent(at(U, e), at(V, e), [h[0] + d[0] * 12, h[1] + d[1] * 12]), this.w * 0.55);
  }
}
/** An arm that can be moved. S: the shoulder, or a function of the film time. x, y: the wrist; r: the turn of the hand; side 1 points to the right, -1 to the left. forms: which hands it may show, the first one now ('none' hides them).
 *  The bend can be moved like everything else: hand.move(at, { ox, oy (how it leaves the shoulder), pl (how straight it arrives) }).
 *  Returns { g, hand (move it: hand.move(at, { x, y, r }, dur)), show(at, form), at: { form: group }, sl }. hold(q): draws what the hand holds; its origin is the place between thumb and fingers, and it is never mirrored.
 *  over: the hand lies in front of the sleeve, for an arm that is folded back to the face. */
export function arm(b, who, S, { x, y, r = 0, side = 1, k = 1, z = 3, forms = ['offer'], a = 34, out = [0, 0.42], w = 8.5, b: cuff = 52, pull = 0.4, hold, over = false } = {}) {
  const g = b.add(0, 0, { z }), below = over ? g.add() : null, hand = g.add(x, y, { r, k }), sl = below || g.add(), at = {}; Object.assign(hand.base, { sx: side, ox: out[0], oy: out[1], pl: pull }); for (const f of forms) { const q = at[f] = hand.add(); HAND[f]?.(q); if (f === 'hold' && hold) { const c = q.in.add(130, 0); c.base.sx = side; hold(c); } }
  const from = typeof S === 'function' ? S : () => S; if (over) hand.add().solid(round(-36, -50, 40, 100, 10), EDGE * 0.9, { fill: WEAR[who][0] }); sl.kids.push(new Sleeve(T => { const s = hand.state(T), u = s.r / 57.3; return { S: from(T), W: [s.x + Math.cos(u) * 5 * side, s.y + Math.sin(u) * 5 * side], d: [Math.cos(u) * side, Math.sin(u) * side], out: [s.ox, s.oy], a, b: cuff * s.k, pull: s.pl }; }, who, w)); g.done(); return { g, hand, at, sl, side, show: turns(at, forms[0]) };
}
/** The thin arm of a chat, or one that grows out of a list. c: 'wire' (blue) or 'legs' (black). */
export const wire = (b, S, o = {}) => arm(b, o.c || 'wire', S, { k: 0.42, b: 28, pull: 0.5, forms: ['hold'], ...o });
/** Where the wrist has to be, so that the point (x, y) of a hand comes to p: used to put a fingertip or a pencil on a spot. */
export const wrist = (p, [x, y], { r = 0, side = 1, k = 1 } = {}) => { const u = r / 57.3, X = x * k * side, Y = y * k; return [p[0] - (X * Math.cos(u) - Y * Math.sin(u)), p[1] - (X * Math.sin(u) + Y * Math.cos(u))]; };
/** Two arms take each other's hand at a time, at a place. L points to the right, R to the left. Returns { g, pump(at, n, amp) }: the hands go up and down. until: they let go again. */
export function clasp(b, L, R, at, x, y, { k = 1, z = 2.9, until = EVER, dur = 0.08 } = {}) {
  const g = b.add(x, y, { k, z }); shake(g); g.done().only(at, until); for (const [q, s] of [[L, -1], [R, 1]]) { q.hand.move(at - dur, { x: x + s * 152 * k, y, r: 0 }, dur, 'out'); q.show(at, 'none'); if (until < EVER) q.show(until, Object.keys(q.at)[0]); }
  const all = [g, L.hand, R.hand], h = { g, pump: (t, n = 2, amp = 46, d = 0.34) => { for (let i = 0; i < n; i++) for (const q of all) q.move(t + i * d, { y: y - amp }, d * 0.4, 'inout').move(t + i * d + d * 0.4, { y: y + amp * 0.35 }, d * 0.36, 'inout').move(t + i * d + d * 0.76, { y }, d * 0.24, 'inout'); return h; } }; return h;
}
/** Somebody behind a table. arms: which of them are drawn by limb() (sides, 1 is the right one in the picture); pose: what they do with their hands if none are. Returns the handles of O.cast, with g, k, name and S(side): the shoulder as a function of time. */
export function sitter(b, name, x, y, k, { arms = [], pose = 'down', z = 1, mood, side } = {}) {
  const g = b.add(x, y, { k, z }), h = O.cast(g, name, { pose: arms.length > 1 ? 'none' : arms.length ? 'point' : pose, side: arms[0] ?? side, mood }); if (arms.length === 1) for (const q of [h.arms[1].hand, h.arms[1].sleeve]) q.only(EVER); g.done(); const p = O.CAST[name].arm; return Object.assign(h, { g, k, name, b, S: s => T => { const q = g.state(T); return [q.x + s * (p[0] - 4) * q.k, q.y + (p[1] + 4) * q.k]; } });
}
export const limb = (h, s, o = {}) => arm(o.b || h.b, h.name, h.S(s), { side: s, a: O.CAST[h.name].arm[2] * h.k * 1.04, out: [0.12 * s, 0.45], ...o });
/** Eyes shut, mouth open, shoulders that go up and down: somebody laughs from a to z. Call it after every other handle of this face. */
export function laugh(h, a, z, { amp = 9, f = 21, seed = 0, body = h.g, halo = false } = {}) {
  const q = h.eyes.add(); for (const [x, y] of h.pupils.kids.map(e => [e.base.x, e.base.y])) q.mask(disc(x, y, 12, 12)).pen(`M${x - 12},${y + 5} C${x - 5},${y - 8} ${x + 5},${y - 8} ${x + 12},${y + 5}`, 6.5); q.done().only(a, z);
  const m = h.mouth.add(); if (halo) m.mask('M-34,-14 C-12,-20 12,-20 34,-14 C34,20 18,38 0,38 C-18,38 -34,20 -34,-14 Z'); m.add().solid('M-24,-9 C-10,-13 10,-13 24,-9 C24,16 12,28 0,28 C-12,28 -24,16 -24,-9 Z', 6, { fill: INK.ink }).add().mask('M-17,-7 C-6,-9 6,-9 17,-7 L15,1 L-15,1 Z', { c: 'white' }); m.done().only(a, z); for (const n in h.mouths) { const t = h.mouths[n], sp = t.spans || [[-EVER, EVER]]; t.during(...sp.flatMap(([u, v = EVER]) => v <= a || u >= z ? [[u, v]] : [[u, a], [z, v]].filter(([p, r]) => r > p))); if (!t.spans.length) t.during([EVER, EVER]); }
  if (body) stir(body, a, z, (t, s, u) => { const e = Math.min(1, u * 8, (1 - u) * 8); s.y -= e * amp * Math.abs(Math.sin(t * f * 0.5 + seed)); s.r += e * 1.6 * Math.sin(t * f * 0.33 + seed); }); return h;
}
/** Your hand with the pencil: it follows the pens of `jobs` (groups that have been given their time by draw) and rests before and after. */
export function writer(b, jobs, { S, rest, k = 0.9, r = 34, z = 6, who = 'you', from, to, a = 40, out } = {}) {
  const h = arm(b, who, S, { x: rest[0], y: rest[1], r, k, z, side: -1, forms: ['write'], a, out: out ?? [-0.1, -0.35] }), J = [...jobs].sort((p, q) => p.t0 - q.t0), t0 = from ?? J[0].t0 - 0.5, t1 = to ?? J.at(-1).t1 + 0.7, way = T => { const i = J.findIndex(q => T < q.t1); if (i < 0) { const q = J.at(-1), p = q.tip(q.t1).p, u = inOut(clamp((T - q.t1 - 0.08) / 0.45)); return [lerp(p[0], rest[0], u), lerp(p[1], rest[1], u)]; } const q = J[i]; if (T >= q.t0) return q.tip(T).p; const w = J[i - 1], p = w ? w.tip(w.t1).p : rest, e = q.tip(q.t0).p, s = w ? w.t1 : Math.max(t0, q.t0 - 0.5), u = inOut(clamp((T - s) / (q.t0 - s || 1))); return [lerp(p[0], e[0], u), lerp(p[1], e[1], u) - 26 * Math.sin(u * Math.PI)]; };
  h.hand.calm = true; h.hand.live = (T, s) => { [s.x, s.y] = wrist(way(clamp(T, t0, t1)), [212, 92], { r: s.r, side: -1, k: s.k }); }; h.g.only(t0, to === undefined ? EVER : to); awake(h.g, t0, t1); return h;
}

// ------------------------------------------------------------------ people of this lecture
const FACE = 'M-56,-92 C-58,-140 -36,-162 0,-162 C36,-162 58,-140 56,-92 C56,-56 48,-28 32,-11 C21,0 10,4 0,4 C-10,4 -21,0 -32,-11 C-48,-28 -56,-56 -56,-92 Z', EARS = g => both('M-54,-88 C-70,-96 -76,-70 -64,-58 C-60,-54 -55,-56 -52,-60', d => g.solid(d, 6)), NOSE = { long: 'M2,-86 C6,-68 18,-52 10,-46 C5,-42 -3,-43 -6,-47', round: 'M-9,-74 C-24,-62 -24,-44 -10,-42 C-2,-37 8,-40 12,-48', small: 'M-9,-52 C-7,-43 8,-43 10,-52' };
const trunk = (g, d, w = 7.5) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all).pen([L], w).pen([R], w); return all; };
const coat = (c, d = 'M-30,-124 C-52,-118 -72,-110 -80,-88 C-86,-62 -84,-26 -84,14') => g => { const q = g.add(), all = trunk(q, d); q.felt(all, c, { gap: 18 }); }, V = g => g.add(0, 0, q => both('M-28,-132 L-2,-102 L-20,-78 L-42,-116 Z', d => q.solid(d, 6)));
const add = (name, o) => { O.CAST[name] ||= { side: 1, seat: 'fold', tall: 330, label: '', job: '', arm: [64, -98, 21, 16], chin: -124, jaw: 34, cloth: () => {}, skull: FACE, ears: EARS, ...o }; };
/** The man with the lorry: a flat cap, a moustache, an ochre jacket. */
add('driver', { tall: 336, jaw: 40, arm: [72, -98, 23, 17], cloth: (g, d) => g.felt(d, OCHRE, { gap: 16 }), body: coat(OCHRE, 'M-32,-124 C-56,-118 -80,-110 -88,-88 C-94,-62 -92,-26 -92,14'), over: V,
  hair: g => { both('M-54,-58 C-66,-70 -70,-98 -60,-116 L-46,-112 C-52,-94 -54,-76 -54,-58 Z', d => g.solid(d, 6).felt(d, 'grey', { gap: 12, slop: 2 })); g.add().solid('M-66,-116 C-84,-176 -34,-194 10,-190 C58,-186 80,-156 66,-114 C30,-126 -30,-126 -66,-116 Z', 7, { fill: '#5d656f' }).pen('M0,-188 C-6,-168 -6,-146 -2,-124', 4); g.add().solid('M-72,-118 C-34,-132 40,-132 72,-116 C92,-104 84,-92 62,-96 C24,-106 -26,-106 -62,-96 C-84,-92 -90,-106 -72,-118 Z', 7, { fill: '#5d656f' }); },
  face: { eye: [23, -76, 6], brow: [24, -90, 8, 14], mouth: [0, -20, 14], on: f => { f.pen(NOSE.round, 6); f.add().solid('M0,-42 C-14,-52 -38,-48 -46,-28 C-28,-34 -12,-28 0,-35 C12,-28 28,-34 46,-28 C38,-48 14,-52 0,-42 Z', 5.5, { fill: '#8b939c' }); } } });
/** Three rowers in the same shirt. */
const SHIRT = (g, d) => g.felt(d, SAGE, { gap: 16 }), crew = (name, o) => add(name, { arm: [66, -98, 22, 17], cloth: SHIRT, body: g => { const q = g.add(), all = trunk(q, 'M-32,-124 C-54,-118 -76,-110 -84,-88 C-90,-62 -88,-26 -88,14'); q.felt(all, SAGE, { gap: 18 }); q.pen('M-86,-52 C-40,-46 40,-46 86,-52', 13, { c: 'white', taper: [0, 0] }); }, ...o });
crew('row1', { tall: 336, hair: g => { const h = 'M-57,-86 C-72,-140 -48,-178 2,-178 C50,-176 70,-140 57,-86 C54,-108 48,-124 38,-134 C10,-126 -24,-130 -40,-140 C-50,-124 -54,-106 -57,-86 Z'; g.solid(h, 6.5).felt(h, '#c98f4a', { gap: 13, a: -30, slop: 3 }); }, face: { eye: [22, -78, 6], brow: [23, -98, 8, 14], mouth: [0, -26, 18], on: f => f.pen(NOSE.long, 5.5) } });
crew('row2', { tall: 320, back: g => { const h = 'M-62,-66 C-86,-130 -54,-176 0,-176 C54,-176 86,-130 62,-66 C74,-30 60,-6 44,-16 L-44,-16 C-60,-6 -74,-30 -62,-66 Z'; g.solid(h, 7).felt(h, '#5d656f', { gap: 13, a: 70, slop: 3 }); }, hair: g => { const h = 'M-56,-84 C-68,-140 -40,-170 0,-170 C40,-170 68,-140 56,-84 C50,-104 40,-120 24,-130 C4,-116 -30,-112 -48,-112 C-52,-104 -54,-94 -56,-84 Z'; g.solid(h, 6.5).felt(h, '#5d656f', { gap: 13, a: -30, slop: 3 }); }, face: { eye: [22, -76, 6.2], brow: [23, -97, 6, 13], mouth: [1, -27, 17], on: f => f.pen(NOSE.small, 5.5) } });
crew('row3', { tall: 330, jaw: 40, hair: g => { g.add().pen('M-36,-150 C-12,-162 16,-160 38,-148', 4); }, face: { eye: [24, -80, 6], brow: [25, -100, 11, 16], mouth: [0, -22, 18], on: f => { f.pen(NOSE.round, 6); f.pen('M-22,-4 C-10,2 10,2 22,-4', 9, { c: '#8b939c' }); } } });

// ------------------------------------------------------------------ the lorry and what it brings
/** A heater in a crate, as big as a wardrobe. Origin: the middle of its foot; 200 wide, 336 high. */
export const crate = g => { g.solid(box(-98, -334, 196, 334), 8, { fill: WOOD }); g.add().solid(box(-80, -300, 160, 272), 5.5, { fill: '#fff9ea' }); O.heater(g.add(0, -34, { k: 0.43 })); for (const y of [-336, -186, -30]) g.add().solid(box(-104, y, 208, 28), 6, { fill: '#dcb97f' }).dot(-88, y + 14, 3.6).dot(88, y + 14, 3.6); return g; };
/** The lorry. Origin: the road under its middle; 960 wide, 490 high with its load; its cab is on the right, so that it backs in to the left. Returns { body, load, lamps }. The wheels turn when it is moved. */
export function lorry(g, { load: full = true } = {}) {
  const body = g.add(), load = []; body.solid(box(-470, -112, 900, 24), 6.5, { fill: DARK }); body.solid(box(-484, -156, 656, 46), 8, { fill: STEEL }); if (full) for (const x of [-344, -106]) { const q = body.add(x, -156); crate(q); load.push(q); } body.pen('M-476,-156 L-476,-240 M164,-156 L164,-240', 8);
  const cab = body.add(); cab.solid('M196,-88 L196,-352 C196,-370 206,-378 222,-378 L338,-378 C358,-378 368,-368 378,-344 L412,-242 L446,-228 C458,-222 462,-212 462,-198 L462,-88 Z', 8.5, { fill: SAGE }).solid('M300,-344 L340,-344 L376,-246 L300,-246 Z', 6.5).solid(box(214, -344, 62, 98), 6.5).pen('M288,-96 L288,-354', 5).pen('M306,-206 L334,-206', 7).pen('M318,-250 L352,-338', 4, { c: 'grey' }); const lamps = [cab.add().solid(disc(450, -172, 14, 20), 5.5, { fill: YELLOW }), cab.add().solid(box(-496, -150, 16, 30), 5, { fill: YELLOW })]; cab.solid(box(420, -116, 58, 26), 6.5, { fill: STEEL });
  for (const x of [-360, -214, 322]) { const w = g.add(x, -62); w.solid(disc(0, 0, 62), 9, { fill: DARK }).solid(disc(0, 0, 27), 6.5, { fill: STEEL }); for (let i = 0; i < 5; i++) w.dot(17 * Math.cos(i * 1.257), 17 * Math.sin(i * 1.257), 3.4); w.calm = true; w.live = (T, s) => { s.r = (g.state(T).x - g.base.x) / 62 / g.base.k * 57.3; }; } return { body, load, lamps };
}
/** A clipboard with something written on it. Origin: the middle of its foot; 250 wide, 330 high. */
export const clipboard = (g, t) => { g.solid(round(-125, -330, 250, 330, 14), 8, { fill: '#c98f4a' }); g.add().solid(box(-106, -300, 212, 282), 5.5).pen('M-84,-262 L60,-263 M-84,-236 L20,-237', 7, { c: 'grey' }); g.add().solid('M-46,-318 L-40,-344 L40,-344 L46,-318 Z', 6.5, { fill: STEEL }); if (t) g.write(t, { x: 0, y: -112, size: 100, align: 'center', w: 12 }); return g; };
/** A sheet with a word on two posts: where we are. Origin: the ground between the posts; w by 120, 330 high. */
export const sign = (g, t, w = 330) => { for (const s of [-1, 1]) g.solid(box(s * (w / 2 - 34) - 8, -216, 16, 216), 6, { fill: OCHRE }); g.add().solid(round(-w / 2, -330, w, 124, 12), 8.5); g.write(t, { x: 0, y: -240, size: 78, align: 'center', w: 9 }); return g; };
/** A leaf of a calendar with a short word. Origin: its middle; 150 wide, 164 high. */
export const leaf = (g, t, { c = 'ink', read = false } = {}) => { g.solid(rect(150, 164), 7); g.mask(box(-71, -78, 142, 33), { c: '#a9cbf8' }).pen('M-74,-43 L74,-44', 5); for (const x of [-38, 38]) g.pen(`M${x},-66 L${x},-94`, 6); g.write(t, { y: 42, size: 70, align: 'center', pen: c, w: 9, ...(read ? {} : { read: false }) }); return g; };
/** A price on a string. Origin: the knot. */
export const tag = (g, t) => { g.pen('M0,0 C8,14 4,24 0,34', 4).solid('M-58,54 L-34,30 L34,30 L58,54 L58,106 L-58,106 Z', 6, { fill: SOFT }).dot(0, 44, 5); g.write(t, { y: 97, size: 56, align: 'center', w: 7 }); return g; };
/** A card with a picture on it. Origin: its middle; 260 by 310. */
export const card = (g, fn, { w = 260, h = 310, fill } = {}) => { g.solid(rect(w, h), 8, fill ? { fill } : {}); fn(g.add()); return g; };
export const heaterOn = (y = 124, k = 0.42) => g => O.heater(g.add(0, y, { k }));
/** The spiral pad of the office. Origin: its middle; w by h. */
export const pad = (g, w = 980, h = 620) => { g.solid(rect(w, h), 9).pen(`M${-w / 2 + 92},${-h / 2 + 4} L${-w / 2 + 92},${h / 2 - 4}`, 4, { c: '#f9bfb0' }); for (let y = -h / 2 + 104; y < h / 2 - 20; y += 104) g.pen(`M${-w / 2 + 14},${y} L${w / 2 - 14},${y - 1}`, 3, { c: '#a9cbf8' }); for (let x = -w / 2 + 40; x < w / 2 - 20; x += 52) g.pen(`M${x},${-h / 2 + 16} C${x - 14},${-h / 2 - 34} ${x + 22},${-h / 2 - 34} ${x + 9},${-h / 2 + 14}`, 5.5); return g; };

// ------------------------------------------------------------------ things of the meeting
/** The biscuit tin of lecture 2.3. Origin: the middle of its foot; 428 wide, 306 high with its lid. What stands in it goes into inside. */
export function tin(g, { lid: shut = true } = {}) {
  g.add().solid(disc(0, -262, 214, 44), 8, { fill: 'ink' }); const inside = g.add(), body = g.add(); body.solid('M-214,-262 C-150,-206 150,-206 214,-262 L206,-16 C150,34 -150,34 -206,-16 Z', 9, { fill: BLUE }).solid(rect(236, 100, 0, -110), 6); body.write('MONEY', { x: 0, y: -88, size: 62, align: 'center', read: false }); const lid = g.add(0, -262); if (shut) lid.solid('M-226,0 C-226,-40 226,-40 226,0 C226,44 -226,44 -226,0 Z', 8, { fill: BLUE }).pen('M-180,-4 C-120,14 120,14 180,-4', 4); return { inside, body, lid };
}
/** A biscuit. Origin: its middle; r 40. */
export const biscuit = g => { g.solid(disc(0, 0, 44, 30), 6, { fill: WOOD }); for (const [u, v] of [[-20, -8], [8, -14], [22, 4], [-6, 10], [-26, 6], [6, 18]]) g.dot(u, v, 4); return g; };
export const coin = (g, r = 46) => g.solid(disc(0, 0, r), r * 0.16, { fill: YELLOW }).pen(disc(0, 0, r * 0.68), r * 0.08);
/** The first-aid box. Origin: the middle of its foot; 210 wide, 150 high. */
export const aid = g => { g.pen('M-34,-146 C-34,-184 34,-184 34,-146', 11).solid(round(-105, -148, 210, 148, 18), 8.5, { fill: BLUE }).solid(disc(0, -72, 52), 6); g.add().solid('M-13,-106 L13,-106 L13,-85 L34,-85 L34,-59 L13,-59 L13,-38 L-13,-38 L-13,-59 L-34,-59 L-34,-85 L-13,-85 Z', 5, { fill: BLUE }); return g; };
/** A tent for people who like them pointed: nine trees and a skin. Origin: the ground, middle; 330 wide, 470 high. */
export const tipi = (g, { c = SOFT, wt = 6.5 } = {}) => { for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; g.pen(`M${u * -8},-330 L${u * 74},${-462 + Math.abs(u) * 26}`, wt + 1.5); } g.add().solid('M-164,0 L-16,-338 L16,-338 L164,0 C60,14 -60,14 -164,0 Z', wt + 1.5, { fill: c }).pen('M-128,-82 L-96,-104 L-64,-82 L-32,-104 L0,-82 L32,-104 L64,-82 L96,-104 L128,-82', wt, { c: 'blue' }); g.add().solid('M-44,8 C-40,-60 -14,-130 0,-168 C14,-130 40,-60 44,8 Z', wt, { fill: DARK }).pen('M0,-168 L0,-196', wt); return g; };
/** The same tent when it has been taken down: the trees in a heap, the skin over them. Origin: the ground, middle; 330 wide, 70 high. */
export const heap = (g, { wt = 6.5 } = {}) => { for (const [x, y, u, v] of [[-160, -8, 150, -26], [-150, -30, 160, -8], [-130, -46, 170, -34]]) g.pen(`M${x},${y} L${u},${v}`, wt + 2); g.add().solid('M-120,0 C-134,-34 -84,-64 -40,-54 C-10,-82 60,-72 78,-46 C120,-46 132,-16 118,0 Z', wt + 1.5, { fill: SOFT }).pen('M-84,-18 L-58,-34 L-32,-18 L-6,-36 L20,-20 L46,-36 L74,-20', wt, { c: 'blue' }); return g; };
/** What Luca has drawn on a napkin. Origin: its middle; 340 by 380. */
export const napkin = (g, { k = 0.68 } = {}) => { g.solid('M-170,-190 L172,-188 L170,190 L-172,188 Z', 8, { fill: '#fffdf3' }); g.pen('M-150,-170 L150,-168 L150,170 L-150,168 Z', 3, { c: 'grey' }); tipi(g.add(0, 150, { k })); return g; };
/** The chat on two legs of lecture 4.2, with eyes that are moved like those of the people: look(at, -13 to 13, -13 to 13, dur). */
export const chatty = (g, o) => { const h = P.chatty(g, o), far = h.look; h.look = (at, dx, dy = 0, dur) => { far(at, dx / 13, dy / 13, dur); return h; }; return h; };
/** A crown of yellow paper. Origin: the middle of its lower edge; 150 wide. */
export const crown = g => g.solid('M-76,0 L-84,-74 L-44,-36 L0,-88 L44,-36 L84,-74 L76,0 C30,14 -30,14 -76,0 Z', 7.5, { fill: YELLOW }).dot(-84, -78, 8).dot(0, -92, 8).dot(84, -78, 8);
/** Somebody with their back to us and the receiver at the ear. Origin as K.behind. */
export const calling = (g, name) => { const h = K.behind(g, name), y = O.CAST[name].chin - 72; g.pen(`M100,${y + 90} C120,${y + 150} 96,${y + 180} 124,${y + 236}`, 6); h.set = g.add(86, y, { r: 82 }); h.set.solid('M-92,10 C-96,-26 -72,-34 -46,-34 L46,-34 C72,-34 96,-26 92,10 L54,10 C52,-6 48,-10 38,-10 L-38,-10 C-48,-10 -52,-6 -54,10 Z', 7, { fill: DARK }); return h; };

/** Three hundred lanterns, or as many as there are. when(i): the second at which lantern i is there; lit(i): when it burns, or null: then it is only an outline. Origin: the middle of the first one. */
class Lanterns {
  constructor(o) { Object.assign(this, { kind: 'live', layer: 2, phase: 1, len: 0, free: true, t0: -Infinity, t1: -Infinity, box: [-100, -100, o.per * o.dx, Math.ceil(o.n / o.per) * o.dy] }, o); }
  tip() { return [0, 0]; }
  paint(c, T, k) {
    const { n, per, dx, dy, s, when, lit } = this, body = new Path2D('M-13,-12 L13,-12 L17,24 L-17,24 Z'), ring = new Path2D('M-10,-20 C-12,-40 12,-40 10,-20'), top = new Path2D('M-15,-12 L-9,-21 L9,-21 L15,-12 Z'), foot = new Path2D('M-20,24 L20,24 L20,31 L-20,31 Z'); c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < n; i++) { if (T < when(i)) continue; const x = (i % per) * dx, y = Math.floor(i / per) * dy, u = clamp((T - when(i)) / 0.1), on = lit(i), full = on !== null && T >= on, r = (noise(i, k) - 0.5) * 0.05; c.save(); c.translate(x, y); c.rotate(r); c.scale(s * lerp(0.5, 1, u), s * lerp(0.5, 1, u)); if (full) { c.fillStyle = '#ffd83a'; c.fill(body); c.strokeStyle = INK.ink; c.lineWidth = 3.4; c.setLineDash([]); } else { c.strokeStyle = '#8f98a2'; c.lineWidth = 3; c.setLineDash([5, 6]); } for (const p of [body, ring, top, foot]) c.stroke(p); if (full) { c.fillStyle = '#fff7cf'; c.beginPath(); c.ellipse(0, 10, 5, 9, 0, 0, 7); c.fill(); } c.restore(); }
  }
}
export const lanterns = (g, o, span) => { g.kids.push(new Lanterns({ n: 300, per: 30, dx: 50, dy: 74, s: 1, when: () => -EVER, lit: () => null, ...o })); return awake(g, ...span); };

/** The rubber doll of the fire station, on its mat: it lies on its back and waits. Origin: the middle of the mat's front edge; 1200 wide, 380 high. Returns { lips }. */
export function doll(g) {
  g.solid('M-620,-2 L-560,-64 L600,-64 L640,-2 L640,26 L-620,26 Z', 9, { fill: '#a9cbf8' }).pen('M-616,0 L636,0', 6);
  const t = g.add(); t.solid('M-150,-44 C-186,-120 -128,-196 -40,-214 C90,-238 260,-232 380,-204 C470,-182 520,-120 516,-44 Z', 9, { fill: '#e8edf2' }).pen('M-30,-212 C10,-160 10,-96 -10,-46', 6).pen('M120,-226 C132,-160 132,-100 120,-46', 5, { c: 'grey' }); t.solid(disc(190, -190, 58, 26), 6.5, { fill: YELLOW }).pen('M170,-190 L210,-190 M190,-200 L190,-180', 5);
  const h = g.add(); h.solid('M-196,-70 C-150,-90 -138,-150 -176,-186 C-190,-196 -196,-204 -192,-222 C-188,-252 -214,-262 -240,-252 C-246,-262 -252,-262 -262,-258 L-330,-262 C-334,-270 -338,-272 -342,-274 C-330,-316 -366,-322 -384,-284 C-392,-272 -404,-268 -420,-268 C-520,-262 -570,-196 -552,-120 C-540,-70 -480,-40 -400,-44 C-320,-44 -240,-50 -196,-70 Z', 9, { fill: '#fbe9dc' }); h.add().solid('M-416,-270 C-470,-270 -572,-236 -566,-140 C-562,-78 -512,-42 -440,-44 C-416,-60 -424,-96 -440,-116 C-456,-150 -462,-200 -416,-270 Z', 8, { fill: '#e7b65c' }).pen('M-446,-250 C-500,-230 -528,-190 -528,-140 M-470,-206 C-496,-180 -500,-140 -490,-100', 5);
  h.solid('M-352,-128 C-374,-150 -392,-124 -376,-104 C-364,-88 -344,-96 -346,-110', 6, { fill: '#fbe9dc' }); h.pen('M-428,-214 C-414,-198 -396,-198 -384,-210', 7).pen('M-424,-204 L-434,-192 M-408,-198 L-412,-184 M-392,-202 L-390,-188', 4.5); h.add().mask(disc(-272, -170, 30, 24), { c: '#f7cfc0' });
  const lips = g.add(-296, -258); lips.solid('M-36,8 C-54,-24 -50,-58 -24,-62 C-10,-64 -4,-52 0,-46 C6,-56 18,-66 34,-58 C56,-46 50,-16 34,8 C14,18 -16,18 -36,8 Z', 7.5, { fill: '#e98f86' }).pen('M0,-46 C-6,-30 -6,-14 0,0', 5).pen('M-30,-44 C-34,-36 -34,-28 -30,-20', 5, { c: 'white' }); return { lips, head: h };
}
/** A window of the workshop, with the world outside. Origin: its middle; 420 by 360. Returns the group outside. */
export const pane = g => { g.solid(rect(430, 370), 11, { fill: '#c9ab80' }); const o = cut(g, 0, 0, rect(376, 316)); o.mask(rect(400, 330), { c: '#eaf3ff' }).solid('M-210,170 L-210,70 C-120,20 -40,40 20,70 C90,30 160,40 210,76 L210,170 Z', 6, { fill: '#cfe3c4' }); const w = g.add(); w.pen('M0,-158 L0,158 M-188,-6 L188,-6', 9, { c: '#c9ab80' }).pen(rect(376, 316), 7); return o; };
/** A rowing boat that is held by those who stand behind it. Origin: its middle; w wide, 96 high. */
export const boat = (g, w = 640) => { g.solid(`M${-w / 2},-34 C${-w * 0.2},-24 ${w * 0.2},-24 ${w / 2},-34 C${w * 0.42},34 ${w * 0.3},48 0,50 C${-w * 0.3},48 ${-w * 0.42},34 ${-w / 2},-34 Z`, 8.5, { fill: WOOD }).pen(`M${-w * 0.46},-8 C${-w * 0.2},4 ${w * 0.2},4 ${w * 0.46},-8`, 5, { c: '#b98f5a' }); return g; };
/** An oar, blade up. Origin: where it is held; 620 long. */
export const oar = g => { g.solid(box(-7, -430, 14, 620), 6, { fill: WOOD }).solid('M-26,-560 C-34,-520 -34,-460 -14,-424 L14,-424 C34,-460 34,-520 26,-560 C10,-572 -10,-572 -26,-560 Z', 7, { fill: BLUE }); return g; };
/** A big paper envelope, open at the left: what slides in from there disappears behind its front. Origin: the middle of the opening; w by h. */
export const mail = (g, t, w = 640, h = 420) => { g.solid(`M0,${-h / 2} L${w},${-h / 2} L${w},${h / 2} L0,${h / 2} C26,${h * 0.2} 26,${-h * 0.2} 0,${-h / 2} Z`, 9, { fill: '#e6c591' }).pen(`M${w - 6},${-h / 2 + 6} L${w * 0.7},0 L${w - 6},${h / 2 - 6}`, 5, { c: '#b98f5a' }); g.write(t, { x: w * 0.38, y: 30, size: 104, align: 'center', w: 12 }); return g; };
/** A pay packet, open at the top, with coins in it. Origin: its middle; 230 wide, 300 high. Returns the coins. */
export const packet = (g, { n = 3, t = 'PAY' } = {}) => { const all = []; g.solid('M-108,-120 C-60,-150 60,-150 108,-120 L108,-60 L-108,-60 Z', 7, { fill: '#b98f5a' }); for (let i = 0; i < n; i++) all.push(coin(g.add(-56 + i * 56, -128 + (i % 2) * 12))); g.add().solid('M-112,-122 C-60,-98 60,-98 112,-122 L112,148 L-112,148 Z', 8.5, { fill: '#e6c591' }); g.write(t, { y: 60, size: 100, align: 'center', w: 13 }); return all; };
/** The place where a lantern should be. Origin: as O.lantern (the ring); 116 wide, 250 high. */
export const noLantern = g => dashed(dashed(g, 'M-58,242 L-46,208 L-36,208 C-56,180 -56,138 -40,104 L-46,102 L-46,84 L-30,84 L-22,44 L22,44 L30,84 L46,84 L46,102 L40,104 C56,138 56,180 36,208 L46,208 L58,242 Z', { c: 'grey', w: 7, on: 17, off: 13 }), disc(0, 14, 14), { c: 'grey', w: 6, on: 12, off: 9 });
/** A thing that laughs: two shut eyes and an open mouth. Origin: between them; 76 wide. */
export const grin = g => { g.pen('M-38,-6 C-30,-24 -16,-24 -8,-6 M8,-6 C16,-24 30,-24 38,-6', 8); g.add().solid('M-24,10 C-8,4 8,4 24,10 C24,34 12,44 0,44 C-12,44 -24,34 -24,10 Z', 6, { fill: INK.ink }).add().mask('M-17,13 C-6,9 6,9 17,13 L15,21 L-15,21 Z', { c: 'white' }); return g; };
/** Half of a pair of quotation marks. s 1: the ones that open, -1: the ones that close. Origin: between the two strokes; about 44 k wide, 45 k high. */
export const marks = (g, s, k = 6, c = 'blue') => { for (const x of [-15 * k, 15 * k]) g.pen(`M${x + s * 9 * k},${-26 * k} C${x - s * 8 * k},${-18 * k} ${x - s * 10 * k},${-4 * k} ${x - s * 2 * k},${8 * k}`, 9 * k, { c }).dot(x - s * k, 6 * k, 9 * k, c); return g; };
/** The bowl of the Bowls Club. Origin: its middle; r 50. */
export const bowl = (g, r = 50) => g.solid(disc(0, 0, r, r * 0.94), r * 0.14, { fill: DARK }).pen(`M${-r * 0.6},${-r * 0.4} C${-r * 0.4},${-r * 0.7} ${-r * 0.1},${-r * 0.8} ${r * 0.15},${-r * 0.78}`, r * 0.12, { c: 'white' }).add(r * 0.1, r * 0.1).solid(disc(0, 0, r * 0.36, r * 0.34), r * 0.08, { fill: STEEL });
/** Small sheets for a count. Origin: the middle; 132 by 172. */
export const slip = (g, { seed = 1, n = 4, head = true, w = 132, h = 172 } = {}) => { g.solid(rect(w, h), 6.5); if (head) g.pen(`M${-w / 2 + 18},${-h / 2 + 26} L${w * 0.1},${-h / 2 + 25}`, 10); for (let i = 0; i < n; i++) g.pen(`M${-w / 2 + 18},${-h / 2 + 54 + i * 26} L${lerp(0, w / 2 - 16, noise(seed, i))},${-h / 2 + 53 + i * 26}`, 5, { c: 'grey' }); return g; };
