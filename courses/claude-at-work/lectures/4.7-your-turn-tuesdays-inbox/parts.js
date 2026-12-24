// Drawings of lecture 4.7, "Your turn: Tuesday's inbox": the four mousetraps and what lies on them, the slice of cake on the banknotes
// with a page of notes under it, Pete's garage, the parcel in a hurry, the torn ticket, the chair that turns round, the staircase.
//   import * as D from './parts.js';
// Everything of lecture 4.6 comes with it (the mat under the letter box, hands, the telephone, the chat on two legs).
// Envelope, garage and calendar leaf look as in 3.1, the scissors as in 3.3, the four trays as in 4.4.
// "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { flatten } from 'kit/looks/marker.js';
import * as D from '../4.6-three-hard-replies/parts.js';
export * from '../4.6-three-hard-replies/parts.js';

const { A, C, O, P, hand, lerp, dice, EVER, SEAT, BLUE, YELLOW, PALE, ICE, WOOD, METAL, DARK, disc, box, round, both, fit, stir, cut, press, turns, eyes } = D;
export const STRONG = '#1d62c9', SPONGE = '#ffefb0', CREAM = '#fff6dd', RUBBER = '#3a4150';

// ------------------------------------------------------------------ things that the course has shown before
/** An envelope with its number, as in lecture 3.1. Origin: centre; 340 by 220. */
export const num = (g, n, { w = 8, px = 80, fill } = {}) => { g.solid(C.rect(340, 220), w, fill ? { fill } : {}); g.add().pen('M-166,-104 L-12,22 C-5,28 5,28 12,22 L166,-104', w * 0.85); if (n) g.add().write(String(n), { x: -142, y: 88, size: px, read: false }); return g; };
/** A leaf of the calendar, as in 3.1 and 10.4. Origin: centre; 640 by 720. */
export const day = (g, month, n, name, { rings = true, w = 11 } = {}) => { const H = 'M-318,-356 L320,-354 L320,-236 L-320,-236 Z'; g.solid(C.rect(640, 720), w).felt(H, 'blue', { gap: 24, a: -8 }).pen('M-320,-234 L320,-234', w * 0.64); g.write(month, { x: 0, y: -262, size: 84, align: 'center', pen: 'white', read: false }); g.write(n, { x: 0, y: 116, size: n.length > 1 ? 330 : 380, align: 'center', read: false }); g.write(name, { x: 0, y: 290, size: 128, align: 'center', face: 'note', read: false }); if (rings) for (const x of [-200, 0, 200]) g.add().pen(`M${x},-330 C${x - 34},-350 ${x - 34},-432 ${x},-436 C${x + 32},-432 ${x + 28},-372 ${x + 8},-352`, w * 1.2); return g; };
/** One of the four trays, as in 4.4: 420 wide, 170 high. at: when the word is written on it. What stands in it goes on the board between z - 0.4 and z + 0.4. */
export const trayAt = (b, x, y, word, { k = 1, z = 1, w = 420, h = 170, size = 104, at } = {}) => {
  const rear = b.add(x, y, { k, z: z - 0.4 }), g = b.add(x, y, { k, z: z + 0.4 }); rear.solid(`M${-w / 2 + 6},${-h} L${-w / 2 + 40},${-h - 54} L${w / 2 - 40},${-h - 54} L${w / 2 - 6},${-h} Z`, 8, { fill: '#8a6a3f' }); g.solid(`M${-w / 2 + 24},0 L${-w / 2},${-h} L${w / 2},${-h} L${w / 2 - 24},0 Z`, 9, { fill: WOOD });
  const two = String(word).includes('\n'), ph = h - (two ? 32 : 46), s2 = Math.min(size * 0.62, ph * 0.45), pl = g.add(0, -h / 2); pl.solid(C.rect(w - 74, ph), 6); const t = pl.write(word, { x: 0, y: two ? -s2 * 0.16 : size * 0.3, size: two ? s2 : size, align: 'center', face: 'note', line: 0.94, read: false }); fit(t, w - 104); if (at !== undefined) t.draw(at, 0.3, { hands: 1 }); rear.done(); g.done(); return { rear, g, both: [rear, g] };
};
/** Scissors, as in 3.3. Origin: the rivet; the blades point right, 236 long. cut(at): the blades meet at that moment. */
export function scissors(g, open = 19) {
  const half = s => { const h = g.add(0, 0, { r: -s * open }); h.add().solid(`M-20,${-s * 13} L30,${-s * 17} C110,${-s * 14} 190,${-s * 8} 236,${s} L238,${s * 4} L-18,${s * 12} Z`, 6, { fill: '#e6eaee' }); h.add().solid(`M-14,${-s * 12} C-60,${-s * 8} -96,${s * 8} -124,${s * 34} L-104,${s * 56} C-80,${s * 34} -50,${s * 16} -10,${s * 12} Z`, 6, { fill: BLUE }); const o = h.add(-166, s * 66, { r: s * -26 }); o.solid(disc(0, 0, 62, 46), 6, { fill: BLUE }); o.add().solid(disc(0, 0, 38, 24), 5.5); return h; };
  const a = half(-1), b = half(1); g.add().solid(disc(0, 0, 10), 5).dot(0, 0, 3); const S = { cut: (at, dur = 0.13) => { a.move(at - dur, { r: 1 }, dur, 'in').move(at + 0.05, { r: open }, 0.16, 'out'); b.move(at - dur, { r: -1 }, dur, 'in').move(at + 0.05, { r: -open }, 0.16, 'out'); return S; } }; return S;
}
/** Pete's garage, as in 3.1: open, with a lift and a lamp. Origin: middle of the ground; 740 wide, 590 high. */
export function garage(g) {
  g.solid('M-370,0 L-370,-500 L0,-590 L370,-500 L370,0 Z', 10); g.solid('M-270,0 L-270,-400 L270,-400 L270,0 Z', 7).hatch('M-268,0 L-268,-398 L268,-398 L268,0 Z', { a: 90, gap: 40, w: 3, c: 'grey' }); g.write('garage', { x: 0, y: -440, size: 92, align: 'center', read: false }); const lamp = g.add(0, -398); lamp.pen('M0,0 L0,68', 6).oval(0, 92, 26, 24, 6);
  g.add().solid('M-210,-24 L210,-24 L240,0 L-240,0 Z', 7).felt('M-210,-24 L210,-24 L240,0 L-240,0 Z', 'hl', { gap: 14 }); return { lamp };
}
/** Your van, small, for counting. Origin: road, middle; it looks to the left; 178 wide, 112 high. */
export function van(g, { w = 6 } = {}) {
  g.solid('M-86,-18 L-85,-50 C-80,-60 -66,-62 -58,-82 C-54,-94 -46,-98 -36,-98 L78,-98 C86,-98 88,-94 88,-86 L88,-18 Z', w); g.add().felt('M-14,-66 L84,-66 L84,-40 L-14,-40 Z', 'blue', { gap: 9, slop: 1 }); g.add().solid('M-68,-56 C-60,-64 -54,-84 -46,-86 L-24,-86 L-24,-56 Z', w * 0.75, { fill: ICE }).pen('M-36,-108 L82,-108', w); for (const x of [-50, 52]) g.add(x, -15).solid(disc(0, 0, 18), w, { fill: RUBBER }).dot(0, 0, 6, 'white'); return g;
}

