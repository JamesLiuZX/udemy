// The two figures of the article. The names and the two totals are from the index fact sheets of 30 November 2026; the portfolio is made up.
import { text, svg, col } from 'kit';
import { film, stage, NUM } from 'kit/film.js';
import './props.js';
const at = (s, html, x, y, px, o = {}) => text(s, html, { x, y, cls: 't-body', style: `font-size:${px}px;line-height:${o.lead ?? 1.08};white-space:nowrap;${o.css || ''}`, ...o }), num = (s, t, x, y, px, color, o = {}) => text(s, t, { x, y, color, style: NUM(px, 'white-space:nowrap'), ...o });
const title = (s, html, px) => text(s, html, { x: 84, y: 48, cls: 't-h1', style: `font-size:${px}px;line-height:1;white-space:nowrap` }), foot = (s, html) => text(s, html, { x: 86, y: 1016, cls: 't-small', style: 'font-size:34px;line-height:1.1;white-space:nowrap', color: 'ink-2' });
const board = s => { const g = svg('svg', {}, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' }); return g; };

export default film({ theme: 'clay', accent: '#b8431a', ground: { 'fig-top-ten': 'paper', 'fig-open': 'butter' }, scenes: {
  'fig-top-ten'(s) {
    title(s, 'Two indexes. The same ten names,<br>in the same order', 96); const g = board(s), Y0 = 392, H = 590, names = ['Apple', 'Nvidia', 'Microsoft', 'Amazon', 'Alphabet A', 'Broadcom', 'Meta', 'Alphabet C', 'Tesla', 'Eli Lilly'], y = i => 306 + i * 70, W = 440;
    for (const [x, c, soft, name, n, share, label, inner] of [[84, 'c1', '#cfdef5', 'MSCI World', '1,249 stocks', 0.264, '26.4%', 84 + W], [1920 - 84 - W, 'c2', '#f7d8c8', 'MSCI USA', '513 stocks', 0.3625, '36.25%', 1920 - 84 - W]]) {
      const h = H * share, ends = names.map((n, i) => { const e = at(s, n, 0, y(i) - 33, 62, { css: 'font-weight:700;visibility:hidden' }), v = e.offsetWidth / 2 + 24; e.remove(); return x < 900 ? 960 - v : 960 + v; }); svg('rect', { x, y: Y0, width: W, height: H, fill: soft }, g); svg('rect', { x, y: Y0, width: W, height: h, fill: col(c) }, g); at(s, name, x, 252, 68, { css: 'font-weight:750' }); at(s, n, x, 322, 54, { color: 'ink-2' });
      num(s, label, x + 26, Y0 + h / 2 - 54, 118, '#fff'); at(s, `the other ${n === '1,249 stocks' ? '1,239' : '503'}`, x + 28, Y0 + H - 88, 58);
      names.forEach((_, i) => { const a = Y0 + h * (i + 0.5) / 10, e = ends[i], q = x < 900 ? 700 : 1220, m = (inner + q) / 2; svg('path', { d: `M${inner},${a} C${m},${a} ${m},${y(i)} ${q},${y(i)} L${e},${y(i)}`, fill: 'none', stroke: col(c), 'stroke-width': 7 }, g); });
    }
    names.forEach((n, i) => at(s, n, 700, y(i) - 33, 62, { w: 520, align: 'center', css: 'font-weight:700' }));
    foot(s, 'MSCI World and MSCI USA index fact sheets, 30 November 2026. An index is not a fund.');
  },
  'fig-open'(s) {
    const st = stage(s, { quality: 'still' }); st.add('chest', { open: { '1,0': 1.3, '3,0': 2.3 }, blocks: { '1,0': [18, 5, [7, 1, 3, 3]], '3,0': [20, 10, [7, 4, 5, 2]] }, top: [20, 3], paint: '#2a8f6a' });
    st.camera.shot('front', 0, { az: 16, el: 34, on: [[-2.6, 0.2, 2.3], [2.6, 3.9, -1.9]], region: { x: 60, y: 176, w: 1080, h: 810 } });
    title(s, 'The screen says 12%. The drawers say 15.8%', 88);
    const row = (y, a, b, n) => { at(s, a, 1220, y, 54, { css: 'font-weight:750' }); at(s, b, 1220, y + 60, 46, { color: 'ink-2' }); num(s, n, 1500, y, 104, '#b8431a', { w: 336, align: 'right' }); };
    row(206, 'On top', 'Company N', '6,000'); row(366, 'Tech fund', '9,000 in all', '900'); row(526, 'World fund', '20,000 in all', '1,000');
    const g = board(s); svg('rect', { x: 1220, y: 676, width: 616, height: 6, fill: col('ink') }, g); at(s, 'of 50,000', 1220, 722, 54, { css: 'font-weight:750' }); num(s, '7,900', 1500, 702, 104, 'ink', { w: 336, align: 'right' }); num(s, '15.8%', 1206, 812, 232, '#b8431a');
    foot(s, 'Made-up portfolio. One block is 100 dollars, and orange is Company N.');
  },
} });
