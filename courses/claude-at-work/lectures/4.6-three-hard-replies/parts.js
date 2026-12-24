// Drawings of lecture 4.6, "Three hard replies": the farmer's letter with the hole in it, Ruth, Nell and Gil, the yellow slip
// (nobody has decided that yet), the blue promise that hangs from a letter, the cutter, the blind, and the mat under the letter box.
//   import * as D from './parts.js';                                   // 4.6
//   import * as D from '../4.6-three-hard-replies/parts.js';           // 4.7: the mat and the envelopes
// "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
// gapLetter, peephole and Gil are the same as in lecture 10.4, which shows the letter again. Here his cap can be lifted.
import { clamp, lerp } from 'kit/core.js';
import { dice, flatten } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';
import * as C from '../../shared.js';
import * as P from '../10.3-what-never-to-paste/parts.js';

export { A, C, P, clamp, lerp, dice };
export const { O, MADE, BLUE, YELLOW, rect, safe } = C, { EVER, UI, SEAT, disc, box, round, flip, both, fit, awake, stir, shiver, jump, drop, rise, slide, turns, cut, hand, finger, eyes, dashed, telephone, chatty, reads } = P;
export const PALE = '#fff3ad', ICE = '#cfe0f6', WOOD = '#ecd2a4', METAL = '#c9cfd6', DARK = '#17191e', PINK = '#f7c4b4';
const INKY = { gap: 13, a: -24, slop: 3 };

// ------------------------------------------------------------------ time
/** A drawing that can be pressed flat towards its own y = 0. Draw into .in; to(at, 0..1, dur) opens or shuts it. */
export const press = (g, x = 0, y = 0, k0 = 1) => { const o = g.add(x, y, { r: 90 }), q = o.add(0, 0, { r: -90 }); o.base.sx = k0; return { o, in: q, to: (at, v, dur = 0.3, ease = 'snap') => o.move(at, { sx: v }, dur, ease) }; };
/** It swings from its origin like something on a pin, and comes to rest. */
export const swing = (g, at, { amp = 9, dur = 1.1, f = 9 } = {}) => stir(g, at, at + dur, (t, s, u) => { s.r += amp * Math.sin(t * f) * (1 - u) ** 1.6; });
/** Rows of small things: grid(x, y, i, per, dx, dy) gives the place of number i, the whole block centred on x, y. */
export const grid = (x, y, n, per, dx, dy) => { const rows = Math.ceil(n / per); return Array.from({ length: n }, (_, i) => [x + ((i % per) - (per - 1) / 2) * dx, y + (Math.floor(i / per) - (rows - 1) / 2) * dy]); };

// ------------------------------------------------------------------ the farmer's letter
/** The square hole, with an eye behind it. Origin: its middle; 128 square. Returns { look(at, dx, dy), blink(...t), in }. As in lecture 10.4. */
export function peephole(g, { s = 128, w = 8 } = {}) {
  const q = cut(g, 0, 0, box(-s / 2, -s / 2, s, s)); q.mask(box(-s / 2, -s / 2, s, s), { c: 'white' }); const k = s / 128, open = q.add(0, 6, { k }), shut = q.add(0, 6, { k }), ts = []; open.solid('M-52,2 C-30,-32 30,-32 52,2 C30,28 -30,28 -52,2 Z', 7); const p = open.add(); p.dot(0, 0, 17, 'blue').add().dot(0, 0, 9); shut.pen('M-50,4 C-28,24 28,24 50,4', 7); const brow = q.add(0, 0, { k }); brow.pen('M-46,-40 C-22,-56 22,-54 48,-38', 11); shut.only(EVER);
  const edge = g.add(); for (let i = 0; i < 4; i++) edge.add(0, 0, { r: i * 90 }).pen(`M${-s / 2 - 5},${-s / 2} L${s / 2 + 5},${-s / 2 - 1}`, w); const E = { in: q, brow, edge, look: (at, x, y = 0, dur = 0.16) => { p.move(at, { x: x * 22, y: y * 10 }, dur); return E; }, blink: (...t) => { ts.push(...t); ts.sort((a, c) => a - c); open.during(...[-EVER, ...ts.map(v => v + 0.13)].map((v, i) => [v, ts[i] ?? EVER])); shut.only().during(...ts.map(v => [v, v + 0.13])); return E; } }; return E;
}
/** The hole alone: what you draw into .in is seen through it. s: its side. */
export function hole(g, { s = 128, w = 8, fill = DARK } = {}) { const q = cut(g, 0, 0, box(-s / 2, -s / 2, s, s)); q.mask(box(-s / 2, -s / 2, s, s), { c: fill }); const inside = q.add(), edge = g.add(); for (let i = 0; i < 4; i++) edge.add(0, 0, { r: i * 90 }).pen(`M${-s / 2 - 5},${-s / 2} L${s / 2 + 5},${-s / 2 - 1}`, w); return { in: inside, edge }; }