// ------------------------------------------------------------------ the traps
/** A mousetrap on the floor. Origin: middle of its front edge; 400 wide, 210 deep. The bait stands on .bait (y 0 is the brass plate). snap(at): the bar comes over. t: how thick the lines are, for a trap that is drawn large. */
export function trap(g, { t = 1 } = {}) {
  g.solid('M-196,-20 L-158,-204 L158,-204 L196,-20 Z', 8 * t, { fill: WOOD }).solid('M-196,-20 L196,-20 L196,8 L-196,8 Z', 7 * t, { fill: '#d6b884' }).pen('M-158,-50 C-130,-56 -112,-46 -92,-52 M-138,-168 C-116,-174 -104,-164 -84,-170 M100,-40 C122,-46 136,-36 160,-42', 3.6 * t);
  const back = g.add(0, -122); back.pen('M-112,2 L-102,-70 L102,-70 L112,2', 9.5 * t, { taper: [0, 0] }); g.add().pen('M0,-190 L0,-66', 4.5 * t); const c = g.add(0, -122); for (let i = -4; i < 5; i++) c.oval(i * 20, 0, 10, 17, 5.5 * t); c.pen('M-118,3 L-92,3 M92,3 L118,3', 8 * t);
  g.add(0, -58).solid(disc(0, 0, 60, 19), 6 * t, { fill: YELLOW }); const bait = g.add(0, -56), front = press(g, 0, -122, 0.6); front.in.pen('M-112,0 L-126,-88 L126,-88 L112,0', 12 * t, { taper: [0, 0] }); front.o.only(EVER);
  const X = { bait, back, front, snap: (at, v = -1) => { back.only(-EVER, at); front.o.only(at); front.to(at, v, 0.07, 'power2.in'); return X; } }; return X;
}
/** A small blue flag: this one has been found. Origin: its foot; 190 high. */
export const flag = (g, { h = 190 } = {}) => { g.pen(`M0,0 L0,${-h}`, 9, { taper: [0, 0] }); const q = g.add(2, -h + 4); q.solid('M0,0 C34,-12 62,12 116,0 L102,36 L116,74 C66,84 34,60 0,72 Z', 6.5, { fill: STRONG }); q.add().pen('M34,34 L50,52 L80,18', 10, { c: 'white' }); q.live = (T, s) => { s.sx *= 0.93 + 0.07 * Math.sin(T * 5.3 + h); }; return g; };
/** A signpost that says a word and points to the right. Origin: its foot; h high, 480 wide. */
export const signpost = (g, word = 'tomorrow', { h = 330, post = true } = {}) => { if (post) g.solid(box(-13, -h, 26, h), 7, { fill: WOOD }); const a = g.add(0, -h + 74); a.solid('M-150,-60 L230,-62 L296,0 L230,62 L-150,60 Z', 9); a.word = fit(a.write(word, { x: 48, y: 28, size: 106, align: 'center', pen: 'blue', face: 'note', w: 9.6 }), 348); for (const x of [-126]) a.dot(x, 0, 6); g.arm = a; return g; };
/** The parcel with the good news. Origin: the floor between its feet; 440 wide, 420 high with its bow. run(from, to): it hurries. */
export function parcel(g, { legs = true, tag = 'Good news!', w = 440, h = 280 } = {}) {
  const L = legs ? [-1, 1].map(s => g.add(s * 92, -78, {}, q => q.pen('M0,-6 L2,66 L34,70', 11))) : [], bob = g.add(0, legs ? -78 : 0); bob.solid(box(-w / 2, -h, w, h), 9, { fill: WOOD }); bob.add().solid(box(-34, -h, 68, h), 6.5, { fill: SEAT }).solid(box(-w / 2, -h * 0.62, w, 62), 6.5, { fill: SEAT });
  const bow = bob.add(0, -h + 4); both('M0,0 C-26,-74 -120,-104 -136,-52 C-146,-6 -56,12 0,0 Z', d => bow.solid(d, 7, { fill: SEAT })); both('M-26,-22 C-50,-52 -84,-62 -108,-46', d => bow.pen(d, 5)); bow.add().solid(disc(0, -6, 26, 21), 7, { fill: BLUE });
  let t; if (tag) { t = bob.add(w * 0.3, -h * 0.5, { r: 6 }); t.pen('M0,0 C-14,-44 -50,-58 -86,-70', 4.5).solid('M-30,0 L30,0 L184,26 L184,128 L-184,128 L-184,26 Z', 7.5); fit(t.write(tag, { x: 0, y: 102, size: 84, align: 'center', pen: 'blue', face: 'note', w: 8 }), 330); }
  const run = (a, z) => { L.forEach((l, i) => stir(l, a, z, (u, s) => { s.r += 34 * Math.sin(u * 20 + i * Math.PI); })); stir(bob, a, z, (u, s) => { s.y -= 13 * Math.abs(Math.sin(u * 20)); s.r += 1.6 * Math.sin(u * 20); }); return P; }, P = { bob, bow, tag: t, legs: L, run }; return P;
}
/** The coat stand that looks like Ines: a grey mop, her glasses, her vest on a hanger. Origin: the floor; 640 high, 330 wide. foot: false leaves out its feet. */
export function mop(g, { foot = true } = {}) {
  if (foot) g.add().solid('M-104,0 C-100,-26 -30,-34 -14,-44 L14,-44 C30,-34 100,-26 104,0 Z', 8, { fill: '#8a6a3f' }); g.add().solid(box(-13, -520, 26, 486), 7, { fill: WOOD }); g.add().pen('M0,-392 C-46,-388 -110,-356 -146,-328 M0,-392 C46,-388 110,-356 146,-328', 11, { taper: [0, 0] });
  const V = 'M-52,-398 C-84,-386 -124,-372 -156,-346 C-176,-292 -170,-196 -162,-128 L-40,-122 C-34,-200 -26,-300 -52,-398 Z', v = g.add(); both(V, d => v.solid(d, 8).felt(d, 'blue', { gap: 19 })); for (const y of [-326, -272, -218, -166]) both(`M-160,${y} C-126,${y + 12} -78,${y + 12} -40,${y + 3}`, d => v.pen(d, 5)); both('M-52,-398 C-30,-372 -20,-340 -18,-306 L-44,-320 Z', d => v.solid(d, 6));
  const m = g.add(0, -520), r = dice(5); m.solid('M-26,-6 L26,-6 L38,28 L-38,28 Z', 6, { fill: BLUE }); const back = m.add(); for (let i = 0; i < 17; i++) { const u = (i - 8) / 8, x = u * 96, y = 118 - 46 * Math.abs(u) + r(-10, 10); back.pen(`M${u * 14},-8 C${u * 60},${-58 + 18 * Math.abs(u)} ${x * 1.16},${-6 + r(-6, 6)} ${x},${y}`, 19, { c: 'ink' }).pen(`M${u * 14},-8 C${u * 60},${-58 + 18 * Math.abs(u)} ${x * 1.16},${-6 + r(-6, 6)} ${x},${y - 3}`, 10, { c: '#aab2bb' }); }
  const gl = m.add(0, 40); both('M-74,-26 C-78,-44 -20,-48 -12,-30 C-6,-6 -20,12 -42,12 C-64,12 -72,-4 -74,-26 Z', d => gl.solid(d, 8)); gl.pen('M-13,-26 C-5,-34 5,-34 13,-26', 8); return { hair: m, glasses: gl, vest: v };
}
/** The same thing from behind, in a big chair, and then from the front. Origin: the floor; 480 wide, 830 high. turn(at): the chair swings round. turned: it shows its front from the start. */
export function chair(g, { turned = false } = {}) {
  const all = g.add(), stem = all.add(); stem.solid(box(-15, -170, 30, 130), 7, { fill: METAL }).pen('M0,-44 L-128,-8 M0,-44 L128,-8 M0,-44 L-44,2 M0,-44 L44,2', 13); for (const [x, y] of [[-132, 2], [132, 2], [-46, 10], [46, 10]]) stem.solid(disc(x, y, 15), 6, { fill: DARK });
  const turn = all.add(), rear = turn.add(), fore = turn.add();
  // from behind: grey hair, the arms of a pair of glasses, shoulders in a blue vest
  { const q = rear.add(0, -420, { k: 2.05 }), h = 'M-58,-58 C-80,-80 -90,-118 -80,-147 C-68,-184 -32,-198 2,-197 C44,-196 78,-178 84,-144 C90,-112 80,-80 60,-58 C36,-42 -36,-42 -58,-58 Z', d = 'M-30,-126 C-52,-116 -74,-112 -82,-90 C-88,-62 -86,-24 -86,30 L86,30 C86,-24 88,-62 82,-90 C74,-112 52,-116 30,-126 Z'; q.solid(d, 6).felt(d, 'blue', { gap: 13 }).pen('M-22,-120 C-10,-112 10,-112 22,-120', 5); q.add().solid('M-26,-122 L-24,-60 L24,-60 L26,-122 Z', 5.5); const s = q.add(); s.solid(h, 5).felt(h, 'grey', { gap: 11, a: -30, slop: 3 }).pen('M-40,-60 C-50,-86 -50,-120 -36,-150 M0,-50 C-4,-90 0,-130 6,-160 M40,-60 C52,-88 52,-120 44,-150', 3.6); both('M-79,-128 C-78,-150 -70,-172 -54,-186', w => s.pen(w, 5)); both('M-62,-54 L-62,-50', w => s.pen(w, 7, { c: 'blue' })); rear.head = q; }
  rear.add().solid(round(-196, -560, 392, 372, 62), 10, { fill: RUBBER }).pen('M-196,-300 L196,-302', 5, { c: 'grey' }); both('M-196,-330 L-238,-330 L-238,-232 L-196,-232', w => rear.pen(w, 11));
  fore.add().solid(round(-196, -560, 392, 372, 62), 10, { fill: RUBBER }); const m = mop(fore.add(0, -128, { k: 0.98 }), { foot: false }); fore.add().solid(round(-206, -236, 412, 74, 34), 9, { fill: '#59626f' }); both('M-196,-330 L-238,-330 L-238,-222 L-196,-222', w => fore.pen(w, 11)); const show = turns({ rear, fore }, turned ? 'fore' : 'rear');
  return { all, rear, fore, mop: m, turn: (at, dur = 0.42) => { turn.move(at, { sx: 0.04 }, dur * 0.45, 'in').move(at + dur * 0.45, { sx: 1 }, dur * 0.75, 'snap'); show(at + dur * 0.45, 'fore'); } };
}

