// Act 4: quiz, notes, limits, cost, again, take. Can you pass a test and know nothing? What if your notes are wrong? What our tests can't tell you, what the method costs, and then it is the viewer's turn.
//
// The jokes are all made of things: a tea towel that hides a question, a weevil on every mistake, a book that lies in a phone's way, a parasol that finds no place on the equator, an orange that peels itself.
import { gsap } from 'gsap';
import { screens, source, svg } from 'kit';
import { shot, cut, prop, roll, card, sheet, write, scribble, label, calendar, phone, stand, come, slide, leave, hop, appear as shown, gone as hidden, onOrange, tile, read, div, put, HERE, PROPS, ORANGE, SQ, UNIT, FPS, noise, clamp } from './world.js';
import { lines, setting, question, inHead, needle, WEEK, hairless } from './things.js';

const DATA = await read('../data.json'), DAY = '24 December 2026';
/** The next of the twelve pictures a second, and a hair before it: what starts exactly on a picture looks different when you come to it from behind. A shot and its camera change on the same one. */
const onTick = t => Math.ceil(t * FPS - 1e-3) / FPS - 0.002, G = (s, a) => onTick(s.at(a)), F = 1 / FPS;
const jump = (s, t, view) => cut(s, Math.max(0, t - 0.004), view);
/** There, and not there, a hair before that picture is taken: or a thing that has to come with a cut is one picture late. */
const appear = (s, e, at, until) => shown(s, e, s.at(at) - 0.004, until === undefined ? undefined : s.at(until) - 0.004), gone = (s, e, at) => hidden(s, e, s.at(at) - 0.004);
const BODY = "'Schibsted Grotesk'", SERIF = "'Young Serif'";

/** A strip of white paper as wide as its printed words. */
const tape = (s, html, { size = 54, pad = 0.42, css = '', ...o } = {}) => sheet(s, { html, css: `white-space:nowrap;font:560 ${size}px/1.2 ${BODY};letter-spacing:-.01em;padding:${size * pad}px ${size * 0.72}px ${size * (pad + 0.05)}px;${css}`, ...o });
const LETTER = 'ABCD', option = (l, text) => `<b style="font:400 1.06em/1 ${SERIF};color:var(--pen);margin-right:.62em">${l}</b>${text}`;

// ------------------------------------------------------------------ quiz
/** One quiz as a small printed sheet: ten questions, each with its four real lengths. */
function quizSheet(s, q, { x, y, w = 104, h = 108, rot, parent }) {
  const e = sheet(s, { x, y, w, h, rot, parent }), W = w - 16, H = h - 16, cw = (W - 7) / 2, gh = H / 5; let d = '';
  q.q.forEach((o, i) => { const m = Math.max(...o.len), cx = 8 + (i % 2) * (cw + 7), cy = 8 + Math.floor(i / 2) * gh; o.len.forEach((n, j) => { d += `M${cx.toFixed(1)},${(cy + 2 + j * (gh - 4) / 4).toFixed(1)}h${(cw * n / m).toFixed(1)}`; }); });
  svg('path', { d, stroke: '#7f8db4', 'stroke-width': 2.6, fill: 'none' }, svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible', width: 4, height: 4 }, e)); return e;
}
/** One quiz question on the table: the tea towel over the question, the four real answers below it. */
function covered(s, parent, q, t, { from = 'right', drop = false } = {}) {
  const Q = sheet(s, { x: 960 - 830, y: 78, w: 1660, h: 176, rot: -0.4, parent, z: 2, html: q.q, css: `display:grid;place-content:center;font:640 76px/1.1 ${BODY};letter-spacing:-.02em` });
  const T = prop(s, 'towel', { x: 962, y: drop ? -262 : -330, size: 1.42, rot: drop ? -1 : 0.6, parent, z: 20 }), rows = LETTER.split('').map((l, i) => tape(s, option(l, q.options[l]), { x: 92 + [0, 26, 8, 18][i], y: 366 + i * 132, rot: [-0.5, 0.4, -0.2, 0.3][i], parent, z: 5 + i }));
  rows.forEach((r, i) => come(s, r, t + (drop ? 0.02 : 0.06) + i * (drop ? 0.09 : 0.14), { from, dist: 2000, dur: 0.42, turn: 2, sfx: i || drop ? null : 'paper-slide', gain: -12 }));
  return { Q, T, rows };
}
/** The towel is pulled away, over the upper edge of the table. */
const unveil = (s, T, at) => { const t = s.at(at); s.tl.to(T, { keyframes: [{ y: '-=70', scaleY: 0.96, rotation: -2 }, { y: '-=250', scaleY: 0.86, rotation: -6 }, { y: '-=520', scaleY: 0.8, rotation: -10 }, { y: '-=700', rotation: -14 }], duration: 4 * F, ease: 'none', easeEach: 'none' }, t); gone(s, T, t + 4 * F + 0.01); s.sfx('towel', t, { gain: -7 }); };
/** "Right.": a big orange tick over the letter of an answer. */
const right = (s, row, at, w = 150) => { scribble(s, row, 'tick', { x: -26, y: -46, w, h: 146 }, at, { width: 23, dur: 0.17, sfx: null }); s.sfx('ding', at, { gain: -13 }); };

function quiz(s) {
  s.music('curious', 0.1, { section: 'B', gain: -14, fade: 0.3 });
  const two = G(s, 'Ten questions'), three = G(s, 'sixty'), four = G(s, "Here's one"), five = G(s, 'this one'), six = G(s, 'nothing at all'), seven = G(s, 'you get half'), eight = G(s, 'Our guess'), [bread, bill] = DATA.shown;

  // the idea: the request goes off
  const A = shot(s, 0, two), p = phone(s, { x: 960, y: 1452, size: 3.5, rot: 0.8, px: 78, parent: A }), m = p.ask('Make me a multiple-choice quiz from this page: <span style="color:#6c789b">[...]</span>', 0.08, { type: 1.4 }); s.tl.to(m, { keyframes: { y: [-16, -5, 0], easeEach: 'none' }, duration: 3 * F, ease: 'none' }, 1.75); s.sfx('send', 1.75, { gain: -10 });

  // ten questions, four answers each: a quiz, laid out on the squares
  const B = shot(s, two, three), first = DATA.quizzes.find(q => q.page === 'bread' && q.model === 'haiku' && q.run === 2), rows4 = G(s, 'four answers'); jump(s, two, { x: 960, y: 480, zoom: 1.42 });
  for (let i = 0; i < 10; i++) {
    const x = 360 + i * SQ; come(s, sheet(s, { x: x + 7, y: 127, w: 106, h: 106, rot: (noise(i, 4) - 0.5) * 4, parent: B, html: String(i + 1), css: `display:grid;place-content:center;font:400 72px/1 ${SERIF};letter-spacing:-.03em;font-feature-settings:'lnum'` }), two + 0.02 + i * F * 0.92, { sfx: null });
    first.q[i].len.forEach((n, j) => { const e = sheet(s, { x: x + 9, y: 252 + j * 96, w: 102, h: 78, rot: (noise(i, j + 9) - 0.5) * 3, parent: B, html: `<div style="position:absolute;left:12px;top:31px;height:16px;width:${(78 * n / Math.max(...first.q[i].len)).toFixed(0)}px;background:#8a97bc"></div>` }); come(s, e, rows4 + j * 3 * F + (i % 2) * F, { sfx: i || j ? null : 'paper-flip', gain: -11 }); });
  }

  // sixty of them
  const C = shot(s, three, four); jump(s, three); const when = { seasons: ['the seasons', 120], bread: ['bread', 720], 'balance sheet': ['balance', 1320] }, seen = {}; screens.label(s, 'count', `60 quizzes, 600 questions, ${DAY}`, { at: three, until: four });
  DATA.quizzes.forEach((q, i) => { const k = seen[q.page] = (seen[q.page] ?? -1) + 1, e = quizSheet(s, q, { x: when[q.page][1] + (k % 4) * SQ + 8, y: 126 + Math.floor(k / 4) * SQ, rot: (noise(i, 2) - 0.5) * 5, parent: C }); come(s, e, G(s, 'sixty') - 0.02 + Math.floor(noise(i, 8) * 9) * F, { sfx: null, turn: 14 }); });
  s.sfx('paper-stack', G(s, 'sixty'), { gain: -9 });
  for (const [k, [word, x]] of Object.entries(when)) label(s, { seasons: 'seasons', bread: 'bread', 'balance sheet': 'balance sheets' }[k], { cx: x + 240, cy: 806, size: 60, parent: C, z: 9, at: word, sfx: null });

  // the first one, under a tea towel
  const D = shot(s, four, five), a = covered(s, D, bread, four); screens.label(s, 'answer', `Claude Haiku, ${DAY}`, { at: four, until: five });
  slide(s, a.T, { y: -262, rot: -0.4 }, 'covered', { dur: 0.34, sfx: null }); hop(s, a.rows[3], 'longest', { by: 0.035 }); slide(s, a.rows[3], { x: 74, y: 366 + 3 * 132 + 6, rot: 0 }, s.at('longest') + 0.34, { dur: 0.17, sfx: null });
  unveil(s, a.T, s.at('answer', { edge: 'end', offset: 0.14 })); right(s, a.rows[3], s.on('Right'));

  // the second one: now the viewer knows the trick
  const E = shot(s, five, six), b = covered(s, E, bill, five, { drop: true }); screens.label(s, 'answer', `Claude Opus, ${DAY}`, { at: five, until: six }); come(s, b.T, five, { sfx: 'towel', gain: -12, turn: 3 });
  hop(s, b.rows[1], s.at('this one', { edge: 'end', offset: 0.42 }), { by: 0.12 }); hop(s, b.rows[1], s.at('this one', { edge: 'end', offset: 0.84 }), { by: 0.16, sfx: null });
  right(s, b.rows[2], s.on('Right', { n: 2 })); unveil(s, b.T, s.at('again', { offset: 0.1 }));

  // the trick, on ten questions: always the longest
  const H = shot(s, six, seven), pick = s.at('always'); first.q.forEach((o, i) => {
    const c = sheet(s, { x: 72 + (i % 5) * 362, y: 84 + Math.floor(i / 5) * 426, w: 328, h: 386, rot: (noise(i, 21) - 0.5) * 2.4, parent: H }), m = Math.max(...o.len); if (i) come(s, c, six + (i % 5) * F * 0.5, { from: 'cut', sfx: null });
    o.len.forEach((n, j) => { const b = div(`position:absolute;left:32px;top:${44 + j * 82}px;width:${(264 * n / m).toFixed(0)}px;height:50px;background:#b9c6e2`, c); b._r = 0; b.style.transformOrigin = '0 50%'; if (o.longest[0] === j) { const u = pick + 0.02 + i * 0.118; s.tl.set(b, { backgroundColor: '#d9601a' }, u); s.tl.fromTo(b, { scaleY: 1 }, { keyframes: { scaleY: [1.5, 1.15, 1], easeEach: 'none' }, duration: 3 * F, ease: 'none', immediateRender: false }, u); if (i % 5 === 0) s.sfx('count', u, { gain: -12 }); } });
  });

  // all six hundred: one square is one quiz. Every card turns over: orange where the longest answer was the right one
  const K = shot(s, seven, eight), half = s.at('half'), luck = 'pure luck', X0 = 240, Y0 = 120, all = DATA.quizzes.flatMap(q => q.q).map((o, i) => ({ ...o, i })).sort((a, b) => b.hit - a.hit || a.i - b.i); screens.label(s, 'count', `60 quizzes, 600 questions, ${DAY}`, { at: seven, until: eight });
  field(s, K, all, { x: X0, y: Y0, at: half, dur: 1.0 });
  label(s, 'one square: 10 questions', { cx: 1448, cy: 76, size: 40, parent: K, z: 8 });
  label(s, '51.5% <small>the longest</small>', { x: 836, y: 744, size: 96, parent: K, z: 9, at: s.at('of them right', { edge: 'end', offset: 0.1 }), sfx: null });
  const v = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible;z-index:12', width: 4, height: 4 }, K), ln = svg('path', { d: `M${X0 + 358},96 C${X0 + 362},300 ${X0 + 357},520 ${X0 + 361},764`, fill: 'none', stroke: '#1e3c8c', 'stroke-width': 10, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 2' }, v), tl = s.at(luck); appear(s, ln, tl); s.tl.fromTo(ln, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: 'none', autoRound: false }, tl); s.sfx('pencil', tl, { gain: -8 });      // autoRound: GSAP would round the way, which is 1 long, to nothing or all of it
  label(s, '25% <small>luck</small>', { x: 316, y: 754, size: 72, parent: K, z: 9, at: 'a quarter', sfx: null });

  // why: a wrong answer can be short. A true one unfolds
  const M = shot(s, eight, null);  screens.label(s, 'answer', `Claude Opus, ${DAY}`, { at: eight });
  const Z = 78, ys = [120, 304, 488, 672], O = bill.options; [['A', 0], ['B', 1], ['D', 3]].forEach(([l, i]) => tape(s, option(l, O[l]), { size: Z, x: 84 + [0, 30, 0, 14][i], y: ys[i], rot: [-0.4, 0.5, 0, -0.3][i], parent: M, z: 4 + i }));
  const C3 = unfold(s, M, option('C', 'An invoice'), [[' that a customer', 'that takes'], [' has not', 'more words'], [' paid yet', 'words']], { x: 96, y: ys[2], size: Z, hop: 'to be true' }); scribble(s, C3, 'tick', { x: -20, y: -50, w: 190, h: 186 }, s.at('words', { edge: 'end', offset: 0.12 }), { width: 27, dur: 0.17, gain: -6 });
}

/** Six hundred questions as small paper cards in columns; at `at` they turn over from left to right, in twelve steps. */
function field(s, parent, all, { x, y, cols = 24, rows = 25, w = 60, h = 24, at, dur }) {
  const S = 2, c = Object.assign(document.createElement('canvas'), { width: (cols * w + 40) * S, height: (rows * h + 40) * S }); c.style.cssText = `position:absolute;left:${x - 20}px;top:${y - 20}px;width:${cols * w + 40}px;height:${rows * h + 40}px`; parent.appendChild(c); const g = c.getContext('2d'); let was = -9;
  const paint = n => { g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, cols * w + 40, rows * h + 40); all.forEach((o, i) => {
    const col = Math.floor(i / rows), row = i % rows, turned = col < n - 1, edge = col === n - 1 || col === n - 2 && n < cols, hit = i < 309, W = w - 5, H = edge ? 6 : h - 4.5, m = Math.max(...o.len);
    g.save(); g.translate(20 + col * w + w / 2, 20 + row * h + h / 2); g.rotate((noise(i, 5) - 0.5) * 0.05); g.shadowColor = 'rgba(26,40,74,.34)'; g.shadowBlur = 3 * S; g.shadowOffsetX = 1.4 * S; g.shadowOffsetY = 2 * S; g.fillStyle = turned && hit ? '#d9601a' : '#fdfdfb'; g.fillRect(-W / 2, -H / 2, W, H); g.shadowColor = 'transparent';
    if (!edge) { if (turned && hit) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-2.5, 5); g.lineTo(8, -5.5); g.stroke(); }
      else o.len.forEach((k, j) => { g.fillStyle = o.longest[0] === j ? (turned ? '#8a97bc' : '#d9601a') : '#c9d3e8'; g.fillRect(-W / 2 + 4, -H / 2 + 2.6 + j * 4, (W - 8) * k / m, 2.6); }); }
    g.restore(); }); };
  s.onFrame(t => { const n = t < at ? -1 : Math.min(cols + 1, Math.floor((t - at) / dur * (cols + 1)) + 1); if (n !== was) { was = n; paint(n); } }); s.sfx('paper-flip', at, { gain: -10 }); return c;
}
/** A strip of paper that is folded behind its first words and opens, one fold for each phrase. */
function unfold(s, parent, head, folds, { x, y, size, z = 9, hop: jumpAt }) {
  const pad = size * 0.42, line = `position:absolute;top:0;white-space:pre;font:560 ${size}px/1.2 ${BODY};letter-spacing:-.01em;background:var(--paper);box-shadow:var(--shadow);transform-origin:0 50%;height:${size * 1.2 + pad * 2}px;box-sizing:border-box;padding-top:${pad}px;`, e = div(`position:absolute;left:${x}px;top:${y}px;z-index:${z}`, parent); e._r = 0; e.style.transformOrigin = '200px 60px';
  const last = folds.length, parts = [head, ...folds.map(f => f[0])].map((h, i) => { const q = div(line + `left:0;padding-left:${i ? 0 : size * 0.72}px;padding-right:${i === last ? size * 0.72 : 0}px;z-index:${9 - i}`, e, '', h); return q; }); let u = 0;
  parts.forEach((q, i) => { q.style.left = u + 'px'; u += q.offsetWidth - (i ? 0 : 0); });
  const flap = div(line + `left:${parts[0].offsetWidth}px;width:${size * 0.72}px;z-index:8`, e); gone(s, flap, folds[0][1]);
  folds.forEach(([, when], i) => { const q = parts[i + 1], t = s.at(when), shade = div('position:absolute;inset:0;background:linear-gradient(90deg,rgba(26,40,74,.34),rgba(26,40,74,.08))', q); appear(s, q, t); s.tl.fromTo(q, { scaleX: 0.36 }, { keyframes: { scaleX: [0.8, 1], easeEach: 'none' }, duration: 2 * F, ease: 'none' }, t); gone(s, shade, t + 2 * F); div('position:absolute;left:0;top:0;bottom:0;width:14px;background:linear-gradient(90deg,rgba(26,40,74,.17),transparent)', q); s.sfx('paper-flip', t, { gain: -8 + i }); });
  if (jumpAt) hop(s, e, jumpAt, { by: 0.05, sfx: null }); return e;
}