/** A drop. Origin: its middle; 40 wide, 56 high. */
export const DROP = 'M0,-28 C12,-8 20,2 20,12 C20,34 -20,34 -20,12 C-20,2 -12,-8 0,-28 Z';
/** Three drops: Ruth's sign. Origin: middle; 150 wide. */
export const drops = g => { for (const [x, y, k] of [[-46, 6, 0.9], [2, -18, 1.25], [50, 14, 0.8]]) g.add(x, y, { k }, q => q.solid(DROP, 6, { fill: ICE }).pen('M-9,14 C-8,20 -3,23 2,23', 4, { c: 'blue' })); return g; };
/** A tent as a child draws it, with sun and somebody beside it: Nell's sign. Origin: middle; 250 wide, 170 high. */
export const crayon = (g, w = 9) => { const o = { rough: 2.6, taper: [0, 0], flow: 0 }; g.pen('M-68,56 L-72,-4 C-38,-20 -14,-46 2,-80 C16,-46 44,-18 78,-6 L70,56', w, { c: 'blue', ...o }).pen('M-74,-3 L78,-6', w, { c: 'blue', ...o }).pen('M-8,56 L0,-2 L18,55', w * 0.9, { c: 'blue', ...o }).pen('M-122,60 C-60,52 60,64 126,56', w, { c: 'ink', ...o }); g.add().felt(disc(-98, -56, 21), 'hl', { gap: 10, slop: 3 }); g.pen(disc(-98, -56, 22), w * 0.55, { c: 'ink', ...o }); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; g.pen(`M${-98 + Math.cos(a) * 30},${-56 + Math.sin(a) * 30} L${-98 + Math.cos(a) * 42},${-56 + Math.sin(a) * 42}`, w * 0.55, { ...o }); } g.oval(108, -4, 13, 13, w * 0.7, o); g.pen('M108,10 L107,36 L96,56 M107,36 L118,56 M92,16 L124,20', w * 0.7, o); return g; };
/** Straw, stuck to a corner: Gil's sign on an envelope. Origin: where it is stuck. */
export const straw = g => { for (const [a, l, b] of [[-64, 118, 10], [-38, 92, -12], [-88, 84, 14], [-20, 70, 8]]) { const q = g.add(0, 0, { r: a }); q.pen(`M-34,0 C10,${b} ${l * 0.6},${b * 0.4} ${l},${-b}`, 13).pen(`M-32,0 C10,${b} ${l * 0.6},${b * 0.4} ${l - 3},${-b}`, 6, { c: 'hl' }); } return g; };

/** The three letters look the same but for their sign at the lower right: Ruth's drops, Nell's tent, Gil's lamb. Origin: centre; 520 by 640.
 *  gap: the lines in the middle leave room for the hole; otherwise they run through. sign: false leaves the sign out, so that it can be drawn later. */
export function letter(g, kind = 'gil', { w = 520, h = 640, gap = true, sign = true, middle = true } = {}) {
  g.solid(rect(w, h), 9).pen(`M${-w * 0.4},${-h * 0.41} L${-w * 0.1},${-h * 0.413}`, 13); for (const [y, q] of [[-0.32, 0.8], [-0.255, 0.7], [0.215, 0.78], [0.28, 0.62], [0.345, 0.36]]) g.pen(`M${-w * 0.4},${h * y} L${-w * 0.4 + w * q},${h * y - 1}`, 9, { c: 'grey' });
  if (gap) for (const y of [-0.12, -0.04, 0.04, 0.12]) g.pen(`M${-w * 0.4},${h * y} L${-w * 0.2},${h * y - 1}`, 9, { c: 'grey' }).pen(`M${w * 0.2},${h * y} L${w * [0.4, 0.36, 0.4, 0.3][Math.round((y + 0.12) / 0.08)]},${h * y - 1}`, 9, { c: 'grey' });
  else if (middle) for (const [y, q] of [[-0.12, 0.78], [-0.04, 0.72], [0.04, 0.8], [0.12, 0.66]]) g.pen(`M${-w * 0.4},${h * y} L${-w * 0.4 + w * q},${h * y - 1}`, 9, { c: 'grey' });
  return Object.assign(g, { sign: sign ? signOf(g, kind, w, h) : null });
}
export const signOf = (g, kind, w = 520, h = 640) => { const q = kind === 'gil' ? g.add(w * 0.24, h * 0.44, { k: 0.5 }) : kind === 'nell' ? g.add(w * 0.24, h * 0.385, { k: 0.62 }) : g.add(w * 0.27, h * 0.395, { k: 0.72 }); q.act = kind === 'gil' ? O.sheep(q) : kind === 'nell' ? (crayon(q), null) : (drops(q), null); return q; };
/** The same letters, the size of a stamp, for counting: 118 by 150. what: 'full' | 'hole' (black) | 'small'. */
export function little(g, i = 0, { w = 118, h = 150, what = 'full', foot = 0 } = {}) {
  g.solid(rect(w, h), 5); const L = [0.62, 0.74, 0.5, 0.7, 0.66, 0.4]; for (let j = 0; j < 5; j++) { const y = -h * 0.34 + j * h * 0.165, gap = what !== 'full' && (j === 2 || (what === 'hole' && j === 3)); if (gap) g.pen(`M${-w * 0.36},${y} L${-w * 0.2},${y}`, 4.4, { c: 'grey' }).pen(`M${w * 0.2},${y} L${w * 0.36},${y}`, 4.4, { c: 'grey' }); else g.pen(`M${-w * 0.36},${y} L${-w * 0.36 + w * L[(i + j) % 6]},${y - 0.5}`, 4.4, { c: 'grey' }); } void foot; return g;
}
export const black = (g, s = 40, y = 4) => g.solid(box(-s / 2, y - s / 2, s, s), 4, { fill: DARK });

/** A paper plane, seen from above; it flies to the right. Origin: middle; 390 long. With the square hole in its wing you can see through it. */
export function plane(g, { gap = true, w = 8 } = {}) {
  const hol = 'M-92,34 L-92,86 L-38,74 L-38,28 Z', near = 'M205,0 L-180,124 L-112,16 Z', far = 'M205,0 L-180,-124 L-112,-16 Z'; g.solid(far, w).pen('M-120,-86 L-20,-56 M-104,-62 L-40,-44', 5, { c: 'grey' }); g.add().solid('M205,0 L-112,-16 L-152,2 L-112,16 Z', w, { fill: '#e6eaef' });
  const q = g.add(); if (gap) { q.mask(near + ' ' + hol); q.pen(near, w).pen(hol, w * 0.95); } else q.solid(near, w); q.pen('M20,26 L104,12 M10,44 L70,32', 5, { c: 'grey' }); return g;
}
/** An envelope from the front. Origin: centre; 300 by 200. Ruth's has drops on it, Nell's a drawing, Gil's a piece of straw. */
export function mail(g, kind = '', { w = 300, h = 200, wt = 7.5 } = {}) {
  g.solid(rect(w, h), wt, kind === 'ruth' ? { fill: '#dfe3e8' } : kind === 'gil' ? { fill: '#f6ecd6' } : {}); g.pen(`M${-w / 2 + 3},${-h / 2 + 4} C${-w * 0.25},${h * 0.04} ${-w * 0.08},${h * 0.16} 0,${h * 0.16} C${w * 0.08},${h * 0.16} ${w * 0.25},${h * 0.04} ${w / 2 - 3},${-h / 2 + 4}`, wt * 0.85);
  if (kind === 'ruth') for (const [x, y, k] of [[-104, 44, 0.85], [-62, -46, 0.7], [84, 34, 1.05], [28, -64, 0.6], [118, -40, 0.55]]) g.add(x, y, { k }, q => q.solid(DROP, 6, { fill: ICE }));
  if (kind === 'nell') { const q = g.add(66, 44, { k: 0.58, r: 5 }); q.solid(rect(280, 200, 0, -8), 8); crayon(q); } if (kind === 'gil') straw(g.add(118, -66, { k: 0.95 })); return g;
}
/** An envelope that lies flat, for the mat. Origin: middle; 240 by 90. */
export function flat(g, i = 0) { const d = ['M-112,-34 L96,-42 L122,32 L-94,42 Z', 'M-96,-42 L112,-34 L94,42 L-122,32 Z', 'M-118,-30 L84,-44 L120,24 L-82,44 Z'][i % 3], p = d.match(/-?\d+/g).map(Number), m = [(p[4] + p[6]) / 2 * 0.2, 6]; g.solid(d, 6.5, i % 5 === 2 ? { fill: '#dfe3e8' } : i % 5 === 4 ? { fill: '#f6ecd6' } : {}); g.pen(`M${p[0] + 4},${p[1] + 2} L${m} L${p[2] - 4},${p[3] + 3}`, 5); return g; }

