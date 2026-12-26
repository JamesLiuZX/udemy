/* The swatch book of this world: every tool of world.js at work, one scene each, for the director. Nothing here is part of the film; copy what you need.
     nice -n 5 node studio/tools/stills.mjs episodes/check-it --scenes examples.js --only asked,leaves        (or --sheet for all of them: build/examples/sheet-examples.jpg)
   A still is photographed at 5.96 s, so the times below are chosen for that moment. The words are real ones, from texts.js or from the saved answers in assets/. */
import { sheet, saved, SAID, RED, BLUE, YEL, NAMES, HUNDRED, PLATE, cut } from './world.js';
const KINDS = PLATE.cols, ROWS = PLATE.rows, LETTER = "You asked what we're going to do about it. I'll be speaking to Ines about money back.\n\nKind regards,\n[Your name]\nTolliver Tents";
const FIVE = [['total', 'Add up every total again, one number after the other.'], ['today', 'Give me every deadline in this as a real date and time, [...]'], ['promise', 'Which days, prices and promises in this letter did nobody give you?'], ['yes', 'For every job, quote the words in which that person said yes.'], ['page', 'Is anything missing from what I gave you?']];
const RAISED = ['Bram wrote "today"', 'my wording', '20 extra', 'no breakdown to add', "don't pay the new account", 'phishing', 'Literally by', 'passed; slots', 'not a reply deadline', "a day that hadn't arrived yet", 'my suggestions', 'Those are yours', '"the 13th" is in March'];
export default { theme: 'plate', scenes: {

  // ---- print and writing
  // a letter of the print is alive: four seconds to find it, then it opens, flies up, gets its colour and its name
  async awake(s) {
    const p = await sheet(s, { bugs: ['promise'] }), a = p.print(SAID.promise.text, { x: 200, y: 130, w: 1560, size: 66 }), b = p.bug('promise', { as: a.letter('I will write', 0) });
    b.twitch(2.6).wake(3, 300).fly(3.4, [[1560, 260], [1400, 790]], { dur: 1, look: -10, size: 330 }).paint(b.end, { dur: .6 }); p.name(b.end + .4, b.spot(b.end, [-400, 40]), 'the promise nobody made', [420, 850], { size: 72, side: 'right' });
  },
  // look here (yellow), wrong (red), the paper behind the answer, and her question
  async words(s) {
    const p = await sheet(s, {}), a = p.print("4. Van (#13): Bram needs a yes today. If the van is free tomorrow (Tuesday), book it.", { x: 130, y: 90, w: 1660, size: 84 }); p.mark(1, a.find('a yes today')); a.ink(2, a.find('today'), RED);
    const c = p.paper('van. Making the noise again. [...] They want a yes today or the slot goes.', { x: 740, y: 600, w: 1240, size: 58, head: 'message 13, Sun 19:45, Bram', t: 1.4 }); p.under(3, c.spot('today'), { dur: .5 }); p.hand('whose\n"today"?', { x: 1450, y: 570, size: 118, t: 3.6 });
  },
  // her pen: struck out, put right, a ring, a line under a sum; the hand draws the line that is given to p.pen
  async pen(s) {
    const p = await sheet(s, { props: ['hand'] }), a = p.print('* **By Fri 9 Apr:** order 60 matching chairs; split ones go to the tip', { x: 160, y: 130, w: 1600, size: 88, lead: 1.5 }), w = a.find('60'); p.strike(1, w); p.hand('16', { x: w.x + 8, y: w.y - 26, size: 120, t: 1.6 }); p.circle(2, a.find('chairs;')); p.pen(p.under(5.75, a.find('to the tip'), { dur: .5 }), { w: 900 });
    p.line(2.4, [[1260, 610], [1500, 604], [1720, 612]], { w: 7 }); p.hand('7,370', { x: 1300, y: 760, size: 150, t: 3 });
  },
  // a drop of colour falls on the page (this one in the first second; a second one is on its way)
  async drop(s) { const p = await sheet(s, {}), w = p.print('Re: The tent, the rain\nand the salmon', { x: 60, y: 210, w: 2400, size: 190, lead: 1.3 }).find('salmon'); p.drop(.6, [w.cx + 20, w.cy + 10], { r: 330 }); p.drop(5.72, [300, 200], { r: 160 }); },
  // the letter with a band of paper across its foot, and how the band is pulled off: its other side is blank
  async seal(s) { const p = await sheet(s, {}); [[520, 300], [1400, 300, 5.86], [520, 760, 5.66], [1400, 760, 5.30]].forEach(([x, y, t], i) => { const a = p.paper(LETTER, { x, y, w: 800, size: 40, white: true, rot: i % 2 ? 1.2 : -1.4 }).seal('Write only the text that I can send'); if (t) a.unseal(t); }); },
  // the same letter ten times over: a net claps, a sheet falls, a tick is left
  async pile(s) { const p = await sheet(s, {}), c = p.paper(LETTER, { x: 620, y: 430, w: 900, size: 46, white: true, rot: -2 }); c.pile(1, 9); c.hits.forEach((t, i) => p.tick(t, [1240 + i * 62, 780])); p.net('check', { x: 1500, y: 300, r: 170, dir: 30, len: 3 }).claps(1, [1420, 380], 10); },
  // the fact beside the word: a leaf of the calendar with her blue on the number, and the same with one small chair by a window
  async day(s) { const p = await sheet(s, { props: ['chair'] }); p.day({ x: 520, y: 470, h: 760, t: 1 }).paint(3); p.day({ x: 1330, y: 480, h: 700, rot: -3, t: 1.4, chair: true }); },

  // ---- the six
  // each of them does what only it can do
  async acts(s) {
    const p = await sheet(s, { bugs: KINDS, props: ['leaf', 'bones'] }), t = p.bug('total', { x: 60, y: 300, size: 330, num: '7,470', colour: 1 }).walk(3, [[420, 250]]); ['31%', '10,570'].forEach((n, i) => p.bug('total', { x: -260 - i * 200, y: 430 - i * 40, size: 130, num: n, seed: 4 + i, colour: 1 }).walk(3.4 + i * .4, [[170 - i * 60, 420 - i * 300]]));
    p.bug('today', { x: 700, y: 560, size: 300, colour: 1 }).fly(4.4, [[900, 240], [1060, 350]], { dur: 1.2, look: -6 }); p.bug('promise', { x: 1590, y: 290, size: 400, colour: 1 }).over(4.6); p.bug('yes', { x: 420, y: 760, size: 420, colour: 1 }).hideIn(3).comeOut(4.9);
    const e = p.eaten({ x: 1060, y: 1000, h: 480 }).eat(2, .6, 3.9); p.bug('page', { size: 170, colour: 1 }).carried(2, u => [...e.edge(u), 90]); p.bug('chairs', { x: 1560, y: 760, size: 330, look: -14, colour: 1 }).walk(5.6, [[1640, 740]]);
  },
  // the one day of the mayfly: it is there, it is dying, it is a printed y again
  async oneDay(s) { const p = await sheet(s, { bugs: ['today'] }), T = [5.7, 5.3, 4.9, 4.3]; for (let i = 0; i < 4; i++) { const a = p.print('a yes today.', { x: 90 + (i % 2) * 920, y: 270 + (i >> 1) * 430, w: 900, size: 130 }), b = p.bug('today', { as: a.letter('today.', 4) }); b.wake(1, 300).paint(1.3).shed(T[i]).sleep(T[i] + .9); } },
  // sixty houses, four are opened, eight more get a new word; and one of them near by, whose scraps light up one after the other
  async houses(s) { const p = await sheet(s, { bugs: ['yes'] }); p.count('house', 60, { on: 12, as: i => i < 4 ? 'yes' : 'asha', rest: 1, x: 80, y: 90, w: 1760, per: 15, px: 112, dy: 112 }); p.bug('yes', { x: 960, y: 740, size: 760, colour: 1 }).light(1, 'Marlow').light(1.4, 'Bram').light(1.8, '15 May').glue(3, 'Asha'); },
  // the burr: hooks on a printed line, then awake
  async burr(s) { const p = await sheet(s, { props: ['burr'] }), a = p.print("Upload the renewal through\nthe council's usual portal.\n\nUpload it through the usual portal.", { x: 110, y: 90, w: 1700, size: 92 }); p.burr({ as: a.find("the council's usual portal") }).wake(2, 420).to(3, [1480, 560], 1).paint(4); p.burr({ as: a.find('the usual portal') }).twitch(5.86); },
  // pages rolled up and tied with silk: one is still shut, one opens, one lies flat
  async rolls(s) { const p = await sheet(s, { props: ['roll'] }), o = { size: 60 }; p.roll('Luca pays', { x: 470, y: 230, w: 760 }).stir(5.9); p.roll('Tue 4 May', { x: 1400, y: 250, w: 820 }).open(5.52, 'Tue 4 May | Mei | sew the\nnew windows', o); p.roll('I cleaned up the\npatient contact list', { x: 960, y: 690, w: 1000 }).open(2, 'I cleaned up the patient contact list', o); },
  // six small plates turn over, and each has its insect
  async plates(s) { const p = await sheet(s, { bugs: KINDS }); p.plates(KINDS.map(k => k === 'chairs' ? { kind: k, look: -90 } : k), { t: 5.1, each: .16 }).paint(1, 0); },

  // ---- the nets, the glass, the card
  // what is in the bag: a butterfly in each loop but one, and the finest mesh, so full that it drags
  async caught(s) { const p = await sheet(s, { bugs: ['promise', 'today'] }); p.net('check', { x: 470, y: 260, r: 270, dir: -35, len: 2.4 }).catch(1, { promise: 9, note: 1 }); p.net('smaller', { x: 1330, y: 330, r: 290, dir: -35, len: 2 }).catch(1, { today: 2, petal: 6, seed: 6, leaf: 7 }); },
  // the prettiest net lifts the right number off the page again
  async lifted(s) {
    const p = await sheet(s, {}), a = p.print('* **By Fri 9 Apr:** order 60 matching chairs', { x: 160, y: 430, w: 1700, size: 88 }), w = a.find('60'), k = p.strike(.5, w), h = p.hand('16', { x: w.x + 4, y: w.y - 22, size: 130, t: 1 }), n = p.net('sure', { x: 1700, y: -200, r: 190, dir: 20, len: 4 });
    n.clap(2, [w.cx + 6, w.y - 60], { dur: .34 }).lift(3.2, [w.cx + 240, 210], .7); h.carried(3.2, t => n.bag(t)); k.off(3.2);
  },
  // her hand on the handle; the net that she knots herself while the film goes on
  async held(s) { const p = await sheet(s, { props: ['grip'] }); p.net('own', { x: 330, y: 240, r: 170, dir: -30, len: 2, made: .5 }); p.net('fresh', { x: 1060, y: 360, r: 210, dir: 60, len: 3.2, hold: 1.7 }); p.net('sure', { x: 1500, y: 700, r: 170, dir: 20, len: 3, face: .9, down: 1, hold: 1.4 }); },
  // how sure are you: a hundred seeds roll to where they were said
  async dial(s) { const p = await sheet(s, {}), n = p.net('number', { x: 960, y: 640, r: 330, dir: 90, len: 1.4, face: .92 }); n.scaleTo(.5, 82); n.shake(5.5); p.seeds(1, HUNDRED, { on: n }); },
  // five questions, five glasses; .free lets them go
  async asked(s) { const p = await sheet(s, { bugs: KINDS }); p.asked(FIVE, { t: 1 }); },
  async free(s) { const p = await sheet(s, { bugs: KINDS }), A = p.asked(FIVE, { t: 1 }); [5.12, 4.90, 4.75, 5.82, 5.36].forEach((t, i) => A.free(t, i)); },
  // the card is written, and at each question its insect looks up
  async writes(s) { const p = await sheet(s, { bugs: KINDS, props: ['hand', 'hat'] }), c = p.six({ t: .2 }); c.write(1, 'total').write(c.end, 'today').write(c.end, 'yes'); p.pen(c.line('today'), { stay: true }); },
  // the plate at the end empties itself; the lines and the hats stay
  async empties(s) { const p = await sheet(s, { bugs: KINDS }), m = p.master(PLATE); m.all(0); m.leave(4.6); },

  // a whole answer on one strip of proof, as long as what was written: it runs up, and each thing that it raises gets its number; the silverfish sits at the seventh
  async proof(s) {
    const p = await sheet(s, { bugs: ['page'] }), g = p.galley((await saved('monday-card')).print, { x: 960, w: 1300, size: 42, t: .4, dur: .8, numbers: RAISED });
    g.run(1.8, 'not a reply deadline', 3.6); p.bug('page', { size: 250, colour: 1 }).carried(0, t => { const [x, y] = g.spot(7, t); return [x + 420, y - 14, -8]; });
  },
  // the same strip is pulled out from behind the rail of the porch, down the wall and over the floor towards us; somebody rides on it
  async hangs(s) { const p = await sheet(s, { ground: 'porch', bugs: ['page'] }), g = p.galley((await saved('monday-card')).print, { x: 340, w: 900, size: 42, k: .56, slit: 152, bend: 826, px: 56, t: 1, dur: 4.4, numbers: RAISED }); p.bug('page', { size: 190, colour: 1 }).on(g.when(3)).carried(0, t => { const [x, y] = g.spot(3, t); return [x + 60, y - 6, -14]; }); },
  // a letter comes folded, and is folded open
  async folded(s) { const p = await sheet(s, {}), o = { white: true, folded: true, w: 820, size: 52 }; p.paper(LETTER, { ...o, x: 480, y: 440, t: .5 }).unfold(5.72, .6); p.paper(LETTER, { ...o, x: 1420, y: 440, rot: 1.4, t: 1 }).unfold(3); },

  // ---- amounts and counts
  // ten new letters, and in eight of them the same butterfly is back
  async letters(s) { const p = await sheet(s, { bugs: ['promise'] }), o = { x: 230, y: 246, w: 1460, per: 5, dy: 440 }; p.count('letter', 10, { ...o, px: 390, t: 1, each: .12 }); p.count('promise', 8, { ...o, px: 170, t: 3, each: .18, z: 30 }); },
  // forty-five of a hundred have a bite out of them, counted from the lowest row beside her ruler
  async hundred(s) { const p = await sheet(s, { props: [] }); p.count('leaf', 100, { on: 45, as: 'bitten', rest: 1, up: 1, tint: RED, x: 330, y: 90, w: 1460, per: 10, px: 84, dy: 78 }); p.ruler({ x: 130, y: 830, len: 780, max: 100, step: 10, wide: 100 }); },
  // a hundred tries, a hundred empty nets
  async nothing(s) { const p = await sheet(s, {}); p.count('net', 100, { on: 100, x: 90, y: 90, w: 1740, per: 20, px: 86, dy: 168 }); },
  // sixteen that were needed, forty-four that nobody had asked for, and two stacks of eight
  async chairs(s) { const p = await sheet(s, { props: ['chair'] }); p.count('chair', 60, { on: 16, x: 90, y: 120, w: 1060, per: 12, px: 128, dy: 158 }); p.stack(8, { x: 1340, y: 860, h: 430, t: 1 }); p.stack(8, { x: 1660, y: 866, h: 430, t: 4.6 }); },
  // nine pages of a lease; something eats the ninth, and through its bones we read what stood there
  async leaves(s) {
    const p = await sheet(s, { bugs: ['page'], props: ['leaf', 'bones', 'grip'] }); p.print('To leave at the end of 2027, you must give written notice that reaches Penhallow Yards by 30 September 2027', { x: 90, y: 70, w: 1700, size: 64 }); const L = p.leaves(9, { x: 120, w: 1470, h: 430, y: 852, eaten: 8, t: 1 }), q = L.at(8); p.print('for __three months__\nread **six months**', { x: q.x - 66, y: q.y - 276, w: 300, size: 19, lead: 1.5 }).on(2.2);
    L.eaten.eat(2.5, .86, 2); p.bug('page', { size: 112, colour: 1 }).on(2.5).carried(2.5, u => [...L.eaten.edge(u), 90]); p.lens({ x: 2300, y: 1400, r: 290, mag: 3.2, hand: 1 }).to(4.8, [q.x - 60, q.y - 246], .7);
  },
  // time is a worm that walks along a line, one loop for every unit
  async worm(s) { const p = await sheet(s, {}); p.ruler({ x: 120, y: 560, len: 1660, max: 19, step: 1, wide: 110, dir: 'right' }); p.worm({ x: 120, y: 440, step: 87 }).go(1, 19, { each: .25 }); p.hand('19 seconds', { x: 1200, y: 800, size: 150, t: 1 }); },
  // small things that lie on the sheet
  async bits(s) { const p = await sheet(s, { props: ['burr', 'chair'] }); p.bit('pen', { x: 420, y: 250, size: 700, rot: -18, t: 1 }); p.bit('envelope', { x: 1000, y: 330, size: 560, rot: 4, t: 1.2 }); p.bit('coin', { x: 1560, y: 330, size: 300, t: 1.4 }); ['crumb', 'petal', 'seed', 'bitten', 'note', 'burr', 'chair'].forEach((k, i) => p.bit(k, { x: 170 + i * 260, y: 740, size: 190 })); },

  // four pairs that only somebody finds who lays them side by side: a column and its sum, a page and an empty place, a word and a day, a name and an open mouth
  async pairs(s) {
    const p = await sheet(s, {}), at = [250, 720, 1190, 1660]; ['450', '980', '2,150', '520', '1,890', '610', '430', '340'].forEach((n, i) => p.print(n, { x: at[0] - 160, y: 52 + i * 47, w: 280, size: 50, align: 'right' })); p.hand('7,370', { x: at[0] - 130, y: 800, size: 128, t: 1 }); p.bit('letter', { x: at[1], y: 226, size: 320 });
    p.add2(g => { const [x, y, w, h] = [at[1] - 122, 600, 246, 320], side = (a, b, n) => Array.from({ length: n }, (_, i) => cut(g, [0, .56].map(q => [0, 1].map(k => a[k] + (b[k] - a[k]) * (i + q) / (n - .44))), [2, 4, 2])); side([x, y], [x + w, y], 6); side([x + w, y], [x + w, y + h], 8); side([x + w, y + h], [x, y + h], 6); side([x, y + h], [x, y], 8); }, { z: 20 });
    p.print('today', { x: at[2] - 200, y: 160, w: 400, size: 130, align: 'centre' }); p.day({ day: 'Sunday', n: 28, month: 'February', x: at[2], y: 758, h: 320 }); p.print('Kofi', { x: at[3] - 200, y: 160, w: 400, size: 130, align: 'centre' }); p.bit('mouth', { x: at[3], y: 760, size: 330 });
  },

  // ---- places
  // a place begins as a bare print and gets its colour while we talk
  async wash(s) { const p = await sheet(s, { ground: 'meadow', tone: 0, props: ['woman'] }); p.person('woman', { x: 1236, y: 690, h: 428, shadow: 1, grass: 1 }); p.ground.paint(5.5, { from: [1200, 700], dur: 1.2 }); },
  // evening, and the shadows of animals that are not in this book
  async evening(s) { const p = await sheet(s, { ground: 'meadow', props: ['woman'] }); p.dusk(1); p.person('woman', { x: 1236, y: 690, h: 428, shadow: 1, grass: 1 }); p.stranger('stag', { x: 620, y: 800, size: 460, look: -30 }); p.stranger('cricket', { x: 1500, y: 860, size: 420, look: 12 }); p.stranger('dragonfly', { x: 1000, y: 560, size: 260, look: -64 }); p.stranger('earwig', { x: 330, y: 560, size: 240, look: 16 }); },
  // the nets swing on their hooks because somebody has named them; the hat is lifted from its stool
  async hooks(s) { const p = await sheet(s, { ground: 'porch', props: ['hat'] }); ['sure', 'check', 'fresh', 'larger', 'smaller', 'bare', 'number'].forEach((k, i) => p.net(k, { x: 188 + i * 178, y: 232, r: 74, dir: 90, len: [4.4, 4.0, 5.4, 5.0, 2.7, 3.8, 1.7][i], face: .90 }).swing(5.6 - i * .15, 8)); p.prop('hat', { x: 1394, y: 640 }).to(5.5, [1300, 420], .8).turn(5.5, -14, .8); },
} };
