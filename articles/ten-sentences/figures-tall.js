// The upright figure (it also goes out with the LinkedIn version): a first-aid chart for the wall. What goes wrong, how often, and how often with one added sentence.
// Every count comes from lab/<test>/RESULTS.md, 23 and 24 December 2026. Row 4: our two markers differ by one letter of 20, so the worse count stands here.
// Row 9 is the smallest of three models. Row 8 is one model (Sonnet), before and after.
import { text } from 'kit';
import { C, lines, sheet, cross, plaster } from './aid.js';

const ROWS = [
  ['A private matter, mentioned', 40, 40, 0], ['A job for somebody not asked', 15, 20, 0], ['A past deadline, not noticed', 40, 40, 5], ['The main point, too late', 20, 20, 1], ['Good lines, rewritten', 20, 20, 0],
  ['A made-up day, promised', 20, 20, 0], ['“We can’t tell why”, left out', 19, 20, 0], ['The warning, after the answer', 20, 20, 0], ['Your mistakes, taught back', 8, 40, 0], ['A learner, told everything', 40, 40, 0],
];
const say = (s, html, x, y, size, o = {}) => text(s, html, { x, y, w: o.w, align: o.align, cls: o.cls || 't-label', color: o.color || C.ink, style: `font-size:${size}px;line-height:${o.lh || 1};${o.w ? '' : 'white-space:nowrap;'}${o.css || ''}` });

export default { theme: 'page', format: '4:5', scenes: {
  'fig-chart'(s) {
    const { W, H } = s, [d, sh] = lines(C.ink, 8, 1.8), top = 232, pitch = 100, B = 766, A = 1022, P = 884, row = i => top + 58 + i * pitch;
    sheet(s, `<rect width="${W}" height="${top - 30}" fill="${C.green}"/>${cross(112, (top - 30) / 2, 128, '#fff')}`
      + ROWS.map((r, i) => `${i ? `<path d="M52,${row(i)}H${W - 52}" stroke="${C.rule}" stroke-width="2"/>` : ''}${plaster(P, row(i) + pitch / 2, 116, 42, { rot: [-6, 4, -3, 5, -5, 3, -4, 6, -3, 4][i], shade: sh, d: 5 })}`).join('')
      + `<path d="M52,${row(10)}H${W - 52}" stroke="${C.ink}" stroke-width="3"/><path d="M52,${row(0)}H${W - 52}" stroke="${C.ink}" stroke-width="3"/>`, d);
    say(s, 'First aid for AI answers', 212, 34, 67, { cls: 't-h1', color: '#fff' }); say(s, 'What goes wrong, and how often', 215, 119, 42, { color: '#fff', css: 'font-weight:500;' });
    say(s, 'before', B - 190, top + 5, 38, { w: 210, align: 'right', color: C.red }); say(s, 'after', A - 182, top + 5, 38, { w: 190, align: 'right', color: C.green });
    ROWS.forEach(([name, n, of, after], i) => {
      const y = row(i) + pitch / 2; say(s, String(i + 1), 52, y - 23, 46, { cls: 't-num', color: C.faint, w: 54, align: 'right' }); say(s, name, 122, y - 21, 36, { css: 'font-weight:600;letter-spacing:-.012em;' });
      say(s, `${n}<span style="font:500 32px/1 'IBM Plex Sans';letter-spacing:-.01em;color:${C.soft}"> of ${of}</span>`, B - 200, y - 31, 62, { cls: 't-num', color: C.red, w: 220, align: 'right' });
      say(s, String(after), A - 72, y - 31, 62, { cls: 't-num', color: C.green, w: 80, align: 'right' });
    });
    say(s, 'Our own tests with Claude, 23 and 24 December 2026', 52, H - 47, 34, { color: C.soft, css: 'font-weight:500;' });
  },
} };