// ------------------------------------------------------------------ slips
/** Nobody has decided that yet: a yellow slip. Origin: centre. Text on one or two lines. */
export function ask(g, text = '?', { w = 330, h = 118, size = 76, read, r = 0 } = {}) { const q = g.add(0, 0, { r }); q.solid(`M${-w / 2},${-h / 2} L${w / 2 - 2},${-h / 2 + 2} L${w / 2 + 2},${h / 2 - 2} L${-w / 2 + 3},${h / 2} Z`, 6.5, { fill: PALE }); const n = String(text).split('\n').length; g.words = q.add().write(text, { x: 0, y: size * 0.32 - (n - 1) * size * 0.5, size, align: 'center', line: 1, ...(read === undefined ? {} : { read }) }); fit(g.words, w - 44); if (g.words.base.k < 1) g.words.base.y = (size * 0.32 - (n - 1) * size * 0.5) * g.words.base.k; return g; }
/** A promise: a day in blue and a line for a signature. Origin: the hole it hangs from, in the middle of its upper edge; 360 by 190. */
export function promise(g, day = 'Wednesday', { w = 360, h = 190, size = 78, line = true, read, pin = true } = {}) { g.solid(box(-w / 2, 0, w, h), 7); if (pin) g.add().solid(disc(0, 20, 9), 5, { fill: SEAT }); g.day = g.add().write(day, { x: 0, y: line ? 100 : h * 0.72, size, align: 'center', pen: 'blue', face: 'note', w: size * 0.085, ...(read === undefined ? {} : { read }) }); if (line) g.pen(`M${-w * 0.42},${h - 30} L${w * 0.42},${h - 31}`, 5).pen(`M${-w * 0.41},${h - 56} L${-w * 0.35},${h - 40} M${-w * 0.35},${h - 57} L${-w * 0.41},${h - 39}`, 5); return g; }
/** The same, small enough to hang from a counted letter. Origin: the pin; 92 by 46. */
export const tab = (g, day = 'Wed', { fill = ICE } = {}) => { g.solid(box(-46, 0, 92, 48), 4.6, { fill }); g.write(day, { x: 0, y: 36, size: 42, align: 'center', pen: 'blue', w: 5, read: false }); return g; };
/** Your notes on a scrap of paper, torn off below. Origin: centre; 430 by 430. Rows at y -112, 0 and 112. */
export function scrap(g, { w = 430, h = 430, wt = 7.5 } = {}) { const n = 11, r = dice(9); let d = `M${-w / 2},${-h / 2} L${w / 2},${-h / 2 + 2} L${w / 2 - 2},${h / 2 - 16}`; for (let i = 1; i < n; i++) d += ` L${lerp(w / 2, -w / 2, i / n)},${h / 2 - (i % 2 ? 2 : 20) + r(-5, 5)}`; d += ` L${-w / 2 + 2},${h / 2 - 12} Z`; return g.solid(d, wt); }

// ------------------------------------------------------------------ people
const trunk = (g, d, w = 7.5, fill) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all, fill ? { c: fill } : undefined).pen([L], w).pen([R], w); return all; };
const FACE = 'M-54,-92 C-56,-138 -34,-158 0,-158 C34,-158 56,-138 54,-92 C54,-56 46,-28 31,-11 C20,0 10,4 0,4 C-10,4 -20,0 -31,-11 C-46,-28 -54,-56 -54,-92 Z', EARS = g => both('M-52,-88 C-68,-96 -74,-70 -62,-58 C-58,-54 -53,-56 -50,-60', d => g.solid(d, 6)), SMALL = 'M-9,-52 C-7,-43 8,-43 10,-52';
const add = (name, o) => { O.CAST[name] = { side: 1, seat: 'fold', tall: 330, label: '', job: '', arm: [64, -98, 21, 16], chin: -124, jaw: 34, cloth: () => {}, skull: FACE, ears: EARS, ...o }; };
const bumps = (cx, cy, rx, ry, n, out, from = 0, to = 2 * Math.PI) => { const at = (a, k = 1) => `${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`; let d = 'M' + at(from); for (let i = 0; i < n; i++) d += ` Q${at(lerp(from, to, (i + 0.5) / n), 1 + out)} ${at(lerp(from, to, (i + 1) / n))}`; return d; };

