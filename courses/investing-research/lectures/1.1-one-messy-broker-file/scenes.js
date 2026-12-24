// Lecture 1.1, the first of the course. One board with three places that never move, and a red pen that wants to sign from the first second.
// Every number is worked out here from the files of the lecture (assets/), and every sentence of Claude is cut out of a saved run, letter for letter.
// Times are spoken phrases, never seconds: board() lays the whole lecture out in film time, the scenes below it only move the camera and hold the small print.
import { lesson } from 'kit/lesson.js';
import * as C from '../../shared.js';

const { text, json } = C.files(import.meta.url), [EXPORT, PLAIN, BRIEF, ANSWER, SEEN, SAW] = await Promise.all([text('1-broker-export.csv'), text('1-ask-plain.txt'), text('1-ask-four-lines.txt'), json('answer.json'), json('seen.json'), json('saw-it.json')]);
// ---- the sums
const LIST = C.csv(EXPORT), sum = L => L.reduce((a, v) => a + v, 0), RATES = [...PLAIN.matchAll(/1 ([A-Z]{3}) = ([\d.]+) SGD/g)].map(m => [m[1], m[2]]), RATE = { SGD: 1, ...Object.fromEntries(RATES.map(([c, v]) => [c, +v])) }; RATE.GBp = RATE.GBP / 100;
const ONCE = LIST.filter((r, i) => LIST.findIndex(q => q.Ref === r.Ref) === i), TOTAL = sum(ONCE.map(r => r.Value * RATE[r.Currency])), RAW = sum(LIST.map(r => +r.Value)), MINE = +LIST.find(r => r.Ref === 'C-40815').Value, DOUBLE = +LIST.find(r => r.Ref === 'C-40817').Value, NUMBER = C.money(TOTAL, 0);
// ---- the words of the answers and of the requests
const cut = (q, re) => { const m = q.text.replace(/\*\*/g, '').match(re); if (!m) throw new Error('the saved answer no longer says ' + re); return m[0]; };
const SAYS = { total: cut(ANSWER, /Your holdings are worth about S\$[\d,]+\d\./), twice: cut(ANSWER, /Asia Income Fund \(C-40817\) appears twice[^.]*\./), pence: cut(ANSWER, /Harrow Lane is priced in GBp.*?not £38,480\./), date: cut(ANSWER, /Property Income Trust was last priced[^.]*\./), hole: cut(SEEN, /Possible missing row: the references skip C-40816\./) };
const ASK = PLAIN.split('\n')[0], FIRST = BRIEF.match(/1\. (Read every row first and tell me what looks odd)/)[1] + '.', SHORT = ['Read every row.', 'One line per holding.', 'Add it up twice.', 'Say what you could not see.'];
// ---- the test: one square for every answer, in the order of the runs
const saw = arm => ['haiku', 'sonnet', 'opus'].flatMap((m, r) => SAW[arm][m].flatMap((v, c) => v ? [[c, r]] : [])), FIVE = saw('plain'), MORE = saw('brief'), N = 60;
const FILES = ['1-broker-export.csv', '1-ask-plain.txt', '1-ask-four-lines.txt', '1-app-list.txt'];
/** What the author of the course owns, in the words that he has approved (research file 15, 4.8). Until he has, nothing stands here, and nothing is shown. */
const OWNS = null;

// ---- where the camera goes, besides C.VIEW
const V = { ...C.VIEW, pair: { x: 1090, y: 588, z: 1.22 }, twice: { x: 690, y: 655, z: 1.6 }, both: { x: 1550, y: 372, z: 1.1 }, row: { x: 790, y: 422, z: 1.9 }, pence: { x: 986, y: 433, z: 6 }, dates: { x: 655, y: 452, z: 1.5 }, hole: { x: 1330, y: 590, z: 1.45 }, left: { x: 400, y: 385, z: 2.3 }, slot: { x: 640, y: 505, z: 1.65 }, down0: { x: 440, y: 350, z: 2.1 }, down1: { x: 440, y: 690, z: 2.1 }, june: { x: 1010, y: 650, z: 2.2 }, eye: { x: 1540, y: 500, z: 3.4 }, box1: { x: 1550, y: 205, z: 2.6 }, box5: { x: 1550, y: 770, z: 2.2 }, card: { x: 1560, y: 520, z: 1.75 } };

// ---- three small things that only this lecture needs
const lerp = (a, z, u) => a + (z - a) * u, soft = u => u * u * (3 - 2 * u);
/** A curve through points: u from 0 to 1. */
const glide = P => { const n = P.length - 1, at = i => P[Math.max(0, Math.min(n, i))]; return u => { const q = Math.min(Math.max(u, 0) * n, n - 1e-6), i = Math.floor(q), t = q - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); }; };
/** A moth that leaves the empty place. */
function moth(b, t0, P, dur) { const g = b.add(0, 0, { z: 8 }), way = glide(P); for (const side of [1, -1]) { const w = g.add(); w.solid('M2,-4 C12,-36 46,-42 50,-22 C52,-4 28,4 4,4 C24,8 36,22 26,31 C14,37 4,22 1,8 Z', 5, { fill: '#cfd6de' }).pen('M22,-18 L34,-22', 4); w.calm = true; w.live = (T, s) => { s.sx = side * (0.22 + 0.78 * Math.abs(Math.cos((T - t0) * 31))); }; } g.add().pen('M0,-14 L0,16', 8, { taper: [0, 0] }).pen('M-2,-14 C-6,-24 -10,-28 -16,-30', 3.5).pen('M2,-14 C6,-24 10,-28 16,-30', 3.5); g.done().only(t0, t0 + dur); g.live = (T, s) => { const u = (T - t0) / dur, [x, y] = way(u), [x2] = way(u + 0.03); s.x = x; s.y = y + Math.sin((T - t0) * 15) * 6; s.r = (x2 - x) * 0.4; }; return g; }
/** An envelope that has been in there for a long time: it looks out from under row `above`, bottom first. come(t, px): how much of it is out. */
function letter(S, above, x = 690) {
  const y0 = S.gap.y - C.SHEET.row / 2, g = S.body.add(S.at.x(x), y0), L = S.body.kids; L.pop(); L.splice(L.indexOf(S.rows[above].g), 0, g); g.mask(C.rect(-130, -146, 276, 158), { c: C.SHADE }); g.add().solid(C.rect(-138, -154, 276, 154), 6, { fill: '#ffffff' }).pen('M-136,-152 L0,-84 L136,-152', 5); g.add().pen('M-136,-26 C-122,-24 -112,-14 -110,-2 M-136,-44 C-112,-42 -94,-24 -92,-2 M-137,-1 L-102,-34', 3, { c: 'grey' }).pen('M76,-16 L92,-18 M98,-30 L108,-31 M70,-34 L78,-35 M112,-14 L124,-15', 4, { c: 'grey' });
  const eyes = g.add(0, -40), pup = [-26, 26].map(x => { eyes.add(x, 0).solid('M-19,0 A19,21 0 1 1 19,0 A19,21 0 1 1 -19,0 Z', 5); return eyes.add(x, 2, {}, q => q.dot(0, 0, 8)); }), look = (t, dx) => pup.forEach((q, i) => q.move(t, { x: (i ? 26 : -26) + dx }, 0.14, 'out')); g.done(); let from; g.only(-9, -8); const E = { g, look, come(t, px, dur = 0.34) { from ??= t; g.only(from, C.EVER).move(t, { y: y0 + px }, dur, 'snap'); return E; }, gone(t) { g.only(from, t); return E; } }; return E;
}
/** The sheet folds twice, drawn anew for every frame: the right half goes over the left, then the lower half over the upper one. */
function foldSheet(b, f1, dA, f2, dB) {
  const g = b.add(0, 0, { z: 8 }), [x0, xm, x1, y0, ym, y1] = [100, 650, 1200, 90, 462, 834], quad = (c, P, fill, w = 7) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.lineJoin = 'round'; c.strokeStyle = '#17191e'; c.stroke(); } }, bare = '#fdfdfc'; g.only(f1, f2 + dB);
  return C.alive(g, (c, T) => {
    if (T < f1 + dA) { const e = soft((T - f1) / dA), x = lerp(x1, x0, e), up = Math.sin(Math.PI * e) * 58, face = x > xm, side = (a, z) => [[xm, a], [x, a - up * (1 - 2 * (a - y0) / (y1 - y0))], [x, z - up * (1 - 2 * (z - y0) / (y1 - y0))], [xm, z]]; quad(c, [[xm + 4, 40], [1250, 40], [1250, 950], [xm + 4, 950]], bare, 0); quad(c, side(y0, y1), '#ffffff'); if (face) { quad(c, side(y0, y0 + 62), '#1d62c9', 0); for (let i = 1; i < 12; i++) quad(c, side(y0 + 62 * i + 24, y0 + 62 * i + 32), '#a9c4ea', 0); quad(c, side(y0, y1), 'rgba(0,0,0,0)'); } return; }
    if (T < f2) return quad(c, [[x0, y0], [xm, y0], [xm, y1], [x0, y1]], '#ffffff'); const e = soft((T - f2) / dB), y = lerp(y1, y0, e), out = Math.sin(Math.PI * e) * 46; quad(c, [[x0, y0], [xm, y0], [xm, ym], [x0, ym]], '#ffffff'); quad(c, [[x0, ym], [xm, ym], [xm + out, y], [x0 - out, y]], '#ffffff');
  });
}

