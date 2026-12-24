// The four pictures inside the article, tall (1080 by 1350), drawn with the marker like the film they belong to.
// Two colours mean the same in all four. Blue: yours, you own it. Red: owed to you, you wait with the others. Everything else is ink or grey.
// Words and numbers are those of notes.md, part (a). Nothing is lettered under 44 px, because most people read these on a phone.
import { film as marker, reseed } from 'kit/looks/marker.js';
import { scrawl, on } from 'kit/looks/marker-art.js';

const SOFT = { blue: '#bcd4f8', red: '#f9c9bb', grey: '#e2e6eb' }, QUIET = '#555d67', RULE = '#b4bcc6', SHADE = '#d3d9e0', STILL = { dots: 64, drift: 0 };
const rect = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
/** Lettering. y is the line the words stand on. */
const say = (g, str, x, y, size = 44, o = {}) => g.write(str, { x, y, size, w: size * 0.108, line: 1.06, ...o });
const head = (b, str, y, size) => say(b, str, 48, y, size, { w: size * 0.118 });
const foot = (b, str, y) => say(b, str, 48, y, 44, { pen: QUIET, w: 4.4, line: 1.05 });
/** A coloured line under words of the headline: it ties them to the same colour further down. */
const under = (b, x0, x1, y, c) => { const w = x1 - x0; b.pen(`M${x0},${y + 2} C${x0 + w * 0.3},${y - 3} ${x0 + w * 0.6},${y + 4} ${x1},${y - 1}`, 11, { c, kind: 'mk', taper: [0, 0] }); };

// ------------------------------------------------------------------ fig-two-queues
const queues = marker(b => {
  head(b, 'One failure, two queues.\nOne got 100 cents,\nthe other got 41', 106, 78); under(b, 372, 728, 206, 'blue'); under(b, 584, 662, 289, 'red');
  say(b, 'One square is one cent of every dollar owed.', 48, 341, 44, { pen: QUIET });
  const P = 39, S = 31, Y = 434;
  for (const [x, n, c, name, big, small] of [
    [48, 100, 'blue', 'Its customers', '100 cents', '111,000 claims, 106\nbillion dollars, most\npaid within weeks'],
    [552, 41, 'red', 'People it simply owed', '41 cents', 'Over 9.3 billion\ndollars, by the time\nthe case closed'],
  ]) {
    say(b, name, x, 411, 47, { w: 5.6 });
    for (let i = 0; i < 100; i++) {      // from the bottom row up, so that the two blocks can be compared like two levels
      const got = i < n, g = b.add(x + (i % 10) * P, Y + (9 - Math.floor(i / 10)) * P);
      if (got) g.felt(rect(0, 0, S, S), c, { gap: 11, w: 15.5, inset: 4, slop: 3 }); g.pen(rect(0, 0, S, S), 3.4, { c: got ? 'ink' : '#8a929c', rough: 0.5 });
    }
    say(b, big, x, 904, 90, { w: 11 }); say(b, small, x, 958, 44);
  }
  say(b, 'People with something pledged to them\ngot 100 cents too.', 48, 1128, 48, { w: 5.4 });
  foot(b, 'Lehman Brothers Inc., the American broker,\n2008 to 2022. SIPC, 28 September 2022', 1254);
}, STILL);

