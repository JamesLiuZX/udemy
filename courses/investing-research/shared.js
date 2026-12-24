// The board of "Investing Research with AI": the same three places, the same pen and the same hands in every lecture.
//
//   import * as C from '../../shared.js';        // from courses/investing-research/lectures/<lecture>/scenes.js
//
// Everything is drawn on the wall of kit/lesson.js, in frame pixels (1920 by 1080) and in film time. Nothing in here knows a scene.
//   1 the sheet  (left)          C.brokerSheet   the broker's list, blue. Every row is a strip of paper that can slide, lift and come back
//   2 the form   (top right)     C.bankForm      black. One question, one box, one line for the name
//   3 the desk   (bottom right)  C.deskPad       one thing at a time: C.chatWindow, C.phoneList, C.answers, C.slipOfLines, C.folderOpen
//   later: the page with five boxes, C.fivePage, in the place of form and desk. It is the picture of the whole course
//   the learner: C.drive (the hand with the red pen and the wristwatch, one for the whole lecture) and C.pointer (the other hand). "We", who made the course: C.countHand (black sleeve)
//   what they do: C.thread (this belongs to that), C.tracing (what doesn't matter now goes under paper), C.toTick, C.hop, C.toss, C.typed, C.eye, C.iris, C.clock
//   in every scene: C.always(s) and C.slip(s, 'where it is from')
// Red is what the learner did, black is what the AI wrote, blue is the official record, yellow is the one thing that matters now.
// A new lecture begins like this, and then only adds what is new in it:
//   const { text } = C.files(import.meta.url), LIST = C.csv(await text('1-broker-export.csv'));
//   function board(b, T, ep) { C.deskPad(b); const S = C.brokerSheet(b, LIST), F = C.bankForm(b), pen = C.drive(b, { ticks: C.clock(b, 0, 20) }); pen.show(0, 9).at(0, 2200, 800).go(1, 1316, 345, 0.6); ... }
//   export default lesson({ board, scenes: { first: (s, L) => { L.start(C.VIEW.wide.x, C.VIEW.wide.y, C.VIEW.wide.z); C.always(s); C.slip(s, 'Made-up data'); L.cut(C.VIEW.form, 'the form'); } } });
import { Group, INK } from 'kit/looks/marker.js';
import { clamp, lerp, noise } from 'kit/core.js';
import { getStroke } from 'freehand';
import HAND from 'kit/looks/marker-hand.js';

export const EVER = 1e9;
export const SHEET = { x: 100, y: 90, w: 1100, row: 62 }, FORM = { x: 1260, y: 90, w: 580, h: 310 }, DESK = { x: 1260, y: 440, w: 580, h: 460 }, PAGE = { x: 1260, y: 90, w: 580, h: 810 };
/** Where the camera stands. wide is the whole board; the others lean in and come back to it. right: the form with the desk, or the page with five boxes, clear of the small print. */
export const VIEW = { wide: { x: 960, y: 540, z: 1 }, sheet: { x: 652, y: 512, z: 1.2 }, form: { x: 1550, y: 240, z: 2.3 }, desk: { x: 1550, y: 690, z: 2 }, right: { x: 1550, y: 500, z: 1.1 } };
/** The line that stands at the bottom right of every lecture. The month is the month in which the facts were checked. */
export const ALWAYS = 'Education only. Made-up portfolio. Facts checked December 2026.';
export const SHADE = '#dde2e8', PAD = '#e9edf2', BAR = '#e8f0fb', PALE = '#fdfdfc';

export const safe = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** A closed box as a path, from its top left corner. */
export const rect = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
/** Files of a lecture: const { text, json } = C.files(import.meta.url); const LIST = C.csv(await text('1-broker-export.csv')); */
export const files = base => { const get = f => fetch(new URL('./assets/' + f, base)).then(r => { if (!r.ok) throw new Error(f + ' is missing'); return r; }); return { text: async f => (await (await get(f)).text()).trimEnd(), json: async f => (await get(f)).json() }; };
export const csv = src => { const [h, ...L] = src.trim().split('\n').map(l => l.trim().split(',')); return L.map(l => Object.fromEntries(h.map((k, i) => [k, l[i]]))); };
/** 30504 -> "30,504.00"; money(126066.21, 0) -> "126,066" */
export const money = (n, d = 2) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });

// ------------------------------------------------------------------ shapes and moving lines
/** A finger or an arm: points [x, y, half width] become a closed shape with a round tip. */
export function tube(P, { n = 7, cap = true } = {}) {
  const at = i => P[clamp(i, 0, P.length - 1)], C = []; for (let i = 0; i < P.length - 1; i++) { const a = at(i - 1), b = P[i], c = P[i + 1], d = at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; C.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } } C.push(P.at(-1));
  const m = C.length - 1, N = C.map((_, i) => { const q = C[Math.max(0, i - 1)], r = C[Math.min(m, i + 1)], L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[1] - q[1]) / L, (q[0] - r[0]) / L]; }), side = s => C.map((p, i) => [p[0] + N[i][0] * p[2] * s, p[1] + N[i][1] * p[2] * s]), e = C[m], [nx, ny] = N[m], K = [];
  if (cap) for (let i = 1; i < 10; i++) { const a = Math.PI * i / 10, c = Math.cos(a), s = Math.sin(a); K.push([e[0] + e[2] * (nx * c - ny * s), e[1] + e[2] * (ny * c + nx * s)]); }
  return [...side(1), ...K, ...side(-1).reverse()];
}
const limb = (g, P, w = 7, o) => { const t = tube(P, o); return g.add(0, 0, q => { q.mask([...t, t[0]]).pen(t, w, { taper: [0, 0], flow: 0.3 }); }); };
/** Tell the wall that something moves between two times, so that it is painted on every frame. */
export const stir = (g, t0, t1) => { g.kids.push({ kind: 'live', layer: 0, phase: 1, len: 0, free: true, t0, t1, box: [0, 0, 0, 0], tip: () => [0, 0], paint() {} }); return g; };
/** Anything that is worked out anew for every frame: paint(ctx, T, k) in the units of its group. Give the group its time with only(). */
export const alive = (g, paint) => { g.kids.push({ kind: 'live', layer: 2, phase: 1, len: 0, free: true, t0: -Infinity, t1: -Infinity, box: [-1e5, -1e5, 1e5, 1e5], tip: () => [0, 0], paint(c, T, k, z) { paint(c, T, k, z); } }); g.live ||= () => {}; return g; };
const inkLine = (c, P, w, col, k = 0, taper = 0) => { const Q = getStroke(P.map(([x, y], i) => [x + (noise(i, k) - 0.5) * 1.1, y + (noise(i, k + 9) - 0.5) * 1.1, 0.5]), { size: w, thinning: 0, smoothing: 0.5, streamline: 0, simulatePressure: false, start: { cap: true, taper }, end: { cap: true, taper }, last: true }); c.beginPath(); Q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = INK[col] || col; c.fill(); };
/** A thread that shoots from a to b, is pulled tight and trembles. a, b: points or functions of the time.
 *    C.thread(b, [1300, 600], [1010, 500], T('three', 'twice'), { until: T('three', 'so claude') })     until: it is let go and drops back to a; knob: the size of the pin at z */