// ------------------------------------------------------------------ notes
/** One picture after the other: e gets the next set of properties at every tick of the clock. */
const frames = (s, e, at, list, every = 1) => { const t = Math.max(0.002, s.at(at)); list.forEach((v, i) => v && s.tl.set(e, v, t + i * every * F)); return e; };
/** A weevil: a mistake that has crept in. path: [[at, x, y, heading], ...]: it walks from point to point, nose first, and sits still where two points are the same. */
function weevil(s, path, { size = 1, parent, z = 40, until, tick = false } = {}) {
  const e = div(`position:absolute;left:0;top:0;width:0;height:0;z-index:${z}`, parent), legs = ['beetle-1', 'beetle-2', 'beetle-3'].map(n => prop(s, n, { x: 0, y: 0, size, parent: e })), P = path.map(([a, ...r]) => [s.at(a), ...r]), end = until === undefined ? 1e9 : s.at(until), way = i => { const a = P[i], b = P[i + 1]; return b && Math.hypot(b[1] - a[1], b[2] - a[2]) > 2; }, turn = i => { for (; i >= 0; i--) { if (P[i][3] !== undefined) return P[i][3]; if (way(i)) return Math.atan2(P[i + 1][1] - P[i][1], P[i][2] - P[i + 1][2]) * 180 / Math.PI; } return 0; };
  s.onFrame(t => {
    const on = t >= P[0][0] - 1e-3 && t < end - 1e-3; put(e, 'visibility', on ? 'inherit' : 'hidden'); if (!on) { for (const l of legs) put(l, 'visibility', 'hidden'); return; } let i = 0; while (i + 1 < P.length && t >= P[i + 1][0] - 1e-3) i++;
    const a = P[i], b = P[i + 1], k = Math.round(t * FPS), go = way(i), p = go ? clamp((t - a[0]) / (b[0] - a[0])) : 0, x = a[1] + (go ? (b[1] - a[1]) * p : 0), y = a[2] + (go ? (b[2] - a[2]) * p : 0), h = go && P[i][3] === undefined ? Math.atan2(b[1] - a[1], a[2] - b[2]) * 180 / Math.PI : turn(i), step = go ? k % 2 : noise(k, 77 + P.length) > 0.9 ? 1 : 2;
    legs.forEach((l, j) => put(l, 'visibility', j === step ? 'inherit' : 'hidden')); put(e, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(h + (go ? (noise(k, 31) - 0.5) * 12 : 0)).toFixed(1)}deg)`);
  });
  if (tick) P.forEach((q, i) => { if (way(i)) for (let u = q[0]; u < P[i + 1][0]; u += 0.25) s.sfx('tick', u, { gain: -19, rate: 1.7 }); }); return e;
}

const NOTES = ['The Earth goes round the Sun once a year and spins around its axis', 'The axis leans by about <u>32.5</u> degrees, always the same way', 'In June our half (the north) leans towards the Sun', 'Summer: the lean brings our half <u>closer</u> to the Sun, so it gets warmer', 'The Sun stands higher at noon in summer', 'Summer days are longer: London over 16 hours of daylight, in winter under 8', 'Around 3 January the Earth is <u>farthest</u> from the Sun', 'Sydney has summer when London has winter', "Near the equator there's no summer or winter (Singapore)", 'The hottest weeks come about a month after the longest day'];
const PAGE = { w: 1600, h: 1000 };
/** Our own page of notes, line for line as we gave it to the AI, with a ring from a coffee cup. page.bad = the middle of the three planted mistakes, in px of the page. */
function page(s, { x = 160, y = 40, rot = -0.8, parent, z, ...how } = {}) {
  const e = sheet(s, { x, y, ...PAGE, rot, parent, z, ...how, css: 'overflow:hidden' }), hand = (html, top, size) => { const q = div(`left:66px;top:${top}px;font-size:${size}px;line-height:1.5`, e, 'k-row', html); q.dataset.lint = 'off'; for (const u of q.querySelectorAll('u')) { u.style.textDecoration = 'none'; u.style.display = 'inline-block'; } return q; };
  div('position:absolute;left:1034px;top:392px;width:470px;height:470px;border-radius:50%;background:radial-gradient(circle closest-side,transparent 82%,rgba(122,74,32,.16) 85%,rgba(112,64,24,.42) 91%,rgba(122,74,32,.20) 94%,transparent 97%);-webkit-mask-image:conic-gradient(#000 0 58%,rgba(0,0,0,.35) 66%,#000 80%);mask-image:conic-gradient(#000 0 58%,rgba(0,0,0,.35) 66%,#000 80%)', e); for (const [a, b, r] of [[980, 830, 15], [948, 868, 7], [1010, 884, 5], [1532, 470, 8]]) div(`position:absolute;left:${a}px;top:${b}px;width:${r * 2}px;height:${r * 1.8}px;border-radius:50%;background:rgba(122,74,32,.30)`, e);
  div('position:absolute;left:50%;top:0;bottom:0;width:34px;background:linear-gradient(90deg,transparent,rgba(26,40,74,.07) 48%,rgba(255,255,255,.8) 52%,transparent)', e);
  const T = hand('My notes: why there are seasons', 24, 60); T.style.color = '#16244a'; e.lines = NOTES.map((l, i) => hand(l, 146 + i * 82, 40)); e.bad = e.lines.flatMap(l => { const u = l.querySelector('u'); return u ? [{ x: l.offsetLeft + u.offsetLeft + u.offsetWidth / 2, y: l.offsetTop + u.offsetTop + u.offsetHeight / 2, w: u.offsetWidth }] : []; }); return e;
}
const at = (P, b) => [P._x + b.x, P._y + b.y];

function notes(s) {
  s.music('lofi', 0.1, { gain: -15, fade: 0.4 });
  const two = G(s, 'We planted'), closer = G(s, 'mistakes'), far = G(s, 'in ours'), three = G(s, 'and asked'), four = G(s, 'The two bigger'), five = G(s, 'The smallest'), close = G(s, 'at least one'), six = G(s, 'eight times'), seven = G(s, 'begin like'), eight = G(s, 'wrong'), nine = G(s, 'not one');

  // the page: somebody was here with a cup, and somebody else was under it
  const A = shot(s, 0, two), P = page(s, { parent: A }); jump(s, 0, { x: 965, y: 472, zoom: 1.2 }); const cx = P._x + 1269, cy = P._y + 627;
  weevil(s, [[0, cx - 10, cy + 20, -20], ['trap', cx - 10, cy + 20, -20], [s.at('trap') + 0.55, cx - 10, cy + 20, 14], [s.at('trap') + 1.3, cx + 330, cy - 760]], { size: 1.15, parent: A }); const cup = prop(s, 'cup', { x: cx, y: cy, size: 0.95, parent: A, z: 50 }); slide(s, cup, { x: cx + 760, y: cy + 160, rot: 14 }, 'trap', { dur: 0.5, sfx: 'china', gain: -12 });
  // three words, three weevils
  const B = shot(s, two, three), Q = page(s, { parent: B }), W = Q.bad.map(b => at(Q, b)), view = i => ({ x: W[i][0] + 6, y: W[i][1] + 34, zoom: 3.7, rot: -0.8 }); jump(s, two, view(0)); jump(s, closer, view(1)); jump(s, far, view(2));
  weevil(s, [[two, W[0][0] + 24, W[0][1] + 260], [two + 0.42, W[0][0] + 4, W[0][1] + 66, 4]], { parent: B }); weevil(s, [[closer - 0.17, W[1][0] - 130, W[1][1] + 210], [closer + 0.33, W[1][0] + 4, W[1][1] + 66, -7]], { parent: B }); weevil(s, [[far - 0.17, W[2][0] + 150, W[2][1] + 190], [far + 0.33, W[2][0] + 10, W[2][1] + 66, 9]], { parent: B });

  // flashcards, please: the page is cut into ten, and the weevils stay where they are
  const C = shot(s, three, four), cw = PAGE.w / 5, tops = [0, 468], tall = [468, PAGE.h - 468], X = 160, Y = 30, cutAt = three + 0.05, apart = G(s, 'flashcards'); jump(s, three); const bits = Array.from({ length: 10 }, (_, i) => {
    const c = i % 5, r = Math.floor(i / 5), e = div(`position:absolute;left:${X + c * cw}px;top:${Y + tops[r]}px;width:${cw}px;height:${tall[r]}px;z-index:${3 + i}`, C), q = div('position:absolute;inset:0;overflow:hidden;background:var(--paper)', e), P1 = page(s, { x: -c * cw, y: -tops[r], rot: 0, parent: q }); e._x = X + c * cw; e._y = Y + tops[r]; e._r = 0; P1.style.boxShadow = 'none';
    P1.bad.forEach((b, k) => { if (Math.floor(b.x / cw) === c && +(b.y + 30 > tops[1]) === r) weevil(s, [[0, b.x - c * cw + 4, b.y - tops[r] + 62, [4, -7, 9][k]]], { parent: e }); });
    const side = c < 2 ? -1 : 1; s.tl.to(e, { x: side * 15, duration: 0.001 }, cutAt + 0.36 + (r ? -0.17 : 0)); const go = apart + 0.02 + Math.abs(c - 1.5) * F + r * F; s.tl.set(e, { boxShadow: '1px 2px 3px rgba(26,40,74,.26),7px 11px 22px rgba(26,40,74,.22)' }, cutAt + 0.36);
    frames(s, e, go, [{ x: (c - 2) * 20 * 0.6, y: (r - 0.5) * 20, rotation: (noise(i, 3) - 0.5) * 5 }, { x: (c - 2) * 34, y: (r - 0.5) * 40, rotation: (noise(i, 6) - 0.5) * 4.4 }, { x: (c - 2) * 30, y: (r - 0.5) * 34, rotation: (noise(i, 9) - 0.5) * 3 }]); return e;
  });
  const sc = prop(s, 'scissors-top', { x: X + 2 * cw + 4, y: 1080, size: 0.92, parent: C, z: 60 }); s.tl.to(sc, { y: -1520, duration: 0.62, ease: 'none' }, cutAt); s.onFrame(u => put(sc.im, 'transform', `scaleX(${Math.round(u * FPS) % 2 ? 0.66 : 1})`)); sc.im.style.transformOrigin = `${sc.d.origin[0] * sc.f}px 50%`; s.sfx('scissors', cutAt, { gain: -6 }); s.sfx('paper-flip', apart, { gain: -11 });

  // the frying pans: two big ones toss the mistake out, the small one brings it along
  const D = shot(s, four, six), HAND = `<div style="position:absolute;left:0;right:0;top:42px;font:400 116px/1.3 'Playwrite GB S';color:var(--pen);letter-spacing:-.02em">32.5</div><div style="position:absolute;left:0;right:0;top:226px;font:400 44px/1.4 'Playwrite GB S';color:var(--pen)">degrees</div>`, PRINT = (n, rest) => `<div style="font:560 40px/1.2 ${BODY}">About</div><div style="font:680 104px/1.04 ${BODY};letter-spacing:-.03em">${n}</div><div style="font:560 40px/1.24 ${BODY}">${rest}</div>`;
  const pan = (x, size, name, print, when, stays) => {
    const y = 432, e = prop(s, 'pan', { x, y, size, parent: D, z: 3 + size * 4 | 0 }), k = size / 0.95, w = div(`position:absolute;left:0;top:0;width:0;height:0;z-index:5`, e), c = div(`position:absolute;left:0;top:0;width:0;height:0;transform:scale(${k})`, w), face = (html, on) => { const f = div(`left:-245px;top:-172px;width:490px;height:344px;display:grid;place-content:center;text-align:center;${on ? '' : 'visibility:hidden'}`, c, 'k-paper', html); return f; }, A1 = face(HAND, true), B1 = face(print, false), t = s.at(when);
    frames(s, e, t - F, [{ y: 14 }, { y: -26 }, { y: -8 }, null, null, { y: 10 }, { y: 0 }]); frames(s, w, t, [{ y: -40, scaleY: 0.94, scaleX: 1.06 }, { y: -110, scaleX: 1.16, scaleY: 0.5 }, { y: -140, scaleX: 1.2, scaleY: 0.1 }, { y: -120, scaleX: 1.18, scaleY: 0.62 }, { y: -50, scaleX: 1.1, scaleY: 1.06 }, { y: 0, scaleX: 1, scaleY: 0.98 }, { scaleY: 1 }]); gone(s, A1, t + 3 * F); appear(s, B1, t + 3 * F);
    const g = div(`position:absolute;left:0;top:0;width:0;height:0;z-index:9;transform:scale(${k})`, e), h = div('position:absolute;left:0;top:0;width:0;height:0', g); weevil(s, [[0, 124, 34, -16]], { parent: h, size: 0.95 });
    if (stays) frames(s, h, t, [{ y: -40 }, { y: -130, rotation: 30, scale: 1.2 }, { y: -190, rotation: 80, scale: 1.3 }, { y: -210, rotation: 170, scale: 1.34 }, { y: -170, rotation: 260, scale: 1.3 }, { y: -80, rotation: 330, scale: 1.16 }, { y: 0, rotation: 368, scale: 0.94 }, { rotation: 358, scale: 1 }, { rotation: 360 }]);
    else { frames(s, h, t, [{ y: -60, rotation: 20 }, { x: -120, y: -260, rotation: 110, scale: 1.25 }, { x: -300, y: -420, rotation: 220, scale: 1.4 }, { x: -520, y: -640, rotation: 340, scale: 1.5 }, { x: -760, y: -980, rotation: 450, scale: 1.5 }]); gone(s, h, t + 5 * F); }
    if (name !== 'Opus') s.sfx('scrape', t - F, { gain: -11 }), s.sfx('paper-flip', t + 5 * F, { gain: -10 }); label(s, name, { cx: x, cy: y + 302 * size + 46, size: Math.max(28, 54 * Math.min(1, size)), parent: D, z: 12 }); return e;
  };
  pan(300, 0.62, 'Haiku', PRINT('32.5', 'degrees, and it always<br>leans the same way.'), 'copied', true); pan(1010, 0.95, 'Sonnet', PRINT('23.5', 'degrees, and it points<br>the same way all year.'), s.at('put them right') - 0.16); pan(1830, 1.25, 'Opus', PRINT('23.5', 'degrees, and it always<br>leans the same way.'), s.at('put them right') + 0.01);
  jump(s, four, { x: 1432, y: 492, zoom: 1.03 }); jump(s, five, { x: 318, y: 470, zoom: 1.86 }); jump(s, close, { x: 322, y: 440, zoom: 4.6 }); screens.label(s, 'answer', `Claude Sonnet and Opus, ${DAY}`, { at: four, until: five }); screens.label(s, 'answer', `Claude Haiku, ${DAY}`, { at: five, until: six });

  // eight of ten
  const E = shot(s, six, seven); jump(s, six); screens.label(s, 'count', `Claude Haiku, 10 sets of flashcards, ${DAY}`, { at: six, until: seven }); const bitten = [0, 1, 2, 4, 5, 6, 8, 9];
  for (let i = 0; i < 10; i++) { const x = 206 + (i % 5) * 377, y = 236 + Math.floor(i / 5) * 316; stack(s, { x, y, w: 296, h: 196, seed: i, parent: E }); const n = bitten.indexOf(i); if (n >= 0) { const u = six + 0.05 + n * F; weevil(s, [[u, x + 26, y + 200, 0], [u + 0.25, x + 14 + noise(i, 4) * 30, y + 8, (noise(i, 2) - 0.5) * 40]], { parent: E, size: 1.5, z: 30, tick: false }); s.sfx('tick', u, { gain: -11, rate: 1.4 }); } }
  label(s, '8 of 10', { cx: 960, cy: 806, size: 104, parent: E, z: 50, at: s.at('eight times') + 0.12, gain: -8 });

  // the line that helps, across the top of the page, and the weevils take their leave
  const H = shot(s, seven, nine), R = page(s, { y: 88, parent: H }), V = R.bad.map(b => at(R, b)), L = sheet(s, { x: 120, y: 34, w: 1680, h: 176, rot: 0.5, parent: H, z: 20 }), run = eight + 0.02; come(s, L, 'like this', { from: 'right', dist: 1900, dur: 0.42, turn: 3, sfx: null }); jump(s, seven, { x: V[0][0] + 160, y: V[0][1] - 40, zoom: 1.9, rot: -0.8 }); jump(s, G(s, 'First'));
  const line = write(s, L, 'First tell me what in my notes is wrong.', { base: 118, x: 58, size: 74, at: 'First', until: 'wrong', sfx: null }); s.sfx('pencil', 'First', { gain: -10 }); scribble(s, L, 'under', { x: line.offsetLeft + line.word('wrong').offsetLeft, y: 116, w: line.word('wrong').offsetWidth, h: 16 }, eight + 0.32, { width: 10, dur: 0.2, sfx: null });
  weevil(s, [[seven, V[0][0] + 4, V[0][1] + 66, 4], [run, V[0][0] + 4, V[0][1] + 66], [run + 0.95, -160, V[0][1] + 190]], { parent: H }); weevil(s, [[seven, V[1][0] + 4, V[1][1] + 66, -7], [run + 0.17, V[1][0] + 4, V[1][1] + 66], [run + 1.12, 2080, V[1][1] - 60]], { parent: H, tick: false }); weevil(s, [[seven, V[2][0] + 10, V[2][1] + 66, 9], [run + 0.34, V[2][0] + 10, V[2][1] + 66], [run + 1.05, V[2][0] - 260, 1230]], { parent: H, tick: false });

  // forty clean sets; the last weevil finds no way in
  const J = shot(s, nine, null); screens.label(s, 'count', `All three sizes, 40 sets of flashcards, ${DAY}`, { at: nine }); for (let i = 0; i < 40; i++) stack(s, { x: 123 + (i % 10) * 186, y: 142 + Math.floor(i / 10) * 172, w: 146, h: 104, seed: i + 30, parent: J }); label(s, '40 of 40 clean', { cx: 960, cy: 812, size: 84, parent: J, z: 30, at: 'one mistake', gain: -9 });
  weevil(s, [[nine, 1700, 900, -60], [nine + 0.3, 1610, 806], [nine + 0.62, 1610, 806, 0], [nine + 0.95, 1640, 812, 60], [nine + 1.5, 2010, 930]], { parent: J, size: 1.25, z: 40 });
}
/** A little pile of flashcards. x, y: its middle. */
function stack(s, { x, y, w, h, seed, parent }) {
  const r = (i, a) => (noise(i, seed * 3 + 1) - 0.5) * 2 * a, k = w / 150; for (let i = 0; i < 4; i++) { const e = div(`left:${x - w / 2 + r(i, 5 * k)}px;top:${y - h / 2 + r(i + 5, 4 * k) + (3 - i) * 3 * k}px;width:${w}px;height:${h}px;transform:rotate(${r(i + 9, 3).toFixed(2)}deg)`, parent, 'k-paper'); if (i === 3) for (const [a, b, c] of [[0.13, 0.26, 0.62], [0.13, 0.50, 0.74], [0.13, 0.70, 0.40]]) div(`position:absolute;left:${a * w}px;top:${b * h}px;width:${(c + r(b * 10 | 0, 0.08)) * w}px;height:${6.5 * k}px;background:#a9b5d2`, e); }
}

// ------------------------------------------------------------------ limits
/** The table goes on: cloth for the shots in which a card is as small as a stamp. */
const moreCloth = parent => div(tile('top', -6000, -4800, 18000, 9600, 960, 960), parent);

function limits(s) {
  s.musicStop(0.05, { fade: 0.4 });
  const two = G(s, 'The other experiments'), none = s.at('but none'), three = G(s, 'We tried'), four = G(s, 'And an AI'), wrong = s.at('wrong'), pass = s.at('you pass'), check = s.at('check it');

  // the three lines on a very large table, and on the empty part of it: you
  const A = shot(s, 0, four, 'top', { creases: false }); moreCloth(A); const L = lines(s, { x: 180, y: 90, have: 6, parent: A, rot: -0.8 }); L.dataset.lint = 'off'; const FAR = { x: 2660, y: -230, zoom: 0.25 };
  s.camTo({ x: 960, y: 560, zoom: 0.94, rot: 0 }, 0, 0); s.camTo(FAR, 0.15, 2.15, 'inout'); label(s, 'not tested: you', { cx: 4170, cy: -1010, size: 250, rot: -1.5, parent: A, z: 6, at: s.at('you', { n: 2 }), sfx: 'knock', gain: -14 });
  // over there: what the others tested. And how far that is from here
  const X = 7560, Y = -640, I = div('position:absolute;left:0;top:0', A); appear(s, I, two); [0, 1, 2, 3, 4, 5, 6].forEach(i => prop(s, 'sugar', { x: X - 620 + i * 122, y: Y + 210, size: 1.2, parent: I, z: 4 })); [0, 1, 2, 3].forEach(i => prop(s, 'sugar', { x: X - 620 + i * 122, y: Y + 400, size: 1.2, parent: I, z: 4 }));
  sheet(s, { x: X - 560, y: Y - 330, w: 560, h: 370, rot: -3, parent: I, z: 3, html: 'mashua', css: `display:grid;place-content:center;font:400 118px/1 ${SERIF};letter-spacing:-.02em` }).dataset.lint = 'off'; prop(s, 'boat', { x: X + 360, y: Y - 190, size: 0.92, parent: I, z: 5 }); const C = calendar(s, { x: X + 330, y: Y + 20, w: 330, h: 400, days: [['', '8', 'day']], rot: 3, parent: I, z: 5 }); C.dataset.lint = 'off';
  label(s, 'tested: learning', { cx: X - 160, cy: Y - 1010, size: 250, rot: 1, parent: I, z: 7 });
  s.camTo({ x: X, y: Y + 10, zoom: 0.94 }, two - 0.004, 0); s.camTo({ x: 4290, y: -330, zoom: 0.21 }, none - 0.1, 1.5, 'inout');
  // round the card: one maker, one question, one day
  s.camTo({ x: 1130, y: 560, zoom: 0.43 }, three - 0.004, 0); const near = { size: 128, parent: A, z: 8, sfx: 'knock', gain: -14 };
  const p = phone(s, { x: -520, y: 260, size: 1.15, rot: -5, parent: A, z: 5 }); p.view.style.background = '#f7f9fd'; for (let i = 0; i < 6; i++) div(`position:absolute;left:9%;top:${15 + i * 9}%;width:${[78, 70, 82, 60, 74, 40][i]}%;height:3%;border-radius:8px;background:#c9d3e8`, p.view); come(s, p, s.at("one maker's") - 0.12, { from: 'left', dist: 2200, dur: 0.42, sfx: null }); label(s, 'one maker', { cx: -520, cy: 990, rot: 1, ...near, at: "one maker's" });
  const o = prop(s, 'orange-top', { x: 2560, y: -30, size: 1.5, parent: A, z: 5 }); come(s, o, s.at('one question') - 0.12, { from: 'drop', sfx: null }); label(s, 'one question', { cx: 2560, cy: 420, rot: -1, ...near, at: 'one question' });
  const d = calendar(s, { x: 2330, y: 660, w: 470, h: 570, days: [['Thursday', '24', 'December 2026']], rot: 3, parent: A, z: 5 }); d.dataset.lint = 'off'; come(s, d, s.at('one day') - 0.12, { from: 'right', dist: 2200, dur: 0.42, sfx: null }); label(s, 'one day', { cx: 2560, cy: 1420, rot: 1, ...near, at: 'one day' });

  // an answer with something in it. It is passed on, and a good old book lies in its way
  const B = shot(s, four, null); jump(s, four, { x: 520, y: 580, zoom: 1.75 }); jump(s, G(s, 'you pass'));
  const q = phone(s, { x: 452, y: 690, size: 1.62, rot: 0, parent: B, z: 5 }); q.view.style.background = '#fff'; const text = div('position:absolute;inset:0', q.view); [[86, 74, 80, 52], [88, 70, 84, 78, 36], [66, 84, 58]].reduce((y, part) => { part.forEach((w, i) => div(`position:absolute;left:8%;top:${y + i * 5.4}%;width:${w * 0.94}%;height:2.3%;border-radius:9px;background:#aab6d3`, text)); return y + part.length * 5.4 + 3.4; }, 11);
  const bx = 1400; s.tl.to(q, { x: 236, duration: check - pass - 0.02, ease: 'none' }, pass); s.sfx('paper-slide', pass, { gain: -14 }); const book = prop(s, 'book', { x: bx, y: 520, size: 0.98, parent: B, z: 9 }), sl = book.spot('label'); div(`position:absolute;left:${sl.x}px;top:${sl.y}px;width:${sl.w}px;height:${sl.h}px;display:grid;place-content:center;font:400 56px/1 ${SERIF};letter-spacing:-.01em;color:#3a3323`, book, '', 'Astronomy'); come(s, book, check - 2 * F, { from: 'drop', turn: 4, sfx: 'thump-deep', gain: -4 });
  frames(s, q, check + F, [{ x: 246, rotation: 0.6 }, { x: 214, rotation: -0.9 }, { x: 226, rotation: 0.3 }, { x: 222, rotation: 0 }]);
  weevil(s, [[wrong, 452 + 250, 1010, -28], [wrong + 0.7, 452 + 36, 560, -28], [wrong + 0.75, 452 + 36, 560, -28]], { parent: B, size: 1.5, z: 6, until: pass, tick: true });
  weevil(s, [[pass, 0, 0, -28], [check + 0.55, 0, 0, -28], [check + 0.85, 0, 0, -96], [check + 0.95, 0, 0], [check + 2.0, -900, -170]], { parent: rider(s, q, 452 + 36, 560, B), size: 1.5, tick: false });
}
/** Something that rides on another thing: its place moves as that thing moves. */
function rider(s, on, x, y, parent, z = 7) { const e = div(`position:absolute;left:${x}px;top:${y}px;width:0;height:0;z-index:${z}`, parent); s.onFrame(() => put(e, 'transform', `translate(${gsap.getProperty(on, 'x')}px,${gsap.getProperty(on, 'y')}px)`)); return e; }

// ------------------------------------------------------------------ cost
/** The card, line one filled in for once with something else. at: when the rest of it is written; without it, it stands there. 'cost' ends on this picture and 'again' begins with it, so that it can be read. */
function pension(s, parent, at) {
  const L = lines(s, { parent, rot: -0.8 }), still = { dur: 0.01, pencil: false, sfx: null }, [a, b, c, d] = ['I want to understand', 'how my pension works.', 'My first guess:', 'a pot with my name on it.'].map((html, i) => ({ html, row: i >> 1 })), put_ = (q, x, when, dur, i) => write(s, L, q.html, { row: q.row, x, size: 58, at: when ?? 0, ...(when === undefined ? still : { dur, sfx: i ? null : 'pencil', gain: -10 }) });
  L.number(1); for (const i of [3, 4, 5]) L.write(i, 0, still).dataset.lint = 'off'; for (const n of L.querySelectorAll('div')) if (/^[123]$/.test(n.textContent)) n.dataset.lint = 'off'; const one = put_(a, 150), two = put_(c, 150); put_(b, 150 + one.offsetWidth + 20, at, 0.5); put_(d, 150 + two.offsetWidth + 20, at === undefined ? undefined : at + 0.72, 0.62, 1); return L;
}
const PENSION = { x: 962, y: 408, zoom: 1.2 };
/** The two kitchen scales. They stand on the table; what was put on them is the same. */
function scales(s, parent, y) { return [['learned', 596], ['felt like', 1324]].map(([name, x]) => {
  const e = prop(s, 'scale', { x, y, size: 0.86, parent, z: 4 }), a = e.spot('anchor'), r = 0.70 * e.k, v = svg('svg', { style: `position:absolute;left:${a.x}px;top:${a.y}px;overflow:visible`, width: 4, height: 4 }, e);
  for (let g = -90; g <= 90; g += 15) { const w = g * Math.PI / 180, big = g % 45 === 0; svg('path', { d: `M${(Math.sin(w) * r * (big ? 0.72 : 0.82)).toFixed(1)},${(-Math.cos(w) * r * (big ? 0.72 : 0.82)).toFixed(1)} L${(Math.sin(w) * r * 0.95).toFixed(1)},${(-Math.cos(w) * r * 0.95).toFixed(1)}`, stroke: '#16244a', 'stroke-width': big ? 5 : 2.4 }, v); }
  const words = [['less', -1], ['more', 1]].map(([word, side]) => div(`position:absolute;left:${a.x + side * r * 0.52 - 60}px;top:${a.y + r * 0.26}px;width:120px;text-align:center;font:640 29px/1 ${BODY};color:#3d4b74`, e, '', word));
  return { e, n: needle(s, e, { deg: 0, length: 0.58 }), words, name, x, top: y - 0.86 * 610 }; }); }

function cost(s) {
  s.music('minimal', 0.1, { gain: -15, fade: 0.4 });
  const race = G(s, "It's slower"), harvard = G(s, 'In physics'), dials = G(s, 'learned more'), shop = G(s, 'So if you'), keep = G(s, 'Keep the three'), last = G(s, 'How your pension');

  // the price tag on the card
  const A = shot(s, 0, race), L = lines(s, { x: 70, y: 210, have: 6, parent: A, rot: -1.6 }); L.dataset.lint = 'off'; jump(s, 0, { x: 960, y: 540, zoom: 1.1 }); const T = div('position:absolute;left:1010px;top:190px;width:760px;height:340px;z-index:9;transform-origin:88px 170px;filter:drop-shadow(2px 3px 2px rgba(26,40,74,.3)) drop-shadow(9px 13px 12px rgba(26,40,74,.26))', A); T._r = 7;
  div('position:absolute;inset:0;background:#f7e6c4;clip-path:polygon(0 50%,17% 0,100% 0,100% 100%,17% 100%)', T); div('position:absolute;left:66px;top:148px;width:44px;height:44px;border-radius:50%;background:#fdfdfb;box-shadow:0 0 0 11px #d9601a,inset 3px 4px 5px rgba(26,40,74,.5)', T); const w = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible', width: 4, height: 4 }, T); svg('path', { d: 'M88,170 C10,90 -90,40 -150,96 C-200,150 -120,214 -40,196 C10,186 50,176 88,170', fill: 'none', stroke: '#1e3c8c', 'stroke-width': 7 }, w);
  write(s, T, 'not free', { base: 214, x: 176, size: 128, at: 'price', dur: 0.42, gain: -9 }); const tag = s.at('of this'); appear(s, T, tag); frames(s, T, tag, [{ rotation: -34, scale: 1.12 }, { rotation: 24, scale: 1 }, { rotation: -6 }, { rotation: 14 }, { rotation: 4 }, { rotation: 7 }]);

  // it's slower, and it feels worse
  const B = shot(s, race, harvard), greek = (view, list) => list.forEach(([x, y, w]) => div(`position:absolute;left:${x}%;top:${y}%;width:${w}%;height:2.6%;border-radius:9px;background:#aab6d3`, view)); jump(s, race); for (const [name, cy] of [['just ask', 268], ['three lines', 772]]) label(s, name, { cx: 286, cy, size: 82, parent: B, z: 3 });
  const p = phone(s, { x: 790, y: 270, size: 0.56, parent: B, z: 6 }), go = race + 0.1; p.view.style.background = '#fff'; greek(p.view, [[9, 13, 74], [9, 20, 66], [9, 27, 80], [9, 34, 44], [9, 45, 76], [9, 52, 70], [9, 59, 82], [9, 66, 38]]); frames(s, p, go, [{ x: -24 }, { x: 60, rotation: -3 }, { x: 330 }, { x: 800 }, { x: 1500 }]); gone(s, p, go + 5 * F); s.sfx('whoosh-soft', go + F, { gain: -9 });
  const bump = s.on('worse'); [[1428, 690], [1440, 852]].forEach(([x, y], i) => { const q = prop(s, 'sugar', { x, y, size: 1.25, rot: i ? 5 : -4, parent: B, z: 4 }); frames(s, q, bump, [{ x: 18 }, { x: 30, rotation: i ? 13 : -12 }, { x: 27 }]); }); roll(s, [[0, 790], [race + 0.05, 790], [race + 0.7, 940], [race + 0.98, 958], [bump, 1128], [bump + 0.42, 972], [harvard, 1040]], { y: 770, size: 1.28, parent: B, z: 5, sfx: null }); s.sfx('roll', race + 0.1, { gain: -10 }); s.sfx('knock', bump, { gain: -6 }); jump(s, G(s, 'and it feels'), { x: 1136, y: 742, zoom: 1.66 });

  // the same orange on both scales, and two answers
  const C = shot(s, harvard, shop, 'side', { edge: 500 }); jump(s, harvard); const S = scales(s, C, 790);
  S.forEach((q, i) => {
    label(s, q.name, { cx: q.x, cy: 852, size: 60, parent: C, z: 9, at: harvard + 0.3 + i * 0.5, sfx: null }); for (const w of q.words) appear(s, w, dials);
    const o = prop(s, 'orange-roll', { x: q.x, y: q.top - 58, size: 0.84, parent: C, z: 3 }), u = s.at('had to work') + i * 2 * F; appear(s, o, u - F); frames(s, o, u - F, [{ y: -380 }, { y: -140 }, { y: 0 }, { y: -26 }, { y: 0 }]); if (!i) s.sfx('thump', u + F, { gain: -10 }); frames(s, q.n, u + F, [{ rotation: 26 }, { rotation: -14 }, { rotation: 9 }, { rotation: -4 }, { rotation: 0 }]);
  });
  jump(s, dials, { x: 960, y: 690, zoom: 1.7 }); S[0].n.to(82, 'more', 0.7); S[1].n.to(-82, 'less', 0.7); s.sfx('latch', 'more', { gain: -9, rate: 1.15 }); s.sfx('latch', 'less', { gain: -9, rate: 0.8 }); source(s, 'Deslauriers and others, PNAS, 2019. Compared with listening to a lecture', harvard, { until: shop });

  // the shop door: one glance, done
  const D = shot(s, shop, keep, 'side', { edge: 968 }), shut = s.at('shuts'); jump(s, shop); const H = div('position:absolute;left:960px;top:58px;width:0;height:0;z-index:4', D), cord = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible', width: 4, height: 4 }, H); svg('path', { d: 'M-420,190 L0,0 L420,190', fill: 'none', stroke: '#3d4b74', 'stroke-width': 7, 'stroke-linejoin': 'round' }, cord);
  const board = div('position:absolute;left:-520px;top:180px;width:1040px;height:318px', H), face = (html, css, on) => div(`position:absolute;inset:0;display:grid;place-content:center;font:400 250px/1 ${SERIF};letter-spacing:.02em;box-shadow:2px 3px 4px rgba(26,40,74,.3),10px 16px 26px rgba(26,40,74,.3);${css}${on ? '' : ';visibility:hidden'}`, board, '', html), open = face('OPEN', 'background:#fdfdfb;color:#1e3c8c', true), closed = face('SHUT', 'background:#1e3c8c;color:#fdfdfb', false);
  hairless(prop(s, 'pin-blue', { x: 960, y: 58, size: 1.7, parent: D, z: 6 })); frames(s, H, shop, [{ rotation: -7 }, { rotation: -5 }, { rotation: 3.4 }, { rotation: 5 }, { rotation: 1 }, { rotation: -2.6 }, { rotation: -1 }, { rotation: 1.2 }, { rotation: 0 }]); frames(s, board, shut - F, [{ scaleX: 0.62 }, { scaleX: 0.08 }, { scaleX: 0.66 }, { scaleX: 1 }]); gone(s, open, shut + F); appear(s, closed, shut + F); frames(s, H, shut + 3 * F, [{ rotation: 1.6 }, { rotation: -0.8 }, { rotation: 0 }]); s.sfx('paper-flip', shut - F, { gain: -6 });
  const T2 = sheet(s, { x: 566, y: 600, w: 790, h: 316, rot: -1.2, parent: D, z: 3, html: '<span>9 to <b style="font-weight:400">6</b></span>', css: `display:grid;place-content:center;font:400 236px/1 ${SERIF};letter-spacing:-.02em;color:#16244a;font-feature-settings:'lnum'` }); for (const [x, r] of [[-46, -38], [716, 34]]) div(`position:absolute;left:${x}px;top:-16px;width:128px;height:44px;background:rgba(247,230,196,.86);box-shadow:1px 2px 3px rgba(26,40,74,.22);transform:rotate(${r}deg)`, T2);
  scribble(s, T2, 'ring', T2.querySelector('b'), s.at('just ask') + 0.12, { width: 15, dur: 0.25, pad: 12, gain: -4 });

  // a year goes by, and the card is still there
  const E = shot(s, keep, last), YEAR = [['Sunday', 'January 2027'], ['Wednesday', 'March 2027'], ['Monday', 'May 2027'], ['Saturday', 'July 2027'], ['Friday', 'September 2027'], ['Wednesday', 'November 2027'], ['Monday', 'January 2028']]; jump(s, keep); const K = lines(s, { x: -30, y: 96, have: 6, parent: E, rot: -2.2, z: 2 }); K.dataset.lint = 'off'; come(s, K, keep + 0.04, { from: 'left', dist: 1500, dur: 0.42, turn: 3, gain: -11 });
  const Y = calendar(s, { x: 1090, y: 34, w: 750, h: 890, days: YEAR.map(([d, m]) => [d, '3', m]), rot: 1.6, parent: E, z: 6 }); for (let i = 0; i < 6; i++) Y.leaves[i].dataset.lint = 'off', Y.tear(s.at('want to know', { n: 2 }) - 0.72 + i * 2 * F, { sfx: i ? null : 'paper-tear', gain: -8 }); scribble(s, Y.leaves[6], 'under', Y.leaves[6].children[0], s.at('year', { edge: 'end' }) - 0.2, { width: 11, dur: 0.25, sfx: null });

  // line one, filled in with something else
  const P = shot(s, last, null); jump(s, last, PENSION); pension(s, P, last + 0.05);
}

// ------------------------------------------------------------------ again
const rad = a => a * Math.PI / 180, LEAN = 23.44, AXIS = [Math.sin(rad(LEAN)), -Math.cos(rad(LEAN))];
/** The skewer through an orange that lies on the cloth. lean: its direction, in degrees from straight up. The upper half comes out of the skin `from` radii from the middle (1: at the rim, so all of it lies behind the orange); below, it is seen only from the rim on. e.go(at, [d, ...]): one place along its own axis for every tick, in radii (0: where it belongs). */
function skewer(s, parent, { x, y, size, lean = LEAN, from = 1, under = 3, over = 9, at }) {
  const k = UNIT * size, d = PROPS['skewer-long'], f = UNIT / d.R * size, [a, b] = AXIS, far = 9000, P = (p, q) => `${(p * a - q * b).toFixed(1)}px ${(p * b + q * a).toFixed(1)}px`, movers = [];
  const half = (z, lo, hi) => { const e = div(`position:absolute;left:${x}px;top:${y}px;width:0;height:0;z-index:${z};transform:rotate(${lean - LEAN}deg);clip-path:polygon(${P(lo, far)},${P(lo, -far)},${P(hi, -far)},${P(hi, far)})`, parent), m = div('position:absolute;left:0;top:0;width:0;height:0', e); prop(s, 'skewer-long', { x: 0, y: (d.origin[1] - d.anchor[1]) * f, size, parent: m }); movers.push(m); if (at !== undefined) appear(s, e, at); return e; };
  if (from < 1) { half(under, -far, 0); half(over, from * k, far); } else half(under, -far, far);
  return { go: (t, list) => { for (const m of movers) frames(s, m, t, list.map(q => ({ x: q * k * a, y: q * k * b }))); } };
}
/** The way of the blue pin round the orange, as the film has drawn it before: a thick bright line where the lamp reaches it, a thin blue one in the dark. In June, with the lamp on the right. */
function pinRing(s, parent, { x, y, size, at, dur = 0.42, z = 10 }) {
  const k = UNIT * size, [lat, lon] = ORANGE.places.london, Q = Array.from({ length: 181 }, (_, i) => onOrange(lat, lon, 200 + i * 2, k * 1.01)).filter(q => q.near), v = svg('svg', { style: `position:absolute;left:${x}px;top:${y}px;overflow:visible;z-index:${z}`, width: 4, height: 4 }, parent), line = (c, w) => svg('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, v), dark = line('#0f1b4a', 8), glow = line('rgba(255,236,170,.55)', 30), lit = line('#fff7dc', 15), t0 = s.at(at);
  const d = (n, want) => { let out = '', on = false; Q.slice(0, n).forEach(q => { const hit = q.lit === want; if (hit) out += `${on ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`; on = hit; }); return out; }; let old = -1;
  s.onFrame(t => { const n = t < t0 - 1e-4 ? 0 : Math.min(Q.length, Math.ceil(Q.length * (t - t0 + F) / dur)); if (n === old) return; old = n; const l = d(n, true); lit.setAttribute('d', l); glow.setAttribute('d', l); dark.setAttribute('d', d(n, false)); });
  const p = Q.at(-1); head(s, parent, 'pin-blue', { x: x + p.x * 1.09, y: y + p.y * 1.09, r: 0.085 * k, z: z + 1, at: t0 + dur - F });
}
/** The head of a pin that is stuck into something round: only the ball, with a small shadow of its own. */
function head(s, parent, name, { x, y, r, z = 12, at }) {
  const e = div(`position:absolute;left:${x}px;top:${y}px;width:0;height:0;z-index:${z}`, parent); div(`position:absolute;left:${-r * 0.7}px;top:${-r * 0.5}px;width:${r * 2.5}px;height:${r * 2.3}px;border-radius:50%;background:radial-gradient(closest-side,rgba(70,26,4,.62),rgba(70,26,4,.34) 55%,transparent)`, e);
  const p = prop(s, name, { x: 0, y: 0, size: r / 15, parent: e }), o = p.d.origin; p.im.style.clipPath = `circle(${(r * 1.01).toFixed(1)}px at ${(o[0] * p.f).toFixed(1)}px ${(o[1] * p.f).toFixed(1)}px)`; if (at !== undefined) appear(s, e, at); return e;
}

function again(s) {
  s.musicStop(0.05, { fade: 0.2 }); s.music('lift', 'If you had', { gain: -15, fade: 0.6 });
  const so = G(s, 'So'), why = G(s, 'Why is it'), wait = onTick(s.at('than in winter', { edge: 'end' }) + 0.1), SEC = Math.max(1.5, s.at('It leans') - 0.39 - wait), bell = wait + SEC, over = onTick(bell + 0.12), rest = G(s, 'If you had'), week = G(s, 'Ask yourself');

  // one more look at the pension. Then the first picture of the film comes back, with one thing more: the card, face down
  for (const e of pension(s, shot(s, 0, so)).children) e.dataset.lint = 'off'; jump(s, 0, PENSION);
  const A = shot(s, so, null), { Q, T, o, spot } = setting(s, A, { written: true, orange: true }), KX = 627, KY = 626, k = 0.58; jump(s, so);
  const Z = div(`position:absolute;left:${KX}px;top:${KY}px;width:960px;height:560px;transform-origin:0 0;transform:scale(${k});z-index:6`, A), flap = div('position:absolute;inset:0', Z), front = div('position:absolute;inset:0;visibility:hidden', flap), H = inHead(s, { x: 0, y: 0, have: [0, 1, 2, 3], struck: true, sure: true, parent: front }), back = card(s, { x: 0, y: 0, w: 960, h: 560, rules: 0, top: 0, parent: flap }); back.querySelector('.head')?.remove();
  H.querySelector('.head').dataset.lint = 'off'; const ghost = div("position:absolute;inset:0;transform:scaleX(-1);opacity:.12;font:400 68px/100px 'Playwrite GB S';color:#1e3c8c;filter:blur(9px)", back); ghost.dataset.lint = 'off'; KEPT.forEach((w, i) => div(`position:absolute;left:70px;top:${128 + i * 100}px;white-space:nowrap`, ghost, '', w)); gsap.set(flap, { rotation: 1.6 });
  hop(s, T, 'One more time', { by: 0.08, sfx: 'knock', gain: -12 }); T.wind('Out loud', SEC, { dur: 0.6 });
  jump(s, why, { x: 1216, y: 352, zoom: 1.5 }); s.camTo({ x: 1222, y: 356, zoom: 1.58 }, why + 0.05, wait - why - 0.1, 'none'); jump(s, wait);
  T.run(wait, SEC); T.ring(bell);

  // late in the pause: the orange takes up its place, and three things help without a word
  const body = o.children[1], turn = Math.round((bell - 2.35) * FPS) / FPS; frames(s, body, turn, [{ rotation: -9 }, { rotation: -21 }, { rotation: -34 }, { rotation: -31 }]); const K = skewer(s, A, { ...spot, at: turn + 4 * F, under: 4 }); K.go(turn + 4 * F, [-2.6, -1.1, -0.2, 0.06, 0]);
  appear(s, div(`position:absolute;left:${SQ}px;top:${SQ}px;width:${2 * SQ}px;height:${2 * SQ}px;background:linear-gradient(#ffd766,#ffd766),url(${HERE}cloth/top.webp) ${-SQ}px ${-SQ}px/960px 960px;background-blend-mode:color;box-shadow:0 0 0 4px rgba(255,246,214,.95),0 0 46px 14px rgba(255,204,104,.62)`, A), turn + 1.08); pinRing(s, A, { ...spot, at: turn + 1.72, z: 10 });

  // the answers: the card is turned over, and three of its rows are ticked
  const turns = [], flip = (at, show) => { frames(s, flap, at, [{ scaleX: 0.66, y: -26, rotation: show ? 3 : 0 }, { scaleX: 0.07, y: -44, rotation: show ? 2 : 1 }, { scaleX: 0.7, y: -24, rotation: show ? -1.6 : 2.4 }, { scaleX: 1, y: 0, rotation: show ? -0.6 : 1.6 }]); turns.push([at + 2 * F, show]); s.sfx('paper-flip', at + F, { gain: -4 }); };
  s.onFrame(t => { let up = false; for (const [a, v] of turns) if (t >= a - 1e-3) up = v; put(front, 'visibility', up ? 'inherit' : 'hidden'); put(back, 'visibility', up ? 'hidden' : 'inherit'); });
  const mid = KX + 480 * k; jump(s, over, { x: mid, y: KY + 280 * k + 20, zoom: 2.72 }); flip(over, true);
  [['leans', 1, 480], ['steeper', 2, 566], ['longer', 3, 520]].forEach(([w, i, x], n) => { const u = s.on(w); scribble(s, H, 'tick', { x: 742, y: H.base(i) - 92, w: 132, h: 98 }, u, { width: 19, dur: 0.17, sfx: null }); s.sfx('ding', u, { gain: -15, rate: [1, 1.122, 1.26][n] }); });

  // enough for today
  jump(s, rest); prop(s, 'cup', { x: 1322, y: 338, size: 0.86, rot: -8, parent: A, z: 12, at: s.at('enough for') + 0.02, from: 'right', dist: 1100, dur: 0.42, turn: 4, sfx: 'china', gain: -10 });
  // and in a week, from the beginning: face down, and the calendar on it
  jump(s, week, { x: mid + 4, y: 790, zoom: 1.92 }); flip(week + F, false); const C = calendar(s, { x: mid - 168, y: 578, w: 336, h: 412, days: WEEK, rot: -1.4, parent: A, z: 9, at: week + 7 * F, from: 'drop', sfx: null }); C.leaves.slice(0, 7).forEach((q, i) => { q.dataset.lint = 'off'; C.tear(s.at('in a week') - 0.06 + i * F, { sfx: i ? null : 'paper-tear', gain: -8 }); }); scribble(s, C, 'ring', { x: 56, y: 112, w: 224, h: 182 }, s.at('week', { edge: 'end' }) + 0.02, { width: 12, dur: 0.25, gain: -7, color: '#1e3c8c' });
}
const KEPT = ['closer to the Sun', 'a tilt', 'steeper light', 'longer days'];

// ------------------------------------------------------------------ take
/** Singapore on this orange: 1.3 degrees north, and as far east of London as it is. */
const SINGAPORE = [1.3, 13.8], FACE = 260;
/** The middle line of the peel, as it was laid (studio/blender/objects/kitchen_b.py): a double spiral, out of the left eye and into the right one. Units: radii of the orange, y down. Returns points at equal distances. */
const SPIRAL = (() => {
  const T = 2 * Math.PI, EL = [-1.5, 0.13], ER = [1.5, -0.13], full = 2.1, am = Math.atan2(ER[1] - EL[1], ER[0] - EL[0]), r = t => 0.16 + 0.295 * t + 0.145 * t * t, kk = Math.hypot(ER[0] - EL[0], ER[1] - EL[1]) / 2 / r(full) - 1, q = (t, g, e) => r(t) * (1 + kk * (t / full) ** 2) * (1 + 0.05 * Math.cos(2 * (g - e))), P = [];
  for (let t = 0; t < full - 0.16; t += 0.02) { const g = am + T * (full - t); P.push([EL[0] + q(t, g, 1.9) * Math.cos(g), EL[1] + q(t, g, 1.9) * Math.sin(g)]); } P.push([0, 0]); for (let t = full - 0.16; t > 0.32; t -= 0.02) { const g = am + Math.PI + T * (full - t); P.push([ER[0] + q(t, g, 1) * Math.cos(g), ER[1] + q(t, g, 1) * Math.sin(g)]); }
  const R = P.map(([x, y]) => [x * 1.04, -y * 1.04]), out = [R[0]]; let left = 0.08; for (let i = 1; i < R.length; i++) { let [x, y] = R[i - 1]; const [X, Y] = R[i]; let d = Math.hypot(X - x, Y - y); while (d >= left) { x += (X - x) * left / d; y += (Y - y) * left / d; out.push([x, y]); d = Math.hypot(X - x, Y - y); left = 0.08; } left -= d; } return out;
})();

function take(s) {
  s.music('warm', 0.2, { gain: -14, fade: 0.6 });
  const pin = s.at('Singapore'), shade = s.at("hasn't got"), off = s.on('summer') + 0.16, whirl = onTick(s.at('Why not', { edge: 'end' }) - 0.36), three = G(s, 'The three lines'), put_ = G(s, 'Put Singapore'), whole = G(s, 'and answer'), eat = onTick(s.on('asks') + 0.22);

  // a third pin, on the pen line round the middle of the orange. A parasol looks in, and isn't needed
  const A = shot(s, 0, three, 'side', { edge: 640 }); jump(s, 0); const mid = [930, 556], size = 2.16, dk = UNIT / ORANGE['stand-day'].R * size, dc = ORANGE['stand-day'], O = stand(s, 'day', { x: mid[0] - (dc.centre[0] - dc.foot[0]) * dk, y: mid[1] - (dc.centre[1] - dc.foot[1]) * dk, size, parent: A, z: 6 });
  const deg = t => { const n = Math.round(t * FPS), a = Math.round(whirl * FPS), stop = Math.floor(pin * FPS) - 1; return FACE + (n < stop ? (n - stop) * 10 : n <= a ? 0 : [10, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 350, 360][Math.min(19, n - a - 1)]); }; s.tl.set({}, {}, 0.01); O.turn([[0, FACE], [1, FACE]]); s.onFrame(t => O.lastChild.firstChild.go(deg(t) / 10));
  const red = head(s, A, 'pin-red', { x: 0, y: 0, r: 35, z: 9 }), w = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible;z-index:8', width: 4, height: 4 }, A), thread = svg('path', { fill: 'none', stroke: '#fdfdfb', 'stroke-width': 7 }, w), stem = svg('path', { fill: 'none', stroke: '#8f97a8', 'stroke-width': 7, 'stroke-linecap': 'round' }, w), hit = Math.floor(pin * FPS) / FPS; label(s, 'Singapore', { x: 1362, y: 800, size: 84, parent: A, z: 12, at: hit + 2 * F, sfx: null });
  s.onFrame(t => { const q = onOrange(...SINGAPORE, deg(t), O.k), far = t < hit ? 1.9 : t < hit + F - 1e-4 ? 1.4 : 1.2, on = t >= hit - F - 1e-4; put(red, 'visibility', on ? 'inherit' : 'hidden'); put(red, 'zIndex', q.near ? 9 : 5); put(red, 'transform', `translate(${(mid[0] + q.x * far).toFixed(1)}px,${(mid[1] + q.y * far - (t < hit ? 260 : t < hit + F - 1e-4 ? 60 : 0)).toFixed(1)}px)`); const tied = t >= hit + 4 * F - 1e-3 && deg(t) % 360 === FACE; put(w, 'visibility', on && t >= hit ? 'inherit' : 'hidden'); put(w, 'zIndex', q.near ? 8 : 5); stem.setAttribute('d', `M${mid[0] + q.x},${mid[1] + q.y} L${mid[0] + q.x * 1.2},${mid[1] + q.y * 1.2}`); thread.setAttribute('d', tied ? `M${mid[0] + q.x * 1.2},${mid[1] + q.y * 1.2} L1384,858` : 'M0,0'); });
  s.sfx('cork', pin, { gain: -6 }); const px = mid[0] - 196, py = mid[1] + 66, um = div(`position:absolute;left:${px}px;top:${py}px;width:0;height:0;z-index:11`, A), dry = prop(s, 'parasol', { x: 0, y: 0, size: 1.34, parent: um }), fly = prop(s, 'parasol', { x: 0, y: 0, size: 1.34, parent: um }), c = 1.34, ox = fly.d.origin[0] * fly.f, oy = fly.d.origin[1] * fly.f; fly.im.style.clipPath = `polygon(${[[-156, -275], [164, -275], [164, -145], [7, -145], [7, 6], [-7, 6], [-7, -145], [-156, -145]].map(([a, b]) => `${(a * c + ox).toFixed(0)}px ${(b * c + oy).toFixed(0)}px`).join(',')})`;
  appear(s, um, shade - 2 * F); appear(s, dry, shade, off); gone(s, fly, shade); s.tl.set(fly, { autoAlpha: 1 }, off); frames(s, um, shade - 2 * F, [{ y: -420, rotation: -9 }, { y: -130, rotation: 5 }, { y: 0, rotation: 0 }, { scaleY: 0.93 }, { scaleY: 1.03 }, { scaleY: 1 }]);
  frames(s, um, off, [{ y: 10, scaleY: 0.86 }, { y: -90, scaleY: 1.06, rotation: -8 }, { x: -90, y: -210, rotation: -20, scaleY: 1 }, { x: -250, y: -300, rotation: -44 }, { x: -470, y: -270, rotation: -78 }, { x: -760, y: -120, rotation: -120 }, { x: -1130, y: 190, rotation: -168 }]); gone(s, um, off + 7 * F); s.sfx('whoosh-soft', off + F, { gain: -9 });

  // the card with the three lines, whole, pinned at the top. Then line one is changed for Singapore
  const B = shot(s, three, eat), M = lines(s, { have: 6, parent: B, rot: -0.6 }), top = s.at('at the top'); jump(s, three); const nail = hairless(prop(s, 'pin-red', { x: 970, y: 118, size: 3.4, parent: B, z: 30 })); come(s, nail, top - F, { from: 'drop', turn: 0, sfx: 'cork', gain: -6 }); frames(s, M, top + F, [{ rotation: -1.1 }, { rotation: -0.4 }, { rotation: -0.6 }]);
  const [r0, r1, r2] = M.rows, left = (r, word) => r.offsetLeft + r.word(word).offsetLeft, end = r => r.offsetLeft + r.offsetWidth, tapes = [[0, left(r0, 'why') - 10, end(r0) + 40], [1, left(r1, 'in') - 14, end(r1) + 30], [2, left(r2, 'because') - 10, end(r2) + 30]].map(([row, a, b], i) => { const y = M.base(row), e = div(`position:absolute;left:${a}px;top:${y - 84}px;width:${b - a}px;height:102px;background:linear-gradient(#a9c3ea,#a9c3ea) 0 84px/100% 2.5px no-repeat #fffefb;box-shadow:0 1px 2px rgba(26,40,74,.34),2px 4px 8px rgba(26,40,74,.20)`, M); e._r = 0; come(s, e, put_ - F + i * 2 * F, { from: 'right', dist: 1300, dur: 0.25, turn: 1, sfx: i ? null : 'paper-slide', gain: -9 }); gsap.set(e, { rotation: [0.3, -0.25, 0.2][i] }); e._r = [0.3, -0.25, 0.2][i]; const r = M.rows[row], n = r.words.indexOf(r.word(['why', 'in', 'because'][i])); r.words.slice(n).forEach(w => gone(s, w, put_ - F + i * 2 * F + 0.25)); return e; });
  [3, 4, 5].forEach(i => { M.rows[i].dataset.lint = 'off'; }); for (const e of M.children) if (/^[123]$/.test(e.textContent)) e.dataset.lint = 'off';
  jump(s, put_, { x: 815, y: 386, zoom: 1.6 }); const sg = write(s, M, 'why Singapore', { row: 0, x: left(r0, 'why'), size: 58, at: s.at('Singapore', { n: 2 }), dur: 0.34, gain: -9 }), no = write(s, M, "hasn't got a summer.", { row: 1, x: 150, size: 58, at: s.at('line one') - 0.02, dur: 0.7, sfx: null });
  jump(s, whole); const ask = prop(s, 'pencil-top', { x: 1016, y: M.base(2) - 14, size: 0.95, parent: M, z: 31 }); appear(s, ask, whole); for (const u of [whole + 0.25, whole + 0.5, s.at('AI') + 0.08, s.at('AI') + 0.33]) { frames(s, ask, u, [{ y: -24 }, { y: 0 }]); s.sfx('tick', u + F, { gain: -8, rate: 0.8 }); }

  // the evidence: the skewer comes out, the peel comes off in one piece, and one piece is eaten
  const C = shot(s, eat, null), S = 1.32, U = UNIT * S, at0 = [718, 566], place = [1634, 398], from = eat + 4 * F, N = 18, till = from + N * F, home = till + 2 * F, spot = i => { const [x, y] = SPIRAL[Math.max(0, Math.min(SPIRAL.length - 1, i))]; return [at0[0] + x * U, at0[1] + y * U]; }, start = spot(0); jump(s, eat, { x: start[0] + 96, y: start[1] - 6, zoom: 1.62 }); s.camTo({ x: 960, y: 540, zoom: 1 }, from - F, 0.95, 'inout');
  prop(s, 'cork', { x: 1590, y: 850, size: 1.28, parent: C, z: 3 }); const pe = prop(s, 'peel', { x: at0[0], y: at0[1], size: S, parent: C, z: 2 }), grown = t => t < from - 1e-4 ? 0 : t >= till - 1e-4 ? 1 : ((t - from) / (till - from) + 1 / N) ** 1.12, W = Math.ceil(pe.d.fw * pe.f), HH = Math.ceil(pe.d.fh * pe.f), po = pe.d.origin.map(v => v * pe.f), cv = document.createElement('canvas'), ink = cv.getContext('2d'); cv.width = W; cv.height = HH; cv.style.cssText = `position:absolute;left:${-po[0]}px;top:${-po[1]}px;width:${W}px;height:${HH}px;filter:drop-shadow(2px 3px 2px rgba(26,40,74,.30)) drop-shadow(8px 12px 10px rgba(26,40,74,.26))`; pe.appendChild(cv); let drawn = -1, bald;
  const skinOnly = () => { if (bald) return bald; const c = Object.assign(document.createElement('canvas'), { width: W, height: HH }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pe.im, 0, 0, W, HH); const d = g.getImageData(0, 0, W, HH), a = d.data; for (let i = 3; i < a.length; i += 4) a[i] = Math.max(0, (a[i] - 168) * 3.4); g.putImageData(d, 0, 0); return bald = c; };      // the picture brings the shadow of the whole peel with it: a part must not have it
  s.onFrame(t => { const g = Math.min(1, grown(t)), n = g <= 0 ? 0 : Math.max(2, Math.round(g * SPIRAL.length)); put(pe.im, 'visibility', g >= 1 ? 'inherit' : 'hidden'); put(cv, 'visibility', g > 0 && g < 1 ? 'inherit' : 'hidden'); if (n === drawn || g >= 1 || !pe.im.naturalWidth) return; drawn = n; ink.globalCompositeOperation = 'source-over'; ink.clearRect(0, 0, W, HH); if (!n) return; ink.filter = 'blur(7px)'; ink.lineWidth = 0.69 * U; ink.lineCap = ink.lineJoin = 'round'; ink.beginPath(); SPIRAL.slice(0, n).forEach(([x, y], i) => ink[i ? 'lineTo' : 'moveTo'](po[0] + x * U, po[1] + y * U)); ink.stroke(); ink.filter = 'none'; ink.globalCompositeOperation = 'source-in'; ink.drawImage(skinOnly(), 0, 0); });
  const ball = div('position:absolute;left:0;top:0;width:0;height:0;z-index:6', C), sh = prop(s, 'orange-shadow', { x: 0, y: 0, size: S, parent: ball }), core = div('position:absolute;left:0;top:0;width:0;height:0', ball), skin = prop(s, 'orange-top', { x: 0, y: 0, size: S, parent: core }), round = (e, r) => { e.im.style.clipPath = `circle(${(U * r).toFixed(1)}px at ${(e.d.origin[0] * e.f).toFixed(1)}px ${(e.d.origin[1] * e.f).toFixed(1)}px)`; return e; }; round(skin, 0.992);
  const wedge = parent => { const g = div('position:absolute;left:0;top:0;width:0;height:0;transform:rotate(-37deg)', parent), e = prop(s, 'orange-peeled', { x: 0, y: 0, size: S, parent: g }), [cx, cy] = e.d.origin; e.im.style.clipPath = `polygon(${[[-13, -45], [-123, -100], [-243, -105], [-290, -85], [-306, -10], [-296, 62], [-253, 74], [-73, 36], [6, -10]].map(([x, y]) => `${((cx + x) * e.f).toFixed(0)}px ${((cy + y) * e.f).toFixed(0)}px`).join(',')})`; return g; }, bare = div('position:absolute;left:0;top:0;width:0;height:0', core); round(prop(s, 'orange-peeled', { x: 0, y: 0, size: S, parent: bare }), 0.985); wedge(bare);
  const big = 1400, cone = p => `conic-gradient(from 20deg at ${big}px ${big}px,#000 ${(p * 360).toFixed(0)}deg,transparent ${(p * 360 + 0.5).toFixed(1)}deg)`, shell = div(`position:absolute;left:${-big}px;top:${-big}px;width:${2 * big}px;height:${2 * big}px`, core); shell.appendChild(bare); bare.style.left = bare.style.top = big + 'px';
  const still = prop(s, 'orange-peeled', { x: place[0], y: place[1], size: S, parent: C, z: 6 }), full = div(`position:absolute;left:${place[0]}px;top:${place[1]}px;width:0;height:0;z-index:7`, C); wedge(full);
  s.onFrame(t => { const g = Math.min(1, grown(t)), landed = t >= home - 1e-4; put(ball, 'visibility', landed ? 'hidden' : 'inherit'); put(still, 'visibility', landed ? 'inherit' : 'hidden'); if (landed) return; let [x, y] = spot(Math.round(g * (SPIRAL.length - 1)) - (g > 0 ? 2 : 0)); if (t >= till - 1e-4) { const p = t < till + F - 1e-4 ? 0.45 : 0.86; x += (place[0] - x) * p; y += (place[1] - y) * p - 60 * (1 - p); } if (g <= 0) [x, y] = start; put(ball, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`); put(core, 'transform', `rotate(${(g * N * 31).toFixed(0)}deg)`); put(shell, 'display', g > 0 ? 'block' : 'none'); put(shell, 'webkitMaskImage', cone(Math.min(1, g * 1.12))); });
  const stick = skewer(s, C, { x: start[0], y: start[1], size: S, lean: 33, from: 0.62, under: 5, over: 8 }); stick.go(eat + F, [-0.12, 0.5, 2.2, 5.2, 9]); s.sfx('cork', eat + 2 * F, { gain: -4 }); s.sfx('peel', from, { gain: -3 });
  const eaten = home + F, bites = [0, 1, 2].map(i => Math.ceil(s.on('evidence') * FPS) / FPS + i * 3 * F); appear(s, full, home, eaten);
  const seg = prop(s, 'segment', { x: place[0], y: place[1], size: S, parent: C, z: 9 }), so = seg.d.origin.map(v => v * seg.f); appear(s, seg, eaten, bites[2]); frames(s, seg, eaten, [{ x: -150, y: 40, scale: 0.9, rotation: -16 }, { x: -330, y: -170, scale: 1.12, rotation: 8 }, { x: -520, y: -240, scale: 1.08, rotation: 4 }, { x: -596, y: -202, scale: 0.985, rotation: -2 }, { x: -596, y: -202, scale: 1, rotation: 0 }]); s.sfx('pop-low', eaten, { gain: -6 });
  const jaw = c => { const X = so[0] + c * S, r = 34 * S; return `path('M-400,-400 L${X},-400 ${Array.from({ length: 24 }, () => `a${r},${r} 0 0 0 0,${2 * r}`).join(' ')} L-400,${48 * r - 400} Z')`; }, left_ = [jaw(60), jaw(-52)]; s.onFrame(t => put(seg.im, 'clipPath', t < bites[0] - 1e-4 ? 'none' : left_[t < bites[1] - 1e-4 ? 0 : 1])); bites.forEach((u, i) => s.sfx('pop', u, { gain: -12, rate: 0.7 + i * 0.12 }));
}

export default { quiz, notes, limits, cost, again, take };