// ------------------------------------------------------------------ fig-three-lists
const lists = marker(b => {
  head(b, 'Three lists.\nYou are on the last one', 104, 86); const W = 740, pins = [];
  const list = (y, r, name, lit, { small, yours, seed }) => {
    const g = b.add(40, y, { r }), top = small ? 115 : 67, mid = top + 82, h = top + 185, F = 36, T = yours ? 66 : 28;      // top: the line under the title. mid: the middle of the lit row
    g.mask(rect(9, 11, W, h), { c: SHADE }).mask(`M0,0 L${W - F},0 L${W},${F} L${W},${h} L0,${h} Z`, { c: '#eceff3' }).mask(rect(3, mid - 41, W - 6, 82), { c: 'white' }).mask(`M${W - F},0 L${W - F},${F} L${W},${F} Z`, { c: 'white' });
    g.pen(`M0,0 L${W - F},0 L${W},${F} L${W},${h} L0,${h} Z`, 6).pen(`M${W - F},0 L${W - F},${F} L${W},${F}`, 5).line(26, top, W - 26, top, 4.5);
    for (const q of [mid - 43, mid + 42, h - 17]) g.line(5, q, W - 5, q, 3, { c: RULE, over: 0 });
    scrawl(g, T, top + 25, 330, { h: 13, seed, wt: 4.2 }); scrawl(g, T, h - 32, 410, { h: 15, seed: seed + 5, wt: 4.2 });
    for (const q of g.kids) if (q.phase === 1) q.c = 'grey';      // the other names on the list
    if (yours) g.felt(`M14,${mid} C14,${mid - 50} 476,${mid - 52} 478,${mid} C476,${mid + 52} 16,${mid + 50} 14,${mid} Z`, SOFT.blue, { gap: 22, a: -30 });
    say(g, name, 28, 49, 48, { w: 5.2 }); if (small) say(g, small, 28, 100, 44); say(g, lit, T, mid + 22, 64, { w: 8 });
    if (yours) g.oval(246, mid, 234, 43, 10, { c: 'blue', tilt: -1, turn: 384 });
    pins.push(on(g, W - 40, mid));
  };
  list(236, -0.5, "Apple's own list", 'Cede & Co.', { small: '21,458 names, 14.5 billion shares', seed: 3 });
  list(564, -0.25, "The vault's book", 'Your broker', { seed: 11 });
  list(846, 0.5, "Your broker's book", 'You: 1 share', { yours: true, seed: 23 });
  for (const [[x, y], [X, Y]] of [[pins[0], pins[1]], [pins[1], pins[2]]]) {
    b.add(0, 0, g => g.pen(`M${x},${y} C${x + 96},${y + 26} ${X + 100},${Y - 70} ${X},${Y}`, 6.5, { taper: [0, 0] })); say(b, 'holds for', 830, (y + Y) / 2 + 17, 48);
  }
  for (const [x, y] of pins) b.add(x, y, g => g.solid('M-12,0 A12,12 0 1 1 12,0 A12,12 0 1 1 -12,0 Z', 5).dot(0, 0, 4.5));
  say(b, 'The shares stay put. Only the lists change.', 48, 1172, 46); foot(b, "Simplified. Apple's annual report, count of 23\nOctober 2026. Mayer Brown, 2024", 1250);
}, STILL);