export function thread(b, a, z, at, { until = EVER, dur = 0.34, c = 'ink', w = 6, sag = 20, halo = 4, back = 0.22, knob = 0, z: level = 6 } = {}) {
  const g = b.add(0, 0, { z: level }), P = (p, T) => typeof p === 'function' ? p(T) : p; stir(g, at, at + dur + 1.1); if (until < EVER) stir(g, until, until + back); g.only(at, until < EVER ? until + back : EVER); g.calm = true;
  return alive(g, (ctx, T, k) => { const A = P(a, T), Z = P(z, T), p = clamp((T - at) / dur), q = 1 - (1 - p) ** 2.4, o = clamp((T - until) / back), end = o > 0 ? 1 - o * o : q, tip = [lerp(A[0], Z[0], end), lerp(A[1], Z[1], end) - Math.sin(Math.PI * end) * 46 * (p < 1 ? 1 : 0)], u = Math.max(0, T - at - dur), loose = p < 1 ? sag * 2.4 * Math.sin(p * Math.PI) : sag * (0.5 + 1.2 * Math.exp(-u * 7)) + o * 60, trem = p < 1 ? 0 : 13 * Math.exp(-u * 5.5) * Math.sin(u * 42), dx = tip[0] - A[0], dy = tip[1] - A[1], L = Math.hypot(dx, dy) || 1, S = Array.from({ length: 31 }, (_, i) => { const t = i / 30, f = 4 * t * (1 - t); return [A[0] + dx * t - dy / L * trem * f, A[1] + dy * t + dx / L * trem * f + loose * f]; }); if (L < 3) return; if (halo) inkLine(ctx, S, w + halo * 2, PALE, k); inkLine(ctx, S, w, c, k); if (knob) { ctx.beginPath(); ctx.arc(tip[0], tip[1], knob, 0, 7); ctx.fillStyle = INK[c] || c; ctx.fill(); } });
}
/** Tracing paper: what doesn't matter now lies under it and goes pale. R: {x, y, w, h}. Nothing fades, the paper slides.
 *    const t = C.tracing(b, { x: 1230, y: 60, w: 640, h: 870 }); t.on(T('form', '#hole'), 'right'); t.off(T('promise') - 0.1, 'right');
 *  hole: { x, y, w, h }: a window cut out of the paper. The one thing that is seen through it is the thing that matters. */
export function tracing(b, R, { z = 7, a = 0.76, dur = 0.42, edge = true, sfx = true, hole } = {}) {
  const g = b.add(0, 0, { z }), i = g.add(), spans = [], far = { right: [R.w + 700, 0], left: [-R.w - 700, 0], top: [0, -R.h - 420], bottom: [0, R.h + 500] }, cut = hole ? ` M${hole.x},${hole.y} L${hole.x},${hole.y + hole.h} L${hole.x + hole.w},${hole.y + hole.h} L${hole.x + hole.w},${hole.y} Z` : ''; i.mask(rect(R.x, R.y, R.w, R.h) + cut, { alpha: a }); if (edge) { i.pen(rect(R.x, R.y, R.w, R.h), 2.4, { c: 'grey', rough: 0.4 }); if (hole) i.pen(rect(hole.x, hole.y, hole.w, hole.h), 2.4, { c: 'grey', rough: 0.3 }); } i.done(); g.during([-9, -8]);
  const T = { g, on(at, from = 'right', o = {}) { const [x, y] = far[from], d = o.dur ?? dur; i.move(at - 0.001, { x, y }, 0).move(at, { x: 0, y: 0 }, d, 'out'); spans.push([at, EVER]); g.during(...spans); if (sfx) b.sfx(at, 'paper-slide', { gain: -8 }); return T; }, off(at, to = 'right', o = {}) { const [x, y] = far[to], d = o.dur ?? dur * 0.8; i.move(at, { x, y }, d, 'in'); spans.at(-1)[1] = at + d; g.during(...spans); if (sfx) b.sfx(at, 'paper-slide', { gain: -9 }); return T; }, cut(at) { spans.at(-1)[1] = at; g.during(...spans); return T; }, now(at) { i.move(at - 0.001, { x: 0, y: 0 }, 0); spans.push([at, EVER]); g.during(...spans); return T; } };
  return T;
}
/** A dashed line of n strokes, and a dashed box. */
export const dash = (g, x0, y0, x1, y1, w = 5, c = 'ink', len = 26) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / (len * 1.7))); for (let i = 0; i < n; i++) { const a = (i + 0.2) / n, b = (i + 0.8) / n; g.pen(`M${lerp(x0, x1, a)},${lerp(y0, y1, a)} L${lerp(x0, x1, b)},${lerp(y0, y1, b)}`, w, { c }); } return g; };
export const dashBox = (g, x, y, w, h, wt = 5, c = 'ink') => { dash(g, x, y, x + w, y, wt, c); dash(g, x + w, y, x + w, y + h, wt, c, 14); dash(g, x + w, y + h, x, y + h, wt, c); return dash(g, x, y + h, x, y, wt, c, 14); };

// ------------------------------------------------------------------ hands
/** The learner: a right hand with a red pen and a wristwatch. Origin: the tip of the pen. About 400 wide at k 1; the sleeve runs out at the bottom right.
 *  Returns { cap, pen, hand }: cap lies over the tip until you take it away with cap.only(). ticks: film seconds at which the second hand of the watch jumps. */
export function penHand(g, { ticks = [], cap = true } = {}) {
  const arm = tube([[380, 92, 86], [500, 242, 94], [660, 440, 102], [960, 812, 116], [1300, 1234, 126], [1900, 1978, 134], [2600, 2846, 142]], { cap: false }), sleeve = [...arm, arm[0]], body = g.add();
  body.add().solid(sleeve, 7, { fill: 'red' }).pen('M486,160 C474,200 452,226 430,242', 5).pen('M552,356 C572,386 572,408 568,432', 5).pen('M690,470 C680,512 660,540 640,556', 5);
  body.add().mask('M250,-70 L404,-12 L330,150 L230,100 Z').pen('M352,-52 L410,-14', 7).pen('M284,114 L330,150', 7);
  limb(body, [[230, 78, 24], [176, 82, 22], [136, 60, 19]]); limb(body, [[230, 46, 25], [160, 52, 23], [106, 32, 20]]); limb(body, [[230, 4, 26], [150, 14, 24], [80, -8, 20]]);
  body.add().mask('M130,-60 C150,-150 240,-176 300,-124 C330,-96 350,-60 372,-14 L310,116 C250,120 190,112 160,70 Z').pen('M206,104 C232,116 262,122 300,114', 7);
  const ix = 'M66,-52 C52,-54 44,-66 48,-80 C56,-104 78,-140 104,-164 C118,-178 138,-180 158,-176 C184,-170 206,-178 232,-172 C290,-158 326,-108 362,-40';
  body.add().mask(ix + ' L300,-20 L200,-60 Z').pen(ix, 7, { taper: [0, 0] }).pen('M74,-58 C92,-92 112,-122 138,-130 C166,-138 200,-126 226,-112', 6).pen('M150,-172 C143,-164 142,-156 146,-148', 4).pen('M136,-174 C130,-167 129,-161 131,-155', 3.4).pen('M60,-84 C66,-80 70,-74 71,-68', 3.4);
  const pen = redPen(body.add(73, -61, { r: -40 })), lid = pen.add(); if (cap) capOf(lid.add(-62, 0));
  limb(body, [[300, 86, 44], [222, 34, 34], [156, -18, 25], [96, -48, 20]]); body.add().pen('M84,-60 C92,-68 106,-66 113,-58', 4).pen('M172,-44 C167,-36 167,-30 171,-22', 4).pen('M183,-36 C178,-29 178,-24 181,-17', 3.2);
  const w = body.add(312, 14); w.solid('M12,-104 L70,-64 L-4,110 L-68,80 Z', 5, { fill: 'ink' }); w.add().solid('M-43,0 A43,43 0 1 1 43,0 A43,43 0 1 1 -43,0 Z', 7).pen('M0,0 L1,-27', 6).pen('M0,0 L21,8', 6); const sec = w.add(0, 0, { r: -40 }).pen('M0,7 L0,-33', 4, { c: 'red' }).dot(0, 0, 4.5, 'red');
  if (ticks.length) { sec.live = (T, s) => { let n = 0; while (n < ticks.length && ticks[n] <= T) n++; const u = n ? T - ticks[n - 1] : 9, over = Math.exp(-u * 26) * Math.cos(u * 60); s.r = -40 + 6 * (n - over * (n ? 1 : 0)); }; sec.calm = true; for (const t of ticks) stir(sec, t, t + 0.2); }
  body.add().solid('M398,-20 L450,18 L366,180 L308,144 Z', 7).dot(356, 136, 6); body.done(); return { hand: body, pen, cap: lid, grip: [73, -61] };
}
/** The red pen alone, without its cap, along x: the tip is 95 left of the origin, the end 250 right of it. */
export const redPen = g => { g.add().solid('M-95,0 L-64,-10 L-64,10 Z', 5, { fill: 'ink' }).solid('M-66,-13 L-32,-17 L-32,17 L-66,13 Z', 6); g.add().solid(rect(-32, -19, 260, 38), 7, { fill: 'red' }).pen('M56,-8 L196,-9', 5, { c: 'white' }); g.add().solid('M226,-15 L250,-12 L250,12 L226,15 Z', 5, { fill: 'ink' }); return g; };
/** The cap of the red pen. Origin: its middle; it lies along x, the open end on the right. */
export const capOf = g => g.add().solid('M-50,-15 C-56,-15 -58,15 -50,15 L44,21 L44,-21 Z', 6, { fill: 'red' }).pen('M-40,-20 L22,-27 L22,-21', 5);

