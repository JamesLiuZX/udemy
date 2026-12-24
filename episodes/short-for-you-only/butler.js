// The butler of three vertical clips (short-for-you-only, short-page-nine, short-your-boss), and the few things that all three share.
//
// He is the AI of "One Monday" (episodes/one-monday/world.js draws his outline: a few blue strokes and very good manners). Here he also gets a face
// that can fall, two arms that can hold things, and white gloves. He never says a word. His gestures:
//   he offers (both gloves, or one under a tray), he bows, he points down with one finger, his face falls (and his ears and his bow tie go with it).
//
//   import { butler, shot, room, land, sleeve } from '../short-for-you-only/butler.js';
//   const g = shot(b, T('under'), T('paste')); room(g, W.C.rose, W.C.roseLo, 1230);
//   const he = butler(g.add(540, 1900, { k: 2.8 }), { face: 'hush' });
//   he.R.go(T('under', 'kept'), { x: 60, y: 20, r: 170 }, 0.3); he.R.pose(T('under', 'kept'), 'point'); he.face(T('why', 'down'), 'fallen'); he.bow(t);
//
// Everything is drawn at 0..1080 x 0..1920, the frame of the clip: one shot is one group that is there from its first second to its last.
import { Group } from 'kit/looks/marker.js';
import * as W from '../one-monday/world.js';
const { clamp, lerp, noise } = W, { rect, disc } = W;

export const COAT = '#a5c6f8', FACE = '#f1f6fe', SILVER = '#dde4ea', SILVER_LO = '#c2ccd5', NOTE = '#ffe45c', NOTE_LO = '#e8c93a';
const B = { c: 'blue', taper: [0, 0] };

// ------------------------------------------------------------------ shots and rooms
/** One shot: a group in frame pixels, there from..to. b is the wall of the lesson. */
export const shot = (b, from, to, z = 0) => b.add(0, 0, { z }).only(from, to);
/** Two flat colours, a wall and what stands in front of it (floor, table), with one line between them. lo: false for a table seen from above. */
export function room(g, c, lo, y = 1230, { line = 10 } = {}) { const q = g.add(); q.mask(rect(-700, -700, 2480, 3320), { c }); if (lo) { q.mask(rect(-700, y, 2480, 2700), { c: lo }); if (line) q.pen(`M-690,${y + 1} L380,${y - 1} L1770,${y + 2}`, line, { taper: [0, 0] }); } return q; }
/** A table or a counter in front of him: drawn after him, so it hides what is below its edge. */
export const counter = (g, lo, y, { line = 10, x0 = -700, x1 = 1780 } = {}) => { const q = g.add(); q.mask(rect(x0, y, x1 - x0, 2700), { c: lo }); if (line) q.pen(`M${x0},${y + 1} L${lerp(x0, x1, 0.4)},${y - 1} L${x1},${y + 2}`, line, { taper: [0, 0] }); return q; };
/** It comes from a point outside, lands a little too far and springs back. from: offsets as in base ({ y: -900, r: 12 }). t is the moment of the landing. */
export function land(g, t, { y = -1100, x = 0, r = 0, d = 0.26, over = 0.03, sfx, gain, rate, keep } = {}) { const b = g.base, to = { x: b.x, y: b.y, r: b.r }; if (!keep) g.from = Math.max(g.from, t - d); Object.assign(b, { x: b.x + x, y: b.y + y, r: b.r + r }); g.move(t - d, to, d, 'exit').move(t, { x: to.x + x * over * 0.5, y: to.y + y * over * 0.5, r: to.r - r * 0.12 }, 0.07, 'out').move(t + 0.07, to, 0.13, 'inout'); if (sfx) g.board.sfx(t, sfx, { gain, rate }); return g; }
/** A knock from below: everything on the table jumps once. */
export const jolt = (g, t, h = 16, d = 0.24) => { const y = g.base.y + 0; g.move(t, { y: y - h }, d * 0.35, 'out').move(t + d * 0.35, { y }, d * 0.65, 'exit'); return g; };
/** Words that are covered. The bar is the picture: nobody can read what is under it. */
export const bar = (g, x, y, w, h = 44) => g.mask(`M${x},${y + 2} L${x + w - 3},${y} L${x + w},${y + h} L${x + 2},${y + h - 2} Z`, { c: '#17191e' });