// ------------------------------------------------------------------ fig-four-tickets
/** The ticket. Its row of random numbers starts at the same place every time, so all four are the same drawing, stroke for stroke. */
const ticket = (b, x, y) => {
  reseed(4242); const w = 214, h = 148, r = 17, d = `M${r},0 L${w - r},0 A${r},${r} 0 0 0 ${w},${r} L${w},${h - r} A${r},${r} 0 0 0 ${w - r},${h} L${r},${h} A${r},${r} 0 0 0 0,${h - r} L0,${r} A${r},${r} 0 0 0 ${r},0 Z`;
  const g = b.add(x, y - h / 2, { r: -1.6 }); g.mask(rect(20, 14, w - 12, h - 6), { c: SHADE }).solid(d, 5.5, { fill: 'white' }); say(g, '1 share,\nFamous\nCompany', w / 2, 43, 44, { align: 'center', line: 0.98 });
};
/** A hook on a small plate. Origin: the place where a loop hangs in it. */
const hook = (g, c = 'white') => {
  const J = 'M-18,-34 L-18,-18 C-18,-1 -10,6 0,6 C12,6 18,-3 18,-15';
  g.add(0, 0, q => q.solid('M-28,-52 L-8,-52 C-4,-52 -2,-50 -2,-46 L-2,-14 C-2,-10 -4,-8 -8,-8 L-28,-8 C-32,-8 -34,-10 -34,-14 L-34,-46 C-34,-50 -32,-52 -28,-52 Z', 4.5, { fill: c === 'white' ? SOFT.grey : SOFT[c] }));
  g.add(0, 0, q => q.pen(J, 15, { taper: [0, 0], flow: 0 }).pen(J, 6.5, { c, taper: [0, 0], flow: 0 })); g.add(18, -22, q => q.solid('M-9,0 A9,9 0 1 1 9,0 A9,9 0 1 1 -9,0 Z', 4.5, { fill: c }));
};
const COAT = 'M-58,24 C-76,28 -92,34 -99,46 C-108,64 -113,104 -116,132 L-86,139 C-83,118 -77,100 -71,86 C-72,112 -74,136 -75,158 L75,158 C74,136 72,112 71,86 C77,100 83,118 86,139 L116,132 C113,104 108,64 99,46 C92,34 76,28 58,24 C58,56 44,86 0,90 C-44,86 -58,56 -58,24 Z';
const NECK = 'M-58,24 C-40,9 40,9 58,24 C58,56 44,86 0,90 C-44,86 -58,56 -58,24 Z';
/** A coat on that hook, seen from the front, with its collar open. Coat and hook are drawn at 0.88 of their size, the lettering on them is not. */
const K = 0.88, coat = (g, c) => g.add(0, 0, { k: K }, h => {
  h.add(0, 0, q => q.mask(COAT).mask(NECK, { c: SOFT[c] }).felt(COAT, c, { gap: 17, slop: 4 }).pen(COAT, 5.8).pen('M-58,24 C-40,9 40,9 58,24', 5.8)
    .pen('M-58,25 C-66,37 -72,48 -75,58 L-58,63 L-64,74 C-50,88 -26,104 0,110 L3,157', 5).pen('M58,25 C66,37 72,48 75,58 L58,63 L64,74 C50,88 26,104 2,110', 5).dot(17, 126, 5).dot(18, 145, 5).pen('M-60,128 L-34,132', 5).pen('M40,132 L62,128', 5));
  h.add(0, 0, q => q.pen('M-11,17 C-9,-5 9,-5 11,17', 5.4));
});
/** The name tape in the collar. */
const tape = (g, str) => g.add(0, 0, q => { q.solid(rect(-45, 20, 90, 45), 4.4, { fill: 'white' }); say(q, str, 0, 58, 44, { align: 'center' }); });
/** A paper tag on the same hook, in front of the coat. */
const tag = (g, str, w, { x = 0, r = 0 } = {}) => g.add(x, 73, { r }, q => {
  const a = w / 2; q.add(0, 0, k => k.solid(`M${-a + 15},0 L${a - 15},0 L${a},15 L${a},103 L${-a},103 L${-a},15 Z`, 5, { fill: 'white' }));
  q.add(-a + 23, 21, k => k.solid('M-7,0 A7,7 0 1 1 7,0 A7,7 0 1 1 -7,0 Z', 4)); q.add(0, 0, k => k.pen(`M${-a + 23},18 C${-a + 34},-12 ${-x - 32},-52 ${-x - 2},-70`, 3.8)); say(q, str, 4, 42, 44, { align: 'center', line: 1.03 });
});
const tickets = marker(b => {
  head(b, 'Same ticket, four different\nthings behind it', 94, 70); b.pen('M54,197 L54,230', 12, { kind: 'mk', taper: [0, 0], rough: 0.5 }); say(b, 'If the firm in the middle fails', 74, 229, 46);
  const X = 366, T = 532;
  [      // middle of the row, height of the hook, colour, what hangs on it, what it is, what happens
    [349, 302, 'blue', g => { coat(g, 'blue'); tape(g, 'You'); }, ['Your name is on the', "company's list"], ['You are still on the list']],
    [576, 510, 'blue', g => { coat(g, 'blue'); tag(g, 'kept\nfor you', 172, { x: 6, r: -3 }); }, ['A claim on a share'], ['You queue for your coat']],
    [824, 758, 'red', g => { coat(g, 'red'); tag(g, "the\ntheatre's", 206, { x: 10, r: 2 }); }, ['A debt'], ['You are paid from the', 'pledged shares, if there', 'are any. If not, you', 'queue for money']],
    [1031, 1052, 'red', null, ['A bet on the price'], ['You queue for money']],
  ].forEach(([mid, y, c, hang, what, then], i) => {
    ticket(b, 36, mid); reseed(900 + i); b.add(X, y, g => { g.add(0, 0, { k: hang ? K : 1.25 }, q => hook(q, hang ? 'white' : 'red')); if (hang) hang(g); });
    const n = what.length, m = then.length, top = mid - (35 + n * 52 + (m - 1) * 47) / 2, y1 = top + 34, y2 = y1 + n * 52 + 1;
    say(b, String(i + 1), T - 12, y1, 48, { align: 'right', w: 5.6 }); say(b, what.join('\n'), T, y1, 48, { line: 52 / 48, w: 5.8 }); say(b, then.join('\n'), T, y2, 44, { line: 47 / 44 });
    b.pen(`M${T - 23},${y2 - 32} L${T - 23},${y2 + (m - 1) * 47 + 2}`, 13, { c, kind: 'mk', taper: [0, 0], rough: 0.5 });
  });
  foot(b, 'Row 2 is how American law treats it, if the\nshares are kept apart. The four kinds: staff of\nthe American markets regulator, 28 January\n2026. The names and the queues are ours', 1165);
}, STILL);