// ------------------------------------------------------------------ the picture to remember
/** A stack of banknotes with a paper band. Origin: middle of its foot in front; 740 wide, 152 high. */
export function money(g, { band = '2,400', n = 7 } = {}) {
  const S = 'M330,0 L412,-64 L412,-150 L330,-86 Z', r = dice(4); g.solid(S, 7, { fill: '#e3ebf7' }); for (let i = 1; i < n; i++) g.pen(`M332,${-i * 12.3} L410,${-64 - i * 12.3}`, 3.6); for (let i = 0; i < n; i++) { const e = r(-5, 5); g.solid(`M${-330 + e},${-i * 12.3} L${330 + e * 0.4},${-i * 12.3} L${330 + e * 0.4},${-(i + 1) * 12.3} L${-330 + e},${-(i + 1) * 12.3} Z`, 4.6); }
  const t = g.add(); t.solid('M-330,-86 L-248,-150 L412,-150 L330,-86 Z', 8, { fill: '#dbe7f8' }).pen('M-290,-94 L-226,-142 L370,-142 L308,-94 Z', 4, { c: 'blue' }).pen(disc(262, -118, 44, 17), 4, { c: 'blue' }).pen(disc(-190, -118, 40, 16), 4, { c: 'blue' });
  const q = g.add(); q.solid('M-124,-88 L-42,-150 L124,-150 L42,-88 Z', 6.5).solid('M-124,-90 L42,-90 L42,3 L-124,3 Z', 7); if (band) fit(q.write(band, { x: -41, y: -22, size: 74, align: 'center', pen: 'blue', w: 8, read: false }), 146); return g;
}
/** A slice of wedding cake with a sugar rose. Origin: middle of its foot; 510 wide, 320 high. */
export function slice(g, { w = 8.5, rose = true } = {}) {
  g.solid('M-240,0 L190,0 L190,-206 L-240,-206 Z', w, { fill: SPONGE }); const l = g.add(); for (const y of [-138, -72]) l.solid(`M-239,${y} C-160,${y - 8} -60,${y + 6} 20,${y - 2} C80,${y - 8} 140,${y + 3} 189,${y - 1} L189,${y + 25} C130,${y + 33} 60,${y + 18} 0,${y + 27} C-80,${y + 35} -170,${y + 20} -239,${y + 28} Z`, w * 0.6); const c = g.add(); for (const [x, y] of [[-190, -20], [-120, -30], [-40, -16], [50, -30], [120, -18], [-150, -92], [-60, -100], [30, -92], [130, -98], [-210, -96]]) c.pen(`M${x},${y} L${x + 9},${y - 3}`, 5);
  g.add().solid('M190,0 L272,-62 L272,-266 L190,-206 Z', w).pen('M192,-132 C214,-112 246,-134 270,-190 M192,-62 C214,-44 246,-66 270,-122', w * 0.65, { c: 'blue' }); g.add().solid('M-240,-206 L190,-206 L272,-266 Z', w);
  g.add().solid('M-243,-210 L191,-210 L191,-178 C178,-150 156,-152 148,-178 C136,-194 116,-188 108,-164 C96,-144 74,-150 68,-176 C50,-194 30,-186 20,-168 C6,-148 -20,-152 -30,-178 C-50,-194 -74,-186 -84,-162 C-98,-146 -118,-154 -126,-180 C-144,-196 -166,-186 -176,-170 C-188,-154 -208,-158 -217,-176 C-226,-184 -234,-184 -243,-182 Z', w * 0.8);
  const r = g.add(128, -250); if (rose) { both('M-40,18 C-70,-4 -108,4 -118,22 C-96,44 -62,46 -34,32 Z', d => r.solid(d, w * 0.65, { fill: BLUE })); r.add().solid('M-54,0 C-62,-34 -30,-60 2,-56 C36,-60 62,-32 54,2 C52,34 24,48 0,46 C-26,48 -52,32 -54,0 Z', w * 0.75, { fill: ICE }).pen('M-32,4 C-38,-26 8,-42 26,-14 C38,12 2,28 -12,10 C-20,-4 2,-16 10,-4', w * 0.6).pen('M-50,14 C-34,34 -8,34 6,28 M52,10 C46,28 28,38 12,40', w * 0.6); } return { rose: r };
}
/** A plate seen from a chair. Origin: its middle; 1060 wide. */
export const plate = (g, { rx = 530, ry = 74 } = {}) => g.solid(disc(0, 8, rx, ry), 9).solid(disc(0, 0, rx, ry), 9).pen(disc(0, -4, rx * 0.8, ry * 0.68), 5, { c: 'grey' });
/** A fork. Origin: the tips of its tines; it points left; 440 long. */
export const fork = g => { for (const y of [-26, -9, 9, 26]) g.pen(`M0,${y} L78,${y * 0.95}`, 9, { taper: [0.3, 0] }); g.solid('M70,-34 C112,-36 126,-12 156,-9 L422,-15 C444,-15 444,15 422,15 L156,9 C126,12 112,36 70,34 Z', 7, { fill: METAL }); return g; };
/** A little crown: this one won. Origin: middle of its foot; 90 wide. */
export const crown = g => g.solid('M-38,0 L-46,-50 L-20,-26 L0,-62 L20,-26 L46,-50 L38,0 Z', 5.5, { fill: YELLOW }).pen('M-36,-10 L36,-10', 4);