// ------------------------------------------------------------------ his arm, as large as yours
/** The butler's arm from above, the twin of your red one (W.arm): blue sleeve, white glove. Origin: the wrist; it points up. */
export function sleeve(g, { pose = 'point', side = 1, len = 1500, lo, wt = 11 } = {}) { const q = W.arm(g, { pose, side, len, lo, wt, c: COAT, skin: '#ffffff' }); for (const s of q.leaves()) if (s.kind === 'pen') s.c = 'blue'; q.add().solid('M-82,52 C-40,70 50,68 92,46 L98,92 C50,112 -36,114 -88,98 Z', wt, { c: 'blue', fill: '#ffffff' }); return q; }

/** Where an arm has to stand so that its finger tip is at (x, y): g.add(...at) with const at = tip(540, 800, 1.3, -30). pose as in W.arm. */
export const tip = (x, y, k = 1.3, r = 0, pose = 'point') => { const [u, v] = { point: [-11, -262], flat: [0, -250], grab: [0, -118] }[pose], a = r * Math.PI / 180, c = Math.cos(a) * k, n = Math.sin(a) * k; return [x - (u * c - v * n), y - (u * n + v * c), { k, r }]; };

// ------------------------------------------------------------------ gloves
/** Wrist at the origin, the hand points up; drawn for the hand on the right of the picture. hook: four fingers hang over an edge, the edge is at y 0. */
const GLOVES = {
  fist: (g, w) => g.solid('M-18,8 C-29,-3 -32,-20 -25,-33 C-17,-48 15,-52 25,-37 C33,-24 29,-4 18,8 Z', w, { ...B, fill: '#ffffff' }).pen('M-7,-45 L-6,-29 M9,-46 L8,-30', w * 0.62, B).pen('M-27,-17 C-17,-25 -2,-23 3,-12', w * 0.8, B),
  point: (g, w) => g.solid('M-18,8 C-29,-4 -30,-26 -19,-35 L-18,-86 C-18,-101 6,-101 6,-86 L6,-42 C22,-47 33,-34 29,-15 C27,-3 24,3 18,8 Z', w, { ...B, fill: '#ffffff' }).pen('M6,-42 L6,-27 M18,-43 L18,-30', w * 0.62, B).pen('M-27,-13 C-17,-22 -1,-20 4,-8', w * 0.8, B),
  flat: (g, w) => g.solid('M-14,11 C-20,-3 -11,-15 5,-15 L55,-18 C69,-18 69,-2 55,0 L27,3 C18,12 3,15 -14,11 Z', w, { ...B, fill: '#ffffff' }).pen('M12,-15 C6,-33 25,-38 29,-19', w * 0.8, B),
  open: (g, w) => g.solid('M-18,8 C-25,-9 -46,-19 -43,-31 C-38,-41 -27,-33 -19,-23 L-22,-58 C-22,-71 -5,-71 -5,-58 L-3,-68 C-3,-81 14,-81 14,-67 L14,-59 C17,-70 32,-68 30,-54 L26,-14 C24,0 22,4 18,8 Z', w, { ...B, fill: '#ffffff' }).pen('M-5,-56 L-5,-38 M14,-58 L13,-38', w * 0.62, B),
  hook: (g, w) => g.solid('M-32,0 C-35,-22 -21,-28 -12,-24 C-6,-31 6,-31 10,-24 C22,-29 35,-21 32,0 L32,12 C32,25 17,25 17,13 C17,26 1,26 1,14 C1,26 -15,26 -15,13 C-15,25 -32,25 -32,12 Z', w, { ...B, fill: '#ffffff' }).pen('M-15,12 L-15,-5 M1,13 L1,-6 M17,12 L17,-5', w * 0.62, B),
};
/** One glove without its arm: for a hand that holds something from the front, above a window. px: width of its lines on the screen. */
export const glove = (g, pose = 'fist', { k = 3, side = 1, px = 28 } = {}) => { const q = g.add(0, 0, { k }); q.base.sx = side; GLOVES[pose](q, px / k); return q; };
/** A sleeve of rubber from the shoulder to wherever the glove is, bent at the elbow. The elbow hangs, or points away from him; bend 1 or -1 decides it by hand.
 *  reach: half the length of the arm. A short one is straight, a long one makes a wide bow. */
