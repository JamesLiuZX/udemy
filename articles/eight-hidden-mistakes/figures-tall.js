// The upright figure of the article, for LinkedIn: the same page twice, alone and with the papers it came from.
// Red is the checker's pen (what the AI found), blue are the papers. Everything that must be read stands in the upper 1080 by 1080.
// Every number comes from lab/planted-errors/marks.json: 180 runs on 23 December 2026, three models, one made-up page.
import { film as board } from 'kit/looks/marker.js';

const put = (b, str, x, y, size, o = {}) => b.write(str, { x, y, size, face: 'pen', ...o });

// What the page says, how far in the word stands, and what is true. Found by reading the page alone: the weekday (60 of 60) and the claim with no source (54 of 60).
const ROWS = [['none', 0, 'one was'], ['10,370', 0, '13,070'], ['75%', 66, '64%'], ['Friday', 0, 'Saturday'], ['890', 74, '950'], ['Bram', 0, 'Kofi'], ['perfect', 0, 'cold'], ['friends', 0, 'says who?']], ALONE = [3, 7];
// The papers under the page, the nearest first: how far each has slipped to the side, how far it is turned, how far it looks out below, and how high its name stands (a g and a p need more room).
const PAPERS = [['bookings', -10, -0.5, 58, 21], ['price list', 9, -1.0, 116, 21], ['crew notes', -5, -1.4, 163, 10], ['her email', 12, -2.0, 210, 10]];
const W = 452, H = 462, TOP = 389, LEFT = 60, RIGHT = 1080 - 66 - W, SMALL_RED = '#c63f20';      // the same red, a little deeper, for words of this size

/** The page. Its words are the ones that matter, the rest is a grey line. found: the rows with a red ring round the mistake and the right answer beside it. */
function page(b, X, found) {
  const f = 38, grey = (x0, x1, y) => b.add().pen(`M${x0},${y} L${x1},${y + 1}`, 5, { c: 'grey' });
  b.add().solid(`M${X},${TOP} L${X + W - f},${TOP} L${X + W},${TOP + f} L${X + W},${TOP + H} L${X},${TOP + H} Z`, 9).pen(`M${X + W - f},${TOP} L${X + W - f + 2},${TOP + f - 2} L${X + W},${TOP + f}`, 6);
  ROWS.forEach(([says, pre, truth], i) => {
    const y = TOP + 50 + i * 56, x = X + 38 + pre, w = put(b, says, x, y, 42).w; if (pre) grey(X + 24, x - 42, y - 13);
    if (found.includes(i)) { b.add().oval(x + w / 2, y - 13, w / 2 + 26, 25, 5.5, { c: 'red', from: -128, turn: 396, tilt: -1.5 }); put(b, truth, X + 234, y, 42, { pen: SMALL_RED }); }
    else grey(x + w + 30, X + 424 - ((i * 37) % 60), y - 13);
  });
}

const post = board(b => {
  put(b, 'AI found 2 of 8 mistakes.', LEFT - 2, 106, 77); put(b, 'With four papers, all 8', LEFT - 2, 190, 77);
  for (const [x, n, label, pen] of [[LEFT, '2', 'the page alone', 'ink'], [RIGHT, '8', 'with its four papers', 'blue']]) { const q = put(b, n, x, 314, 104, { pen: 'red' }); put(b, 'of 8', x + q.w + 30, 314, 104); put(b, label, x, 362, 46, { pen }); }

  // left: nothing lies under it
  page(b, LEFT, ALONE); ['Reading finds', 'the mistakes that', 'look like mistakes.'].forEach((t, i) => put(b, t, LEFT + 2, TOP + H + 62 + i * 54, 44));

  // right: the four papers, the lowest first, and the page on top of them
  [...PAPERS].reverse().forEach(([name, dx, r, out, up]) => {
    const g = b.add(RIGHT + W / 2 + dx, TOP + H + out, { r }), w = W / 2; g.solid(`M${-w},-330 L${w},-330 L${w - 1},-1 L${1 - w},0 Z`, 7, { fill: '#ffffff' }); put(g, name, -w + 40, -up, 40, { pen: 'blue' });
  });
  page(b, RIGHT, ROWS.map((_, i) => i));

  let x = LEFT; for (const [t, pen] of [['Put', 'ink'], ['the papers', 'blue'], ['under it before you ask.', 'ink']]) x += put(b, t, x, 1140, 48, { pen }).w + 16;
  b.note(-1, 1e9, '<span style="font-size:31px;line-height:1.28">Our own test, 23 December 2026. 180 runs, three models,<br>one made-up page. Alone: 2.2 found on average. With its<br>papers: all eight in 119 of 120. We did not test a long report.</span>', 'src');
}, { dots: 0, drift: 0 });

export default { theme: 'marker', scenes: { 'fig-post': post } };
