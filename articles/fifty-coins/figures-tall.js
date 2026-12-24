// The upright figure of the article, for LinkedIn: fifty coins, one line each, from the place in year one to the place in year two.
// The flips are the test's own (episodes/fifty-coins/data.json, 23 December 2026). Coins with the same result share a place, as in a race: three of them came 23rd.
import { text, svg, col } from 'kit';
import { film, NUM } from 'kit/film.js';
import { Y1, Y2, DAYS } from '../../episodes/fifty-coins/lines.js';

const L = 60, HOT = 30, place = Y => Y.map(l => 1 + Y.filter(m => m[DAYS] > l[DAYS] + 1e-3).length), P1 = place(Y1), P2 = place(Y2);
const X0 = 176, X1 = 640, Y = p => 472 + (p - 1) * 11.3, R = 46;                                     // the two columns of dots, and the height of a place: 1st at the top, 50th at the bottom
const face = (w, wide, px, lh = 1.14, ls = -0.004) => `font:${w} ${px}px/${lh} var(--f-num);font-stretch:${wide}%;letter-spacing:${ls}em;white-space:nowrap;`;
const put = (s, t, x, y, style, o = {}) => text(s, t, { x, y, cls: '', style, ...o });
const word = (s, t, x, mid, px, o = {}) => text(s, t, { x, y: mid - px * 0.55, cls: 't-label', style: `font-size:${px}px;line-height:1.1;white-space:nowrap`, ...o });      // its capitals stand in the middle of a line
const num = (s, t, x, mid, px, color, o = {}) => text(s, t.replace('-', '−'), { x, y: mid - px * 0.46, color, style: NUM(px, 'white-space:nowrap'), ...o });
const board = s => { const g = svg('svg', {}, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' }); return g; };
const coin = (s, g, x, y) => { svg('circle', { cx: x, cy: y, r: R - 3, fill: col('brass'), stroke: col('ink'), 'stroke-width': 6 }, g); text(s, String(HOT), { x: x - 60, y: y - 30, w: 120, align: 'center', cls: '', style: "font:800 60px/1 'Bricolage Grotesque';font-stretch:82%;letter-spacing:-.04em" }); };

export default film({ theme: 'clay', ground: { 'fig-post': 'paper' }, scenes: {
  'fig-post'(s) {
    put(s, 'The best of fifty coins made 44%.<br>A year later it came joint 23rd', L - 3, 48, face(780, 88, 78, 0.98, -0.028));
    put(s, 'Each line is one coin and its place among the fifty.', L, 222, face(500, 84, 44), { color: 'ink-2' });

    const g = board(s), m = (X0 + X1) / 2, line = i => `M${X0},${Y(P1[i])} C${m},${Y(P1[i])} ${m},${Y(P2[i])} ${X1},${Y(P2[i])}`, dot = (x, p) => svg('circle', { cx: x, cy: Y(p), r: 5.5, fill: col('ink-3') }, g);
    P1.forEach((_, i) => { if (i !== HOT) svg('path', { d: line(i), fill: 'none', stroke: col('ink-3'), 'stroke-width': 3.2, opacity: 0.45 }, g); });
    P1.forEach((p, i) => { if (i !== HOT) { dot(X0, p); dot(X1, P2[i]); } });
    const a = Y(P1[HOT]), b = Y(P2[HOT]); svg('path', { d: `M${L + R},${a} L${X0},${a} ${line(HOT).replace(/^M[^C]*/, '')} L${X1 + 70},${b}`, fill: 'none', stroke: col('accent'), 'stroke-width': 13, 'stroke-linejoin': 'round' }, g);
    coin(s, g, L + R, a); coin(s, g, X1 + 70, b);

    word(s, 'Year one: coin 30 comes first of fifty', L, 311, 46); num(s, '+44%', X0 - 6, 404, 130, 'accent');
    const x = X1 + 70 + R + 20; word(s, 'Year two', x, b - 92, 46); num(s, '-1%', x - 4, b, 130, 'accent'); word(s, 'joint 23rd', x, b + 88, 50);
    word(s, '1st', X1 + 22, Y(1), 42, { color: 'ink-2' }); word(s, '50th', X1 + 22, Y(50), 42, { color: 'ink-2' });

    put(s, 'Before you trust a track record,<br>ask how many were tried', L - 2, 1084, face(780, 88, 55, 1, -0.024));
    put(s, 'Our own test, run on a computer on 23 December 2026: fifty fair coins,<br>one flip a working day, up or down 1%. It shows how good luck can look,<br>not that nobody has skill. Past results do not predict the future.', L, 1203, face(500, 84, 33), { color: 'ink-2' });
  },
} });
