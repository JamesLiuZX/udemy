// The four figures of the article. Every number comes from the test's own data (episodes/fifty-coins) or from the source named under the figure.
import { text, svg, col } from 'kit';
const fmt = n => n.toLocaleString('en-GB');
import { film, range, NUM } from 'kit/film.js';
import { fan, Y1, Y2, DAYS } from '../../episodes/fifty-coins/lines.js';

const title = (s, html, sub) => { text(s, html, { x: 100, y: 62, w: 1720, cls: 't-h1', style: 'font-size:92px;line-height:1' }); if (sub) text(s, sub, { x: 102, y: 172, w: 1700, cls: 't-body', style: 'font-size:58px;line-height:1.15', color: 'ink-2' }); };
const foot = (s, html) => text(s, html, { x: 100, y: 1000, w: 1720, cls: 't-small', style: 'font-size:34px', color: 'ink-2' });
const board = s => { const g = svg('svg', {}, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' }); return g; };
const num = (s, t, x, y, px, color, o = {}) => text(s, t.replace('-', '−'), { x, y, color, style: NUM(px), ...o });

export default film({ theme: 'clay', accent: '#b8431a', ground: { 'fig-year-one': 'paper', 'fig-year-two': 'paper', 'fig-persist': 'paper', 'fig-sum': 'paper' }, scenes: {
  'fig-year-one'(s) {
    title(s, 'Fifty coins, one year. No skill.', 'One flip a trading day. Heads: up 1%. Tails: down 1%.');
    const f = fan(s, { x: 330, y: 290, w: 1130, h: 650, lo: -32, hi: 55, sizes: 58, width: 3.4, hotW: 13 }); Object.assign(f.v, { d: DAYS, a: 0.42, hot: 1 }); const y = p => f.Y(p);
    num(s, '+44%', 1490, y(44) - 62, 150, 'accent'); text(s, 'number 30', { x: 1494, y: y(44) + 70, cls: 't-body', style: 'font-size:60px', color: 'accent' }); num(s, '-27%', 1490, y(-27) - 56, 110, 'ink-2'); text(s, 'the two worst', { x: 1494, y: y(-27) + 40, cls: 't-body', style: 'font-size:58px', color: 'ink-2' });
    foot(s, 'Our own test, the flips are published. Past results. They do not predict the future.');
  },
  'fig-year-two'(s) {
    title(s, 'The best coin, one year later', 'It was first of fifty. Then it came joint twenty-third.'); const g = board(s), zero = 800, k = 9.6, cols = [[380, 'accent', 44.4, -1.25, 'Number 30, our coin'], [1160, 'ink-3', 39, -1, 'The average of 2,000 runs']];
    svg('line', { x1: 100, x2: 1820, y1: zero, y2: zero, stroke: col('ink'), 'stroke-width': 4 }, g);
    for (const [x, c, a, b, name] of cols) { svg('rect', { x, y: zero - a * k, width: 170, height: a * k, rx: 6, fill: col(c) }, g); svg('rect', { x: x + 270, y: zero, width: 170, height: Math.max(8, -b * k), rx: 3, fill: col(c) }, g);
      num(s, `+${Math.round(a)}%`, x - 60, zero - a * k - 122, 122, c === 'accent' ? 'accent' : 'ink', { w: 290, align: 'center' }); num(s, `-${Math.abs(Math.round(b))}%`, x + 210, zero - 136, 122, c === 'accent' ? 'accent' : 'ink', { w: 290, align: 'center' }); text(s, 'year one', { x: x - 60, y: zero + 20, w: 290, align: 'center', cls: 't-body', style: 'font-size:58px' }); text(s, 'year two', { x: x + 210, y: zero + 20, w: 290, align: 'center', cls: 't-body', style: 'font-size:58px' }); text(s, name, { x: x - 200, y: zero + 102, w: 840, align: 'center', cls: 't-body', style: 'font-size:58px;line-height:1.1', color: c === 'accent' ? 'accent' : 'ink-2' }); }
    foot(s, 'Our own test: 50 fair coins, 252 flips a year, and an average of 2,000 repeats.');
  },
  'fig-persist'(s) {
    title(s, 'Staying on top is harder than it looks', '334 American funds that pick big companies, all in the better half in 2021.'); const g = board(s), per = 26, d = 35, x0 = 112, y0 = 318;
    range(0, 334).forEach(i => svg('circle', { cx: x0 + (i % per) * d, cy: y0 + Math.floor(i / per) * (d + 9), r: 13, fill: i < 15 ? col('c4') : 'none', stroke: col(i < 15 ? 'c4' : 'ink-3'), 'stroke-width': 3 }, g));
    const row = (y, n, c, big, a) => { num(s, String(n), 1130, y - 30, 210, c, { w: 280, align: 'right' }); text(s, big, { x: 1450, y: y - 6, w: 420, cls: 't-body', style: 'font-size:58px;line-height:1.08' }); range(0, n).forEach(i => svg('circle', { cx: 1190 + i * 31, cy: y + 206, r: 12, fill: col(a) }, g)); };
    row(330, 21, 'ink', 'would stay there for four years by luck', 'brass'); row(650, 15, 'c4', 'really did', 'c4');
    foot(s, 'S&amp;P persistence scorecard, year-end 2025, as reported by Genuine Impact. By luck: 334 halved four times.');
  },
  'fig-sum'(s) {
    title(s, 'The same 10,000 dollars, twenty years later', 'Nobody ever sends you a bill for the difference.'); const g = board(s), zero = 880, k = 500 / 80623, X = [150, 640, 1130], W = 330;
    svg('line', { x1: 100, x2: 1500, y1: zero, y2: zero, stroke: col('ink'), 'stroke-width': 4 }, g);
    [[10000, 'ink-3', 'you put in'], [54622, 'c4', 'in the average fund'], [80623, 'c1', 'on the plain list']].forEach(([v, c, name], i) => { svg('rect', { x: X[i], y: zero - v * k, width: W, height: v * k, rx: 6, fill: col(c) }, g); num(s, fmt(v), X[i] - 60, zero - v * k - 98, 100, 'ink', { w: W + 120, align: 'center' }); text(s, name, { x: X[i] - 90, y: zero + 18, w: W + 180, align: 'center', cls: 't-body', style: 'font-size:58px' }); });
    const a = zero - 80623 * k, b = zero - 54622 * k, x = 1500; svg('path', { d: `M${x},${a + 4} h26 V${b - 4} h-26`, fill: 'none', stroke: col('bad'), 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); svg('line', { x1: X[1] + W + 10, x2: x - 10, y1: b, y2: b, stroke: col('bad'), 'stroke-width': 4 }, g); num(s, fmt(26001), 1556, (a + b) / 2 - 66, 108, 'bad'); text(s, 'the gap', { x: 1560, y: (a + b) / 2 + 40, cls: 't-body', style: 'font-size:62px', color: 'bad' });
    foot(s, 'S&amp;P SPIVA, year-end 2025: 8.86% and 11.00% a year. Before tax. Past results. They do not predict the future.');
  },
} });
