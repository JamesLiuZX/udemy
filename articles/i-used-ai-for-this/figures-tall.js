// The three upright figures of the article. They stand in the world of its film (episodes/tell-your-boss): white paper on solid green, and a value is a hole that somebody has punched at its place on a printed ruler.
// Black print is a study from outside. The red pencil is a price: what people take off for the line. It means nothing else, so our own test has no red in it: there blue ballpoint is a person, and black is what the machine says.
// Every number is in notes.md (a) and in article.md; those of fig-lines are in lab/tell-the-boss/RESULTS.md as well.
import { form, strokes, flow, INKS } from '/episodes/tell-your-boss/world.js';
import { busHole } from '/episodes/tell-your-boss/things.js';

// The lens of the film paints one pixel a unit, and these pictures are printed two pixels a unit: so it gets a scene of twice the size to paint on, seen from twice as near.
const sharp = (s, k = 2) => Object.create(s, { W: { value: s.W * k }, H: { value: s.H * k }, cam: { get: () => ({ ...s.cam, zoom: s.cam.zoom * k }) } });
const T = { size: 44, stretch: 'condensed' }, B = { ...T, weight: 700 }, SMALL = { size: 34, stretch: 'condensed', paper: true }, END = { ...B, align: 'center' };
const BLACK = [34, 33, 37], NOW = { at: 0, dur: 0.01 }, DOWN = 15;                                      // DOWN: from the middle of a line of figures to the line they stand on
const desk = (s, words) => { const F = form(sharp(s), { light: 0, ground: P => { P.g.fillRect(-1e5, -1e5, 2e5, 2e5); words(P); } }); F.floor.wear = 0.75; return F; };      // solid green, and the headline is paper that was left free in it
const lines = (P, rows, x, y, lead, o) => rows.forEach((r, i) => P.text(r, x, y + i * lead, o));

/** The red pencil: from where the silent ones stand to where the others stand. */
const cut = (S, from, to, y, width = 17) => S.pencil([flow([[from, y + 0.5, 0.95], [(from + to) / 2, y - 1, 1], [to, y + 1, 0.92]], 10)], { ...NOW, width });
/** A price in red pencil: how wide it is, and the price itself with its right end at x. The decimal point is a dot of its own, because in a quick 1.53 it gets lost. */
const GAP = 0.36, wide = (str, size) => str.split('.').reduce((n, q, i) => n + strokes(q, { size }).w + (i ? size * GAP : 0), 0);
const price = (S, str, x, y, size = 46) => { let u = x - wide(str, size); const L = []; str.split('.').forEach((q, i) => { if (i) { const c = u + size * GAP * 0.42, d = y - size * 0.05; L.push([[c - 1.6, d, 1], [c + 1.4, d - 1.4, 1], [c + 1.6, d + 1.2, 1], [c - 1.2, d + 1.6, 1], [c + 0.4, d, 1]]); u += size * GAP; } const k = strokes(q, { size, x: u, y, seed: i }); L.push(...k.S.map(z => z.p)); u += k.w; }); S.pencil(L, { ...NOW, width: size * 0.145 }); };
const post = (P, x, y0, y1, w = 4) => { P.g.fillRect(x - w / 2, y0, w, y1 - y0); };
const leader = (P, x0, y, x1) => P.dots(x0, y, x1, 1.9, 11);

// ------------------------------------------------------------------ fig-prices: eight rulers, and no two are the same (side: words behind the name. at: the row for the people, the last one if nothing is said. end: where a price ends that has words behind it)
const ROW = 45;
/** The marks along the upper edge of a ruler: every `step`, longer at every `half` and at every `one`. */
const edge = (P, X, a, b, step, half, one) => { const n = Math.round((b - a) / step), at = (v, u) => Math.abs(v / u - Math.round(v / u)) < 1e-6; for (let i = 0; i <= n; i++) { const v = +(a + i * step).toFixed(5), k = at(v, one) ? 9.5 : at(v, half) ? 7.5 : 5; P.g.fillRect(X(v) - (k > 9 ? 1.7 : 1.1), 0, k > 9 ? 3.4 : 2.2, k); } };

