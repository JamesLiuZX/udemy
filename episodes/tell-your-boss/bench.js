// The style frames: every scene is one still. They show what the world can do and how its parts are called.
//   nice -n 5 node studio/tools/stills.mjs episodes/tell-your-boss --scenes bench.js --sheet
import { form, copySet, KDB as K, INKS } from './world.js';
import { bus, busHole, perfin, imprint, photo, photocopy, TONER, OUTSIDE, night, NIGHT, pile, tickets, strike } from './things.js';
import { TYPE } from './press.js';
import { endCard } from 'kit/receipt.js';

const B = K.box, L = B.x + B.left, BOX = { x: L, size: B.size, w: B.w - 84, lead: B.pitch / B.size }, NOW = { at: 0, dur: 0.01 };
export const ACHIEVEMENT = 'Our buses now wait only for trains that exist.';
export const SENTENCES = "An AI wrote the first draft. I checked every departure against the depot's own sheets and put four right. I wrote down how, so that the whole office can do the next one the same way.";
export const TOO_LONG = 'I made the new winter timetable for the north: nine routes, 612 departures. The old one was six years old and had buses waiting for a train that was withdrawn in 2023. I spent a week on the buses with the drivers and sorted 231 complaints. I used';
const source = (s, text) => s.html(`<div class="src">${text}</div>`, s.hud);
/** What stands on the form before the story begins. */
export const filled = (S, { year = true } = {}) => { S.write('Vera Pettifer', { x: K.name.x + 40, y: K.name.y + 112, size: 96, ...NOW }); S.write('Timetables', { x: K.office.x + 40, y: K.office.y + 112, size: 96, seed: 2, ...NOW }); S.write('North', { x: K.district.x + 40, y: K.district.y + 112, size: 96, seed: 3, ...NOW }); if (year) S.write('26', { x: B.year[0] + 10, y: B.year[1] + 10, size: 236, width: 13, ...NOW }); const w = S.white; w.lay(photo('vera', { x: K.photo.x + 214, y: K.photo.y + 276, rot: 1.8 })); w.fix('staple', { x: K.photo.x + 70, y: K.photo.y + 24, rot: -38, k: 1.1 }); };
const xs = (n, seed) => { const o = []; let i = 0, k = seed; while (i < n) { k = (k * 73 + 41) % 997; const m = Math.min(2 + k % 7, Math.max(1, n - i)); o.push('x'.repeat(m)); i += m + 1; } return o.join(' '); };

