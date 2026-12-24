// Three covers for the article, 5 to 2, in the look of the film. One object each, no words that the title already says.
import { film } from 'kit/looks/riso.js';
import * as A from 'kit/looks/riso-art.js';

export default film({ scenes: {
  // Facts pull the pan down. The polished answer is a balloon.
  'cover-scale'(s, p) {
    const W = s.W, H = s.H; p.rect(0, H - 74, W, 74, 'b', { tint: 0.25 }); const S = A.scales(p.add(W / 2, H - 36, { k: 1 }), { start: -13, height: 318, drop: 128, arm: 545, pan: 236 });
    const L = S.left; A.block(L.add(-108, -58), '9', { size: 92, w: 176, h: 112, ink: 'a' }); A.block(L.add(92, -58), '60', { size: 92, w: 206, h: 112, ink: 'b' }); A.block(L.add(-14, -172), 'noon', { size: 92, w: 318, h: 112, ink: 'k' }); A.block(L.add(20, -286), '4', { size: 92, w: 176, h: 112, ink: 'a' });
    A.balloon(S.right.add(0, -46, { k: 0.84, z: 3 }), { string: 54, bow: 8 });
  },
  // The interviewer has not come. Its laptop has.
  'cover-chair'(s, p) {
    const W = s.W, H = s.H, x = W * 0.66, y = H - 34, k = 0.8; p.rect(0, H - 176, W, 176, 'b', { tint: 0.25 }); p.shape(`M${x - 150},${y} L${x + 190},${y} L${x + 640},${y - 142} L${x + 330},${y - 142} Z`, 'b', { tint: 0.6 });
    A.chair(p.add(x, y, { k }), { ink: 'a' }); A.laptop(p.add(x, y - 436 * k, { k: 0.62 }), { r: 140 }).look(0, -52, 14, 0.01);
    A.fromBehind(p.add(W * 0.25, H - 268, { k: 1.0 }), {});
  },
  // All the machine gets is the strip of paper.
  'cover-strip'(s, p) {
    const W = s.W, H = s.H, k = 1.16, hx = 330, hy = H * 0.41, y = hy + 172 * k, wall = W * 0.545; const e = p.add(W * 0.835, H * 0.34, { k: 1 }); A.lens(e, { r: 236 }).look(0, -30, 66, 0.01);
    p.rect(wall - 76, -20, 152, H + 40, 'b'); p.rect(wall - 76, y - 84, 152, 172, 'k');
    A.strip(p.add(hx + 20 * k, y), "Every week, about nine patients out of sixty didn't turn up.", { len: W + 200, h: 98, size: 62, pad: 300 });
    A.head(p.add(hx, hy, { k }), { ink: 'a', hair: 'short', empty: false }).say(0, 1.42, 0.001);
  },
} });
