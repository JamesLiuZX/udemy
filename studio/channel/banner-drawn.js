// The channel's banner, second idea: the people of our lectures hold up a long till receipt with the name on it.
//   node studio/tools/stills.mjs studio/channel --scenes banner-drawn.js --width 2560 --png --out studio/channel/pictures
import { lesson } from 'kit/lesson.js';
import * as O from 'kit/looks/marker-office.js';
import { SAFE } from './record.js';

const GROUND = '#a5dcc7', LOW = '#7fbfa7', L = SAFE.x - 6, R = SAFE.x + SAFE.w + 6, TOP = SAFE.y + 26, END = SAFE.y + SAFE.h - 30, full = 'M-1400,-1000 L1400,-1000 L1400,1000 L-1400,1000 Z';
/** The strip: long sides a little uneven like real paper, short sides cut like a till receipt. */
const strip = (dx = 0, dy = 0) => {
  const n = 14, long = i => L + (R - L) * i / n, teeth = (x, s) => Array.from({ length: 13 }, (_, i) => [x + (i % 2 ? 20 * s : 0), TOP + (END - TOP) * i / 12]);
  return 'M' + [...Array.from({ length: n + 1 }, (_, i) => [long(i), TOP + Math.sin(i * 1.1) * 3]), ...teeth(R, 1).slice(1, -1), ...Array.from({ length: n + 1 }, (_, i) => [long(n - i), END + Math.sin(i) * 3]), ...teeth(L, -1).reverse().slice(1, -1)].map(([x, y]) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`).join(' L') + ' Z';
};
function banner(b, i, name, size) {
  const g = b.add(i * 3000, 0), base = SAFE.y + SAFE.h - 6; g.add(960, 540, { z: -50 }).mask(full, { c: GROUND });
  // the sky and the meadow, for the television
  O.bunting(g, -40, 40, 960, 60, { sag: 70, n: 9, size: 40 }); O.bunting(g, 960, 60, 1960, 40, { sag: 70, n: 9, size: 40 }); O.bigTent(g.add(960, 372, { k: 0.72 })); O.church(g.add(330, 366, { k: 0.62 })); O.tollVan(g.add(1590, 366, { k: 0.62 }));
  g.pen('M-40,372 C400,364 1500,378 1960,370', 7);
  for (const [x, who, k, dy] of [[78, 'bram', 1, -26], [1846, 'mei', 1, -26], [226, 'you', 1.02, 0], [1696, 'ines', 1.02, 0]]) O.cast(g.add(x, base + dy, { k }), who, { pose: who === 'you' || who === 'ines' ? 'point' : 'down', side: x < 960 ? 1 : -1 }).look(x < 960 ? 1 : -1, 6, 0, 0.01);
  g.add().mask(strip(12, 20), { c: LOW }); g.add().solid(strip(), 9);
  const p = g.add(); p.write(name, { x: 960, y: 552, size, align: 'center' }); p.write('We run the test. You get the receipt.', { x: 960, y: 634, size: 62, face: 'note', align: 'center' });
  // and the desk under it
  O.mug(g.add(250, 985, { k: 1.5 })); O.calculator(g.add(560, 885, { k: 1.05 }), { text: '10,637' }); O.paperBall(g.add(810, 955, { k: 1.4 })); O.magnifier(g.add(1110, 875, { k: 1.1 }), { eye: true }).look(-1, -6, -8); O.padlock(g.add(1390, 905, { k: 1.15 })); O.jigsaw(g.add(1650, 905, { k: 1 }), { s: 150 });
}
const NAMES = [['drawn-tuesday', 'Tested on a Tuesday', 112], ['drawn-twice', 'Marked Twice', 158]];
export default lesson({ dots: 0, voiceLabel: false, board(b) { NAMES.forEach(([, n, size], i) => banner(b, i, n, size)); }, scenes: Object.fromEntries(NAMES.map(([id], i) => [id, (s, d) => { d.start(960 + i * 3000, 540, 1); }])) });