/** The learner's other hand: a left hand that points to the right. Origin: the fingertip. The sleeve runs out on the left. */
export function pointHand(g) {
  const h = g.add(), arm = tube([[-392, 72, 78], [-560, 136, 88], [-800, 220, 98], [-1300, 380, 112]], { cap: false }); h.add().solid([...arm, arm[0]], 7, { fill: 'red' }).pen('M-480,46 C-468,80 -472,116 -486,146', 5).pen('M-690,120 C-684,150 -690,190 -704,214', 5);
  h.add().mask('M-412,0 L-290,-72 L-272,76 L-370,134 Z'); limb(h, [[-276, -86, 24], [-230, -100, 22], [-190, -92, 19]]); limb(h, [[-266, -52, 25], [-208, -64, 23], [-162, -56, 21]]); limb(h, [[-250, -18, 26], [-190, -30, 24], [-144, -22, 22]]);
  h.add().mask('M-290,-90 C-256,-98 -230,-54 -210,-14 L-190,36 L-256,92 C-302,102 -340,102 -370,82 L-380,-14 C-360,-54 -330,-84 -290,-90 Z').pen('M-392,0 C-362,-56 -330,-98 -276,-110', 7).pen('M-386,136 C-350,132 -310,118 -280,98', 7);
  limb(h, [[-280, 26, 28], [-190, 12, 23], [-96, 4, 19], [-15, 0, 15]]); h.add().mask('M-304,-6 L-244,-12 L-244,46 L-304,58 Z').pen('M-154,-12 C-160,-2 -160,10 -154,24', 4).pen('M-142,-10 C-147,-2 -147,8 -142,20', 3.4).pen('M-34,-8 C-40,-3 -40,4 -34,9', 3.4); limb(h, [[-336, 92, 34], [-262, 82, 26], [-190, 58, 20], [-156, 40, 17]]);
  h.add().solid('M-438,-28 L-382,-48 L-332,136 L-392,158 Z', 7).dot(-368, 118, 6); h.done(); return h;
}

/** "We", who made the course: a hand from the front in a black sleeve, that counts on its fingers. Origin: the middle of the palm; 300 high with all fingers up.
 *    const h = C.countHand(b, 1550, 800, { k: 0.8 }); h.show(t0, t1); h.up(1, T('sixty', 'mistake')); h.down(1, ...)    fingers: 0 thumb, 1 to 4 from the index finger to the little one */
export function countHand(b, x, y, { k = 1, r = 0, z = 8 } = {}) {
  const g = b.add(x, y, { k, r, z }), F = [null, [[-58, 6], [-66, -78], [-72, -150], 20], [[-19, -8], [-21, -100], [-23, -184], 21], [[21, -6], [25, -92], [30, -168], 20], [[58, 10], [72, -58], [82, -118], 17]], S = [0.42, 0.8, 1.06, 1], back = g.add(), palm = g.add(), front = g.add();
  back.add().solid('M-74,128 L74,128 L118,620 L-118,620 Z', 7, { fill: 'ink' }); back.add().solid('M-84,112 L84,112 L88,156 L-88,156 Z', 7);
  const part = i => S.map(q => { const m = back.add(); if (i) { const [a, c, e, w] = F[i], p = v => [a[0] + (v[0] - a[0]) * q, a[1] + (v[1] - a[1]) * q]; limb(m, [[a[0], a[1] + 30, w + 3], [...a, w + 2], [...p(c), w], [...p(e), w - 3]]); } else limb(m, [[-52, 92, 26], [-92, 50, 22], [-92 - 40 * q, 50 - 52 * q, 18]]); return m; }), folded = i => i ? limb(front, [[F[i][0][0] * 0.96, F[i][0][1] + 34, F[i][3] + 1], [F[i][0][0], F[i][0][1] + 14, F[i][3] + 2], [F[i][0][0], F[i][0][1] - 6, F[i][3]]]) : limb(front, [[-64, 92, 26], [-30, 70, 22], [14, 62, 18]]);
  palm.mask('M-84,-6 C-86,-24 -60,-30 -40,-26 L42,-24 C70,-24 84,-10 82,14 L74,124 L-72,124 Z').pen('M-80,-20 C-85,-4 -86,24 -84,46 C-83,78 -79,102 -72,122', 7).pen('M77,-6 C83,8 85,34 83,56 C82,82 78,104 72,122', 7).pen('M30,72 C20,86 14,100 16,116', 4);
  const up = [0, 1, 2, 3, 4].map(part), fold = [0, 1, 2, 3, 4].map(folded), ev = [0, 1, 2, 3, 4].map(() => [[-EVER, -1]]);
  const set = i => { const E = ev[i].sort((a, c) => a[0] - c[0]), spans = n => { const L = E.flatMap(([t, q], j) => q === n ? [[t, E[j + 1]?.[0] ?? EVER]] : []); return L.length ? L : [[-9, -8]]; }; up[i].forEach((m, n) => m.during(...spans(n))); fold[i].during(...spans(-1)); }; [0, 1, 2, 3, 4].forEach(set); g.done();
  return { g, up(i, at) { [[0, 0], [0.045, 1], [0.09, 2], [0.17, 3]].forEach(([d, n]) => ev[i].push([at + d, n])); set(i); return this; }, down(i, at) { [[0, 1], [0.05, 0], [0.1, -1]].forEach(([d, n]) => ev[i].push([at + d, n])); set(i); return this; }, show(t0, t1) { g.only(t0, t1); return this; } };
}

/** The pointing hand, ready to move: const f = C.pointer(b, { k: 0.5 }); f.show(t0, t1); f.at(t, x, y); f.go(t, x, y, 0.3); f.tap(t, 3) */
export function pointer(b, { k = 0.5, z = 9 } = {}) { const g = b.add(0, 0, { k, z }), spans = []; pointHand(g); g.during([-9, -8]); const P = { g, show(t0, t1) { spans.push([t0, t1]); g.during(...spans); return P; }, at(t, x, y, r = 0) { g.move(t - 1e-3, { x, y, r }, 0); return P; }, go(t, x, y, dur = 0.3, ease = 'inout', r = 0) { g.move(t, { x, y, r }, dur, ease); return P; }, tap(t, n = 1, { every = 0.22, sfx = 'knock', gain = -9 } = {}) { for (let i = 0; i < n; i++) { const u = t + i * every; g.move(u - 0.09, { k: k * 1.07 }, 0.05, 'out').move(u - 0.03, { k }, 0.05, 'in'); if (sfx) b.sfx(u, sfx, { gain, rate: 1.25 }); } return P; } }; return P; }
/** An eye that opens and looks. const e = C.eye(g.add(x, y)); e.open(t); e.look(t, -10, 2); about 92 wide */
export function eye(g) { const shut = g.add(), half = g.add(), wide_ = g.add(); shut.pen('M-46,0 C-22,18 22,18 46,0', 7).pen('M-26,14 L-33,26', 5).pen('M0,18 L0,32', 5).pen('M26,14 L33,26', 5).done(); half.solid('M-46,2 C-22,-12 22,-12 46,2 C22,24 -22,24 -46,2 Z', 6).done(); wide_.solid('M-48,2 C-24,-36 24,-36 48,2 C24,32 -24,32 -48,2 Z', 6); const p = wide_.add(0, 0, {}, q => q.dot(0, 0, 15).dot(5, -5, 4, 'white')); wide_.pen('M-30,-22 L-38,-36', 5).pen('M0,-28 L0,-44', 5).pen('M30,-22 L38,-36', 5).done(); const never = [-9, -8]; half.during(never); wide_.during(never); return { g, open(t) { shut.only(-EVER, t); half.during([t, t + 0.07]); wide_.during([t + 0.07, EVER]); return this; }, look(t, x, y = 0, dur = 0.16) { p.move(t, { x, y }, dur, 'out'); return this; } }; }

