// What the world can do, one verb a scene, four seconds each: a director copies from here.
//   nice -n 5 node studio/engine/render.mjs episodes/tell-your-boss --scenes bench-verbs.js --timing build/bench-verbs.json --sheet --step 0.25 --cols 8 --tile 400 --out sheet-verbs
// Its timing file is made by hand and not in git: node episodes/tell-your-boss/bake/timing.mjs writes it again.
import { person } from './people.js';
import { form, copySet, KDB as K, INKS, ring, struck, bracket, shade, arrow } from './world.js';
import { busHole, imprint, photo, pile, strike, station, tickets, crowd, peep, meeting, watch, TONER, photocopy, OUTSIDE, night, NIGHT } from './things.js';
import { filled, SENTENCES } from './bench.js';

const B = K.box, L = B.x + B.left;
export const scenes = {
  // PEEL. A corner is carried to the upper left; carbon paper lies below, and below that the yellow copy
  peel(s) {
    const F = form(s, { pitch: 14 }), S = copySet(F, { carbon: true }), O = { x: L, size: 150, w: 2600 }; filled(S); s.camSet({ x: 2150, y: 1500, zoom: 0.62 });
    S.write('An AI wrote the first draft.', { ...O, y: B.rows[1], at: 0, dur: 0.01, soft: 'An AI wrote the first draft' }); S.write('I checked every departure.', { ...O, y: B.rows[3], seed: 3, at: 0, dur: 0.01 });
    const lift = (q, at, x, y) => { q.peel('br'); s.tl.to(q.corner, { x, y, duration: 1.0, ease: 'camera' }, at); }; lift(S.white, 0.4, -2300, -1150); lift(S.carbons[0], 1.3, -2000, -1000); lift(S.yellow, 2.2, -1500, -700); lift(S.carbons[1], 3.0, -1080, -500);
  },
  // UNFOLD and TICK. A note opens by itself; the red pencil goes down the lines
  unfold(s) {
    const F = form(s, { pitch: 14 }), q = F.sheet({ x: 60, y: 30, w: 900, h: 1080, rot: -1, seed: 4, ...TONER, print: photocopy(P => { P.text('Dear all,', 80, 180, { size: 66, face: OUTSIDE }); for (let j = 0; j < 6; j++) P.para('xxxxxx xxxx xxxxx xxx xxxxx', 80, 300 + j * 74, 700, { size: 42, face: "'Form Type'" }); }, { w: 900, h: 1080 }) }); s.camSet({ x: 960, y: 540, zoom: 1 });
    const m = q.pencil([0, 1, 2, 3, 4, 5].map(j => [[770, 284 + j * 74, 0.7], [786, 304 + j * 74, 1], [836, 250 + j * 74, 0.7]]), { at: 0.3, dur: 1.8, width: 11 }); F.hand(m, { name: 'redpen' });
    const c = F.sheet({ x: 1010, y: 340, w: 820, h: 330, rot: 1.6, seed: 9, shadow: 8 }); c.write('AI helped with this.', { x: 60, y: 252, size: 100, at: 0, dur: 0.01 }); c.unfold(2.3, { fold: 0.5, dur: 0.85 }); c.fix('staple', { x: 66, y: 34, rot: -30, k: 0.9 });
  },
  // PUNCH. The tool goes to its places; each hole drops a paper bus; at the end one of them jumps back into its hole: as if nothing had been
  punch(s) {
    const F = form(s, { pitch: 14 }), W = 1760, X = v => 160 + (v - 1) / 6 * 1440, V = [4.02, 3.15, 2.49], at = [0.6, 1.3, 2.0], T = F.sheet({ x: 80, y: 300, w: W, h: 420, edges: { left: 'perf', right: 'perf' }, seed: 5, shadow: 9, print: P => { P.wall(24, 24, W - 48, 372, 0.15); P.scale({ x: 160, y: 300, w: 1440, a: 1, b: 7, step: 0.1, mid: 0.5, big: 1, size: 62, h: 70 }); P.text('K.D.B.', 60, 90, { size: 46, wide: true }); P.text('7001', W - 60, 90, { size: 46, align: 'right' }); } }); s.camSet({ x: 960, y: 560, zoom: 1 });
    const hole = g => busHole(g, 0, 0, 96), land = [[1240, 560], [700, 600], [330, 540]]; V.forEach((v, i) => { T.punch({ x: X(v), y: 118, path: hole, at: at[i] }); T.jolt(at[i], 5); const d = T.dots({ n: 1, at: at[i] + 0.05, from: [X(v), 118], to: [...land[i], ...land[i]], path: hole, r: 50, seed: i + 2 }); if (i === 2) { s.tl.set(d.pos, { show: 0 }, 3.0); T.dots({ n: 1, at: 3.0, from: land[i], to: [X(v), 118, X(v), 118], path: hole, r: 50, seed: i + 2, high: 260, still: true }); } });
    F.visit('punch', V.map((v, i) => ({ t: at[i], x: T.x + X(v), y: T.y + 118 })), { lift: 60 });
  },
  // GROW. The low view: a pile rises, form after form, and its number rides on top
  grow(s) {
    const F = form(s, { pitch: 63, focus: 40, open: 0.55 }); s.camSet({ x: 0, y: -60, zoom: 0.9 }); [[-430, 24, 0.3], [430, 8, 0.3]].forEach(([x, n, at], i) => { const p = pile(F, { x, y: 60, n, gap: 15, seed: i + 3, w: 560, h: 400, grow: t => Math.max(0, (t - at) / 0.11) }), k = F.card({ x: x + 6, y: 100, w: 240, h: 170, seed: 20 + i }); k.type(String(n), { x: n > 9 ? 40 : 78, y: 134, size: 134, at: at + n * 0.11 + 0.1 }); k.stand.sort = 400; k.stand.move = t => { k.stand.z = p.top(t); k.stand.show = t > at + 0.1 ? 1 : 0; }; });
  },
  // STRIKE. The three machines, each with its own weight
  strike(s) {
    const F = form(s, { pitch: 56, focus: 60, open: 0.6 }), S = copySet(F, { stub: false }); s.camSet({ x: 1730, y: 1650, zoom: 0.52 }); S.white.write(SENTENCES, { x: L, y: B.rows[1], size: B.size, w: B.w - 84, lead: B.pitch / B.size, at: 0, dur: 0.01 }); [[1, 720, 0.7], [2, 1560, 1.6], [3, 2640, 2.7]].forEach(([n, x, at]) => strike(F, S.white, n, { x, y: 2080, at, rot: [-5, 2, -2][n - 1], seed: n + 1 }));
  },
  // SWAP. A slip goes into the gap and out again, and the mark stays the same: it only gets fatter
  swap(s) {
    const F = form(s, { pitch: 14 }), Q = F.sheet({ x: 60, y: 60, w: 1800, h: 1000, seed: 3, print: P => { P.wall(0, 0, 1800, 1000, 0.17); P.field({ n: 7, label: 'Describe your main achievement this year.', x: 80, y: 170, w: 1180, h: 640, l: 9, size: 48, lines: 5, pitch: 112, first: 130 }); P.field({ n: 11, label: 'Mark', x: 1340, y: 170, w: 380, h: 380, l: 9, size: 48 }); } }), Z = F.sheet({ x: 120, y: 470, w: 1100, h: 150, seed: 8, shadow: 7, edges: { left: 'perf' } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    Z.write('I used AI for this.', { x: 70, y: 112, size: 112, at: 0, dur: 0.01 }); Z.pos.x = 1900; s.tl.to(Z.pos, { x: 0, duration: 0.55, ease: 'enter' }, 0.9).to(Z.pos, { x: 1900, duration: 0.45, ease: 'exit' }, 2.1).to(Z.pos, { x: 0, duration: 0.55, ease: 'enter' }, 2.9); [0.5, 1.8, 3.6].forEach((at, i) => { const m = imprint.mark(89, 190); Q.stamp(m, { ...m, x: 1530 + [0, 5, -4][i], y: 372 + [0, -4, 5][i], rot: [-4, -3, -5.4][i], color: INKS.red, at, seed: i + 1 }); Q.jolt(at, 4); });
  },
  // OUTSIDE. The pages of the calendar go, the snow lies higher each time, and no train; then, at last, it comes, and the bus drives off
  outside(s) {
    const F = form(s, { pitch: 0 }); s.camSet({ x: 960, y: 540, zoom: 1 }); station(F, { years: ['2023', '2024', '2025', '2026'], off: [0.5, 1.3, 2.1], snow: [[0.7, 30], [1.5, 62], [2.3, 100]], up: 2.9, come: 3.0, shut: 4.7, go: 5.1 });
  },
  // MEASURE. The red pencil shades three bars; the blue pen strikes a word out and rings another
  measure(s) {
    const F = form(s, { pitch: 14 }), Q = F.sheet({ x: 60, y: 60, w: 1800, h: 1000, seed: 7, print: P => { [0, 1, 2].forEach(i => { P.wall(700, 120 + i * 190, 1000, 130, 0.12); P.frame(700, 120 + i * 190, 1000, 130, 5); }); P.scale({ x: 700, y: 760, w: 1000, a: 1, b: 3, step: 0.1, mid: 0.5, big: 1, h: 54, size: 50, down: true }); } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    const X = v => (v - 1) / 2 * 1000, m = [2.16, 2.50, 2.02].map((v, i) => Q.pencil(shade(712, 132 + i * 190, X(v) - 14, 106, { seed: i + 1 }), { at: 0.4 + i * 0.75, dur: 0.6, width: 17 })); F.hand(m, { name: 'redpen' });
    ['a paralegal', 'an AI', 'nobody'].forEach((t, i) => Q.type(t, { x: 90, y: 206 + i * 190, size: 62, instant: true })); const w = Q.write('A colleague', { x: 90, y: 880, size: 130, at: 2.9, dur: 0.7 }), o = Q.line(struck(90, 850, 700), { at: 3.75, dur: 0.35, width: 10 }), r = Q.line(ring(184, 374, 292, 128), { at: 4.4, dur: 0.45 }); F.hand([w, o, r]);
  },
  // CROWD. A hundred people; behind some photographs the corner of a paper looks out. One of the holes looks back
  crowd(s) {
    const F = form(s, { pitch: 0 }), hide = Array.from({ length: 44 }, (_, i) => (i * 37 + 5) % 100), Q = F.sheet({ x: -60, y: -60, w: 2040, h: 1200, seed: 3, shadow: 0, print: P => { P.text('managers', 120, 130, { size: 62, weight: 700 }); crowd(P, { x: 120, y: 172, cols: 20, w: 74, gap: 16, hide }); } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    Q.punch({ x: 1700, y: 900, r: 62, at: 0.8, show: 'white' }); Q.jolt(0.8, 5); peep(Q, { x: 1700, y: 900, r: 62, k: 2.4, at: 1.2, blink: [1.3, 2.9], look: t => t < 1.9 ? 0 : t < 2.6 ? -1 : 1 }); Q.dots({ n: 1, at: 0.85, from: [1700, 900], to: [1500, 1010, 1500, 1010], r: 60 });
  },
  // TEAR OFF A STRIP. A hundred tickets; twenty-four go
  strip(s) {
    const F = form(s, { pitch: 0 }), H = 58; s.camSet({ x: 960, y: 540, zoom: 1 }); const rows = [0, 1, 2, 3].map(j => { const c = j === 3 ? 1 : 25, y = 120 + j * 190, make = (a, n) => { const q = F.sheet({ x: 110 + a * 68, y, w: n * 68, h: 150, seed: j * 7 + a, shadow: 5, edges: { left: 'perf', right: 'perf' }, holes: Array.from({ length: n - 1 }, (_, i) => ({ depth: 1.6, path: g => { for (let k = 0; k < 13; k++) { g.moveTo((i + 1) * 68 + 2.6, 8 + k * 11.2); g.arc((i + 1) * 68, 8 + k * 11.2, 2.6, 0, 7); } } })), print: P => { for (let i = 0; i < n; i++) { P.wall(i * 68 + 8, 10, 52, 130, 0.18); P.rule(i * 68 + 14, 40, i * 68 + 54, 40, 3); P.num('', i * 68 + 34, 88, 15); } } }); return q; }; return c === 25 ? make(0, 25) : [make(0, 1), make(1, 24)]; }); rows[3][1].tear(1.2, { edge: 'left', dur: 0.9, angle: 9, fall: 0.8, away: [300, 1700], turn: 34 }); void H;
  },
  // WAIT, then DECIDE. The punch swings over four boxes while nobody speaks, and then it knows
  wait(s) {
    const F = form(s, { pitch: 14 }), P4 = [0, 1, 2, 3].map(i => [190, 210 + i * 210]), Q = F.sheet({ x: 40, y: 20, w: 1840, h: 1060, seed: 9, print: P => { P.wall(0, 0, 1840, 1060, 0.15); P4.forEach(([x, y], i) => { P.tick(x - 60, y - 60, 120, 8); P.room(330, y - 60, 1420, 120); P.frame(330, y - 60, 1420, 120, 5); }); } }); s.camSet({ x: 960, y: 540, zoom: 1 }); ['prepared by AI', 'revised by the human sender', 'in the interest of transparency', 'only proofread'].forEach((t, i) => Q.type(t, { x: 370, y: 232 + i * 210, size: 66, instant: true }));
    F.hover('punch', P4.map(([x, y]) => [x + 40, y + 20]), { at: 0.2, to: 3.2, period: 3.0 }); F.visit('punch', [{ t: 3.55, x: 230, y: 860 }], { from: [0, -120], early: 0.3, high: 190 }); Q.punch({ x: 190, y: 840, path: g => busHole(g, 0, 0, 92), at: 3.55 }); Q.jolt(3.55, 6); Q.dots({ n: 1, at: 3.6, from: [190, 840], to: [300, 985, 300, 985], path: g => busHole(g, 0, 0, 92), r: 48 });
  },
  // COUNT. Forty-nine at once, after a silence; the watch and the team
  count(s) {
    const F = form(s, { pitch: 0 }); let A, B; const Q = F.sheet({ x: -60, y: -60, w: 2040, h: 1200, seed: 5, shadow: 0, print: P => { P.wall(0, 0, 2040, 1200, 0.15); A = P.boxes({ x: 130, y: 150, n: 49, cols: 25, size: 58, gap: 14 }); B = P.boxes({ x: 130, y: 420, n: 49, cols: 25, size: 58, gap: 14 }); P.room(130, 660, 860, 360); P.frame(130, 660, 860, 360, 6); P.room(1060, 660, 850, 360); P.frame(1060, 660, 850, 360, 6); P.art((g, t) => { watch(g, t, 560, 980, 1.2, { hand: 0.2 }); meeting(g, t, 1485, 990, 1.12); }); } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    const at = i => ({ x: 130 + (i % 25) * 72 + 29, y: 0 }), pl = (y, n) => Array.from({ length: n }, (_, i) => [at(i).x, y + Math.floor(i / 25) * 72 + 29]); void A; void B; const m = Q.tick(pl(150, 38), { at: 0.3, every: 0.045, who: 'redpen', size: 56 }); F.hand(m, { name: 'redpen' }); Q.tick(pl(420, 36), { at: 3.0, every: 0, who: 'redpen', size: 56, seed: 4 });
  },
  // RUB. The pink copy: the sentence that did not arrive is still in the paper, and a flat pencil finds it
  rub(s) {
    const F = form(s, { pitch: 14 }), S = copySet(F, {}), L = K.box.x + K.box.left, m = S.write('An AI wrote the first draft.', { x: L, w: 3000, size: 150, y: K.box.rows[1], soft: 'An AI wrote the first draft', at: -9, dur: 1 }); S.write('I checked every departure.', { x: L, w: 3000, size: 150, y: K.box.rows[3] - 20, seed: 3, at: -9, dur: 1 }); S.white.pos.show = 0; S.yellow.pos.show = 0;
    s.camSet({ x: 1090, y: 1330, zoom: 0.92 }); F.hand(S.pink.rub(m[2], { at: 0.6, dur: 2.6 }), { name: 'redpen' });
  },
  // COME OUT. A strip of two photographs, both the same, out of a slot: whatever was laid first comes from under what was laid after it
  twice(s) {
    const F = form(s, { pitch: 0 }), W = 470, H = 610, X = [420, 1030]; s.camSet({ x: 960, y: 540, zoom: 1 });
    const strips = X.map((x, i) => { const q = F.sheet({ x, y: 330, w: W, h: H, seed: 21 + i, shadow: 7, print: P => P.art((g, t) => { for (const c of [g, t]) { c.translate(35, 34); c.scale(1.0, 1.0); } person('lawyer', g, t, {}); g.lineWidth = 3; g.strokeRect(0, 0, 400, 520); }) }); q.pos.y = -H - 20; for (let k = 0; k < 5; k++) s.tl.to(q.pos, { y: -(H + 20) * (1 - (k + 1) / 5), duration: 0.17, ease: 'out' }, 0.5 + i * 1.5 + k * 0.23); s.tl.to(q.pos, { rot: [-1.2, 0.9][i], duration: 0.2, ease: 'out' }, 0.5 + i * 1.5 + 1.2); return q; }); void strips;
    F.sheet({ x: -60, y: -60, w: 2040, h: 380, seed: 4, shadow: 22, print: P => { P.wall(0, 0, 2040, 380); P.num('6', 210, 190, 52); P.text('Two photographs, alike', 300, 216, { size: 92, weight: 700 }); P.g.fillRect(420, 336, 1200, 22); } });
  },
  // TIP. The lens tips from the flat view into the low one, and from then on things stand on the paper
  tip(s) {
    const F = form(s, { pitch: 0, focus: 40, open: 0.5 }), S = copySet(F, { stub: false }); filled(S); S.white.write(SENTENCES, { x: L, y: B.rows[1], size: B.size, w: B.w - 84, lead: B.pitch / B.size, at: 0, dur: 0.01 });
    s.camSet({ x: 1760, y: 1240, zoom: 0.42 }); s.camTo({ x: 1700, y: 1700, zoom: 0.55 }, 0.4, 1.5, 'camera'); s.tl.to(F.view, { pitch: 56, duration: 1.5, ease: 'camera' }, 0.4); strike(F, S.white, 1, { x: 900, y: 2080, at: 2.5, seed: 3, low: true });
  },
  // DIVE. Six hundred and twelve boxes, four of them wrong; and one of the four is a window, with a night behind it
  dive(s) {
    const F = form(s, { pitch: 0 }), Z = 36, G = 14, X = 66, Y = 60, at = i => [X + (i % 36) * (Z + G) + Z / 2, Y + Math.floor(i / 36) * (Z + G) + Z / 2], Q = F.sheet({ x: -100, y: -100, w: 2120, h: 1300, seed: 5, shadow: 0, print: P => { P.boxes({ x: 100 + X, y: 100 + Y, n: 612, cols: 36, size: Z, gap: G, l: 3.4 }); } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    Q.tick([97, 254, 338, 540].map(at).map(([x, y]) => [x + 100, y + 100]), { at: 0.4, every: 0.4, who: 'redpen', kind: 'cross', size: 40 }); const [x, y] = at(254), R = F.inside({ x: x - 16.4, y: y - 9.0, w: 32.8 });
    R.sheet({ w: 1920, h: 1500, top: -430, paper: 'yellow', shadow: 0, seed: 3 }); const n = R.sheet({ w: 1920, h: 1500, top: -430, shadow: 0, seed: 6, print: P => night(P), holes: [NIGHT.moon] }); n.dots({ n: 90, at: -3, every: 0.09, to: [-60, 840, 1980, 1060], r: 12, seed: 5, high: 0, dur: 3.2 });
    R.thing.show = 0; s.tl.set(R.thing, { show: 1 }, 2.45); F.dive(R, 2.0, { dur: 1.9 });
  },
  // WORDS. The strip where things get stamped that nobody reads; the firm's stamps are green. Beside them a person
  words(s) {
    const F = form(s, { pitch: 14 }), R = [0, 1, 2, 3, 4, 5].map(i => [86 + (i % 3) * 612, 176 + Math.floor(i / 3) * 370, 590, 348]), Q = F.sheet({ x: 0, y: 30, w: 1960, h: 1000, seed: 8, rot: -0.6, print: P => { P.text('For official use only', 60, 116, { size: 76, wide: true }); P.hatch(60, 150, 1840, 770, { pitch: 44, l: 12 }); P.frame(60, 150, 1840, 770, 9); P.art(g => R.forEach(r => g.clearRect(...r))); } }); s.camSet({ x: 980, y: 540, zoom: 0.99 });
    [['strangers'], ['they sell', 'software'], ['one maker,', 'one day'], ['other AIs', 'did mind'], ['not tested', 'on a boss']].forEach((q, i) => { const at = 0.4 + i * 0.55; Q.stamp(imprint.words(q, { size: 84 }), { x: R[i][0] + 295 + [8, -10, 6, -8, 10][i], y: R[i][1] + 174 + [4, -6, 8, -2, 5][i], rot: [-4, 2.5, -2, 3, -3.4][i], at, seed: i + 2 }); Q.jolt(at, 5); });
    const [x, y] = R[5]; Q.lay(photo('boss', { x: x + 130, y: y + 172, k: 0.54, rot: 2, states: { a: {}, b: { blink: 1 } }, pick: t => t > 3.9 && t < 4.03 ? 'b' : 'a' })); Q.fix('clip', { x: x + 50, y: y + 6, rot: -7, k: 0.36 }); F.hand(Q.write('nine years', { x: x + 268, y: y + 210, size: 78, at: 3.4, dur: 0.9 }));
  },
};
export default { theme: 'form', scenes };
