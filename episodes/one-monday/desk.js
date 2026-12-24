// The master picture: one desk, seen from above, through the whole day.
import * as W from './world.js';
const { C, O, dice, noise } = W;

export const PILE = { mail: [640, 900], notes: [1690, 690], rows: [2470, 800], lease: [3230, 1120], card: [2060, 1540], clock: [3400, 400] };
/** Where the twenty envelopes come down on the first morning. */
const RAIN = [[1130, 1270], [420, 430], [2790, 850], [1700, 900], [2960, 1330], [1640, 400], [2380, 1240], [500, 880], [3420, 900], [1050, 480], [2900, 420], [1740, 1500], [560, 1330], [2330, 560], [1130, 860], [3480, 1420], [2380, 1690], [930, 1680], [3080, 1720], [1920, 1140]];

/** An answer that lies on its papers: blue lines, because an AI wrote it. Origin: centre, 500 x 660. */
export function answerSheet(g, { w = 500, h = 660, foot = false, table = false, bold = false, seed = 1, lo } = {}) {
  const p = W.paper(g, w, h, { wt: 7, lo }), q = p.add(-w / 2, -h / 2), r = dice(seed + 20); q.mask(W.rect(6, 6, w - 12, 60), { c: '#dbe8fc' }).pen(`M4,68 L${w - 4},68`, 5); if (bold) q.pen(`M50,122 L${w - 60},120`, 17, { c: 'blue' });
  const n = foot ? 7 : 10; for (let i = bold ? 1 : 0; i < n; i++) { const y = 122 + i * 48; if (table) { q.pen(`M50,${y} L${r(120, 160)},${y}`, 9, { c: 'blue' }).pen(`M200,${y} L${r(300, w - 50)},${y}`, 7, { c: '#7ea6e0' }); } else q.pen(`M50,${y} L${r(w * 0.6, w - 46)},${y}`, i === 0 ? 12 : 7, { c: i === 0 ? 'blue' : '#7ea6e0' }); }
  if (foot) { q.pen(`M40,476 L${w - 40},475`, 4, { c: 'grey' }); for (let i = 0; i < 3; i++) q.pen(`M50,${516 + i * 42} L${r(w * 0.6, w - 60)},${516 + i * 42}`, 6, { c: 'grey' }); } return p;
}

/** Draw the desk for the whole film. Returns handles for the scenes. */
export function desk(b, T) {
  const t = { five: T('five'), promise: T('promise'), start: T('start'), notes: T('notes'), numbers: T('numbers'), lease: T('lease'), card: T('card'), limits: T('limits'), two: T('two'), last: T('last') }, H = {};
  // ---- the floor of a very large office, and other people's desks: seen when the camera backs away in 'limits'
  const fl = b.add(1920, 1080, { z: -90 }).only(t.limits - 0.2, t.two); fl.mask(W.rect(-22000, -13000, 44000, 26000), { c: C.floor }); for (let i = -10; i <= 10; i++) fl.pen(`M${i * 2600},-13000 L${i * 2600},13000`, 26, { c: C.floorLo }); for (let j = -5; j <= 5; j++) fl.pen(`M-22000,${j * 2600 + 300} L22000,${j * 2600 + 300}`, 26, { c: C.floorLo });
  const others = [[-13400, -6900], [-7000, -7300], [200, -7000], [7300, -7200], [13600, -6900], [-13700, -100], [-6900, 300], [7200, 100], [13800, -200], [-13200, 6900], [-6800, 7200], [300, 7100], [7200, 6900], [13500, 7200]]; H.others = others.map(([x, y], i) => { const g = fl.add(x, y, { r: noise(i, 2) * 6 - 3 }); g.add(120, 160).mask(W.rect(-2300, -1400, 4600, 2800, 60), { c: C.floorLo }); g.solid(W.rect(-2300, -1400, 4600, 2800, 60), 60, { fill: '#e3e7ea', c: '#6d747d' }); const s = g.add(); s.solid(W.rect(-900, -900, 1800, 900, 40), 44, { fill: '#cfd5da', c: '#6d747d' }).solid(W.rect(-800, 300, 1600, 560, 40), 40, { fill: '#f3f5f6', c: '#6d747d' }).solid(W.rect(1350, -700, 640, 860), 36, { fill: '#ffffff', c: '#8d959d' }); if (i % 2) s.solid(W.disc(-1650, -500, 230), 40, { fill: '#b9c0c7', c: '#6d747d' }); return g; });
  // ---- the desk itself, and what always lies on it
  const top = b.add(0, 0, { z: -80 }); top.add(60, 80).mask(W.rect(-620, -460, 5080, 3080, 90), { c: C.floorLo }); top.solid(W.rect(-620, -460, 5080, 3080, 90), 16, { fill: C.desk });
  W.plant(b.add(-40, -20, { z: -70 })); W.keyboard(b.add(2080, 1910, { z: -70 }), { w: 1500 }); W.mugTop(b.add(2330, 270, { z: -70 })); const pen = b.add(3640, 1700, { z: -70, r: -70 }); W.pencil(pen); H.pencil = pen;
  const ck = b.add(...PILE.clock, { k: 1.9, z: -60 }); ck.add(9, 13).mask(W.disc(0, 0, 112), { c: C.deskLo }); H.clock = O.wallClock(ck.add(), { at: '08:50' }); H.clockG = ck; const set = (at, h, d = 0.01) => H.clock.set(at, h, d); set(t.promise, '08:53'); set(t.start, '08:55'); set(t.notes, '09:30'); set(t.numbers + 0.04, '11:00', 0.55); set(t.lease + 0.04, '13:10', 0.75); set(t.card, '13:40');

  // ---- twenty envelopes come down (monday), and one arm sweeps them away (five)
  const r = dice(11), land = [-9, -9, -9, -9, 0.22, 0.52, 0.86, 1.16, 1.42, 1.66, 1.88, 2.08, 2.26, 2.42, 2.57, 2.70, 2.82, 2.93, 3.03, 3.34];
  H.rain = RAIN.map(([x, y], i) => { const g = W.env(b, x, y, { r: r(-26, 26), z: i * 0.01 }), at = land[i]; if (at > 0) { W.fall(g, at, { d: i < 8 ? 0.62 : 0.42, k: i === 19 ? 6 : 3.4, dx: r(-300, 300), dy: r(-520, -200), r: r(-60, 60) }); if (i > 4 && i % 2) b.sfx(at, i === 19 ? 'thump' : i % 4 === 1 ? 'paper-flip' : 'paper-slide', { gain: i === 19 ? -4 : -9 + i * 0.2 }); } return g; });
  return H;
}
