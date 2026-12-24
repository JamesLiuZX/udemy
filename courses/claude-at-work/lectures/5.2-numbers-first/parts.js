// Drawings of lecture 5.2: a tent and the pegs that hold it, a total as a tower of blocks, an answer as a small balloon with a calm face,
// a car that drives to "why" with a number on its back seat, a table that turns over, and seven days of letters.
// "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { clamp, lerp } from 'kit/core.js';
import { flatten } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';
import * as P from '../10.3-what-never-to-paste/parts.js';
import * as C from '../../shared.js';
import * as K from '../5.1-workflow-3-the-report-on-the-stairs/parts.js';

const { O, BLUE, RED, rect } = C, { disc, box, round, stir, EVER } = P, { DARK } = K;
export const SOFT = '#cfe0f6', ROSE = '#f6c5b8', HAY = '#fff3ad', ASH = '#dfe3e8', GROUND = '#eef2ea';

// ------------------------------------------------------------------ lines
/** Dashes along any path: a thing that isn't there yet. */
export function dashes(g, d, { w = 8, c = 'ink', p = 40, on = 0.56 } = {}) {
  for (const pts of flatten(d, 5)) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const all = L.at(-1), n = Math.max(1, Math.round(all / p)), at = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1)); return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; };
    for (let j = 0; j < n; j++) { const a = (j + 0.2) * all / n, z = a + on * all / n, m = Math.max(2, Math.ceil((z - a) / 6)); g.pen(Array.from({ length: m + 1 }, (_, i) => at(lerp(a, z, i / m))), w, { c, taper: [0, 0] }); }
  }
  return g;
}

// ------------------------------------------------------------------ the tent
const E = -206, q1 = (p, q, x) => `${p + (x - p) * 0.16},${lerp(q, E, 0.42)}`, q2 = (p, q, x) => `${p + (x - p) * 0.6},${lerp(q, E, 0.8)}`;
/** The roof line of O.bigTent, as one path. */
export const ROOF = `M-440,${E} C${q2(-250, -440, -440)} ${q1(-250, -440, -440)} -250,-440 C-226,-366 -176,-336 -128,-340 C-66,-350 -24,-420 0,-520 C24,-420 66,-350 128,-340 C176,-336 226,-366 250,-440 C${q1(250, -440, 440)} ${q2(250, -440, 440)} 440,${E}`;
/** The big tent as a dashed line in the air. Same origin and size as O.bigTent. */
export const ghost = (g, o) => { dashes(g, ROOF, o); dashes(g, `M-440,${E} L440,${E}`, o); dashes(g, `M-410,${E} L-410,0 M410,${E} L410,0`, o); return g; };
/** O.bigTent without its own little pegs: here every peg means something. */
export function bigTent(g) { const h = O.bigTent(g, { cake: false }); g.kids[0].only(EVER, EVER); for (const p of h.pegs) p.only(EVER, EVER); return h; }