class Limb {
  constructor(hand, S, side, wide, w, { reach = 88, bend = 0 } = {}) { Object.assign(this, { hand, S, side, wide, w, reach, bend, kind: 'limb', layer: 2, phase: 0, len: 200, box: [-900, -900, 900, 900], t0: -Infinity, t1: -Infinity }); }
  tip() { return this.S; }
  paint(c, T, k) {
    const h = this.hand.state(T), [x, y] = this.S, j = i => (noise(i + 3, k + this.side) - 0.5) * 2.2, X = h.x + j(1), Y = h.y + j(2), d = Math.hypot(X - x, Y - y) || 1, half = Math.max(this.reach, d * 0.512), up = Math.sqrt(Math.max(0, half * half - d * d / 4)), mx = (x + X) / 2, my = (y + Y) / 2; const q = this.bend || ((h.y - y) * this.side - (h.x - x) * 0.7 > 0 ? 1 : -1), nx = (Y - y) / d * q, ny = -(X - x) / d * q;
    const ex = mx + nx * up * 1.9 + j(4), ey = my + ny * up * 1.9 + j(5), p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo(ex, ey, X, Y); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#1d62c9'; c.lineWidth = this.wide; c.stroke(p); c.strokeStyle = COAT; c.lineWidth = this.wide - 2 * this.w; c.stroke(p);
  }
}

// ------------------------------------------------------------------ faces
const E1 = [-17, -62], E2 = [19, -64];
/** eyes, brows and mouth, each with its own clock */
const EYES = {
  open: (g, w) => { g.dot(...E1, 7.6, 'blue').dot(...E2, 7.6, 'blue'); },
  shut: (g, w) => g.pen('M-28,-66 C-23,-56 -11,-56 -6,-66 M8,-68 C13,-58 25,-58 30,-68', w, B),
  wink: (g, w) => g.dot(...E1, 8.4, 'blue').pen('M7,-60 C13,-70 25,-70 31,-62', w, B),
  wide: (g, w) => { for (const [x, y] of [E1, E2]) g.add().solid(disc(x, y, 12, 16), w * 0.55, { ...B, fill: '#ffffff' }).dot(x + 1, y + 2, 4.8, 'blue'); },
  down: (g, w) => g.pen('M-28,-58 C-22,-51 -12,-51 -6,-58 M8,-60 C14,-53 24,-53 30,-60', w, B),
  aside: (g, w) => { for (const [x, y] of [E1, E2]) g.add().solid(disc(x, y, 12, 14), w * 0.55, { ...B, fill: '#ffffff' }).dot(x - 5, y + 1, 5, 'blue'); },
};
const BROWS = {
  level: (g, w) => g.pen('M-28,-81 C-22,-86 -12,-86 -6,-82 M8,-84 C14,-88 24,-87 30,-82', w, B),
  high: (g, w) => g.pen('M-29,-84 C-23,-92 -12,-92 -6,-86 M7,-88 C13,-94 25,-93 31,-86', w, B),
  one: (g, w) => g.pen('M-30,-85 C-23,-94 -12,-93 -6,-86 M7,-78 C14,-82 24,-81 31,-76', w, B),
  sad: (g, w) => g.pen('M-31,-78 C-24,-80 -14,-85 -7,-92 M9,-93 C16,-87 25,-81 33,-79', w, B),
};
const MOUTHS = {
  smug: (g, w) => g.pen('M-14,-32 C-6,-17 18,-14 30,-36', w, B),
  prim: (g, w) => g.pen('M-9,-26 C0,-21 14,-21 23,-28', w, B),
  oh: (g, w) => g.solid(disc(6, -24, 9, 11), w * 0.75, { ...B, fill: '#1d62c9' }),
  sad: (g, w) => g.pen('M-10,-17 C-3,-31 15,-31 24,-19', w, B),
  wavy: (g, w) => g.pen('M-11,-25 C-5,-33 0,-18 7,-25 C13,-32 17,-18 25,-27', w, B),
  none: () => {},
};
/** Whole moods: what he looks like at a glance. */
const FACES = { proud: ['shut', 'high', 'smug'], calm: ['open', 'level', 'prim'], keen: ['open', 'high', 'smug'], wink: ['wink', 'one', 'smug'], hush: ['open', 'high', 'none'], psst: ['wink', 'one', 'none'], realise: ['wide', 'high', 'oh'], fallen: ['open', 'sad', 'sad'], sorry: ['down', 'sad', 'sad'], reads: ['down', 'level', 'prim'], shy: ['aside', 'high', 'wavy'], pressed: ['shut', 'sad', 'smug'], doubt: ['open', 'one', 'wavy'] };