function board(b, T, ep) {
  /** The times of one scene: at 0.1 s before the words, on exactly on them, end when they are over. */
  const A = id => ({ t: T(id), at: (p, o) => T(id, p, o), on: (p, o) => T(id, p, { lead: 0, ...o }), end: (p, o) => T(id, p, { edge: 'end', ...o }) });
  /** Film times of the words from a cue on, for words that stand there as they are said. */
  const said = (id, cue) => { const s = ep.scenes.find(q => q.id === id), c = s.on(cue); return s.words.filter(w => w.s >= c - 0.03).map(w => s.start + w.s - 0.05); };
  const sfx = (t, name, gain = 0, o = {}) => b.sfx(t, name, { gain, ...o });

  // the clock on the wrist and in the kitchen: it misses a beat on "Don't", stops when the hole opens, and starts again with the signature. It is a real one, clearly heard, up to that "Don't" and while the viewer looks for the hole
  const gap = A('gap'), cnt = A('count'), dont = A('form').on("Don't"), STOP = gap.on('#gap'), GO = cnt.on('sign') + 1.05, turn = A('turn'), last = A('bridge');
  const ticks = C.clock(b, 0.05, last.t + 6.4, { but: [[dont - 0.25, dont + 0.75], [STOP, GO]], run: [[dont - 0.25], [STOP, 2]], loud: [[0, A('promise').t, -7], [A('find').t, STOP, -4], [GO, cnt.at('Behind our gap'), -5], [turn.at('told you'), last.t, -7], [last.on('fools'), last.t + 6.4, -4]] });

  // ================================================================ what is there from the first frame
  const pad = C.deskPad(b), S = C.brokerSheet(b, LIST), F = C.bankForm(b, { read: [0, A('form').on('#hole')] }), pen = C.drive(b, { ticks }), veil = C.tracing(b, { x: 1234, y: 14, w: 690, h: 905 }), B = C.toTick(b, ['the number', 'the hole', 'my name'], { read: [A('promise').t, A('column').t] });
  const jolt = (t, h = 6) => F.g.move(t, { y: 245 + h }, 0.05, 'out').move(t + 0.06, { y: 245 }, 0.32, 'snap');
  const tickMark = 'M-12,2 C-8,7 -5,12 -2,16 C4,0 10,-12 18,-22', ref = r => S.row(r), rA = S.row('C-40817', 1), rB = S.row('C-40817', 2), rH = ref('C-40815'), rP = ref('C-40819'), nums = [];

  // ================================================================ form
  let num, numTick; const pr = A('promise');
  { const { t, at, on, end } = A('form'), hit = on('#right') - 0.03, out = at('#hole'), fall = pr.t + 0.34;
    F.lit(at('worth'), 0.4, hit); sfx(at('worth'), 'marker', -10);
    // the hand comes in, stops over the line, and can't wait
    pen.show(at('And under it') - 0.1, out + 0.8).at(t, 2200, 820).go(at('And under it'), 1560, 330, 0.76, { lift: 14, arc: 40, ease: 'out' }).go(on('#sign') + 0.03, 1560, 345, 0.16, { arc: 0 }); sfx(on('#sign') + 0.18, 'knock', -16, { rate: 1.5 }); pen.tap(end('your name') + 0.16, 3);
    // the number drops into the box, and the form jumps
    num = F.ink.add(1298, 276); num.write(NUMBER, { size: 86 }); num.done().only(hit - 0.2, fall + 0.62); num.base.y = -60; num.move(hit - 0.2, { y: 276 }, 0.2, 'in'); jolt(hit, 8); sfx(hit, 'thump', 1);
    pen.go(hit + 0.01, 1612, 322, 0.12, { lift: 32, arc: 0, ease: 'out' }).go(hit + 0.36, 1566, 344, 0.42, { lift: 5, arc: 8 }).spin(on('twenty-six') - 0.06, 0.46);
    pen.go(on('sixty-six') - 0.26, 1590, 318, 0.13, { lift: 16, arc: 0, ease: 'out' }).uncap(on('sixty-six') - 0.12, [1420, 640], { until: pr.t + 1, z: 3 }); pen.go(on('sixty-six') + 0.3, 1572, 340, 0.4, { lift: 8, arc: 6 });
    numTick = F.ink.add(1656, 250).pen(tickMark, 8).draw(on('right') - 0.04, 0.2); numTick.only(-C.EVER, fall + 0.5); sfx(on('right') - 0.04, 'pencil', -8);
    // down to the line, and not a hair further
    pen.go(at('to the dollar'), 1316, 330, 0.8, { lift: 24, arc: 12 }).go(dont - 0.34, 1316, 345, 0.32, { lift: 3, arc: 0, ease: 'in' }).shiver(dont, end('yet') + 0.12, 1.1).go(end('yet') + 0.12, 1440, 322, 0.26, { lift: 44, arc: 0, ease: 'out' }).go(out + 0.08, 2300, 1080, 0.55, { lift: 30, ease: 'in' });
    veil.on(out + 0.12, 'right'); S.forward(out + 0.24);
    // sixty answers slide out from under the sheet; five of them said something
    const u0 = at('sixty times') - 0.4, all = C.answers(b, 100, 856, { on: FIVE, names: [], step: 25, size: 17.5, z: 1.5 }), say = at('Fifty-five'); all.g.only(-C.EVER, pr.t); all.sq.forEach((R, r) => R.forEach((q, c) => { const [, y] = all.at([c, r]), u = u0 + (r * 20 + c) * 0.011; q.done().only(u, C.EVER); q.base.y = y - 90; q.move(u, { y }, 0.2, 'out'); })); S.back(at('We asked') - 0.01, 0.01); sfx(u0, 'count', -8);
    all.dots(say - 0.5, 0.3).wave(at('answers'), 0.012, 7); FIVE.forEach((p, j) => sfx(say - 0.5 + j * 0.06, 'data', -7, { rate: 0.9 + j * 0.06 }));
    b.add(0, 0, { z: 3 }).only(-C.EVER, pr.t).write(`${N - FIVE.length} of ${N} answers: not a word`, { x: 624, y: 908, size: 40 }).draw(say, 0.6); sfx(say, 'marker', -12);
  }

  // ================================================================ promise
  { const { t, at, on, end } = pr, fall = t + 0.34, desk = at("you'll have") - 0.27, wide = at('This is education') - 0.03, close = at('I will'), stop = A('column').t;
    veil.cut(t); num.move(t + 0.06, { r: 11 }, 0.2, 'snap').move(fall, { x: 1340, y: 1180, r: 40 }, 0.6, 'in'); numTick.move(fall - 0.1, { y: 1180, r: 90 }, 0.6, 'in'); sfx(t + 0.06, 'switch', -9); sfx(fall + 0.12, 'whoosh-soft', -10); sfx(fall + 0.58, 'thump-deep', -8);
    // one box for each sentence
    pen.show(desk, wide).at(desk - 0.05, 2250, 1040).go(desk + 0.05, 1316, 474, 0.5, { lift: 16, arc: 30, ease: 'out' }); [at('that number') - 0.05, at('the hole') - 0.1, at('your name') - 0.05].forEach((u, i) => { B.draw(i, u, 0.74); pen.write(B.item[i], { lead: 0.2 }); sfx(u, 'marker', -9); });
    pen.go(B.item[0].t1 + 0.12, 1326, 606, 0.5, { lift: 14 }).go(B.item[1].t1 + 0.12, 1326, 742, 0.6, { lift: 12 }).tap(at('has to be'), 2).go(B.item[2].t1 + 0.14, 2320, 1240, 0.55, { lift: 26, ease: 'in' });
    B.park(wide + 0.1, 0.5); sfx(wide + 0.16, 'swipe', -10); sfx(wide + 0.62, 'click-soft', -6);
    // a label for the sheet, and it stays there
    const u = on('made up') - 0.07, tag = S.head.add(C.at.x(622), 1, { r: -2.5 }); tag.solid(C.rect(-96, -25, 192, 50), 5).write('made up', { y: 14, size: 41, align: 'center', read: [u, stop] }); tag.done().only(u, C.EVER); tag.base.k = 1.7; tag.move(u, { k: 1 }, 0.09, 'in'); sfx(u + 0.09, 'stamp', 0);
    // we won't, and the machine shouldn't either
    const palm = C.countHand(b, 1440, 1260, { k: 0.92 }), chat = C.chatWindow(b, { compose: false }), c0 = at('your chatbot'); [0, 1, 2, 3, 4].forEach(i => palm.up(i, t)); palm.show(close, stop); palm.g.move(close + 0.05, { y: 700 }, 0.36, 'snap').move(on('not tell') - 0.05, { k: 1.02 }, 0.1, 'out').move(on('not tell') + 0.1, { k: 0.92 }, 0.25, 'std'); sfx(close + 0.05, 'whoosh-soft', -10); sfx(on('not tell') + 0.04, 'hit', -9);
    Object.assign(chat.g.base, { x: 1706, y: 616, k: 0.46 }); const bub = chat.ink.add(); bub.solid('M1310,560 L1650,560 Q1690,560 1690,600 L1690,720 Q1690,760 1650,760 L1400,760 L1340,820 L1350,760 L1310,760 Q1290,760 1290,730 L1290,590 Q1290,560 1310,560 Z', 12).done(); const dots = [0, 1, 2].map(i => { const d = chat.ink.add(1400 + i * 90, 662, {}, q => q.dot(0, 0, 22)).done(); for (let n = 0; n < 2; n++) C.hop(d, c0 + 0.2 + n * 0.42 + i * 0.12, 26, 662); return d.only(-C.EVER, on('should not') + 0.1 + i * 0.08); });
    chat.g.pop(c0, { from: 0.6, dur: 0.3 }); chat.g.only(c0, stop); sfx(c0, 'pop-low', -5); [0, 2, 3, 4].forEach((f, i) => palm.down(f, c0 + 0.15 + i * 0.03)); [9, -10, 8, -7, 0].forEach((r, i) => palm.g.move(on('should not') - 0.05 + i * 0.17, { r }, 0.17, 'inout')); sfx(on('should not'), 'swipe', -14); sfx(on('not either'), 'swipe', -14);
    palm.g.move(stop - 0.36, { y: 1300 }, 0.32, 'in'); chat.g.move(stop - 0.33, { y: 1260, r: 12 }, 0.32, 'in');
  }

  // ================================================================ column
  { const { t, at, on, end } = A('column'), wide = at('Do what'), wipe = A('paste').t + 0.3, near = at('and seventy-four');
    const fo = C.folderOpen(b, FILES), y0 = fo.g.base.y; fo.g.done().only(t, at('for somebody') + 0.02); fo.g.base.y = y0 + 560; fo.g.move(t + 0.08, { y: y0 }, 0.42, 'snap').move(at('for somebody') - 0.32, { y: y0 + 640 }, 0.32, 'in'); fo.hl(0, at('one broker export'), 0.5); sfx(t + 0.08, 'paper-slide', -2); sfx(at('one broker export'), 'marker', -8);
    // whose money it is
    F.ink.add().highlight(1692, 228, 1826, { w: 42 }).highlight(1692, 266, 1792, { w: 42 }).draw(at('Singapore'), 0.35, { hands: 1 }).only(-C.EVER, at('in your own'));
    const own = F.ink.add(), back = at('the same'), gone = own.add().pen('M1692,232 L1826,225', 7, { c: 'red' }).pen('M1692,270 L1796,264', 7, { c: 'red' }).draw(at('your own'), 0.3), mine = own.write('your money', { x: 1692, y: 318, size: 36, face: 'note', pen: 'red' }).draw(at('money'), 0.55); own.rub(back, 0.4, 'M1680,226 L1850,226 L1680,268 L1840,270 L1680,312 L1850,316', { w: 54, trace: 0 }).only(-C.EVER, back + 0.4);
    pen.show(at('Yours') - 0.1, back + 0.2).at(at('Yours') - 0.1, 2200, 760).go(at('Yours'), 1700, 220, 0.6, { lift: 16, arc: 30, ease: 'out' }).write(gone, { lead: 0.14 }).write(mine, { lead: 0.08 }).go(mine.t1 + 0.1, 2200, 760, 0.6, { lift: 20, ease: 'in' }); sfx(at('your own'), 'marker', -8); sfx(back, 'swipe', -10);
    // the tip runs down the column, and the box counts with it
    const r0 = at('Add up'), r1 = on('#wrong'), when = i => r0 + (r1 - r0) * (i / 10) ** 0.72, red = F.ink.add(); let acc = 0;
    pen.show(wide + 0.3, A('paste').at('paste it')).at(wide + 0.25, 2300, 700).go(wide + 0.35, 884, 112, 0.95, { lift: 24, arc: 50, ease: 'out' }).along(r0, r1 - r0, u => [884, S.y(0) + 6 + 620 * u ** (1 / 0.72), 13], { lead: 0.28 });
    LIST.forEach((r, i) => { acc += +r.Value; const end_ = i === 10, q = red.add(1485, end_ ? 270 : 273); q.write(C.money(acc, end_ ? 2 : 0), { size: end_ ? 70 : 76, align: 'center', pen: 'red', read: end_ ? [r1, at('and nothing')] : false }); q.done(); if (end_) q.pop(r1, { from: 1.2, dur: 0.26 }); q.only(when(i), end_ ? wipe + 0.45 : when(i + 1)); if (!end_) sfx(when(i), 'data', -4, { rate: 0.85 + i * 0.04 }); });
    sfx(r1, 'thump-deep', 1, { rate: 0.8 }); jolt(r1, 5);
    const sk = red.add().pen('M1296,262 C1400,238 1560,256 1674,230', 10, { c: 'red' }).draw(at('fifty'), 0.3), over = red.write(`${C.money(RAW - TOTAL, 0)} too much`, { x: 1292, y: 338, size: 35, pen: 'red', read: [near, at('and nothing')] }).draw(at('thousand', { n: 2 }), 0.95);
    pen.at(near, 2250, 820, 20).go(at("That's nearly"), 1300, 296, 0.55, { lift: 16, arc: 30, ease: 'out' }).write(sk, { lead: 0.14 }).write(over, { lead: 0.1 }).go(over.t1 + 0.06, 2250, 700, 0.5, { lift: 22, ease: 'in' }); sfx(at('fifty'), 'marker', -4); sfx(over.t0, 'pencil', -9);
    const puzzled = end('looks wrong') + 0.1, only = at('and nothing'); veil.on(only + 0.04, 'right').off(A('paste').t + 0.05, 'right'); pen.at(at('and nothing') + 0.1, 1760, 900, 20).go(at('looks wrong'), 1232, 556, 0.55, { lift: 10, arc: 30, ease: 'out' }).tap(puzzled, 2, { every: 0.24 });
    red.rub(wipe, 0.42, 'M1270,214 L1710,224 L1276,258 L1710,272 L1276,300 L1700,322 L1276,338 L1660,344', { w: 62, trace: 0 }).only(-C.EVER, wipe + 0.42); sfx(wipe, 'swipe', -8);
  }

  // ================================================================ paste
  { const { t, at, on, end } = A('paste'), next = A('three').t, open = at('have a go'), ch = C.chatWindow(b), y0 = ch.g.base.y, up = at('and paste'), fly = on('paste it'), dur = 0.62, down = fly + dur;
    ch.g.only(open, next + 0.2); ch.g.base.y = y0 + 560; ch.g.move(open, { y: y0 }, 0.45, 'snap'); sfx(open, 'paper-slide', -4);
    // a red frame round everything, and a pale copy that flies off with it
    const copy = b.add(650, 462, { z: 8 }), page = copy.add(), row = (y, L) => L.forEach(([x0, x1]) => page.pen(`M${x0},${y} L${x1},${y}`, 11, { c: '#a9c4ea', taper: [0, 0] })); page.mask(C.rect(-550, -372, 1100, 744), { c: '#ffffff' }).mask(C.rect(-550, -372, 1100, 62), { c: '#a9c4ea' }).pen(C.rect(-550, -372, 1100, 744), 7, { c: 'grey' }); LIST.forEach((r, i) => row(-279 + 62 * i, [[-500, -370], [-336, -336 + 19 * r.Name.length], [180, 300], [400, 506]]));
    const frame = copy.add().pen('M-566,-386 L566,-388 L562,388 L-564,386 L-566,-396', 11, { c: 'red' }).draw(at('Copy everything'), 0.8); page.done().only(up, C.EVER); copy.move(up, { x: 668, y: 440 }, 0.16, 'out').move(fly, { x: 1391, y: 846, k: 0.0645, sx: 2.68 }, dur, 'inout').only(-C.EVER, down);
    pen.show(frame.t0 - 0.4, frame.t1 + 0.7).write(frame, { lead: 0.4 }).go(frame.t1 + 0.08, 2300, 1100, 0.6, { lift: 24, ease: 'in' }); sfx(frame.t0, 'marker', -3); sfx(up, 'paper-flip', -8); sfx(fly + 0.32, 'whoosh-soft', -3); sfx(down, 'pop-low', 0);
    const chip = ch.ink.add(1391, 846); chip.solid(C.rect(-95, -24, 190, 48), 5, { fill: '#cfd6de' }).write(`${LIST.length} rows`, { y: 12, size: 34, align: 'center' }); chip.done().pop(down - 0.02, { from: 1.25, dur: 0.24 });
    const W = said('paste', '#ask'), blink = []; for (let u = down + 0.2; u < W[0]; u += 1) blink.push([u, Math.min(u + 0.55, W[0])]); ch.ink.add(1302, 550).pen('M0,-24 L0,18', 5, { taper: [0, 0] }).done().during(...blink);
    // the hand wants to tidy up, and mustn't
    const d = on("Don't"); pen.show(at('will do'), d + 1.6).at(d - 0.62, 1900, 1160, 20).go(d - 0.56, 330, S.y(10) + 6, 0.56, { lift: 4, arc: 40, ease: 'stop' }).shiver(d, d + 0.5, 1.8).go(on('first') - 0.1, 2300, 1240, 0.7, { lift: 30, ease: 'in' }); sfx(d - 0.3, 'swipe', -9);
    // the question types itself, then the three rates
    C.typed(ch.ink, ASK, { x: 1298, y: 562, size: 42, w: 512, lead: 1.14 }, i => W[i] ?? W.at(-1)); ASK.split(' ').forEach((q, i) => sfx(W[i] ?? 0, 'key', -7));
    const RT = [at('three exchange'), at('exchange'), at('rates')]; RATES.forEach(([c, v], i) => { ch.ink.write(`1 ${c} = ${v}`, { x: 1298, y: 716 + i * 40, size: 35 }).done().only(RT[i], C.EVER); sfx(RT[i], 'click-soft', -2); }); ch.ink.write('made up,\nround', { x: 1590, y: 736, size: 42, face: 'note', line: 0.95 }).draw(end('rates') + 0.02, 0.5); sfx(end('rates'), 'pencil', -12);
    // one key
    const [sx, sy] = ch.send, press = on('guess'); pen.show(at('so that'), next + 3.6).at(at('so that'), 2260, 1080, 20).go(at('so that') + 0.04, sx + 3, sy + 4, 0.8, { lift: 22, arc: 20 }).go(press - 0.12, sx, sy, 0.12, { arc: 0, ease: 'in' }).go(press + 0.18, sx + 70, sy + 34, 0.4, { lift: 24 }); ch.press(press); sfx(press, 'click', 2); sfx(press + 0.3, 'send', -9);
  }

  // ================================================================ three
  const fd = A('find'); let numB, numQ, juneQ;
  { const { t, at, on, end } = A('three'), an = C.chatWindow(b, { compose: false, read: [t, at('sixty-five') - 0.1] }), y0 = an.g.base.y, fold = fd.t + 0.1, first = t + 0.16, go = on('number') + 0.37, land = go + 0.42, col = 1284 + C.wide('about S$', 41), one = at('One'), two = at('Two'), three = at('Three', { n: 3 });
    an.g.only(t - 0.16, fold + 0.4); an.g.base.y = y0 + 560; an.g.move(t - 0.16, { y: y0 }, 0.34, 'snap'); sfx(t - 0.12, 'paper-slide', -7); an.g.move(fold, { y: y0 + 640 }, 0.34, 'in'); sfx(fold, 'paper-slide', -6);
    C.words(an.ink, SAYS.total, { x: 1284, y: 536, size: 41, w: 540, lead: 1.12, read: [t + 0.5, one] }).draw(first, 0.8, { hands: 3 });
    // a thread takes the number up into the form
    const up = b.add(col, 536 + 41 * 1.12, { k: 41 / 86, z: 6.5 }); up.write(NUMBER, { size: 86, read: false }); up.done().only(go, land); up.move(go, { x: 1298, y: 276, k: 1 }, land - go, 'inout'); C.thread(b, [col + 70, 560], u => { const s = up.state(u); return [s.x + 165 * s.k, s.y + 8]; }, go - 0.3, { until: at('three remarks'), dur: 0.3, sag: 8 });
    numB = F.ink.add(1298, 276); numB.write(NUMBER, { size: 86, read: [land, fd.at('One thing')] }); numB.done().only(land, C.EVER); jolt(land, 6); sfx(go + 0.2, 'whoosh-soft', -8); sfx(land, 'thump', 0);
    const ok = B.tick(0, land + 0.42, 0.24); pen.go(t + 0.05, 2620, 1010, 0.6, { lift: 24, ease: 'in' }).lean(land - 0.4, -36, 0).at(land - 0.3, 2480, 40, 20).go(land - 0.26, 1300, 50, 0.5, { lift: 14, ease: 'out' }).write(ok, { lead: 0.14 }).lean(ok.t1 + 0.04, 0, 0.42); B.hop(0, ok.t0 - 0.05); sfx(ok.t0, 'marker', -3);
    // it would sign now, but three lines drop in
    const drop = [at('three remarks'), at('three remarks') + 0.2, at('three remarks') + 0.4]; pen.go(ok.t1 + 0.06, 1340, 330, 0.42, { lift: 8, arc: 20 }).go(drop[2], 1420, 312, 0.2, { lift: 46, arc: 0, ease: 'out' }).go(drop[2] + 0.45, 2300, 760, 0.5, { lift: 30, ease: 'in' });
    const top = 604, step = 54, tall = 130, opens = [one, two, three], shut = [two, three, C.EVER], body = [SAYS.twice, SAYS.pence, SAYS.date], rem = ['Duplicate row', 'Pence', 'Last priced'].map((h, i) => { const g = an.ink.add(0, top + step * i); g.add().pen('M1264,0 L1836,0', 3, { c: 'grey' }); const arrow = g.add(1298, 28).pen('M-7,-11 L9,0 L-7,11', 6); g.write(h, { x: 1324, y: 40, size: 38, read: i ? [drop[i], one] : [drop[0], one] }); g.done().only(drop[i], C.EVER); g.base.y -= 40; g.move(drop[i], { y: top + step * i }, 0.16, 'in'); sfx(drop[i] + 0.15, 'knock', -5, { rate: 1 + i * 0.08 });
      const q = C.words(g, body[i], { x: 1286, y: 80, size: 31, w: 545, lead: 1.2, read: false }); q.done(); q.lines.forEach((l, j) => l.only(opens[i] + 0.16 + 0.09 * j, shut[i])); arrow.move(opens[i], { r: 90 }, 0.18, 'out'); if (shut[i] < C.EVER) arrow.move(shut[i], { r: 0 }, 0.14, 'out'); sfx(opens[i], 'click-soft', 0); return g; });
    const hl = rem.map((g, i) => g.add().highlight(1316, 26, 1340 + C.wide(['Duplicate row', 'Pence', 'Last priced'][i], 38), { w: 44 }).draw(at('better half') + i * 0.12, 0.2, { hands: 1 }).only(-C.EVER, one)); sfx(at('better half'), 'marker', -10);
    rem[1].move(one, { y: top + step + tall }, 0.2, 'out').move(two, { y: top + step }, 0.2, 'out'); rem[2].move(one, { y: top + step * 2 + tall }, 0.2, 'out').move(three, { y: top + step * 2 }, 0.2, 'out');

    // one: the same row twice
    const thr = (a, z, u, until) => { C.thread(b, a, z, u, { until, knob: 9 }); sfx(u + 0.1, 'swipe', -6); sfx(u + 0.34, 'click-soft', -2); };
    thr([1264, 690], [1192, S.y(5)], at('in the file'), two - 0.2); thr([1264, 700], [1192, S.y(10)], at('twice'), two - 0.2);
    for (const [what, u] of [['name', at('fund')], ['value', at('amount')], ['ref', at('reference')]]) { rA.hl(what, u, 0.2, two); rB.hl(what, u + 0.1, 0.2, two); sfx(u, 'marker', -12, { rate: 1.1 }); }
    const rn = at('reference number') + 0.4, st = rB.strike(on('#double') + 0.02, 0.45), never = rB.mark.write(C.money(DOUBLE, 0), { x: C.at.x(946), y: 72, size: 42, align: 'right', pen: 'red', read: false }).draw(at('ten thousand'), 0.6); never.only(-C.EVER, fd.at('One thing') - 0.2); pen.show(rn - 0.2, at('you never') + 0.9).at(rn - 0.2, 1500, 1150, 20).go(rn - 0.1, 150, S.y(10) + 2, 0.7, { lift: 16, arc: 40 }).write(st, { lead: 0.16 }).go(st.t1 + 0.1, 860, 900, 0.6, { lift: 14 }).write(never, { lead: 0.16 }).go(never.t1 + 0.12, 1560, 1240, 0.6, { lift: 24, ease: 'in' }); sfx(st.t0, 'marker', 0); sfx(never.t0, 'pencil', -8);

    // two: one little letter
    thr([1264, 742], [1192, S.y(4)], at('share'), at('But look')); rH.hl('value', at('38,480'), 0.25, at('But look')); sfx(at('38,480'), 'marker', -11);
    const sten = C.tracing(b, { x: 300, y: 200, w: 1200, h: 460 }, { hole: { x: 949, y: 405, w: 72, h: 54 }, a: 0.88 }); sten.on(at('But look'), 'right', { dur: 0.5 }).off(at("so it's"), 'left');
    const px = 957 + C.wide('GB', 29.8) + 8.6, ring = rH.mark.add().oval(C.at.x(px), 7, 13.5, 18, 3.4, { c: 'red' }).draw(at('small p'), 0.5), pounds = rH.mark.write('£' + C.money(MINE / 100), { x: C.at.x(655), y: 11, size: 27, pen: 'red', read: false }).draw(at('eighty-five'), 0.85);
    pen.show(at("there's a"), at('One little') + 0.3).at(at("there's a"), 1190, 560, 10).write(ring, { lead: 0.32 }).go(ring.t1 + 0.1, 1030, 462, 0.4, { lift: 14 }).go(at("so it's"), 700, 470, 0.6, { lift: 18 }).write(pounds, { lead: 0.2 }).go(pounds.t1 + 0.12, 1400, 900, 0.6, { lift: 24, ease: 'in' }); sfx(ring.t0, 'marker', -1); sfx(pounds.t0, 'pencil', -8);
    // the two readings, as tall as they are
    const bars = b.add(1550, 670, { z: 5 }), bt = at('sixty-five') - 0.05, big = bars.add(), rise = (x, h) => { const g = bars.add(x, 158, { r: -90 }); h > 8 ? g.mask(C.rect(0, -66, h, 132), { c: 'ink' }) : g.pen('M0,-66 L0,66', 6, { taper: [0, 0] }); g.done(); g.base.sx = 0.02; return g.move(bt + 0.3, { sx: 1 }, 0.42, 'snap'); }, worth = v => 'S$' + C.money(v * RATE.GBP, 0); big.solid(C.rect(-290, -230, 580, 460), 7, { fill: '#ffffff' }); big.pen('M-240,160 L240,159', 6).done(); rise(-130, 330); rise(130, 330 / 100);
    bars.write(worth(MINE), { x: -130, y: -186, size: 48, align: 'center' }).done().only(bt + 0.6, C.EVER); bars.write(worth(MINE / 100), { x: 130, y: 140, size: 48, align: 'center' }).done().only(bt + 0.6, C.EVER); bars.write('as pounds', { x: -130, y: 206, size: 40, face: 'note', align: 'center' }).done(); bars.write('as pence', { x: 130, y: 206, size: 40, face: 'note', align: 'center' }).done(); bars.only(bt, three + 0.1); bars.base.y = 60; bars.move(bt, { y: 670 }, 0.26, 'drop').move(three - 0.24, { y: 1240 }, 0.3, 'in'); sfx(bt + 0.2, 'paper-slide', -5); sfx(bt + 0.66, 'thump-deep', 0);

    // three: the old price
    thr([1264, 800], [1192, S.y(7)], at('is from'), at('#june')); C.hop(rP.date, at('June'), 14, 12); sfx(at('June'), 'blip', -6); S.rows.filter(r => r !== rP).forEach((r, i) => { C.hop(r.date, at('all the others') + i * 0.075, 9, 12); sfx(at('all the others') + i * 0.075, 'data', -9, { rate: 1.1 }); });
    rP.hl('date', at('#june'), 0.25, fd.at('#look')); juneQ = rP.mark.write('?', { x: C.at.x(1169), y: 20, size: 58, pen: 'red', read: false }).draw(at("can't put"), 0.4); juneQ.only(-C.EVER, cnt.at('June')); sfx(at('#june'), 'page', -3); sfx(juneQ.t0, 'marker', -4);
    pen.show(at('#june') - 0.3, fd.t + 0.75).at(at('#june') - 0.3, 1720, 960, 20).write(juneQ, { lead: 0.42 }).go(juneQ.t1 + 0.12, 1236, 668, 0.4, { lift: 12 }).tap(on('look up'), 2, { every: 0.21 }).go(fd.t + 0.18, 2300, 1140, 0.5, { lift: 24, ease: 'in' });
  }

  // ================================================================ find
  const hint = C.tracing(b, { x: 760, y: 154, w: 268, h: 690 }, { a: 0.82 });
  { const { t, at, on, end } = fd, brake = on('#look'), start = at('the pen') - 0.1;
    // it shoots in, and brakes a hair above the line
    pen.show(start - 0.1, brake + 1.7).at(start - 0.05, 2300, 900, 8).go(start, 1318, 345, brake - start, { lift: 3, arc: 14, ease: 'stop' }).shiver(brake, brake + 0.85, 1.7).go(brake + 0.85, 1350, 338, 0.3, { lift: 26, arc: 0 }).go(brake + 1.15, 2300, 760, 0.5, { lift: 40, ease: 'in' }); sfx(start + 0.3, 'swipe', -2); sfx(brake, 'hit', -1);
    veil.on(at('One thing') + 0.05, 'right'); hint.on(at('in the money'), 'top', { dur: 0.5 });
  }

  // ================================================================ gap
  const wide = gap.at("your total's") - 0.05; let slotInk, slotQ;
  { const { t, at, on, end } = gap, f = C.pointer(b, { k: 0.52 }), names = C.tracing(b, { x: 304, y: 153, w: 930, h: 820 }, { a: 0.84 }), X = 146, open = end('seven') + 0.2, tried = [2, 3, 4, 5], last3 = ['three', 'four', 'five', 'seven'];
    hint.cut(t); veil.cut(wide); names.on(t + 0.12, 'right').cut(wide);
    f.show(t + 0.3, at('#slot') + 0.1).at(t + 0.3, -420, 520, 8).go(at('your finger'), X, S.y(2) + 4, 0.55, 'out', 0).tap(at('read the') + 0.1, 2, { every: 0.3 });
    tried.forEach((i, j) => { const r = S.rows[i], u = [on('Eight', { n: j + 1 }), on('one', { n: j + 1 }), on(last3[j])], yes = r.lit.add(); if (j) f.go(u[0] - 0.24, X, S.y(i) + 4, 0.22, 'inout'); r.digits.forEach((d, k) => { d.move(u[k] - 0.05, { k: 1.34, x: d.base.x + (k - 1) * 7 }, 0.16, 'snap').move(wide, { k: 1, x: d.base.x }, 0.01); sfx(u[k], 'data', -5, { rate: 0.9 + j * 0.05 }); }); yes.highlight(r.digits[0].base.x - 20, 0, r.digits[2].base.x + 20, { w: 54, tilt: 0 }).draw(u[0] - 0.05, u[2] - u[0] + 0.16, { hands: 1 }).only(-C.EVER, wide); });
    // the sheet opens, and the finger rides down with it
    S.slot(4, open); f.go(open, X, S.y(5) + 66, 0.42, 'drop'); sfx(open, 'slide', -1); sfx(open + 0.17, 'thump', 2);
    f.go(at("There's no"), X, S.gap.board + 4, 0.26); for (const u of [on('eight', { n: 5 }), on('one', { n: 5 }), on('six')]) f.tap(u); f.go(at('#slot') - 0.4, -460, 560, 0.4, 'in', 8);
    // C-40816, and a question mark
    slotInk = S.hole.add(0, S.gap.y); const miss = slotInk.write('C-40816', { x: C.at.x(150), y: 14, size: 41, pen: 'red' }).draw(on('#slot'), 0.72), q = slotInk.add(C.at.x(346), 18), qs = q.write('?', { size: 62, pen: 'red', align: 'center', read: false }).draw(on('#slot') + 0.8, 0.26); slotQ = q;
    pen.show(at('#slot') - 0.3, on('still right')).at(at('#slot') - 0.32, 900, 900, 24).write(miss, { lead: 0.32 }).write(qs, { lead: 0.1 }).go(qs.t1 + 0.06, 420, 560, 0.3, { lift: 20 }); sfx(miss.t0, 'marker', -1);
    // the second box, and a question mark on a number that is right
    const ok = B.tick(1, wide + 0.18, 0.22); numQ = F.ink.write('?', { x: 1640, y: 286, size: 104, pen: 'red', read: false }).draw(on('wrong') - 0.06, 0.3); pen.lean(wide - 0.002, -36, 0).at(wide, 1560, 80, 22).write(ok, { lead: 0.16 }).write(numQ, { lead: 0.2 }).go(numQ.t1 + 0.1, 2480, 200, 0.5, { lift: 24, ease: 'in' }).lean(numQ.t1 + 0.9, 0, 0); B.hop(1, ok.t0 - 0.05); sfx(ok.t0, 'marker', -3); sfx(numQ.t0, 'marker', -1);
    const e0 = at('every sum'), e1 = on('right'); S.rows.slice(0, 10).forEach((r, i) => { const u = e0 + (e1 - e0) * i / 9; r.tick(u, 0.1); sfx(u, 'click-soft', -3, { rate: 0.95 + i * 0.03 }); });
    // it nearly happened
    const near = at("You'd have"); pen.show(near, A('sixty').t + 0.1).at(near - 0.15, 1330, 330, 26).go(on('signed'), 1318, 344, 0.7, { lift: 5, arc: 0 }).shiver(on('signed') + 0.75, on('signed') + 1.2, 1).go(on('signed') + 1.25, 2300, 700, 0.5, { lift: 30, ease: 'in' });
  }

  // ================================================================ sixty
  let SL, A1, A2; const clear = cnt.at('the last check') - 0.1;
  { const { t, at, on, end } = A('sixty'), off = clear + 0.5, h = C.countHand(b, 1550, 1330, { k: 1 }), up = at("The mistake's");
    // a hand that skips one
    h.show(t, on('late') + 1.1); h.g.move(up, { y: 766 }, 0.38, 'snap'); h.up(0, at('ours')).down(0, at('ours') + 0.75); sfx(up + 0.05, 'whoosh-soft', -9); const fin = [[1, 1462, 584, '814', on('skipped')], [2, 1530, 548, '815', on('skipped') + 0.26], [4, 1640, 616, '817', on('number') + 0.02]];
    for (const [i, x, y, s, u] of fin) { h.up(i, u - 0.08); const q = b.add(x, y, { z: 8 }).only(u, on('late') + 1); q.write(s, { size: 42, align: 'center', pen: 'blue', read: [u, on('late') + 0.6] }).draw(u, 0.18); q.move(on('late') + 0.62, { y: y + 600 }, 0.34, 'in'); sfx(u, 'knock', -7, { rate: 1.15 }); } h.up(3, on('too late')).down(3, on('too late') + 0.5); h.g.move(on('too late'), { k: 1.06 }, 0.1, 'out').move(on('too late') + 0.12, { k: 1 }, 0.25, 'std').move(on('late') + 0.62, { y: 1340 }, 0.34, 'in');
    // sixty answers, and who saw it
    A1 = C.answers(b, 1352, 600, { on: FIVE }); A1.g.only(-C.EVER, off); const roll = at('Then we'), seen = on('#five'), back = at('The other') - 0.02, lb = A1.g.add(); lb.mask(C.rect(-78, -54, 554, 44), { c: C.PAD }).write(`plain question: ${FIVE.length} of ${N} saw it`, { x: -72, y: -20, size: 36, read: [back, on('#line') - 0.3] }); lb.done().during([back, at('Ask for')], [cnt.t, C.EVER]); A1.roll(roll, 0.9).wave(at('sixty answers'), 0.012, 7); sfx(roll, 'count', -7); sfx(at('sixty answers'), 'count', -13, { rate: 1.3 }); A1.dots(seen - 0.05, 0.3); FIVE.forEach((p, i) => { sfx(seen - 0.05 + i * 0.06, 'pop', -6, { rate: 0.9 + i * 0.05 }); C.thread(b, A1.spot(p), [1194, S.gap.board - 12 + i * 6], seen + 0.22 + i * 0.07, { until: at('The other') - 0.12, w: 5, sag: 14, halo: 0, knob: 5, z: 2.9 }); }); sfx(seen + 0.35, 'swipe', -3);
    // one of the five opens
    const say = b.add(1550, 780, { z: 6 }), so = at('The other') + 0.02, sx = at('and left'), [ox, oy] = [1352 + 2.5 * 24, 600 + 1.5 * 24]; say.mask(C.rect(-280, -62, 566, 134), { c: '#cfd6de' }); say.add().solid(C.rect(-286, -70, 566, 134), 7, { fill: '#ffffff' }); C.words(say.add(), SAYS.hole, { x: -262, y: -14, size: 38, w: 530, lead: 1.2 }); say.done().only(so, sx + 0.2); Object.assign(say.base, { x: ox, y: oy, k: 0.04 }); say.move(so, { x: 1550, y: 786, k: 1 }, 0.3, 'snap').move(sx, { x: ox, y: oy, k: 0.04 }, 0.2, 'in'); sfx(so, 'paper-flip', -4);
    A1.wave(at('fifty-five'), 0.016); sfx(at('fifty-five'), 'count', -12);
    // four lines land in front of the question
    const land = on('four lines') - 0.03; SL = C.slipOfLines(b, SHORT); SL.g.only(land - 0.26, off); SL.g.base.y = 200; SL.g.base.r = -5; SL.g.move(land - 0.26, { y: 544, r: 0 }, 0.28, 'drop'); A1.g.move(land - 0.06, { y: 698 }, 0.26, 'snap'); sfx(land - 0.05, 'paper-stack', 0);
    const lit = SL.g.add(), W0 = on('#line') - 0.3; lit.write(FILES[2], { x: 266, y: -46, size: 31, face: 'note', align: 'right', read: [at('your folder'), W0] }).draw(at('your folder'), 0.6); lit.only(-C.EVER, W0 + 0.4); sfx(at('your folder'), 'pencil', -13);
    // the first of them, large and yellow, in the words that are spoken
    const W = said('sixty', '#line'), card = b.add(1550, 640, { z: 7 }), c0 = W[0] - 0.12, c1 = at('Not one'); card.mask(C.rect(-278, -84, 566, 184), { c: '#cfd6de' }); card.add().solid(C.rect(-286, -92, 572, 184), 8, { fill: 'hl' }); card.done(); C.typed(card.add(), FIRST, { x: -258, y: -30, size: 46, w: 520, lead: 1.2 }, i => W[i] ?? W.at(-1)); card.only(c0, c1 + 0.18); Object.assign(card.base, { y: SL.y(0), k: 0.2 }); card.move(c0, { y: 610, k: 1 }, 0.24, 'snap').move(c1, { y: SL.y(0), k: 0.2 }, 0.18, 'in'); sfx(c0, 'marker', -3);
    // a finger looks for the missing row, and doesn't find it
    const f = C.pointer(b, { k: 0.5 }), f0 = c1 + 0.12; f.show(f0, on('row', { n: 2 }) + 1).at(f0, 840, 620, 6).go(f0, 1290, SL.y(0) + 4, 0.34, 'out', 0); [1, 2, 3].forEach(i => { f.go(on('mentions') - 0.26 + i * 0.32, 1290, SL.y(i) + 4, 0.2); }); f.tap(on('row', { n: 2 }) + 0.12, 2, { every: 0.2, gain: -12 }).go(on('row', { n: 2 }) + 0.55, 780, 700, 0.36, 'in', 8);
    // sixty more
    A2 = C.answers(b, 1352, 816, { on: MORE }); A2.g.only(-C.EVER, off); const r2 = on('#fortyfour') - 0.2, n2 = on('forty-four'); A2.roll(r2, 0.8); sfx(r2, 'count', -7); A2.dots(n2 - 0.2, 0.9); MORE.forEach((p, i) => { if (i % 2 === 0) sfx(n2 - 0.2 + 0.9 * i / MORE.length, 'data', -8, { rate: 0.8 + i * 0.012 }); }); const l2 = A2.g.add(); l2.mask(C.rect(-78, -46, 554, 40), { c: C.PAD }).only(n2, C.EVER); l2.write(`with the four lines: ${MORE.length} of ${N}`, { x: -72, y: -16, size: 36, read: [n2 + 0.6, at('Ask for')] }).draw(n2 + 0.05, 0.7);
    // forty-four threads, one hole
    const th = on('pointed') - 0.1, bare = th - 0.2, ask = at('Ask for'); A1.g.during([-C.EVER, bare], [ask, off]); SL.g.during([land - 0.26, bare], [ask, off]); A2.g.move(bare, { y: 742 }, 0).move(ask, { y: 816 }, 0); MORE.forEach((p, i) => { const u = th + i * 0.013; C.thread(b, A2.spot(p), [1194, S.gap.board - 23 + 46 * i / 43], u, { until: at('Ask for'), w: 3.6, sag: 6 + (i % 5) * 4, halo: 0, z: 2.9 }); C.hop(A2.sq[p[1]][p[0]], u, 9, A2.at(p)[1]); C.hop(A2.dot[i], u, 9, A2.at(p)[1]); }); sfx(th + 0.1, 'whoosh', -2); sfx(on('the hole') - 0.02, 'thump', 0);
    b.add(650, S.gap.board, { z: 5 }).pen(C.rect(-545, -29, 1090, 58), 15, { c: 'hl', kind: 'felt', taper: [0, 0] }).draw(on('the hole') - 0.1, 0.4).only(-C.EVER, at('Ask for')); sfx(on('the hole') - 0.1, 'marker', -8);
    // ask it to look
    const eye = C.eye(SL.g.add(124, SL.y(0) - 544 + 2, { k: 0.62 }, q => q)), look = on('#look'); eye.g.only(look - 0.4, C.EVER); eye.open(look + 0.12).look(on('it looks') + 0.05, -17, 3); SL.g.add().highlight(-262, SL.y(0) - 544, 44, { w: 40 }).draw(look, 0.3, { hands: 1 }).only(-C.EVER, cnt.t); sfx(look + 0.12, 'pop', 0); sfx(on('it looks') + 0.05, 'blip', -5);
  }

  // ================================================================ count
  { const { t, at, on, end } = cnt, no = A2.sq[0].map((q, c) => [q, c]).filter(([, c]) => !A2.is(c, 0)), next = A('page').t;
    no.forEach(([q], i) => { const u = at('Sixteen') + i * 0.045; q.add().solid(C.rect(-9.5, -9.5, 19, 19), 3.2, { fill: 'hl' }).done().only(u, C.EVER); C.hop(q, u, 7, 12); sfx(u, 'data', -7, { rate: 0.8 + i * 0.03 }); });
    // the light goes to the slot, and the question mark shrugs
    const light = C.tracing(b, { x: 30, y: 20, w: 1300, h: 960 }, { hole: { x: 100, y: 463, w: 1100, h: 61 }, a: 0.84 }); light.on(at('can tell'), 'top', { dur: 0.6 }).cut(at('So the last')); [-16, 14, -9, 0].forEach((r, i) => slotQ.move(on("isn't there") - 0.1 + i * 0.13, { r }, 0.13, 'inout'));
    // the desk is swept, and the pen is back
    for (const [g, d] of [[SL.g, 0], [A1.g, 0.05], [A2.g, 0.1]]) g.move(clear + d, { x: g.base.x + 900 }, 0.34, 'in'); sfx(clear + 0.12, 'whoosh-soft', -4);
    pen.show(at('is yours') - 0.35, at('open your')).at(at('is yours') - 0.36, 2280, 1180, 20).go(at('is yours') - 0.3, 1400, 640, on('yours') - at('is yours') + 0.3, { lift: 6, arc: 50 }).go(on('yours'), 1400, 648, 0.06, { arc: 0 }); sfx(on('yours') + 0.06, 'knock', -3, { rate: 1.3 });
    // one to ten, without the double
    const c0 = on('#count') + 0.05, c1 = on('ten lines'), dt = (c1 - c0) / 9; S.rows.slice(0, 10).forEach((r, i) => { const q = r.num(i + 1, c0 + dt * i - (i === 9 ? 0.05 : 0), Math.min(0.13, dt * 0.6)); nums.push(q); pen.write(q, { lead: i ? dt * 0.35 : 0.3, arc: i ? 8 : 26 }); sfx(q.t0, 'tick', i === 9 ? 6 : 3, { rate: 1.1 + i * 0.03 }); });
    pen.go(c1 + 0.2, 150, S.y(10) + 66, 0.22, { lift: 10, arc: 6 }).go(c1 + 0.55, 210, S.y(10) + 120, 0.3, { lift: 26, arc: 20 }).go(c1 + 0.85, 1100, 1300, 0.4, { lift: 30, ease: 'in' });
    // the broker's app counts eleven
    const p = C.phoneList(b, { n: 11 }), k0 = at('count there'), k1 = on('#eleven'), take = at('found') - 0.02, hold = on('#ten') - 0.03, gone = hold + 0.5, off = at('If it still') - 0.02; p.g.only(at('open your'), off); const each = i => k0 + (k1 - 0.2 - k0) * i / 9; for (let i = 0; i < 10; i++) { p.line[i].draw(each(i), 0.06); sfx(each(i), 'tick', 0, { rate: 1.1 + i * 0.03 }); } p.count([...Array.from({ length: 10 }, (_, i) => [each(i), i + 1]), [k1, 11], [gone, 10]]); p.line[10].done().during([-9, -8]); p.g.draw(at('open your'), 0.85, { hands: 3 }); sfx(at('open your'), 'marker', -6); sfx(k1, 'ding', -5);
    // the eleventh line leaves the phone, and fits
    const strip = b.add(1550, 670 + p.yy(10), { z: 8 }); strip.mask(C.rect(-118, -14, 236, 28), { c: 'hl' }).pen('M-104,0 L-30,-1', 8, { c: 'blue', taper: [0, 0] }).pen('M52,0 L104,-1', 8, { c: 'blue', taper: [0, 0] }); strip.done().only(k1, gone); strip.move(k1, { k: 1.12 }, 0.1, 'out').move(k1 + 0.12, { k: 1 }, 0.2, 'std').move(take, { x: 650, y: S.gap.board, k: 1.84, sx: 2.47 }, 0.66, 'inout').move(hold, { x: 1550, y: 670 + p.yy(10), k: 1, sx: 1 }, 0.46, 'inout'); sfx(take + 0.3, 'whoosh-soft', -4); sfx(take + 0.64, 'latch', 2); sfx(take + 0.64, 'paper-stack', 0); sfx(hold + 0.2, 'whoosh-soft', -5); sfx(gone, 'click-soft', 0);
    const run = at('it took'), el = b.add(C.at.col.num, S.gap.board + 15, { z: 8.5 }).only(-C.EVER, hold); nums.forEach((q, i) => { const u = run + i * 0.085; q.move(u, { k: 1.4 }, 0.08, 'out').move(u + 0.1, { k: 1 }, 0.2, 'std'); sfx(u, 'data', -8, { rate: 0.8 + i * 0.05 }); }); el.write('11', { size: 44, align: 'center', pen: 'red', read: false }).draw(at('to eleven'), 0.3); pen.show(at('to eleven') - 0.7, hold + 0.8).at(at('to eleven') - 0.72, 700, 1300, 20).go(at('to eleven') - 0.68, 118, S.gap.board + 30, 0.5, { lift: 18, arc: 40 }).write(el.kids[0], { lead: 0.14 }).go(el.kids[0].t1 + 0.1, 180, S.gap.board + 90, 0.3, { lift: 22 }).go(hold + 0.05, 1100, 1300, 0.6, { lift: 30, ease: 'in' }); sfx(at('to eleven'), 'marker', -4);
    // June is looked up
    const jt = rP.mark.add(C.at.x(1184), 0).pen('M-16,2 C-10,8 -6,13 -3,18 C4,0 14,-14 26,-26', 8, { c: 'red' }).draw(at('June') + 0.04, 0.22); pen.show(at('look up') + 0.1, next).at(at('look up') + 0.1, 1540, 960, 20).write(jt, { lead: 0.34 }).go(jt.t1 + 0.08, 1290, 740, 0.3, { lift: 22 }); sfx(jt.t0, 'marker', -1); sfx(jt.t0 + 0.2, 'confirm', -9);
    // and at last
    const s0 = on('sign') - 0.02, sig = F.ink.add(1330, F.line.y).pen(C.SCRAWL, 7.5, { c: 'red' }).draw(s0, 0.92), ok = B.tick(2, s0 + 1.16, 0.22); pen.at(off, 1330, 318, 30).write(sig, { lead: s0 - off - 0.02, arc: 0 }).lean(s0 + 0.94, -36, 0.26).write(ok, { lead: 0.2 }).go(ok.t1 + 0.04, 2480, 120, 0.5, { lift: 30, ease: 'in' }).lean(next - 0.2, 0, 0); numQ.only(-C.EVER, s0 + 0.98); [[0, 3], [0.33, 1], [0.66, 2]].forEach(([d, v]) => sfx(s0 + d, 'marker', v)); sfx(s0 + 0.98, 'pop', -5); sfx(ok.t0, 'marker', 0); sfx(ok.t0 + 0.22, 'chime', -2); B.hop(2, ok.t0 - 0.05);
    // behind our gap: a moth
    const m0 = at('nothing') - 0.25, fly = [[600, S.gap.board + 4], [690, 420], [840, 470], [960, 330], [1130, 380], [1330, 200]]; moth(b, m0, fly, 1.5); sfx(m0 + 0.1, 'swipe', -13, { rate: 1.6 }); sfx(m0 + 0.6, 'swipe', -15, { rate: 1.8 });
    // we count once more, and give up
    const h = C.countHand(b, 1550, 766, { k: 1 }), g0 = at('We just'); h.show(g0 - 0.02, at('Behind yours') + 0.02); [[1, 0.05], [2, 0.2], [3, 0.35], [4, 0.5], [0, 0.6]].forEach(([i, d]) => { h.up(i, g0 + d); sfx(g0 + d, 'knock', -10, { rate: 1.2 + d }); }); h.down(3, on('count', { n: 3 }) - 0.05).down(1, on('count', { n: 3 }) + 0.05).down(4, on('count', { n: 3 }) + 0.12).down(2, on('count', { n: 3 }) + 0.3).down(0, on('count', { n: 3 }) + 0.36); h.g.move(on('count', { n: 3 }) + 0.05, { r: 16 }, 0.22, 'inout').move(on('count', { n: 3 }) + 0.4, { r: -6, y: 1240 }, 0.42, 'in');
    // behind yours: something that has waited for a long time
    const env = letter(S, 4), e0 = at('it might') - 0.05, e1 = at('forgotten'); env.come(e0, 64).come(e1, 132).gone(at('And if') + 0.02); [[0.42, -7], [0.8, 7], [e1 - e0 + 0.35, 0]].forEach(([d, x]) => env.look(e0 + d, x)); sfx(e0, 'paper-slide', -8); sfx(e1, 'paper-slide', -2); sfx(e1 + 0.24, 'knock', -7);
    // no numbers from the broker: they drop off, the sheet closes, and only the count is left
    const d0 = at('number its'), shutAt = on('rows') + 0.18; S.rows.forEach((r, i) => { const u = d0 + ((i * 7) % 11) * 0.045; r.refs.move(u, { y: 1000, x: (i % 3 - 1) * 46, r: (i % 2 ? 1 : -1) * (24 + i * 5) }, 0.62, 'in').move(next, { x: 0, y: 0, r: 0 }, 0); }); slotInk.move(d0 + 0.12, { y: slotInk.base.y + 1000, r: 18 }, 0.62, 'in').move(next, { y: slotInk.base.y, r: 0 }, 0); sfx(d0 + 0.05, 'slide', -5); S.close(4, shutAt, { dur: 0.32 }); sfx(shutAt + 0.26, 'thump', -4); S.slot(4, next, { dur: 0.001, ease: 'none' });
    veil.on(at('And if') + 0.04, 'right').cut(next); nums.forEach((q, i) => { const u = at('the count') + i * 0.07; q.move(u, { k: 1.35 }, 0.08, 'out').move(u + 0.1, { k: 1 }, 0.2, 'std'); sfx(u, 'data', -6, { rate: 0.8 + i * 0.05 }); });
  }

  // ================================================================ page
  let P; { const { t, at, on, end } = A('page'), up = at('write'); P = C.fivePage(b, { read: [t, turn.t] }); const y0 = P.g.base.y;
    F.g.move(up, { y: -360, r: -2 }, 0.46, 'in').only(-C.EVER, up + 0.5); B.item.forEach((g, i) => g.move(up + 0.02 * i, { y: -520 }, 0.46, 'in').only(-C.EVER, up + 0.5)); pad.move(up + 0.06, { y: 760 }, 0.44, 'in').only(-C.EVER, up + 0.55); sfx(up + 0.15, 'whoosh-soft', -4);
    P.g.base.y = y0 + 1060; P.g.move(up + 0.42, { y: y0 }, 0.5, 'snap').only(up + 0.4, C.EVER); sfx(up + 0.42, 'paper-slide', -1); sfx(up + 0.8, 'thump', -4);
    const w = (str, x, y, size, u, d) => P.ink.write(str, { x, y, size, pen: 'red', read: [u, turn.t] }).draw(u, d), a = w(NUMBER, 1288, 216, 62, at('126,066'), 1.3), c = w('18 Dec 2026', 1558, 192, 36, a.t1 + 0.24, 0.9), d = w(`${ONCE.length} lines`, 1558, 152, 42, at('ten lines'), 0.5), e = w('one price from June', 1555, 228, 29, d.t1 + 0.08, 0.55), g = w('not a word', 1292, 833, 46, at('left out'), 0.72), h = w('about C-40816', 1292, 879, 46, at('number 816'), 0.95); [a, c, d, e, g, h].forEach(q => sfx(q.t0, 'pencil', -4));
    pen.show(at('#box1') - 0.5, h.t1 + 0.7).at(at('#box1') - 0.5, 2250, 800, 20).go(at('#box1') - 0.45, 1300, 236, 0.7, { lift: 14, arc: 30 }).write(a).write(c, { lead: 0.2 }).go(c.t1 + 0.06, 1560, 220, 0.3, { lift: 14 }).write(d, { lead: 0.2 }).write(e, { lead: 0.07 }).go(e.t1 + 0.02, 1300, 800, 0.6, { lift: 24 }).write(g, { lead: 0.2 }).write(h, { lead: 0.07 }).go(h.t1 + 0.12, 2300, 1200, 0.55, { lift: 26, ease: 'in' });
    const box = (n, u, until) => { P.ink.add().pen(C.rect(1266, P.top(n) + 6, 568, P.hh - 12), 15, { c: 'hl', kind: 'felt', taper: [0, 0] }).draw(u, 0.35).only(-C.EVER, until); sfx(u, 'marker', -8); }; box(0, at('two boxes'), at('The other')); box(4, at('two boxes') + 0.28, at('The other')); [1, 2, 3].forEach((n, i) => { P.scribble(n, at('other three') + i * 0.1, end('course') - 0.1 + i * 0.05); }); sfx(at('other three'), 'pencil', -3); sfx(at('other three') + 0.4, 'pencil', -6); sfx(end('course') - 0.1, 'swipe', -8);
  }

  // ================================================================ turn
  { const { t, at, on, end } = turn, card = b.add(1560, 487, { z: 5 }), li = (str, y, u, size = 44, o = {}) => { card.write(str, { x: -294, y, size, read: [u, last.t], ...o }).done().only(u, C.EVER); sfx(u, 'click-soft', -4); }, off = last.t + 0.06, back = at('Then start');
    card.add().mask(C.rect(-308, -226, 632, 486), { c: '#cfd6de' }); card.add().solid(C.rect(-318, -236, 636, 484), 7, { fill: '#ffffff', rough: 0.6 }); card.add().dot(0, -214, 14).dot(-4, -219, 4, 'white'); card.done().only(t, off + 0.5); card.base.y = -300; card.base.r = 5; card.move(t + 0.05, { y: 487, r: 0 }, 0.34, 'drop').move(off, { y: 1420, r: 14 }, 0.46, 'in'); sfx(t + 0.24, 'knock', 2); sfx(off + 0.1, 'whoosh-soft', -8);
    // our file, the yellow one from the folder
    const f0_ = at('our file') - 0.1, ours = card.add(-262, -10, { k: 1.45 }), n0_ = ours.write(FILES[0], { x: 50, y: 6, size: 37, read: [f0_ + 0.2, at('Ask the plain')] }); ours.add().solid('M0,-30 L20,-30 L32,-18 L32,14 L0,14 Z', 4).pen('M20,-30 L20,-18 L32,-18', 3.4); ours.done().pop(f0_, { from: 0.6, dur: 0.3 }).only(f0_, at('Ask the plain')); ours.add().highlight(44, -6, n0_.w + 40, { w: 44 }).draw(on('our file') + 0.1, 0.35); sfx(f0_, 'pop-low', -6); sfx(on('our file') + 0.1, 'marker', -10);
    li('1. The plain question.', -154, at('Ask the plain')); li('Does it mention the hole?', -104, back); li('2. New chat, four lines first.', -32, at('start a new')); li('What changed?', 18, at('see what')); li('Harder: take out 818.', 90, at('take out')); li('Then 821 instead.', 140, at('#last')); li('Your own file comes in section 2,', 192, at('not your own'), 36); li('after four settings.', 231, at('not your own') + 0.12, 36);
    P.g.during([A('page').at('write') + 0.4, at('Ask the plain')], [at('and ask again'), C.EVER]);     // close to the card, the page behind it would only be a line of half words
    // the hole, for whoever has forgotten where it was; then the four lines land in front of the question
    b.add(650, S.gap.board, { z: 5 }).pen(C.rect(-545, -29, 1090, 58), 15, { c: 'hl', kind: 'felt', taper: [0, 0] }).draw(at('mention the hole'), 0.45).only(-C.EVER, back); sfx(at('mention the hole'), 'marker', -7);
    const four = C.slipOfLines(b, SHORT, { x: 1560, y: 652, w: 604, z: 6 }), f0 = on('four lines') - 0.03, f1 = at('see what') - 0.02; four.g.only(f0 - 0.26, f1 + 0.36); four.g.base.y = -120; four.g.base.r = -5; four.g.move(f0 - 0.26, { y: 652, r: 0 }, 0.28, 'drop').move(f1, { x: 2900 }, 0.34, 'in'); sfx(f0, 'paper-stack', -6); sfx(f1 + 0.05, 'paper-slide', -5);
    // a row from the middle, then the last one
    const m0 = on('818') - 0.12, m1 = on('#last') - 0.1, l0 = on('821') - 0.05, l1 = on("doesn't") - 0.05; S.place(S.yc(6) + S.off[6], m0, m1 + 0.26); S.lift(6, m0, { to: [26, 321], r: 1, back: m1, dress: s => { s.num(7, -9, 0); s.tick(-9, 0); } }); sfx(m0, 'paper-flip', -5); sfx(m1 + 0.14, 'thump', -7);
    S.lift(9, l0, { to: [-14, 137], r: -1, gone: l1 + 0.7, dur: 0.34, dress: s => { s.num(10, -9, 0); s.tick(-9, 0); } }); const flown = b.kids.at(-1); flown.move(l1, { y: flown.base.y + 700, r: -7 }, 0.6, 'in'); sfx(l0, 'paper-flip', -5); S.close(9, l1 + 0.05, { dur: 0.34 }); sfx(l1 + 0.05, 'slide', -4);
    nums.slice(0, 9).forEach((q, i) => { const u = on('told you') + i * 0.055; q.move(u, { k: 1.5 }, 0.09, 'out').move(u + 0.11, { k: 1 }, 0.24, 'std'); sfx(u, 'data', -4, { rate: 0.8 + i * 0.05 }); });
    // the pen is laid down for whoever is watching
    const lay = end('told you') + 1.05; pen.show(lay - 0.95, last.t).at(lay - 0.96, 1500, 1500, 20).go(lay - 0.9, 430, 936, 0.8, { lift: 2, arc: 30 }).lay(lay, { r: -4, off: last.t + 0.1 }); pen.go(lay + 0.42, 1500, 1500, 0.8, { lift: 30, ease: 'in' });
  }

  // ================================================================ bridge
  { const { t, at, on, end } = last, f1 = at('First') + 0.3, dA = 0.46, f2 = f1 + dA + 0.04, dB = 0.42, f3 = f2 + dB + 0.06, land = f3 + 0.52;
    foldSheet(b, f1, dA, f2, dB); S.g.only(-C.EVER, f1 + dA); const pk = b.add(375, 276, { z: 8 }); C.alive(pk, (c, T) => { const w = 1 / pk.state(T).k, box = (x, y, w_, h, fill, lw) => { c.beginPath(); c.rect(x, y, w_, h); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw * w; c.strokeStyle = '#17191e'; c.stroke(); } }; box(-275, -186, 550, 372, '#ffffff', 6); c.beginPath(); c.moveTo(-275, -186 + 12 * w); c.lineTo(275, -186 + 12 * w); c.moveTo(-275 + 12 * w, -186); c.lineTo(-275 + 12 * w, 186); c.lineWidth = 3 * w; c.strokeStyle = '#9aa2ab'; c.stroke(); }).only(f2 + dB, C.EVER); pk.calm = true; pk.move(f3, { x: 1792, y: 124, k: 0.125, r: 6 }, 0.5, 'inout'); sfx(f1 + 0.1, 'paper-flip', 0); sfx(f2 + 0.1, 'paper-flip', -2); sfx(f3 + 0.2, 'whoosh-soft', -5); sfx(land, 'click-soft', 2);
    // a number for next time
    const q = P.ink.add(1300, P.y(2) + 46), n0 = at('a number') - 0.1; q.write('12% ?', { size: 88, pen: '#5b636d' }).draw(n0, 0.8); sfx(n0, 'pencil', 0); P.ink.add(1300 + 322, P.y(2) + 14, { k: 1.7 }).pen(tickMark, 8).draw(on('right') - 0.02, 0.2); sfx(on('right'), 'pencil', -4); q.move(at('and still'), { k: 1.12 }, 1.1, 'inout');
    const d0 = at('and still') - 0.05; C.iris(b, 1472, P.y(2) + 14, [[d0, 1500], [d0 + 0.8, 262], [on('fools') + 0.95, 262], [on('fools') + 1.35, 0]]); sfx(d0 + 0.4, 'whoosh-soft', -6); sfx(on('fools') + 1.33, 'latch', 0);
  }
}