const PEG = 'M-17,24 L-20,-178 C-20,-194 -4,-200 8,-194 L42,-174 C54,-166 52,-150 40,-148 L22,-148 C14,-146 14,-130 22,-126 L18,24 L0,48 Z';
/** A peg that lies about, or is being carried. Origin: the point where it would go into the ground; 242 long. */
export const pin = (g, { w = 7.5 } = {}) => g.solid(PEG, w).felt(PEG, 'hl', { gap: 17, a: 80 }).pen('M-6,-104 C-4,-70 -8,-40 -4,-14 M8,-90 C10,-60 6,-44 8,-30', 3.6, { phase: 1 });
/** A paper label with a hole. Origin: centre. */
export const slip = (g, w = 134, h = 62, { lw = 6, fill = '#fdfdfc' } = {}) => g.solid(`M${-w / 2 + 12},${-h / 2} L${w / 2 - 12},${-h / 2 + 1} L${w / 2},${-h / 2 + 13} L${w / 2 - 1},${h / 2} L${-w / 2 + 1},${h / 2 - 1} L${-w / 2},${-h / 2 + 13} Z`, lw, { fill });
/** A tuft of grass. */
export const tuft = (g, x, y, k = 1) => g.pen(`M${x},${y} C${x - 3 * k},${y - 12 * k} ${x - 9 * k},${y - 18 * k} ${x - 15 * k},${y - 20 * k} M${x + 3},${y} L${x + 4},${y - 28 * k} M${x + 6},${y} C${x + 10 * k},${y - 11 * k} ${x + 16 * k},${y - 17 * k} ${x + 21 * k},${y - 18 * k}`, 5 * k);
/** Hills, a hedge line and pale grass. Origin: the middle of the line where the tent stands. */
export function meadow(g, { w = 2100, low = 500, seed = 1 } = {}) {
  const h = w / 2, hill = `M${-h},-92 C${-h * 0.7},-196 ${-h * 0.42},-186 ${-h * 0.1},-92 C${h * 0.12},-150 ${h * 0.52},-214 ${h},-104`; g.mask(hill + ` L${h},${low} L${-h},${low} Z`, { c: GROUND }).pen(hill, 7); g.pen(`M${-h * 0.1},-92 C${h * 0.04},-66 ${h * 0.14},-58 ${h * 0.3},-54`, 5);
  for (const [x, y, k] of [[-0.86, -148, 1], [-0.76, -164, 0.74], [0.66, -172, 0.8], [0.75, -164, 1.02]]) g.add(x * h, y, { k }, q => { const t = 'M-6,-24 C-40,-22 -46,-56 -26,-64 C-28,-92 14,-98 18,-76 C42,-74 42,-36 18,-30 C10,-20 0,-20 -6,-24 Z'; q.pen('M0,8 L0,-30', 7).solid(t, 6, { fill: '#dbe6d4' }); });
  for (let i = 0; i < 13; i++) { const a = Math.sin((i + seed) * 91.7) * 0.5 + 0.5, c = Math.sin((i + seed) * 47.3) * 0.5 + 0.5; tuft(g, (a * 2 - 1) * h * 0.94, 10 + c * 300, 0.7 + c * 0.55); }
  return g;
}

/** The camp: where things stand on it. y is the line under the tent, row the line of the pegs. */
export const CAMP = { y: 632, tx: -220, k: 0.92, row: 768, pk: 0.62, px: i => -780 + 150 * i, tag: 838, lie: [[566, 660, 82], [566, 758, 96], [566, 856, 86]] };
const shaftAt = (side, y) => [side * 40 * CAMP.pk, y - 134 * CAMP.pk];
/** One peg of the row, in the ground, with its rope. deep: [film seconds of the taps]. x is the middle of the camp, i the place in the row (8 is the ninth). Returns { peg, tagAt }. */
export function stake(b, x, i, { hit, z = 1, from = -EVER } = {}) {
  const M = CAMP, px = x + M.px(i), side = i < 4 ? -1 : 1, g = b.add(px, M.row, { k: M.pk, z: z + 0.2 }), peg = O.peg(g, { rope: false, side }); g.done().only(from);
  const top = [x + M.tx + lerp(-392, 392, Math.min(i, 7.6) / 7) * M.k, M.y - 172 * M.k], [sx, sy] = shaftAt(side, M.row), foot = d => [px + sx * 0.52, sy + d], line = (d, sag) => { const q = b.add(0, 0, { z: z + 0.1 }), [fx, fy] = foot(d); q.pen(`M${top} Q${(top[0] + fx) / 2},${(top[1] + fy) / 2 + sag} ${fx},${fy}`, 5.5, { taper: [0, 0] }); return q.done(); };
  if (hit !== undefined) { peg.hit(hit); line(0, 74).only(from, hit); line(12, 0).only(hit); } else { peg.shaft.base.y = 20; line(12, 0).only(from); }
  return { g, peg, x: px, tag: [px, M.tag] };
}
/** A mallet that goes along a row of heads. hits: [[film second, x, y]]. It comes from above, and goes there again. */
export function mallet(b, hits, { k = 0.62, z = 5, up = 0.34, turn = 58, hand = true } = {}) {
  const a = hits[0][0] - up, e = hits.at(-1)[0] + up, g = b.add(0, 0, { k, z }), h = O.hammer(g); if (hand) { const f = g.add(16, 46, { r: -20 }); P.hand(f, 'fist', { k: 1.9, sleeve: 620 }); } g.done().only(a, e); const near = T => { let i = 0; while (i < hits.length - 1 && T >= hits[i + 1][0]) i++; return i; };
  const place = T => { if (T < hits[0][0]) { const u = clamp((T - a) / up); return [lerp(hits[0][1] + 60, hits[0][1], u), lerp(hits[0][2] - 150, hits[0][2], u ** 3), turn * (1 - u ** 4)]; } const i = near(T), [t, x, y] = hits[i], n = hits[i + 1]; if (!n) { const u = clamp((T - t - 0.05) / (up - 0.05)); return [x + 70 * u, y - 210 * u * u, turn * Math.min(1, u * 2)]; } const u = clamp((T - t - 0.03) / (n[0] - t - 0.03)), s = Math.sin(Math.PI * u ** 0.85); return [lerp(x, n[1], u * u * (3 - 2 * u)), lerp(y, n[2], u) - 34 * s, turn * 0.72 * s ** 0.8]; };
  g.live = (T, s) => { const [x, y] = place(T); s.x = x + 270 * k; s.y = y - 62 * k; }; h.arm.live = (T, s) => { s.r = place(T)[2]; }; h.arm.only(a, e); return g;
}
/** A small flag on a stick. Origin: where the stick goes into the ground; 170 high. */
export function flag(g, text, { c = HAY, h = 170, w = 118 } = {}) { g.pen(`M0,10 L0,${-h}`, 8, { taper: [0, 0] }); const f = g.add(2, -h + 4); f.solid(`M0,0 C${w * 0.3},-10 ${w * 0.62},12 ${w},2 L${w - 4},66 C${w * 0.6},76 ${w * 0.3},54 0,64 Z`, 6.5, { fill: c }); if (text) f.write(text, { x: w / 2, y: 51, size: 54, align: 'center', read: false }); return { g, cloth: f }; }