// ------------------------------------------------------------------ people of this inbox
const trunk = (g, d, w = 7.5, fill) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all, fill ? { c: fill } : undefined).pen([L], w).pen([R], w); return all; };
const EARS = g => both('M-54,-86 C-72,-94 -78,-66 -65,-54 C-60,-50 -55,-53 -52,-58', d => g.solid(d, 6));
const add = (name, o) => { O.CAST[name] = { side: 1, seat: 'fold', tall: 330, label: '', job: '', arm: [66, -98, 21, 16], chin: -124, jaw: 38, cloth: () => {}, ears: EARS, ...o }; };

/** Pete from Station Garage: a woollen hat, a square chin with stubble, blue dungarees over a white shirt, a spanner in his pocket. */
add('pete', { tall: 336, jaw: 46, chin: -120, arm: [78, -94, 25, 19], body: g => { trunk(g, 'M-36,-118 C-62,-112 -88,-104 -96,-80 C-102,-54 -100,-22 -100,14'); },
  over: g => { const B = 'M-46,-66 L46,-66 L58,14 L-58,14 Z', q = g.add(); both('M-46,-62 L-66,-108 L-44,-115 L-26,-62 Z', d => q.solid(d, 6).felt(d, 'blue', { gap: 13 })); q.add().solid(B, 7).felt(B, 'blue', { gap: 17 }); both('M-38,-58 L-38,-57', d => q.pen(d, 14, { c: 'hl' })); const p = q.add(); p.solid('M4,-66 L-2,-92 C-16,-98 -14,-116 -2,-114 L2,-104 L12,-106 L12,-116 C24,-112 24,-98 14,-92 L20,-60 Z', 5, { fill: METAL }); p.solid('M-24,-44 L24,-44 L20,-6 L-20,-6 Z', 6, { fill: '#fdfdfc' }); },
  skull: 'M-58,-96 C-60,-140 -38,-160 0,-160 C38,-160 60,-140 58,-96 L56,-34 C54,-10 34,6 0,7 C-34,6 -54,-10 -56,-34 Z', beard: g => { const r = dice(8); for (let i = 0; i < 26; i++) { const x = r(-42, 42), y = r(-22, 0) - (Math.abs(x) > 26 ? 10 : 0); g.dot(x, y, 2.3); } },
  hair: g => { const h = 'M-64,-108 C-70,-164 -36,-186 2,-186 C40,-186 72,-162 64,-108 C30,-120 -30,-120 -64,-108 Z', r = 'M-70,-112 C-34,-126 34,-126 70,-112 L68,-90 C32,-104 -32,-104 -68,-90 Z'; g.solid(h, 7, { fill: '#b9c2cc' }).pen('M-34,-124 C-38,-146 -28,-168 -16,-180 M0,-126 L2,-184 M34,-124 C40,-146 32,-168 20,-180', 4); g.add().solid(r, 6.5, { fill: '#dfe4ea' }).pen('M-44,-118 L-43,-98 M-16,-123 L-15,-102 M16,-123 L16,-102 M44,-118 L44,-98', 4); g.add().solid(disc(2, -194, 17), 6, { fill: '#dfe4ea' }); },
  face: { eye: [24, -76, 6], brow: [25, -92, 9.5, 14], mouth: [0, -20, 19], on: f => { f.pen('M-7,-72 C-22,-58 -20,-42 -8,-40 C0,-36 9,-38 13,-45', 5.5); f.add().pen('M34,-52 C40,-46 46,-48 50,-54', 7, { c: 'grey' }); } } });
