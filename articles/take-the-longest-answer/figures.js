// The two wide figures of the article. The numbers are the test's own (lab/quiz-maker/results.json), the question is one of its quizzes, word for word (episodes/learn-with-ai/data.json, page bread, Haiku, run 2, question 8).
import { svg, noise } from 'kit';
import { kitchen } from '/episodes/learn-with-ai/world.js';
import { INK, INK2, PAPER, ORANGE, GREY, plain, serif, words, cloth, page, piece, ruler, thread, stick, shade } from './figures-tall.js';

const small = (s, A, html, px = 34) => words(page(s, A, 938, 142, { z: 3 }), html, 62, 41, plain(px, 520, 1.21, 82) + `color:${INK2}`, 1800);
const range = n => Array.from({ length: n }, (_, i) => i);

export default kitchen({ voiceLabel: false, scenes: {
  // One square of the cloth is one mark. The dots lie two and two, like coins in a till, so a stack can be counted.
  'fig-sixty'(s) {
    const sq = 138, x0 = 44, top = 838, A = cloth(s, sq, x0 - sq, top % (2 * sq) - 2 * sq), quizzes = [0, 1, 3, 13, 11, 10, 4, 11, 6, 1, 0], mid = m => x0 + (m + 0.5) * sq;
    const h = page(s, A, 0, 298, { rot: -0.2 }); words(h, 'Nothing read. Half marks or better<br>in 32 of 60 quizzes', 58, 24, serif(90, 1.03)); words(h, 'One dot is one quiz. The rule: always take the longest answer', 62, 216, plain(58, 520) + `color:${INK2}`);

    ruler(A, { x: 14, y: top, l: 1892, w: 122, zero: mid(0) - 14, step: sq / 10, n: 100, long: i => (i % 10 ? (i % 5 ? 15 : 24) : 36), nums: Object.fromEntries(range(11).map(m => [m * 10, String(m)])), px: 58 });
    words(A, 'right answers<br>out of ten', x0 + 11 * sq + 24, top + 9, plain(58, 620, 0.92, 78) + 'z-index:6');

    const v = svg('svg', { style: `position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible;z-index:2;filter:${shade(0.55)}` }, A), P = 60;
    quizzes.forEach((n, m) => {
      for (let i = 0; i < n; i++) { const row = i >> 1, last = n % 2 && i === n - 1, q = noise(m * 13 + i, 4), cx = mid(m) + (last ? 0 : (i % 2 - 0.5) * P) + (noise(i, m) - 0.5) * 2.4, cy = top - 8 - P / 2 - row * P + (noise(i, m + 20) - 0.5) * 1.6; svg('circle', { cx, cy, r: 28.6, fill: m < 5 ? GREY : ORANGE }, v); svg('circle', { cx, cy, r: 28.6, fill: q > 0.5 ? '#fff' : '#16244a', opacity: Math.abs(q - 0.5) * 0.08 }, v); }
      if (n) stick(A, String(n), mid(m), top - 8 - Math.ceil(n / 2) * P - 16, 66, { align: 'middle' });
    });
    thread(A, `M${x0 + 5 * sq},270 C${x0 + 5 * sq + 3},480 ${x0 + 5 * sq - 3},700 ${x0 + 5 * sq},980`, 2);

    // The two groups. The strip of colour that sticks out under a label is the colour of its dots.
    const group = (x, h, c, html, n, px, seed) => { const y = 324; piece(A, { x: x - 17, y: y + 17, w: 338, h, c, seed, z: 3 }); piece(A, { x, y, w: 338, h, seed: seed + 1, z: 4, html: `<div style="${plain(60, 620, 1.04)}">${html}</div><div style="${serif(px, 1)}letter-spacing:.006em">${n}</div>`, css: 'padding:16px 0 0 28px;box-sizing:border-box' }); };
    group(62, 258, GREY, 'Below<br>half marks:', 28, 114, 5);
    group(1520, 322, ORANGE, 'Half marks<br>or better:', 32, 190, 9);

    small(s, A, 'Where two answers were equally long, they shared the point, and the marks are rounded down here. On average the rule gets just over 5, blind guessing 2.5. Nobody sat these quizzes: a program applied the rule. Our test, 24 December 2026, Claude in three sizes.');
  },

  // One tick of the ruler is one letter, one square of the cloth is five. A strip is exactly as long as its answer, and all four are set in one size. The question stands on the sheet above, so that only answers look like strips.
  'fig-strips'(s) {
    const u = 25, x0 = 76, y0 = 350, H = 100, step = 122, A = cloth(s, 5 * u, x0 - 10 * u, 6), rows = [['The yeast makes more gas', 24], ['The gluten dissolves', 20], ['The salt evaporates', 19], ['Bacteria and enzymes have more time to make flavour compounds', 61]];
    const h = page(s, A, 0, 298, { rot: 0.2 }); words(h, 'The right answer is nearly as long<br>as the other three together', 58, 24, serif(90, 1.03)); words(h, 'A real question, word for word: <b>Why does slowly risen dough taste better?</b>', 62, 216, plain(58, 480, 1.16, 80) + `color:${INK2}`).lastElementChild.style.cssText = `font-weight:700;color:${INK}`;

    rows.forEach(([t, n], i) => {
      if (t.length !== n) s.fail(`fig-strips: "${t}" has ${t.length} letters, not ${n}`); const w = n * u, right = i === 3, e = piece(A, { x: x0, y: y0 + i * step, w, h: H, c: right ? ORANGE : PAPER, seed: 31 + i, z: 2 }), line = words(e.on, t, 14, 18, plain(59, 560, 1, 80) + 'letter-spacing:0');
      s.after(() => { const free = w - 28 - line.offsetWidth; line.style.letterSpacing = `${(free / t.length).toFixed(3)}px`; if (Math.abs(free / t.length) > 1.3) s.fail(`fig-strips: "${t}" needs ${(free / t.length).toFixed(1)} px between its letters`); });
      stick(A, String(n), x0 + w + 20, y0 + i * step + (right ? 83 : 79), right ? 92 : 80);
    });
    // The pen: the three wrong ones together, and a tick for the right one.
    const v = svg('svg', { style: `position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible;z-index:7;filter:${shade(0.5)}` }, A), D = y0 + 3 * step, mid = y0 + step + H / 2, r = 26, bx = 852;
    const pen = (d, w) => { for (const [c, k] of [[PAPER, w * 2], ['#1f56c8', w]]) svg('path', { d, fill: 'none', stroke: c, 'stroke-width': k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, v); };
    pen(`M${bx},${y0 + 8} q${r},0 ${r},${r} V${mid - r} q0,${r} ${r},${r} q${-r},0 ${-r},${r} V${D - step + H - 8 - r} q0,${r} ${-r},${r}`, 13); stick(A, '63', bx + 2 * r + 34, mid + 33, 92);
    pen(`M1772,${D + 26} L1799,${D + 66} L1849,${D - 22}`, 21);
    ruler(A, { x: 14, y: 838, l: 1892, w: 122, zero: x0 - 14, step: u, n: 62, long: i => (i % 10 ? (i % 5 ? 17 : 27) : 38), nums: Object.fromEntries(range(7).map(m => [m * 10, String(m * 10)])), px: 58, seed: 6 });
    words(A, 'letters', 1690, 888, plain(58, 620, 1, 78) + 'z-index:6');

    small(s, A, 'From Claude (Haiku), 24 December 2026. The numbers count letters and spaces. We picked a clear case.<br>Over 600 questions, the longest answer was the right one in 51.5%.', 36);
  },
} });