// ------------------------------------------------------------------ a total as a tower
/** Height of a booking on the wall: 10,800 is 494 high. */
export const UNIT = 0.0457;
/** Blocks on top of each other, one for each amount, from the bottom up. Origin: the middle of its foot. Returns the blocks; .h is the height, .foot the lower edge. */
export function tower(g, vals, { u = UNIT, w = 230, fill = () => SOFT, lw = 6 } = {}) { let y = 0; return vals.map((v, i) => { const h = v * u, q = g.add(0, -y, {}, n => n.solid(box(-w / 2, -h, w, h), lw, { fill: fill(i) })); q.h = h; q.foot = -y; y += h; return q; }); }
/** The line of the week before, right across. */
export const level = (g, x0, x1, y, w = 7) => dashes(g, `M${x0},${y} L${x1},${y}`, { w, c: '#7d8691', p: 38 });
/** A cloth over something as high as h: nobody can see what is in it. Origin: the middle of the foot. */
export function cloth(g, w = 250, h = 372) {
  const a = w / 2, z = a + 74, d = `M${-a},${-h + 14} C${-a + 4},${-h - 6} ${-a * 0.6},${-h - 8} 0,${-h - 5} C${a * 0.6},${-h - 8} ${a - 4},${-h - 6} ${a},${-h + 14} C${a + 8},${-h * 0.6} ${a + 20},${-h * 0.26} ${z},-6 Q${z - 26},26 ${z - 54},2 Q${z - 84},28 ${z - 116},4 Q${z - 150},30 ${z - 186},4 Q${z - 218},28 ${z - 250},3 Q${z - 280},28 ${z - 312},4 Q${z - 340},26 ${-z},-6 C${-a - 20},${-h * 0.26} ${-a - 8},${-h * 0.6} ${-a},${-h + 14} Z`;
  g.solid(d, 9, { fill: SOFT }); for (const [x0, x1, y] of [[-0.72, -1.08, 0.74], [-0.3, -0.42, 0.62], [0.22, 0.3, 0.7], [0.66, 1.02, 0.78]]) g.pen(`M${a * x0},${-h * y} C${a * x0},${-h * 0.5} ${a * x1},${-h * 0.3} ${a * x1},-14`, 5, { taper: [1.6, 0.6] }); return g;
}