/** Ruth Amberley: pale wavy hair to the shoulders, a dotted blouse, a blue bow. */
add('ruth', { tall: 326, jaw: 31, chin: -122, arm: [60, -96, 20, 15], ears: null, body: g => { const d = trunk(g.add(), 'M-28,-122 C-50,-116 -70,-108 -78,-86 C-84,-60 -82,-26 -82,14'), q = g.add(); void d; for (let j = 0; j < 5; j++) for (let i = -3; i < 4; i++) { const x = i * 25 + (j % 2) * 12, y = -88 + j * 22; if (Math.abs(x) < 72 - (j < 1 ? 16 : 0)) q.dot(x, y, 3.6); } },
  over: g => { g.add(0, -98, q => { both('M0,0 C-14,-16 -34,-18 -36,-4 C-38,12 -16,12 0,2', d => q.solid(d, 5.5).felt(d, 'blue', { gap: 10, slop: 1 })); q.pen('M-3,4 L-12,30 M3,4 L13,28', 6, { c: 'blue' }); q.solid(disc(0, 0, 7), 5); }); },
  back: g => { const h = 'M-62,-14 C-84,-14 -98,-40 -86,-62 C-100,-84 -96,-116 -82,-128 C-80,-160 -42,-180 0,-180 C42,-180 80,-160 82,-128 C96,-116 100,-84 86,-62 C98,-40 84,-14 62,-14 C48,4 36,-8 34,-28 L-34,-28 C-36,-8 -48,4 -62,-14 Z'; g.solid(h, 7, { fill: PALE }); both('M-72,-116 C-84,-92 -66,-74 -76,-48 M-60,-100 C-72,-78 -54,-58 -64,-30', d => g.pen(d, 4)); },
  skull: 'M-50,-90 C-52,-134 -32,-152 0,-152 C32,-152 52,-134 50,-90 C49,-54 40,-28 25,-12 C15,-2 8,2 0,2 C-8,2 -15,-2 -25,-12 C-40,-28 -49,-54 -50,-90 Z',
  hair: g => { const h = 'M-54,-60 C-72,-130 -42,-170 8,-170 C54,-168 72,-128 56,-60 C52,-88 44,-114 18,-136 C2,-116 -34,-108 -45,-94 C-50,-84 -52,-72 -54,-60 Z'; g.solid(h, 6.5, { fill: PALE }).pen('M14,-134 C6,-146 4,-156 6,-168 M26,-126 C34,-138 44,-146 54,-148 M-8,-122 C-22,-132 -34,-146 -38,-156', 4); both('M-51,-50 L-51,-46', d => g.pen(d, 8, { c: 'blue' })); },
  face: { eye: [21, -74, 6], brow: [22, -96, 5.5, 12], mouth: [0, -26, 15], on: f => { f.pen(SMALL, 5.5); both('M-30,-77 L-37,-82', d => f.pen(d, 4)); } } });

/** Nell Prior, the head teacher: a big round head of hair with a yellow band, tweed, and a whistle on a ribbon. */
add('nell', { tall: 336, jaw: 32, chin: -122, arm: [62, -96, 21, 16], cloth: (g, d) => g.hatch(d, { a: -60, gap: 11, w: 2.8 }), ears: null, body: g => { const d = trunk(g, 'M-28,-122 C-50,-116 -72,-108 -80,-86 C-86,-60 -84,-26 -84,14'); g.hatch(d, { a: -60, gap: 12, w: 2.8 }); },
  over: g => { g.add(0, 0, q => both('M-26,-130 L-2,-102 L-20,-82 L-42,-114 Z', d => q.solid(d, 6))); g.add().pen('M-24,-112 L-1,-46 M24,-112 L1,-46', 6, { c: 'blue', taper: [0, 0] }); g.add(0, -34, {}, q => { q.solid('M-20,-8 L26,-10 L26,4 L6,5 C6,22 -26,22 -26,4 C-26,-4 -24,-7 -20,-8 Z', 5, { fill: YELLOW }).dot(-10, 4, 4.5); }); },
  back: g => { const h = bumps(0, -100, 92, 88, 15, 0.17) + ' Z'; g.solid(h, 7).felt(h, 'ink', INKY); }, skull: 'M-50,-88 C-52,-130 -32,-148 0,-148 C32,-148 52,-130 50,-88 C49,-54 40,-28 25,-12 C15,-2 8,2 0,2 C-8,2 -15,-2 -25,-12 C-40,-28 -49,-54 -50,-88 Z',
  hair: g => { const h = 'M-52,-84 C-64,-120 -52,-152 -28,-156 C-14,-172 16,-172 30,-156 C54,-152 64,-120 52,-84 C50,-100 44,-112 34,-114 C26,-124 12,-122 4,-114 C-6,-124 -20,-122 -26,-113 C-40,-114 -48,-102 -52,-84 Z'; g.solid(h, 6).felt(h, 'ink', INKY); g.add().pen('M-72,-120 C-46,-168 46,-168 72,-120', 21).pen('M-71,-121 C-45,-167 45,-167 71,-121', 11, { c: 'hl' }); both('M-55,-44 C-66,-44 -66,-24 -55,-24 C-46,-24 -46,-44 -55,-44', d => g.pen(d, 5, { c: 'blue' })); },
  face: { eye: [21, -72, 6.5], brow: [22, -94, 7, 13], mouth: [0, -26, 18], on: f => f.pen(SMALL, 5.5) } });

