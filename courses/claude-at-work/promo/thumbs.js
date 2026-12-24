// The course picture, three ideas. Udemy refuses words on it, so there are none, and no letters on a prop either.
// node studio/tools/stills.mjs courses/claude-at-work/promo --scenes thumbs.js --png --width 1920 --out courses/claude-at-work/promo/thumbs --sheet
import { lesson } from 'kit/lesson.js';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';

const X = [0, 3000, 6000], full = 'M-1400,-1000 L1400,-1000 L1400,1000 L-1400,1000 Z';
const place = (b, i, c) => { b.add(X[i] + 960, 540, { z: -50 }).mask(full, { c }); return b.add(X[i], 0); };
/** Something with a flat shadow under it: fn draws the thing, d is its outline. */
const on = (g, x, y, o, d, lo, fn, [dx, dy] = [16, 22]) => { const q = g.add(x, y, o), r = (o.r || 0) * Math.PI / 180, k = o.k || 1, c = Math.cos(r), s = Math.sin(r); q.add((dx * c + dy * s) / k, (dy * c - dx * s) / k).mask(d, { c: lo }); fn(q.add()); return q; };
const sheet = (w, h) => `M${-w / 2},${-h / 2} L${w / 2},${-h / 2} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`;
const loose = (g, x, y, r, k, lo, seed) => on(g, x, y, { r, k }, sheet(300, 390), lo, q => { q.solid(sheet(300, 390), 8); for (let i = 0; i < 6; i++) A.scrawl(q, -118, -136 + i * 56, [226, 190, 236, 150, 214, 120][(i + seed) % 6], { h: 26, seed: seed * 7 + i, wt: 6 }); });
const note = (g, x, y, r, k, lo, seed) => on(g, x, y, { r, k }, sheet(190, 190), lo, q => { q.solid(sheet(190, 190), 7, { fill: 'hl' }); for (let i = 0; i < 3; i++) A.scrawl(q, -70, -46 + i * 48, [140, 110, 80][(i + seed) % 3], { h: 22, seed: seed * 5 + i, wt: 6 }); });
const ball = (g, x, y, k, lo) => on(g, x, y, { k }, 'M-38,-4 A38,38 0 1 1 38,-4 A38,38 0 1 1 -38,-4 Z', lo, q => O.paperBall(q));
const clean = (q, w, h, { rows = 4, wt = 15 } = {}) => { const l = -w / 2 + w * 0.13, step = h * 0.62 / rows; q.pen(`M${l},${-h * 0.32} L${l + w * 0.5},${-h * 0.325}`, wt * 1.9, { c: 'blue' }); for (let i = 1; i <= rows; i++) q.pen(`M${l},${-h * 0.32 + i * step} L${l + w * [0.74, 0.66, 0.74, 0.4][(i - 1) % 4]},${-h * 0.325 + i * step}`, wt, { c: 'grey' }); };

export default lesson({ dots: 0, voiceLabel: false, board(b) {
  // ---- 1: a storm of notes, and one page that you can send
  const a = place(b, 0, '#a5dcc7'), lo = '#7fbfa7';
  for (const [i, [x, y, r, k]] of [[150, 210, -21, 1.15], [470, 520, 13, 1.2], [120, 760, 16, 1.2], [560, 110, 24, 1], [1700, 190, 17, 1.05], [1830, 640, -14, 1.15], [420, 960, -11, 1.15], [1290, 60, -9, 0.9]].entries()) loose(a, x, y, r, k, lo, i + 1);
  for (const [i, [x, y, r, k]] of [[340, 270, 9, 1.05], [700, 330, -13, 1], [250, 520, -12, 0.95], [1560, 420, 10, 0.95], [640, 760, 15, 1.1], [1780, 940, 8, 1.1]].entries()) note(a, x, y, r, k, lo, i + 2);
  for (const [x, y, k] of [[760, 560, 2], [300, 690, 1.8], [890, 180, 1.7], [1880, 400, 1.9], [150, 1000, 2.2], [1500, 170, 1.6]]) ball(a, x, y, k, lo);
  const me = O.cast(a.add(1150, 985, { k: 2.75 }), 'you', { pose: 'hold', sheet: [276, 176] }); clean(me.paper.add(0, 2), 262, 168, { rows: 3, wt: 8 }); O.tick(me.paper.add(96, 34), { s: 62 }); me.look(-1, -2, 6, 0.01);

  // ---- 2: it reads well, and one line is wrong
  const s = place(b, 1, '#1f57b8'), dk = '#143f8d', W = 1180, H = 1320;
  on(s, 760, 760, { r: -5 }, sheet(W, H), dk, q => { q.solid(sheet(W, H), 16); const l = -W / 2 + 130; q.pen(`M${l},-500 L${l + 560},-506`, 44, { c: 'ink' }); [820, 900, 760, 0, 500, 860, 800].forEach((w, i) => w && q.pen(`M${l},${-370 + i * 132} L${l + w},${-374 + i * 132}`, 26, { c: 'grey' }));
    q.pen(`M${l},26 L${l + 560},22`, 40, { c: 'red' }); }, [30, 40]);
  const m = s.add(1190, 520, { k: 3.7 }); O.magnifier(m, { r: 90, eye: true }).look(-1, -10, 4);

  // ---- 3: the work is done, and it is early
  const l = place(b, 2, '#cfc9f1'), ll = '#aca3df'; O.wallClock(l.add(1560, 300), { r: 200, at: '3:00', numbers: false });
  const d = O.atDesk(l.add(900, 700, { k: 1.75 }), 'you', { pose: 'wave', laptop: false }); d.person.look(-1, 6, -2, 0.01);
  O.inTray(d.top.add(-215, 24, { k: 0.62 }), { n: 0, label: '' }); O.mug(d.top.add(250, 26, { k: 0.95 }));
  on(l, 520, 330, { r: -6, k: 1 }, sheet(330, 430), ll, q => { q.solid(sheet(330, 430), 10); clean(q, 330, 430); O.tick(q.add(110, 150), { s: 150 }); });
}, scenes: { 'image-page': (s, L) => { L.start(960, 540, 1); }, 'image-check': (s, L) => { L.start(3960, 540, 1); }, 'image-early': (s, L) => { L.start(6960, 540, 1); } } });