// ------------------------------------------------------------------ one sentence, seen as a balloon
const BALLOON = 'M-36,-25 C-36,-34 -30,-38 -21,-38 L23,-38 C33,-38 38,-32 38,-23 L37,4 C37,13 31,18 22,18 L-7,18 L-25,35 L-20,18 C-31,18 -36,12 -36,3 Z';
/** An answer with a calm face, small enough to be there two hundred times. 74 wide, 73 high. */
export const calm = (g, { fill = 'paper', w = 5 } = {}) => g.solid(BALLOON, w, { fill }).dot(-10, -19, 4.3).dot(13, -19, 4.3).pen('M-9,-4 C-3,3 7,3 13,-4', 4.2);
/** The same balloon, large, with its number. Origin: the middle; 660 wide, 460 high without the tail. */
export function says(g, text, { fill = SOFT, pen = 'blue', size = 168 } = {}) {
  g.solid('M-330,-150 C-330,-206 -296,-230 -240,-230 L246,-232 C304,-232 332,-200 332,-146 L330,150 C330,206 298,230 242,230 L-120,230 L-232,342 L-210,230 L-242,230 C-300,230 -330,202 -330,148 Z', 10, { fill }); const e = P.eyes(g, 0, -108, { r: 33, gap: 128, w: 7 }); g.pen('M-58,-22 C-24,16 24,16 58,-22', 11); g.word = g.write(text, { x: 0, y: 168, size, align: 'center', pen }); return e;
}

// ------------------------------------------------------------------ the car
/** An open car that drives to the right. Origin: the road under its middle; 780 wide. word: what stands on its door. Whoever rides goes into .seats: the driver at (74, -150), the passenger at (-146, -176).
 *  Returns { seats, wheels, body }. roll(from, to) turns the wheels and makes it bounce. */
export function car(g, { word = 'Why?' } = {}) {
  const all = g.add(), far = all.add(), seats = all.add(), body = all.add(), W = [-232, 232]; far.solid(round(-258, -312, 58, 170, 24), 8, { fill: '#a9c3ee' }).solid(round(-28, -306, 54, 160, 24), 8, { fill: '#a9c3ee' });
  body.solid('M-388,-104 C-396,-134 -394,-168 -382,-190 C-372,-206 -350,-212 -322,-214 L196,-214 C264,-214 320,-204 358,-184 C386,-168 396,-136 392,-104 C391,-90 382,-82 368,-82 L-366,-82 C-380,-82 -386,-90 -388,-104 Z', 10, { fill: BLUE });
  body.pen('M-374,-186 C-200,-178 180,-178 366,-176', 5).pen('M-70,-212 L-70,-100 M144,-212 L144,-126', 5.5).solid(round(-58, -174, 40, 12, 6), 4.5); for (const s of W) body.solid(`M${s - 86},-80 C${s - 86},-138 ${s - 44},-166 ${s},-166 C${s + 44},-166 ${s + 86},-138 ${s + 86},-80 Z`, 7, { fill: '#2b2f36' }); body.solid(disc(376, -152, 13, 21), 6.5, { fill: '#ffe45c' }).solid(box(-396, -162, 14, 30), 5.5, { fill: ROSE }); body.solid(round(350, -108, 60, 18, 8), 6.5, { fill: ASH }).solid(round(-410, -108, 56, 18, 8), 6.5, { fill: ASH });
  if (word) body.write(word, { x: 38, y: -103, size: 84, align: 'center', pen: 'white', w: 10.5, read: false }); const glass = all.add(); glass.solid('M198,-212 L146,-336 L128,-330 L176,-212 Z', 7, { fill: '#e6eefb' }); glass.pen('M160,-250 C146,-268 132,-238 144,-222 C150,-214 160,-220 162,-232', 8);
  const wheels = W.map(s => { const q = g.add(s, -62); q.solid(disc(0, 0, 62), 9, { fill: '#3a4048' }).solid(disc(0, 0, 30), 6, { fill: ASH }).pen('M-24,0 L24,0 M0,-24 L0,24', 5); return q; });
  return { g, all, seats, body, wheels, roll: (a, z, amp = 5) => { for (const w of wheels) stir(w, a, z, (t, s) => { s.r += t * 420; }); stir(all, a, z, (t, s) => { const q = a + t; s.y += amp * (0.7 * Math.sin(q * 9.3) + 0.5 * Math.sin(q * 14.1)); s.r += 0.42 * Math.sin(q * 7.4); }); } };
}
/** A road that runs away to the left while the car stays in the picture. Origin: the middle of the road's upper edge. */
export function road(g, a, z, { w = 2000, v = 820 } = {}) {
  g.mask(box(-w / 2, 0, w, 420), { c: '#d9dde2' }).pen(`M${-w / 2},0 L${w / 2},0`, 10, { taper: [0, 0] }); const run = g.add(); for (let i = -1; i < 9; i++) run.solid(box(-w / 2 + i * 300, 62, 150, 17), 5); run.calm = true; run.live = (T, s) => { s.x -= ((clamp(T, a, z) - a) * v) % 300; }; P.awake(run, a, z);
  const back = g.add(); for (let i = 0; i < 9; i++) { const x = -w / 2 + i * 330; if (i % 3 === 1) back.add(x, -4, { k: 1.5 }, q => { const t = 'M-6,-24 C-40,-22 -46,-56 -26,-64 C-28,-92 14,-98 18,-76 C42,-74 42,-36 18,-30 C10,-20 0,-20 -6,-24 Z'; q.pen('M0,4 L0,-30', 6).solid(t, 5, { fill: '#dbe6d4' }); }); else tuft(back, x, -3, 1.25); } back.calm = true; back.live = (T, s) => { s.x -= ((clamp(T, a, z) - a) * v * 0.42) % 990; }; P.awake(back, a, z); return g;
}

