// fired-for-using-ai: the wide pictures (16:9), and the few tools that all pictures of this article share.
//   node studio/tools/stills.mjs articles/fired-for-using-ai --scenes figures.js --scale 1.25 --png     -> 2400 x 1350
// The swiss look on paper: hard type, flat fields, ink and one blue. No red and no yellow here.
// Colour means the same thing in every picture: BLUE is what the worker won, DARK is what the worker did not win, GREY is the rest.
// The words are those of notes.md, part (a), or of article.md.
import { svg } from 'kit';
import { film, range } from 'kit/film.js';
import { elastic, setting } from 'kit/looks/swiss.js';

export const BLUE = '#2447d6', DARK = '#454a52', GREY = '#b1b1ac', PALE = '#dad9d3', PAPER = '#f6f5f1', INK = '#14161a';

/** One drawing surface for a picture. */
export const sheet = s => { const g = svg('svg', {}, s.world); g.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible'; return g; };
export const field = (g, x, y, w, h, fill) => svg('rect', { x, y, width: w, height: h, fill }, g);
/** The width of the face (62 to 125 per cent) at which every one of these lines fits into w px. */
export const squeeze = (lines, w, px, { wt = 500, most = 100 } = {}) => Math.min(most, ...lines.map(q => setting(q, { weight: wt }).solve(w / px)));
/** A line of type that stands on its baseline y. S: the width of the face. align: start or end. */
export const line = (g, str, x, y, px, { wt = 500, S = 100, fill = INK, align = 'start' } = {}) => {
  const t = svg('text', { x, y, 'font-size': px, 'text-anchor': align, fill }, g); t.textContent = str;
  t.style.cssText = `font-family:Archivo;font-weight:${wt};font-variation-settings:'wdth' ${S.toFixed(2)};letter-spacing:-.012em;white-space:pre`; return t;
};
/** The headline: cut to fill the measure. h is the height of its capitals, y + h its baseline. */
export const headline = (s, str, x, y, w, h, o = {}) => elastic(s, str, { x, y, w, h, color: INK, ...o });

const L = 100, W = 1720;                                    // the measure: left edge and width
const foot = (g, ...lines) => lines.forEach((str, i) => line(g, str, L, 1040 - (lines.length - 1 - i) * 44, 34, { wt: 550, S: squeeze([str], W, 34, { wt: 550 }), fill: DARK }));

// ------------------------------------------------------------------ what he asked for, and what he got
const FULL = 80000, px = euros => euros / FULL * W;         // one scale for all three bars, and it starts at zero

// ------------------------------------------------------------------ one dot for each ruling
const COLS = 79, ROWS = 31, SEVEN = [960, 1358, 1483, 1736, 1796, 2050, 2430], R = 6.2, BIG = 11.2;
const X = c => L + R + (c - 1) * (W - R - BIG) / (COLS - 1), Y = r => 252 + (r - 1) * 18.6;
const place = n => [Math.ceil(n / ROWS), (n - 1) % ROWS + 1];      // filled column by column, from the top down

export default film({ theme: 'swiss', ground: { 'fig-asked': PAPER, 'fig-rare': PAPER }, scenes: {
  'fig-asked'(s) {
    const g = sheet(s), H = 148, top = [262, 524, 786], word = i => top[i] - 24, num = i => top[i] + H / 2 + 35;
    headline(s, 'He asked about 50,000. He got 7,542.', L, 56, W, 80);
    const bar = (i, a, b, fill) => field(g, L + px(a), top[i], px(b - a), H, fill), say = (i, str) => line(g, str, L, word(i), 72, { wt: 600 });
    const value = (i, str, x, o) => line(g, str, x, num(i), 102, { wt: 800, S: 88, ...o });

    say(0, 'To ChatGPT'); bar(0, 0, 50000, DARK); value(0, '50,000', L + px(50000) - 30, { fill: PAPER, align: 'end' });
    const e = 8, x0 = L + px(50000), w0 = px(FULL - 50000);
    svg('path', { d: `M${x0},${top[0] + e / 2} H${x0 + w0 - e / 2} V${top[0] + H - e / 2} H${x0}`, fill: 'none', stroke: DARK, 'stroke-width': e }, g);
    line(g, 'start at 80,000?', x0 + w0 - 38, num(0) - 10, 74, { wt: 600, S: 92, align: 'end' });

    say(1, 'To the court'); bar(1, 0, 32981.15, DARK); value(1, '32,981', L + px(32981.15) + 28);
    say(2, 'What he got'); bar(2, 0, 7541.74, BLUE); value(2, '7,542', L + px(7541.74) + 28);
    foot(g, 'A recruitment consultant who was fired. His questions to ChatGPT were on his work laptop.', 'Euros, before tax. District court, Tilburg, the Netherlands, 27 February and 22 May 2026.');
  },

  'fig-rare'(s) {
    const g = sheet(s), two = 'Seven are about people fired after using AI.', S = setting(two, { weight: 800 }).solve(W / 86);
    line(g, '2,449 employment rulings.', L - 3, 114, 86, { wt: 800, S }); line(g, two, L - 3, 201, 86, { wt: 800, S });

    const on = new Set(SEVEN);
    for (const n of range(1, COLS * ROWS + 1)) if (!on.has(n)) { const [c, r] = place(n); svg('circle', { cx: X(c), cy: Y(r), r: R, fill: '#c3c3bd' }, g); }
    for (const n of SEVEN) { const [c, r] = place(n); svg('circle', { cx: X(c), cy: Y(r), r: BIG, fill: INK }, g); }      // ink, not blue: two of the seven were lost by the worker

    const low = Y(ROWS) + 17, one = low + 80, under = one + 74, tick = (c, y1, color) => field(g, X(c) - 3, low, 6, y1 - low, color), say = (str, x, y, align) => line(g, str, x, y, 72, { wt: 600, S: 92, align });
    say('January 2025', L - 3, one); say('December 2026', L + W, one, 'end');
    tick(37, low + 22, INK); say('2026', X(37) - 5, one);
    tick(31, under, INK); say('November 2025: the first', X(31) + 18, under);
    foot(g, 'One dot for each ruling. Seven rulings, five people. Our count. Dutch courts’ database, 2025 and 2026.');
  },
} });
