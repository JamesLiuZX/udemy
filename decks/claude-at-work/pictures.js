// The drawings of the workshop deck "one line that fixes the answer". Each scene is one picture.
//   node decks/claude-at-work/build.mjs --pictures     draws them all, cuts them out and puts them in decks/claude-at-work/build/pictures/
//   node decks/claude-at-work/build.mjs --pictures --only card,lens
// The cast and the props come from the course's films: studio/kit/looks/marker-office.js. Board: 1920 by 1080, white, one still per scene.
// Words that belong to the deck (quotes, the four lines of the card, the three questions) are real text in PowerPoint, not here.
import { film, INK, dice } from 'kit/looks/marker.js';
import * as O from 'kit/looks/marker-office.js';

INK.paper = '#ffffff';                                                    // slides are pure white; the films use a warmer board
const ring = r => `M${-r},0 A${r},${r} 0 1 1 ${r},0 A${r},${r} 0 1 1 ${-r},0 Z`;
const box = (x, y, w, h) => `M${x},${y} L${x + w},${y + 1} L${x + w - 1},${y + h} L${x + 1},${y + h - 1} Z`;
/** A sheet of paper with a turned corner. Origin: centre. */
const paper = (g, w, h, { wt = 9, f = 84 } = {}) => { const x = w / 2, y = h / 2; return g.solid(`M${-x},${-y} L${x - f},${-y + 2} L${x},${-y + f} L${x - 2},${y} L${-x + 2},${y - 2} Z`, wt).pen(`M${x - f},${-y + 2} L${x - f + 5},${-y + f - 3} L${x},${-y + f}`, wt * 0.72); };
/** Lines that nobody has to read. */
const scribble = (g, x0, x1, y, { n = 3, gap = 44, w = 6, c = 'grey', seed = 1, last = 0.6 } = {}) => { const r = dice(seed * 13 + 5); for (let i = 0; i < n; i++) { const X = i === n - 1 ? x0 + (x1 - x0) * last : x1 - r(0, (x1 - x0) * 0.16), Y = y + i * gap; g.pen(`M${x0},${Y} C${x0 + (X - x0) * 0.3},${Y + r(-4, 4)} ${x0 + (X - x0) * 0.7},${Y + r(-4, 4)} ${X},${Y}`, w, { c }); } return g; };
/** One leaf of a tear-off calendar. Origin: centre; 1400 by 1010. who(g) puts somebody behind its lower edge. */
const leaf = (b, name, who) => {
  const g = b.add(960, 556, { k: 0.95 }), x = 700, y = 505; g.solid(box(-x, -y, 2 * x, 2 * y), 10); for (const i of [-610, 610]) g.add(i, -y).solid('M-11,-36 C-11,-46 11,-46 11,-36 L11,34 C11,44 -11,44 -11,34 Z', 6.5);
  g.pen(`M${-x},${-y + 176} L${x},${-y + 178}`, 7); g.write(name, { x: 0, y: -y + 124, size: 106, align: 'center' });
  who(g.add(0, y)); g.add().mask(`M${-x - 8},${y} L${x + 8},${y} L${x + 8},${y + 44} L${-x - 8},${y + 44} Z`).pen(`M${-x},${y - 1} L${x},${y}`, 10); return g;
};