// ------------------------------------------------------------------ tables, reports, days
/** A small table, for a wall of forty: 166 by 112, origin in the middle. text: the total it came to. */
export function mini(g, { text, fill = 'paper' } = {}) {
  g.solid(rect(166, 112), 5.5, { fill }).mask(box(-81, -54, 163, 24), { c: ASH }).pen('M-82,-30 L82,-30', 4.5); if (text) g.write(text, { x: 0, y: 32, size: 56, align: 'center', pen: 'blue', w: 6.4, read: false }); else { g.pen('M-30,-54 L-30,54 M34,-54 L34,54', 3.6); for (const y of [-10, 12, 34]) g.pen(`M-70,${y} L-42,${y}`, 6, { c: 'blue' }).pen(`M-18,${y} L20,${y} M46,${y} L70,${y}`, 5, { c: 'grey' }); } return g;
}
/** A letter, and the seven days under their slots, as in lecture 5.3: eight letters on Monday, seven, nine, two, and then nothing. Origin: the middle of Thursday, on the mat. */
export const letter = g => g.solid(rect(150, 96), 6).pen('M-72,-44 L-8,10 C-3,14 3,14 8,10 L72,-44', 4.8);
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], CAME = [8, 7, 9, 2, 0, 0, 0];
export function flap(g, w = 176, h = 58) { const s = w / 176; g.solid(round(-w / 2 - 16 * s, -h / 2 - 16 * s, w + 32 * s, h + 32 * s, 12 * s), 7, { fill: ASH }); g.add().mask(box(-w / 2, -h / 2, w, h), { c: DARK }).pen(box(-w / 2, -h / 2, w, h), 5.5); g.add(0, -h / 2).solid(box(-w / 2 + 3, 2, w - 6, h - 4), 6, { fill: '#c3ccd8' }).pen(`M${-w * 0.16},${h * 0.62} L${w * 0.16},${h * 0.62}`, 6); return g; }
/** times: for each day the second at which its letters fall. Returns { x }. */
export function post(g, times, { pitch = 252, y0 = -480 } = {}) {
  const X = i => (i - 3) * pitch; for (let i = 0; i < 7; i++) { g.add(X(i), 0).solid('M-104,0 L104,0 L122,34 L-122,34 Z', 6.5, { fill: '#c9cfd6' }).pen('M-88,17 L92,17', 4, { c: 'white' }); flap(g.add(X(i), y0, { k: 1.06 })); g.write(DAYS[i], { x: X(i), y: y0 - 76, size: 72, align: 'center' }); }
  for (let i = 0; i < 7; i++) for (let j = 0; j < CAME[i]; j++) { const q = g.add(X(i) + ((j * 7 + i * 3) % 5 - 2) * 5, -34 - j * 27, { k: 0.94, r: ((j * 5 + i) % 7 - 3) * 1.3 }); letter(q); P.drop(q, times[i] + j * 0.034, { from: 300 - j * 20, dur: 0.13 }); }
  return { x: X };
}