const RULERS = [
  { rows: 3, w: 1032, unit: 162, a: 1, b: 7, tick: [0.1, 0.5, 1], rot: -0.12, holes: [[5.72, 0], [4.94, 2]], name: ['A safety email', 'in a food factory'], who: '753 people, Arizona', what: 'believed',
    print(P, X, base, mid) { const x = X(5.72); P.text('no word about AI', x - 20 - P.text('5.72', x - 20, base(0), { ...B, align: 'right' }) - 10, base(0), { ...T, align: 'right' });
      const b = X(5.61); P.g.beginPath(); P.g.arc(b, mid(1), 11.5, 0, 7); P.g.fill(); P.text('from a bot', b - 20 - P.text('5.61', b - 20, base(1), { ...B, align: 'right' }) - 10, base(1), { ...T, align: 'right' });
      const l = X(4.94); P.text('a line about AI', l - 22 - P.text('4.94', l - 22, base(2), { ...B, align: 'right' }) - 10, base(2), { ...T, align: 'right' }); post(P, x, mid(0) + 12, base(2) + 5); },
    red: [[5.72, 4.94, 2, '0.78']] },
  { rows: 2, w: 972, unit: 152, a: 1, b: 7, tick: [0.25, 0.5, 1], rot: 0.14, holes: [[4.49, 0], [4.13, 1]], name: ["A colleague's email"], who: '597 people, Arizona', what: 'trust',
    print(P, X, base, mid) { P.text('4.49', X(4.49) + 20, base(0), B); P.text('4.13', X(4.13) - 21, base(1), { ...B, align: 'right' }); post(P, X(4.49), mid(0) + 12, base(1) + 5); }, red: [[4.49, 4.13, 1, '0.36']] },
  { rows: 2, w: 1010, unit: 158, a: 1, b: 7, tick: [0.5, 0.5, 1], rot: -0.1, holes: [[5, 0], [3.8, 1]], name: ['A yearly review from the boss'], who: '90 people, Arizona', what: 'trust',
    print(P, X, base, mid) { P.text('5.00', X(5) + 20, base(0), B); P.text('3.80', X(3.8) - 21, base(1), { ...B, align: 'right' }); post(P, X(5), mid(0) + 12, base(1) + 5); }, red: [[5, 3.8, 1, '1.20']] },
  { rows: 2, w: 1024, end: 715, rot: 0.1, holes: [], name: [], who: '961 US office workers, Atlassian',
    print(P, X, base, mid) { P.text(' Would you recommend the writer for a big project?', 56 + P.text('An email.', 56, base(0), B), base(0), T); P.text('fewer in every 100', 990, base(1), { ...T, align: 'right' });
      for (const v of [530, 650]) post(P, v, mid(1) - 20, mid(1) + 20); }, red: [[527, 648, 1, '24']], X: v => v },                    // the two shares aren't published, so there are no holes: only the gap
  { rows: 2, w: 1032, end: 898, rot: -0.1, tick: [0.05, 0.1, 0.5], a: -0.1, b: 3.85, X: v => 556 + (v - 2.02) * 260, torn: true, holes: [[2.02, 0], [2.16, 0], [2.5, 1]], name: ['How lazy at work?'], who: '1,203 people, Duke',
    print(P, X, base, mid) { const n = X(2.02), h = X(2.16), l = X(2.5); P.text('no help', n - 20 - P.text('2.02', n - 20, base(0), { ...B, align: 'right' }) - 10, base(0), { ...T, align: 'right' }); P.text("a person's help", h + 30 + P.text('2.16', h + 20, base(0), B), base(0), T); P.text('AI', l + 31 + P.text('2.50', l + 21, base(1), B), base(1), T); post(P, n, mid(0) + 12, base(1) + 5); P.text('lazier', 990, base(1), { ...T, align: 'right' }); }, red: [[2.02, 2.5, 1, '0.48']] },
  { rows: 2, w: 1032, unit: 162, a: 1, b: 7, tick: [1 / 3, 1, 1], rot: 0.12, holes: [], name: ['A candidate who uses AI every day'], who: '1,668 people, Duke', what: 'fit for the job',
    print(P, X, base) { P.text('none', 978 - P.text('on average', 978, base(1), { ...T, align: 'right' }) - 11, base(1), { ...B, align: 'right' }); }, red: [] , same: 640 },
  { rows: 3, row: 48, w: 1012, unit: 158.5, a: 1, b: 7, tick: [0.1, 0.5, 1], rot: 0.12, holes: [[4.02, 0], [3.15, 1], [2.49, 2]], name: ['A tax adviser'], side: '195 people,', who: 'Arizona', at: 1, what: 'trust',
    print(P, X, base, mid) { const x = X(4.02); P.text('nobody says it', x + 30 + P.text('4.02', x + 20, base(0), B), base(0), T); P.text('3.15', X(3.15) - 21, base(1), { ...B, align: 'right' }); P.text('2.49', X(2.49) - 21, base(2), { ...B, align: 'right' }); P.text('he says it', x + 20, base(1), T); P.text('a leak says it', x + 20, base(2), T); post(P, x, mid(0) + 12, base(2) + 5); this.from = x + 215; },
    red: [[4.02, 3.15, 1, '0.87'], [4.02, 2.49, 2, '1.53']] },
  { rows: 3, w: 1032, end: 715, a: 0, b: 100, X: v => 30 + v * 9.6, tick: [1, 5, 10], rot: -0.1, holes: [[68, 0], [24, 1]], name: ["A worker's word"], who: '392 people, Jerusalem and WHU',
    print(P, X, base, mid) { const x = X(68); P.text('own work', x - 30 - P.text('68', x - 20, base(0), { ...B, align: 'right' }), base(0), { ...T, align: 'right' }); P.text('believed by', 951, base(0), { ...T, align: 'right' }); P.text('24', X(24) - 21, base(1), { ...B, align: 'right' }); P.text('a detector says AI', x + 20, base(1), T); post(P, x, mid(0) + 12, base(1) + 5); P.text('fewer in every 100', 990, base(2), { ...T, align: 'right' }); }, red: [[68, 24, 1], ['44', 2]] },
];