// ------------------------------------------------------------------ the pen has a life
/** Where the tip of the red pen is at every moment. All times are film seconds; the pen waits where it was left, and it breathes.
 *    const pen = C.drive(b, { ticks });                      one for the whole lecture
 *    pen.show(t0, t1);                                       the hand is on the board only then
 *    pen.at(t, x, y);  pen.go(t, x, y, 0.5, { lift: 20 });   be somewhere, travel somewhere (lift: how high the tip stays above the paper)
 *    pen.write(group)                                        follow a drawing that already has its time: it goes there first, then along every stroke
 *    pen.along(t, dur, u => [x, y])                          any path, u from 0 to 1
 *    pen.tap(t, n)  pen.spin(t)  pen.shiver(t0, t1)  pen.uncap(t, [x, y])   taps on the table, a turn round the thumb, a held breath, the cap flies off and lies at [x, y]
 *    pen.lean(t, -44)                                        the arm swings round the tip: at -44 it comes in from the right and hides nothing below; 0 brings it back
 *    pen.lay(t, { r, off })                                  the hand lets go: the pen stays where it is, and lies down; off: when it rolls away to the left */
export function drive(b, { k = 0.74, ticks = [], z = 9 } = {}) {
  const foot = b.add(0, 0, { z }), g = b.over(b.add(0, 0)), H = penHand(g, { ticks }), legs = [], taps = [], shakes = [], spans = [], leans = []; foot.mask('M-15,4 C-10,-3 20,-4 28,3 C20,10 -8,11 -15,4 Z', { c: '#17191e', alpha: 0.22 }); g.calm = foot.calm = true; g.during([-9, -8]); foot.during([-9, -8]);
  const ease = { inout: u => u * u * (3 - 2 * u), out: u => 1 - (1 - u) ** 3, in: u => u * u, snap: u => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2, stop: u => u < 0.8 ? 1.06 * (1 - (1 - u / 0.8) ** 2.4) : 1.06 - 0.06 * ((u - 0.8) / 0.2) };
  let sorted = false; const sort = () => { if (!sorted) { legs.sort((p, q) => p.t0 - q.t0); legs.forEach((l, i) => { l.prev = legs[i - 1]; }); sorted = true; } }, spot = (l, T) => l.f(clamp((T - l.t0) / Math.max(1e-4, l.t1 - l.t0)), T);
  const home = () => [2400, 1200, 0], where = T => { sort(); let i = legs.length - 1; while (i >= 0 && legs[i].t0 > T) i--; return i < 0 ? home() : spot(legs[i], Math.min(T, legs[i].t1)); }, before = l => l.prev ? spot(l.prev, Math.min(l.t0, l.prev.t1)) : home();
  const add = l => { legs.push(l); sorted = false; return D; };
  const D = {
    g, H, where, show(t0, t1) { spans.push([t0, t1]); g.during(...spans); foot.during(...spans); stir(g, t0, t1); return D; },
    at: (t, x, y, lift = 0) => add({ t0: t, t1: t, f: () => [x, y, lift] }),
    go: (t, x, y, dur = 0.5, { lift = 0, arc = 26, ease: e = 'inout' } = {}) => { const l = { t0: t, t1: t + dur }; l.f = u => { const [a, c, h] = l.from ||= before(l), q = ease[e](u); return [lerp(a, x, q), lerp(c, y, q), lerp(h, lift, clamp(q)) + Math.sin(Math.PI * clamp(u)) * arc]; }; return add(l); },
    write: (q, { lead = 0.26, arc = 16 } = {}) => { const l = { t0: q.t0 - lead, t1: q.t0 }; l.f = u => { const [a, c, h] = l.from ||= before(l), p = q.tip(q.t0 + 1e-3).p, e = ease.inout(u); return [lerp(a, p[0], e), lerp(c, p[1], e), lerp(h, 0, e) + Math.sin(Math.PI * u) * arc]; }; add(l); return add({ t0: q.t0, t1: q.t1, f: (u, T) => { const s = q.tip(T); return [s.p[0], s.p[1], s.lift * 9]; } }); },
    along: (t, dur, f, { lead = 0.3, arc = 16, lift = 0 } = {}) => { const l = { t0: t - lead, t1: t }; l.f = u => { const [a, c, h] = l.from ||= before(l), p = f(0), e = ease.inout(u); return [lerp(a, p[0], e), lerp(c, p[1], e), lerp(h, lift, e) + Math.sin(Math.PI * u) * arc]; }; if (lead) add(l); return add({ t0: t, t1: t + dur, f: u => { const p = f(u); return [p[0], p[1], p[2] ?? lift]; } }); },
    tap: (t, n = 1, { every = 0.19, h = 17, sfx = 'knock', gain = -15 } = {}) => { for (let i = 0; i < n; i++) { taps.push([t + i * every, h * (i % 3 === 2 ? 1.5 : 1), Math.min(0.17, every)]); if (sfx) b.sfx(t + i * every, sfx, { gain: gain - (i % 2) * 2, rate: 1.5 + 0.1 * (i % 3) }); } return D; },
    lean: (t, r, dur = 0.34) => { leans.push([t, r, dur]); leans.sort((p, q) => p[0] - q[0]); return D; },
    shiver: (t0, t1, amp = 1.6) => { shakes.push([t0, t1, amp]); return D; },
    spin: (t, dur = 0.42, turns = 1) => { H.pen.move(t, { r: -40 - 360 * turns }, dur, 'inout').move(t + dur + 1e-3, { r: -40 }, 0); b.sfx(t + dur * 0.45, 'swipe', { gain: -12, rate: 1.3 }); return D; },
    uncap(t, [x, y], { until = EVER, turn = 520, z: level = 8 } = {}) { H.cap.only(-EVER, t); const c = capOf(b.add(0, 0, { k: k * 1.02, z: level })), q = b.kids.at(-1); c.done(); q.only(t, until); b.sfx(t, 'pop-low', { gain: -4, rate: 1.4 }); toss(q, t, { from: () => { const p = where(t); return [p[0] + 26, p[1] - 22]; }, to: [x, y], up: 150, turn }); b.sfx(t + 0.62, 'click-soft', { gain: -3 }); return q; },
    lay(t, { r = -9, until = EVER, off } = {}) { H.pen.only(-EVER, t); const q = b.add(0, 0, { z: 8 }), sh = q.add(100, 9), p = q.add(95, 0); sh.mask(rect(-95, -14, 345, 34), { c: '#17191e', alpha: 0.16 }); redPen(p); q.done(); q.only(t, until); stir(q, t, t + 0.6); q.calm = true; let o; q.live = (T, s) => { o ||= [where(t), size(t)]; const u = clamp((T - t) / 0.34), e = u < 0.7 ? (u / 0.7) ** 2 : 1 - 0.12 * Math.sin((u - 0.7) / 0.3 * Math.PI); s.x = o[0][0]; s.y = o[0][1]; s.k = o[1]; s.r = lerp(-40, r, e); if (off !== undefined && T > off) { const v = T - off; s.x -= 2200 * v * v; s.y += 60 * v; s.r -= 420 * v; } }; if (off !== undefined) { stir(q, off, off + 0.9); q.only(t, off + 0.9); } b.sfx(t + 0.24, 'latch', { gain: -11 }); return q; },
  };
  const state = T => { let [x, y, lift] = where(T); for (const [t, h, d] of taps) if (T > t - d && T < t + d * 0.7) lift = Math.max(lift, T <= t ? h * Math.sin(Math.PI * clamp((T - t + d) / d)) : h * 0.35 * Math.sin(Math.PI * clamp((T - t) / (d * 0.7)))); let wob = 1; for (const [t0, t1, amp] of shakes) if (T >= t0 && T < t1) { x += amp * Math.sin(T * 71); y += amp * 0.6 * Math.cos(T * 83); wob = 0; } if (wob) { x += vn(T * 0.8, 3) * 1.6; y += vn(T * 0.7, 9) * 1.8; } return [x, y, lift]; }, vn = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(noise(i, s), noise(i + 1, s), u) * 2 - 1; }, size = T => k * (b.s ? b.camera(T).z : 1) ** -0.52;
  const swing = T => { let v = 0; for (const [t, r, d] of leans) { if (T <= t) break; v = lerp(v, r, d ? ease.inout(clamp((T - t) / d)) : 1); } return v; };
  D.size = size; D.state = state;
  g.live = (T, s) => { const [x, y, lift] = state(T), q = size(T), m = q / k; s.x = x + lift * 0.22 * m; s.y = y - lift * m; s.k = q; s.r = clamp((x - 1300) / 190, -7, 4) + vn(T * 0.6, 5) * 0.7 - lift * 0.12 + swing(T); };
  foot.live = (T, s) => { const [x, y, lift] = state(T), q = size(T) / k; s.x = x + lift * 0.4 * q; s.y = y + 4 * q; s.k = q * (0.55 + clamp(lift / 40) * 0.75); };
  return D;
}
/** Something light that is thrown and comes to rest: an arc, two small bounces, a turn. from, to: [x, y]; from may be a function. */
export function toss(g, t, { from, to, up = 120, dur = 0.56, turn = 360, rest = 0 } = {}) {
  const P = [[0, dur, up], [dur, 0.2, up * 0.13], [dur + 0.2, 0.12, up * 0.03]], end = dur + 0.32; stir(g, t, t + end + 0.05); g.calm = true;
  g.live = (T, s) => { const u = clamp(T - t, 0, end), a = typeof from === 'function' ? (g._from ||= from()) : from, q = clamp(u / dur), x = lerp(a[0], to[0], q * 0.86 + 0.14 * clamp(u / end)); let y = lerp(a[1], to[1], q ** 1.7); for (const [t0, d, h] of P) if (u >= t0 && u < t0 + d) { const w = (u - t0) / d; y -= 4 * h * w * (1 - w); } s.x = x; s.y = y; s.r = rest + turn * (1 - clamp(u / end)) ** 1.6; }; return g;
}