// ------------------------------------------------------------------ odds and ends
/** A wire basket with nothing in it. Origin: middle of its foot; 270 wide, 320 high. */
export function basket(g) { const a = 134, z = 96, h = 306, side = u => [lerp(-z, -a, u), lerp(z, a, u), -h * u]; g.solid(`M${-a},${-h} L${-z},0 L${z},0 L${a},${-h} Z`, 7); for (const s of [-1, 1]) for (let i = -3; i < 7; i++) { const p = []; for (let j = 0; j <= 10; j++) { const u = j / 10, [l, r, y] = side(u), f = s * (u - 0.5) * 0.9 + i / 5 + 0.05; if (f >= 0 && f <= 1) p.push([lerp(l, r, f), y]); } if (p.length > 1) g.pen(p, 3.8, { taper: [0, 0] }); } g.add().solid(disc(0, -h, a + 4, 20), 7.5, { fill: ASH }).pen(disc(0, -h + 2, a - 14, 12), 4.5); g.add().pen(`M${-z - 4},0 C-40,10 40,10 ${z + 4},0`, 9); return g; }
/** A moth. Origin: its body. It flies while it is there: give .only() to the group and to its two wings. */
export function moth(g, a, z) { for (const s of [-1, 1]) { const w = g.add(); w.base.sx = s; w.solid('M1,2 C2,-16 18,-24 23,-13 C27,-3 13,6 1,4 Z', 3.4).solid('M1,3 C10,2 17,8 12,14 C8,18 2,12 1,6 Z', 3); w.live = (T, q) => { q.sx *= 0.35 + 0.65 * Math.abs(Math.sin(T * 13)); }; w.only(a, z); } g.add().pen('M0,-8 L0,10', 5.5).pen('M0,-7 L-6,-15 M0,-7 L6,-15', 2.4); return g; }
/** The tent from the side: its pretty front looks to the left. Origin: middle of the ground; 1000 wide with the porch, 470 high. */
export function sideTent(g) {
  const sky = g.add(), porch = g.add(), wall = g.add(), roof = g.add(), top = -206; for (const x of [-486, -376]) porch.solid(box(x - 7, -168, 14, 168), 6); porch.solid('M-352,-226 L-524,-186 L-524,-150 L-352,-176 Z', 8).felt('M-352,-226 L-524,-186 L-524,-150 L-352,-176 Z', 'hl', { gap: 20 });
  wall.solid(box(-356, top, 690, -top), 8); for (const x of [-250, -110, 30, 170]) { const d = `M${x - 40},-52 L${x - 40},-112 C${x - 40},-162 ${x + 40},-162 ${x + 40},-112 L${x + 40},-52 Z`; wall.pen(d, 5.5).hatch(d, { a: 60, gap: 21, w: 2.8, skip: 0.3 }).pen(`M${x},-52 L${x},-148 M${x - 40},-96 L${x + 40},-96`, 4); }
  const R = `M-392,${top} C-300,-262 -238,-330 -212,-446 C-184,-372 -120,-342 -12,-342 C96,-342 160,-372 190,-446 C216,-330 278,-262 370,${top} Z`; roof.solid(R, 9); for (const d of [`M-212,-446 C-222,-340 -262,-262 -300,${top} L-212,${top} C-206,-280 -206,-360 -212,-446 Z`, `M-150,-372 C-140,-300 -130,-250 -124,${top} L-40,${top} L-46,-342 C-92,-344 -124,-352 -150,-372 Z`, `M128,-372 C118,-300 108,-250 102,${top} L18,${top} L24,-342 C70,-344 102,-352 128,-372 Z`, `M190,-446 C200,-340 240,-262 278,${top} L190,${top} C184,-280 184,-360 190,-446 Z`]) roof.felt(d, 'blue', { gap: 18 }).pen(d, 4.5);
  let v = `M-398,${top - 4} L376,${top - 4} L376,${top + 18}`; for (let i = 0; i < 17; i++) v += ` Q${376 - 45.5 * (i + 0.5)},${top + 48} ${376 - 45.5 * (i + 1)},${top + 18}`; roof.add().solid(v + ' Z', 6.5); for (const [x, y] of [[-212, -446], [190, -446]]) sky.pen(`M${x},${y + 8} L${x},${y - 62}`, 7).solid(`M${x},${y - 62} C${x - 20},${y - 70} ${x - 40},${y - 54} ${x - 62},${y - 50} C${x - 40},${y - 44} ${x - 20},${y - 30} ${x},${y - 34} Z`, 5, { fill: '#ffe45c' });
  g.add().pen(`M368,${top + 10} L470,-18 M330,${top + 16} L424,-14`, 5.5); return g;
}