function ruler(F, D, x, y) {
  const X = D.X ?? (v => 30 + (v - D.a) * D.unit), row = D.row ?? ROW, base = i => 45.5 + i * row, mid = i => base(i) - DOWN, h = 14 + D.rows * row, last = D.rows - 1, right = D.what ? X(D.b) - 24 : 990;
  const S = F.sheet({ x, y, w: D.w, h, rot: D.rot, ink: BLACK, wear: 0.7, off: [0, 0], calm: 0.5, shadow: 5, seed: 3 + D.rows + D.w / 7, edges: D.torn ? { left: 'torn', right: 'torn' } : {}, holes: D.holes.map(([v, i]) => ({ x: X(v), y: mid(i), r: 12.5, depth: 3 })),
    print(P) {
      if (D.tick) edge(P, X, D.a, D.b, ...D.tick); if (D.unit || D.b === 100) { P.text(String(D.a), X(D.a), base(0), END); P.text(String(D.b), X(D.b), base(0), END); }
      D.name.forEach((q, i) => { const w = P.text(q, 56, base(i), B); if (D.side) P.text(D.side, 68 + w, base(i), T); }); P.text(D.who, 56, base(D.at ?? last), T); if (D.what) P.text(D.what, right, base(0), { ...T, align: 'right' }); D.print(P, X, base, mid);
      for (const q of D.red) { const u = D.from ?? X(q[0]) + 22, v = right - 136; if (D.unit && q.length > 3 && v - u > 90) leader(P, u, base(q[2]) - 4, v); }
    } });
  for (const q of D.red) {
    if (q.length === 2) { price(S, q[0], D.end, base(q[1]) + 1, 42); continue; }                          // its words stand to the right of it
    const [a, b, i, off] = q, dir = Math.sign(X(b) - X(a)), edgeOf = D.holes.length ? 14 : 0; cut(S, X(a) + dir * 5, X(b) - dir * edgeOf, mid(i)); if (off) price(S, off, D.end ?? right, base(i) + (D.torn ? 3 : D.end ? 1 : 2), D.torn ? 38 : 42);
  }
  if (D.same) cut(S, D.same - 34, D.same + 34, mid(1) - 9, 9), cut(S, D.same - 34, D.same + 34, mid(1) + 9, 9);
  return y + h;
}

