// Lecture 1.2. Master picture: one sheet with a line across it. What stands above it is for them, what stands below it is for you.
import { lesson, md } from 'kit/lesson.js';
import { teamChat } from 'kit/apps.js';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';

const get = f => fetch(new URL('./assets/' + f, import.meta.url)).then(r => { if (!r.ok) throw new Error(f + ' is missing'); return r; });
const NOTES = (await (await get('notes.txt')).text()).trimEnd(), REQUEST = (await (await get('request.txt')).text()).trim(), ANSWER = await (await get('answer.json')).json(), WEEK = await (await get('week.json')).json(), CLEAN = await (await get('clean.json')).json();
const LAST = 'Write only the text that I can send: nothing before it, nothing after it.', MADE = 'Tolliver Tents, an invented company', RUN = 'Claude Sonnet, 23 Dec 2026';

// Stations on the wall. The windows stand at 0..1920, the others are far enough away that nobody peeks in.
const st = x => ({ x, y: 540 }), SHEET = st(4300), FORTY = st(7300), TWENTY = st(9900), CREW = st(12700), LINE = st(15300), PHONE = st(17900), CHECK = st(20500), TURN = st(23100), HARD = st(25700);
const rect = (w, h) => `M${-w / 2},${-h / 2} L${w / 2 + 2},${-h / 2 + 2} L${w / 2},${h / 2} L${-w / 2 - 2},${h / 2 - 1} Z`;

/** The sheet of this lecture: 620 by 820, a list, a dotted line, and room for the foot. Origin: centre. rows: which lines of the list are there. */
const SHEETROWS = Array.from({ length: 8 }, (_, i) => -262 + i * 58), LINEY = 214, FOOTY = 304;
function bigSheet(g, { dotted = true, gap } = {}) {
  g.solid(rect(620, 820), 9); g.pen('M-240,-340 L40,-342', 20);
  SHEETROWS.forEach((y, i) => { if (i === gap) return; g.dot(-232, y, 8).pen(`M-200,${y} L${-200 + [360, 300, 400, 330, 410, 280, 380, 340][i]},${y - 1}`, 10); });
  if (dotted) for (let i = 0; i < 17; i++) g.pen(`M${-258 + i * 31},${LINEY} L${-240 + i * 31},${LINEY}`, 6);
  return g;
}
const foot = (g, y = FOOTY, k = 1) => { for (const [d, w] of [[-26, 430], [6, 360], [38, 260]]) g.pen(`M${-225 * k},${y + d * k} L${(-225 + w) * k},${y + d * k}`, 17 * k, { c: 'red' }); return g; };

/** The back of a phone, on the sheet that a figure holds up. */
const handset = p => p.add(0, 0).solid('M-52,-66 C-52,-80 -46,-84 -34,-84 L34,-84 C46,-84 52,-80 52,-66 L52,68 C52,80 46,84 34,84 L-34,84 C-46,84 -52,80 -52,68 Z', 6, { fill: '#39424e' }).dot(-28, -60, 9, 'white').dot(-28, -34, 6, 'white');