// ------------------------------------------------------------------ who writes, who looks
/** The arm of the blue bubble while it writes: a line from its shoulder to its hand, and a pen in it. S: the shoulder; at(T): where the tip of the pen is. It moves from a to z. */
export function penArm(b, S, at, a, z, { w = 23, hand = 38, z: lay = 3, k = 0.52, r = 152, grip = 330, bend = 0.2 } = {}) {
  const q = r * Math.PI / 180, dx = Math.cos(q) * grip * k, dy = Math.sin(q) * grip * k, hold = T => { const [x, y] = at(T); return [x + dx, y + dy]; }, zone = [S[0] - 900, -200, S[0] + 1400, 1300], arm = b.add(0, 0, { z: lay }), pen = b.add(0, 0, { z: lay + 0.1, k, r }), top = b.add(0, 0, { z: lay + 0.2 });
  K.live(arm, (c, T) => { const [x, y] = hold(T), d = x > S[0] ? 1 : -1; c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = DARK; c.beginPath(); c.moveTo(...S); c.quadraticCurveTo((S[0] + x) / 2 + (y - S[1]) * bend * d, (S[1] + y) / 2 + Math.abs(x - S[0]) * bend, x, y); c.stroke(); }, zone); A.marker(pen, { text: '' }); pen.live = (T, s) => { [s.x, s.y] = at(T); };
  K.live(top, (c, T) => { const [x, y] = hold(T); c.beginPath(); c.arc(x, y, hand, 0, 7); c.fillStyle = '#fdfdfc'; c.fill(); c.lineWidth = w * 0.6; c.strokeStyle = DARK; c.stroke(); }, zone); for (const g of [arm, pen, top]) { g.done(); P.awake(g, a, z); } return { arm, pen, top };
}
/** One large eye, open or shut. Origin: its middle; 300 wide. */
export function bigEye(g, open = true) {
  if (!open) { g.pen('M-150,-18 C-92,72 92,72 150,-18', 13).pen('M-112,26 L-142,66 M-42,50 L-54,98 M42,50 L54,98 M112,26 L142,66', 9); return g; }
  g.solid('M-150,0 C-90,-108 90,-108 150,0 C90,94 -90,94 -150,0 Z', 12).pen('M-104,-66 L-132,-104 M-36,-86 L-46,-132 M36,-86 L46,-132 M104,-66 L132,-104', 9); g.ball = g.add(0, 12); g.ball.solid(disc(0, 0, 50), 9, { fill: BLUE }).dot(0, 0, 24).dot(14, -16, 8, 'white'); return g;
}
/** A flip chart. Origin: the middle of its sheet; w by h. */
export function chart(g, w = 700, h = 440, legs = 460) { if (legs) g.pen(`M${-w * 0.3},${h / 2} L${-w * 0.42},${h / 2 + legs} M${w * 0.3},${h / 2} L${w * 0.42},${h / 2 + legs}`, 15); g.solid(rect(w, h), 11).solid(box(-w / 2 - 16, -h / 2 - 26, w + 32, 42), 9, { fill: '#c9cfd6' }); return g; }
/** The keys of a plain calculator for a telephone of our own: [what stands on the key, is it a number]. */
export const KEYS = ['7', '8', '9', '\u00f7', '4', '5', '6', '\u00d7', '1', '2', '3', '\u2212', '0', '00', '=', '+'];
/** A number that rides along: a box with a calm face. Origin: the middle of its lower edge. Returns the eyes. */
export function passenger(g, text, size = 60) { const q = g.add(), H = size * 2.5; K.crate(q, text, { size, h: H, pad: 0.5 }); q.words.base.y = -size * 0.63; const e = P.eyes(q, 0, -H * 0.8, { r: size * 0.2, gap: size * 0.62, w: 7 }), m = size * 0.26; q.add(0, -H * 0.612).pen(`M${-m},-5 C${-m * 0.4},9 ${m * 0.4},9 ${m},-5`, 7); return e; }
/** One more finger for a fist of K.arm: now it points. */
export const pointing = h => { h.add(0, 0, {}, q => q.mask('M-21,-36 L-17,-90 C-15,-103 -3,-103 -2,-90 L0,-36 Z').pen('M-21,-38 L-17,-90 C-15,-103 -3,-103 -2,-90 L0,-42', 6)); return h; };