// ------------------------------------------------------------------ words
/** How wide words are in the pen's hand, and words broken into lines that fit. */
export const wide = (str, size, face = 'pen') => { const F = HAND[face], seen = {}; let X = 0, prev = ''; for (const ch of str) { const G = F.glyphs[ch] || F.glyphs['?'], v = G[(seen[ch] = (seen[ch] ?? -1) + 1) % G.length]; X += (F.kern[prev + ch] || 0) + v.a; prev = ch; } return X * size / 1000; };
export const wrap = (str, size, w, face) => { const out = ['']; for (const q of str.split(' ')) { const t = out.at(-1) ? out.at(-1) + ' ' + q : q; if (out.at(-1) && wide(t, size, face) > w) out.push(q); else out[out.length - 1] = t; } return out; };
/** Several lines, left-aligned, as one group: words(g, 'a long sentence', { x, y, size, w, lead }). y is the baseline of the first line. Returns the group, with .n lines and .lines[i]. */
export function words(g, str, { x = 0, y = 0, size = 40, w = 500, lead = 1.2, face, pen = 'ink', read, max, ...o } = {}) { const q = g.add(), L = Array.isArray(str) ? str : wrap(str, size, w, face); q.lines = L.map((l, i) => q.write(l, { x, y: y + i * size * lead, size, face, pen, read, ...o })); q.n = L.length; return q; }

/** Words that stand there one after the other, as they are said or typed. when(i): the film second of word i. */
export function typed(g, str, { x = 0, y = 0, size = 40, w = 500, lead = 1.2, face, pen = 'ink', ...o } = {}, when = () => 0) { const q = g.add(); let i = 0; q.words = []; wrap(str, size, w, face).forEach((ln, li) => { let X = x; for (const t of ln.split(' ')) { const n = q.write(t, { x: X, y: y + li * size * lead, size, face, pen, ...o }); n.done().only(when(i), EVER); q.words.push(n); X += wide(t + ' ', size, face); i++; } }); return q; }

// ------------------------------------------------------------------ 1 the sheet
const CX = SHEET.x + SHEET.w / 2, H = SHEET.row, COL = { num: 125, ref: 150, name: 314, value: 946, cur: 957, date: 1048, end: 1200 };
/** The broker's list. list: rows of C.csv(). Every row is a strip of paper; the strips lie edge to edge, and where one is taken away you see the board.
 *    const S = C.brokerSheet(b, LIST);  const r = S.row('C-40815');            row(ref, n): the n-th row with that number
 *  S.y(i): height of row i on the board while the sheet is whole (0 is the first row under the header). S.rows: all rows, in the order of the file.
 *  r.mark: a group on the strip for what is written on it; it moves with the strip. Its units: C.at.x(board x), and 0 is the middle of the row.
 *  r.hl('value', t): yellow over a column, returns the group (end it with only). r.digits[i]: one of the last three digits; r.num(3, t): a red number in the margin; r.strike(t)
 *  S.slot(after, t): the sheet opens under row `after`; everything below slides down. S.close(after, t). S.lift(i, t, back): a row comes off and lies on the air. S.forward(t) S.back(t) */