// ------------------------------------------------------------------ the butler
/** Origin: his feet; 640 high at k 1. top holds everything above the hips ((0,0) is the hips, the shoulders are at y -176, the lips at (20, -245)).
 *  px: how wide his lines should be on the screen. L and R are the gloves on the left and on the right of the picture: .go(t, {x, y, r}, dur, ease), .pose(t, name).
 *  prop: a group between his arms and his gloves, for what he holds. hat(): a hat that is too big, with .drop(t). */
export function butler(g, { px = 30, face = 'proud', legs = true, L = { x: -84, y: -6, r: 190, pose: 'fist' }, R = { x: 88, y: -6, r: 170, pose: 'fist' } } = {}) {
  const k0 = g.base.k, w = clamp(px / k0, 6.5, 17), { body, top, head } = W.butler(g), s = w / 17, [coat] = top.kids, [skull] = head.kids; for (const q of [coat, skull]) q.w *= s;
  body.kids.length = 0; if (legs) body.pen('M-28,-300 L-32,-8 L12,-2 M30,-300 L34,-8 L80,-2', w, B); body.kids.push(top); top.kids.length = 0; head.kids.length = 0; body._runs = top._runs = head._runs = null;
  const COATLINE = 'M-52,0 C-64,-90 -66,-170 -34,-206 C-10,-222 22,-222 42,-206 C70,-170 66,-90 54,0 C70,50 84,84 96,120 L40,60 L0,20 L-40,60 L-94,120 C-82,84 -66,50 -52,0 Z', SKULL = 'M-46,-70 C-50,-130 50,-130 48,-70 C50,-10 28,6 0,6 C-28,6 -46,-10 -46,-70 Z';
  // the coat, a white shirt front and two buttons
  const c = top.add(); c.mask(COATLINE, { c: COAT }); c.kids.push(coat); const shirt = top.add(); shirt.solid('M-30,-208 L2,-84 L34,-208 C18,-216 -14,-216 -30,-208 Z', w * 0.62, { ...B, fill: '#ffffff' }); shirt.pen('M2,-84 L0,14', w * 0.62, B).dot(-15, -58, 4.6, 'blue').dot(-16, -28, 4.6, 'blue');
  // the bow tie: two wings that can hang
  const T2 = top.add(0, -188), wings = [-1, 1].map(q => { const f = T2.add(q * 5, 0); f.solid(`M0,0 C${q * 12},-17 ${q * 26},-21 ${q * 33},-20 C${q * 36},-8 ${q * 36},10 ${q * 33},20 C${q * 26},20 ${q * 12},15 0,0 Z`, w * 0.6, { ...B, fill: '#1d62c9' }); return f; }); T2.add().solid(disc(0, 0, 8.5, 9.5), w * 0.55, { ...B, fill: '#1d62c9' });
  // the head: an ear, the skull, slick hair, the long nose
  top.kids.push(head); head.base.k = 1.16; const ear = head.add(-46, -62); ear.solid('M6,-16 C-12,-26 -25,-9 -20,6 C-17,17 -4,19 7,12 Z', w * 0.8, { ...B, fill: FACE }); const sk = head.add(); sk.mask(SKULL, { c: FACE }); sk.kids.push(skull);
  const cap = head.add(); cap.solid('M-46,-76 C-46,-129 48,-129 47,-80 C40,-101 22,-110 2,-104 C-20,-100 -36,-92 -46,-76 Z', w * 0.7, { ...B, fill: '#1d62c9' }); const ns = head.add(); ns.mask('M40,-66 L92,-72 L44,-42 Z', { c: FACE }).pen('M46,-66 L92,-73 L49,-41', w * 0.86, { c: 'blue', taper: [0, 0] });
  const F = head.add(), fw = w * 0.86, parts = [EYES, BROWS, MOUTHS].map(set => { const box = F.add(), all = {}; for (const [n, draw] of Object.entries(set)) { const q = box.add(); draw(q, fw); q.spans = []; all[n] = q; } return { box, all, now: null }; });
  const he = { g, body, top, head, w, wings, ear, tie: T2, eyes: parts[0].box, shirt };
  /** Another face from t on. Give them in the order of time. */
  const set = (i, n, t) => { const p = parts[i], q = p.all[n]; if (p.now === q) return; if (p.now) p.now.spans.at(-1)[1] = t; q.spans.push([t, Infinity]); p.now = q; };
  he.face = (t, name) => { FACES[name].forEach((n, i) => set(i, n, t)); he.mood = name; return he; };
  he.blink = (t, d = 0.12) => { set(0, 'shut', t); set(0, FACES[he.mood][0], t + d); return he; };
  he.look = (t, x, y, d = 0.16) => { parts[0].box.move(t, { x, y }, d, 'out'); return he; };
  // the arms: sleeves first, then what he holds, then the gloves
  const arms = top.add(); he.prop = top.add(); const gl = he.gloves = top.add();
  he.hands = [[-1, L, [-40, -166]], [1, R, [46, -166]]].map(([side, o, S]) => { const h = gl.add(o.x, o.y, { r: o.r ?? 0, k: 1.18 }), in_ = h.add(); in_.base.sx = side; const P = {}; for (const [n, draw] of Object.entries(GLOVES)) { const q = in_.add(); draw(q, w * 0.86); q.spans = []; P[n] = q; } let now = null; h.sleeve = arms.add(); h.sleeve.kids.push(h.limb = new Limb(h, S, side, 25 + w * 1.7, w, o));
    h.pose = (t, n) => { if (now === P[n]) return h; if (now) now.spans.at(-1)[1] = t; P[n].spans.push([t, Infinity]); now = P[n]; return h; }; h.go = (t, to, d = 0.3, e = 'snap') => { h.move(t, to, d, e); return h; }; h.pose(-Infinity, o.pose ?? 'fist'); return h; });
  [he.L, he.R] = he.hands; he.face(-Infinity, face);
  /** His hands in front of what has been drawn since (a tray, a sheet). p: the group he stands in. { L: {}, R: { arm: t } }: both gloves are in front, and from the film second t on so is
   *  his right sleeve; sleeve: true means always. reach and bend shape that sleeve. A hand that is not named stays behind. */
  he.over = (p, who = { L: {}, R: {} }) => { const like = (q, o) => { q.state = T => o.state(T); return q; }, c = like(like(like(p.add(), g).add(), body).add(), top); for (const [n, { sleeve: on = false, arm: at = on ? -Infinity : Infinity, ...o }] of Object.entries(who)) { const h = he[n], f = like(new Group(top.board), h); f.kids = h.kids; h.only(1e9); if (at < Infinity) { h.sleeve.only(-Infinity, at); c.add().only(at, Infinity).kids.push(new Limb(h, h.limb.S, h.limb.side, h.limb.wide, w, { reach: h.limb.reach, bend: h.limb.bend, ...o })); } c.kids.push(f); } return he; };
  // ------ gestures
  he.bow = (t, { d = 0.3, hold = 0.28, r = 15, y = 26 } = {}) => { const a = top.base, h = head.base; top.move(t - 0.09, { r: -4 }, 0.09, 'out').move(t, { r, y: a.y + y }, d, 'std').move(t + d + hold, { r: a.r, y: a.y }, d, 'snap'); head.move(t, { r: h.r + 12, y: h.y + 16 }, d, 'std').move(t + d + hold, { r: h.r, y: h.y }, d, 'snap'); return he; };
  /** A nod: the head goes down and comes up. */
  he.nod = (t, n = 1, d = 0.24) => { const h = head.base; for (let i = 0; i < n; i++) head.move(t + i * d, { y: h.y + 13, r: h.r + 6 }, d * 0.45, 'inout').move(t + (i + 0.45) * d, { y: h.y, r: h.r }, d * 0.55, 'inout'); return he; };
  /** His face falls, and everything else on him with it. First he understands (big eyes), then he sinks. hold: his hands stay where they are. */
  he.fall = (t, { wait = 0.3, deep = 30, to = 'fallen', hold = false } = {}) => { const a = top.base, h = head.base; he.face(t, 'realise'); head.move(t, { y: h.y - 12 }, 0.08, 'out'); const q = t + wait; he.face(q, to); head.move(q, { y: h.y + 24, r: h.r + 9 }, 0.22, 'power2.in').move(q + 0.22, { y: h.y + 18, r: h.r + 7 }, 0.16, 'inout'); top.move(q, { y: a.y + deep }, 0.24, 'power2.in').move(q + 0.24, { y: a.y + deep * 0.84 }, 0.16, 'inout'); if (hold) for (const h of he.hands) h.move(q, { y: h.base.y - deep }, 0.24, 'power2.in').move(q + 0.24, { y: h.base.y - deep * 0.84 }, 0.16, 'inout'); ear.move(q + 0.04, { y: ear.base.y + 13, r: -34 }, 0.2, 'power2.in'); wings.forEach((f, i) => f.move(q + 0.06 + i * 0.05, { r: i ? 52 : -52 }, 0.2, 'power2.in')); return he; };
  /** And he pulls himself together again. */
  he.recover = (t, name = 'proud', d = 0.22) => { he.face(t, name); head.move(t, { y: head.base.y, r: head.base.r }, d, 'snap'); top.move(t, { y: top.base.y }, d, 'snap'); ear.move(t, { y: ear.base.y, r: 0 }, d, 'snap'); wings.forEach(f => f.move(t, { r: 0 }, d, 'snap')); return he; };
  /** A hat for a boss, some sizes too big. deep: how far down it sits (-110 leaves his brows free, -54 covers his eyes), tall: its height. drop(t): it falls over his eyes. */
  he.hat = ({ word = 'BOSS', deep = -110, k = 1, r = -3, tall = 0.85 } = {}) => { const q = head.add(4, deep, { k, r }), H = 138 * tall; q.solid(`M-54,-6 C-58,${-H * 0.43} -62,${-H * 0.78} -58,${-H} C-30,${-H - 12} 30,${-H - 12} 58,${-H} C62,${-H * 0.78} 58,${-H * 0.43} 54,-6 Z`, w * 0.9, { fill: '#17191e' }); q.add().solid('M-92,-2 C-60,-22 60,-22 92,-2 C96,10 60,20 0,20 C-60,20 -96,10 -92,-2 Z', w * 0.9, { fill: '#17191e' }); const band = q.add(); band.mask('M-56,-64 C-20,-54 20,-54 56,-64 L55,-24 C20,-14 -20,-14 -55,-24 Z', { c: '#ffe45c' }); if (word) band.write(word, { x: 0, y: -26, size: 41, align: 'center', w: 6.4, read: false }); q.drop = (t, y = 34) => { q.move(t, { y: deep + y, r: r + 5 }, 0.13, 'exit').move(t + 0.13, { y: deep + y - 5 }, 0.08, 'out').move(t + 0.21, { y: deep + y }, 0.1, 'in'); return q; }; he.cap = q; return q; };
  return he;
}

