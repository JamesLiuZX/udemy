// The opener in one picture, in the "marker" look: a list, the name that is on it, and yours.
//   node studio/tools/stills.mjs episodes/looks --scenes marker-thumb.js --scale 2 --png --out episodes/looks/build     -> build/marker-thumb.png (3840 x 2160)
import { film } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';

const picture = film(b => {
  b.cam(0, { x: 960, y: 540, z: 1, r: 0 }, 0);
  const K = 1.62, X = 20, row = i => 505 + (i - 5) * 108 * K, wall = b.add(0, 0);
  wall.felt('M1300,-60 L2000,-60 L2000,1140 L1300,1140 Z', 'hl', { gap: 74, a: -34, slop: 8 });

  // the clerk, looking round the edge of his own book
  const spy = A.registrar(b.add(1474, 812, { k: 1.72, r: 13 }), { long: 400 }); spy.pupils.base.x = -19; spy.pupils.base.y = 9; spy.brows.base.y = -10;
  const book = b.add(X, row(5) - (150 + 5 * 108) * K, { k: K }), L = A.ledger(book), page = book.right; book.lid.only(1e9);
  for (const [i, w, u] of [[3, 420, 170], [4, 330, 130]]) { A.scrawl(page.add(), 70, book.rowY(i), w, { seed: i + 4, h: 44, wt: 6 }); A.scrawl(page.add(), 580, book.rowY(i), u, { seed: i + 60, h: 32, wt: 6 }); }
  page.add().highlight(44, book.rowY(5) - 32, 792, { w: 102 }); page.write('Cede & Co.', { x: 62, y: book.rowY(5) + 2, size: 101, w: 14.5 }); A.scrawl(page.add(), 594, book.rowY(5), 150, { seed: 77, h: 32, wt: 6 });
  page.write('YOU', { x: 66, y: book.rowY(6) + 41, size: 168, pen: 'red', w: 26 });
  page.add(0, 0, g => g.pen(`M26,${book.rowY(6) - 8} C130,${book.rowY(6) - 46} 270,${book.rowY(6) - 6} 424,${book.rowY(6) - 42}`, 24));
  A.grip(b.add(X + 878 * K, 846, { r: 90, k: 1.72 }), 1);

  // the pen that has just crossed you out
  const pen = b.over(b.add(X + 428 * K, book.base.y + (book.rowY(6) - 40) * K, { r: 33, k: 1.2 })); pen.add(20, 26).mask('M2,-5 L44,-20 L96,-33 L112,-42 L560,-42 C594,-36 594,36 560,42 L112,42 L96,33 L44,20 L4,7 Z', { c: 'ink', alpha: 0.09 }); A.marker(pen.add(), { c: 'ink' });
}, { dots: 64 });

export default { theme: 'marker', scenes: { 'marker-thumb': picture } };
