// The cast and the prop box of Tolliver Tents (weddings and fairs) for the "marker" look. Same hand as marker-art.js: every function fills a
// group with strokes and returns the parts that move. Units are board units at zoom 1; the origin is in the comment above each function.
//
//   const t = meetingTable(b.add(960, 640), ['ines', 'bram', 'kofi', 'mei', 'luca', 'asha', 'you']);
//   t.people.ines.talk(3, 6).mood(6, 'worry'); bubble(t.bubbles[0], 'Who has\nthe pegs?').draw(3, 0.8);
//
// Colours: clothes are ink, blue, grey or soft yellow. Red belongs to 'you' alone. Skin is the white of the board.
import { getStroke } from 'freehand';
import { clamp, lerp, noise } from '../core.js';
import { Group, INK, dice, flatten } from './marker.js';
import { inHand, scrawl, van } from './marker-art.js';
import HAND from './marker-hand.js';

/** The marker in your hand works for these drawings too: handFor(b, [{ on: group, c: 'ink' }]). */
export const handFor = inHand;

// ------------------------------------------------------------------ shapes and moving parts
/** The same path on the other side of x = 0. Pairs have to be written x,y. */
const flip = d => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_, x, y) => `${-x},${y}`);
const both = (d, fn) => { fn(d, -1); fn(flip(d), 1); };
const box = (x, y, w, h, r = 0) => r ? `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z` : `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
const disc = (x, y, r, s = r) => `M${x - r},${y} A${r},${s} 0 1 1 ${x + r},${y} A${r},${s} 0 1 1 ${x - r},${y} Z`;
/** Drawings of one thing of which only one shows at a time: const s = either(shut, open); s(t, 1) shows the second from t on. */
const either = (...G) => { const ev = [[-Infinity, 0]], set = () => { ev.sort((a, b) => a[0] - b[0]); G.forEach((q, i) => q.during(...ev.flatMap(([t, k], j) => k === i ? [[t, ev[j + 1]?.[0] ?? Infinity]] : []))); }; set(); G.slice(1).forEach(q => q.done()); return (at, i) => { ev.push([at, i]); set(); }; };
/** A group that can be pressed flat towards y = 0. The engine scales in x only, so it is turned, scaled and turned back. */
const press = g => { const o = g.add(0, 0, { r: 90 }), i = o.add(0, 0, { r: -90 }); return { in: i, out: o, set: k => { o.base.sx = k; }, to: (at, k, dur, ease) => o.move(at, { sx: k }, dur, ease) }; };
/** A line that is worked out anew for every frame (steam, ropes, fishing line). fn(T) gives its points. */
class Live {
  constructor(fn, w = 5, { c = 'ink', len = 120, reach = 2000, taper = [2, 3] } = {}) { Object.assign(this, { fn, w, c, len, taper, kind: 'live', layer: 2, phase: 1, box: [-reach, -reach, reach, reach], t0: -Infinity, t1: -Infinity }); }
  tip(T) { const P = this.fn(T); return P[Math.round(clamp((T - this.t0) / (this.t1 - this.t0 || 1)) * (P.length - 1))]; }
  paint(c, T, k) { if (T < this.t0) return; const P = this.fn(T), n = T >= this.t1 ? P.length : Math.max(2, Math.ceil(P.length * (T - this.t0) / (this.t1 - this.t0))), w = this.w, S = getStroke(P.slice(0, n).map(([x, y], i) => [x + (noise(i, k) - 0.5) * 1.4, y + (noise(i, k + 9) - 0.5) * 1.4, 0.5]), { size: w, thinning: 0.4, smoothing: 0.5, streamline: 0, simulatePressure: false, start: { taper: w * this.taper[0], cap: true }, end: { taper: w * this.taper[1], cap: true }, last: true }); c.beginPath(); S.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = INK[this.c] || this.c; c.fill(); }
}
const live = (g, fn, w, o) => { g.kids.push(new Live(fn, w, o)); return g; };

// ------------------------------------------------------------------ arms and hands
/** Hands. Origin: the wrist; they point up, and belong to the arm on the right. */
const HANDS = {
  none: () => {},
  point: g => g.solid('M-21,2 C-25,-15 -25,-30 -21,-42 L-15,-88 C-12,-100 3,-100 3,-88 L-1,-47 C4,-53 12,-52 13,-44 C20,-48 27,-42 25,-34 C30,-26 27,-12 22,2 Z', 6).pen('M12,-45 L9,-28', 4).pen('M24,-35 L20,-21', 4),
  open: g => g.solid('M-15,3 C-17,-8 -20,-17 -24,-23 C-36,-29 -46,-41 -42,-48 C-36,-55 -24,-46 -14,-37 C-16,-52 -18,-69 -11,-73 C-3,-76 1,-62 2,-48 C4,-64 7,-79 15,-78 C23,-76 19,-58 16,-46 C21,-58 28,-69 35,-65 C41,-60 33,-46 28,-36 C35,-42 44,-46 47,-40 C49,-32 37,-20 28,-10 C23,-5 19,-1 16,3 Z', 6),
  chin: g => g.solid('M16,3 C21,-14 22,-30 18,-42 C22,-60 24,-78 21,-92 C19,-103 5,-103 4,-92 C5,-78 3,-66 -1,-55 C-13,-60 -31,-57 -34,-47 C-35,-41 -31,-37 -27,-36 C-36,-33 -36,-23 -27,-21 C-33,-17 -30,-7 -20,-7 C-16,-4 -14,0 -13,3 Z', 6).pen('M-27,-36 L-9,-38', 4).pen('M-27,-21 L-10,-22', 4),
  fist: g => g.solid('M-15,3 C-22,-8 -27,-20 -25,-32 C-24,-46 -12,-52 2,-50 C16,-52 26,-44 25,-32 C27,-20 21,-7 15,3 Z', 6).pen('M-25,-34 C-14,-29 -4,-30 4,-34', 4).pen('M-24,-21 C-14,-16 -4,-17 3,-21', 4).pen('M2,-49 C10,-42 10,-26 3,-17', 4),
  flat: g => g.solid('M-17,3 C-20,-6 -23,-14 -24,-20 C-34,-24 -40,-34 -35,-40 C-30,-44 -24,-38 -21,-33 C-22,-46 -20,-60 -13,-60 C-7,-60 -6,-52 -6,-44 C-6,-58 -2,-68 5,-67 C12,-66 11,-54 10,-45 C13,-56 18,-62 24,-59 C30,-55 26,-44 24,-36 C28,-42 34,-42 35,-36 C36,-26 25,-10 18,3 Z', 6),
};
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
/** A sleeve along shoulder, elbow and wrist, from half width a to b, for the arm on the right. edge starts on top of the shoulder and ends in the armpit. */
function tube(S, E, W, a, b, round, bend = 0.46) {
  const u = mix(E, S, bend), v = mix(E, W, bend), C = []; for (let i = 0; i < 6; i++) C.push(mix(S, u, i / 6)); for (let i = 0; i <= 8; i++) C.push(mix(mix(u, E, i / 8), mix(E, v, i / 8), i / 8)); for (let i = 1; i <= 6; i++) C.push(mix(v, W, i / 6));
  const n = C.length - 1, N = C.map((_, i) => { const q = C[Math.max(0, i - 1)], r = C[Math.min(n, i + 1)], L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[1] - q[1]) / L, (q[0] - r[0]) / L]; }), off = k => C.map((p, i) => { const w = lerp(a, b, i / n) * k; return [p[0] + N[i][0] * w, p[1] + N[i][1] * w]; });
  const ahead = L => L.filter((p, i) => !i || (p[0] - L[i - 1][0]) * -N[i][1] + (p[1] - L[i - 1][1]) * N[i][0] > 0), out = off(1), inn = off(-1), cap = (round ? [180, 150, 120, 90, 60, 30] : [80, 55, 28]).map(d => { const q = d * Math.PI / 180, [x, y] = N[0]; return [S[0] + a * (Math.cos(q) * x + Math.sin(q) * y), S[1] + a * (Math.cos(q) * y - Math.sin(q) * x)]; });
  return { all: [...cap, ...ahead(out), ...ahead(inn).reverse()], edge: [...cap, ...ahead(out), ...ahead(round ? inn : inn.slice(5)).reverse()], out, inn };
}
/** One arm of a person: sleeve and hand. E and W are the elbow and the wrist of an arm on the right; side -1 mirrors them. A folded arm is drawn in two pieces. Returns { hand, sleeve }. */
function arm(g, P, side, E, W, hand = 'none', turn = 0) {
  const [x, y, a, b] = P.arm, m = L => L.map(p => [p[0] * side, p[1]]), u = [x - E[0], y - E[1]], v = [W[0] - E[0], W[1] - E[1]], tight = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) > 0.5, c = (a + b) / 2 + 1, A = g.add();
  const piece = (q, t, cuff) => { q.mask(m(t.all)); P.cloth(q, m(t.all), (i, j = i) => [m([t.out[i], t.inn[j]])]); q.pen(m(t.edge), 7); if (cuff) q.pen(m([t.out[18], mix(t.out[18], t.inn[18], 0.5), t.inn[18]]), 4, { phase: 1 }); };
  if (tight) piece(A.add(), tube([x, y], mix([x, y], E, 0.5), E, a, c)); const H = g.add(W[0] * side, W[1], { r: side * (Math.atan2(v[0], -v[1]) * 57.3 + turn) }), F = g.add(); H.base.sx = side; HANDS[hand](H);
  piece(F, tight ? tube(E, mix(E, W, 0.5), W, c, b, true) : tube([x, y], E, W, a, b), hand !== 'none'); return { hand: H, sleeve: F };
}
/** What the arms do. A is painted behind the head, F in front of it. */
const POSES = {
  none: () => [],
  down: (A, F, P) => [-1, 1].map(s => arm(A, P, s, [P.arm[0] + 23, P.arm[1] + 54], [P.arm[0] + 20, 20])),
  type: (A, F, P) => [-1, 1].map(s => arm(F, P, s, [P.arm[0] + 40, -46], [64, -32], 'flat', -10)),
  think: (A, F, P) => [arm(F, P, -1, [P.arm[0] + 36, -14], [-12, -12], 'flat'), arm(F, P, 1, [P.arm[0] + 36, -4], [P.jaw + 13, P.chin + 46], 'chin', 26)],
  shrug: (A, F, P) => [-1, 1].map(s => arm(A, P, s, [P.arm[0] + 44, P.arm[1] + 74], [P.arm[0] + 74, P.arm[1] + 10], 'open', 38)),
  point: (A, F, P, s) => [arm(A, P, -s, [P.arm[0] + 23, P.arm[1] + 54], [P.arm[0] + 20, 20]), arm(A, P, s, [P.arm[0] + 54, P.arm[1] + 30], [P.arm[0] + 100, P.arm[1] + 4], 'point', 18)],
  wave: (A, F, P, s) => [arm(A, P, -s, [P.arm[0] + 23, P.arm[1] + 54], [P.arm[0] + 20, 20]), arm(A, P, s, [P.arm[0] + 54, P.arm[1] + 48], [P.arm[0] + 66, P.arm[1] - 34], 'open', 6)],
  hold: (A, F, P, s, w) => [-1, 1].map(q => arm(F, P, q, [w / 2 + 30, -8], [w / 2 + 2, -34])),
  // at a table: these arms lie in front of its edge
  fold: (A, F, P) => [arm(F, P, -1, [P.arm[0] + 30, 16], [-12, 30]), arm(F, P, 1, [P.arm[0] + 30, 12], [-16, 14], 'flat', -8)],
  clasp: (A, F, P) => { const L = [-1, 1].map(s => arm(F, P, s, [P.arm[0] + 28, 14], [27, 22])); F.add(0, 20, q => CLASP(q)); return L; },
  mug: (A, F, P) => { const L = [arm(F, P, -1, [P.arm[0] + 28, 18], [26, 32], 'flat', 6), arm(F, P, 1, [P.arm[0] + 30, 10], [66, 14], 'flat', 4)]; L.mug = F.add(24, 42, { k: 0.62 }, q => mug(q, { c: P.mug || 'blue', text: P.says })); return L; },
  write: (A, F, P) => { F.add(-14, 46, q => flatPage(q, 4)); const L = [arm(F, P, -1, [P.arm[0] + 28, 18], [44, 32], 'flat', 4), arm(F, P, 1, [P.arm[0] + 32, 12], [54, 10])], h = F.add(34, 14); h.add(4, 6, { r: -142 }, BIRO); h.solid('M22,-16 C10,-24 -14,-18 -20,-6 C-26,4 -20,12 -10,12 C-4,20 14,20 22,14 Z', 6).pen('M-19,-5 C-10,-6 -2,-4 4,0', 4).pen('M-11,11 C-4,9 2,9 7,11', 4); L.pen = h; return L; },
  offer: (A, F, P) => [arm(F, P, -1, [P.arm[0] + 28, 18], [18, 30], 'flat', 4), arm(F, P, 1, [P.arm[0] + 42, 0], [P.arm[0] + 52, -46], 'open', 34)],
};
const CLASP = g => g.solid('M-27,-1 C-30,-17 -13,-25 0,-21 C13,-25 30,-17 27,-1 C25,15 -25,15 -27,-1 Z', 6).pen('M-13,-21 L-4,-4', 4).pen('M0,-21 L6,-5', 4).pen('M13,-21 L15,-7', 4);
const BIRO = g => g.solid('M-6,-62 L6,-62 L6,26 L0,38 L-6,26 Z', 5).felt('M-6,-62 L6,-62 L6,24 L-6,24 Z', 'blue', { gap: 11, a: 84, slop: 1 });
/** A sheet that lies on a table. Origin: middle of its front edge. */
const flatPage = (g, n = 3, w = 104) => { g.solid(`M${-w / 2},0 L${-w / 2 + 18},-34 L${w / 2 + 6},-36 L${w / 2},-2 Z`, 5); for (let i = 0; i < n; i++) { const t = (i + 0.8) / (n + 0.4); g.pen(`M${-w / 2 + 28 - 15 * t},${-34 + 32 * t} L${w / 2 - 8 - 12 * noise(i, w)},${-36 + 32 * t}`, 3, { phase: 1 }); } return g; };

// ------------------------------------------------------------------ faces that act
const MOUTHS = {
  smile: (m, s, w) => m.pen(`M${-s},-4 C${-s * 0.5},${s * 0.5} ${s * 0.5},${s * 0.5} ${s},-5`, w),
  flat: (m, s, w) => m.pen(`M${-s * 0.75},1 C${-s * 0.2},-1 ${s * 0.3},2 ${s * 0.75},-1`, w),
  worry: (m, s, w) => m.pen(`M${-s * 0.85},7 C${-s * 0.55},-6 ${-s * 0.2},-6 ${s * 0.05},0 C${s * 0.25},5 ${s * 0.5},-3 ${s * 0.85},6`, w),
  surprise: (m, s, w) => m.mask(disc(0, 3, 7, 9), { c: 'ink' }).pen(disc(0, 3, 7, 9), w),
  small: (m, s, w) => { const q = Math.max(9, s * 0.6), d = `M${-q},-2 C${-q * 0.4},-7 ${q * 0.4},-7 ${q},-2 C${q * 0.6},7 ${-q * 0.6},7 ${-q},-2 Z`; m.mask(d, { c: 'ink' }).pen(d, w - 1); },
  wide: (m, s, w) => { const q = Math.max(12, s * 0.85), d = `M${-q},-7 C${-q * 0.4},-10 ${q * 0.4},-10 ${q},-7 C${q},10 ${q * 0.5},17 0,17 C${-q * 0.5},17 ${-q},10 ${-q},-7 Z`; m.mask(d, { c: 'ink' }).pen(d, w - 1); m.add().mask(`M${-q * 0.72},-6 C${-q * 0.3},-8 ${q * 0.3},-8 ${q * 0.72},-6 L${q * 0.6},0 L${-q * 0.6},0 Z`, { c: 'white' }); },
  round: (m, s, w) => m.mask(disc(0, 2, 6, 7), { c: 'ink' }).pen(disc(0, 2, 6, 7), w - 1),
};
/** How the brows sit in a mood: [height, turn, size of the eyes]. */
const BROWS = { smile: [0, 0, 1], flat: [4, 4, 1], worry: [-3, -15, 1], surprise: [-11, -3, 1.28] };
/** Eyes, brows and a mouth, in a group that slides over the head when it turns. o: { x, eye: [half distance, y, r], brow: [half distance, y, width, half length, path], mouth: [x, y, half width], mouths, halo, on(f) }. */
function actor(head, bob, o, first = 'smile') {
  const turn = bob.add(), face = turn.add(o.x || 0, 0), eyes = face.add(), open = eyes.add(), shut = eyes.add(), brows = face.add(), mouth = face.add(o.mouth[0], o.mouth[1]), [ex, ey, er] = o.eye, [bx, by, bw, bl, bd] = o.brow, E = [], B = [], M = {}, H = {};
  for (const s of [-1, 1]) { E.push(open.add(s * ex, ey, q => q.dot(0, 0, er))); shut.pen(`M${s * ex - 9},${ey - 1} C${s * ex - 4},${ey + 6} ${s * ex + 4},${ey + 6} ${s * ex + 9},${ey - 1}`, 5.5); const d = bd || `M${-bl},4 C${-bl * 0.5},-5 ${bl * 0.4},-5 ${bl},1`; B.push(brows.add(s * bx, by, q => q.pen(s < 0 ? d : flip(d), bw))); } shut.done();
  for (const k in MOUTHS) M[k] = mouth.add(0, 0, m => { if (o.halo) m.add().mask(disc(0, 2, o.mouth[2] + 6, /smile|flat|worry/.test(k) ? 9 : 17)); const f = o.mouths?.[k]; f ? f(m) : MOUTHS[k](m, o.mouth[2], 6); if (k !== first) m.done(); }); o.on?.(face);
  // the state of the face is a list of events, from which each drawing learns when it is to be seen
  const moods = [[-Infinity, first]], talks = [], blinks = [], span = (a, b) => [a, b], see = () => {
    moods.sort((a, b) => a[0] - b[0]); let S = moods.map(([t, m], i) => [t, moods[i + 1]?.[0] ?? Infinity, m]);
    for (const [a, b] of talks) for (let k = 0, last = 0, t = a; t < b - 0.02; k++, t += 1 / 7) { const r = noise(k, a * 7 + 3); let n = r < 0.2 ? 0 : r < 0.52 ? 1 : r < 0.84 ? 2 : 3; if (n === last) n = (n + 1) % 4; last = n; if (n) S = cut(S, t, Math.min(b, t + 1 / 7), ['', 'small', 'wide', 'round'][n]); }
    for (const k in M) M[k].during(...S.filter(q => q[2] === k).map(q => span(q[0], q[1]))); const e = [...blinks].sort((a, b) => a - b); open.during(...[-Infinity, ...e.map(t => t + 0.12)].map((t, i) => [t, e[i] ?? Infinity])); shut.during(...e.map(t => [t, t + 0.12]));
  }, cut = (S, a, b, v) => [...S.flatMap(q => q[1] <= a || q[0] >= b ? [q] : [[q[0], a, q[2]], [b, q[1], q[2]]].filter(p => p[1] > p[0])), [a, b, v]];
  const pull = (at, m, dur) => { const [y, r, k] = BROWS[m]; B.forEach((q, i) => { const s = i ? 1 : -1; if (dur) q.move(at, { y: by + y, r: r * -s }, dur); else { q.base.y = by + y; q.base.r = r * -s; } }); for (const q of E) dur ? q.move(at, { k }, dur) : (q.base.k = k); }; pull(0, first, 0);
  Object.assign(H, { head, face, eyes, pupils: open, brows, mouth, mouths: M, turn,
    blink: (...t) => { blinks.push(...t.flat()); see(); return H; },
    look: (at, dx = 0, dy = 0, dur = 0.22) => { face.move(at, { x: (o.x || 0) + dx * 0.7, y: dy * 0.5 }, dur); eyes.move(at, { x: dx * 0.45, y: dy * 0.6 }, dur); return H; },
    nod: (at, times = 2) => { for (let i = 0; i < times; i++) { const t = at + i * 0.32; bob.move(t, { y: 9 }, 0.13, 'inout').move(t + 0.13, { y: 0 }, 0.18, 'inout'); turn.move(t, { y: 7 }, 0.13, 'inout').move(t + 0.13, { y: 0 }, 0.18, 'inout'); } return H; },
    shake: (at, times = 2) => { [...Array(times * 2).keys(), -1].forEach((i, n) => { const s = i < 0 ? 0 : i % 2 ? 1 : -1, f = i < 0 ? 0 : 1 - 0.5 * n / (times * 2); bob.move(at + n * 0.15, { x: s * 5 * f, r: s * 2 * f }, 0.16, 'inout'); turn.move(at + n * 0.15, { x: s * 13 * f }, 0.16, 'inout'); }); return H; },
    talk: (from, to) => { talks.push([from, to]); see(); return H; },
    mood: (at, m, dur = 0.16) => { moods.push([at, m]); see(); pull(at, m, dur); return H; },
    /** Stay alive between two times: blinks and small shifts of the head, never in step with a neighbour. */
    idle: (from, to, seed = o.eye[0] * 7 + o.mouth[1]) => { const r = dice(Math.round(seed * 13 + from * 3)); for (let t = from + r(0.4, 2); t < to; t += r(2.2, 4.8)) blinks.push(t); for (let t = from + r(0.5, 2.5); t < to; t += r(2.4, 5)) bob.move(t, { r: r(-1.8, 1.8) }, 0.5, 'inout'); see(); return H; } }); see(); return H;
}

// ------------------------------------------------------------------ the cast
/** Neck, shoulder and side of the left half of a body, mirrored into a whole one that is open at the edge. Returns its outline, for colouring. */
const trunk = (g, d, w = 7.5) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all).pen([L], w).pen([R], w); return all; };
const INKY = { gap: 13, a: -24, slop: 3 };
const PENCIL = g => { g.solid('M-6,-34 L6,-34 L6,34 L0,50 L-6,34 Z', 4.6).felt('M-6,-34 L6,-34 L6,32 L-6,32 Z', 'hl', { gap: 11, a: 84, slop: 1 }).dot(0, 46, 2.6).pen('M-6,-26 L6,-26', 3.4); };
/** Who is who. arm: shoulder x, y and half widths of the sleeve; chin: height of the chin over the edge; jaw: half width at the chin. */
export const CAST = {
  ines: { seat: 'clasp', tall: 332, label: 'Ines', job: 'owner', arm: [66, -98, 21, 16], chin: -128, jaw: 38, cloth: () => {},
    body: g => { trunk(g, 'M-26,-128 C-48,-118 -72,-114 -80,-92 C-86,-66 -84,-26 -84,14'); },
    over: g => { both('M-34,-130 C-46,-122 -62,-120 -76,-113 C-68,-90 -72,-44 -78,14 L-7,14 L-9,-52 C-20,-76 -30,-100 -34,-130 Z', d => g.solid(d, 7).felt(d, 'blue', { gap: 16 })); for (const y of [-88, -60, -32, -4]) both(`M-72,${y} C-54,${y + 7} -32,${y + 7} -12,${y + 1}`, d => g.pen(d, 4, { phase: 1 })); g.add(0, 0, q => both('M-26,-136 L-2,-104 L-19,-82 L-36,-120 Z', d => q.solid(d, 6))); },
    skull: 'M-60,-98 C-62,-142 -38,-164 0,-164 C38,-164 62,-142 60,-98 C60,-62 54,-34 36,-14 C24,-1 12,3 0,3 C-12,3 -24,-1 -36,-14 C-54,-34 -60,-62 -60,-98 Z',
    ears: g => both('M-58,-70 C-71,-76 -73,-52 -57,-48', (d, s) => g.solid(d, 6).dot(s * 63, -43, 5, 'blue')),
    hair: g => { const h = 'M-60,-66 C-78,-82 -88,-118 -80,-146 C-70,-182 -32,-197 4,-196 C46,-195 80,-174 84,-140 C88,-110 78,-82 61,-64 C64,-86 62,-104 53,-121 C30,-119 -2,-127 -20,-150 C-28,-132 -44,-118 -54,-108 C-58,-96 -58,-82 -60,-66 Z'; g.solid(h, 7).felt(h, 'grey', { gap: 14, a: -30, slop: 3 }).pen('M-16,-152 C4,-168 40,-168 66,-140', 4).pen('M-4,-142 C22,-146 50,-140 70,-112', 4).pen('M-28,-158 C-52,-150 -68,-128 -70,-100', 4);
      g.add(0, 0, q => { both('M-52,-186 C-54,-200 -14,-204 -10,-191 C-7,-174 -16,-163 -30,-162 C-45,-162 -51,-172 -52,-186 Z', d => q.solid(d, 6)); q.pen('M-10,-188 C-4,-194 4,-194 10,-188', 6); both('M-52,-184 C-64,-172 -74,-150 -76,-126', d => q.pen(d, 5)); both('M-42,-180 L-32,-191', d => q.pen(d, 3.4, { phase: 1 })); }); },
    face: { eye: [23, -80, 6], brow: [25, -103, 9.5, 17], mouth: [1, -27, 19], on: f => { f.pen('M2,-84 C4,-70 14,-56 10,-50 C6,-45 -4,-46 -9,-50', 5.5); both('M-41,-82 L-48,-87', d => f.pen(d, 3.4)); both('M-41,-77 L-49,-77', d => f.pen(d, 3.4)); } } },
  bram: { seat: 'mug', tall: 342, says: 'TEA', label: 'Bram', job: 'runs the crew', arm: [96, -86, 32, 25], chin: -116, jaw: 48, cloth: (g, d) => g.felt(d, 'grey', { gap: 17, a: -52 }),
    body: g => { const d = trunk(g, 'M-44,-118 C-72,-114 -104,-108 -114,-84 C-122,-60 -120,-24 -120,14', 8); g.felt(d, 'grey', { gap: 20, a: -52 }).pen('M0,-60 L0,14', 5); },
    over: g => { both('M-40,-116 C-54,-116 -66,-108 -72,-98 C-56,-72 -30,-56 -6,-44 L0,-66 Z', d => g.solid(d, 6.5)); g.add().pen('M34,-42 L88,-44 M35,-42 L38,14 M88,-44 L88,14', 5); g.add(62, -50, { r: 4 }, q => { q.pen('M-14,18 L-14,50 L2,50 L2,18', 5).felt('M-14,18 L2,18 L2,48 L-14,48 Z', 'hl', { gap: 12, a: 0 }).pen('M-14,28 L-6,28 M-14,38 L-9,38', 3); q.add().solid(box(-24, -22, 46, 42, 9), 6).felt(box(-22, -20, 42, 38), 'hl', { gap: 14 }).oval(-1, -1, 10, 10, 4.5); }); },
    skull: 'M-70,-98 C-70,-142 -42,-160 0,-160 C42,-160 70,-142 70,-98 C72,-60 62,-28 44,-12 C28,2 12,6 0,6 C-12,6 -28,2 -44,-12 C-62,-28 -72,-60 -70,-98 Z',
    ears: g => both('M-68,-102 C-88,-110 -94,-80 -80,-68 C-76,-64 -70,-66 -66,-70', d => g.solid(d, 6.5)),
    beard: g => { const d = 'M-71,-90 C-64,-76 -58,-66 -48,-60 C-34,-66 -14,-64 0,-56 C14,-64 34,-66 48,-60 C58,-66 64,-76 71,-90 C80,-52 74,-14 57,3 C54,12 45,9 42,15 C37,25 27,20 21,28 C13,35 5,28 0,34 C-5,28 -13,35 -21,28 C-27,20 -37,25 -42,15 C-45,9 -54,12 -57,3 C-74,-14 -80,-52 -71,-90 Z'; g.solid(d, 7).felt(d, 'ink', { gap: 13, a: 82, slop: 3 }); },
    hair: g => { const d = 'M-73,-140 C-74,-184 -44,-204 0,-204 C44,-204 74,-184 73,-140 Z', c = 'M-79,-114 C-42,-124 42,-124 79,-114 C86,-126 85,-142 78,-150 C40,-160 -40,-160 -78,-150 C-85,-142 -86,-126 -79,-114 Z'; g.add(0, -211, q => { q.solid('M-15,2 C-22,-6 -14,-14 -9,-13 C-6,-22 8,-22 10,-13 C18,-14 22,-4 15,2 C16,12 -14,13 -15,2 Z', 6); }); g.add().solid(d, 7.5).felt(d, 'blue', { gap: 17, a: -36 }); g.add().solid(c, 7).felt(c, 'blue', { gap: 13, a: 0 }); const k = g.add(); for (let i = -5; i < 6; i++) k.pen(`M${i * 13.6},${-122 + Math.abs(i) * 0.8} L${i * 13.4},${-154 + Math.abs(i) * 0.7}`, 3.6, { phase: 1 }); },
    face: { eye: [27, -90, 6], brow: [30, -107, 11, 16], mouth: [0, -20, 18], halo: true, on: f => { f.add().solid('M0,-52 C-14,-64 -42,-58 -50,-34 C-36,-38 -16,-34 0,-42 C16,-34 36,-38 50,-34 C42,-58 14,-64 0,-52 Z', 6).felt('M0,-52 C-14,-64 -42,-58 -50,-34 C-36,-38 -16,-34 0,-42 C16,-34 36,-38 50,-34 C42,-58 14,-64 0,-52 Z', 'ink', { gap: 10, a: 30, slop: 2 }); f.add().mask('M-13,-84 C-30,-78 -32,-54 -13,-51 C-6,-45 8,-45 13,-51 C32,-54 30,-78 13,-84 Z').pen('M-13,-84 C-30,-78 -32,-54 -13,-51 C-6,-45 8,-45 13,-51 C32,-54 30,-78 13,-84', 6.5); } } },
  kofi: { seat: 'fold', tall: 302, label: 'Kofi', job: 'new this summer', arm: [62, -98, 21, 16], chin: -124, jaw: 32, cloth: (g, d) => g.felt(d, 'blue', { gap: 15 }),
    body: g => { const h = 'M-52,-92 C-80,-112 -80,-154 -50,-160 L50,-160 C80,-154 80,-112 52,-92 Z', d = trunk(g.add(), 'M-30,-122 C-50,-116 -70,-110 -78,-88 C-84,-62 -82,-26 -82,14'); g.kids.at(-1).felt(d, 'blue', { gap: 18 }); g.add().solid(h, 7).felt(h, 'blue', { gap: 17, a: 28 }); },
    over: g => { const h = 'M-54,-98 C-60,-116 -56,-128 -46,-132 C-38,-108 -18,-94 0,-90 C18,-94 38,-108 46,-132 C56,-128 60,-116 54,-98 C40,-76 16,-64 0,-54 C-16,-64 -40,-76 -54,-98 Z'; g.add().solid(h, 7).felt(h, 'blue', { gap: 13, a: -20 }); g.add().pen('M-17,-70 C-21,-54 -17,-40 -21,-24', 5).dot(-21, -20, 5).pen('M16,-70 C18,-52 22,-44 19,-30', 5).dot(19, -26, 5); },
    skull: 'M-56,-98 C-56,-142 -34,-162 0,-162 C34,-162 56,-142 56,-98 C56,-62 48,-34 30,-14 C20,-2 9,2 0,2 C-9,2 -20,-2 -30,-14 C-48,-34 -56,-62 -56,-98 Z',
    ears: g => both('M-54,-94 C-70,-102 -76,-76 -64,-64 C-60,-60 -55,-62 -52,-66', d => g.solid(d, 6)),
    hair: g => { const h = 'M-57,-92 C-68,-150 -38,-176 0,-176 C38,-176 68,-150 57,-92 C53,-98 51,-110 49,-122 C38,-136 20,-138 0,-138 C-20,-138 -38,-136 -49,-122 C-51,-110 -53,-98 -57,-92 Z'; g.solid(h, 6).felt(h, 'ink', { gap: 11, a: -20, slop: 2 }); g.add(66, -106, { r: 34 }, PENCIL); g.add().solid(flip('M-54,-94 C-70,-102 -76,-76 -64,-64 C-60,-60 -55,-62 -52,-66'), 6); },
    face: { eye: [22, -76, 6.5], brow: [23, -98, 7.5, 14], mouth: [1, -29, 18], on: f => f.pen('M-10,-54 C-9,-44 9,-44 10,-54', 5.5) } },
  mei: { seat: 'write', tall: 292, label: 'Mei', job: 'does the money', arm: [58, -96, 20, 15], chin: -122, jaw: 30, cloth: (g, d) => g.felt(d, 'hl', { gap: 15 }),
    body: g => { const d = trunk(g.add(), 'M-28,-120 C-48,-114 -66,-108 -74,-86 C-80,-60 -78,-26 -78,14'); g.kids.at(-1).felt(d, 'hl', { gap: 18 }); g.add().solid('M-30,-124 C-16,-94 16,-94 30,-124 L0,-40 Z', 6).pen('M0,-40 L0,14', 5).dot(8, -24, 3.6).dot(8, -2, 3.6); },
    back: g => { const h = 'M-72,-26 C-90,-66 -90,-128 -62,-154 C-34,-178 34,-178 62,-154 C90,-128 90,-66 72,-26 C60,-13 42,-17 36,-32 L-36,-32 C-42,-17 -60,-13 -72,-26 Z'; g.solid(h, 7).felt(h, 'ink', INKY); },
    skull: 'M-52,-90 C-52,-134 -32,-150 0,-150 C32,-150 52,-134 52,-90 C52,-54 42,-28 26,-12 C16,-2 8,2 0,2 C-8,2 -16,-2 -26,-12 C-42,-28 -52,-54 -52,-90 Z',
    hair: g => { const h = 'M-60,-70 C-72,-134 -44,-168 0,-168 C44,-168 72,-134 60,-70 C54,-84 52,-98 51,-113 C20,-120 -20,-120 -51,-113 C-52,-98 -54,-84 -60,-70 Z'; g.solid(h, 6).felt(h, 'ink', INKY); g.add().pen('M-44,-138 C-34,-152 -14,-157 4,-156', 5, { c: 'white' }).pen('M16,-155 L24,-152', 5, { c: 'white' }); },
    face: { eye: [23, -74, 5.5], brow: [24, -103, 5.5, 11], mouth: [1, -24, 12], on: f => { f.oval(-24, -75, 21, 20, 5.5).oval(24, -75, 21, 20, 5.5).pen('M-5,-79 C-2,-84 2,-84 5,-79', 5).pen('M-44,-79 L-52,-83', 5).pen('M44,-79 L52,-83', 5).pen('M0,-58 C-6,-50 -3,-45 4,-46', 5); } },
    rest: (A, F, P) => { const h = arm(F, P, -1, [P.arm[0] + 40, 8], [P.arm[0] + 48, -48], 'fist', -6); h.hand.kids.unshift(h.hand.add(-2, -34, { r: 26 }, BIRO)); h.hand.kids.pop(); return [h, arm(A, P, 1, [P.arm[0] + 23, P.arm[1] + 54], [P.arm[0] + 20, 20])]; } },
  luca: { seat: 'offer', tall: 328, label: 'Luca', job: 'sales, and charm', arm: [68, -98, 22, 17], chin: -126, jaw: 38, cloth: (g, d) => g.hatch(d, { a: 66, gap: 10, w: 2.8, slop: 2 }),
    body: g => { const d = trunk(g.add(), 'M-32,-126 C-54,-118 -76,-112 -84,-90 C-90,-64 -88,-26 -88,14'); g.kids.at(-1).hatch(d, { a: 66, gap: 10, w: 2.8, slop: 2 }); g.add().solid('M-32,-128 C-18,-92 18,-92 32,-128 L6,14 L-6,14 Z', 6).pen('M0,-70 L0,14', 4).dot(6, -44, 3).dot(6, -14, 3); },
    over: g => { g.add(0, 0, q => both('M-28,-134 L-3,-84 L-24,-72 L-42,-118 Z', d => q.solid(d, 6))); g.add(0, 0, q => both('M-36,-138 C-54,-124 -54,-70 -58,14 L-24,14 C-26,-40 -34,-80 -28,-104 C-34,-116 -36,-126 -36,-138 Z', d => q.solid(d, 7).felt(d, 'blue', { gap: 14 }))); g.add(0, 0, q => { for (const y of [-34, -22, -4]) both(`M-54,${y} L-28,${y + 1}`, d => q.pen(d, 4.5, { c: 'white', phase: 1 })); }); },
    skull: 'M-56,-100 C-58,-144 -36,-164 0,-164 C36,-164 58,-144 56,-100 C56,-66 52,-36 36,-16 C24,0 12,6 0,6 C-12,6 -24,0 -36,-16 C-52,-36 -56,-66 -56,-100 Z',
    ears: g => both('M-55,-92 C-70,-98 -75,-74 -63,-64 C-59,-60 -55,-62 -52,-66', d => g.solid(d, 6)),
    hair: g => { const h = 'M-56,-88 C-76,-88 -84,-110 -70,-122 C-90,-130 -86,-158 -66,-157 C-70,-180 -46,-192 -31,-181 C-25,-200 5,-201 12,-184 C27,-199 55,-189 52,-170 C74,-172 86,-149 70,-136 C88,-126 80,-94 58,-90 C58,-104 55,-114 48,-122 C40,-116 30,-119 27,-128 C18,-120 4,-122 0,-133 C-10,-122 -24,-122 -29,-130 C-36,-120 -45,-117 -50,-117 C-54,-106 -56,-96 -56,-88 Z'; g.solid(h, 7).felt(h, 'ink', INKY); for (const [x, y, s] of [[-46, -146, 1], [-12, -160, -1], [28, -154, 1], [54, -134, -1], [-62, -110, -1], [4, -138, 1]]) g.pen(`M${x - 9 * s},${y + 6} C${x - 14 * s},${y - 10} ${x + 10 * s},${y - 14} ${x + 9 * s},${y} C${x + 8 * s},${y + 9} ${x - 5 * s},${y + 7} ${x - 2 * s},${y - 1}`, 4, { phase: 1 }); },
    face: { eye: [22, -83, 6], brow: [25, -103, 8.5, 15], mouth: [1, -31, 27], mouths: { smile: m => { const d = 'M-29,-10 C-12,-3 14,-3 31,-13 C31,8 17,20 1,20 C-15,20 -27,9 -29,-10 Z'; m.mask(d, { c: 'ink' }).pen(d, 5); m.add().mask('M-25,-6 C-10,0 12,0 27,-9 C27,-4 25,0 23,3 C8,9 -9,9 -21,5 C-23,2 -25,-2 -25,-6 Z', { c: 'white' }); m.add().pen('M-36,-14 C-33,-11 -30,-10 -27,-11', 4).pen('M38,-17 C35,-13 32,-12 29,-13', 4); } }, on: f => f.pen('M-4,-92 C-2,-78 -18,-62 -16,-53 C-12,-44 8,-45 13,-54', 6) } },
  asha: { seat: 'mug', tall: 318, mug: 'hl', label: 'Asha', job: 'the website, slightly late', arm: [60, -96, 20, 15], chin: -124, jaw: 30, tilt: 4, cloth: (g, d, rung) => { for (let i = 3; i < 20; i += 3) g.pen(rung(i), 6, { phase: 1 }); },
    body: g => { trunk(g, 'M-30,-120 C-50,-114 -68,-108 -76,-86 C-82,-60 -80,-26 -80,14'); g.pen('M-34,-118 C-14,-98 14,-98 34,-118', 5); for (const y of [-76, -54, -32, -10]) g.pen(`M-76,${y} C-36,${y + 8} 36,${y + 8} 76,${y}`, 6.5, { phase: 1 }); },
    over: g => { both('M-34,-146 C-60,-146 -72,-122 -62,-92', d => g.pen(d, 13).pen(d, 4, { c: 'grey' })); g.add(0, 0, q => both('M-46,-104 C-28,-106 -22,-92 -24,-76 C-26,-60 -34,-50 -46,-52 Z', d => q.solid(d, 6))); g.add(0, 0, q => both('M-66,-100 C-58,-110 -44,-108 -42,-98 L-40,-58 C-42,-46 -56,-44 -62,-54 C-72,-68 -72,-86 -66,-100 Z', d => q.solid(d, 6.5).felt(d, 'blue', { gap: 12, slop: 2 }))); },
    back: g => { const h = 'M-60,-56 C-84,-112 -64,-172 0,-174 C64,-172 84,-112 60,-56 C40,-40 -40,-40 -60,-56 Z'; g.solid(h, 7).felt(h, 'ink', INKY); },
    skull: 'M-53,-92 C-53,-136 -32,-154 0,-154 C32,-154 53,-136 53,-92 C53,-56 42,-29 26,-13 C16,-2 8,2 0,2 C-8,2 -16,-2 -26,-13 C-42,-29 -53,-56 -53,-92 Z',
    hair: g => { const h = 'M2,-150 C-22,-142 -44,-118 -50,-78 C-54,-64 -64,-58 -66,-68 C-80,-122 -58,-172 0,-175 C58,-172 80,-122 66,-68 C64,-58 54,-64 50,-78 C44,-118 26,-142 2,-150 Z', plait = g.add(); for (let i = 5; i >= 0; i--) { const t = i / 5, q = plait.add(60 + 24 * Math.sin(t * 2.2), -52 + i * 23, { r: 12 - 20 * t, k: 1.12 - 0.4 * t }), d = 'M-19,-12 C-25,6 -11,18 0,15 C12,18 25,6 19,-12 C10,-2 -10,-2 -19,-12 Z'; q.solid(d, 6.5).felt(d, 'ink', { gap: 11, a: i % 2 ? 40 : -40, slop: 2 }); } plait.kids.unshift(plait.add(79, 82, { r: -6 }, q => q.solid('M-8,-8 C-12,10 -6,24 2,34 C8,22 12,10 8,-8 Z', 5).felt('M-8,-8 C-12,10 -6,24 2,34 C8,22 12,10 8,-8 Z', 'ink', { gap: 9, slop: 1 }).pen('M-8,-8 L8,-8', 9, { c: 'blue' }))); plait.kids.pop();
      g.add().solid(h, 6.5).felt(h, 'ink', INKY); g.add().pen('M1,-154 L0,-171', 4, { c: 'white' }).pen('M-44,-160 C-58,-176 -56,-188 -48,-194', 4).pen('M14,-174 C18,-190 30,-194 36,-188', 4).pen('M54,-152 C66,-162 74,-162 80,-156', 4); },
    face: { eye: [21, -78, 6.5], brow: [22, -100, 6.5, 13], mouth: [1, -27, 16], on: f => { both('M-30,-81 L-37,-86', d => f.pen(d, 4)); f.pen('M2,-74 C2,-64 10,-55 6,-50 C3,-47 -3,-48 -6,-50', 5); } } },
  you: { seat: 'fold', tall: 332, label: 'You', job: 'office manager', arm: [64, -112, 21, 16], chin: -148, jaw: 44, cloth: (g, d) => g.felt(d, 'red', { gap: 15 }),
    body: g => { const d = trunk(g, 'M-34,-146 C-58,-138 -76,-128 -82,-100 C-88,-66 -86,-28 -86,14'); g.felt(d, 'red', { gap: 18 }).pen('M-30,-146 C-12,-126 12,-126 30,-146', 5); },
    skull: 'M-68,-62 C-71,-112 -38,-142 2,-142 C42,-142 71,-112 70,-64 C69,-18 38,6 1,6 C-36,6 -65,-18 -68,-62 Z',
    ears: g => both('M-66,-62 C-84,-68 -90,-42 -76,-34 C-70,-31 -64,-33 -59,-38', d => g.solid(d, 6)),
    hair: g => { const h = 'M-68,-68 C-90,-126 -52,-168 -12,-158 C-10,-182 22,-190 24,-164 C54,-168 82,-138 70,-92 C62,-114 38,-126 14,-126 C2,-112 -22,-108 -40,-110 C-44,-96 -54,-80 -68,-68 Z'; g.solid(h, 6.5).felt(h, 'ink', INKY); },
    face: { x: 8, eye: [20, -64, 5.5], brow: [22, -89, 5.5, 10], mouth: [-3, -17, 21], on: f => { const n = f.add(); n.solid('M0,-61 C8,-53 42,-57 41,-40 C39,-25 10,-26 0,-33', 6); n.live = (T, s) => { s.sx = f.state(T).x < -1 ? -1 : 1; }; } } },
  harlow: { seat: 'rest', tall: 344, label: 'Mrs Harlow', job: 'the customer', arm: [60, -96, 20, 15], chin: -124, jaw: 26, cloth: (g, d) => g.felt(d, 'grey', { gap: 15, a: -58 }),
    body: g => { const d = trunk(g, 'M-26,-120 C-46,-114 -66,-108 -74,-86 C-80,-60 -80,-26 -82,14'); g.felt(d, 'grey', { gap: 17, a: -58 }); },
    over: g => { both('M-26,-124 C-44,-106 -36,-72 -4,-52 C-10,-76 -16,-100 -26,-124 Z', d => g.solid(d, 6)); g.solid('M-24,-124 C-14,-100 14,-100 24,-124 L0,-56 Z', 5); g.add(0, 0, q => { for (let i = -3; i < 4; i++) q.solid(disc(i * 9.4, -99 - i * i * 2.2, 5.6), 4); }); },
    skull: 'M-50,-96 C-50,-136 -30,-156 0,-156 C30,-156 50,-136 50,-96 C50,-62 40,-33 22,-13 C14,-4 6,2 0,2 C-6,2 -14,-4 -22,-13 C-40,-33 -50,-62 -50,-96 Z',
    ears: g => both('M-46,-120 C-68,-122 -78,-100 -62,-92 C-78,-86 -72,-62 -56,-66 C-60,-52 -44,-46 -40,-58 C-48,-76 -48,-100 -46,-120 Z', d => g.solid(d, 6).felt(d, 'grey', { gap: 11, slop: 2 })),
    hair: (g, h) => { const c = 'M-60,-134 C-62,-184 -40,-204 0,-204 C40,-204 62,-184 60,-134 Z', r = 'M-134,-118 C-136,-138 -72,-150 0,-150 C72,-150 138,-144 136,-124 C134,-108 72,-106 0,-104 C-72,-104 -132,-102 -134,-118 Z'; const hat = g.add(0, -4, { r: -5 }); hat.add().solid(c, 7).felt(c, 'ink', { gap: 14, a: -32 }); hat.add().solid('M-61,-150 C-40,-160 40,-160 61,-150 L60,-132 C40,-142 -40,-142 -60,-132 Z', 5).felt('M-61,-150 C-40,-160 40,-160 61,-150 L60,-132 C40,-142 -40,-142 -60,-132 Z', 'blue', { gap: 11, a: 0, slop: 2 }); hat.add().solid(r, 7).felt(r, 'ink', { gap: 11, a: 3, slop: 2 });
      const f = h.flower = hat.add(46, -166); f.add(0, 0, q => { for (let i = 0; i < 7; i++) q.add(0, 0, { r: i * 51.4 }, p => p.solid('M-7,-10 C-20,-30 -10,-44 0,-43 C10,-44 20,-30 7,-10 Z', 5.5).felt('M-7,-10 C-20,-30 -10,-44 0,-43 C10,-44 20,-30 7,-10 Z', 'hl', { gap: 13, a: 80, slop: 1 })); }); f.add().solid(disc(0, 0, 12), 5.5).dot(-4, -3, 2.2).dot(4, -2, 2.2).dot(0, 4, 2.2); f.live = (T, s) => { s.r += 3 * Math.sin(T * 1.7); }; },
    face: { eye: [19, -74, 5.5], brow: [20, -93, 4.6, 13, 'M-14,5 C-9,-8 3,-9 12,3'], mouth: [0, -22, 10], on: f => { both('M-31,-78 C-26,-84 -14,-85 -8,-78', d => f.pen(d, 6)); f.pen('M2,-80 L15,-44 C9,-38 -2,-39 -6,-43', 5.5); both('M-17,-28 C-20,-24 -19,-19 -16,-17', d => f.pen(d, 3.4)); } },
    rest: (A, F, P) => { const L = [-1, 1].map(s => arm(F, P, s, [P.arm[0] + 34, -30], [24, -52])), bag = F.add(74, 0), d = 'M-42,-46 L42,-46 L50,12 L-50,12 Z', v = 'M-42,-46 L42,-46 C40,-24 20,-18 0,-18 C-20,-18 -40,-24 -42,-46 Z'; F.add(0, -50, q => CLASP(q)); bag.pen('M-25,-46 C-25,-98 25,-98 25,-46', 7); bag.add().solid(d, 7).felt(d, 'blue', { gap: 15 }); bag.add().solid(v, 6).felt(v, 'blue', { gap: 13, a: 20 }); bag.add().solid(disc(-5, -18, 6), 4.5).solid(disc(6, -18, 6), 4.5); return Object.assign(L, { bag }); } },
};
/** A member of the cast, head and shoulders from the front. Origin: middle of the edge they stand behind; about 340 high, 230 wide.
 *  pose: 'down' (arms behind the edge) | 'type' | 'think' | 'shrug' | 'hold' | 'point' | 'wave' | 'none'. at a table: 'fold' | 'clasp' | 'mug' | 'write' | 'offer', with front: a group that is painted after the table.
 *  side -1 or 1: the arm that points or waves. mood: 'smile' | 'flat' | 'worry' | 'surprise'. sheet: [w, h] of the paper in 'hold'.
 *  Returns { body, head, face, eyes, pupils, brows, mouth, arms, paper (hold), blink(...t), look(at, dx, dy, dur), nod(at, n), shake(at, n), talk(from, to), mood(at, m), idle(from, to), tap(from, to), wave(from, to) }. */
export function cast(g, name, { pose, side = 1, mood, front, sheet = [236, 158] } = {}) {
  const P = CAST[name], body = g.add(), A = g.add(), over = g.add(), head = g.add(0, P.chin, { r: P.tilt || 0 }), bob = head.add(), F = front ?? g.add(), first = mood || { think: 'flat', shrug: 'flat' }[pose] || 'smile';
  P.body(body); P.back?.(bob.add()); bob.add(0, 0, q => { if (P.ears) P.ears(q.add()); q.add().solid(P.skull, 7.5); P.beard?.(q.add()); }); const h = actor(head, bob, P.face, first); P.hair(bob.add(), h); P.over?.(over);
  if (pose === 'hold') { const [w, t] = sheet, x = w / 2, y = t / 2; h.arms = POSES.hold(F, F, P, side, w); const p = h.paper = F.add(0, 14 - y); p.w = w; p.h = t; p.solid(`M${-x},${-y} C${-x * 0.3},${-y - 5} ${x * 0.3},${-y + 4} ${x},${-y - 1} L${x - 1},${y} C${x * 0.3},${y + 4} ${-x * 0.3},${y - 4} ${-x + 1},${y} Z`, 6.5); for (const s of [-1, 1]) F.add(s * x, -30, q => { q.solid('M6,-13 C-10,-17 -30,-13 -31,-2 C-31,9 -12,11 6,9', 6); q.base.sx = s; }); }
  else h.arms = POSES[pose] ? POSES[pose](A, F, P, side) : P.rest ? P.rest(A, F, P) : POSES.down(A, F, P);
  if (pose === 'shrug') { body.base.y = A.base.y = over.base.y = -9; head.base.y += 5; head.base.r += 5; for (const q of h.brows.kids) q.base.y -= 12; } if (pose === 'think') { head.base.r += 4; h.face.base.y = -3; h.eyes.base.x = -7; h.eyes.base.y = -5; }
  const sway = (list, fn) => { for (const [i, q] of list.entries()) if (q) { const jobs = q.jobs ||= []; jobs.push(fn(i)); q.live = (T, s) => { for (const j of jobs) j(T, s); }; } return h; };
  h.tap = (from, to) => sway(h.arms.map(a => a.hand), i => (T, s) => { if (T > from && T < to) { s.y -= 9 * Math.max(0, Math.sin(T * 17 + i * 2.6)) * (0.4 + noise(Math.floor(T * 2.7), i)); s.r += 4 * Math.sin(T * 11 + i); } });
  h.wave = (from, to) => sway([h.arms[1]?.hand], () => (T, s) => { if (T > from && T < to) s.r += 17 * Math.sin((T - from) * 11) * clamp((T - from) / 0.2) * clamp((to - T) / 0.2); });
  return Object.assign(h, { body, front: F });
}