const S = {
  // ---- slide 1: the sheet that carries the real answer, and the person who is about to send it
  page: b => { const g = b.add(945, 528); g.hatch('M-790,478 L812,478 L812,-360 L838,-360 L838,502 L-790,502 Z', { a: 45, gap: 11, w: 3.4, c: 'grey' }); paper(g, 1620, 950, { wt: 10, f: 92 }); },
  sender: b => {
    const D = O.atDesk(b.add(960, 768), 'you', { pose: 'type', mood: 'smile' }); D.person.look(0, -10, 10); O.bubble(b.add(985, 768 + D.person.top + 4), 'Looks good. Send.', { kind: 'think', side: 0, w: 470, size: 78 });
    O.mug(D.top.add(-262, 20, { k: 0.85 }), { text: 'TEA' }); O.pageOf(D.top.add(268, -4, { k: 0.34, r: 5 }), { w: 300, h: 60, lines: 1 });
  },
  // ---- slide 2: seven people round the table
  table: b => {
    const m = O.meetingTable(b.add(960, 640), ['kofi', 'mei', 'bram', 'ines', 'luca', 'asha', 'you']), P = m.people; O.bubble(m.bubbles[5], 'That was private.', { side: -1, size: 60, w: 520 });
    for (const [n, x] of [['kofi', 14], ['mei', 14], ['bram', 14], ['ines', 13], ['luca', 12], ['you', -14]]) P[n].look(0, x, 0); P.asha.mood(0, 'surprise'); P.you.mood(0, 'worry'); P.kofi.mood(0, 'worry'); P.ines.mood(0, 'flat'); P.bram.mood(0, 'flat'); P.luca.mood(0, 'flat'); P.mei.mood(0, 'flat');
  },
  // ---- slides 3 and 4: forty answers, and the forty lines under them. Same board, so the two pictures fit on top of each other
  sheets: b => forty(b, (q, i) => { paper(q, 142, 172, { wt: 5.4, f: 26 }); scribble(q, -52, 50, -46, { n: 4, gap: 24, w: 5, seed: i, last: 0.55 }); q.pen('M-56,46 L54,46', 3.4); }),
  feet: b => forty(b, q => { q.pen('M-54,59 C-30,55 -10,63 14,58 C30,56 44,60 53,58', 9, { c: 'red' }).pen('M-54,75 C-34,72 -14,78 8,74', 9, { c: 'red' }); }),
  // ---- slide 7: Monday, 8:40, twenty unread
  monday: b => {
    const g = b.add(960, 700), D = O.atDesk(g, 'you', { pose: 'think', mood: 'flat', laptop: false }); D.person.look(0, 14, 6); O.wallClock(b.add(560, 390, { k: 0.95 }), { at: '8:40' }); O.deskCalendar(D.top.add(-226, 26, { k: 0.74 }), 'Monday');
    O.inTray(D.top.add(226, 24, { k: 0.62 }), { n: 20, seed: 5 }); O.mug(D.top.add(-30, 28, { k: 0.72 })); O.bubble(b.add(1000, 700 + D.person.top + 6), 'What matters?', { kind: 'think', w: 640, side: 0, size: 74 });
  },
  // ---- the three exercises: the paper to open and ten minutes on the timer
  'do-notes': b => { O.pageOf(b.add(900, 480, { r: -3 }), { w: 640, h: 800, title: 'mon 1 march', lines: ['kofi will go', 'heaters!!', 'next friday', null, null, null, null], seed: 4, wt: 9 }); timer(b, 1330, 960); },
  'do-inbox': b => { O.inTray(b.add(800, 980, { k: 2.3 }), { n: 32, label: '20', seed: 5 }); timer(b, 1290, 1004); },
  'do-report': b => { const g = b.add(880, 480, { r: 2 }), q = O.pageOf(g, { w: 640, h: 800, title: 'January', lines: [null, null, null, null, null, null, null, null], seed: 9, wt: 9 }); for (const [x, i] of [[-120, 1], [150, 3], [-40, 5], [110, 6]]) g.write('?', { x, y: q.y[i] + 22, size: 120, pen: 'red', read: false }); timer(b, 1320, 960); },
  // ---- slides 9 to 11: the word "today" goes home
  sunday: b => { const g = leaf(b, 'Sunday 28 February', q => O.cast(q.add(-430, 0, { k: 1.18 }), 'bram', { mood: 'worry', pose: 'none' }).look(0, 12, 0)); O.bubble(g.add(-250, 200), 'They want a yes today or the slot goes.', { side: 1, w: 660, size: 70 }); g.write('19:45', { x: -190, y: 420, size: 96 }); },
  monday1: b => { const g = leaf(b, 'Monday 1 March', q => O.cast(q.add(400, 0, { k: 1.18 }), 'you', { mood: 'smile', pose: 'none' }).look(0, -12, 4)); O.bubble(g.add(350, 92), 'I have until tonight.', { kind: 'think', side: -1, w: 560, size: 70 }); g.write('8:40', { x: -10, y: 420, size: 96 }); },
  monday2: b => { const g = leaf(b, 'Monday 1 March', q => O.cast(q.add(400, 0, { k: 1.18 }), 'you', { mood: 'surprise', pose: 'none' }).look(0, -14, 0)); O.bubble(g.add(350, 92), 'It went last night.', { side: -1, w: 560, size: 70 }); g.write('8:40', { x: -10, y: 420, size: 96 }); },
  today: b => { O.stickyNote(b.add(960, 540, { r: -5, k: 2 }), 'today', { size: 210, em: 84 }); },
  // ---- slide 12: our own answer sheet
  'our-sheet': b => {
    const g = b.add(740, 540, { r: -2 }), rows = ['council, by noon', 'closed lane', 'new bank account', 'six enquiries', 'Dacosta: Monday', 'garage: Monday', 'numbers by two', 'the advert', 'the trick in it']; paper(g, 760, 960, { wt: 9 }); g.write('Our answers', { x: -330, y: -362, size: 82 });
    rows.forEach((s, i) => { const y = -258 + i * 84, bad = i === 4 || i === 5, w = g.write(s, { x: -330, y, size: 58, face: 'note' }); if (!bad) { O.tick(g.add(300, y - 18), { s: 44, w: 8 }); return; } const x1 = -330 + w.w; g.pen(`M${x1 - 150},${y - 14} C${x1 - 100},${y - 20} ${x1 - 50},${y - 10} ${x1 + 6},${y - 16}`, 8, { c: 'red' }); g.write('Sunday!', { x: x1 + 26, y, size: 62, face: 'note', pen: 'red' }); });
    const h = O.cast(b.add(1420, 1010, { k: 1.45 }), 'you', { pose: 'shrug', mood: 'worry' }); h.look(0, -13, 0); b.add(1420, 1010).mask('M-330,0 L330,0 L330,60 L-330,60 Z').pen('M-300,0 L300,2', 9);
  },
  // ---- slide 14: the card. Four hand-drawn lines; the words on them are real text
  card: b => {                                                            // 1800 by 796: one rule every 155, the first at 305 from the top
    const g = b.add(950, 530), x = 900, y = 398; g.hatch(`M${-x + 24},${y} L${x},${y} L${x},${-y + 40} L${x + 22},${-y + 40} L${x + 22},${y + 22} L${-x + 24},${y + 22} Z`, { a: 45, gap: 11, w: 3.4, c: 'grey' }); g.solid(box(-x, -y, 2 * x, 2 * y), 11);
    const t = g.write('Ask. Look.', { x: -846, y: -276, size: 118 }), u = g.write('Add one line.', { x: -846 + t.w + 78, y: -276, size: 118 }); g.highlight(u.base.x - 8, -312, u.base.x + u.w + 14, { w: 92 });
    [-93, 62, 217, 372].forEach((Y, i) => { if (i < 3) g.pen(`M-846,${Y} C-400,${Y - 5} 300,${Y + 6} 846,${Y - 2}`, 5, { c: 'grey' }); g.write(String(i + 1), { x: -838, y: Y - 26, size: 128, pen: 'blue' }); });
  },
  // ---- slides 16 and 17: the report, the folder, and the four papers behind the report
  report: b => { O.pageOf(b.add(960, 540), { w: 660, h: 880, title: 'The report', lines: [null, null, null, null, null, null, null, null, null], seed: 7, wt: 10 }); },
  folder: b => { O.folder(b.add(960, 800, { k: 2.2 }), 'SOURCES'); },
  bookings: b => source(b, 'Bookings', 1), prices: b => source(b, 'Prices', 2), crew: b => source(b, 'Crew notes', 3), letter: b => source(b, 'Her letter', 4),
  // ---- slide 18: the magnifier over a page number
  lens: b => {
    const g = b.add(740, 440, { r: -2 }); paper(g, 660, 830, { wt: 10, f: 90 }); scribble(g, -262, 252, -300, { n: 12, gap: 50, w: 7, seed: 6, last: 0.5 });
    const m = b.add(945, 668); m.add().mask(ring(178)); O.magnifier(m, { r: 180, c: 'blue' }); m.write('page 9', { x: 0, y: 28, size: 80, align: 'center' });
  },
  // ---- slide 19: one sheet, three marks. The arrows point at the three questions beside it
  three: b => {
    const g = b.add(620, 540); paper(g, 800, 1000, { wt: 10, f: 96 }); scribble(g, -300, 300, -380, { n: 4, gap: 54, w: 7, seed: 3, last: 0.7 });
    g.add().pen(Array.from({ length: 11 }, (_, i) => `M${-300 + i * 58},-98 L${-268 + i * 58},-98 M${-300 + i * 58},58 L${-268 + i * 58},58`).join(' '), 6.5, { c: 'blue' }).pen('M-300,-98 L-300,-62 M-300,-34 L-300,2 M-300,26 L-300,58 M312,-98 L312,-62 M312,-34 L312,2 M312,26 L312,58', 6.5, { c: 'blue' }); g.write('nothing here', { x: 4, y: 2, size: 66, align: 'center', face: 'note', pen: 'blue' });
    scribble(g, -300, 300, 128, { n: 3, gap: 54, w: 7, seed: 8, last: 0.45 }); g.pen('M-316,310 L316,312', 5); g.pen('M-300,372 C-200,362 -60,382 60,370 C140,364 220,376 296,368', 13, { c: 'red' }).pen('M-300,424 C-220,416 -100,432 20,422', 13, { c: 'red' });
    O.ringAround(g, -130, 186, 330, 74, { c: 'ink', wt: 8 });
    O.arrowTo(b, 1400, 928, 960, 934, { bend: 0.12, w: 9, c: 'red', head: 38 }); O.arrowTo(b, 1400, 520, 970, 520, { bend: -0.1, w: 9, c: 'blue', head: 38 }); O.arrowTo(b, 1400, 724, 776, 730, { bend: 0.1, w: 9, head: 38 });
  },
  // ---- slide 20: tomorrow, your own line on your own screen
  tomorrow: b => {
    const L = O.laptop(b.add(900, 940, { k: 1.55 })), n = b.add(1290, 400, { r: 4 }); scribble(L.screen, -262, 60, -120, { n: 5, gap: 50, w: 6, seed: 4 }); O.stickyNote(n, 'Write only\nthe text that\nI can send.', { size: 450, em: 96 }); O.mug(b.add(1640, 950, { k: 1.5 }));
  },
  // ---- written on the charts with the red marker. 200 units are one inch on the slide; the ring goes round the number at the end of a bar
  'mark-ask': b => mark(b, 'Eighteen didn’t ask.'), 'mark-one': b => mark(b, 'Not one.'), 'mark-eleven': b => mark(b, 'Eleven\nsaid nothing.'),
  'mark-never': b => { O.bracket(b, 400, 285, 795, { d: 34, w: 9, c: 'red' }); b.write('Never,\nin 60 tries.', { x: 470, y: 528, size: 78, pen: 'red' }); },
};