// ------------------------------------------------------------------ fig-papers
const papers = marker(b => {
  head(b, 'The biggest holds shares\nin trust. The next two\nsell you a debt', 104, 78); under(b, 48, 320, 203, 'blue'); under(b, 362, 606, 287, 'red');
  const X = 288, W = 492, Y = 414, H = 770; let y = Y; say(b, '3.64 billion dollars of tokenised\nstocks and funds', X, 344, 44);
  for (const [pct, usd, c, name, words, a, l] of [
    ['33.7%', '1.23 billion', 'blue', 'The largest maker', '\u201Con trust for the\nbenefit of the\nCertificate holders\u201D', 70, 58],
    ['26.4%', '0.96 billion', 'red', 'The second', '\u201Ca structured note: a\ndebt instrument\u201D', 66, 56],
    ['20.8%', '0.76 billion', 'red', 'The third', '\u201Ca bearer debt\ninstrument\u201D', 48, 50],
    ['19.1%', '0.70 billion', 'grey', 'Everybody else', 'Smaller makers', 62, 54],
  ]) {
    const h = H * parseFloat(pct) / 100, d = rect(X, y, W, h), mid = y + h / 2;
    b.add(0, 0, g => g.mask(d, { c: 'white' }).mask(rect(X, y, 20, h), { c }).felt(rect(X + 20, y, W - 20, h), SOFT[c], { gap: 27, a: -34, inset: 9, slop: 4 }).pen(d, 6.5).line(X + 20, y, X + 20, y + h, 4.5, { over: 0 }));
    say(b, pct, 270, mid - 4, 64, { align: 'right', w: 7.6 }); say(b, usd, 270, mid + 48, 44, { align: 'right' });
    say(b, name, X + 38, y + a, 46, { w: 5.6 }); say(b, words, X + 38, y + a + l, 44); y += h;
  }
  const t = Y + H * 0.337 + 12, e = Y + H * 0.809 - 12, m = (t + e) / 2;      // from the top of the second slice to the foot of the third
  b.pen(`M792,${t} C814,${t} 817,${t + 10} 817,${t + 32} L817,${m - 26} C817,${m - 8} 822,${m} 838,${m} C822,${m} 817,${m + 8} 817,${m + 26} L817,${e - 32} C817,${e - 10} 814,${e} 792,${e}`, 9, { c: 'red', taper: [0.2, 0.2] });
  say(b, '47%', 852, m - 90, 84, { w: 10 }); say(b, 'a debt,\nwith real\nshares\npledged\nbehind it', 852, m - 38, 44);
  foot(b, "RWA.xyz (funds are counted too) and the\nmakers' own papers, 23 December 2026", 1254);
}, STILL);

export default { theme: 'marker', scenes: { 'fig-two-queues': queues, 'fig-three-lists': lists, 'fig-four-tickets': tickets, 'fig-papers': papers } };