// ------------------------------------------------------------------ fig-lines: one form, our own test
const MARKS = [89.5, 89.4, 89.1, 89.3, 89.3, 88.9, 88.7, 88.8, 89.6, 88.8, 87.3];
const PITCH = 36.6, seat = i => 55 + i * PITCH;                                                       // the places for the ticket punch, 24 in a row

export default { theme: 'form', scenes: {
  'fig-prices'(s) {
    const F = desk(s, P => {
      P.text('On nearly every ruler.', 52 + P.text('Telling costs.', 30, 66, { size: 60, wide: true, paper: true }), 66, { ...T, paper: true }); P.text('Being found out costs more.', 30, 839, { size: 60, wide: true, paper: true });
      P.text("Different people, different words, different rulers: please don't add them up.", 30, 1212, { ...T, weight: 440, paper: true });
      lines(P, ['University of Arizona 2025. Duke University 2025. Atlassian 2026. Hebrew University of', 'Jerusalem with WHU 2026, read in a report. The 90 people have worked in law firms, the', '392 had managed others. The gap between 5.72 and 5.61 could be chance.'], 30, 1252, 35, SMALL);
    });
    let y = 84; RULERS.forEach((D, i) => { if (i === 6) y = 855; y = ruler(F, D, 24 + [0, 3, -2, 2, 0, -2, 3, 0][i], y) + 6; });
  },

  'fig-wordings'(s) {
    const X = v => 54 + (v - 1) * 150, none = 4.55, x = 36, w = 1008;
    const F = desk(s, P => {
      P.text('Of six wordings,', 34, 82, { size: 85, wide: true, paper: true }); P.text('one was cheaper.', 34, 165, { size: 85, wide: true, paper: true });
      lines(P, ['The same job letter with six different lines about AI,', 'and trust in its writer from 1 to 7. University of Arizona, 518 people.'], 36, 224, 45, { ...T, paper: true });
      P.text('The extra words bought nothing.', 35, 1246, { size: 51, wide: true, paper: true });
      lines(P, ['Below the first line, “ChatGPT” is short for “ChatGPT, generative artificial intelligence”.', 'Each line was tested against no line, not against the others.'], 36, 1287, 35, SMALL);
    });
    const slip = (y, h, print, holes, o = {}) => F.sheet({ x, y, w, h, ink: BLACK, wear: 0.7, off: [0, 0], calm: 0.5, shadow: 6, holes: holes.map(([v, m]) => ({ x: X(v), y: m, r: 14, depth: 3 })), print, ...o });
    const row = (P, v, m) => { P.text(v.toFixed(2), X(v) - 25, m + DOWN, { ...B, align: 'right' }); post(P, X(none), m - 20, m + 20); }, off = (S, v, m, size = 43) => { cut(S, X(none) - 5, X(v) + 16, m, 19); const t = (none - v).toFixed(2); price(S, t, X(none) + 22 + wide(t, size), m + size * 0.42, size); };

    slip(287, 112, P => { P.text('No line about AI', X(none) - 26, 43, { ...T, align: 'right' }); P.text('4.55', X(none) + 25, 43, B); P.g.fillRect(X(1), 68, 900, 3); for (let i = 0; i <= 60; i++) { const k = i % 10 ? i % 5 ? 6 : 10 : 15; P.g.fillRect(X(1 + i / 10) - 1.1, 68 - k, 2.2, k); if (!(i % 10)) P.text(String(1 + i / 10), X(1 + i / 10), 105, END); } }, [[none, 28]], { rot: -0.12, seed: 2 });
    const two = slip(408, 160, P => { let u = 26; u += P.text('This statement was ', u, 44, T); u += P.text('proofread', u, 44, B); P.text(' by ChatGPT,', u, 44, T); P.text('generative artificial intelligence.', 26, 90, T); row(P, 4.03, 124); }, [[4.03, 124]], { rot: 0.32, seed: 5, edges: { bottom: 'perf' } }); off(two, 4.03, 124, 50);

    // the other five hang together: a row of 103, the value 29 above the holes at which it could be torn off
    const rest = [[3.04, 'This letter was prepared and processed by ChatGPT.'], [3.15, 'to ensure the highest standard of written communication'], [3.06, 'In the interest of transparency, I wish to disclose that …'], [3.03, 'and reviewed and revised by the human sender'], [2.92, 'Please note that AI-generated content may contain errors or', 'inaccuracies not immediately evident to human oversight']];
    let t = 56; const at = rest.map(([v, ...q]) => { const a = t; t += 103 + (q.length - 1) * 46; return { v, q, t: a, m: t - 29 }; }), tear = at.slice(1).flatMap(r => Array.from({ length: 76 }, (_, i) => ({ x: 10.5 + i * 13.2, y: r.t, r: 2.5, depth: 1.2 })));
    const S = slip(580, t, P => { P.g.fillRect(-9, -9, w + 18, 63); P.text('The other five: too close together to rank', 26, 45, { ...B, paper: true }); at.forEach((r, i) => { if (i) { P.g.fillRect(27, r.t + 23.5, 23, 5.4); P.g.fillRect(35.8, r.t + 14.7, 5.4, 23); } r.q.forEach((q, j) => P.text(q, i ? 60 : 26, r.t + 41 + j * 46, T)); row(P, r.v, r.m); }); }, at.map(r => [r.v, r.m]), { rot: -0.1, seed: 9, edges: { top: 'perf' } }); S.holes.push(...tear); at.forEach(r => off(S, r.v, r.m));
  },

  'fig-lines'(s) {
    const y0 = 125, L = 38, R = 1014, M = v => 72 + v * 8.6, ROWS = [], x0 = seat(6) - PITCH / 2, x1 = seat(16) + PITCH / 2;      // x0, x1: the places 7 to 17
    // from top to bottom: b is the line a sentence stands on, and its places for the punch lie 25 below its last line
    const Y = { ask: 43, form: [115, 170], check: [259, 306], colleague: 395, draft: 484, plain: [573, 620, 667], nothing: 745, none: 832, luck: 868, rule: 904, flat: 950, ruler: 986 }, h = 1006;
    const F = desk(s, P => {
      P.text('The line that leaves something', 30, 58, { size: 55, wide: true, paper: true }); P.text('for the others wins every time.', 30, 112, { size: 55, wide: true, paper: true });
      P.text('An AI that marks a form is not a boss.', 30, y0 + h + 45, { ...B, paper: true });
      lines(P, ['Our own test, 26 December 2026: Claude Haiku, Sonnet and Opus, an invented office, 198', 'marks, 384 choices. Half of the forms were about notices at bus stops. There the exact check', 'reads: “I read every notice out at its stop to people who were waiting, and changed four.”', 'A note from the print room, “this was made with AI”, won 10 of 24 against “I used AI for this.”'], 30, y0 + h + 86, 35, SMALL);
    });
    const S = F.sheet({ x: 22, y: y0, w: 1036, h, rot: 0.14, wear: 0.7, calm: 0.7, shadow: 7, seed: 11, screen: 2, print(P) {      // screen: a flat tint
      for (const r of ROWS) { const k = r.n > 8 ? 13 : 23; P.wall(x0, r.m - k, x1 - x0, 2 * k, 0.25); }      // what could be luck: a pale stretch under the holes, and never under the handwriting. In the last row it is higher and holds its own name
      P.text('An AI picks one of two people for a project. Only one form has the line.', L - 6, Y.ask, { ...T, sp: -0.35 }); lines(P, ['won,', 'of 24'], R, Y.form[0] - 22, 45, { ...T, align: 'right' });
      P.text('A line about nothing', L, Y.nothing, T); P.text('7 to 17 could be luck', (seat(7) + 15 + x1) / 2, Y.luck + 16, { ...T, align: 'center' }); const e = ROWS[4]; P.text('or', L + e.or, Y.plain[0], T); for (const y of Y.plain.slice(1)) P.text('or', L, y, T);
      for (const r of ROWS) for (let i = r.n; i < 24; i++) if (r.n > 8 || i > 16) { P.g.beginPath(); P.g.arc(seat(i), r.m, 2.7, 0, 7); P.g.fill(); }      // where the words about luck stand there are no dots
      P.g.fillRect(-9, Y.rule, 1060, 5); P.text('No line at all: 88.8', L + P.text('The marks are flat.', L, Y.flat, B) + 30, Y.flat, T); P.text('All eleven: 87.3 to 89.6', R, Y.flat, { ...T, align: 'right' });
      for (let i = 0; i <= 100; i++) { const k = i % 10 ? i % 5 ? 9 : 14 : 22; P.g.fillRect(M(i) - 1.1, Y.ruler - k, 2.2, k); } P.g.fillRect(M(0) - 3, Y.ruler, 866, 3.4); P.text('0', 58, Y.ruler + 3, { ...B, align: 'right' }); P.text('100', 944, Y.ruler + 3, B);
    } });
    S.pencil(MARKS.map(v => [[M(v), Y.ruler - 28, 0.9], [M(v) + 0.6, Y.ruler + 7, 0.9]]), { ...NOW, width: 3.6, color: INKS.machine });
    /** Blue ballpoint. On a form one writes with short tails: they stay clear of the holes below. */
    const pen = (q, x, y, { size = 44, lead = 47, wide = 0.9 } = {}) => { const m = S.write(q, { x, y, size, w: 1000, lead: lead / size, hand: { wide }, ...NOW }); for (const u of m.words) { const b = y + u.line * lead; for (const z of u.S) for (const p of z.p) if (p[1] > b) p[1] = b + (p[1] - b) * 0.55; } return m; };
    /** As many holes as the line has won, and the number beside them. */
    const won = (n, m) => { ROWS.push({ n, m }); for (let i = 0; i < n; i++) S.punch({ x: seat(i), y: m, path: g => busHole(g, 0, 0, 31), depth: 2.4, show: [7, 106, 61] }); const z = n === 24 ? 76 : 60; for (const o of [0, 1.7]) S.type(String(n), { x: R + 2 - String(n).length * z * 0.6 + o, y: m + z * 0.28, size: z, instant: true, seed: n }); return ROWS.at(-1); };
    pen('I used AI for this and wrote down how, so that\nthe whole office can do the next one the same way.', L, Y.form[0], { size: 50, lead: 55, wide: 0.88 }); won(24, Y.form[1] + 27);
    pen("I checked every departure against the depot's own sheets\nand put four right.", L, Y.check[0]); won(19, Y.check[1] + 25);
    pen('A colleague wrote the first draft. I checked ...', L, Y.colleague); won(18, Y.colleague + 25); pen('An AI wrote the first draft. I checked ...', L, Y.draft); won(17, Y.draft + 25);
    const a = pen('I used AI for this.', L, Y.plain[0]), e = won(15, Y.plain[2] + 25); e.or = a.w + 18; pen('I used AI to save time.', L + a.w + 66, Y.plain[0]); pen('An AI wrote the first draft. I checked it myself.', L + 48, Y.plain[1]); pen('An AI sorted the data. Everything else is my own work.', L + 48, Y.plain[2]);
    won(12, Y.nothing + 23); pen('I did not use AI for any of this.', L, Y.none); won(8, Y.luck);
  },
} };