/** Colin Harlow, who pays for the wedding: grey curls round a bald head, a dark suit, a flower, a wide smile. */
add('colin', { tall: 330, jaw: 40, chin: -122, arm: [70, -96, 22, 17], cloth: (g, d) => g.felt(d, 'ink', { gap: 14, a: -40, slop: 1 }), body: g => { const d = trunk(g, 'M-32,-120 C-56,-114 -78,-106 -86,-84 C-92,-58 -90,-26 -90,14'); g.felt(d, 'ink', { gap: 15, a: -40, slop: 1 }); g.add().solid('M-28,-124 C-14,-98 14,-98 28,-124 L0,-20 Z', 6); g.add().solid('M-11,-104 L11,-104 L16,-46 L0,-26 L-16,-46 Z', 5.5, { fill: YELLOW }); both('M-28,-124 L-50,-104 L-34,-88 L-44,-78 L-2,-14 L0,-22 Z', d => g.add().solid(d, 5.5, { fill: '#59626f' })); },
  over: g => g.add(54, -76, q => { for (let i = 0; i < 5; i++) q.add(0, 0, { r: i * 72 }).solid('M-6,-6 C-16,-20 -8,-30 0,-28 C8,-30 16,-20 6,-6 Z', 4.4); q.add().solid(disc(0, 0, 7), 4.4, { fill: YELLOW }); }),
  skull: 'M-56,-94 C-60,-142 -34,-160 0,-160 C34,-160 60,-142 56,-94 C56,-54 48,-26 34,-10 C22,2 12,6 0,6 C-12,6 -22,2 -34,-10 C-48,-26 -56,-54 -56,-94 Z', ears: g => both('M-54,-84 C-74,-94 -82,-62 -68,-50 C-62,-46 -56,-49 -52,-56', d => g.solid(d, 6)),
  hair: g => { both('M-48,-134 C-66,-146 -84,-130 -76,-114 C-92,-104 -86,-82 -72,-82 C-60,-80 -56,-92 -58,-102 C-52,-112 -48,-122 -48,-134 Z', d => g.solid(d, 6, { fill: '#cdd3da' })); g.pen('M-14,-152 C-4,-158 10,-158 18,-152', 4); },
  face: { eye: [23, -78, 6], brow: [24, -100, 9, 15], mouth: [0, -26, 24], on: f => { f.pen('M-8,-72 C-22,-60 -20,-44 -8,-42 C0,-38 8,-40 12,-47', 5.5); both('M-37,-46 C-32,-42 -32,-34 -35,-30', d => f.pen(d, 3.6)); } } });