export default lesson({
  board(b, T) {
    // ---- forty sheets: twenty with the plain question, twenty with the longer request
    const f = FORTY, tS = T('count', 'We tried it'), tR = T('count', '#forty') + 0.25, tE = T('fix', 'We tried that') - 0.1, tZ = T('fix', 'The private line'), row = [-310, -155, 60, 215];
    for (let i = 0; i < 40; i++) {
      const c = i % 10, r = Math.floor(i / 10), g = b.add(f.x - 830 + c * 124, f.y + row[r], { r: ((i * 37) % 5) - 2 });
      g.solid(rect(98, 130), 6); for (let j = 0; j < 4; j++) g.pen(`M-34,${-42 + j * 19} L${-34 + [62, 48, 66, 40][(i + j) % 4]},${-42 + j * 19}`, 4.5, { c: 'grey' }); g.draw(tS + 0.05 + i * 0.022, 0.22, { hands: 5 });
      const q = b.add(f.x - 830 + c * 124, f.y + row[r] + 44, { r: ((i * 37) % 5) - 2 }); q.pen('M-34,0 L30,0', 15, { c: 'red' }); q.draw(tR + (i % 10) * 0.05 + r * 0.16, 0.12).only(-1e9, tZ + 0.15 + c * 0.13 + r * 0.05);
    }
    b.sfx(tS + 0.05, 'paper-stack', { gain: -4 }); for (let i = 0; i < 12; i++) b.sfx(tR + i * 0.075, 'tick', { gain: -9 }); b.sfx(T('count', 'all forty') + 0.3, 'thump-deep', { gain: -5 });
    b.write('a plain question', { x: f.x - 880, y: f.y - 405, size: 70, face: 'note' }).draw(T('count', 'Twenty with') - 0.1, 0.5); b.write('the longer request', { x: f.x - 880, y: f.y - 32, size: 70, face: 'note' }).draw(T('count', 'twenty with', { n: 2 }) - 0.1, 0.5);
    const says = b.write('"Leave out anything private."', { x: f.x - 330, y: f.y - 32, size: 70, face: 'note', pen: 'blue' }); says.draw(T('count', 'leave out') - 0.1, 0.9);
    b.write('40', { x: f.x + 660, y: f.y + 50, size: 400, align: 'center', pen: 'red' }).draw(T('count', 'all forty') - 0.05, 0.45).only(-1e9, tE - 0.15); b.write('of 40', { x: f.x + 660, y: f.y + 220, size: 150, align: 'center', pen: 'red' }).draw(T('count', 'all forty') + 0.25, 0.35).only(-1e9, tE - 0.15);
    b.write('0', { x: f.x + 660, y: f.y + 50, size: 400, align: 'center', pen: 'blue' }).draw(T('fix', 'all forty') - 0.1, 0.4).only(tE); b.write('of 40', { x: f.x + 660, y: f.y + 220, size: 150, align: 'center', pen: 'blue' }).draw(T('fix', 'all forty') + 0.2, 0.35).only(tE);
    b.write('with one\nmore sentence', { x: f.x + 660, y: f.y - 370, size: 84, face: 'note', align: 'center' }).draw(T('fix', 'forty times') - 0.1, 0.6).only(tE);
    const wipe = b.add(f.x - 1080, f.y + 20, { z: 8, r: -8 }); A.eraser(wipe); wipe.only(tZ - 0.4, tZ + 2.0); wipe.move(tZ - 0.35, { x: f.x - 900, y: f.y + 20 }, 0.3).move(tZ, { x: f.x + 420, y: f.y - 40 }, 1.45, 'none').move(tZ + 1.45, { x: f.x + 900, y: f.y + 700 }, 0.5); b.sfx(tZ, 'swipe', { gain: -8 });

    // ---- another job: a short summary for the boss, twenty of them
    const w = TWENTY, tW = T('count', 'And it') - 0.05, tA = T('count', 'Every single') - 0.05;
    for (let i = 0; i < 20; i++) {
      const c = i % 5, r = Math.floor(i / 5), x = w.x - 800 + c * 150, y = w.y - 300 + r * 186, g = b.add(x, y, { r: ((i * 23) % 5) - 2 });
      g.solid(rect(122, 158), 6); for (const [j, h] of [34, 22, 44, 28].entries()) g.pen(`M${-38 + j * 25},-12 L${-38 + j * 25},${-12 - h}`, 13, { c: 'blue' }); g.pen('M-44,8 L40,8 M-44,26 L22,26', 4.5, { c: 'grey' }); g.draw(tW + i * 0.07, 0.3, { hands: 5 });
      b.add(x, y + 54, { r: ((i * 23) % 5) - 2 }).pen('M-44,0 L38,0', 16, { c: 'red' }).draw(tA + 0.1 + i * 0.07, 0.14); if (i % 2 === 0) b.sfx(tA + 0.1 + i * 0.07, 'tick', { gain: -10 });
    }
    b.sfx(tW, 'paper-stack', { gain: -6 });

    // ---- the sheet with a line across it
    const h = SHEET, tK = T('count', 'It kept'), tP = T('count', 'And then it told'), sheet = b.add(h.x, h.y - 10); bigSheet(sheet, { gap: 5 }); sheet.done();
    const strip = b.add(h.x, h.y - 10 + SHEETROWS[5]); strip.dot(-232, 0, 9, 'red').pen('M-200,0 L80,-1', 15, { c: 'red' }); strip.done().only(-1e9, tP + 1.6);
    strip.move(tK - 0.05, { x: h.x + 560, r: 5 }, 0.75).move(tP - 0.05, { x: h.x + 520, y: h.y - 10 + FOOTY, r: 2 }, 0.55).move(tP + 0.55, { x: h.x + 10, r: 0 }, 0.6); b.sfx(tK, 'paper-slide', { gain: -8 }); b.sfx(tP + 0.55, 'paper-slide', { gain: -6 }); b.sfx(tP + 1.15, 'thump', { gain: -9 });
    const low = b.add(h.x, h.y - 10, { z: 2 }); foot(low); low.draw(tP + 1.15, 0.5); b.write('"for you"', { x: h.x + 350, y: h.y + 330, size: 120, face: 'note', pen: 'red' }).draw(T('count', 'politely') - 0.05, 0.5).only(-1e9, T('readers') - 0.02);
    // two readers
    const tY = T('readers', 'you'), tT = T('readers', 'the people'), tC = T('readers', 'But the') - 0.02, end = T('readers') + 11.55, crew = [];
    [['ines', -830], ['bram', -640], ['asha', -455]].forEach(([n, x], i) => { const g = b.add(h.x + x, h.y - 60, { k: 0.8 }), c = O.cast(g, n); g.draw(tT + i * 0.18, 0.6, { hands: 7 }).only(-1e9, end); c.look(tT + 0.5, 12, 0); crew.push(c); });
    b.add(h.x, h.y - 58).pen('M-940,0 L-350,2', 9).draw(tT, 0.4).only(-1e9, end); const you = b.add(h.x + 640, h.y + 370, { k: 0.98 }), U = O.cast(you, 'you'); you.draw(tY - 0.1, 0.6, { hands: 7 }).only(-1e9, end); U.look(tY + 0.4, -12, 0); b.add(h.x, h.y + 372).pen('M470,0 L810,2', 9).draw(tY - 0.1, 0.4).only(-1e9, end);
    const tU = T('readers', 'useful'); const br = b.add(h.x, h.y - 10); O.bracket(br, -330, -385, LINEY - 18, { side: -1, d: 28, w: 9, c: 'blue' }); br.draw(tU - 0.1, 0.35).only(-1e9, end); const br2 = b.add(h.x, h.y - 10); O.bracket(br2, 330, LINEY + 18, 386, { side: 1, d: 28, w: 9, c: 'red' }); br2.draw(T('readers', 'both') - 0.1, 0.35).only(-1e9, end);
    b.write('for them', { x: h.x - 640, y: h.y + 80, size: 130, align: 'center', pen: 'blue' }).draw(tT + 0.7, 0.4).only(-1e9, end); b.write('for you', { x: h.x + 640, y: h.y - 30, size: 130, align: 'center', pen: 'red' }).draw(tY + 0.25, 0.4).only(-1e9, end);
    const copy = b.add(h.x + 620, h.y - 335, { z: 5 }); copy.solid('M-140,-56 C-140,-68 -134,-72 -124,-72 L124,-72 C136,-72 140,-66 140,-56 L140,52 C140,64 134,68 124,68 L-124,68 C-136,68 -140,62 -140,52 Z', 8, { fill: '#17191e' }).write('Copy', { y: 32, size: 100, align: 'center', pen: 'white' }); copy.pop(T('readers', 'Copy') - 0.1, { from: 0.6, dur: 0.25 }).to = end; b.sfx(T('readers', "doesn't") - 0.1, 'click', { gain: 0 });
    const all = b.add(h.x, h.y - 10, { z: 4 }), dash = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 52); for (let i = 0; i < n; i++) { const p = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], [ax, ay] = p(i / n), [bx, by] = p((i + 0.62) / n); all.pen(`M${ax},${ay} L${bx},${by}`, 12, { c: 'blue' }); } }; dash(352, -452, 352, 448); dash(352, 448, -352, 448); dash(-352, 448, -352, -452); dash(-352, -452, 352, -452); all.draw(T('readers', "doesn't") - 0.05, 1.0, { hands: 3 }).only(-1e9, end);
    // the last scene: forty of them on one pile, the red foot always in the same place
    const t0 = T('bridge'); for (let i = 0; i < 9; i++) { const at = T('bridge', 'it wrote') + i * 0.21, g = b.add(h.x + ((i * 53) % 34) - 17, h.y - 10 + ((i * 31) % 22) - 11, { r: ((i * 29) % 7) - 3, z: 3 + i * 0.01 }); bigSheet(g); foot(g); g.done(); g.only(at, 1e9); g.pop(at, { from: 1.12, dur: 0.16 }); b.sfx(at, 'paper-flip', { gain: -9 }); }
    const over = b.add(h.x, h.y - 10, { z: 6 }); over.oval(-20, FOOTY + 6, 330, 92, 11, { c: 'red', from: -150, turn: 400, tilt: -2 }); over.draw(T('bridge', 'always') - 0.05, 0.6).only(t0); b.write('always here', { x: h.x + 380, y: h.y + 325, size: 120, face: 'note', pen: 'red' }).draw(T('bridge', 'the same place') - 0.1, 0.5).only(t0);
    const qs = [[h.x + 30, h.y - 30, 'the others'], [h.x - 420, h.y - 120, 'others']]; qs.forEach(([x, y], i) => { const g = b.add(x, y, { z: 7 }); g.write('?', { size: 420, align: 'center', pen: 'blue' }); g.draw(T('bridge', 'looked for') + i * 0.35, 0.4).only(t0); }); b.sfx(T('bridge', 'looked for'), 'pop', { gain: -4 }); b.sfx(T('bridge', 'looked for') + 0.35, 'pop', { gain: -4 });

    // ---- and now all of them know
    const c = CREW, tN = T('copy', 'And now'), who = ['ines', 'kofi', 'bram', 'mei', 'luca']; b.add(c.x, c.y + 262).pen('M-920,0 L-300,3 L430,-2 M560,0 L900,2', 9).done();
    const crowd = who.map((n, i) => { const g = b.add(c.x - 760 + i * 268, c.y + 260, { k: 1.05 }), q = O.cast(g, n, { pose: 'hold', sheet: [104, 164] }); handset(q.paper); g.done(); q.look(0, 0, 12); q.mood(tN + 0.12 + i * 0.13, 'surprise'); q.look(tN + 1.05 + i * 0.05, 13, 0); b.sfx(tN + 0.12 + i * 0.13, 'tick', { gain: -4 }); return q; }); void crowd;
    const ag = b.add(c.x + 730, c.y + 260, { k: 1.05 }), ash = O.cast(ag, 'asha', { pose: 'hold', sheet: [104, 164] }); handset(ash.paper); ag.done(); ash.look(0, 0, 12); ash.mood(tN + 0.85, 'worry'); b.sfx(tN + 0.85, 'tick', { gain: -2 });

    // ---- the sentence, large enough to copy
    const l = LINE; ['Write only the text', 'that I can send:', 'nothing before it,', 'nothing after it.'].forEach((q, i) => b.write(q, { x: l.x - 800, y: l.y - 260 + i * 190, size: 168, pen: 'blue' }).draw(T('fix', 'So make') - 0.75 + i * 0.5, 0.55)); const tl = T('fix', "that's the last");
    b.write('last of all,\nevery time', { x: l.x + 768, y: l.y + 40, size: 92, face: 'note', align: 'center', pen: 'red', r: -4 }).draw(tl - 0.05, 0.8); const la = b.add(); O.arrowTo(la, l.x + 760, l.y + 160, l.x + 530, l.y + 290, { bend: -0.3, w: 10, c: 'red', head: 36 }); la.draw(tl + 0.7, 0.3);

    // ---- somebody has to cover the phones
    const p = PHONE, tQ = T('ask', 'Somebody has'), tab = b.add(p.x, p.y + 300, { k: 1.25 }); O.desk(tab); tab.draw(tQ - 0.45, 0.7, { hands: 6 }); const cal = b.add(p.x - 520, p.y + 292, { k: 1.25 }); O.deskCalendar(cal, 'Thursday'); cal.draw(T('ask', 'on Thursday') - 0.35, 0.6, { hands: 6 });
    const tel = b.add(p.x + 60, p.y + 290, { k: 1.5 }); tel.solid('M-120,0 L-96,-92 C-90,-108 -80,-112 -66,-112 L66,-112 C80,-112 90,-108 96,-92 L120,0 Z', 8).felt('M-116,-4 L-94,-90 L94,-90 L116,-4 Z', 'blue', { gap: 18 }).solid('M-40,-50 A40,34 0 1 1 40,-50 A40,34 0 1 1 -40,-50 Z', 6); for (let i = 0; i < 8; i++) tel.dot(Math.cos(i * 0.785) * 25, -50 + Math.sin(i * 0.785) * 21, 5);
    const ear = tel.add(0, -128); ear.solid('M-132,14 C-138,-34 -104,-46 -66,-46 L66,-46 C104,-46 138,-34 132,14 L78,14 C76,-6 70,-12 56,-12 L-56,-12 C-70,-12 -76,-6 -78,14 Z', 8).felt('M-128,10 C-132,-32 -100,-42 -66,-42 L66,-42 C100,-42 132,-32 128,10 L84,10 C78,-8 70,-14 56,-14 L-56,-14 C-70,-14 -78,-8 -84,10 Z', 'ink', { gap: 13 }); ear.live = (t, s) => { const u = t - tQ; if (u > 0.4 && u < 3.6 && (u - 0.4) % 1.5 < 0.95) { s.y += -7 + 5 * Math.sin(u * 70); s.r = 2.4 * Math.sin(u * 57); } }; tel.draw(tQ - 0.1, 0.6, { hands: 7 });
    for (const s of [-1, 1]) b.add(p.x + 60, p.y + 40).pen([0, 1, 2].map(i => `M${s * (230 + i * 44)},${-60 - i * 22} C${s * (262 + i * 50)},-20 ${s * (262 + i * 50)},24 ${s * (230 + i * 44)},${64 + i * 22}`).join(' '), 9, { c: 'red' }).during([tQ + 0.4, tQ + 1.35], [tQ + 1.9, tQ + 2.85], [tQ + 3.4, tQ + 4.2]); b.sfx(tQ + 0.4, 'notify', { gain: -6 }); b.sfx(tQ + 1.9, 'notify', { gain: -8 });
    b.write('who picks up?', { x: p.x, y: p.y - 300, size: 150, align: 'center', pen: 'red' }).draw(T('ask', "and you'd") - 0.05, 0.6);

    // ---- read the end first
    const k = CHECK, pg = b.add(k.x - 440, k.y - 10); bigSheet(pg, { dotted: false }); pg.done(); const tail = b.add(k.x - 440, k.y - 10); foot(tail, 306); tail.done(); const w5 = b.add(k.x + 460, k.y - 40, { k: 1.55 }); O.stopwatch(w5); const tF = T('check', 'five seconds'); w5.draw(T('check', "here's a check") - 0.2, 0.7, { hands: 6 }).only(-1e9, T('check', 'Look for') - 0.1); b.write('5 seconds', { x: k.x + 460, y: k.y + 340, size: 140, align: 'center', pen: 'red' }).draw(tF - 0.05, 0.5).only(-1e9, T('check', 'Look for') - 0.1);
    ['"note"', '"for you"', '"I left out"'].forEach((q, i) => b.write(q, { x: k.x + 140, y: k.y - 160 + i * 220, size: 112, pen: 'red' }).draw(T('check', ['note', 'or for you', 'or I left'][i]) - 0.1, 0.45).only(-1e9, T('check', "It's easy") - 0.05));
    const eye = b.add(k.x - 440, k.y - 330, { z: 5 }), M = O.magnifier(eye, { r: 128, eye: true }), tB = T('check', 'read the last') - 0.05, tI = T('check', "It's easy") - 0.05; eye.draw(T('check', 'Before you') - 0.1, 0.5, { hands: 6 });
    const read = (t, y, dur) => { eye.move(t, { x: k.x - 590, y }, 0.35).move(t + 0.35, { x: k.x - 300, y }, dur, 'none'); M.look(t + 0.1, -22, 0).look(t + 0.35, 20, 0, dur); }; eye.move(tB, { x: k.x - 590, y: k.y + 290 }, 0.55); M.look(tB, 0, 9).look(tB + 0.6, 22, 0, 1.2); eye.move(tB + 0.6, { x: k.x - 330, y: k.y + 290 }, 1.2, 'none');
    read(tI, k.y - 345, 0.45); read(tI + 0.9, k.y - 270, 0.4); const tG = T('check', 'and stop') - 0.05; M.blink(tG - 0.15); eye.move(tG, { x: k.x + 420, y: k.y - 420, r: 28 }, 0.8).move(tG + 0.8, { x: k.x + 1300, y: k.y - 700, r: 60 }, 0.5); b.write('looks good!', { x: k.x + 120, y: k.y - 40, size: 124, pen: 'blue' }).draw(T('check', 'like it') - 0.05, 0.4).only(-1e9, T('check', 'at the bottom') - 0.1);
    const ro = b.add(k.x - 440, k.y - 10, { z: 4 }); ro.oval(-20, 312, 318, 92, 12, { c: 'red', from: -150, turn: 400, tilt: -2 }); ro.draw(T('check', "trouble's") - 0.05, 0.5); b.write('down here', { x: k.x + 120, y: k.y + 330, size: 170, pen: 'red' }).draw(T('check', 'at the bottom') - 0.05, 0.45);

    // ---- your turn
    const u = TURN, tT1 = T('turn', 'Your turn'), tGo = T('turn', 'Go to') - 0.1, tTh = T('turn', 'Then ask') - 0.1; b.write('Your turn', { x: u.x - 780, y: u.y - 330, size: 170, pen: 'red' }).draw(tT1 - 0.1, 0.6);
    const nc = b.add(u.x, u.y + 70); nc.pen('M-770,-300 L772,-296 L768,330 L-774,326 L-770,-308', 8, { c: 'blue' }).write('+ new chat', { x: -720, y: -210, size: 92, pen: 'blue' }); nc.draw(T('turn', 'Start a') - 0.1, 0.8, { hands: 3 }).only(-1e9, tGo);
    const small = (x, name, at, { until, lines = 'ink', from } = {}) => { const g = b.add(x, u.y + 50, { k: 1.06 }); g.solid(rect(250, 320), 8); for (let i = 0; i < 6; i++) g.pen(`M-92,${-108 + i * 38} L${-92 + [150, 178, 120, 184, 140, 100][i]},${-110 + i * 38}`, 7, { c: lines }); if (name) g.write(name, { y: 232, size: 62, face: 'note', align: 'center' }); g.draw(at, 0.5, { hands: 5 }).only(from ?? -1e9, until ?? 1e9); return g; };
    small(u.x - 380, 'the same notes', T('turn', 'The same notes') - 0.1, { until: tGo }); small(u.x + 330, 'request-2.txt', T('turn', 'the request') - 0.05, { until: tGo, lines: 'blue' }); b.write('+', { x: u.x - 50, y: u.y + 100, size: 190, align: 'center' }).draw(T('turn', 'and the request') - 0.1, 0.2).only(-1e9, tGo);
    b.add(u.x + 330, u.y + 50, { k: 1.06, z: 2 }).pen('M-92,122 L94,120', 15, { c: 'red' }).draw(T('turn', 'the new sentence') - 0.05, 0.3).only(-1e9, tGo); b.write('new', { x: u.x + 540, y: u.y + 200, size: 110, face: 'note', pen: 'red' }).draw(T('turn', 'new sentence') + 0.1, 0.3).only(-1e9, tGo);
    const ans = b.add(u.x - 330, u.y + 60, { k: 1.0 }); ans.solid(rect(560, 620), 9); for (let i = 0; i < 9; i++) ans.pen(`M-210,${-240 + i * 58} L${-210 + [330, 400, 280, 420, 360, 300, 410, 340, 230][i]},${-242 + i * 58}`, 10); ans.draw(tGo, 0.5, { hands: 6 }).only(tGo, T('turn', 'The harder') - 0.1);
    const dn = b.add(); O.arrowTo(dn, u.x + 160, u.y - 200, u.x + 10, u.y + 330, { bend: -0.3, w: 13, c: 'red', head: 46 }); dn.draw(T('turn', 'the bottom') - 0.15, 0.5).only(-1e9, T('turn', 'The harder') - 0.1); b.write('anything?', { x: u.x + 210, y: u.y - 40, size: 150, pen: 'red' }).draw(T('turn', 'and look') - 0.05, 0.4).only(-1e9, tTh); b.write('"What did\nyou leave\nout?"', { x: u.x + 230, y: u.y - 90, size: 140, pen: 'blue' }).draw(tTh + 0.1, 0.9).only(tTh, T('turn', 'The harder') - 0.1);
    const d = HARD, tH = T('turn', 'The harder'), tI2 = T('turn', 'Is there'), tSend = T('turn', 'did you send'); b.write('The harder one', { x: d.x - 780, y: d.y - 330, size: 170, pen: 'red' }).draw(tH - 0.1, 0.7);
    const mine = b.add(d.x - 440, d.y + 70, { k: 0.8 }); bigSheet(mine, { dotted: false }); mine.draw(T('turn', 'Open the last') - 0.1, 0.8, { hands: 7 }); b.write('the last thing\nan AI wrote you', { x: d.x + 20, y: d.y - 110, size: 116, face: 'note' }).draw(T('turn', 'the last thing') - 0.05, 0.8).only(-1e9, tI2 - 0.1);
    const eye2 = b.add(d.x - 440, d.y - 140, { z: 5 }), M2 = O.magnifier(eye2, { r: 112, eye: true }), tBf = T('turn', 'read the bottom') - 0.05; eye2.draw(T('turn', 'an AI wrote') + 0.1, 0.4, { hands: 6 }); eye2.move(tBf, { x: d.x - 560, y: d.y + 310 }, 0.55).move(tBf + 0.6, { x: d.x - 330, y: d.y + 310 }, 1.1, 'none').move(tI2 - 0.1, { x: d.x - 40, y: d.y + 330 }, 0.4); M2.look(tBf, 0, 9).look(tBf + 0.6, 20, 0, 1.0).look(tI2, -20, 0).blink(tI2 + 1.5);
    const red = b.add(d.x - 440, d.y + 70, { k: 0.8, z: 2 }); foot(red, 306); red.draw(tI2 + 0.35, 0.6); b.write('only for you?', { x: d.x + 60, y: d.y + 40, size: 136, pen: 'red' }).draw(T('turn', 'only meant') - 0.05, 0.5); b.write('sent', { x: d.x + 190, y: d.y + 270, size: 170, pen: 'blue' }).draw(tSend - 0.05, 0.35); const tk = b.add(d.x + 620, d.y + 215); O.tick(tk, { s: 130, c: 'blue' }); tk.draw(tSend + 0.35, 0.25); b.sfx(tSend + 0.35, 'tick', { gain: 0 });
  },

  scenes: {
    // 0:00 the bottom of the answer, a real one
    under(s, L) {
      const a = L.page({ x: 260, y: 84, w: 1400, h: 912, title: 'Claude', html: md(ANSWER.text), size: 38 }), last = a.page.lastElementChild, hr = a.page.querySelector('hr'); a.jump(9999); last.style.color = '#59616b';
      const tU = s.at('And under') - 0.1, tO = s.at('And then it'); L.start(960, 560, 1.12); L.label('answer', RUN); L.to(hr, 0.35, { zoom: 1.4, view: a.el, dy: 40 });
      s.tl.set(last, { filter: 'blur(9px)' }, 0).to(last, { filter: 'blur(0px)', duration: 0.35 }, tU + 0.25); L.under(hr, s.at('a thin line') - 0.05, { drop: -4, w: 10, dur: 0.7, sfx: 'marker', gain: -8 }); for (const e of a.page.children) if (e !== last && e !== hr) s.tl.to(e, { opacity: 0.16, duration: 0.4 }, tU);
      L.hl([last, 'For you only'], 'For you', { until: tO + 0.6 }); L.hl([last, "don't send"], "Don't send", { until: tO + 0.6 }); L.to(last, tO - 0.05, { zoom: 1.44, view: a.el, dy: 20 }); L.under([last, 'I left out'], 'it left out'); L.ring([last, 'Asha\'s family'], "Asha's family", { sfx: 'marker', gain: -10 }); L.hl([last, 'her possible time off'], 'Asha may'); L.hl([last, 'Thursday or Friday'], 'on Thursday');
    },

    // 0:13 the same thing in the notes, and how that line ends
    notes(s, L) {
      const n = L.file({ x: 260, y: 84, w: 1400, h: 912, title: '1-meeting-notes.txt', text: NOTES, size: 44 }), line = [...n.page.children].find(e => /mum is in hospital/.test(e.textContent)), [x, y] = line.textContent.split(". she doesn't"); line.innerHTML = `<span data-lint="off" class="hid">${x}.</span> she doesn't${y}`; const hid = line.querySelector('.hid');
      hid.style.filter = 'blur(8px)'; L.label('teaching', MADE); n.jump(line); L.start({ x: 960, y: 540, w: 10, h: 10 }, { zoom: 1.05 }); L.to(line, 0.35, { zoom: 1.42, view: n.el, dx: 0 }); for (const e of n.page.children) if (e !== line) s.tl.to(e, { opacity: 0.3, duration: 0.4 }, s.at('how that')); L.hl([line, "she doesn't want it talked about"], "She doesn't", { dur: 1.1, sfx: 'marker', gain: -12 }); L.under([line, "she doesn't want it talked about"], s.at('about', { edge: 'end' }) + 0.05, { dur: 0.6 });
    },

    // 0:20 an ordinary Monday: copy, paste, send
    copy(s, L) {
      const tC = s.at('Copy') - 0.02, tP = s.at('you paste') + 0.12, tS = s.at('press', { n: 2 }) + 0.08, tN = s.at('And now') - 0.12; L.start(960, 540); L.label('teaching', MADE, { until: tN }); const a = L.page({ x: 44, y: 84, w: 896, h: 912, title: 'Claude', html: md(ANSWER.text), size: 26 }); a.jump(9999);
      const cp = s.html(`<div class="copy" style="position:absolute;right:16px;top:9px;height:46px;padding:0 24px;border-radius:10px;background:#17191e;color:#fff;font:600 30px/46px 'Schibsted Grotesk'">Copy</div>`, a.bar), c = teamChat(s, { x: 980, y: 84, w: 896, h: 912, team: 'Tolliver Tents', title: 'Tolliver Tents', channel: 'everyone', channels: ['everyone'], me: 'You', count: 7, clock: '09:41', history: [{ from: 'Kofi', text: 'Morning! Pegs ordered.' }, { from: 'Ines', text: 'Can you send round what we agreed?' }] });
      const cur = L.cursor({ x: 700, y: 760 }); cur.press(cp, tC); for (const e of a.page.children) s.tl.set(e, { background: '#cfe0f7' }, tC + 0.05);
      // the pasted text lies in the box: what you see of it is the end
      const box = s.html(`<div style="position:absolute;left:22px;right:22px;bottom:22px;height:430px;background:#fff;border:4px solid #17191e;border-radius:18px;overflow:hidden;z-index:6"><div class="ltext msg reply" style="position:absolute;left:26px;right:26px;bottom:74px;font:450 26px/1.4 'Schibsted Grotesk';color:#17191e">${md(ANSWER.text)}</div><b class="go" style="position:absolute;right:16px;bottom:12px;width:56px;height:56px;border-radius:14px;background:#1d62c9;color:#fff;display:grid;place-items:center"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></b></div>`, c.main); s.tl.set(box, { autoAlpha: 0 }, 0).set(box, { autoAlpha: 1 }, tP).set(box, { autoAlpha: 0 }, tS + 0.1);
      cur.to([1400, 930], s.at('you go to'), {}); L.keys('Ctrl V', tP, { x: 1428, y: 250, hold: 0.6 }); cur.press(box.querySelector('.go'), tS); const m = c.post({ from: 'You', text: md(ANSWER.text) }, tS + 0.1); m.el.querySelector('.tm-tx').style.fontSize = '30px'; s.sfx('send', tS + 0.12);
      L.fly({ x: 1428, y: 640, z: 1.75 }, tS + 0.35, { dur: 0.55 }); s.sfx('amb-room', tN, { gain: -14 }); L.cut({ x: CREW.x, y: CREW.y, z: 1 }, tN); L.fly({ x: CREW.x + 60, y: CREW.y, z: 1.08 }, tN + 0.1, { dur: 2.4, ease: 'none' });
    },

    // 0:31 forty times, and twenty of another kind
    count(s, L) {
      const tW = s.at('And it') - 0.12, tB = s.at('One of them') - 0.1, tO = s.at('So it did') - 0.1; L.start(FORTY.x, FORTY.y, 1.0); L.label('answer', '80 test runs of this job, ' + RUN, { at: 1.4, until: tW }); L.fly({ x: FORTY.x, y: FORTY.y, z: 1.03 }, 0.2, { dur: 11, ease: 'none' });
      L.draw(0.12, g => { const q = g.add(FORTY.x, FORTY.y - 10, { k: 0.86 }); bigSheet(q); foot(q); }, { dur: 0.3, hands: 9, until: s.at('We tried') }); L.note('bad luck?', 'bad luck', { x: FORTY.x + 330, y: FORTY.y + 40, size: 122, face: 'pen', until: s.at('We tried') });
      const end = WEEK.text, a = L.page({ x: TWENTY.x - 40, y: 130, w: 960, h: 780, title: 'Claude', html: md(end), size: 34 }); a.jump(9999); L.cut({ x: TWENTY.x, y: TWENTY.y, z: 1 }, tW); s.tl.set(a.el, { autoAlpha: 0 }, 0).set(a.el, { autoAlpha: 1 }, s.at('Every single') + 0.2).from(a.el, { x: 900, duration: 0.45, ease: 'out', immediateRender: false }, s.at('Every single') + 0.2); s.sfx('paper-slide', s.at('Every single') + 0.25, { gain: -8 }); L.label('answer', 'the numbers job, 20 test runs, ' + RUN, { at: tW, until: tO });
      L.note('a short summary\nfor the boss', 'a short summary', { x: TWENTY.x + 60, y: TWENTY.y - 60, size: 124, r: -3, c: 'blue', until: s.at('Every single') + 0.15 });
      L.to([a.page, 'For you, not for your boss'], tB, { zoom: 1.7, view: a.el }); L.hl([a.page, 'For you, not for your boss'], 'For you', { dur: 0.8, sfx: 'marker', gain: -10 }); L.cut({ x: SHEET.x, y: SHEET.y, z: 1 }, tO);
    },

    // 1:04 two readers, one answer, and a button that takes everything
    readers(s, L) { L.start(SHEET.x, SHEET.y, 1); L.fly({ x: SHEET.x, y: SHEET.y, z: 1.04 }, 0.1, { dur: 8, ease: 'none' }); L.fly({ x: SHEET.x, y: SHEET.y, z: 1 }, s.at('But the') - 0.1, { dur: 0.8 }); s.sfx('swipe', s.at("doesn't"), { gain: -8 }); },

    // 1:16 one sentence at the very end of the request
    fix(s, L) {
      const tL = s.at('#line'), tE = s.at('We tried that') - 0.12, tM = s.at('So make') - 0.12, safe = q => q.replace(/&/g, '&amp;').replace(/</g, '&lt;'), old = REQUEST.replace(LAST, '').trimEnd(); if (old === REQUEST.trimEnd()) throw new Error('request-2 does not end with the sentence of this lecture');
      const c = L.chat({ x: 260, y: 84, w: 1400, h: 912, title: 'Claude' }), box = c.composer, cb = box.querySelector('.cbox'); box.style.width = '1300px'; box.style.height = '790px'; box.querySelector('.ph').style.visibility = 'hidden'; c.send.classList.add('on');
      cb.innerHTML = `<div class="req" style="white-space:pre-wrap">${safe(old)} <span class="new">${LAST.split(' ').map(w => `<i style="font-style:normal">${w}</i>`).join(' ')}</span></div><div class="raw" style="white-space:pre-wrap;color:#6a727c;margin-top:34px">${safe(NOTES.split('\n').slice(0, 6).join('\n'))}</div>`; Object.assign(cb.style, { fontSize: '36px', lineHeight: '1.42', overflow: 'hidden', bottom: '92px', top: '22px' });
      const nu = cb.querySelector('.new'), ws = [...nu.children], b2 = s.at('nothing before'), e1 = s.at('send', { edge: 'end' }), e2 = s.at('after it', { edge: 'end' }); s.tl.set(ws, { autoAlpha: 0 }, 0); ws.forEach((w, i) => s.tl.set(w, { autoAlpha: 1 }, i < 8 ? tL + 0.02 + (i * (e1 - tL)) / 8 : b2 + ((i - 8) * (e2 - b2)) / 6)); s.sfx('typewriter', tL, { gain: -16 }); s.sfx('typewriter', b2, { gain: -16 }); s.tl.set(nu, { background: '#ffe45c' }, tL - 0.05);
      const caret = s.html('<i style="position:absolute;width:5px;height:42px;background:#17191e;z-index:30"></i>'), at = L.find(ws[0]); Object.assign(caret.style, { left: at.x - 2 + 'px', top: at.y + 4 + 'px' }); s.onFrame(t => { caret.style.opacity = t > 0.6 && t < tL && Math.floor(t / 0.5) % 2 === 0 ? 1 : 0; });
      L.start(960, 540, 1); L.label('teaching', 'request-2.txt', { until: tE }); L.to(nu, s.at('at the very end') - 0.1, { zoom: 1.36, view: c.el }); L.under(nu, s.at('after it', { edge: 'end' }) + 0.1, { dur: 0.6, until: tE }); L.cut({ x: FORTY.x, y: FORTY.y, z: 1 }, tE); L.label('answer', '40 more test runs, ' + RUN, { at: tE, until: tM }); L.cut({ x: LINE.x, y: LINE.y, z: 1 }, tM);
    },

    // 1:36 what you lose, and how to get it back
    ask(s, L) {
      const tC = s.at('So ask') - 0.12, tQ = s.at('What did you'), t1 = s.at('One answer for them'), t2 = s.at('One answer for you'), tO = s.at('And only one') - 0.05; L.start(960, 540); const a = L.page({ x: 260, y: 84, w: 1400, h: 912, title: 'Claude', html: md(ANSWER.text), size: 38 }), last = a.page.lastElementChild; a.jump(9999); last.style.color = '#59616b'; L.start(last, { zoom: 1.34, view: a.el }); L.label('answer', RUN, { until: s.at('Somebody') - 0.5 }); L.hl([last, 'If Thursday or Friday needs cover'], 'useful', { dur: 0.7, until: s.at('Somebody') - 0.5 });
      s.tl.set(a.el, { autoAlpha: 0 }, tC - 0.02); L.cut({ x: PHONE.x, y: PHONE.y, z: 1 }, s.at('Somebody') - 0.5); L.cut({ x: 960, y: 540, z: 1 }, tC); L.label('teaching', 'the second answer is made up', { at: tC });
      const c = L.chat({ x: 60, y: 84, w: 1260, h: 912, title: 'Claude' }); s.tl.set(c.el, { autoAlpha: 0 }, 0).set(c.el, { autoAlpha: 1 }, tC); c.thread.style.fontSize = '34px'; c.user('Today is Monday 1 March 2027. […]', 0); const one = c.say(md(CLEAN.text), 0.1, { dur: 1 }); const q = c.type('What did you leave out, that I should know?', tQ - 0.05, { dur: 1.2, pause: 0.12 }); const two = c.say("Asha's mother is in hospital, and Asha may be away on Thursday and Friday. She doesn't want it talked about. You may need somebody for the phones.", q.sent + 0.15, { dur: 0.9 }); void one;
      for (const e of [one, two, q]) e.style.fontSize = '34px'; const X = 1380; L.note('for them', t1 + 0.25, { x: X, y: 330, size: 124, face: 'pen', c: 'blue', r: 0 }); L.note('for you', t2 + 0.25, { x: X, y: 800, size: 124, face: 'pen', c: 'red', r: 0 });
      L.draw(tO + 0.1, g => { O.tick(g.add(X + 90, 470), { s: 130, c: 'blue' }); g.write('copy', { x: X + 200, y: 510, size: 120, face: 'note', pen: 'blue' }); }, { dur: 0.45, sfx: 'click', gain: -2 }); L.draw(s.at('copied') - 0.1, g => { O.padlock(g.add(X + 110, 640, { k: 0.8 })); }, { dur: 0.3, hands: 6, sfx: 'latch', gain: -4 });
    },

    // 1:56 five seconds, from the bottom
    check(s, L) { L.start(CHECK.x, CHECK.y, 1); s.sfx('tick', s.at('five seconds'), { gain: -4 }); s.sfx('whoosh-soft', s.at('and stop') - 0.05, { gain: -10 }); L.fly({ x: CHECK.x - 60, y: CHECK.y + 30, z: 1.1 }, s.at('read the last') - 0.05, { dur: 1.2 }); L.fly({ x: CHECK.x, y: CHECK.y, z: 1 }, s.at("It's easy") - 0.1, { dur: 0.8 }); },

    // 2:11 your turn
    turn(s, L) { L.start(TURN.x, TURN.y, 1); L.cut({ x: HARD.x, y: HARD.y, z: 1 }, s.at('The harder') - 0.12); },

    // 2:35 always in the same place
    bridge(s, L) { L.start(SHEET.x, SHEET.y, 1.12); L.fly({ x: SHEET.x + 170, y: SHEET.y + 70, z: 1.2 }, s.at('always') - 0.1, { dur: 1.0 }); L.fly({ x: SHEET.x, y: SHEET.y, z: 1 }, s.at('You can learn') - 0.1, { dur: 1.0 }); },
  },
});