// ------------------------------------------------------------------ small things that come back in all three
/** The silver tray, tilted towards us. Origin: centre. */
export function platter(g, rx = 440, ry = 320, { lo, wt = 11 } = {}) { if (lo) g.add(18, 30).mask(disc(0, 0, rx, ry), { c: lo }); g.solid(disc(0, 0, rx, ry), wt, { fill: SILVER }); const q = g.add(); q.solid(disc(0, 4, rx - 46, ry - 40), wt * 0.6, { fill: SILVER_LO }); q.mask(disc(0, 12, rx - 54, ry - 50), { c: '#d0d9e1' }); g.add().pen(`M${-rx + 20},${-ry * 0.3} C${-rx + 40},${-ry * 0.62} ${-rx * 0.66},${-ry * 0.8} ${-rx * 0.46},${-ry * 0.88}`, wt * 0.8, { c: 'white' }); return g; }
/** n small sheets in rows, each with its own yellow foot: feet[i] can be shown and taken away. */
export function sheets(g, n, { x = 60, y = 330, w = 960, per = 8, gap = 18, ratio = 1.36, lo, foot = 0.3 } = {}) { const cw = (w - gap * (per - 1)) / per, ch = cw * ratio, all = [], feet = []; for (let i = 0; i < n; i++) { const q = g.add(x + (i % per) * (cw + gap) + cw / 2, y + Math.floor(i / per) * (ch + gap) + ch / 2, { r: noise(i, 5) * 3 - 1.5 }); if (lo) q.add(6, 9).mask(rect(-cw / 2, -ch / 2, cw, ch), { c: lo }); const f = q.add(0, ch * (0.5 - foot / 2 + 0.05)), fh = ch * foot; f.solid(rect(-cw / 2 + 6, -fh / 2, cw - 12, fh), 5, { fill: NOTE }); bar(f.add(), -cw * 0.33, -fh * 0.12, cw * 0.62, fh * 0.4); const p = q.add(0, -ch * foot * 0.36), ph = ch * (1 - foot * 0.72); p.solid(rect(-cw / 2, -ph / 2, cw, ph), 6); for (let j = 0; j < 3; j++) { const v = -ph / 2 + ph * (0.24 + j * 0.26); p.pen(`M${-cw * 0.36},${v} l${cw * 0.06},${cw * 0.08} l${cw * 0.1},${-cw * 0.16}`, 5, { c: 'blue', taper: [0, 0] }).pen(`M${-cw * 0.1},${v} L${cw * (0.3 - noise(i, j) * 0.14)},${v}`, 6, { c: 'grey' }); } all.push(q); feet.push(f); } return { all, feet, h: Math.ceil(n / per) * (ch + gap) - gap, cw, ch }; }
/** A silver dome over a dish. Origin: the middle of its foot; w wide. */
export function cloche(g, w = 780, { wt = 12 } = {}) { const x = w / 2 - 22, h = w * 0.4; g.solid(`M${-x},0 C${-x},${-h * 1.32} ${x},${-h * 1.32} ${x},0 Z`, wt, { fill: SILVER }).pen(`M${-x * 0.76},${-h * 0.36} C${-x * 0.66},${-h * 0.68} ${-x * 0.44},${-h * 0.82} ${-x * 0.2},${-h * 0.88}`, wt * 1.5, { c: 'white' }); g.add().solid(rect(-w / 2, -16, w, 36, 17), wt, { fill: SILVER_LO }); g.add().solid(disc(0, -h - 24, 30, 27), wt, { fill: SILVER_LO }); return g; }
export { W, lerp };