/** Pete's two arms (his pose is 'none'): one hangs, the other can lift its watch before his chest. Give it the group in which he stands. Returns the forearm; look(at) lifts it. */
export function watching(g) {
  g.add().solid('M56,-106 C86,-110 104,-94 108,-66 L120,18 L82,24 L70,-46 Z', 7); g.add().solid('M-56,-106 C-86,-110 -106,-94 -114,-62 L-130,10 C-128,26 -104,34 -92,20 L-70,-40 Z', 7);
  const f = g.add(-110, 8, { r: 64 }); f.add(108, 0, { r: 90 }, q => q.solid('M-16,2 C-24,-14 -26,-30 -20,-42 C-12,-54 14,-54 22,-42 C28,-28 24,-14 16,2 Z', 6).pen('M-6,-49 L-6,-30 M8,-50 L8,-30', 3.8)); f.add().solid('M-10,-22 C-26,-14 -26,14 -10,22 L104,17 L104,-17 Z', 7).pen('M94,-17 L94,17', 4); const w = f.add(74, 0); w.solid(box(-13, -23, 26, 46), 5, { fill: DARK }).solid(disc(0, 0, 21), 5.5).pen('M0,2 L0,-12 M0,2 L9,5', 3.8);
  return { f, look: (at, dur = 0.34) => { f.move(at, { r: -30 }, dur, 'snap'); } };
}
/** Old tyres in a pile. Origin: middle of the foot; 290 wide, 62 high each. */
export const tyres = (g, n = 3) => { for (let i = 0; i < n; i++) { const q = g.add(i % 2 ? 9 : -6, -62 * (i + 1)); q.solid(round(-142, 0, 284, 63, 28), 8, { fill: RUBBER }); for (let j = 0; j < 9; j++) q.pen(`M${-108 + j * 28},14 L${-118 + j * 28},48`, 5, { c: 'white' }); } return g; };

// ------------------------------------------------------------------ the ticket of lecture 4.5
const TORN = [[8, -200], [-18, -158], [20, -118], [-14, -76], [24, -34], [-20, 8], [16, 50], [-16, 94], [20, 136], [-10, 172], [6, 200]];
/** A paper ticket, torn down the middle. Origin: the middle of the tear; 1000 by 400. left and right: two lines each. The stamp across the tear can only be read when the halves are together. Returns { a, c, mark: [stamp of a, stamp of c] }. */
export function ticket(g, left, right, stamp = 'too late', { W = 500, fill = CREAM } = {}) {
  const t = TORN.map(p => p.join(',')).join(' L'), L = `M-${W},-200 L${t} L-${W},200 L-${W},50 A50,50 0 0 0 -${W},-50 Z`, R = `M${W},-200 L${t} L${W},200 L${W},50 A50,50 0 0 1 ${W},-50 Z`, a = g.add(), c = g.add(), mark = [];
  for (const [q, d, x, words, pen, face] of [[a, L, -262, left, 'blue', 'note'], [c, R, 262, right, 'ink', 'pen']]) { q.solid(d, 9, { fill }); fit(q.write(words[0], { x, y: -76, size: 124, align: 'center', pen, face, w: 11.5 }), 370); fit(q.write(words[1], { x, y: 12, size: 82, align: 'center', pen, face, w: 8 }), 316); const m = cut(q, 0, 0, d).add(-34, 112, { r: -5 }); m.pen('M-300,-62 L300,-62 L300,58 L-300,58 Z', 10, { c: 'red', taper: [0, 0] }); fit(m.write(stamp, { x: 0, y: 38, size: 128, align: 'center', pen: 'red', w: 13, read: false }), 540); mark.push(m); }
  return { a, c, mark };
}
/** A tent peg, small, for counting. Origin: middle; 26 wide, 62 high. */
export const spike = g => g.solid('M-8,-26 L7,-28 L8,14 L0,32 L-8,14 Z', 4.6, { fill: YELLOW }).pen('M7,-18 L19,-15', 5.5);

