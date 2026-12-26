// The harder wishes of the script, each as a scene of six seconds: how the things of papers.js, felt.js, sew.js and census.js are used, and how they move.
//   nice -n 5 node studio/tools/stills.mjs episodes/your-week --scenes bench-more.js --sheet                    (the last moment of each scene)
//   nice -n 5 node studio/engine/render.mjs episodes/your-week --scenes bench-more.js --timing build/more-timing.json --sheet --step 0.5 --cols 12 --tile 320 --out bench/acts
import { stage, quilt, census, heap, bill, jot, crayon, bookpage, written, plan, unroll, spot, ring, tick, chalk, trim, sample, bunch, reel, cushion, measure, parcel, rain, castle, FELT, doors, flap, drawer, finger, shine, relief, lap, NAVY, cupboard, note, sheet, label, tape, number, hang, swatch, buttons, brassButton, strand, overall, cut, seam, pull, roll, tool, drawTool, sign, PILES, AFTER, h2 } from './world.js';
import { PILE } from './bench.js';
const scenes = {}; export default { theme: 'quilt', voiceLabel: false, scenes, transition: 'cut', transitions: { papers: { type: 'corner', from: 'br' }, flags: { type: 'corner', from: 'tl' } } };
const add = (id, build) => { scenes[id] = build; };