/** Ruth's father, eighty on Saturday: bald, tufts over the ears, a party hat. */
add('pa', { tall: 330, jaw: 40, chin: -122, arm: [68, -94, 22, 17], cloth: (g, d) => g.felt(d, 'grey', { gap: 16, a: 20 }), body: g => { const d = trunk(g, 'M-34,-120 C-56,-114 -78,-106 -86,-84 C-92,-58 -90,-26 -90,14'); g.felt(d, 'grey', { gap: 19, a: 20 }); g.add().solid('M-28,-124 C-14,-94 14,-94 28,-124 L0,-34 Z', 6); },
  over: g => g.add(0, -96, q => { both('M0,0 L-30,-15 L-30,15 Z', d => q.solid(d, 5.5).felt(d, 'blue', { gap: 9, slop: 1 })); q.solid(disc(0, 0, 7), 5); }), skull: 'M-56,-92 C-60,-142 -36,-160 0,-160 C36,-160 60,-142 56,-92 C56,-54 50,-26 35,-10 C24,2 12,6 0,6 C-12,6 -24,2 -35,-10 C-50,-26 -56,-54 -56,-92 Z', ears: g => both('M-54,-84 C-76,-96 -86,-62 -70,-48 C-64,-43 -56,-47 -52,-54', d => g.solid(d, 6)),
  hair: g => { both('M-54,-104 C-76,-116 -88,-96 -80,-86 C-88,-74 -74,-64 -64,-72 C-58,-80 -55,-92 -54,-104 Z', d => g.solid(d, 6, { fill: '#dfe3e8' })); const c = g.add(8, -150, { r: 7 }), d = 'M-38,6 L0,-92 L38,6 C14,16 -14,16 -38,6 Z'; c.solid(d, 7, { fill: YELLOW }).pen('M-26,-22 L18,-44 M-34,2 L30,-16', 8, { c: 'blue' }); c.add().solid(disc(0, -96, 13), 5.5, { fill: BLUE }); },
  face: { eye: [23, -80, 6], brow: [24, -102, 9, 15], mouth: [0, -24, 21], on: f => { f.pen('M-9,-72 C-24,-60 -22,-44 -9,-42 C-1,-38 8,-40 12,-47', 5.5); both('M-38,-52 C-34,-48 -34,-42 -37,-38', d => f.pen(d, 3.6)); } } });

/** Gil from the farm shop: a flat cap, a white moustache like a brush, a checked shirt. Here the cap comes off: handles.cap. */
{ const D = 'M-34,-124 C-58,-118 -82,-110 -90,-88 C-96,-62 -94,-26 -94,14';
  add('gil', { tall: 326, arm: [72, -98, 23, 17], jaw: 40, cloth: (g, d) => g.hatch(d, { a: 45, gap: 14, w: 3 }).hatch(d, { a: -45, gap: 14, w: 3 }), body: g => { const d = D + ' L94,14 C94,-26 96,-62 90,-88 C82,-110 58,-118 34,-124 Z'; g.mask(d); g.hatch(d, { a: 45, gap: 16, w: 3 }).hatch(d, { a: -45, gap: 16, w: 3 }); both(D, q => g.pen(q, 7.5)); },
    skull: 'M-58,-92 C-60,-138 -38,-160 0,-160 C38,-160 60,-138 58,-92 C58,-54 52,-26 38,-10 C26,2 12,6 0,6 C-12,6 -26,2 -38,-10 C-52,-26 -58,-54 -58,-92 Z', ears: g => both('M-56,-86 C-76,-96 -84,-64 -68,-52 C-62,-48 -56,-51 -53,-56', d => g.solid(d, 6)),
    hair: (g, h) => { g.pen('M-10,-158 C-16,-172 -26,-174 -30,-168 M2,-160 C2,-174 10,-180 18,-176', 4.5); const cap = h.cap = g.add(0, -112), q = cap.add(0, 112), c = 'M-66,-112 C-78,-156 -34,-186 14,-180 C60,-176 82,-146 70,-116 C40,-130 -30,-128 -66,-112 Z', p = 'M-84,-104 C-60,-134 30,-136 74,-114 C62,-100 -20,-104 -84,-104 Z'; q.add().solid(c, 7, { fill: BLUE }).hatch(c, { a: 64, gap: 15, w: 3 }); q.add().solid(p, 6.5, { fill: BLUE }); },
    face: { eye: [24, -80, 6], brow: [25, -98, 9, 15], mouth: [0, -18, 16], on: f => { f.pen('M-9,-72 C-26,-58 -24,-42 -10,-40 C-2,-36 8,-38 13,-46', 5.5); const m = 'M0,-42 C-14,-54 -44,-46 -48,-24 C-30,-32 -14,-28 0,-34 C14,-28 30,-32 48,-24 C44,-46 14,-54 0,-42 Z'; f.add().solid(m, 5.5).hatch(m, { a: 80, gap: 8, w: 2.6 }); } } }); }

/** Somebody behind an edge. from: when they come up. Returns the handles of O.cast and .g. */
export const who = (b, name, x, y, k, o = {}, { z = 1, from, to = EVER, up = 700, dur = 0.34 } = {}) => { const g = b.add(x, y, { k, z }), h = O.cast(g, name, o); g.done(); h.g = g; if (from !== undefined) { g.only(from, to); if (up) { g.base.y = y + up; g.move(from, { y }, dur, 'snap'); } } else if (to !== EVER) g.only(-EVER, to); return h; };
/** Legs in rubber boots. Origin: that of the body; the feet are 128 below. */
export const wellies = g => { const L = [-1, 1].map(s => g.add(s * 40, -6, {}, q => { q.solid('M-30,0 L30,0 L25,70 L-25,70 Z', 7).felt('M-30,0 L30,0 L25,70 L-25,70 Z', 'ink', { gap: 14, a: 74, slop: 3 }); q.add().solid('M-30,44 L28,44 L26,106 C54,108 60,134 46,134 L-30,134 Z', 7, { fill: BLUE }).pen('M-30,60 L27,60', 4.5); })); return L; };
/** Somebody who holds up the letter and looks through it, as in lecture 10.4. l is the group; the letter itself is 0.86 of 520 by 640, in the middle.
 *  Returns { back: handles, paper: the group of the letter, thumbs }. at the start his face is behind the paper. */
export function reader(l, name, { gap = true, sign = true, k = 3.4, y = 700, middle } = {}) {
  const back = O.cast(l.add(0, y, { k }), name, { pose: 'none' }); for (const s of [-1, 1]) l.add(s * 226, 150, { k: 3 }, q => { q.base.sx = s; q.solid('M-14,-27 C10,-34 25,-20 26,-3 C26,13 12,25 -12,24 Z', 3.4); });
  const paper = l.add(0, 0, { k: 0.86 }); letter(paper, name, { gap, sign, middle }); const thumbs = [-1, 1].map(s => l.add(s * 226, 150, { k: 3 }, q => { q.base.sx = s; q.solid('M9,-14 C-8,-19 -31,-15 -32,-3 C-32,9 -13,12 8,11', 3.4); })); return { back, paper, thumbs };
}