// ------------------------------------------------------------------ smaller things
/** A butterfly net. Origin: the hand; it reaches 560 to the left, the hoop at its end is 250 wide. */
export const net = g => { g.pen('M60,0 L-300,-2', 15, { taper: [0, 0] }); const q = g.add(-430, 0); q.solid('M-126,0 C-120,150 -60,300 40,330 C100,300 128,140 126,0 Z', 6, { alpha: 0.4 }); for (let i = -3; i < 4; i++) q.pen(`M${i * 34},${20 - Math.abs(i) * 3} C${i * 30},120 ${20 + i * 14},230 ${30 + i * 5},310`, 3.4); for (const [y, w] of [[60, 120], [116, 106], [172, 86], [230, 62]]) q.pen(`M${-w + y * 0.08},${y} C${-w * 0.4},${y + 18} ${w * 0.5},${y + 18} ${w + y * 0.04},${y - 4}`, 3.4); q.pen(disc(0, 0, 128, 30), 11); return g; };
/** A drinking glass, to listen with. Origin: middle; 90 wide, 110 high; its mouth looks left. */
export const tumbler = g => g.solid('M-56,-46 L54,-34 L54,34 L-56,46 Z', 6, { fill: ICE }).pen(disc(-56, 0, 12, 46), 5).pen('M-20,-26 L30,-22', 4, { c: 'white' });
/** A sticking plaster. Origin: middle; 200 by 60. */
export const plaster = g => { g.solid(round(-100, -30, 200, 60, 29), 6, { fill: '#f6dfba' }).pen('M-34,-30 L-34,30 M34,-30 L34,30', 4); for (const x of [-16, 0, 16]) for (const y of [-12, 0, 12]) g.dot(x, y, 2.6); return g; };
/** An envelope that keeps its mouth shut: it has eyes, and a zip. Origin: centre; 340 by 220. */
export function mum(g, { w = 8 } = {}) { num(g, 0, { w }); const e = eyes(g, 0, -34, { r: 25, gap: 70, w: 6 }), z = g.add(0, 58); z.pen('M-66,0 L62,0', 6.5, { taper: [0, 0] }); for (let i = 0; i < 9; i++) z.pen(`M${-60 + i * 14.6},-9 L${-60 + i * 14.6},9`, 5); z.solid(box(62, -9, 26, 18), 5, { fill: METAL }); return e; }
/** The staircase, from the side, with a door at each end. Origin: the foot of the lowest step on the left; 640 wide, 420 high. */
export function stairs(g, { n = 7, w = 9 } = {}) { let d = 'M0,0'; for (let i = 0; i < n; i++) d += ` L${i * 78},${-(i + 1) * 46} L${(i + 1) * 78},${-(i + 1) * 46}`; g.pen('M-150,0 L0,0', w, { taper: [0, 0] }).pen(d + ` L${n * 78 + 110},${-n * 46}`, w, { taper: [0, 0] }); g.pen(`M10,-150 L${n * 78},${-n * 46 - 118} L${n * 78 + 100},${-n * 46 - 118}`, w * 0.75, { c: 'blue' }); for (let i = 0; i < n; i += 2) g.pen(`M${i * 78 + 39},${-(i + 1) * 46} L${i * 78 + 39},${-(i + 1) * 46 - 96}`, w * 0.5, { c: 'blue' }); const D1 = g.add(n * 78 + 62, -n * 46); D1.solid(box(-34, -150, 72, 150), w * 0.75, { fill: SEAT }).dot(22, -70, 5); const D0 = g.add(-116, 0); D0.solid(box(-36, -150, 72, 150), w * 0.75, { fill: SEAT }).dot(22, -70, 5); return g; }
/** A heap of envelopes, for holding. Origin: about its middle; 380 wide, 300 high for fourteen. */
export function heap(g, n = 14, { k = 0.74, w = 9 } = {}) { const r = dice(21); for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1); num(g.add(r(-62, 62), 84 - u * 168 + r(-8, 8), { k, r: r(-15, 15) }), 0, { w }); } return g; }
/** A big clock face. Origin: centre; r its radius; at: minutes after twelve o'clock. wedge(from, to) is a yellow slice between two minutes, to be drawn. */
export function dial(g, r = 340, at = 520) {
  const pt = (m, q) => `${(Math.sin(m * Math.PI / 30) * q).toFixed(1)},${(-Math.cos(m * Math.PI / 30) * q).toFixed(1)}`; g.solid(disc(0, 0, r), 14).pen(disc(0, 0, r - 24), 4); const under = g.add(), f = g.add(); for (let i = 0; i < 12; i++) if (i % 3) f.pen(`M${pt(i * 5, r - 66)} L${pt(i * 5, r - 36)}`, 12); for (const [t, m] of [['12', 0], ['3', 15], ['6', 30], ['9', 45]]) { const [x, y] = pt(m, r - 84).split(',').map(Number); f.write(t, { x, y: y + 38, size: 112, align: 'center', w: 12.5, read: false }); }
  const hour = g.add(0, 0, { r: at * 0.5 }), minute = g.add(0, 0, { r: at * 6 }); hour.pen(`M0,${r * 0.1} L0,${-r * 0.46}`, 28, { taper: [0, 0.2] }); minute.pen(`M0,${r * 0.13} L0,${-r * 0.74}`, 19, { taper: [0, 0.2] }); g.add().dot(0, 0, 21); return { hour, minute, wedge: (a, z) => { const q = under.add(), R = r - 30, d = `M0,0 L${pt(a, R)} A${R},${R} 0 0 1 ${pt(z, R)} Z`; q.felt(d, 'hl', { gap: 34, a: -62 }); return q; } };
}
/** Your page of notes from Monday; the blue line on it is the rule. Origin: centre; 360 by 450. */
export function notesPage(g, { w = 360, h = 450, title = true } = {}) { g.solid(C.rect(w, h), 8.5); if (title) fit(g.write('Monday', { x: -w * 0.4, y: -h * 0.33, size: 92, face: 'note', read: false }), w * 0.8); [0.7, 0.55, 0.72].forEach((q, i) => g.pen(`M${-w * 0.4},${-h * 0.2 + i * 42} L${-w * 0.4 + w * q},${-h * 0.2 + i * 42 - 1}`, 9, { c: 'grey' })); g.rule = g.add(); g.rule.pen(`M${-w * 0.4},${h * 0.12} L${w * 0.38},${h * 0.118}`, 19, { c: 'blue' }).pen(`M${-w * 0.4},${h * 0.21} L${w * 0.1},${h * 0.208}`, 19, { c: 'blue' }); [0.62, 0.74].forEach((q, i) => g.pen(`M${-w * 0.4},${h * 0.33 + i * 42} L${-w * 0.4 + w * q},${h * 0.33 + i * 42 - 1}`, 9, { c: 'grey' })); return g; }
/** Coins in a pile. Origin: middle of the foot; 130 wide, 26 high each. */
export const coins = (g, n = 5) => { for (let i = 0; i < n; i++) { const q = g.add((i % 3 - 1) * 5, -26 * i); q.solid('M-64,-14 L-64,8 C-64,28 64,28 64,8 L64,-14 Z', 6, { fill: '#f0cf3a' }).solid(disc(0, -14, 64, 20), 6, { fill: YELLOW }); if (i === n - 1) q.pen(disc(0, -14, 44, 12), 3.6); } return g; };
/** An open envelope. Origin: centre of its front; 340 by 220, with the flap up. What comes out of it goes into .in. */
export function opened(g, n, { w = 8 } = {}) { g.solid('M-170,-110 L0,-228 L170,-110 Z', w).solid(C.rect(340, 220), w, { fill: '#e9edf2' }); const inside = g.add(), f = g.add(); f.solid('M-170,-110 L0,24 L170,-110 L170,110 L-170,110 Z', w); if (n) f.add().write(String(n), { x: -142, y: 92, size: 80, read: false }); return { in: inside, front: f }; }
/** What everybody there knows: the van, locked, and the money. In a thought. Origin: the small bubble next to the head; about 420 wide, 330 high. */
export function thought(g, { side = 0 } = {}) { g.solid(disc(0, 0, 13, 11), 6).solid(disc(side * 16, -34, 20, 17), 6.5); const c = g.add(side * 34, -178); c.solid('M-150,96 C-236,108 -246,-6 -174,-26 C-196,-112 -84,-150 -36,-104 C2,-164 120,-150 128,-82 C214,-92 240,22 172,46 C176,112 74,128 34,94 C-10,132 -110,136 -150,96 Z', 8); van(c.add(-26, 46, { k: 1.18 })); c.add(104, 40, { k: 0.86 }, q => { q.pen('M-26,-46 C-26,-92 26,-92 26,-46', 9).solid(box(-38, -48, 76, 62), 7, { fill: YELLOW }).dot(0, -22, 7).pen('M0,-20 L0,-4', 7); }); return c; }
/** A trail of drops, crumbs and the like, that fall. pts: [[x, y, second], ...] */
export const crumbs = (b, pts, z = 6, fill = SPONGE) => pts.forEach(([x, y, t], i) => { const g = b.add(x, y, { z }); g.solid(disc(0, 0, 9 + (i % 3) * 3, 7 + (i % 2) * 3), 4.4, { fill }); g.done().only(t, t + 0.42); g.move(t, { y: y + 260, x: x + (i % 2 ? 26 : -22) }, 0.42, 'power2.in'); });

