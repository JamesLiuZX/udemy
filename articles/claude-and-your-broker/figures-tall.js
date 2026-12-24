// The four figures of the article, 4 to 5. The brief is notes.md, part (a). Every word and number comes from there or from article.md.
// Colour means the same thing in all of them. Blue: somebody looked. Red: it happens without you being asked. Yellow: the thing that holds.
import { svg, lerp } from 'kit';
import { film, range } from 'kit/film.js';
import { HUE, fitS } from 'kit/looks/swiss.js';

export const { red: RED, blue: BLUE, yellow: YELLOW, ink: INK, paper: PAPER } = HUE;
export const NIGHT = '#17308f', GREY = '#c9c8c1', LINE = '#a3a29b';                       // the far side of a blue thing, a block that does not matter, an empty ring
const SOFT = '#454a52', CAP = 0.686;                                                      // CAP: height of a capital in Archivo, per em

export const board = (s, w, h) => { const g = svg('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}` }, s.world); g.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; return g; };
export const box = (g, x, y, w, h, fill) => svg('rect', { x, y, width: w, height: h, fill }, g);
export const poly = (g, pts, fill) => svg('polygon', { points: pts.map(p => p.join()).join(' '), fill }, g);
/** One line of type. x, y: the start (or end, a: 'end') of its baseline. S: the width axis, 62 to 125. fit: the letters widen or narrow to fill this many px. max: they only narrow. */
const line = (g, str, x, y, px, { S = 75, wt = 600, c = INK, a = 'start', fit, max, ls = -0.008 } = {}) => {
  const want = fit || max ? fitS(str, fit || max, px * CAP, { weight: wt, tight: ls }) : S, W = fit ? want : max ? Math.min(S, want) : S;
  const t = svg('text', { x, y, 'font-size': px, 'text-anchor': a, 'xml:space': 'preserve' }, g); t.textContent = str;
  t.style.cssText = `font-family:Archivo;font-weight:${wt};font-variation-settings:'wdth' ${W.toFixed(2)};letter-spacing:${ls}em;fill:${c}`; return t;
};
const lines = (g, list, x, y, px, pitch, o) => list.map((q, i) => line(g, q, x, y + i * pitch, px, o));
const HEAD = { wt: 800, ls: -0.022 }, BIG = { wt: 800, ls: -0.015 };

// ------------------------------------------------------------------ things that hold: a chain and a rope, both yellow with an ink edge
/** Links along a hanging curve from [x0, y0] to [x1, y1]. Rings lie flat, the ones between them stand on edge. k: size, 1 is a ring of 40 by 26. */
export const chain = (g, [x0, y0], [x1, y1], sag, n, k = 1, edge = INK) => {
  const P = t => [lerp(x0, x1, t), lerp(y0, y1, t) + 4 * sag * t * (1 - t)], T = [0], m = 600; let q = P(0), L = 0; const run = [0];
  for (let i = 1; i <= m; i++) { const r = P(i / m); L += Math.hypot(r[0] - q[0], r[1] - q[1]); run.push(L); q = r; }
  const at = d => { let i = run.findIndex(v => v >= d); if (i < 0) i = m; return P(i / m); }, pitch = L / n, put = (i, flat) => {
    const a = at(pitch * i), b = at(pitch * (i + 1)), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], deg = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, h = svg('g', { transform: `translate(${c}) rotate(${deg})`, fill: 'none', 'stroke-linecap': 'round' }, g), l = pitch / 2 + 5 * k;
    for (const [w, col] of [[15 * k, edge], [8 * k, YELLOW]]) flat ? svg('rect', { x: -l - 1 * k, y: -9 * k, width: 2 * l + 2 * k, height: 18 * k, rx: 9 * k, stroke: col, 'stroke-width': w }, h) : svg('line', { x1: -l, x2: l, y1: 0, y2: 0, stroke: col, 'stroke-width': w * 1.1 }, h);
  };
  range(0, n).filter(i => i % 2 === 0).forEach(i => put(i, true)); range(0, n).filter(i => i % 2).forEach(i => put(i, false));
};
/** A laid rope through the points of an SVG path. w: its thickness. */
export const rope = (g, d, w, { edge = INK, e = 5, tick = w * 0.92, lean = 1 } = {}) => {
  const p = (c, q, more = {}) => svg('path', { d, fill: 'none', stroke: c, 'stroke-width': q, 'stroke-linejoin': 'round', ...more }, g); p(edge, w + 2 * e, { 'stroke-linecap': 'butt' }); const core = p(YELLOW, w), L = core.getTotalLength();
  for (let u = tick / 2; u < L; u += tick) { const a = core.getPointAtLength(Math.max(0, u - tick * 0.34)), b = core.getPointAtLength(Math.min(L, u + tick * 0.34)), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l * w / 2 * lean, ny = (b.x - a.x) / l * w / 2 * lean; svg('path', { d: `M${a.x + nx},${a.y + ny} C${a.x + (b.x - a.x) * 0.6 + nx * 0.5},${a.y + (b.y - a.y) * 0.6 + ny * 0.5} ${b.x - (b.x - a.x) * 0.6 - nx * 0.5},${b.y - (b.y - a.y) * 0.6 - ny * 0.5} ${b.x - nx},${b.y - ny}`, fill: 'none', stroke: edge, 'stroke-width': e * 0.8 }, g); }
  return core;
};
/** Three turns of the rope around a post at x, from rope to rope. */
export const wrap = (g, x, y, half, w, o) => range(-1, 2).forEach(i => rope(g, `M${x - half},${y + i * w * 0.98 + w * 0.34} L${x + half},${y + i * w * 0.98 - w * 0.34}`, w, o));

export default film({ theme: 'swiss', scenes: {
  // Two front doors, seen from inside the house. They are so large that the six rows hang on them.
  'fig-doors'(s) {
    const g = board(s, 1080, 1350), top = 252, foot = 1250, A = [40, 508], B = [532, 1000];
    lines(g, ['Only one of these', 'doors asks you first'], 28, 113, 105, 97, { ...HEAD, S: 100 });
    box(g, 0, foot, 1080, 100, '#dddcd6');
    for (const [a, b] of [A, B]) box(g, a, top, b - a, foot - top, RED);                                                                  // the same outside lies behind both
    box(g, 28, top - 12, 984, 12, INK); box(g, 28, top, 12, foot - top, INK); box(g, A[1], top, B[0] - A[1], foot - top, INK); box(g, B[1], top, 12, foot - top, INK);
    poly(g, [[A[0], top], [456, top - 13], [456, foot + 13], [A[0], foot]], BLUE); poly(g, [[456, top - 13], [468, top - 11], [468, foot + 11], [456, foot + 13]], NIGHT);          // on the chain
    poly(g, [[B[1], top], [1060, top - 34], [1060, foot + 34], [B[1], foot]], BLUE); poly(g, [[1060, top - 34], [1069, top - 31], [1069, foot + 31], [1060, foot + 34]], NIGHT);   // wide open
    svg('circle', { cx: 424, cy: 806, r: 19, fill: INK }, g); svg('ellipse', { cx: 1046, cy: 780, rx: 7, ry: 20, fill: INK }, g);

    line(g, 'Review & Approve', 56, 309, 56, { ...BIG, c: PAPER, max: 382, S: 76 }); line(g, 'Autonomous Trading', 550, 309, 56, { ...BIG, max: 436, S: 76 });
    const row = (y, q, left, right, { px = 44, wt = 600 } = {}) => {
      box(g, A[0], y, B[1] - A[0], 5, PAPER); const w = px > 44 ? 58 : 52, t = line(g, q, 56, y + w / 2 + px * CAP / 2 + 1, px, { wt, max: 370, S: 66, ls: -0.018 }); g.insertBefore(box(g, A[0], y, 16 + t.getComputedTextLength() + 13, w, PAPER), t);
      const n = left.length, y1 = y + 95; lines(g, left, 56, y1, 44, 48, { wt: 650, c: PAPER, max: 380, S: 66, ls: -0.018 }); lines(g, right, 550, y1 + (n - right.length) * 48, 44, 48, { wt: 650, max: 430, S: 66, ls: -0.018 });
    };
    row(332, 'Who presses the button', [], [], { px: 48, wt: 750 });
    line(g, 'You', 53, 549, 212, { ...BIG, c: PAPER, S: 64 }); line(g, 'The AI', 546, 549, 212, { ...BIG, S: 64, max: 440 });
    row(576, 'What it can read', ['The account that you choose'], ['Only the pot']);
    row(696, 'What it can trade', ['Nothing, until you', 'submit a draft'], ['Shares and options, with', 'the cash in the pot']);
    row(864, 'How you get in', ["From Claude's marketplace"], ['Ten trades over two weeks,', 'or a 12-question quiz']);
    row(984, 'What runs out after 7 days', ['A draft that you ignore'], ['The link, unless you renew it']);
    row(1104, 'Can it withdraw your money?', [], []);
    line(g, 'No', 55, 1216, 66, { ...BIG, c: PAPER, S: 80 }); line(g, 'No', 549, 1216, 66, { ...BIG, S: 80 });

    // The chain: a rail on the door, a plate on the frame, and slack in between.
    const plate = (x, y, w, h) => { box(g, x, y, w, h, INK); box(g, x + 5, y + 5, w - 10, h - 10, YELLOW); }; plate(328, 432, 96, 34); box(g, 342, 446, 68, 6, INK); plate(502, 444, 36, 62);
    chain(g, [404, 452], [520, 478], 64, 9, 1); for (const [x, y, r] of [[402, 449, 14], [520, 475, 10]]) { svg('circle', { cx: x, cy: y, r: r + 5, fill: INK }, g); svg('circle', { cx: x, cy: y, r, fill: YELLOW }, g); }
    line(g, "Interactive Brokers' own pages, 23 December 2026", 28, 1316, 44, { wt: 550, S: 72 });
  },

  // One ladder. Above the rope the ground turns red, and the words grow on the way up.
  'fig-ladder'(s) {
    const g = board(s, 1080, 1350), R = 468, half = y => lerp(94, 116, (y - 168) / 992), rung = { 5: 268, 4: 580, 3: 743, 2: 908, 1: 1073 };
    box(g, 0, 0, 1080, R, RED); line(g, 'Every rung has a worst case', 36, 118, 100, { ...HEAD, fit: 1004 });
    box(g, 20, 1160, 1040, 66, BLUE); box(g, 20, 828, 14, 340, BLUE); box(g, 20, 828, 44, 14, BLUE);                                       // the bracket: the ladder stands on its lower arm
    line(g, 'High enough for most people, we think', 540, 1211, 50, { wt: 700, c: PAPER, S: 88, a: 'middle' });
    for (const y of Object.values(rung)) box(g, 540 - half(y), y - 12, 2 * half(y), 24, INK);
    for (const q of [-1, 1]) poly(g, [[540 + q * (half(168) - 13), 168], [540 + q * (half(168) + 13), 168], [540 + q * (half(1160) + 13), 1160], [540 + q * (half(1160) - 13), 1160]], INK);
    const left = (n, name, what, px = 60) => { const y = rung[n], x = 540 - half(y) - 38, c = n === 5 ? INK : SOFT; line(g, name, x, y - 28, px, { ...BIG, S: 88, a: 'end' }); lines(g, what, x, y + 21, 44, 46, { wt: 550, S: 75, c, a: 'end' }); };
    left(5, 'Trade', ['Claude presses', 'the button'], 74); left(4, 'Draft', ['Claude fills', 'in the slip']); left(3, 'Notes', ['Claude keeps', 'alerts and lists']); left(2, 'Read', ['Claude looks', 'things up']); left(1, 'Paste', ['You copy a list', 'into a chat']);
    const right = (n, list, px, wt, S = 75) => { const y = rung[n], pitch = px * (px > 80 ? 0.95 : 1.05); lines(g, list, 540 + half(y) + 38, y + px * CAP / 2 - pitch / 2, px, pitch, { wt, S, max: 1052 - (540 + half(y) + 38), ls: -0.012 }); };
    right(5, ['The whole', 'pot is gone'], 104, 850); right(4, ['You approve one', 'without reading it'], 62, 750); right(3, ['Your old watchlist', 'is gone'], 55, 680); right(2, ['You believe a', 'wrong number'], 49, 620); right(1, ['You paste your', 'account number too'], 44, 560);
    rope(g, `M-20,${R} L1100,${R}`, 27); for (const q of [-1, 1]) wrap(g, 540 + q * half(R), R, 26, 25);
    line(g, 'We would', 540 - half(R) - 44, R - 32, 64, { ...BIG, S: 88, a: 'end' }); line(g, 'stop here', 540 + half(R) + 42, R - 32, 64, { ...BIG, S: 88 });
    line(g, "Our own ladder. Top rung: the broker's terms, 25 September 2026", 20, 1304, 44, { wt: 550, S: 72, max: 1036, c: INK });
  },

  // The same money twice, to one scale: 0.014 px a dollar. On the right the blue layers are pulled out of the funds like drawers.
  'fig-inside'(s) {
    const g = board(s, 1080, 1350), k = 0.014, y0 = 394, LX = 48, RX = 662, W = 204, gap = 5;
    line(g, 'The screen says 12%.', 46, 112, 64 / CAP, { ...HEAD, fit: 986 }); line(g, 'You own 15.8%', 44, 232, 98 / CAP, { ...HEAD, fit: 988 });
    line(g, 'A made-up portfolio of 50,000 dollars', 48, 294, 46, { wt: 550, S: 82 });
    line(g, 'What the screen shows', LX, 372, 46, { wt: 750, S: 75 }); line(g, 'What you own', RX, 372, 46, { wt: 750, S: 75 });
    const list = [['40%', ['World fund'], 20000, 1000, ['1,000', '5% of it']], ['18%', ['US technology fund'], 9000, 900, ['900', '10% of it']], ['12%', ['Company N,', 'a chip maker'], 6000, 6000, ['6,000']], ['10%', ['A Singapore bank'], 5000], ['8%', ['Asia fund'], 4000], ['7%', ['Short bonds'], 3500], ['5%', ['Cash'], 2500]]; let y = y0;
    for (const [share, name, usd, own, tag] of list) {
      const h = usd * k, m = y + (h - gap) / 2, whole = own === usd; for (const x of [LX, RX]) box(g, x, y, W, h - gap, whole ? BLUE : GREY);
      if (own && !whole) box(g, RX, m - own * k / 2, W + 20, own * k, BLUE); if (whole) box(g, RX + W, y, 20, h - gap, BLUE);
      const b = m + 44 * CAP / 2; line(g, share, 350, b, 44, { wt: 800, S: 72, a: 'end' }); lines(g, name, 366, b - (name.length - 1) * 23, 44, 46, { wt: whole ? 700 : 550, S: 68, max: 268 });
      if (tag) lines(g, tag, RX + W + 36, m + 54 * CAP / 2 - (tag.length - 1) * 24, 44, 48, { wt: 550, S: 68, max: 140 }).forEach((t, i) => { if (!i) { t.setAttribute('font-size', 56); t.style.fontWeight = 800; } });
      y += h;
    }
    box(g, 0, 1122, 1080, 110, BLUE); line(g, '6,000 + 1,000 + 900 = 7,900', 46, 1122 + 55 + 92 * CAP / 2, 92, { ...BIG, c: PAPER, fit: 988 });
    line(g, 'A fall of a fifth costs 1,580 dollars. The screen suggests 1,200.', 48, 1298, 45, { wt: 600, fit: 984 });
  },

  // Sixty answers, twice. A full dot saw the gap.
  'fig-missing'(s) {
    const g = board(s, 1080, 1350), X = 48, Z = 1032, r = 19, step = (Z - X - 2 * r) / 19;
    lines(g, ['Just ask, and 5 in 60', 'see the gap. Ask what', 'looks odd, and 44 do'], X - 4, 98, 94, 92, { ...HEAD, S: 92 }); line(g, 'The gap: a skipped reference number, as if a row had fallen out', X, 339, 44, { wt: 550, S: 72, max: 984 });
    const block = (y, name, sum, rows) => {
      box(g, X, y, Z - X, 8, INK); line(g, name, X, y + 78, 62, { ...BIG, S: 88 }); line(g, sum, Z, y + 78, 84, { ...BIG, S: 94, a: 'end' });
      rows.forEach(([model, n], i) => { const b = y + 132 + i * 98; line(g, model, X, b, 44, { wt: 550, S: 80 }); line(g, `${n} of 20`, Z, b, 44, { wt: 800, S: 80, a: 'end' });
        range(0, 20).forEach(j => svg('circle', { cx: X + r + j * step, cy: b + 33, ...(j < n ? { r, fill: BLUE } : { r: r - 2, fill: 'none', stroke: LINE, 'stroke-width': 4 }) }, g)); });
    };
    block(365, 'We just asked', '5 of 60', [['Smallest (Haiku)', 0], ['Middle (Sonnet)', 5], ['Biggest (Opus)', 0]]);
    block(770, 'We added four lines', '44 of 60', [['Smallest (Haiku)', 4], ['Middle (Sonnet)', 20], ['Biggest (Opus)', 20]]);
    line(g, '359 of the 360 sums were right.', X, 1202, 46, { wt: 750, S: 80 });
    lines(g, ['Our test, 23 December 2026. One invented list, pasted', 'in as text, 120 times. Marked by another Claude'], X, 1258, 44, 50, { wt: 500, S: 72, max: 984, c: SOFT });
  },
} });