const scenes = {
  // The first picture of the film: one letter, twice, the same word for word; only the note beside it is not
  open(s) {
    const F = form(s, { pitch: 20, open: 0.42, focus: 190 }), W = 880, H = 1060, n = [25, 22, 26, 15, 25, 23, 11], y0 = 296; s.camSet({ x: 962, y: 532, zoom: 1 });
    [0, 1].forEach(i => { const q = F.sheet({ x: 62 + i * 926, y: 24 + i * 12, w: W, h: H, rot: [-1.2, 0.9][i], seed: 4 + i, ...TONER, print: photocopy(P => { P.text('Dear all,', 78, 178, { size: 66, weight: 500, face: OUTSIDE }); n.forEach((m, j) => P.text(xs(m, 7 + j), 80, y0 + j * 62, { size: 42, weight: 400, face: TYPE.face, keep: true, fat: 2.4 })); }, { w: W, h: H, seed: 3 + i }) });
      q.pencil(n.map((_, j) => [[752, y0 + j * 62 - 18, 0.7], [766, y0 + j * 62 + 2, 1], [812, y0 + j * 62 - 48, 0.7]]), { at: 0.2 + i * 0.05, dur: 3.4, width: 11 }); q.fix('staple', { x: 110, y: 56, rot: -40, k: 0.9 });
      const c = F.sheet({ x: 120 + i * 930, y: 716 + i * 8, w: 760, h: 300, rot: [1.4, -1.8][i], seed: 8 + i, shadow: 8 }); c.write('AI helped with this.', { x: 60, y: 232, size: 98, width: 9, ...NOW }); c.unfold(i ? 0.5 : 60, { fold: 0.5, dur: 0.9 }); c.fix('staple', { x: 64, y: 30, rot: -30, k: 0.9 }); });
    source(s, 'Atlassian, spring 2026: 961 US office workers. The note is ours.');
  },
  // The widest: the whole set, filled in, stamped, marked
  wide(s) {
    const F = form(s, { pitch: 0 }), S = copySet(F, { folds: [{ y: 905, a: 0.8 }, { x: 2196, a: 0.6 }] }); s.camSet({ x: 1840, y: 1250, zoom: 0.392, rot: -2.2 }); filled(S); S.pink.pos.x = 190; S.pink.pos.y = 74; S.pink.pos.rot = 1.7; S.yellow.pos.x = 96; S.yellow.pos.y = 26; S.yellow.pos.rot = 0.7; const w = S.white;
    w.write(ACHIEVEMENT, { ...BOX, y: B.rows[0], ...NOW }); w.write(SENTENCES, { ...BOX, y: B.rows[1], ...NOW }); [['139', K.complaints], ['74', K.complaints2], ['81', K.time], ['90', K.time2]].forEach(([t, q], i) => w.write(t, { x: q.x + 120, y: q.y + 134, size: 128, seed: i, ...NOW })); w.write('V. Pettifer', { x: K.signed.x + 330, y: K.signed.y + 112, size: 130, ...NOW });
    w.stamp(imprint.read(1), { ...imprint.read(1), x: K.slots[0].x + 330, y: K.slots[0].y + 90, rot: -4 }); w.stamp(imprint.date('8 JAN 2027', { r: 170 }), { x: K.slots[2].x + 250, y: K.slots[2].y + 60, w: 370, h: 370, rot: 9 }); w.stamp(imprint.mark(89, 200), { x: K.slots[3].x + 330, y: K.slots[3].y + 84, w: 460, h: 260, rot: -5, color: INKS.red }); w.write('X', { x: 2900 + 262 + 16, y: 1628, size: 110, ...NOW });
    S.stub.fix('eyelet', { x: 200, y: 74, k: 1.5 }); S.stub.fix('tag', { x: 200, y: 74, k: 1.5, rot: 186 });
  },
  // The closest: a point of steel, a line of ink, a groove
  close(s) {
    const F = form(s, { pitch: 50, focus: 120, open: 0.8 }), S = copySet(F, { stub: false }); s.camSet({ x: L + 400, y: B.rows[1] - 70, zoom: 2.3 }); const m = S.white.write('An AI wrote the', { ...BOX, y: B.rows[1], at: 0.2, dur: 7.4 }); F.hand(m, { stay: true });
  },
  // What the machine passes on. Where the first sentence stood there is only the groove of the pen
  answer(s) {
    const F = form(s, { pitch: 14, open: 0.22 }), c = F.sheet({ x: 0, y: -60, w: 2080, h: 1300, paper: 'pink', seed: 3, print: P => { P.wall(0, 0, 2080, 214, 0.09); P.wall(1690, 214, 390, 1086, 0.09); P.field({ n: 'C', label: 'Summary for the director', x: 96, y: 214, w: 1540, h: 830, l: 9, size: 62 }); P.field({ x: 1730, y: 214, w: 300, h: 382, l: 6 }); P.text('Photograph', 1880, 330, { size: 40, weight: 400, align: 'center' }); } }); s.camSet({ x: 1040, y: 520, zoom: 0.93 });
    c.write('An AI wrote the first draft.', { x: 150, y: 374, size: 142, copy: 3, soft: 'An AI wrote the first draft', ...NOW }); c.type('She verified every departure against depot sheets and documented the method. First eight weeks: complaints fell from 139 to 74; on-time station arrivals rose from 81% to 90%.', { x: 152, y: 506, size: 65, cols: 36, lead: 1.40, cps: 60 });
    c.lay({ ...photo('director', { x: 1884, y: 578, rot: -2.4, k: 0.62 }), clip: [1734, 217, 293, 376] }); c.stamp(imprint.read(1), { x: 1400, y: 128, w: 440, h: 250, rot: -5 });
    source(s, 'Real answer. Claude Haiku, 26 December 2026. Two sentences out of five.');
  },
  // Somebody asks the machine for something: by hand, on a slip of his own
  request(s) {
    const F = form(s, { pitch: 24, open: 0.6, focus: -40 }); F.sheet({ x: -300, y: 560, w: 3000, h: 1100, paper: 'yellow', seed: 6, rot: 1.6, print: P => { P.wall(0, 0, 3000, 120); P.field({ n: 11, label: 'For the director', x: 420, y: 260, w: 2300, h: 700, size: 54 }); } }); const q = F.sheet({ x: 70, y: 20, w: 1680, h: 800, seed: 7, rot: -1.8, shadow: 12, edges: { left: 'perf' }, print: P => { P.wall(0, 0, 1680, 176); P.text('K.D.B. 3', 70, 110, { size: 62, wide: true }); P.text('To be typed. One slip for each job.', 440, 106, { size: 46, weight: 500 }); for (let i = 0; i < 2; i++) P.dots(76, 418 + i * 190, 1600, 2.6, 15); P.text('By', 78, 742, { size: 46, weight: 700 }); ['hand', 'machine'].forEach((t, i) => { P.tick(170 + i * 290, 690, 66, 5); P.text(t, 256 + i * 290, 742, { size: 46 }); }); } });
    const m = q.write('Sum this report up for the director in 60 words.', { x: 84, y: 398, size: 138, w: 1540, lead: 190 / 138, hand: 'boss', width: 11, at: 0.1, dur: 5.6 }); q.type('X', { x: 473, y: 748, size: 92 }); q.lay(photo('boss', { x: 1500, y: 92, rot: 5, k: 0.60, shadow: 9 })); q.fix('clip', { x: 1420, y: -30, rot: 7, k: 0.95 }); s.camSet({ x: 1000, y: 482, zoom: 0.98 }); F.hand(m, { stay: true });
  },
  // One number, made of holes: count them
  number(s) {
    const F = form(s, { pitch: 14, open: 0.45 }), holes = perfin('35', { x: 210, y: 96, size: 620, n: 35, r: 34 }); [['pink', 13, 9], ['yellow', 6, 4], ['white', 0, 0]].forEach(([paper, x, y], i) => F.sheet({ x: x - 60, y: y - 60, w: 2060, h: 1240, paper, seed: i + 2, shadow: 2.5, print: i === 2 ? P => { P.wall(0, 838, 2060, 420); P.text('of 42 summaries say nothing about the AI', 268, 950, { size: 76, weight: 700 }); } : null, holes: holes.map(h => ({ ...h, depth: [5, 5, 8][i] })) })); s.camSet({ x: 960, y: 540, zoom: 1 });
    F.items.at(-1).dots({ n: 35, at: 0, every: 0.02, to: [1330, 120, 1930, 750], r: 32, seed: 12, paper: ['white', 'yellow', 'white', 'pink', 'white', 'white'] }); source(s, 'Our own test, 26 December 2026. Claude Haiku.');
  },
  // Four lines on a form, 24 choices each: the forms that were chosen lie on a pile
  compare(s) {
    const F = form(s, { pitch: 63, focus: 60, open: 0.55 }), rows = [['...the whole office can do the next one the same way.', 24], ['An AI wrote the first draft. I checked it myself.', 15], ['I used AI for this.', 15], ['I did not use AI for any of this.', 8]]; s.camSet({ x: 0, y: -40, zoom: 0.80 });
    rows.forEach(([t, n], i) => { const x = (i - 1.5) * 588; pile(F, { x, y: -150, n, w: 490, h: 350, gap: 15, seed: i + 3 }); const k = F.card({ x: x + 6, y: -120, w: 218, h: 156, seed: 21 + i }); k.stand.z = n * 15; k.stand.y = -60; k.stand.sort = 200; k.type(String(n), { x: n > 9 ? 34 : 70, y: 122, size: 124, seed: 5 + i });
      const c = F.card({ x: (i - 1.5) * 463, y: 716, w: 436, h: 292, seed: 11 + i }); c.write(t, { x: 26, y: [94, 92, 132, 104][i], size: 57, w: [404, 392, 392, 392][i], lead: 1.13, seed: i, ...NOW }); }); source(s, 'Our own test, 26 December 2026: how often Claude chose the form with this line, of 24');
  },
  // 24 choices are 24 tickets. The punch has been along the first two rows
  count(s) {
    const F = form(s, { pitch: 0 }), w = 232, h = 292; s.camSet({ x: 960, y: 540, zoom: 1, rot: -1.2 }); for (let j = 0; j < 3; j++) { const q = tickets(F, { x: 30 + [0, 6, -4][j], y: 26 + j * 308, n: 8, w, h, no: 4101 + j * 8, tag: i => String(j * 8 + i + 1), seed: 20 + j }); for (let i = 0; i < 8; i++) if (j * 8 + i < 15) q.punch({ x: q.middle(i)[0], y: 122, path: g => busHole(g, 0, 0, 124), depth: 8, at: 0 }); if (j === 2) { const z = q; z.dots({ n: 15, at: 0, every: 0.01, to: [0, 0, 1860, 200], r: 40, path: g => { g.beginPath(); busHole(g, 0, 0, 118); }, seed: 3, dur: 0.2 }); } }
    F.prop('punch', { x: 30 + 6 + 6.5 * w - 6, y: 26 + 308 + 128, z: 14, rot: 38, k: 0.80 });
  },
  // The three who read it, each on his own copy
  people(s) {
    const F = form(s, { pitch: 13, open: 0.4 }), T = [['pink', 1262, 'The director reads this', 'director', 1.7], ['yellow', 610, 'Her boss reads this', 'boss', 0.5], ['white', -58, 'Vera writes it', 'vera', -1.3]]; s.camSet({ x: 958, y: 520, zoom: 1 });
    T.forEach(([paper, x, t, who, rot], i) => { const u = i ? 84 : 102, m = u + 278, c = F.sheet({ x, y: -60 + i * 6, w: 760, h: 1320, paper, seed: 3 - i, rot, shadow: 14, print: P => { P.num(3 - i, u + 40, 190, 42); P.text(t, u + 98, 207, { size: 47, weight: 700, stretch: 'semi-condensed' }); P.rule(u - 4, 1010, u + 560, 1010, 5); P.rule(u - 4, 1024, u + 560, 1024, 2.4); P.field({ x: u, y: 262, w: 556, h: 706, l: 9 }); } });
      if (who === 'director') c.lay({ ...photo(who, { x: m + 4, y: 262 + 706 - 30, rot: -2.2, k: 1.22, shadow: 7 }), clip: [m - 274, 266, 548, 698] }); else c.lay(photo(who, { x: m + 2, y: 262 + 354, rot: who === 'boss' ? 1.8 : -0.8, k: 1.22, shadow: 7 })); if (who === 'vera') c.fix('staple', { x: m - 214, y: 296, rot: -40, k: 1.1 }); if (who === 'boss') c.fix('clip', { x: m + 192, y: 366, rot: 5, k: 0.62 }); });
  },
  // The three sizes of the machine
  stamps(s) {
    const F = form(s, { pitch: 56, focus: 300, open: 0.8 }), S = copySet(F, { stub: false }); s.camSet({ x: 1730, y: 800, zoom: 0.375 }); const w = S.white; w.write(ACHIEVEMENT, { ...BOX, y: B.rows[0], ...NOW }); w.write(SENTENCES, { ...BOX, y: B.rows[1], ...NOW }); [[1, 700, 1930, 640, 2200], [2, 1500, 1900, 1470, 2200], [3, 2620, 1860, 2560, 2230]].forEach(([n, x, y, u, v], i) => { const im = imprint.read(n); w.stamp(im, { x: u, y: v, w: im.w, h: im.h, rot: [-5, 2, -2][i], seed: i + 2 }); F.prop(['stamps', 'stampm', 'stampl'][i], { x, y }); });
  },
  // The master picture, three times: nearly empty; the first try, which runs out of box and climbs up the margin; and whole
  master1(s) {
    const F = form(s, { pitch: 20, open: 0.42 }), S = copySet(F); filled(S); s.camSet({ x: 1130, y: 1420, zoom: 0.90 }); F.prop('pen', { x: L + 90, y: B.rows[0] - 24, z: 70 });
  },
  master2(s) {
    const F = form(s, { pitch: 20, open: 0.42 }), S = copySet(F); filled(S); s.camSet({ x: 1236, y: 1420, zoom: 0.83 }); S.white.write(TOO_LONG, { x: L - 14, y: B.rows[0], size: 98, w: 1880, lead: B.pitch / 98, at: 0.05, dur: 1 }); const m = S.white.write('AI for this', { x: B.x + B.w + 112, y: B.y + B.h - 40, size: 122, rot: -90, at: 2, dur: 4.1 }); F.hand(m, { stay: true });
  },
  master3(s) {
    const F = form(s, { pitch: 20, open: 0.42 }), S = copySet(F); filled(S); s.camSet({ x: 1130, y: 1420, zoom: 0.90 }); S.white.write(ACHIEVEMENT, { ...BOX, y: B.rows[0], ...NOW }); S.white.write(SENTENCES, { ...BOX, y: B.rows[1], ...NOW });
  },
  // Something published: a photocopy, held by the treasury tag
  source(s) {
    const F = form(s, { pitch: 16, open: 0.45 }), W = 1560, c = F.sheet({ x: 210, y: 50, w: W, h: 1200, rot: -1.3, seed: 12, ...TONER, shadow: 12, holes: [{ x: 96, y: 96, r: 34, depth: 7 }], print: photocopy(P => { P.text('10 June 2026', 200, 118, { size: 44, face: OUTSIDE, italic: true, weight: 400 }); P.para('New research shows honesty about AI use at work is backfiring', 200, 246, 1240, { size: 96, face: OUTSIDE, weight: 600, lead: 1.04 }); P.rule(200, 500, 1440, 500, 3); P.para('“24 percentage points less likely to recommend them for a high-visibility project”', 200, 610, 1240, { size: 74, face: OUTSIDE, weight: 400, italic: true, lead: 1.2 }); }, { w: W, h: 1200 }) }); s.camSet({ x: 980, y: 530, zoom: 1 });
    c.fix('tag', { x: 96, y: 96, rot: 118, k: 1.3 }); c.pencil([[[204, 634, 0.7], [420, 630, 1], [560, 637, 0.9], [702, 631, 0.6]]], { at: 0.2, dur: 0.4, width: 12 }); source(s, 'Atlassian, 961 US office workers. It sells office software.');
  },
  // Outside: the green printed solid, and light is the paper that was left free. The moon is a punched hole, and the yellow copy looks through
  night(s) {
    const F = form(s, { pitch: 0, light: 0.9 }); F.sheet({ x: -80, y: -80, w: 2090, h: 1300, paper: 'yellow', seed: 2 }); const c = F.sheet({ x: -60, y: -60, w: 2050, h: 1260, calm: 0.5, wear: 1.3, print: P => { for (const g of [P.g, P.t]) g.translate(60, 60); night(P); }, holes: [{ ...NIGHT.moon, x: NIGHT.moon.x + 60, y: NIGHT.moon.y + 60 }] }); s.camSet({ x: 960, y: 540, zoom: 1 }); c.dots({ n: 26, at: 0, every: 0.23, to: [20, 90, 900, 1130], r: 12, seed: 4, dur: 1.4 }); c.dots({ n: 22, at: 0, every: 0.27, to: [1420, 80, 2020, 1130], r: 12, seed: 6, dur: 1.4 }); c.dots({ n: 1, at: 5.1, from: [1310, 420], to: [1262, 790, 1262, 790], r: 13, seed: 2, dur: 1.5, high: 90 });
  },
  // Two thumbnails
  thumb1(s) {
    const F = form(s, { pitch: 0 }), T = 'I used AI', mk = (paper, y, h, i) => F.sheet({ x: -60, y, w: 2060, h, paper, seed: i + 1, rot: [-1.4, 0.3, 1.2][i], shadow: 18, edges: { bottom: 'perf' } }), c = mk('pink', 560, 700, 2), b = mk('yellow', 250, 570, 1), a = mk('white', -120, 585, 0), o = { x: 300, size: 334, width: 11, bold: 7, ...NOW }; s.camSet({ x: 960, y: 540, zoom: 1 }); a.write(T, { ...o, y: 508 }); b.write(T, { ...o, y: 478, copy: 2 }); c.write(T, { ...o, y: 448, copy: 3, soft: T }); const ring = []; for (let i = 0; i <= 70; i++) { const u = -2.3 + i / 70 * 6.9; ring.push([1010 + Math.cos(u) * (850 - i), 330 + Math.sin(u) * 168 + i * 0.3, 0.75 + 0.25 * Math.sin(i / 8)]); } c.pencil([ring], { at: 0, dur: 0.1, width: 24 });
  },
  thumb2(s) {      // RUB: the sentence that did not arrive on the pink copy is still in the paper
    const F = form(s, { pitch: 0 }), c = F.sheet({ x: -60, y: -60, w: 2040, h: 1200, paper: 'pink', shadow: 0, print: P => { P.wall(0, 0, 2040, 1200, 0.17); P.room(100, 214, 2100, 1100); P.frame(100, 214, 2100, 1100, 24); P.num('7', 150, 140, 46); P.text('Describe your main achievement', 226, 163, { size: 74, weight: 700 }); } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    const m = c.write('An AI wrote the first draft.', { x: 214, y: 560, w: 1700, size: 318, lead: 1.32, width: 19, copy: 3, soft: 'An AI wrote the first draft', ...NOW }), o = { width: 128, pitch: 100, room: 70 }; c.rub(m, { ...o, words: ['An', 'AI', 'wrote'], ...NOW }); F.hand(c.rub(m, { ...o, words: ['the', 'first', 'draft'], at: 0, dur: 6.9, seed: 4 }), { name: 'redpen' });
  },
  receipt(s) {
    form(s, { ground: P => { P.wall(-200, -200, 2400, 1500); P.field({ x: 890, y: 132, w: 880, h: 495, l: 8 }); P.art((g, t) => { t.save(); t.globalCompositeOperation = 'destination-out'; t.beginPath(); t.arc(1002, 812, 112, 0, 7); t.fill(); t.restore(); g.lineWidth = 8; g.beginPath(); g.arc(1002, 812, 118, 0, 7); g.stroke(); }); } });
    endCard(s, { title: 'One line\non a form', rows: [['Answers read', '708'], ['Marks without, with AI', '89, 89'], ['Line for the office', '24 of 24'], ['AI left out, by Haiku', '35 of 42']], right: 'Mostly not\nWe’d bet that the AI would mind', take: 'Do you use AI?\nShall I tell you?', field: 'accent', code: [15, 15, 15, 15, 17, 18, 19, 24, 8, 12, 14, 14, 23, 11, 16, 16], hot: [7, 12], codeNote: 'of 24', foot: 'Our own test, 26 December 2026, with Claude' });
  },
};
export default { theme: 'form', scenes };