/** A waiter's silver dome. Origin: the middle of its rim; 880 wide and 470 high. */
export const dome = g => g.solid(disc(0, -446, 38, 30), 9, { fill: METAL }).solid('M-440,0 C-440,-330 -236,-424 0,-424 C236,-424 440,-330 440,0 C300,44 -300,44 -440,0 Z', 10, { fill: METAL }).pen('M-432,-34 C-296,8 296,8 432,-34', 7).pen('M-340,-150 C-306,-250 -226,-322 -130,-352', 20, { c: 'white' }).pen('M-352,-96 L-349,-110', 18, { c: 'white' });
/** The receiver of a telephone at somebody's ear, with the hand that holds it. x, y, k: the person's own. The white edge keeps it apart from dark hair. */
export function atEar(b, x, y, k, { c = '#ffd84d' } = {}) {
  const S = 'M-132,14 C-138,-34 -104,-46 -66,-46 L66,-46 C104,-46 138,-34 132,14 L78,14 C76,-6 70,-12 56,-12 L-56,-12 C-70,-12 -76,-6 -78,14 Z', r = b.add(x + 84 * k, y - 172 * k, { k: 1.36, r: 10, z: 1.3 }); r.add(0, 0, { r: 90 }).add(0, 16).pen(S, 40, { c: 'white', taper: [0, 0] }); P.receiver(r); r.done();
  const h = b.add(x + 104 * k, y - 128 * k, { r: -16, z: 1.5 }); hand(h, 'fist', { c, k: 1.24 * k / 1.95 * 1.6 }); h.done(); return { r, h };
}