// ------------------------------------------------------------------ things
/** The cutter: it takes a neat square out of a sheet that lies flat. Seen from above, with your hand on it. Origin: middle of the square; 190 square.
 *  bite(at): it lands on that moment, and lifts again after `rest`. away: how far up it waits. */
export function cutter(g, { arm = true, rest = 0.12, up = 120 } = {}) {
  const q = g.add(0, -up, { k: 1.16 }), F = box(-98, -98, 196, 196), I = box(-74, -74, 148, 148); q.solid(F, 9, { fill: METAL }).pen(I, 6).pen('M-98,-98 L-74,-74 M98,-98 L74,-74 M-98,98 L-74,74 M98,98 L74,74', 5); q.add().solid(round(-128, -36, 256, 72, 34), 9, { fill: SEAT }); if (arm) hand(q.add(30, 62, { r: -34 }), 'fist', { c: 'red', k: 2, sleeve: 640 });
  const T = { q, bite: (at, o = {}) => { q.move(at - (o.fall ?? 0.16), { y: 0, k: 1 }, o.fall ?? 0.16, 'power2.in').move(at + (o.rest ?? rest), { y: -up, k: 1.16 }, 0.24, 'out'); return T; } }; return T;
}
/** The piece that falls out: 128 square. */
export const chip = (g, text) => { g.solid(rect(128, 128), 7, { fill: '#f4f6f8' }); if (text) fit(g.add().write(text, { x: 0, y: 14, size: 40, align: 'center', pen: 'blue', face: 'note', w: 4.6, read: false }), 112); else for (const [y, w] of [[-30, 96], [0, 80], [30, 100]]) g.pen(`M-50,${y} L${-50 + w},${y}`, 8, { c: 'grey' }); return g; };
/** A roller blind. Origin: middle of the roller; w wide, h long. Draw on .cloth (its origin is the middle of the lower edge of the roller). down(at, share, dur) */
export function blind(g, { w = 760, h = 330, fill = ICE } = {}) {
  const win = cut(g, 0, 0, box(-w / 2 - 20, 14, w + 40, h + 80)), cloth = win.add(0, -h - 70); cloth.solid(box(-w / 2, 0, w, h), 8, { fill }).solid(box(-w / 2 - 8, h - 6, w + 16, 26), 7, { fill: SEAT }); cloth.add(0, h + 20, q => q.pen('M0,0 L0,26', 5).solid(disc(0, 36, 10), 5)); g.add().solid(round(-w / 2 - 30, -26, w + 60, 46, 20), 8, { fill: METAL }); const B = { cloth, down: (at, share = 1, dur = 0.4, ease = 'out') => { cloth.move(at, { y: lerp(-h - 70, 14, share) }, dur, ease); return B; } }; return B;
}
/** A letter with something under the line, as in lecture 1.2: 700 by 860, origin centre. The line is at y 150. Returns { foot, tie: the point where a promise hangs }. */
export function finished(g, kind = 'ruth', { foot = true } = {}) {
  g.solid(rect(700, 860), 10).pen('M-280,-360 L-60,-363', 19); for (const [i, w] of [540, 480, 556, 420, 530, 470, 300].entries()) g.pen(`M-280,${-292 + i * 58} L${-280 + w},${-293 + i * 58}`, 11, { c: 'grey' }); for (let i = 0; i < 19; i++) g.pen(`M${-300 + i * 32},150 L${-282 + i * 32},150`, 6.5); const q = g.add(); if (foot) { for (const [i, w] of [500, 556, 430, 250].entries()) q.pen(`M-280,${206 + i * 54} L${-280 + w},${205 + i * 54}`, 16, { c: 'red' }); } const s = g.add(220, 74, { k: 0.8 }); kind === 'ruth' ? drops(s) : kind === 'nell' ? crayon(s) : O.sheep(s); return { foot: q, tie: [-120, 32] };
}
/** The salmon, on its dish. Origin: middle of the dish; 660 wide. Returns { fish, look(at, x, y), blink(...t), head: [x, y] }: head is where a drop lands. */
export function salmon(g) {
  g.solid(disc(0, 44, 330, 50), 8).pen(disc(0, 40, 282, 34), 4.5); const f = g.add(0, 0), d = 'M-262,2 C-214,-76 -72,-96 58,-74 C128,-62 176,-42 204,-26 L268,-74 C256,-34 256,14 270,54 L204,10 C150,40 44,66 -76,58 C-170,52 -236,34 -262,2 Z'; f.solid(d, 8, { fill: PINK }); f.pen('M-140,-68 C-112,-32 -112,20 -136,48', 6).pen('M-258,4 C-240,10 -222,10 -206,4', 6).pen('M-20,-80 C10,-112 54,-108 74,-70', 7).pen('M208,-20 C220,-10 220,0 208,6 M232,-34 L250,-48 M232,18 L252,32', 4.5);
  for (const [x, y] of [[-70, -30], [-30, -44], [14, -32], [58, -40], [-50, 8], [-4, 0], [42, 6], [88, -12], [128, -20]]) f.pen(`M${x - 13},${y - 11} C${x + 5},${y - 9} ${x + 5},${y + 9} ${x - 13},${y + 11}`, 4); for (const x of [-60, 14, 88]) f.add(x, 46 - Math.abs(x) * 0.05, { r: x * 0.05 }, q => q.solid(disc(0, 0, 32, 16), 5, { fill: '#fff8d6' }).pen('M-20,0 L20,0 M0,-11 L0,11', 3.4));
  const eye = f.add(-186, -22), open = eye.add(), shut = eye.add(), ts = []; open.solid(disc(0, 0, 21), 6); const p = open.add(); p.dot(0, 0, 9.5); shut.pen('M-19,0 C-8,11 8,11 19,0', 6); shut.only(EVER); const S = { fish: f, head: [-196, -58], look: (at, x, y, dur = 0.14) => { p.move(at, { x: x * 9, y: y * 9 }, dur); return S; }, blink: (...t) => { ts.push(...t); ts.sort((a, c) => a - c); open.during(...[-EVER, ...ts.map(v => v + 0.12)].map((v, i) => [v, ts[i] ?? EVER])); shut.only().during(...ts.map(v => [v, v + 0.12])); return S; } }; return S;
}
/** A tent roof over the whole picture, seen from inside the party. Origin: middle of its lower edge; w wide. */
export function awning(g, w = 2100) {
  const n = 14, u = w / n, R = `M${-w / 2 - 60},-20 L${-w / 2 + 160},-230 L${w / 2 - 160},-230 L${w / 2 + 60},-20 Z`; g.mask(R); for (let i = 0; i < n; i += 2) { const x0 = -w / 2 + i * u, t = v => v * (1 - 320 / w); g.felt(`M${x0},-20 L${t(x0)},-230 L${t(x0 + u)},-230 L${x0 + u},-20 Z`, 'hl', { gap: 24 }); } for (let i = 0; i <= n; i++) { const x = -w / 2 + i * u; g.pen(`M${x * (1 - 320 / w)},-230 L${x},-20`, 5); }
  let d = `M${-w / 2 - 20},-28 L${w / 2 + 20},-28 L${w / 2 + 20},4`; const m = 21, v = (w + 40) / m; for (let i = 0; i < m; i++) d += ` Q${w / 2 + 20 - v * (i + 0.5)},52 ${w / 2 + 20 - v * (i + 1)},4`; g.add().solid(d + ' Z', 8); return g;
}
/** A round balloon on its string. Origin: the knot; 190 wide, 230 high. */
export function balloon(g, text, { fill = SEAT, string = 260 } = {}) { g.pen(`M0,0 C22,${string * 0.3} -20,${string * 0.6} 6,${string}`, 5); g.solid('M0,0 C-70,-34 -98,-90 -96,-134 C-94,-196 -48,-232 0,-232 C48,-232 94,-196 96,-134 C98,-90 70,-34 0,0 Z', 8, { fill }).pen('M-58,-176 C-48,-196 -34,-206 -20,-208', 6, { c: 'white' }).solid('M0,-2 L-13,14 L13,14 Z', 5, { fill }); if (text) g.write(text, { x: 0, y: -84, size: 128, align: 'center', w: 13, read: false }); return g; }
/** A price on a string; flip(at, text) turns it over. Origin: the hole; 330 wide, 250 high. */
export function price(g, first) { g.pen('M0,-6 C-12,-60 12,-110 0,-170', 5); const t = g.add(), F = {}, face = p => { const q = t.add(); q.solid('M-92,-36 L92,-36 L160,26 L160,212 L-160,212 L-160,26 Z', 9, { fill: PALE }).solid(disc(0, -2, 14), 5.5); fit(q.write(p, { x: 0, y: 166, size: 164, align: 'center', w: 17, read: p.length > 1 ? undefined : false }), 270); return q; }; F.a = face(first); const T = { t, flip: (at, p) => { F.b = face(p); const show = turns(F, 'a'); show(at + 0.13, 'b'); t.move(at, { sx: 0.03 }, 0.13, 'in').move(at + 0.13, { sx: 1 }, 0.26, 'snap'); return T; } }; return T; }
/** An Easter egg. Origin: middle of its foot; 190 wide, 250 high. */
export const egg = g => { const d = 'M0,0 C-70,0 -98,-54 -94,-112 C-90,-178 -46,-250 0,-250 C46,-250 90,-178 94,-112 C98,-54 70,0 0,0 Z'; g.solid(d, 8, { fill: ICE }); const z = y => { const n = 8, x = i => -86 + i * 172 / n; return 'M' + Array.from({ length: n + 1 }, (_, i) => `${x(i)},${y + (i % 2 ? 14 : -14)}`).join(' L'); }; g.pen(z(-150), 9, { c: 'blue', taper: [0, 0] }).pen('M-88,-78 C-30,-66 30,-66 88,-78 M-84,-52 C-30,-40 30,-40 84,-52', 7, { taper: [0, 0] }); for (const x of [-52, 0, 52]) g.solid(disc(x, -104, 13), 5, { fill: YELLOW }); return g; };
/** The bill for Christmas: it rolls out downwards. Origin: middle of its upper edge; 230 by 330. Returns { roll(at, dur) }. */
export function bill(g, sum, { w = 236, h = 330 } = {}) { const p = press(g, 0, 0, 0.03), q = p.in; q.solid(`M${-w / 2},0 L${w / 2},0 L${w / 2 - 2},${h} L${w / 4},${h - 14} L0,${h} L${-w / 4},${h - 14} L${-w / 2 + 2},${h} Z`, 7.5); q.add(0, 142, q2 => { const t = 'M0,-112 L-34,-62 L-18,-64 L-50,-18 L50,-18 L18,-64 L34,-62 Z'; q2.solid(t, 6, { fill: BLUE }).pen('M0,-18 L0,2', 11).dot(-14, -36, 5, 'hl').dot(16, -34, 5, 'hl').dot(4, -70, 5, 'hl'); q2.solid('M0,-128 L5,-116 L17,-116 L8,-108 L11,-96 L0,-103 L-11,-96 L-8,-108 L-17,-116 L-5,-116 Z', 4, { fill: YELLOW }); }); fit(q.write(sum, { x: 0, y: 240, size: 96, align: 'center', w: 10.5 }), w - 30); q.pen(`M${-w * 0.36},268 L${w * 0.36},267 M${-w * 0.36},290 L${w * 0.1},289`, 6, { c: 'grey' }); return { roll: (at, dur = 0.36) => p.to(at, 1, dur) }; }
/** The wet tent, hung up to dry on a line. Origin: middle of the line; 760 wide, 330 deep. */
export function wet(g) {
  g.pen('M-1000,-26 C-500,-2 500,-2 1000,-28', 7); const c = 'M-380,-4 C-360,120 -372,210 -340,300 C-300,268 -270,300 -230,318 C-190,280 -150,300 -110,330 C-60,286 -20,300 20,322 C70,282 110,300 150,326 C200,284 240,300 290,312 C320,280 340,290 356,296 C376,200 364,110 380,-6 Z'; g.solid(c, 9); for (const x of [-296, -148, 0, 148, 296]) g.felt(`M${x - 40},0 L${x + 34},0 L${x + 42},278 L${x - 34},278 Z`, 'hl', { gap: 24, a: 84 }); g.add().pen('M-222,0 C-214,110 -226,210 -214,300 M-74,2 C-66,110 -82,220 -70,306 M74,2 C84,110 66,220 82,304 M222,0 C230,110 212,210 226,300', 5); for (const x of [-340, -170, 0, 170, 340]) g.add(x, -6, q => q.solid(box(-9, -30, 18, 52), 5.5, { fill: WOOD })); return g;
}
/** Drops that keep falling from (x, y0) to y1, from time a on. */
export function drip(b, x, y0, y1, a, z, { k = 0.9, every = 0.62, dur = 0.36, zi = 2, splash = true } = {}) { for (let t = a, i = 0; t < z - 0.05; t += every, i++) { const g = b.add(x, y0, { k, z: zi }); g.solid(DROP, 6, { fill: ICE }); g.done().only(t, t + dur); g.move(t, { y: y1 }, dur, 'power2.in'); if (splash) { const q = b.add(x, y1, { k, z: zi }); q.pen('M-30,-8 L-48,-26 M0,-16 L0,-42 M30,-8 L48,-26', 6.5, { c: 'blue' }); q.done().only(t + dur, t + dur + 0.16); } } }
/** A bucket. Origin: middle of its foot; 200 wide. */
export const bucket = g => { g.pen('M-84,-150 C-80,-240 80,-240 84,-150', 6); g.solid('M-92,-150 L-70,0 L70,0 L92,-150 Z', 8, { fill: METAL }).solid(disc(0, -150, 92, 17), 7, { fill: ICE }).pen('M-84,-104 L84,-104', 5); return g; };
/** Ines's cash box. Origin: middle of its foot; 380 wide. */
export function cashbox(g) { g.solid(round(-190, -150, 380, 150, 16), 9, { fill: SEAT }).pen('M-188,-104 L188,-105', 6); g.add().solid(round(-190, -196, 380, 62, 18), 8, { fill: BLUE }).pen('M-52,-196 C-52,-236 52,-236 52,-196', 11); g.add(0, -84, q => q.solid(disc(0, 0, 27), 6.5, { fill: YELLOW }).dot(0, -5, 6).pen('M0,-4 L0,13', 7)); return g; }
/** A hanging thread with a small spider: nobody has been here for a while. Origin: where the thread starts; l long. */
export const spider = (g, l = 170) => { g.pen(`M0,0 L0,${l - 20}`, 3.6); const q = g.add(0, l); for (const s of [-1, 1]) for (const [a, b] of [[-14, -22], [-4, -30], [6, -30], [14, -22]]) q.pen(`M0,${a * 0.4} L${s * 24},${a - 10} L${s * -b * 1.25},${a + 10}`, 3.6); q.solid(disc(0, 0, 17, 15), 5, { fill: DARK }).dot(-6, -3, 3.4, 'white').dot(6, -3, 3.4, 'white'); return q; };
/** A cobweb in a corner. Origin: the corner; it reaches 150 to the right and down. */
export const web = (g, w = 4) => { for (const [x, y] of [[150, 8], [126, 74], [72, 126], [6, 150]]) g.pen(`M0,0 L${x},${y}`, w * 0.8); for (const k of [0.4, 0.68, 0.94]) g.pen(`M${150 * k},${8 * k} Q${120 * k},${34 * k} ${126 * k},${74 * k} Q${88 * k},${86 * k} ${72 * k},${126 * k} Q${36 * k},${122 * k} ${6 * k},${150 * k}`, w * 0.8); return g; };