// Acts on the blanket: a patch is raised to say its name, one gets its number, one changes its thread, a page is torn off and only the corner under the pin stays
add('acts', s => {
  const st = stage(s, { ground: 'linen' }), q = quilt(st, { piles: { ...PILE, denim: 'alone' }, close: ['denim', 'marl', 'towel', 'tatt', 'tweed'] }), a = q.at('denim'); st.look({ x: a.x, y: a.y + 40, zoom: 2.5 });
  q.paper('denim', -1, { tear: 1.4 }); q.score('tatt', '59', .4); q.change('denim', 'wrong', 2, { rip: .9, dur: 1.4 }); q.raise('marl', 4.4); q.paper('towel', 4.8);
});
// The blanket from the back, with all its knots
add('back', s => { const st = stage(s, { ground: 'linen' }), q = quilt(st, { piles: PILE }); q.turn(1.4, { dur: 2.6 }); });
// one: the patch is unpicked and taken out; the snippets fall; hole and heap lie side by side
add('hole', s => {
  const st = stage(s, { ground: 'linen' }), all = census(st, { x: 60, y: 150, K: .62 }); all.unpick(.2, { dur: 1.2 }); all.out(1.6, [640, 760, -7], { dur: 1, k: .62 }); { const a = all.at('uniform'); ring(st, { x: a.x, y: a.y, w: 74, h: 44 }, { at: 2.7, color: '#f4f1e6', w: 7 }); } const l = st.put(label('Lift operator', { size: 44 }), { x: 640, y: 880, rot: -4, on: 2.6 }); s.tl.from(l, { y: 1200, duration: .4, ease: 'power3.out' }, 2.6);
  st.put(swatch(620, 200, { color: '#e6e2d5', pitch: 4.4, seed: 5 }), { x: 1530, y: 230, rot: 1 }); const n = number(st, '142,393', { x: 1530, y: 186, cell: 13, center: true, thick: .17 }); s.tl.fromTo(n, { p: 0 }, { p: 1, duration: 2.4, ease: 'none' }, 2.8); heap(st, { n: 260, x: 1530, y: 850, w: 660, h: 380, at: 2.8, dur: 2.4 });
});
// office: what lies in the envelopes, line after line
add('papers', s => {
  const st = stage(s, { ground: 'linen', color: '#8a7f74' }); written(st, bill({ head: 'The Old Ferry', sub: 'Mon 26 April, table 4', rows: [['Soup', '5.50'], ['Fish pie', '10.20'], ['Beer', '4.30']], total: ['Total', '20.00'], w: 560, size: 46 }), { x: 330, y: 400, rot: -3, when: [.2, .5, .9, 1.4, 1.9, 2.4] }); st.put(bill({ head: 'PARKING', rows: [['Fine', '35.00']], w: 420, size: 46, color: '#f0dc9a', edge: 'cut' }), { x: 420, y: 800, rot: 5 });
  const n = st.put(jot(['Open day, notes', 'Dogs on the lead', 'NOT for the card:', "at two o'clock we give", 'Ines the photo book.', 'She has no idea'], { who: 'luca', size: 56, ruled: true }), { x: 905, y: 420, rot: 1.6 }); ring(st, spot(n, 'NOT for the card:'), { at: 3 }); st.put(crayon(['Dear tent people,', 'thank you for the', 'tent. It did not', 'fell down.', 'Love, Posy, 6'], { size: 40 }), { x: 1535, y: 470, rot: 2.2 });
});
// page: one note in three hands on the cupboard
add('note3', s => {
  const st = stage(s, { bg: '#4b6154' }); cupboard(st, { x: 1010, y: 560, w: 2060, h: 1240, color: '#6d8a78' }); const n = note(st, jot([['luca', 'Took 4 packs of printer paper'], ['luca', 'for the brochure. Luca'], ['mei', '6 bottles of soap are on their'], ['mei', 'way, they come tomorrow. Mei'], ['kofi', "On Friday we're all out on a"], ['kofi', 'job, and nobody is here to'], ['kofi', 'take a parcel. Kofi']], { size: 66, lead: 1.38, edge: 'cut', color: '#f2eedc' }), { x: 400, y: 110, rot: -1.6, ghost: '#4a6857' }); n.pin(.6);
});
// The cupboard opens: what is in it can be counted, and one thing is about to run out
add('shelves', s => { const st = stage(s, { bg: '#4b6154' }), c = cupboard(st, { x: 960, y: 500, w: 1700, h: 960, color: '#6d8a78' }); s.tl.to(c.open, { 1: 1, duration: 1.1, ease: 'power2.inOut' }, .8); s.tl.to(c.open, { 0: 1, duration: 1.2, ease: 'power2.inOut' }, 1.5); s.sfx('towel', .9); });
// ask: the pin is pulled, the note slides down behind the cupboard, and out of the empty place a needle pulls the sentence
add('sentence', s => {
  const st = stage(s, { bg: '#4b6154' }); cupboard(st, { x: 1010, y: 560, w: 2060, h: 1240, color: '#6d8a78' }); note(st, jot(['4 packs of paper'], { size: 60, w: 520, h: 420, color: '#f2eedc' }), { x: 700, y: 170, ghost: '#4a6857' }).drop(.3); pull(st, tape('Ask me.', { size: 170, res: 1 }), { x: 1060, y: 440, at: 1.9, dur: 2.8 }); roll(st, PILES.wrong.color, { from: [200, 930], to: [900, 800], at: 2, dur: 1.6 });
});
// silent: things of which another page speaks carry a flag
add('flags', s => { const st = stage(s, { ground: 'linen', color: '#26304c' }); buttons(st, { n: 210, cols: 30, x: 110, y: 170, dx: 58.5, dy: 88, R: 23, at: .1, step: .009, state: (i, t) => t > 2.4 + i * .02 && i < 80 ? 'flag' : 'on' }); st.put(label('No page mentions it', { size: 54 }), { x: 400, y: 830 }); });
// lift: two are taken away by the machine, the button goes with them, the others fall and are whole
add('fall', s => {
  const st = stage(s, { ground: 'linen' }), b = bunch(st, [['The car', 'tie'], ['The door', 'pin'], ['Where\nthings are', 'blouse'], ['The post', 'post'], ['The\ntelephone', 'dots'], ['Strangers', 'tweed'], ['The freight', 'cords']].map(([text, cloth]) => ({ text, cloth })), { x: 960, y: 112, R: 82, mark: 'up', w: 384, h: 226, size: 58, rowsY: [450, 740], at: .1, step: .16 }); b.take(0, 2.3, { to: [-300, 200] }); b.take(1, 2.55, { to: [-320, 420] }); b.button(3.1, { step: .3 });
});
// lift: the page of 1965, printed on cloth, and the words on which everything hung
add('book', s => { const st = stage(s, { ground: 'linen' }), p = st.put(bookpage('ELEVATOR OPERATOR', ['Operates elevator to transport', 'passengers between floors of office', 'building, apartment house, department', 'store, hotel, or similar establishment.'], { size: 62, page: '247' }), { x: 860, y: 440, rot: -1 }); ring(st, spot(p, 'to transport'), { at: 1 }); tick(st, 1740, 300, { size: 110, at: 2, color: '#f4f1e6' }); const b = st.put(brassButton(54, 'up'), { x: 1740, y: 660, lift: 6 }), w = spot(p, 'to transport'); s.tl.to(b, { x: w.x + w.w / 2 + 58, y: w.y - 40, duration: .8, ease: 'power2.inOut' }, 3).to(b, { lift: 90, duration: .4, ease: 'power2.out' }, 3).to(b, { lift: 6, duration: .4, ease: 'power2.in' }, 3.4); });
// yours: the viewer's own sheet
add('plan', s => { const st = stage(s, { ground: 'linen' }), p = plan(st, { x: 960, y: 530, k: .98 }); p.write(0, 'Answer\nthe phone', .3); p.write(1, 'communi-\ncation', 1.3); p.strike(1, 2.4); p.sew(0, 'hand', 2.8); p.write(5, 'Order\nthe tea', 2.9); p.sew(5, 'look', 3.7); p.write(7, 'Chase the\ninvoices', 3.7); p.sew(7, 'alone', 4.7); p.cross(6, 5); p.button(0, 5.2); ['hand', 'look', 'alone'].forEach((n, i) => st.put(reel(PILES[n].color), { x: 760 + i * 210, y: 40, rot: -3 + 5 * i, k: .9 })); });
// beginner: her first seam, and the same seam by the machine
add('seams', s => { const st = stage(s, { ground: 'linen' }); st.put(swatch(1700, 660, { color: '#e6e2d5', pitch: 4.4, seed: 8 }), { x: 950, y: 440, rot: -.8 }); seam(st, [[220, 300], [700, 330], [1200, 270], [1680, 320]], { pile: 'hand', color: NAVY, kind: 'run', by: 'hand', at: .4, dur: 8, crooked: 1, k: 3 }); seam(st, [[220, 590], [1680, 590]], { pile: 'alone', at: 3.6, dur: 1.6, k: 3 }); tool(s, 'thimble'); st.draw(c => drawTool(c, 'thimble', 1640, 470, .4, { k: 2.2, lift: 6 }), { z: 3 }); });
// beginner: the parcel in the rain, and who else was to be at the open day
add('rain', s => {
  const st = stage(s, { bg: '#5d6f7c' }); st.cloth('drape', { color: '#5f7687', z: -3 }); st.put(cut('step', 1980, 260, c => c.fillRect(0, 0, 1980, 260), { color: '#8b8f92', kind: 'plain', thick: 8, thread: '#c8ccd0', pitch: 4 }), { x: 960, y: 960 }); const a = st.put(FELT.cloud(), { x: 560, y: 160, k: 1.3 }), b = st.put(FELT.cloud(), { x: 1380, y: 130, k: 1.1 }); s.tl.from(a, { x: -400, duration: 1.3, ease: 'power2.out' }, .1).from(b, { x: 2300, duration: 1.3, ease: 'power2.out' }, .2);
  const p = parcel(st, { x: 700, y: 850 }); s.tl.fromTo(p, { wet: 0 }, { wet: .9, duration: 3.6, ease: 'power1.in' }, 2); rain(st, { x: 0, y: 200, w: 1920, h: 880, from: 1.2 }); st.put(FELT.dog(), { x: 1130, y: 850, ay: 1 }); st.put(FELT.cabin(), { x: 1420, y: 850, ay: 1, k: 1.05 }); st.put(FELT.bag(), { x: 1740, y: 850, ay: 1, k: .8 });
});
add('castle', s => { const st = stage(s); st.cloth('cotton', { color: '#6a9cc0', z: -3, depth: .8 }); st.put(cut('grass', 1980, 260, c => c.fillRect(0, 0, 1980, 260), { color: '#4f7a3f', kind: 'cord', thick: 8 }), { x: 960, y: 960 }); const a = castle(st, { x: 960, y: 850, k: 1.3 }); s.tl.to(a, { air: .30, duration: 4.4, ease: 'power1.in' }, 1); });
// the work box: pins, reels, a tape measure, a drawer with a name, a door that is buttoned from the inside, a finger on a brass button that lights up
add('box', s => {
  const st = stage(s, { ground: 'linen', color: '#8a7f74' }), c = cushion(st, { x: 330, y: 340, n: 0 }); s.tl.to(c, { n: 13, duration: 2, ease: 'none', snap: 'n' }, .2); const m = measure(st, { x: 640, y: 180, w: 1180, max: 160, step: 20 }); s.tl.fromTo(m, { p: .02 }, { p: 1, duration: 1.4, ease: 'power2.out' }, .3); [['hand', 700], ['look', 940], ['alone', 1180], ['wrong', 1420]].forEach(([n, x], i) => st.put(reel(PILES[n].color), { x, y: 420, rot: [4, -6, 3, -18][i] }));
  const d = drawer(st, { x: 80, y: 640, w: 640, h: 220, inside: [[jot(['Order the tea'], { size: 60 }), 90, 24, -2]] }); s.tl.to(d, { open: .9, duration: .8, ease: 'power2.out' }, 2.2); const f = flap(st, { x: 1560, y: 330, w: 300, h: 540 }); s.tl.to(f, { open: .12, duration: .3, ease: 'power2.out', yoyo: true, repeat: 1 }, 3); st.put(brassButton(70, 'up'), { x: 1120, y: 660 }); const g = finger(st, { x: 1130, y: 700, k: .9 }), l = shine(st, { x: 1120, y: 660 }); g.push(4.6); s.tl.to(l, { on_: .9, duration: .12, ease: 'none' }, 4.62);
});
// clash: the dress is cut smaller and smaller
add('trim', s => { const st = stage(s, { ground: 'linen', color: '#a9b6b8' }), d = trim(st, sample(st, 'dots', 1150, 700, { zoom: 2.6 }), { x: 900, y: 470 }); d.cut('l', 260, .4); d.cut('b', 180, 1.6); d.cut('r', 300, 2.8, { dur: .9 }); d.cut('t', 200, 4.2, { dur: .8 }); });
// list: the pattern sheet unrolls
add('unroll', s => { const st = stage(s, { ground: 'linen' }), p = sheet(['1  Answer telephones', '2  Greet visitors', '3  Create and maintain records', '4  Use computers', '5  Order repairs', '6  File, by hand and by machine', '7  Handle e-mail', '8  Make appointments', '9  Keep calendars'], { size: 56, w: 1300, title: 'O*NET 43-6014', note: 'cut 20', shape: 'plain' }), u = unroll(st, p, { x: 960, y: 20 }); s.tl.fromTo(u, { p: .04 }, { p: .92, duration: 3, ease: 'power2.inOut' }, .6); });
// last: the blanket over somebody's knees; the lift's doors
add('lap', s => { const st = stage(s, { ground: 'linen', color: '#5b4a40' }); quilt(st, { rows: AFTER, piles: PILE, labels: false }); relief(st, 'lap', lap, { z: 1 }); });
add('doors', s => { const st = stage(s, { bg: '#1c1a1e' }); overall(st, 'uniform', { at: [36, 36], k: 7.4 }); st.put(brassButton(210, 'up'), { x: 960, y: 480 }); const g = shine(st, { x: 960, y: 480, R: 700, z: 1 }), f = finger(st, { x: 985, y: 575, k: 1.5, z: 2 }), d = doors(st, { z: 4 }); f.push(1.6); f.leave(2.9); s.tl.to(g, { on_: 1, duration: .1, ease: 'none' }, 1.62); s.tl.to(d, { shut: .55, duration: 2.6, ease: 'power1.inOut' }, 3.2); });
// outside: where the patches came from
add('line', s => {
  const st = stage(s); st.cloth('cotton', { color: '#6a9cc0', z: -3, depth: .8 }); const y = x => 112 + 62 * Math.sin(Math.PI * x / 1920) + x * .014, G = [['shirt', 196, .80], ['towel', 520, .84], ['boiler', 838, .82], ['uniform', 1180, .88], ['cardigan', 1500, .84], ['pyjama', 1790, .80]];
  const hill = (n, f, col, y, thread) => st.put(cut(n, 2000, 400, c => { c.beginPath(); f(c); c.lineTo(2000, 400); c.lineTo(0, 400); c.fill(); }, { color: col, kind: 'cord', thick: 10, thread }), { x: 960, y, z: -1, lift: 4 }); hill('hill1', c => { c.moveTo(0, 60); c.bezierCurveTo(420, -10, 800, 20, 1150, 130); c.bezierCurveTo(1500, 230, 1800, 120, 2000, 60); }, '#7d8f4c', 960, '#cdd89a'); hill('hill2', c => { c.moveTo(0, 210); c.bezierCurveTo(500, 260, 1000, 90, 1500, 60); c.bezierCurveTo(1700, 50, 1900, 90, 2000, 120); }, '#3f6b52', 990, '#9fc0a4');
  st.draw(c => { const P = []; for (let i = 0; i <= 60; i++) P.push([i * 32.5 - 10, y(i * 32.5)]); strand(c, P, 3.8, '#efeadb', { lift: 0 }); }); G.forEach(([n, x, k], i) => hang(st, n, { x, y: y(x) + 4, k, phase: i * 1.3, amp: 13, rot: (h2(i, 3) - .5) * 3 }));
});