const slip = C.slip, W = V.wide, TEST = 'Our own test, 23 December 2026', SUMS = 'Our own sums on a made-up list';
export default lesson({
  board,
  voiceLabel: { at: 0.3, dur: 9.6, x: 572, y: 997 },
  scenes: {
    form: (s, L) => { L.start(W.x, W.y, W.z); C.always(s); slip(s, TEST);
      L.fly(V.form, 'one line', { dur: 1.15 }); L.cut(W, '#hole'); L.fly(V.sheet, "it's on your screen", { dur: 0.7 }); L.cut(W, 'We asked'); },
    promise: (s, L) => { L.start(V.form.x, V.form.y, V.form.z); C.always(s, { big: ['This is education', s.at('either', { edge: 'end' }) + 0.15] }); if (OWNS) slip(s, OWNS, 'made up').style.bottom = '118px';
      L.cut(V.desk, s.at("you'll have") - 0.27); L.cut(W, s.at('This is education') - 0.03); L.cut(V.desk, 'I will'); },
    column: (s, L) => { L.start(V.desk.x, V.desk.y, V.desk.z); C.always(s); slip(s, SUMS);
      L.cut(V.form, 'for somebody'); L.cut(W, 'Do what'); L.cut(V.form, 'and seventy-four'); L.cut(V.sheet, 'and nothing'); },
    paste: (s, L) => { L.start(W.x, W.y, W.z); C.always(s); slip(s, ['Recreated for teaching. Made-up data.', 'Steps checked December 2026.'], 'have a go');
      L.fly(V.desk, s.on('paste it') + 0.12, { dur: 0.8 }); L.cut(W, s.on("Don't") - 0.62); L.cut(V.desk, 'Then ask'); },
    three: (s, L) => { L.start(V.desk.x, V.desk.y, V.desk.z); C.always(s); const REAL = ['Real answer, recreated window.', 'Claude Sonnet, 23 December 2026. Shortened.'], sums = s.at('sixty-five') - 0.07, third = s.at('Three', { n: 3 }); slip(s, REAL, 0, { until: sums }); slip(s, SUMS, sums, { until: third }); slip(s, REAL, third);
      L.fly(V.both, s.on('number') + 0.14, { dur: 0.6 }); L.cut(V.desk, 'which are'); L.fly(V.pair, "This row's", { dur: 0.6 }); L.cut(V.twice, 'the same'); L.cut(V.desk, 'Two'); L.fly(V.pair, 'A mining', { dur: 0.6 }); L.fly(V.pence, 'look at', { dur: 0.85 }); L.fly(V.row, "so it's", { dur: 0.7 }); L.cut(V.desk, s.at('sixty-five') - 0.07); L.fly(V.pair, 'This price', { dur: 0.55 }); L.fly(V.dates, 'all the others', { dur: 0.6 }); L.fly(W, 'But now', { dur: 0.8 }); },
    find: (s, L) => { L.start(W.x, W.y, W.z); C.always(s);
      L.cut(V.form, "Your hand's"); L.cut(W, 'One thing'); L.fly(V.sheet, 'on this page', { dur: 0.8 });
      const line = document.createElement('div'), t = s.at("I'll wait"); line.style.cssText = 'position:absolute;left:210px;right:210px;top:962px;height:8px;border-radius:4px;background:#d64a2a'; s.hud.appendChild(line); s.tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'out' }, t - 0.36); s.tl.to(line, { scaleX: 0, duration: Math.min(9, s.dur - t - 0.2), ease: 'none' }, t); },
    gap: (s, L) => { L.start(V.left.x, V.left.y, V.left.z); C.always(s); slip(s, SUMS, "your total's");
      L.cut(W, s.at("your total's") - 0.05); L.cut(V.form, "You'd have"); },
    sixty: (s, L) => { L.start(V.desk.x, V.desk.y, V.desk.z); C.always(s); slip(s, [TEST + '. One page, rates given, in Claude Code, not in the app.', 'Two more sums were asked for, the four lines stood last, and five names were others.']);
      L.cut(V.hole, s.on('#five') - 0.25); L.cut(V.desk, 'The other'); L.cut(V.hole, s.on('pointed') - 0.3); L.cut(V.form, 'Ask for'); L.cut(V.eye, '#look'); },
    count: (s, L) => { L.start(V.desk.x, V.desk.y, V.desk.z); C.always(s); slip(s, TEST, 0, { until: 'open your' }); slip(s, ['Made-up account. Recreated for teaching.', 'Not a result, not advice.'], s.at('open your') + 0.3, { until: s.at('If it still') - 0.02 });
      L.cut(V.slot, 'And no answer'); L.cut(W, 'So the last'); L.cut(V.down0, '#count'); L.fly(V.down1, s.on('Without') - 0.2, { dur: s.on('ten lines') - s.on('Without') + 0.2, rho: 0, ease: 'inout' }); L.cut(V.desk, 'Now open'); L.cut(W, "you've found"); L.cut(V.june, 'look up'); L.cut(V.form, 'If it still'); L.cut(V.slot, 'there was'); L.cut(V.desk, 'We just'); L.cut(V.slot, 'Behind yours'); L.cut(V.sheet, 'And if'); },
    page: (s, L) => { L.start(W.x, W.y, W.z); C.always(s); slip(s, SUMS);
      L.fly(V.box1, s.at('#box1') - 0.2, { dur: 0.7 }); L.fly(V.box5, s.at('#box5') - 0.05, { dur: 0.7 }); L.fly(V.right, "That's two", { dur: 0.8 }); },
    turn: (s, L) => { L.start(V.right.x, V.right.y, V.right.z); C.always(s); slip(s, 'Made-up data');
      L.cut(V.card, 'Ask the plain'); L.cut(V.slot, 'Does yours'); L.cut(V.card, 'Then start'); L.cut(W, 'and ask again'); },
    bridge: (s, L) => { L.start(W.x, W.y, W.z); C.always(s); slip(s, 'Made-up data');
      L.fly(V.right, 'And then', { dur: 0.95 }); },
  },
});
