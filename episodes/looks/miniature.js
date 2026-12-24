// The opener as a miniature set: matt little objects on a coloured table, a long lens, everything moved by hand.
// The kit and the rules of the look: studio/kit/looks/miniature.js.
//
// One prop carries the story, the plate on a desk that says whose place it is: "Your name", then "Cede & Co.", then nothing at all.
// The red figure is the viewer. The one in the suit is the name on the list.
import { film } from 'kit/film.js';
import { noise } from 'kit';
import { shot, beat, printed } from 'kit/looks/miniature.js';

const PINK = { table: '#f8a7ba', wall: '#ef93aa' }, GREEN = { table: '#35b48d', wall: '#29a37d' }, ORANGE = { table: '#ff9546', wall: '#f78430' }, BLUE = { table: '#5b9deb', wall: '#478cde' }, YELLOW = { table: '#ffcd43', wall: '#f9bd22' };
const INK = '#2b3fd0', CREAM = '#f6f3ea';
const SHARES = 'Apple Form 10-K, shares as of 23 October 2026', HOLDERS = 'Apple Form 10-K, holders of record as of 23 October 2026', NYSE = 'New York Stock Exchange, closed on Wednesdays, June to December 1968', DTCC = 'DTCC Tokenization Service, launched 28 October 2026';

const CSS = `
.plate{font:740 94px/1 'Bricolage Grotesque';font-stretch:88%;letter-spacing:-.022em;color:#1b2421;white-space:nowrap}
.head{font:800 100px/1 'Bricolage Grotesque';font-stretch:80%;letter-spacing:-.03em;color:#1b2421;white-space:nowrap}
.app b,.app span,.app img{position:absolute;white-space:nowrap;color:#1b2421}
.app .top{position:absolute;left:0;right:0;top:0;height:158px;background:${INK}}
.app .ttl{left:34px;top:78px;font:760 50px/1 'Schibsted Grotesk';letter-spacing:-.02em;color:#fff}
.app .pic{left:70px;top:196px;width:206px}
.app .co{left:72px;top:374px;font:760 66px/1 'Schibsted Grotesk';letter-spacing:-.025em}
.app .n{left:73px;top:452px;font:560 48px/1 'Schibsted Grotesk'}
.cover{background:#f4f1e8;outline:6px solid ${INK};outline-offset:-24px;mix-blend-mode:normal!important;overflow:hidden}
.cover b{font:780 168px/1 'Bricolage Grotesque';font-stretch:86%;letter-spacing:-.03em;color:#1b2421}`;
/** How long a voice takes over a phrase, as a multiple of what the first voice took. Beats inside a phrase are stretched by it, so another voice still fits. */
const pace = (s, phrase, first) => (s.at(phrase, { edge: 'end' }) - s.at(phrase)) / first;
/** Words on a plate. */
const named = (a, words) => { const d = a.slot('name', { w: 600 }); d.className = 'plate'; d.textContent = words; return a; };

