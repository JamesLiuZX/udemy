// The four pictures inside the article, tall (1080 by 1350), drawn with the marker like the film they belong to.
// Two colours mean the same in all four. Blue: yours, you own it. Red: owed to you, you wait with the others. Everything else is ink or grey.
// Words and numbers are those of notes.md, part (a). Nothing is lettered under 44 px, because most people read these on a phone.
import { film as marker, reseed } from 'kit/looks/marker.js';
import { scrawl, on } from 'kit/looks/marker-art.js';

const SOFT = { blue: '#bcd4f8', red: '#f9c9bb', grey: '#e2e6eb' }, PALE = { blue: '#d3e2fb', red: '#fcdcd2', grey: '#eceff3' }, QUIET = '#555d67', RULE = '#b4bcc6', SHADE = '#d3d9e0', STILL = { dots: 64, drift: 0 };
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
/** The ticket. Its row of random numbers starts at the same place every time, so all four are the same drawing, stroke for stroke. mid: its middle. */
const ticket = (b, x, mid) => {
  reseed(4242); const w = 230, h = 160, r = 18, d = `M${r},0 L${w - r},0 A${r},${r} 0 0 0 ${w},${r} L${w},${h - r} A${r},${r} 0 0 0 ${w - r},${h} L${r},${h} A${r},${r} 0 0 0 0,${h - r} L0,${r} A${r},${r} 0 0 0 ${r},0 Z`;
  const g = b.add(x, mid - h / 2 + 3, { r: -1.6 }); g.mask(rect(18, 12, w - 10, h - 5), { c: SHADE }).solid(d, 5.5, { fill: 'white' }); say(g, '1 share,\nFamous\nCompany', w / 2, 49, 44, { align: 'center', line: 0.98 });
};
const ring = (x, y, r) => `M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y} Z`;
/** A coat hook: a plate with two screws and an arm that curls up to a ball. A loop hangs in it at (28, 24). e: the weight of its edge. */
const hook = (g, c, e = 5.5) => {
  const J = 'M-24,-22 C-21,12 0,40 28,40 C54,40 66,20 66,-10', ends = { taper: [0, 0], flow: 0 };
  g.add(0, 0, q => q.solid('M-46,-62 C-46,-92 -2,-92 -2,-62 L-2,40 C-2,70 -46,70 -46,40 Z', e, { fill: SOFT[c] || SOFT.grey }));
  if (e < 8) for (const y of [-65, 45]) g.add(0, 0, q => q.solid(ring(-24, y, 8), 3.4, { fill: 'white' }).pen(`M-29,${y + 4} L-19,${y - 4}`, 3.2));
  g.add(0, 0, q => q.pen(J, 22 + 2 * e, ends).pen(J, 22, { c, ...ends })); g.add(0, 0, q => q.solid(ring(66, -26, 17), e, { fill: c }));
};
const NECK = 'M-55,23 C-38,8 38,8 55,23 C55,53 42,81 0,85 C-42,81 -55,53 -55,23 Z';
const COAT = 'M-55,23 C-71,27 -84,32 -91,44 C-99,61 -102,99 -103,127 L-76,132 C-74,113 -70,97 -65,83 C-66,109 -68,131 -69,151 L69,151 C68,131 66,109 65,83 C70,97 74,113 76,132 L103,127 C102,99 99,61 91,44 C84,32 71,27 55,23 C55,53 42,81 0,85 C-42,81 -55,53 -55,23 Z';
/** A coat on a small hook, seen from the front, with its collar open. Origin: where its loop hangs. */
const coat = (g, c) => {
  g.add(-28 * 0.34, -24 * 0.34, { k: 0.34 }, q => hook(q, 'white', 12));
  g.add(0, 0, q => q.mask(COAT).mask(NECK, { c: SOFT[c] }).felt(COAT, c, { gap: 17, slop: 3 }).pen(COAT, 5.6).pen('M-55,23 C-38,8 38,8 55,23', 5.6)
    .pen('M-55,24 C-63,35 -68,46 -71,55 L-55,60 L-61,71 C-48,84 -25,99 0,105 L3,150', 5).pen('M55,24 C63,35 68,46 71,55 L55,60 L61,71 C48,84 25,99 2,105', 5).dot(16, 120, 5).dot(17, 138, 5).pen('M-57,122 L-32,126', 5).pen('M38,126 L59,122', 5));
  g.add(0, 0, q => q.pen('M-11,16 C-9,-5 9,-5 11,16', 5.4));
};
/** The name tape in the collar. */
const tape = (g, str) => g.add(0, 0, q => { q.solid(rect(-44, 18, 88, 45), 4.4, { fill: 'white' }); say(q, str, 0, 56, 44, { align: 'center' }); });
/** A paper tag on the same hook, on a white cord, in front of the coat. y: how low it hangs. */
const tag = (g, str, w, { x = 0, y = 90, r = 0, dx = 0 } = {}) => g.add(x, y, { r }, q => {
  const a = w / 2, cord = `M${-a + 25},20 C${-a + 32},-16 ${-x - 34},${34 - y} ${-x},${3 - y}`;
  q.add(0, 0, k => k.solid(`M${-a + 15},0 L${a - 15},0 L${a},15 L${a},104 L${-a},104 L${-a},15 Z`, 5, { fill: 'white' })); q.add(0, 0, k => k.solid(ring(-a + 25, 21, 7), 4));
  q.add(0, 0, k => k.pen(cord, 9, { taper: [0, 0] }).pen(cord, 4, { c: 'white', taper: [0, 0] })); say(q, str, dx, 42, 44, { align: 'center', line: 1 });
});
const tickets = marker(b => {
  head(b, 'Same ticket, four different\nthings behind it', 86, 66); const X = 384, T = 530, bar = (x, y0, y1, c) => b.pen(`M${x},${y0} L${x},${y1}`, 13, { c, kind: 'mk', taper: [0, 0], rough: 0.5 });
  say(b, 'Who owes you', 48, 216, 44, { w: 5.8 }); bar(393, 188, 216, 'ink'); say(b, 'If the firm in the middle fails', 416, 216);
  [      // middle of the row, height of the hook, colour, what hangs on it, who owes you, what happens if the firm fails
    [334, 278, 'blue', g => { coat(g, 'blue'); tape(g, 'You'); }, ['The company'], ['You are still on the list']],
    [551, 475, 'blue', g => { coat(g, 'blue'); tag(g, 'kept\nfor you', 174, { x: 14, y: 86, r: -3, dx: 3 }); }, ['The keeper'], ['You queue for your coat']],
    [794, 711, 'red', g => { coat(g, 'red'); tag(g, "the\ntheatre's", 210, { y: 101, r: 2 }); }, ['The maker'], ['You are paid from the', 'pledged shares, if there', 'are any. If not, you', 'queue for money']],
    [1032, 1043, 'red', null, ['The other side', 'of the bet'], ['You queue for money']],
  ].forEach(([mid, y, c, hang, who, then], i) => {
    ticket(b, 28, mid); reseed(900 + i); hang ? b.add(X, y, hang) : b.add(X - 19, y, g => hook(g, c));
    const n = who.length, m = then.length, y1 = mid - (96 + (n - 1) * 58 + (m - 1) * 46) / 2 + 39, y2 = y1 + (n - 1) * 58 + 53;
    say(b, who.join('\n'), T, y1, 56, { line: 58 / 56, w: 6.8 }); say(b, then.join('\n'), T, y2, 44, { line: 46 / 44 }); bar(T - 24, y2 - 28, y2 + (m - 1) * 46, c);
  });
  say(b, 'Row 2 is how American law treats it, if the\nshares are kept apart. The four kinds: staff of\nthe American markets regulator, 28 January\n2026. The names and the queues are ours', 48, 1175, 44, { pen: QUIET, w: 4.4, line: 45 / 44 });
}, STILL);