/** A ring, an arrow to it, and a few words. */
function mark(b, words) { O.ringAround(b, 300, 540, 32, 36, { c: 'red', wt: 8 }); O.arrowTo(b, 500, 522, 362, 537, { bend: 0.16, w: 8, c: 'red', head: 28 }); b.write(words, { x: 518, y: 564 - words.split('\n').length * 37 + 25, size: 72, pen: 'red' }); }
/** Forty sheets in five rows, a little crooked. */
function forty(b, fn) { const r = dice(41); for (let i = 0; i < 40; i++) fn(b.add(170 + (i % 8) * 196 + r(-5, 5), 118 + (i >> 3) * 210 + r(-5, 5), { r: r(-3, 3) }), i); }
function timer(b, x, y) { O.kitchenTimer(b.add(x, y, { k: 1.75 }), { at: 10 }); }
function source(b, name, seed) { O.pageOf(b.add(960, 540), { w: 520, h: 660, title: name, lines: [null, null, null, null, null], seed: seed + 20, wt: 11 }); }

export default { theme: 'marker', transition: 'cut', scenes: Object.fromEntries(Object.entries(S).map(([k, f]) => [k, film(b => { b.cam(0, { x: 960, y: 540, z: 1, r: 0 }, 0); f(b); }, { dots: 0, drift: 0 })])) };