// ------------------------------------------------------------------ a number made of people: five by seven, one figure for each dot
const DOTS = { 2: '.###. #...# ....# ...#. ..#.. .#... #####', 1: '.#. ##. .#. .#. .#. .#. ###', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.', 8: '.###. #...# #...# .###. #...# #...# .###.' };
const COL = 53, ROW = 160, TALL = 102;
/** Where everybody stands: [x, z, digit, row, column]. The comma is two people. */
const places = (() => { const out = []; let x = -768; '21,458'.split('').forEach((ch, i) => { if (ch === ',') { out.push([x - 40, -3.1 * ROW, i, 6, 0], [x - 60, -3.75 * ROW, i, 7, 0]); x += 34; return; } const rows = DOTS[ch].split(' '); rows.forEach((r, j) => [...r].forEach((c, k) => { if (c === '#') out.push([x + k * COL, (3 - j) * ROW, i, j, k]); })); x += rows[0].length * COL + 84; }); return out; })();
const at5 = places.find(p => p[2] === 4 && p[3] === 6 && p[4] === 3), at8 = places.find(p => p[2] === 5 && p[3] === 6 && p[4] === 1), ROOM = [(at5[0] + at8[0]) / 2, at5[1]];      // between the last two figures there is room for one more
const crowd = T => places.map(([x, z], i) => T.add(i === 47 ? 'person-suit' : 'person-blue', { x, z, h: i === 47 ? TALL * 1.03 : TALL }));
/** The page they stand on: white, ruled, with a red margin. */
const page = (T, W = 960, Z = 5 * ROW) => {
  const NS = 'http://www.w3.org/2000/svg', el = (g, fill) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', fill); g.appendChild(p); return p; }; let parts;
  T.ground((g, P) => {
    parts ||= { shade: el(g, T.dark), page: el(g, '#fbfaf5'), rules: el(g, '#a9bfe0'), margin: el(g, '#e2614a') }; const q = (x0, z0, x1, z1) => `M${[[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => P(x, z).slice(0, 2).map(n => n.toFixed(1)).join(' ')).join('L')}Z`;
    parts.shade.setAttribute('d', q(-W + 14, Z + 8, W + 16, -Z + 4)); parts.shade.setAttribute('opacity', '.45'); parts.page.setAttribute('d', q(-W, Z, W, -Z)); parts.margin.setAttribute('d', q(-W + 92, Z, -W + 96, -Z));
    let d = ''; for (let i = -4; i <= 4; i++) d += q(-W, i * ROW + 4, W, i * ROW - 4); parts.rules.setAttribute('d', d);
  });
};
/** Handwriting that nobody can read, as in the book: loops of different heights. */
const scrawl = (seed, x, y, len) => { let d = `M${x} ${y}`, u = x; for (let i = 0; u < x + len; i++) { const n = noise(seed, i), w = 13 + n * 12, h = n > 0.78 ? 62 : n > 0.55 ? 46 : 27; if (noise(seed + 9, i) > 0.86) { u += 30; d += `M${u} ${y}`; continue; } d += `c${w * 0.5} ${-h * 0.5} ${w * 0.9} ${-h} ${w * 0.4} ${-h}s${-w * 0.3} ${h * 0.8} ${w * 0.6} ${h}`; u += w; } return d; };

export default film({ theme: 'clay', ground: { app: PINK.table, register: GREEN.table, cede: ORANGE.table, paper: BLUE.table, token: YELLOW.table }, scenes: {

  // "There are fourteen and a half billion Apple shares in the world. If you own one, your app puts it right next to your name."
  async app(s) {
    s.css(CSS); s.music('curious', 0.2, { gain: -13 }); const world = 'in the world', own = 'if you own', put = 'your app puts';

    // One small person. Then a number lands behind them that is far too big for the table.
    const A = await shot(s, 0, world, { ...PINK, x: -590, up: 170, zoom: 1.75, focus: 40, lens: 50 });
    A.add('person-red', { x: -650, z: -90, h: 250 }).hop(0.2, { h: 34, tilt: 4 }).sound('pop-low', 0.42, { gain: -6 });
    const big = A.block('14.5', { x: -410, z: 370, h: 505, color: INK, yaw: 12 }), word = A.block('billion', { x: -380, z: -170, h: 258, depth: 62, color: INK, yaw: 12 }), four = s.at('fourteen'), half = s.at('a half');
    big[0].drop(four + 0.1, { gain: 1, jolt: 34 }); big[1].drop(four + 0.3, { gain: 1, rate: 0.96, jolt: 38 }); big[2].drop(half - 0.05, { sfx: 'knock', jolt: 12 }); big[3].drop(half + 0.14, { gain: 2, rate: 0.92, jolt: 42 });
    word.forEach((l, i) => l.drop(s.at('billion') + 0.02 + i / 15, { sfx: i % 4 ? null : 'knock', gain: -3, jolt: 7 }));
    A.add('certificate', { x: 860, z: -960, h: 560, soft: 26 }).drop('shares', { sfx: 'paper-slide', gain: 2, jolt: 10 });
    A.move({ x: 50, up: 262, zoom: 0.98 }, 0.5, 1.5, 'inout').move({ x: 84 }, 2, 0.9, 'none').note(SHARES, 'half');

    // The world, and its shares going round it.
    const B = await shot(s, world, own, { ...PINK, up: 300, zoom: 1.02, focus: -60 }); B.add('globe', { x: 40, z: 60, h: 640 }); B.note(SHARES);
    const n = 15, spin = t => 0.8 + (t - 2.9) * 0.62; for (let i = 0; i < n; i++) { const c = B.sheet({ w: 240, pitch: 80, both: true }), a = t => spin(t) + i / n * 2 * Math.PI; Object.assign(c, { x: t => 40 + 690 * Math.cos(a(t)), z: t => 60 + 620 * Math.sin(a(t)), y: t => 330 + 90 * Math.sin(a(t) + 0.7) + 14 * noise(i, 4), yaw: t => -90 - a(t) * 180 / Math.PI }); }
    B.move({ x: 70 }, world, 1.2, 'none'); s.sfx('whoosh-soft', world, { gain: -4 });

    // Out of all of them, one is yours.
    const C = await shot(s, own, put, { ...PINK, x: -30, up: 215, zoom: 1.3, focus: 0 }); C.add('person-red', { x: -200, z: 30, h: 400 }).hop('own', { h: 30, tilt: -5 });
    for (let i = 0; i < 14; i++) C.add('certificate', { x: -1240 + (i % 7) * 400 + (i > 6 ? 190 : 0), z: i > 6 ? 1370 : 1010, h: 250 });
    C.add('certificate', { x: -640, z: -950, h: 640 }); C.add('certificate', { x: 170, z: -40, h: 330 }).drop('one', { jolt: 26, tilt: 5 }); C.move({ x: 10 }, own, 1.3, 'none');

    // The app hands it over: out of the glass, and down beside the plate with your name.
    const D = await shot(s, put, null, { ...PINK, x: -40, up: 300, zoom: 1, focus: -40, lens: 60 }), phone = D.add('phone-hand', { x: -500, z: 60, h: 850 }), glass = phone.screen({ w: 300 });
    glass.classList.add('app', 'ui'); glass.innerHTML = `<div class="top"><b class="ttl">My shares</b></div><img class="pic" src="${await printed('certificate')}"><b class="co">Apple</b><span class="n">1 share</span>`; const img = glass.querySelector('img'); s.load(img.decode());
    const me = D.add('person-red', { x: 250, z: 70, h: 400 }), go = beat(s.at('puts it') + 0.1), land = beat(s.on('next to')); named(D.add('nameplate', { x: 230, z: -160, w: 640 }), 'Your name'); D.when(img, null, go);
    const [px, py] = phone.point(0.474, 0.29), fly = D.sheet({ x: px, y: py, z: 20, w: 182, pitch: 88, both: true }).show(go); fly.fly({ x: 735, y: 160, z: -40, yaw: 375.6, pitch: 75, size: 2.25 }, go, land - go, { arc: 210 }).hide(land);
    D.add('certificate', { x: 745, z: -60, h: 330 }).show(land).jolt(land, 20); D.thump(land, 16, { shake: 4 }); s.sfx('swipe', go, { pan: -0.3 }); s.sfx('paper-slide', land - 0.04, { gain: 2, pan: 0.35 }); me.hop('name', { h: 44, tilt: 6 }).sound('pop', 'name', { gain: -6 });
    D.move({ x: 66 }, put, 2.2, 'none').note('Made-up app');
  },

  // "But Apple keeps its own list. It's called the register, and it's the legal record of who owns the company.
  //  It has 21,458 names on it. Yours is almost certainly not one of them."
  async register(s) {
    s.css(CSS); const law = 'and it\'s', count = 'it has', yours = s.at('yours') - 0.1;

    // The same three things, and then the other list, which is rather larger. The camera walks past them to read its cover.
    const A = await shot(s, 0, law, { ...GREEN, x: -45, up: 300, zoom: 0.96, focus: -150, lens: 60 }), fall = beat(s.at('list')); A.move({ x: 20 }, 0, 2, 'none');
    A.add('person-red', { x: -640, z: -20, h: 340 }); named(A.add('nameplate', { x: -600, z: -240, w: 520 }), 'Your name'); A.add('certificate', { x: -230, z: -170, h: 280 }).fall(fall + 0.07, 0.34, { sfx: 'paper-slide' });
    const book = A.add('register-closed', { x: 380, z: 330, h: 700 }).drop('list', { from: 1300, dur: 0.6, sfx: 'thump-deep', gain: 2, bounce: 0.02 }); A.thump(fall, 62, { not: [book], shake: 16 });
    const cover = book.slot('label', { w: 700 }); cover.classList.add('cover'); cover.innerHTML = '<b>' + [...'Register'].map(c => `<span>${c}</span>`).join('') + '</b>'; const typed = s.at('register'); [...cover.querySelectorAll('span')].forEach((c, i) => { A.when(c, typed + i / 15); if (i % 2 === 0) s.sfx('key', typed + i / 15, { gain: -2 }); });
    A.move({ x: 408, z: 330, up: 292, zoom: 2.5, focus: 330 }, s.at('it\'s called') - 0.15, 0.95, 'inout').move({ x: 420 }, s.at('it\'s called') + 0.8, 0.9, 'none'); s.sfx('whoosh-soft', s.at('it\'s called') - 0.1, { gain: -6 });

    // One table, three distances: the law, the book, the company. Only the focus travels.
    const B = await shot(s, law, count, { ...GREEN, x: -150, up: 230, zoom: 1, focus: -340, lens: 170 }); B.add('office', { x: 930, z: 700, h: 600 });
    B.add('gavel', { x: -470, z: -340, h: 400 }).drop('legal', { sfx: 'gavel', jolt: 14, from: 700 }); B.add('register-open', { x: 80, z: 150, w: 850 }).drop('record', { gain: 1, jolt: 18 });
    [['person-white', 570, 540], ['person-sky', 680, 410], ['person-green', 800, 330], ['person-ink', 930, 300], ['person-sand', 1060, 330], ['person-blue', 1180, 410], ['person-white', 1290, 540]].forEach(([k, x, z], i) => { B.add(k, { x, z, h: 230 }).drop(s.at('who') + i * 0.1, { sfx: i % 4 ? null : 'pop-low', gain: -8, from: 700 }).hop(s.at('company') + i * 0.05, { h: 26, dur: 0.2 }); });
    B.move({ x: 260 }, s.at('record') - 0.25, 1.65, 'inout').move({ focus: 150 }, 'record', 0.45, 'inout').move({ focus: 440 }, 'who', 0.6, 'inout');

    // The list, with everybody standing on it. They make the number themselves.
    const C = await shot(s, count, yours, { ...GREEN, x: -330, z: 60, up: -40, zoom: 1.32, focus: 0, lens: 24, back: 2400 }), t0 = s.at('21,458'), slow = pace(s, '21,458', 2.41), at = [0, 0.6, 0.86, 1.7, 2.06, 2.34].map(d => t0 + 0.14 + d * slow); page(C);
    crowd(C).forEach((p, i) => { p.drop(at[places[i][2]] + (noise(i, 2) - 0.6) * 0.3, { sfx: null, bounce: 0.03 }).hop(s.at('on it') + (places[i][0] + 768) / 1536 * 0.42, { h: 30, dur: 0.2 }); });
    at.forEach((t, i) => s.sfx('knock', t - 0.06, { gain: -2, rate: 1 - i * 0.02, pan: -0.4 + i * 0.16 })); s.sfx('count', 'on it', { gain: -8 });
    C.move({ x: 0, zoom: 0.96 }, t0 + 0.2, 2.2 * slow, 'inout').note(HOLDERS, t0 + 0.4);

    // There is room for one more in the front row, or so it looks. They all jump, once.
    const [rx, rz] = ROOM, E = await shot(s, yours, null, { ...GREEN, x: rx - 60, z: rz, up: 40, zoom: 2.35, focus: rz - 40, lens: 40, back: 2400 }), no = beat(s.on('not')), t1 = yours + 0.1, d1 = no - 0.4 - t1; page(E); crowd(E).forEach(p => p.hop(no - 0.2667, { h: 46 }));
    const you = E.add('person-red', { x: rx - 330, z: rz - 190, h: TALL }), tag = named(E.add('nameplate', { x: rx - 322, z: rz - 262, w: 168 }), 'Your name'); you.walk({ x: rx, z: rz }, t1, d1, { h: 9, steps: 6 }); tag.slide({ x: rx + 8, z: rz - 74 }, t1, d1, 'none'); for (let i = 1; i < 6; i += 3) s.sfx('tick', t1 + i * d1 / 6, { gain: -5, pan: -0.3 + i * 0.05 });
    s.sfx('thump-deep', no, { gain: 1 }); you.hop(no, { x: rx - 100, z: rz - 210, h: 66, tilt: -18, dur: 0.3333 }); tag.hop(no, { x: rx + 40, z: rz - 150, h: 30 }).fall(no + 0.1333, 0.27, { sfx: 'knock' }); E.move({ x: rx - 20 }, yours, 1.6, 'inout'); E.cam.up.add(no, 0.42, p => 7 * Math.sin(p * Math.PI * 5) * (1 - p) ** 2); s.musicStop(no - 0.05, { fade: 0.2 });
  },

  // "The name that is there belongs to a company you have probably never heard of. Cede & Co. On paper, it owns most of the shares traded in America."
  async cede(s) {
    s.css(CSS); const door = s.at('to a company'), own = 'on paper', name = beat(s.on('cede') - 0.05);

    // Read the book closely.
    const A = await shot(s, 0, door, { ...ORANGE, x: 110, up: 250, zoom: 1.2, focus: -230, lens: 26 }); A.add('register-open', { x: 0, z: 0, w: 1060 });
    const g = A.add('magnifier', { x: 980, z: -560, y: 60, h: 560 }), lens = g.slot('lens', { w: 400 }); lens.style.cssText += ';z-index:-1;border-radius:50%;overflow:hidden;background:#f7f4ea;mix-blend-mode:normal';
    lens.innerHTML = `<svg width="1100" height="700" viewBox="0 0 1100 700" style="position:absolute;left:0;top:0">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 ${96 + i * 112}H1100" stroke="#a9bfe0" stroke-width="5"/><path d="${scrawl(i + 2, 60, 88 + i * 112, 560)}" fill="none" stroke="#1d2b55" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M720 0V700M735 0V700" stroke="#e2614a" stroke-width="4"/>`).join('')}</svg>`;
    const look = lens.firstElementChild; g.slide({ x: 520, z: -520 }, 0.05, 0.75, 'std').slide({ x: 372, z: -640 }, 0.95, 0.8, 'inout'); s.onFrame(t => { const p = Math.floor((t * 30 + 0.5) / 2) / 15; look.style.transform = `translate(${((g.x(p) - 372) * -0.9 - 60).toFixed(1)}px,${((g.z(p) + 640) * 1.3 - 230).toFixed(1)}px)`; });
    A.move({ x: 70, zoom: 1.27 }, 0, 1.9, 'none'); s.sfx('slide', 0.1, { gain: -4 }); s.sfx('page', 0.3, { gain: -6 });

    // A company has a door. You knock.
    const B = await shot(s, door, own, { ...ORANGE, x: 60, up: 290, zoom: 0.98, focus: 60, lens: 60 }), open = beat(s.at('cede') - 0.27), shut = B.add('door-blue', { x: 130, z: 160, h: 680 }).drop('company', { sfx: 'thump-deep', gain: -2 }).hide(open), wide = B.add('door-blue-open', { x: 127, z: 160, h: 680 }).show(open);
    [['office', -900, 1500, 560], ['house', -480, 1420, 300], ['shop', 700, 1430, 300], ['bank', 1130, 1500, 420], ['house', -1300, 1430, 300], ['office', 1560, 1520, 520]].forEach(([k, x, z, h]) => B.add(k, { x, z, h, soft: 14 })); B.add('plant', { x: 720, z: -1000, h: 600 });
    wide.put('person-suit', 'through', { h: 390, dy: 30 }); const you = B.add('person-red', { x: -560, z: -150, h: 300 }); B.thump(s.at('company'), 40, { not: [shut] });
    const go = beat(s.at('you have')), knock = beat(s.at('never')); you.walk({ x: -20, z: -40 }, go, Math.min(0.95, knock - go), { h: 26 }); [0, 0.2667, 0.5333].forEach(d => { you.hop(knock + d, { h: 16, dur: 0.2, tilt: 13 }); s.sfx('knock', knock + d + 0.07, { gain: 1 }); });
    s.sfx('latch', open, { gain: 1 }); const plate = named(B.add('nameplate', { x: 230, z: -210, w: 830 }), 'Cede & Co.').drop(name, { sfx: 'thump-deep', gain: 2, bounce: 0.02 }); you.hop(name, { x: -440, z: -20, h: 120, dur: 0.4, tilt: -14 }); B.thump(name, 34, { not: [plate, you] });
    B.move({ x: 90, zoom: 1.03 }, door, 3, 'none').move({ x: 160, up: 232, zoom: 1.08, focus: -80 }, name - 0.1, 1.2, 'std'); s.music('minimal', name, { gain: -15, fade: 0.05 });

    // Everybody has papers. Then one of them has nearly all the papers. Yours go last, and one neighbour keeps theirs: the word is "most".
    const C = await shot(s, own, null, { ...ORANGE, x: 0, up: 130, zoom: 0.965, focus: -160, lens: 42 }), most = s.at('most'), he = C.add('person-suit', { x: 0, z: 30, h: 430 }), STEP = 8, stack = [];
    [['person-white', -560, 330], ['person-green', -820, 40], ['person-blue', -690, -300], ['person-sand', 610, 360], ['person-sky', 850, 60], ['person-red', 700, -330], ['person-white', -260, 620], ['person-ink', 300, 640]].forEach(([who, x, z], i) => { const a = C.add(who, { x, z, h: 250 }), mine = who === 'person-red'; if (mine) a.hop(most + 1.25, { h: 40, tilt: -9 });
      for (let j = 0; j < 4; j++) { const low = j * 5, c = C.sheet({ x: x * 0.74 + (noise(i, j) - 0.5) * 16, y: low, z: z * 0.72 - 60 + (noise(j, i) - 0.5) * 12, w: 280, yaw: 16 + (noise(i, j + 5) - 0.5) * 16, art: 'certificate:Cede & Co.', order: j }); c.base = () => low; if (who !== 'person-sky') stack.push({ c, low, j, key: mine ? 9 - j : noise(i, 1) - j, pan: x / 1800 }); } });
    stack.sort((a, b) => a.key - b.key).forEach(({ c, low, j, pan }, i) => { const t = beat(most - 0.42 + 1.55 * (i / stack.length) ** 0.85), d = 0.3333, y = i * STEP; c.fly({ x: (noise(i, 11) - 0.5) * 34, y, z: (noise(i, 12) - 0.5) * 26 - 30, yaw: 16 + (noise(i, 13) - 0.5) * 22 }, t, d, { arc: 110 }); c.base = q => (q < t + d - 0.01 ? low : y); c.rank = q => (q < t ? j : i + 8); he.y.set(y + STEP, t + d); if (i % 6 === 0) s.sfx(i % 12 ? 'paper-slide' : 'paper-flip', t + 0.1, { gain: -3, pan }); });
    he.base = he.y; C.move({ zoom: 1 }, own, 1.6, 'none').move({ up: 236 }, most - 0.4, 2, 'inout'); named(C.add('nameplate', { x: 20, z: -330, w: 560 }), 'Cede & Co.');
  },

  // "It exists because in 1968, the stock market nearly drowned. Not in debt. In paper."
  async paper(s) {
    s.css(CSS); s.music('archive', 0, { gain: -14, fade: 0.1 }); const debt = 'not in debt';

    // Messengers carried shares from house to house. Then the paper won.
    const A = await shot(s, 0, debt, { ...BLUE, x: 60, up: 330, zoom: 0.98, focus: 120, lens: 60 }), hall = A.add('exchange', { x: 400, z: 560, h: 800 }), rider = A.add('bicycle-messenger', { x: -1250, z: 330, h: 380 }); rider.slide({ x: 1420, z: -520 }, 0.05, 1.75, 'none'); rider.y.add(0, 1.9, p => 5 * Math.abs(Math.sin(p * 40)));
    const year = A.block('1968', { x: -800, z: 70, h: 330, color: CREAM, yaw: 12 }); [0, 0.2, 0.55, 0.78].forEach((d, i) => year[i].drop(s.at('1968') + d * pace(s, '1968', 1.05) + 0.04, { gain: 1, rate: 1 - i * 0.03, jolt: 20 }));
    for (let i = 0; i < 6; i++) { const t = 0.35 + i * 0.2, x = -1250 + 2670 * (t - 0.05) / 1.75, z = 330 - 850 * (t - 0.05) / 1.75; A.sheet({ x: x - 90, y: 330, z: z + 30, w: 190, pitch: 70, yaw: 30 * i, order: i, both: true }).show(t).fly({ x: x - 150 + 60 * noise(i, 1), y: 2, z: z + 60 * noise(i, 2), pitch: 0, yaw: 30 * i + 70 }, t, 0.6, { ease: p => p * p }); }
    const flood = s.at('the stock'), long = s.at(debt) - flood, heaps = [[-740, 320, 600], [1090, 350, 620], [-300, 150, 620], [180, 150, 520], [720, 140, 540], [-880, -40, 700], [1150, -60, 740], [40, -90, 660], [560, -120, 680], [-430, -260, 760], [330, -300, 740], [-1010, -420, 800], [900, -420, 820], [-120, -500, 780], [-600, -690, 880], [420, -690, 880]];
    heaps.forEach(([x, z, w], i) => { const t = flood + 0.02 + 0.85 * long * (i / heaps.length) ** 0.8; A.add('paper-pile', { x, z, w, flip: i % 3 === 1, tilt: (noise(i, 6) - 0.5) * 9 }).drop(t, { sfx: i % 4 ? null : i % 8 ? 'paper-stack' : 'thump', gain: -1, jolt: 8, rate: 0.9 + 0.2 * noise(i, 1), dur: 0.27 }); });
    for (let i = 0; i < 16; i++) { const t = flood + 0.1 + i * 0.054 * long, x = -900 + 1800 * noise(i, 21), z = -500 + 900 * noise(i, 22); A.sheet({ x: x - 200, y: 1300, z, w: 250, pitch: 60, yaw: 300 * noise(i, 23), both: true }).show(t).fly({ x, y: 130, z: z - 100, pitch: 12, yaw: 300 * noise(i, 24), roll: 200 * noise(i, 25) }, t, 1.1, { ease: 'none' }); }
    hall.slide({ y: -250, tilt: -8 }, flood + 0.35, 0.77 * long, p => p * p * (3 - 2 * p)); A.move({ x: 100, up: 350, zoom: 1.06 }, 0, s.at(debt), 'none').note(NYSE, 'in 1968', 'nearly');
    s.sfx('paper-flip', 0.3, { gain: -3 }); s.sfx('riser', flood - 0.1, { gain: -8 });

    // One clerk, one desk, and a pile that does not stop. On "in paper" it leaves the frame, and the camera cannot catch up with it.
    const B = await shot(s, debt, null, { ...BLUE, x: 0, up: 330, zoom: 1, focus: 0 }), t0 = s.at(debt), inPaper = s.on('in paper'), slow = (inPaper - t0) / 0.94, clerk = B.add('person-sand', { x: -600, z: -180, h: 330 }); B.add('desk', { x: -450, z: 170, h: 520 }); B.add('paper-pile', { x: 700, z: -930, w: 720, soft: 14 });
    let y = 0; [0.12, 0.42, 0.72, 1.02, 1.12, 1.2, 1.28, 1.35, 1.42, 1.48, 1.54].map(d => d * slow).forEach((d, i) => { const lift = y, c = B.add('certificates-mid', { x: 270 + Math.sin(i * 2.3) * 16, y: lift, z: 60, w: 400, order: i, shadow: i ? 0 : 1, tilt: Math.sin(i * 1.7) * 1.6 }); c.base = () => lift; c.drop(t0 + d, { from: 900, dur: 0.2, bounce: 0, sfx: i > 3 && i !== 6 ? null : i % 2 ? 'paper-stack' : 'thump', gain: Math.min(2, -3 + i * 0.7), rate: 1 + i * 0.03 }); y += 484 * (400 / 793) / 0.883; if (i < 5) clerk.jolt(t0 + d, 14 + i * 4); });
    B.move({ up: 1560 }, inPaper + 0.05, 0.85, 'inout'); s.sfx('thump-deep', inPaper); s.sfx('whoosh', inPaper + 0.4, { gain: -6 }); s.musicStop(inPaper + 0.1, { fade: 0.25 });
  },

  // "And this October, Wall Street began moving those same shares onto a blockchain.
  //  So here's the question. When you buy the token, whose name goes on the list?"
  async token(s) {
    s.css(CSS); s.music('pulse', 0, { gain: -14 }); const began = 'began', so = 'so here\'s';

    // The news, and behind it the street.
    const A = await shot(s, 0, began, { ...YELLOW, x: -120, up: 250, zoom: 1.02, focus: -330, lens: 170 }), h = A.add('newspaper-blank', { x: -430, z: -330, h: 700 }).drop('this', { sfx: 'paper-slide', gain: 3, tilt: -6 }).slot('headline', { w: 600 }); h.className = 'head'; h.textContent = 'October 2026';
    A.add('exchange', { x: 540, z: 900, h: 600 }); A.add('person-ink', { x: 130, z: 420, h: 250 }); A.add('person-sky', { x: 800, z: 300, h: 250 }); A.move({ focus: 860 }, 'wall street', 0.5, 'inout').move({ x: 60 }, 1, 1.5, 'inout');

    // The same shares, on a new train.
    const B = await shot(s, began, so, { ...YELLOW, x: 0, up: 300, zoom: 0.98, focus: 40, lens: 110 }); B.add('exchange', { x: 620, z: 980, h: 540 }); B.add('certificates-mid', { x: 770, z: -640, w: 480 });
    const W = 1330, K = W / 950, train = B.add('cube-chain', { x: -1500, z: 0, w: W }), arrive = s.at(began), leave = beat(s.at('blockchain') + 0.42), away = p => p * p; train.slide({ x: 0 }, arrive, 0.85, 'std').slide({ x: 1800 }, leave, 0.9, away);
    [[290, 52], [532, 82], [772, 113], [1014, 146]].forEach(([u, v], i) => { const { anchor, w, h } = train.meta, X = (u - anchor[0] * w) * K, Y = (anchor[1] * h - v) * K / 0.883 + 6, from = s.at('same'), t = beat(from + [0.28, 0.48, 0.68, 0.87][i] * (leave - from)), c = B.sheet({ x: 560, y: 210, z: 800, w: 215, pitch: 80, yaw: 17, perch: true, both: true }).show(t - 0.4667); c.fly({ x: X, y: Y, z: 0, yaw: 377, pitch: 0 }, t - 0.4667, 0.4667, { arc: 260 }); c.base = q => (q < t - 0.01 ? 0 : Y); c.x.to(X + 1800, leave, 0.9, away); if (i !== 2) s.sfx('paper-slide', t - 0.02, { gain: 1, pan: -0.3 + i * 0.2 }); });
    B.move({ x: 40 }, arrive, 3, 'none').note(DTCC); s.sfx('slide', arrive + 0.1); s.sfx('whoosh', leave + 0.3, { gain: -4, pan: 0.4 });

    // You, the token, an empty plate. And then somebody else.
    const C = await shot(s, so, null, { ...YELLOW, x: -330, up: 215, zoom: 1.6, focus: 0, lens: 60 }), you = C.add('person-red', { x: -470, z: 0, h: 430 }), start = beat(s.at('when')) - 0.4, stop = beat(s.on('token')), H = 360; you.hop('question', { h: 26, tilt: 5 });
    const coin = await C.spin('token', { x: 0, z: 190, h: H }), real = C.add('token', { x: 0, z: 190, h: H }).show(stop); coin.drop('when', { sfx: 'coin', bounce: 0.06 }).hide(stop); coin.frame = t => 2 - 118 * (1 - Math.min(1, Math.max(0, (t - start) / (stop - start)))) ** 1.7; s.sfx('knock', stop, { gain: -2 }); real.jolt(stop, 8);
    const blank = C.add('nameplate', { x: 10, z: -260, w: 700 }).drop('whose name', { late: 0.22, sfx: 'thump-deep', gain: 1, bounce: 0.03 }); C.thump(s.at('whose name') + 0.22, 24, { not: [blank] });
    const him = C.add('person-suit', { x: 1240, z: 40, h: 445 }), list = s.at('goes on'); him.walk({ x: 480, z: 0 }, list - 0.1, 0.95, { h: 20, steps: 5 }); for (let i = 2; i <= 5; i += 3) s.sfx('knock', list - 0.1 + i * 0.19, { gain: -6 + i * 0.6, pan: 0.5 - i * 0.05 });
    const after = s.at('list', { edge: 'end' }); him.hop(after + 0.12, { h: 14, x: 420, dur: 0.2, tilt: -4 }).sound('tick', after + 0.3, { gain: -2 }); you.hop(after + 0.45, { h: 14, x: -414, dur: 0.2, tilt: 4 }).sound('tick', after + 0.63, { gain: -2 });
    C.move({ zoom: 1.7 }, so, s.at('buy') - s.at(so), 'none').move({ x: 0, up: 185, zoom: 1.04, focus: -110 }, s.at('buy'), 1.5, 'inout'); s.musicStop(s.at(so) - 0.05, { fade: 0.3 });
  },
} });