export function brokerSheet(b, list, { z = 2, size = 35.5 } = {}) {
  const mid = SHEET.y + H * 6, G = b.add(CX, mid, { z }), under = G.add(), hole = G.add(), body = G.add(), yc = i => H * (i + 1.5) - H * 6, rows = [], W = SHEET.w, x = q => q - CX;
  const paper = (g, i, last) => { g.mask(rect(-W / 2, -H / 2, W, H + (last ? 0 : 1)), { c: i < 0 ? 'blue' : i % 2 ? BAR : '#ffffff' }); g.add().pen(`M${-W / 2},${-H / 2} L${-W / 2},${H / 2}`, 6, { rough: 0.25, taper: [0, 0] }).pen(`M${W / 2},${-H / 2} L${W / 2},${H / 2}`, 6, { rough: 0.25, taper: [0, 0] }); };
  const strip = (parent, r, i) => { const g = parent.add(0, yc(i)), last = i === list.length - 1, s = { g, i, ref: r.Ref, data: r, digits: [] }; paper(g, i, last); if (last) g.add().pen(`M${-W / 2 - 2},${H / 2} L${W / 2 + 2},${H / 2}`, 7, { rough: 0.3 }); const o = { size, pen: 'blue', read: false, y: 12 };
    s.refs = g.add(); s.lead = s.refs.write(r.Ref.slice(0, 4), { x: x(COL.ref), ...o }); let X = x(COL.ref) + s.lead.w; for (const ch of r.Ref.slice(4)) { const w = wide(ch, size); s.digits.push(s.refs.add(X + w / 2, 0, {}, q => q.write(ch, { x: 0, align: 'center', ...o }))); X += w; } s.refEnd = X;
    s.name = g.write(r.Name, { x: x(COL.name), ...o, size: size * 0.95 }); s.value = g.write(money(r.Value), { x: x(COL.value), align: 'right', tab: 590, ...o }); s.cur = g.write(r.Currency, { x: x(COL.cur), ...o, size: size * 0.84 }); s.date = g.write(r['Priced on'].replace(/ 20\d\d$/, ''), { x: x(COL.date), ...o, size: size * 0.96 }); g.done(); s.lit = g.add(); s.mark = g.add();
    const span = { ref: [x(COL.ref) - 6, X + 4], digits: [x(COL.ref) + s.lead.w - 3, X + 4], name: [x(COL.name) - 6, x(COL.name) + s.name.w + 6], value: [x(COL.value) - s.value.w - 6, x(COL.value) + 4], cur: [x(COL.cur) - 5, x(COL.cur) + s.cur.w + 6], date: [x(COL.date) - 6, x(COL.date) + s.date.w + 6], row: [-W / 2 + 10, W / 2 - 10], money: [x(COL.value) - s.value.w - 6, x(COL.cur) + s.cur.w + 6] }; s.span = span;
    s.hl = (what, t, dur = 0.22, until = EVER) => { const q = s.lit.add(), [p, e] = span[what]; q.highlight(p, 0, e, { w: what === 'row' ? H - 10 : H - 16, tilt: 1 }).draw(t, dur, { hands: 1 }); return q.only(-EVER, until); };
    s.num = (n, t, dur = 0.16) => s.mark.write(String(n), { x: x(COL.num), y: 15, size: 44, align: 'center', pen: 'red', read: false }).draw(t, dur, { hands: 1.2 });
    s.strike = (t, dur = 0.4) => s.mark.add().pen(`M${-W / 2 + 26},4 C${-W * 0.2},-7 ${W * 0.12},8 ${W / 2 - 22},-3`, 8, { c: 'red' }).draw(t, dur);
    s.tick = (t, dur = 0.14, c = 'ink') => s.mark.add(W / 2 + 30, 0).pen('M-12,1 C-8,5 -5,9 -3,13 C2,0 8,-9 15,-15', 6, { c }).draw(t, dur);
    s.world = (T, bx, dy = 0) => g.world(T, x(bx), dy); return s; };
  const shade = i => under.add(0, yc(i)).mask(rect(-W / 2 + 9, -H / 2 + 11, W, H), { c: SHADE }), dark = [shade(-1)]; list.forEach((_, i) => dark.push(shade(i))); under.done();
  for (let i = list.length - 1; i >= 0; i--) rows[i] = strip(body, list[i], i);
  const head = body.add(0, yc(-1)); paper(head, -1); head.add().pen(`M${-W / 2 - 2},${-H / 2} L${W / 2 + 2},${-H / 2}`, 7, { rough: 0.3 }); for (const [t, c, a] of [['Ref', COL.ref], ['Name', COL.name], ['Value', COL.value, 'right'], ['Priced on', COL.date - 6]]) head.write(t, { x: x(c), y: 11, size: 31, pen: 'white', align: a, read: false }); head.done();
  const off = rows.map(() => 0), shift = (from, dy, t, dur, ease) => { for (let i = from; i < rows.length; i++) { off[i] += dy; rows[i].g.move(t, { y: yc(i) + off[i] }, dur, ease); dark[i + 1].move(t, { y: yc(i) + off[i] }, dur, ease); } };
  const S = {
    g: G, head, rows, hole, body, under, y: i => SHEET.y + H * (i + 1.5), yc, row: (ref, n = 1) => rows.filter(r => r.ref === ref)[n - 1], at: { x }, off,
    /** A dashed place as wide as the sheet, under the strips: it is seen as soon as a strip leaves. */
    place: (y, from, to = EVER) => { const q = hole.add(0, y); dashBox(q, -W / 2 + 12, -H / 2 + 7, W - 24, H - 14, 5); q.done().only(from, to); return q; },
    slot(after, t, { dur = 0.42, ease = 'drop' } = {}) { const y = yc(after + 1) + off[after]; S.gap = { y, board: mid + y, i: after }; S.place(y, t - 0.05); shift(after + 1, H, t, dur, ease); return S.gap; },
    close(after, t, { dur = 0.4, ease = 'inout' } = {}) { shift(after + 1, -H, t, dur, ease); },
    forward(t, k = 1.022, dur = 0.4) { G.move(t, { k }, dur, 'out'); under.move(t, { x: 7, y: 9 }, dur, 'out'); return S; }, back(t, dur = 0.35) { G.move(t, { k: 1 }, dur, 'inout'); under.move(t, { x: 0, y: 0 }, dur, 'inout'); return S; },
    /** Row i comes off the sheet: the strip goes to [dx, dy] from its place, turned by r. back: when it drops into its place again. dress(s): what had been written on it, for example s => { s.num(7, -9, 0); s.tick(-9, 0); } */
    lift(i, t, { to = [60, -96], r = -2.4, back, gone, dur = 0.4, dress } = {}) { const top = b.add(CX, mid, { z: 8 }), s = strip(top, list[i], i); s.g.add().pen(rect(-W / 2, -H / 2, W, H), 5, { rough: 0.3, taper: [0, 0] }).done(); if (dress) { dress(s); s.mark.done(); } const y = yc(i) + off[i], sh = top.add(0, y); s.g.base.y = y; top.kids.reverse(); sh.mask(rect(-W / 2 + 16, -H / 2 + 20, W, H), { c: '#17191e', alpha: 0.16 }).done(); const end = back !== undefined ? back + 0.26 : gone ?? EVER; for (const q of [s.g, sh]) { q.move(t, { x: to[0], y: y + to[1], r }, dur, 'out'); if (back !== undefined) q.move(back, { x: 0, y, r: 0 }, 0.26, 'drop'); } top.only(t, end); rows[i].g.during([-EVER, t], ...(end < EVER && back !== undefined ? [[end, EVER]] : [])); dark[i + 1].during([-EVER, t], ...(end < EVER && back !== undefined ? [[end, EVER]] : [])); return s; },
  };
  return S;
}
export const at = { x: q => q - CX, col: COL, row: H };

// ------------------------------------------------------------------ 2 the form
/** The bank's form. box and line: where a number and a name go. f.unit(['Singapore', 'dollars']): the words beside the box.
 *  read: [from, to], the stretch in which its words are meant to be read (for lint: later they are only there, and a close view may cut them).
 *    const F = C.bankForm(b); F.g moves the whole form; F.ink: a group on it, in board pixels, for everything that is written on the form */
export function bankForm(b, { z = 2, ask = ['What are your', 'investments worth?'], unit = ['Singapore', 'dollars'], read } = {}) {
  const { x, y, w, h } = FORM, cx = x + w / 2, cy = y + h / 2, g = b.add(cx, cy, { z }), i = g.add(-cx, -cy), box = { x: 1286, y: 194, w: 392, h: 104 }, line = { x0: 1288, x1: 1812, y: 350 };
  i.add().mask(rect(x + 9, y + 11, w, h), { c: SHADE }); i.add().solid(rect(x, y, w, h), 7, { fill: '#ffffff', rough: 0.5 }); ask.forEach((t, n) => i.write(t, { x: 1288, y: 134 + n * 46, size: 43, read })); const edge = i.add(); i.add().pen(rect(box.x, box.y, box.w, box.h), 6, { rough: 0.5 }); const u = i.add(); unit.forEach((t, n) => u.write(t, { x: 1692, y: 240 + n * 39, size: 40, face: 'note', read })); i.add().pen(`M${line.x0},${line.y} L${line.x1},${line.y - 1}`, 5); i.write('Signed', { x: 1290, y: 389, size: 40, face: 'note', read }); g.done();
  return { g, box: { ...box, cx: box.x + box.w / 2, cy: box.y + box.h / 2 }, line, unit: u, edge, ink: i.add(), lit: (t, dur = 0.35, until = EVER) => edge.add().pen(rect(box.x - 2, box.y - 2, box.w + 4, box.h + 4), 20, { c: 'hl', kind: 'felt', taper: [0, 0] }).draw(t, dur).only(-EVER, until) };
}
/** A scrawl that nobody could read. Starts at [x, y] on the line, 420 wide. */
export const SCRAWL = 'M0,-14 C8,-66 34,-76 34,-36 C34,2 6,30 14,-4 C22,-34 64,-30 72,-14 C82,4 62,10 76,-12 C88,-32 100,-22 104,-8 C112,10 122,-16 132,-20 C146,-26 140,6 156,-2 C174,-12 178,-58 202,-66 C222,-72 200,2 220,2 C236,2 240,-24 254,-24 C272,-24 258,4 280,-4 C304,-12 318,-36 372,-44 C408,-48 330,10 96,24';

// ------------------------------------------------------------------ 3 the desk
/** A desk pad: grey, empty, with corners. Things that lie on it belong into C.DESK. */
export function deskPad(b, { z = 1 } = {}) { const { x, y, w, h } = DESK, g = b.add(0, 0, { z }); g.add().mask(rect(x + 8, y + 9, w, h), { c: SHADE }); g.add().solid(rect(x, y, w, h), 5, { fill: PAD, rough: 0.5 }); for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) g.add().solid(`M${cx},${cy} L${cx + sx * 46},${cy} L${cx},${cy + sy * 46} Z`, 4, { fill: '#cfd6de', rough: 0.4 }); return g.done(); }
/** Three things to tick. They are drawn big on the desk, and wait small above the form: k = C.toTick(b, ['the number', 'the hole', 'my name']);
 *  k.draw(i, t): box and words (follow it with the pen: k.item[i]). k.park(t): they go up to their place. k.tick(i, t): the tick, a group for the pen */
