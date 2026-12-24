// The two figures of the article. The numbers come from lab/interview/results.json: averages of 20 runs, 23 December 2026.
import { text } from 'kit';
import { film } from 'kit/looks/riso.js';

const title = (s, html, sub) => { text(s, html, { x: 90, y: 50, w: 1760, cls: 't-h1', style: 'font-size:88px' }); if (sub) text(s, sub, { x: 94, y: 156, w: 1740, cls: 't-body', style: 'font-size:54px;line-height:1.15', color: 'ink-2' }); };
const foot = (s, html) => text(s, html, { x: 94, y: 1004, w: 1740, cls: 't-small', style: 'font-size:34px' });
const num = (s, n, x, y, px, color, o = {}) => text(s, n, { x, y, color, cls: 't-num', style: `font:900 ${px}px/1 Archivo;font-stretch:118%;letter-spacing:-.045em`, ...o });

export default film({ scenes: {
  'fig-ladder'(s, p) {
    title(s, 'Same story. Five ways to tell it.', 'Points out of 100. An AI marked each version twenty times.');
    const k = 15.6, x = 94, rows = [['In order, with the numbers', 89.9], ['The same, with grammar slips', 89.5], ['The same, no numbers', 82.6], ['All the facts, out of order', 77.0], ['Polished, no facts', 36.5]];
    rows.forEach(([name, v], i) => { const y = 252 + i * 148, bad = i === 4; p.rect(x, y + 60, v * k, 66, bad ? 'a' : 'b'); text(s, name, { x, y, w: 1500, cls: 't-label', style: 'font-size:50px;line-height:1' }); num(s, v.toFixed(1), x + Math.max(v * k, 0) + 22, y + 46, 88, bad ? 'accent' : 'ink'); });
    foot(s, 'Our own test with Claude Sonnet, 23 December 2026. One invented person, our own marking sheet.');
  },
  'fig-before-after'(s, p) {
    title(s, 'The same story, plus four lines', 'Points out of 100, from three AI models.');
    const x0 = 420, k = 12.6, X = v => x0 + v * k, rows = [['Sonnet', 39.9, 88.7], ['Haiku', 38.0, 83.2], ['Opus', 41.4, 89.4]];
    for (const v of [0, 25, 50, 75, 100]) { p.rect(X(v) - 1.5, v ? 896 : 380, 3, v ? 24 : 540, 'b'); text(s, String(v), { x: X(v) - 60, y: 930, w: 120, align: 'center', cls: 't-small', style: 'font-size:42px' }); }
    rows.forEach(([name, a, b], i) => { const y = 440 + i * 190; text(s, name, { x: 94, y: y - 34, w: 300, cls: 't-label', style: 'font-size:60px;line-height:1.1' }); p.rect(X(a), y - 13, (b - a) * k, 26, 'b', { tint: 0.4 }); p.disc(X(a), y, 42, 'a'); p.disc(X(b), y, 42, 'b'); num(s, a.toFixed(1), X(a) - 318, y - 40, 78, 'accent', { w: 260, align: 'right' }); num(s, b.toFixed(1), X(b) + 58, y - 40, 78, 'accent-2'); });
    text(s, 'the first telling', { x: X(39.9) - 250, y: 318, w: 500, align: 'center', cls: 't-label', style: 'font-size:46px', color: 'accent' }); text(s, 'with four lines', { x: X(88) - 250, y: 318, w: 500, align: 'center', cls: 't-label', style: 'font-size:46px', color: 'accent-2' });
    foot(s, 'Averages of 10 to 20 marks each, 23 December 2026. An invented story, our own marking sheet.');
  },
} });