// ------------------------------------------------------------------ the letter box and the mat, for the end of 4.6 and the start of 4.7
/** The inside of a front door with its letter box, and the mat on the floor. Origin: middle of the door's lower edge; the door is 700 wide. The slot is 330 up; the mat is 900 wide and reaches 200 down.
 *  Returns { flap, slot: [x, y], places: fourteen places on the mat for D.flat, [x, y, r] }. */
export function doormat(g) {
  g.pen('M-1100,0 C-500,-4 500,3 1100,-2', 9); g.solid(box(-392, -640, 784, 640), 9); const d = box(-350, -640, 700, 640); g.add().solid(d, 9, { fill: SEAT }).pen(box(-276, -190, 552, 150), 6).pen(box(-276, -640, 552, 180), 6); g.add().solid(round(-176, -374, 352, 88, 14), 8, { fill: YELLOW }).solid(round(-140, -350, 280, 40, 8), 6, { fill: DARK }); const flap = press(g, 0, -352, 1); flap.in.solid(round(-146, 0, 292, 46, 8), 6.5, { fill: '#ffeb8a' });
  g.add().solid(disc(298, -300, 23), 7, { fill: YELLOW }); const m = 'M-420,34 L420,30 L500,214 L-500,218 Z'; g.add().solid(m, 9, { fill: WOOD }).pen('M-396,50 L396,46 L466,198 L-466,202 Z', 5); for (let i = 0; i < 26; i++) g.pen(`M${-494 + i * 39.5},218 L${-498 + i * 39.8},232`, 4.5);
  const places = [[-250, 150, -8], [20, 162, 6], [250, 140, -4], [-110, 108, 12], [140, 96, -14], [-320, 96, 9], [330, 92, 14], [-20, 72, -6], [-200, 66, -16], [210, 58, 10], [60, 124, -10], [-90, 154, 3], [150, 150, 12], [-10, 104, 16]]; return { flap, slot: [0, -330], places };
}
/** One letter through the slot onto the mat; it lands at the time. b: the board, X and Y: where the doormat stands, k: its size. */
export function posted(b, X, Y, k, mat, i, at, { z = 4, dur = 0.34, kind } = {}) {
  const [x, y, r] = mat.places[i % 14], g = b.add(X + (x * 0.25) * k, Y - 320 * k, { k: k * 0.86, r: r * 3, z: z + i * 0.01 }); flat(g, kind ?? i); g.done().only(at - dur); g.base.sx = 0.9; g.move(at - dur, { x: X + x * k }, dur, 'out').move(at - dur, { y: Y + y * k }, dur, 'power2.in').move(at - dur, { r, k }, dur, 'none'); return g;
}