export function toTick(b, names, { z = 3, read } = {}) {
  const big = i => [1312, 512 + i * 134], small = [1264, 1486, 1664], item = names.map((n, i) => { const [x, y] = big(i), g = b.add(x, y, { z }); g.box = g.add().pen('M-2,-34 L70,-36 L68,36 L0,34 L-1,-37', 8, { c: 'red' }); g.word = g.write(n, { x: 104, y: 24, size: 72, pen: 'red', read }); g.ticks = g.add(); return g; });
  return { item, draw: (i, t, dur = 0.7) => item[i].draw(t, dur, { hands: 1.1 }), park: (t, dur = 0.5) => item.forEach((g, i) => g.move(t + i * 0.07, { x: small[i], y: 48, k: 0.41 }, dur, 'move')), hop: (i, t) => item[i].move(t, { y: 38, k: 0.43 }, 0.12, 'out').move(t + 0.16, { y: 48, k: 0.41 }, 0.24, 'in'), tick: (i, t, dur = 0.28) => item[i].ticks.add().pen('M8,-6 C18,6 24,16 30,28 C44,-8 66,-40 92,-60', 13, { c: 'red' }).draw(t, dur) };
}
/** A chat, drawn on the desk: a window with a name and nothing of a real product. ch.ink: a group on it for everything written in it, in board pixels.
 *    const ch = C.chatWindow(b); ch.g.only(t0, t1); ch.box: the message box; ch.press(t): the send button goes down */
export function chatWindow(b, { z = 3, name = 'Claude', compose = true, read } = {}) {
  const { x, y, w, h } = DESK, cx = x + w / 2, cy = y + h / 2, g = b.add(cx, cy, { z }), i = g.add(-cx, -cy), box = { x: x + 16, y: y + 64, w: w - 32, h: h - 80 };
  i.add().mask(rect(x + 9, y + 11, w, h), { c: SHADE }); i.add().solid(rect(x, y, w, h), 7, { fill: '#ffffff', rough: 0.5 }).pen(`M${x},${y + 50} L${x + w},${y + 49}`, 5); for (const n of [0, 1, 2]) i.add().oval(x + 30 + n * 27, y + 25, 8, 8, 4); i.write(name, { x: cx, y: y + 37, size: 36, align: 'center', read });
  const c = i.add(); if (compose) c.solid(`M${box.x + 18},${box.y} L${box.x + box.w - 18},${box.y} Q${box.x + box.w},${box.y} ${box.x + box.w},${box.y + 18} L${box.x + box.w},${box.y + box.h - 18} Q${box.x + box.w},${box.y + box.h} ${box.x + box.w - 18},${box.y + box.h} L${box.x + 18},${box.y + box.h} Q${box.x},${box.y + box.h} ${box.x},${box.y + box.h - 18} L${box.x},${box.y + 18} Q${box.x},${box.y} ${box.x + 18},${box.y} Z`, 5, { rough: 0.5 });
  const sx = box.x + box.w - 44, sy = box.y + box.h - 42, send = c.add(sx, sy); send.add().solid(rect(-27, -27, 54, 54), 5, { fill: 'ink' }).pen('M0,16 L0,-14', 7, { c: 'white', phase: 2 }).pen('M-12,-3 L0,-16 L12,-3', 7, { c: 'white', phase: 2 }); if (!compose) c.done().only(-9, -8); g.done();
  return { g, box, send: [sx, sy], compose: c, ink: i.add(), press: t => send.move(t, { k: 0.8 }, 0.07, 'out').move(t + 0.12, { k: 1 }, 0.25, 'snap') };
}
/** Your broker's app: a phone with a figure and a short blue line for every holding. No names, no amounts, and no real product.
 *    const p = C.phoneList(b, { n: 10 }); p.g.draw(t, 0.8); p.line[i]; p.count([[t, 11], [t2, 10]]): what the figure says from when on */
export function phoneList(b, { z = 3, n = 10, x = DESK.x + DESK.w / 2, y = DESK.y + DESK.h / 2 } = {}) {
  const g = b.add(x, y, { z }), w = 300, h = 452, body = 'M-118,-226 L118,-226 Q150,-226 150,-194 L150,194 Q150,226 118,226 L-118,226 Q-150,226 -150,194 L-150,-194 Q-150,-226 -118,-226 Z', scr = 'M-112,-208 L112,-208 Q134,-208 134,-186 L134,186 Q134,208 112,208 L-112,208 Q-134,208 -134,186 L-134,-186 Q-134,-208 -112,-208 Z';
  g.add().mask(body.replace(/(-?\d+),(-?\d+)/g, (_, a, c) => `${+a + 9},${+c + 10}`), { c: SHADE }); g.add().solid(body, 7, { fill: 'ink' }).mask(scr, { c: '#ffffff' }); g.add().pen('M-26,-216 L26,-216', 6, { c: '#5b636d' }); g.write('Holdings', { x: -110, y: -146, size: 34, face: 'note', pen: 'blue', read: false }); const L = [92, 70, 104, 84, 62, 96, 74, 108, 40, 44, 88], yy = i => -84 + i * 26, line = [], fig = g.add(66, -128);
  for (let i = 0; i < n; i++) line.push(g.add(0, yy(i), {}, q => q.pen(`M-108,0 L${-108 + L[i % 11]},-1`, 9, { c: 'blue', taper: [0, 0] }).pen(`M${66 - (i * 7) % 18},0 L108,-1`, 9, { c: 'blue', taper: [0, 0] })));
  return { g, line, fig, yy, w, h, count(list) { list.forEach(([t, v], i) => { const q = fig.add(); q.write(String(v), { x: 0, y: 0, size: 96, align: 'center', pen: 'blue', read: false }).done(); q.only(t, list[i + 1]?.[0] ?? EVER); if (i) q.pop(t, { from: 1.35, dur: 0.25 }); q.only(t, list[i + 1]?.[0] ?? EVER); }); return this; } };
}
/** One small square for every answer of a test: 20 across, one row for each size of Claude. on: [[column, row], ...] of the answers that saw it. x, y: the top left corner of the block.
 *    const A = C.answers(b, 1356, 700, { on }); A.roll(t, 0.7); A.dots(t, 0.5); A.wave(t): the others hop once; A.spot([c, r]): where a square is on the board, for C.thread; A.sq[r][c]: the group of a square; A.g.move(...) takes all of it along */
export function answers(b, x, y, { on = [], rows = 3, per = 20, step = 24, size = 17, names = ['small', 'middle', 'large'], z = 3 } = {}) {
  const g = b.add(x, y, { z }), sq = [], dot = [], tag = g.add(), over = names.length ? tag.mask(rect(-74, -2, 66, rows * step + 4), { c: PAD }) : 0, at = ([c, r]) => [(c + 0.5) * step, (r + 0.5) * step], is = (c, r) => on.some(p => p[0] === c && p[1] === r); for (let r = 0; r < rows; r++) { sq.push([]); for (let c = 0; c < per; c++) sq[r].push(g.add(...at([c, r]), {}, q => q.solid(rect(-size / 2, -size / 2, size, size), 3.2, { rough: 0.3 }))); names[r] && tag.write(names[r], { x: -12, y: (r + 0.5) * step + 8, size: 27, face: 'note', align: 'right', read: false }); }
  for (const p of on) dot.push(g.add(...at(p), {}, q => q.dot(0, 0, 6)));
  return { g, sq, at, on, is, tag, dot, w: per * step, h: rows * step, spot: p => T => g.world(T, ...at(p)), roll(t, dur = 0.7, from = 760) { tag.done().only(t, EVER); sq.forEach((R, r) => R.forEach((q, c) => { const s = t + dur * (c / per) * 0.7 + r * 0.05, [X] = at([c, r]); q.done().only(s, EVER); q.base.x = X + from; q.move(s, { x: X }, dur * 0.6, 'out'); })); return this; }, dots(t, dur = 0.5) { dot.forEach((q, i) => q.draw(t + dur * i / Math.max(1, dot.length), 0.08)); return this; }, wave(t, each = 0.016, h = 9) { let n = 0; sq.forEach((R, r) => R.forEach((q, c) => { if (!is(c, r)) hop(q, t + n++ * each, h, at([c, r])[1]); })); return this; } };
}
/** One short hop, up and down again. y: where the group stands, if it has been moved since it was made. */
export const hop = (g, t, h = 10, y = g.base.y) => g.move(t, { y: y - h }, 0.09, 'out').move(t + 0.1, { y }, 0.18, 'in');
/** The four lines that go in front of a question, short. On a slip of paper: s.line[i] is a group, s.g the slip. x, y: its middle. */
export function slipOfLines(b, lines, { x = 1550, y = 544, w = 560, h = 176, size = 33, c = '#5b636d', z = 4 } = {}) { const g = b.add(x, y, { z }), top = -h / 2 + 14, step = (h - 28) / lines.length; g.add().mask(rect(-w / 2 + 8, -h / 2 + 10, w, h), { c: SHADE }); g.add().solid(rect(-w / 2, -h / 2, w, h), 6, { fill: '#ffffff', rough: 0.5 }); const line = lines.map((t, i) => { const q = g.add(-w / 2 + 22, top + step * (i + 0.5) + size * 0.34); q.write(`${i + 1}`, { size, pen: c, read: false }); q.write(t, { x: 34, size, pen: c, read: false }); return q; }); g.done(); return { g, line, w, h, y: i => y + top + step * (i + 0.5), x0: x - w / 2 + 56 }; }
/** An open folder on the desk with the files of the lecture. f.row[i]: a group for each name; f.hl(i, t): yellow */
export function folderOpen(b, names, { z = 3, title = 'Downloads' } = {}) {
  const { x, y, w, h } = DESK, g = b.add(x + w / 2, y + h / 2, { z }), W = w - 40, T = -h / 2 + 24, back = `M${-W / 2},${T + 44} L${-W / 2},${T + 14} Q${-W / 2},${T} ${-W / 2 + 14},${T} L${-W / 2 + 210},${T} L${-W / 2 + 244},${T + 40} L${W / 2 - 12},${T + 40} L${W / 2},${T + 52} L${W / 2},${h / 2 - 22} L${-W / 2},${h / 2 - 22} Z`; g.add().mask(back.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, c) => `${+a + 8},${+c + 10}`), { c: '#cfd6de' }); g.add().solid(back, 7, { fill: '#c9d2dc', rough: 0.6 }); g.write(title, { x: -W / 2 + 26, y: T + 33, size: 34, face: 'note' }); const sheet = g.add(); sheet.solid(rect(-W / 2 + 20, T + 62, W - 40, h - 150), 5, { fill: '#ffffff', rough: 0.5 });
  const row = names.map((n, i) => { const q = g.add(-W / 2 + 44, T + 116 + i * 66); q.add().solid('M0,-30 L20,-30 L32,-18 L32,14 L0,14 Z', 4).pen('M20,-30 L20,-18 L32,-18', 3.4); q.name = q.write(n, { x: 50, y: 6, size: 37 }); return q; }); const front = g.add(); front.solid(`M${-W / 2 - 6},${h / 2 - 78} L${W / 2 + 6},${h / 2 - 82} L${W / 2 - 4},${h / 2 - 18} L${-W / 2 + 4},${h / 2 - 18} Z`, 7, { fill: '#dfe5ec', rough: 0.6 });
  return { g, row, hl: (i, t, dur = 0.4) => row[i].add().highlight(40, -6, row[i].name.w + 60, { w: 48 }).draw(t, dur) };
}