// ------------------------------------------------------------------ fig-papers
const papers = marker(b => {
  head(b, 'The biggest holds shares\nin trust. The next two\nsell you a debt', 104, 78); under(b, 48, 320, 203, 'blue'); under(b, 362, 606, 287, 'red');
  const X = 300, W = 480, Y = 414, H = 770; let y = Y; say(b, '3.64 billion dollars of tokenised\nstocks and funds', X, 344, 44);
  const fill = b.add(), edge = b.add();      // all the colour first, then all the outlines, so that no slice spills over the edge of its neighbour
  for (const [pct, usd, c, name, words, a, l] of [
    ['33.7%', '1.23 billion', 'blue', 'The largest maker', '\u201Con trust for the\nbenefit of the\nCertificate holders\u201D', 70, 58],
    ['26.4%', '0.96 billion', 'red', 'The second', '\u201Ca structured note:\na debt instrument\u201D', 66, 56],
    ['20.8%', '0.76 billion', 'red', 'The third', '\u201Ca bearer debt\ninstrument\u201D', 48, 50],
    ['19.1%', '0.70 billion', 'grey', 'Everybody else', 'Smaller makers', 62, 54],
  ]) {
    const h = H * parseFloat(pct) / 100, d = rect(X, y, W, h), mid = y + h / 2;
    fill.mask(d, { c: PALE[c] }).felt(rect(X + 12, y + 2, W - 16, h - 4), SOFT[c], { gap: 27, a: -34, inset: 14, slop: 3 });      // the paler ground closes the small gaps between the strokes at the edge
    edge.mask(rect(X, y, 20, h), { c }).pen(d, 6.5).line(X + 20, y, X + 20, y + h, 4.5, { over: 0 });
    say(b, pct, 270, mid - 4, 64, { align: 'right', w: 7.6 }); say(b, usd, 270, mid + 48, 44, { align: 'right' });
    say(b, name, X + 38, y + a, 46, { w: 5.6 }); say(b, words, X + 38, y + a + l, 44); y += h;
  }
  const t = Y + H * 0.337 + 12, e = Y + H * 0.809 - 12, m = (t + e) / 2;      // from the top of the second slice to the foot of the third
  b.pen(`M792,${t} C814,${t} 817,${t + 10} 817,${t + 32} L817,${m - 26} C817,${m - 8} 822,${m} 838,${m} C822,${m} 817,${m + 8} 817,${m + 26} L817,${e - 32} C817,${e - 10} 814,${e} 792,${e}`, 9, { c: 'red', taper: [0.2, 0.2] });
  say(b, '47%', 852, m - 90, 84, { w: 10 }); say(b, 'a debt,\nwith real\nshares\npledged\nbehind it', 852, m - 38, 44);
  say(b, 'None of\nthe three\ngives you\na vote', 852, 470, 44);
  foot(b, "RWA.xyz (funds are counted too) and the\nmakers' own papers, 23 December 2026", 1254);
}, STILL);

export default { theme: 'marker', scenes: { 'fig-two-queues': queues, 'fig-three-lists': lists, 'fig-four-tickets': tickets, 'fig-papers': papers } };