// ------------------------------------------------------------------ the page with five boxes
export const FIVE = ['What I own', 'What it costs', 'What overlaps', "What I said I'd do", 'What the AI got wrong'];
/** The learner's page, the picture of the whole course. p.y(i): the middle of box i; p.ink: a group on the page, in board pixels, for what is written in the boxes.
 *    const p = C.fivePage(b); p.g.move(...); p.scribble(i, t, t2): grey pencil lines for a moment, for boxes that a later section fills */
export function fivePage(b, { z = 3, names = FIVE, read } = {}) {
  const { x, y, w, h } = PAGE, cx = x + w / 2, cy = y + h / 2, g = b.add(cx, cy, { z }), i = g.add(-cx, -cy), hh = h / names.length, top = n => y + n * hh; i.add().mask(rect(x + 9, y + 12, w, h), { c: SHADE }); i.add().solid(rect(x, y, w, h), 8, { fill: '#ffffff', rough: 0.5 }); names.forEach((t, n) => { if (n) i.add().pen(`M${x},${top(n)} L${x + w},${top(n) - 1}`, 5); i.write(t, { x: x + 24, y: top(n) + 45, size: 41, read }); }); g.done();
  return { g, y: n => top(n) + hh / 2, top, hh, ink: i.add(), scribble(n, t, t2) { const q = i.add(); [0, 1, 2].forEach(k => q.pen(`M${x + 28},${top(n) + 78 + k * 27} C${x + 150},${top(n) + 72 + k * 27} ${x + 260},${top(n) + 84 + k * 27} ${x + 500 - ((n * 3 + k) % 3) * 90},${top(n) + 77 + k * 27}`, 6, { c: 'grey' })); q.draw(t, Math.min(0.5, (t2 - t) * 0.5), { hands: 2 }); q.only(-EVER, t2); return q; } };
}

// ------------------------------------------------------------------ small print, and the light
const small = (s, cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; s.hud.appendChild(e); return e; };
/** The line at the bottom right that is there in every scene of every lecture. big: [from, to] in scene seconds or phrases: it grows to 44 px for as long as that lasts. */
export function always(s, { big, text = ALWAYS } = {}) { const e = small(s, 'sim', safe(text)); e.style.transformOrigin = '100% 100%'; e.style.zIndex = 3; if (big) { s.tl.to(e, { scale: 44 / 29, y: -6, duration: 0.45, ease: 'snap' }, s.at(big[0])); s.tl.to(e, { scale: 1, y: 0, duration: 0.4, ease: 'inout' }, typeof big[1] === 'number' ? big[1] : s.at(big[1])); } return e; }
/** The source, or what kind of picture this is, at the bottom left. It slides up from under the frame. One string for each line. Only the last line has to be short (55 signs), because the line on the right stands beside it. */
export function slip(s, lines, at = 0, { until } = {}) { const L = [].concat(lines), e = small(s, 'src', L.map(t => `<div style="width:max-content;background:#fdfdfc;padding:5px 18px 6px">${safe(t)}</div>`).join('')), t = s.at(at), H = 190; e.style.cssText += ';padding:0;background:none;max-width:none'; if (t > 0.05) s.tl.fromTo(e, { y: H }, { y: 0, duration: 0.3, ease: 'out' }, t); if (until !== undefined) s.tl.to(e, { y: H, duration: 0.22, ease: 'in' }, s.at(until)); return e; }
/** The light goes down on one spot: a dark ring that closes. x, y: board point; stops: [[time, radius in frame pixels], ...] */
export function iris(b, x, y, stops, { ease = u => u * u * (3 - 2 * u) } = {}) { const g = b.over(b.add(0, 0)); g.calm = true; g.only(stops[0][0], EVER); for (let i = 1; i < stops.length; i++) stir(g, stops[i - 1][0], stops[i][0]); return alive(g, (c, T, k, z) => { let i = 0; while (i < stops.length - 1 && T >= stops[i + 1][0]) i++; const a = stops[i], n = stops[Math.min(i + 1, stops.length - 1)], u = n[0] > a[0] ? clamp((T - a[0]) / (n[0] - a[0])) : 1, D = c.canvas.width / 1920, r = Math.max(0, lerp(a[1], n[1], ease(u))) * D / z; c.beginPath(); c.rect(x - 6000, y - 6000, 12000, 12000); if (r > 0.5) c.arc(x, y, r, 0, Math.PI * 2, true); c.fillStyle = INK.ink; c.fill('evenodd'); }); }
/** A clock that ticks once a second from t0 to t1. Returns the times, for the watch on the wrist: C.drive(b, { ticks }).
 *  but: [[from, to], ...] where it stands still. loud: [[from, to, gain], ...] where every beat has a small tick of its own (the mixer of a lecture puts those far back, behind the voice).
 *  run: [[t, n], ...] the real clock of the library, 12 beats n times, up to the last beat before t: for the seconds in which somebody looks, waits or holds his breath. It takes one of the few places that the mixer keeps loud. */
export const clock = (b, t0, t1, { but = [], loud = [[t0, t1, -7]], run = [] } = {}) => {
  const out = [], real = run.map(([t, n = 1, gain = 0]) => { const z = t0 + Math.ceil(t - t0) - 1; return { a: z - 12 * n + 1, z, n, gain }; }).filter(r => r.a >= 0); for (const r of real) for (let i = 0; i < r.n; i++) b.sfx(r.a + 12 * i, 'clock', { gain: r.gain });
  for (let t = t0, n = 0; t < t1; t += 1, n++) { if (but.some(([a, z]) => t >= a && t < z)) continue; out.push(t); const l = loud.find(([a, z]) => t >= a && t < z); if (l && !real.some(r => t > r.a - 0.5 && t < r.z + 0.5)) b.sfx(t, 'tick', { gain: l[2] ?? -7, rate: n % 2 ? 0.8 : 0.9 }); }
  return out;
};
