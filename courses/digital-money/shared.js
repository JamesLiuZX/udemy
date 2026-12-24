// The kept parts of "Digital Money and Tokenisation": one counter in a wall, one sheet with five questions beside it,
// and a page that comes up in front of the counter. Every lecture is played with these things, so that a learner knows the place before the first word.
//
//   import { ground, strip, counter, sheet, page, cutting } from '../../shared.js';       // from courses/digital-money/lectures/<lecture>/scenes.js
//   theme: 'swiss'
//
//   PLACES   The counter fills columns 1 to 7 (x 0 to 1110), the sheet columns 8 to 12 (x 1140 to 1860). They never change places. All positions: AT.
//   COLOURS  BLUE is the firm. YELLOW is you. RED is whatever can stop you. Paper is paper, ink is type. Nothing else uses these three.
//   PARTS    'slip' what do I own, 'board' who owes me, 'card' how do I get out, 'shutter' who can stop it, 'room' what if the company fails.
//            counter.light(['slip'], at) puts one part in colour and the rest in grey. light('all', at) switches everything on.
//   BARS     A grey bar is a line that nobody has read yet. Type is a line that has been read. This holds for pages, cards, boards and lists.
//
// Everything is a pure function of time (tracks, see kit/looks/swiss.js). A moment may be a spoken phrase, a cue or a number.
// Nothing in here knows a lecture: words, numbers and moments come from the scene.
import { gsap } from 'gsap';
import { svg, clamp, lerp, noise } from 'kit';
import { HUE, track, smear } from 'kit/looks/swiss.js';

export const TONE = { ...HUE, sign: HUE.blue, deep: '#1f3dc2', rust: '#bd3f1d', glow: '#ee7b5c', white: '#ffffff', room: '#f3f1ea', slab: '#dcdad2', bar: '#d8d6ce', line: '#c9c7bf', dim: '#666a72' };
/** The same things with the light switched off. */
export const GREY = { sign: '#8b8a84', blue: '#b8b7b0', deep: '#aeada6', yellow: '#dad9d2', red: '#a6a59e', rust: '#92918a', glow: '#b4b3ac', white: '#e9e8e2', paper: '#e0dfd8', room: '#cfcec7', slab: '#bebdb6', bar: '#c5c4bd', line: '#b9b8b1', ink: '#7c7b75' };
const E = e => (typeof e === 'function' ? e : gsap.parseEase(e));

/** Where everything stands, in frame units. */
export const AT = {
  board: { x: 210, y: 60, w: 750, h: 114 }, window: { x: 210, y: 246, w: 750, h: 420 }, ledge: { x: 150, y: 666, w: 870, h: 42 }, card: { x: 240, y: 282, w: 230, h: 240 }, slip: { x: 604, y: 540, w: 290, h: 126 }, cord: 932,
  box: i => ({ x: 520 + (i % 4) * 98, y: i < 4 ? 288 : 402, w: 84, h: 72 }), page: { x: 60, y: 48, w: 1020, h: 960 },
  sheet: { x: 1140, y: 48, w: 720, h: 900 }, row: n => 48 + (n - 1) * 150, answer: n => ({ x: 1164, y: 102 + (n - 1) * 150 }), number: n => ({ x: 1742, y: 106 + (n - 1) * 150, w: 96, h: 64 }) };
export const QUESTIONS = ['', 'What do I own?', 'Who owes me?', 'How do I get my money out?', 'Who can stop it, and for how long?', 'What if the company fails?'];

// ------------------------------------------------------------------ small tools
/** An empty drawing over the whole frame, in frame units. */
export const board = (s, z = 1, parent) => { const r = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); r.style.cssText = `position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:${z}`; (parent || s.world).appendChild(r); return r; };
/** Type in a drawing. y is the baseline. */
export function type(p, str, x, y, { size = 60, S = 80, weight = 800, anchor = 'start', fill = 'ink' } = {}) { const e = svg('text', { x, y, 'text-anchor': anchor, 'font-size': size, fill: TONE[fill] || fill }, p); e.style.cssText = `font-family:Archivo;font-weight:${weight};font-variation-settings:'wdth' ${S};letter-spacing:${(-0.012 * size).toFixed(2)}px;white-space:pre`; e.textContent = str; return e; }
/** A rectangle in a drawing: rect(p, [x, y, w, h], fill, line width, line colour). */
export const rect = (p, [x, y, w, h], fill = 'white', lw = 0, line = 'ink') => svg('rect', { x, y, width: w, height: h, fill: fill ? TONE[fill] || fill : 'none', stroke: lw ? TONE[line] || line : null, 'stroke-width': lw || null }, p);
/** Run an attribute (or 'style.name') from a function of time. It is written only when it changed. */
export function drive(s, el, fn, key = 'transform') { let last; const css = key.startsWith('style.') ? key.slice(6) : null; s.onFrame(t => { const v = fn(t); if (v === last) return; last = v; if (css) el.style[css] = v; else el.setAttribute(key, v); }); return el; }
/** Something with several states: steps(s, first, [[at, state], ...]) is a function of time. */
export const steps = (s, v0, list) => { const q = list.map(([a, v]) => [s.at(a), v]).sort((a, b) => a[0] - b[0]); return t => { let v = v0; for (const [a, x] of q) { if (t < a) break; v = x; } return v; }; };
/** There from one moment to another, as a hard cut. */
export const only = (s, el, a = -1, b) => { const f = steps(s, a === -1, [...(a === -1 ? [] : [[a, true]]), ...(b === undefined ? [] : [[b, false]])]); return drive(s, el, t => (f(t) ? '' : 'none'), 'style.display'); };
/** 0 to 1 like a falling thing: it gets faster, is down exactly at `land`, jumps back once and lies still. */
export const fall = (t, land, dur = 0.34, back = 0.035) => (t < land - dur ? 0 : t < land ? ((t - land + dur) / dur) ** 2 : t < land + 0.22 ? 1 - back * Math.sin((t - land) / 0.22 * Math.PI) : 1);
/** The shake after a blow, in px. */
export const jolt = (t, at, a = 8) => (t < at || t > at + 0.6 ? 0 : a * Math.exp(-(t - at) * 11) * Math.cos((t - at) * 55));
/** A little jump and back again: 0, up to h, 0. */
export const hop = (t, at, h = 14, dur = 0.24) => { const p = (t - at) / dur; return p <= 0 || p >= 1 ? 0 : -h * 4 * p * (1 - p); };
/** Grey lines of a text that is not read: [x, y, w] for each line. */
export const lines = (n, { x = 0, y = 0, w = 880, pitch = 44, seed = 1, para = 6 } = {}) => Array.from({ length: n }, (_, i) => [x, y + i * pitch, Math.round(w * ((i + 1) % para === 0 ? 0.42 + 0.2 * noise(i, seed) : 0.9 + 0.1 * noise(i, seed + 3)))]);
/** The type of the course for sheets and pages. Written once into a scene. */
function look(s) {
  if (s.root.querySelector('style[data-dm]')) return; const st = s.css(`
  .dm{position:absolute;font-family:Archivo;color:${TONE.ink}} .dm i{font-style:normal} .dm em{font-style:normal}
  .dm-half{position:absolute;left:0;width:720px;height:450px;background:#fff;box-sizing:border-box;box-shadow:inset 6px 0 0 ${TONE.ink},inset -6px 0 0 ${TONE.ink}}
  .dm-row{position:absolute;left:0;width:720px;height:150px} .dm-rule{position:absolute;left:0;top:-2px;width:720px;height:4px;background:${TONE.ink}}
  .dm-no{position:absolute;left:24px;top:12px;width:34px;height:34px;box-sizing:border-box;border:4px solid;font:800 26px/27px Archivo;text-align:center;font-variation-settings:'wdth' 88}
  .dm-q{position:absolute;left:70px;top:12px;font:650 30px/34px Archivo;font-variation-settings:'wdth' 82;letter-spacing:-.006em;white-space:nowrap}
  .dm-field{position:absolute;left:14px;top:52px;width:576px;height:88px;background:${TONE.yellow};transform-origin:0 0}
  .dm-a{position:absolute;left:0;top:0;font:700 40px/42px Archivo;font-variation-settings:'wdth' 70;letter-spacing:-.012em;white-space:pre} .dm-a span{display:inline-block;white-space:pre} .dm-note{font-weight:560}
  .dm-box{position:absolute;left:602px;top:58px;width:96px;height:64px;box-sizing:border-box;border:4px solid ${TONE.line}}
  .dm-n{position:absolute;left:0;top:0;width:96px;height:64px;box-sizing:border-box;border:5px solid ${TONE.ink};background:#fff;font:750 40px/53px Archivo;font-variation-settings:'wdth' 78;letter-spacing:-.012em;text-align:center;white-space:nowrap;transform-origin:0 0}
  .dm-foot{position:absolute;box-sizing:border-box;border:4px dashed ${TONE.line}}
  .dm-bar{position:absolute;height:20px;background:${TONE.bar}}
  .dm-find{position:absolute;box-sizing:border-box;background:#fff;border:7px solid ${TONE.ink};display:flex;align-items:center;white-space:pre;overflow:hidden}
  .dm-find .w{font-family:Archivo;font-weight:750;font-variation-settings:'wdth' 84;letter-spacing:-.012em} .dm-find .caret{display:inline-block;width:6px;margin-left:5px;background:${TONE.ink}}
  .dm-find .h{position:absolute;right:0;top:0;bottom:0;background:${TONE.ink};color:${TONE.paper};display:flex;align-items:center;font-family:Archivo;font-weight:750;font-variation-settings:'wdth' 84}`); st.dataset.dm = '';
}

/** The right half of every picture is empty paper until the sheet stands on it. */
export const ground = (s, color = 'paper') => { s.back.style.background = TONE[color] || color; };

/** The strip under the squares: the small print that is always there. more: lines above it, [html, from, until]; from and until may be left out. */
export function strip(s, text, { more = [] } = {}) {
  const el = s.html(`<div style="position:absolute;left:0;top:948px;width:1920px;height:132px;background:${TONE.paper};border-top:10px solid ${TONE.ink};box-sizing:border-box;z-index:50"></div>`, s.hud), line = (html, y, w) => { const e = document.createElement('div'); e.className = 'src'; e.innerHTML = html; e.style.cssText = `top:${y}px;bottom:auto;font-size:29px;font-weight:${w}`; el.appendChild(e); return e; };
  line(text, 54, 600); for (const [html, a, b] of more) only(s, line(html, 17, 750), a, b); return el;
}

// ------------------------------------------------------------------ the counter
/** Faces that turn about their middle: turn.to(1, at) shows face 1. k(t) is the width of the moment, from 1 through 0 to 1. */
function turner(s, faces, dur = 0.34) {
  const ev = [[-9, 0]], now = t => { let i = 0; while (i + 1 < ev.length && t >= ev[i + 1][0]) i++; const p = clamp((t - ev[i][0]) / dur), to = ev[i][1], from = i ? ev[i - 1][1] : to; return [p < 0.5 ? from : to, Math.max(0.02, Math.abs(Math.cos(Math.PI * p)))]; };
  let last; s.onFrame(t => { const f = now(t)[0]; if (f !== last) { last = f; faces.forEach((g, i) => { g.style.display = i === f ? '' : 'none'; }); } });
  return { k: t => now(t)[1], to: (f, at) => { ev.push([s.at(at), f]); ev.sort((a, b) => a[0] - b[0]); } };
}
/** The outline of a ticket with two notches. */
const TICKET = (w, h, r = 11) => `M0,0 H${w} V${h / 2 - r} A${r},${r} 0 0 0 ${w},${h / 2 + r} V${h} H0 V${h / 2 + r} A${r},${r} 0 0 0 0,${h / 2 - r} Z`;

/** A slip that lies somewhere else than on the ledge. words as in counter({ slip }). Origin: its corner, 290 by 126. */
export function ticket(p, words = [], { fill = 'yellow' } = {}) { const g = svg('g', {}, p); svg('path', { d: TICKET(290, 126), fill: TONE[fill] || fill, stroke: TONE.ink, 'stroke-width': 7 }, g); for (let i = 0; i < 6; i++) rect(g, [34, 11 + i * 18.4, 4, 11], 'ink'); for (const [str, size, S, y] of words) type(g, str, 162, y, { size, S, anchor: 'middle' }); return g; }

/** The counter in its wall.
 *    const c = counter(s, { name: 'StablR Ltd', slip: [[['1 EURR', 72, 78, 89]]], card: [['', '', ''], ['', '', '24 hours', 'p. 4']] });
 *  slip: its faces, each a list of [words, size, width, baseline]. card: its faces, each three lines and a word for its band; '' is a grey bar.
 *  name: what stands on the board; { named: false } leaves two blank bars there until c.nameIt(at).
 *  c.light(parts, at)   parts in colour, the rest grey                 c.cover(from, until)   something stands in front of it: its words are not looked for
 *  c.drop(land)         the shutter falls and is down at `land`        c.lift(at, dur)        and up again.   { shut: true } starts closed
 *  c.glass(from, until) the shutter is only an outline for a while     c.hang(land)           the falling shutter catches the card: its last line sticks out
 *  c.days(n, at, dur)   n tally strokes and the number run up          c.hopBox(i, at)        a box behind the glass jumps
 *  c.slip.go({x, y, r}, at, dur), c.slip.turn(face, at), c.slip.hop(at)      c.card.turn(face, at)      c.jolt(at, px)
 *  c.lit(part, t) says whether a part is in colour at that moment, for things of yours that belong to it.
 *  c.askew(at, degrees) the name board comes off one screw                c.ink(element, part, 'paper')   your own drawing obeys the light too
 *  c.on is a drawing that moves with the shutter (its corner is the corner of the window), c.front one that stands in front of everything,
 *  c.mural one that is painted on the bare wall, c.room one behind the glass.
 *  wide: true carries the wall on to the left, up and down, for a camera that pulls back. */
export function counter(s, { lit = 'all', name = '', named = !!name, shut = false, slip = [[['1 EURR', 72, 78, 89]]], card = [['', '', '', '']], slipOn = true, cardOn = true, boxes = 8, wall = true, wide = false, z = 2, parent } = {}) {
  const g = board(s, z, parent), body = svg('g', {}, g), inks = [], words = [], tones = [[-1, lit]], covers = [], jolts = [], moves = [], hops = [], id = `dm${s.index}-${s.root.querySelectorAll('clipPath').length}`;
  const paint = (e, part, fill, line) => { inks.push([e, part, fill, line]); return e; }, R = (p, part, x, y, w, h, fill, lw = 0, line = 'ink') => paint(svg('rect', { x, y, width: w, height: h, 'stroke-width': lw || null }, p), part, fill, lw && line);
  const W = (p, part, str, x, y, size, S = 80, fill = 'ink', anchor = 'middle') => { const e = type(p, str, x, y, { size, S, anchor }); words.push(e); return paint(e, part, fill); };
  const clip = (n, x, y, w, h) => { const c = svg('clipPath', { id: id + n }, g); svg('rect', { x, y, width: w, height: h }, c); return `url(#${id + n})`; }, inside = clip('w', 210, 246, 750, 420);
  // the wall: squares of 150 px, as tiles that one can count
  if (wall) { const [l, u, d] = wide ? [-2400, -1500, 2700] : [-300, -300, 1350]; R(body, 'wall', l, u, 1110 - l, d - u, 'blue'); for (let x = 60 + Math.ceil((l - 60) / 150) * 150; x < 1100; x += 150) R(body, 'wall', x - 1.5, u, 3, d - u, 'deep'); for (let y = 48 + Math.ceil((u - 48) / 150) * 150; y < d; y += 150) R(body, 'wall', l, y - 1.5, 1110 - l, 3, 'deep'); R(body, 'wall', 1100, u, 10, d - u, 'ink'); }
  const mural = svg('g', {}, body);
  // the back room, seen through the glass: eight boxes without a name
  const room = svg('g', { 'clip-path': inside }, body), box = []; R(room, 'room', 210, 246, 750, 420, 'room'); R(room, 'room', 210, 604, 750, 70, 'slab');
  for (const y of [360, 474]) R(room, 'room', 500, y, 418, 9, 'ink');
  for (let i = 0; i < boxes; i++) { const b = AT.box(i), q = svg('g', {}, room), m = svg('g', { transform: `translate(${b.x} ${b.y})` }, q); R(m, 'room', 2.5, 2.5, b.w - 5, b.h - 2, 'white', 5); R(m, 'room', 2.5, 2.5, b.w - 5, 15, 'slab', 5); const plate = R(m, 'room', 20, 31, 44, 25, 'paper', 3.5); box.push({ el: q, inner: m, plate, i }); drive(s, q, t => { let y = 0; for (const [k, a, h] of hops) if (k === i) y += hop(t, a, h); return `translate(0 ${y.toFixed(2)})`; }); }
  R(room, 'room', AT.cord - 4, 240, 8, 340, 'ink'); R(room, 'room', AT.cord - 11, 568, 22, 40, 'white', 5);
  const glint = (a, b, o) => { const e = svg('path', { d: `M${a},246 h${b} l-150,420 h${-b} Z`, opacity: o }, room); return paint(e, 'room', 'white'); }; glint(420, 66, 0.75); glint(506, 20, 0.75); glint(1010, 46, 0.6);
  // the slot and the holes one speaks through
  const slot = svg('path', { d: 'M487,668 v-10 a48,48 0 0 1 96,0 v10 Z', 'stroke-width': 6 }, body); paint(slot, 'room', 'slab', 'ink'); for (const [a, b] of [[0, 0], [16, 0], [-16, 0], [8, 14], [-8, 14], [8, -14], [-8, -14]]) paint(svg('circle', { cx: 535 + a, cy: 566 + b, r: 5 }, body), 'room', 'ink');
  R(body, 'wall', 203, 239, 764, 434, null, 14);
  // the ledge
  R(body, 'wall', 162, 700, 858, 24, 'deep'); for (const x of [222, 912]) R(body, 'wall', x, 706, 36, 62, 'paper', 8); R(body, 'wall', 150, 666, 870, 44, 'paper', 9);
  // the name board: an enamel sign
  const bd = svg('g', {}, body), tilts = []; R(bd, 'board', 222, 74, 750, 114, 'deep'); R(bd, 'board', 210, 60, 750, 114, 'sign', 9); R(bd, 'board', 226, 76, 718, 82, null, 5, 'paper'); for (const x of [243, 927]) paint(svg('circle', { cx: x, cy: 117, r: 6 }, bd), 'board', 'paper');
  drive(s, bd, t => { let a = 0; for (const [at, deg] of tilts) if (t >= at) { const u = t - at; a = deg * (1 - Math.exp(-u * 3.4) * Math.cos(u * 9.5)); } return `rotate(${a.toFixed(3)} 927 117)`; });
  const names = svg('g', {}, bd), blank = svg('g', {}, bd); if (name) W(names, 'board', name, 585, 149, 90, 92, 'paper'); R(blank, 'board', 336, 98, 300, 38, 'paper'); R(blank, 'board', 660, 98, 174, 38, 'paper'); let nameAt = named ? -1 : 1e9;
  // the card with the terms, hung on the outside of the glass
  const cg = svg('g', {}, body); if (!cardOn) cg.style.display = 'none'; const ci = svg('g', {}, cg); paint(svg('path', { d: 'M115,-34 L22,4 M115,-34 L208,4', 'stroke-width': 4, fill: 'none' }, ci), 'card', null, 'ink'); paint(svg('circle', { cx: 115, cy: -34, r: 8 }, ci), 'card', 'ink');
  const cards = card.map(([a, b, c, tag]) => { const f = svg('g', {}, ci); R(f, 'card', 3, 3, 224, 234, 'white', 6); R(f, 'card', 3, 3, 224, 40, 'blue', 6); if (tag) W(f, 'card', tag, 115, 34, 32, 88, 'paper'); [a, b, c].forEach((str, i) => { if (str) W(f, 'card', str, 22, 98 + i * 61, 54, 74, 'ink', 'start'); else R(f, 'card', 24, 72 + i * 61, [180, 150, 168][i], 20, 'bar'); }); return f; }), cardTurn = turner(s, cards); let caught = 1e9;
  // the red shutter. It runs out of its box under the board
  const well = svg('g', { 'clip-path': inside }, body), cur = svg('g', {}, well), skin = svg('g', {}, cur), ribs = svg('g', {}, cur), on = svg('g', { transform: 'translate(210 0)' }, cur); for (let i = 0; i < 13; i++) { R(skin, 'shutter', 210, i * 30, 750, 30.5, 'red'); R(skin, 'shutter', 210, i * 30, 750, 3, 'glow'); R(ribs, 'shutter', 210, i * 30 + 25, 750, 5, 'rust'); } R(skin, 'shutter', 210, 388, 750, 32, 'ink'); R(ribs, 'shutter', 562, 396, 46, 16, 'red');
  const sh = t => { let v = shut ? 1 : 0.066; for (const m of moves) { if (t < m.a) break; v = m.land !== undefined ? lerp(v, m.to, fall(t, m.land, m.dur)) : lerp(v, m.to, E('grid')(clamp((t - m.a) / m.dur))); } return v; }, edge = t => 246 + sh(t) * 420;
  drive(s, cur, t => `translate(0 ${(edge(t) - 420).toFixed(2)})`); const clear = []; drive(s, skin, t => (clear.some(([a, b]) => t >= a && t < b) ? 'none' : ''), 'style.display');
  R(body, 'shutter', 186, 190, 798, 56, 'ink'); R(body, 'shutter', 196, 200, 778, 5, 'dim'); for (const x of [186, 960]) R(body, 'shutter', x, 184, 24, 68, 'ink');
  // your slip, on the ledge
  const front0 = svg('g', {}, body), sg = svg('g', {}, front0), slips = slip.map(f => { const q = svg('g', {}, sg); paint(svg('path', { d: TICKET(290, 126), 'stroke-width': 7 }, q), 'slip', 'yellow', 'ink'); for (let i = 0; i < 6; i++) R(q, 'slip', 34, 11 + i * 18.4, 4, 11, 'ink'); for (const [str, size, S, y] of f) W(q, 'slip', str, 162, y, size, S); return q; }), slipTurn = turner(s, slips), T = { x: track(AT.slip.x), y: track(AT.slip.y), r: track(0), k: track(1), o: track(slipOn ? 1 : 0) }, slipHops = [];
  drive(s, sg, t => { let y = 0, a = 0; for (const [k, h, tilt] of slipHops) { y += hop(t, k, h, 0.26); a += hop(t, k, tilt, 0.26); } return `translate(${(T.x(t) + 145).toFixed(2)} ${(T.y(t) + 126 + y).toFixed(2)}) rotate(${(T.r(t) + a).toFixed(2)}) scale(${(slipTurn.k(t) * T.k(t)).toFixed(4)} ${T.k(t).toFixed(4)}) translate(-145 -126)`; }); drive(s, sg, t => (T.o(t) > 0.5 ? '' : 'none'), 'style.display');
  const front = svg('g', {}, body), cardY = t => (t < caught - 1 ? AT.card.y : Math.max(AT.card.y, edge(t) - 164)); drive(s, cg, t => `translate(355 ${cardY(t).toFixed(2)}) scale(${cardTurn.k(t).toFixed(4)} 1) translate(-115 0)`);
  drive(s, body, t => { let d = 0; for (const [a, h] of jolts) d += jolt(t, a, h); return `translate(${(d * 0.3).toFixed(2)} ${d.toFixed(2)})`; });
  drive(s, names, t => (t >= nameAt ? '' : 'none'), 'style.display'); drive(s, blank, t => (t >= nameAt ? 'none' : ''), 'style.display');
  let lastTone; s.onFrame(t => { let i = 0; while (i + 1 < tones.length && t >= tones[i + 1][0]) i++; if (tones[i] === lastTone) return; lastTone = tones[i]; const set = tones[i][1]; for (const [e, part, fill, line] of inks) { const c = set === 'all' || set.includes(part) ? TONE : { ...TONE, ...GREY }; e.setAttribute('fill', fill ? c[fill] : 'none'); if (line) e.setAttribute('stroke', c[line]); } });
  let lastHid; s.onFrame(t => { const h = covers.some(([a, b]) => t >= a && t < b); if (h === lastHid) return; lastHid = h; for (const e of words) e.style.visibility = h ? 'hidden' : ''; });
  const isLit = (part, t) => { let v = tones[0][1]; for (const [a, x] of tones) { if (t < a) break; v = x; } return v === 'all' || v.includes(part); };
  const c = { el: g, body, on, front, mural, room, box, edge, shutter: sh, words, T, lit: isLit,
    light: (parts, at, gain = -6) => { tones.push([s.at(at), parts]); tones.sort((a, b) => a[0] - b[0]); if (gain !== null) s.sfx('switch', s.at(at), { gain }); return c; }, cover: (a, b) => { covers.push([s.at(a), b === undefined ? 1e9 : s.at(b)]); return c; },
    drop: (land, { dur = 0.34, to = 1, shake = 9 } = {}) => { const L = s.on(land); moves.push({ a: L - dur, land: L, dur, to }); if (shake) jolts.push([L, shake]); smear(s, t => [edge(t)], L - dur, L + 0.05); return c; }, lift: (at, dur = 0.7, to = 0.066) => { const a = s.at(at); moves.push({ a, dur, to }); smear(s, t => [edge(t)], a, a + dur); return c; },
    glass: (a, b) => { clear.push([s.at(a), b === undefined ? 1e9 : s.at(b)]); return c; }, hang: land => { caught = s.on(land); return c; }, jolt: (at, h = 8) => { jolts.push([s.on(at), h]); return c; }, askew: (at, deg = -7) => { body.insertBefore(bd, front0); tilts.push([s.on(at), deg]); return c; }, ink: paint, hopBox: (i, at, h = 14) => { hops.push([i, s.at(at), h]); return c; }, nameIt: at => { nameAt = s.at(at); return c; },
    card: { el: cg, turn: (f, at) => cardTurn.to(f, at), y: cardY },
    slip: { el: sg, T, go: (to, at, dur = 0.5, ease = 'grid') => { const a = s.at(at); for (const k of ['x', 'y', 'r', 'k']) if (to[k] !== undefined) T[k].to(to[k], a, dur, ease); smear(s, t => [T.x(t), T.y(t)], a, a + dur); return c.slip; }, turn: (f, at) => { slipTurn.to(f, at); return c.slip; }, hop: (at, h = 16, tilt = 0) => { slipHops.push([s.on(at), h, tilt]); return c.slip; }, show: at => { T.o = track(0).set(1, s.at(at)); return c.slip; }, hide: at => { T.o.set(0, s.at(at)); return c.slip; } },
    /** n strokes in fives, and the number that they add up to. It runs at one speed and stops dead at `end`. */
    days: (n, at, end, unit = ' days') => { const a = s.at(at), b = s.on(end), G = svg('g', {}, on), k = t => (t < a ? 0 : Math.min(n, 1 + Math.floor((n - 1) * clamp((t - a) / (b - a)) + 1e-6))), fig = type(G, '', 322, 150, { size: 176, S: 76, anchor: 'end' }), word = type(G, unit, 322, 150, { size: 176, S: 76 }), ink = svg('path', { fill: 'none', stroke: TONE.ink, 'stroke-width': 5.4 }, G);
      const D = []; for (let i = 0; i < n; i++) { const q = Math.floor(i / 5), j = i % 5, x = 33 + (q % 14) * 49.6, y = 194 + Math.floor(q / 14) * 33; D.push(j < 4 ? `M${(x + j * 9.6).toFixed(1)},${y} v24` : `M${(x - 6).toFixed(1)},${y + 20} l41,-15`); }
      let last = -1; s.onFrame(t => { const v = k(t); if (v === last) return; last = v; G.style.display = v ? '' : 'none'; fig.textContent = v || ''; word.textContent = v === 1 ? unit.replace(/s$/, '') : unit; ink.setAttribute('d', D.slice(0, v).join(' ')); }); words.push(fig, word); return { el: G, at: a, end: b, k }; } };
  return c;
}

/** A hand that holds a cord. Its middle is at the cord. sleeve: 'blue' for the firm, 'ink' for an authority. side: 1 the arm comes from the right, -1 from the left. word: on the sleeve. open(t): 0 holds, 1 has let go. */
export function fist(s, p, { x = 0, y = 0, k = 1, sleeve = 'blue', side = 1, word, move = () => [0, 0], open = () => 0, arm = 420 } = {}) {
  const dark = sleeve === 'ink', g = svg('g', {}, p), m = svg('g', { transform: `scale(${side * k} ${k})` }, g), skin = dark ? 'ink' : 'white', line = dark ? 'paper' : 'ink', lw = 5.5;
  rect(m, [66, -48, arm, 96], sleeve, dark ? 0 : lw, 'ink'); rect(m, [46, -55, 30, 110], dark ? 'paper' : 'white', lw, 'ink'); const palm = svg('g', {}, m); rect(palm, [-30, -46, 80, 92], skin, lw, line);
  const F = svg('g', {}, m); for (let i = 0; i < 4; i++) svg('rect', { x: -46, y: -47 + i * 23.5, width: 70, height: 23.5, rx: 9, fill: TONE[skin], stroke: TONE[line], 'stroke-width': lw }, F); const th = svg('g', {}, m); svg('rect', { x: -14, y: -69, width: 62, height: 26, rx: 11, fill: TONE[skin], stroke: TONE[line], 'stroke-width': lw }, th);
  if (word) { const w = svg('g', { transform: `scale(${side} 1)` }, m); type(w, word, side * 96, 20, { size: 58, S: 82, anchor: side > 0 ? 'start' : 'end', fill: 'paper' }); }
  drive(s, g, t => { const [a, b] = move(t); return `translate(${(x + a).toFixed(2)} ${(y + b).toFixed(2)})`; }); drive(s, F, t => `translate(${(-open(t) * 6).toFixed(2)} 0) scale(${(1 + open(t) * 0.75).toFixed(3)} 1)`); drive(s, th, t => `rotate(${(-open(t) * 38).toFixed(2)} 40 -56)`); return g;
}

// ------------------------------------------------------------------ the sheet
/** The sheet with the five questions. Empty and grey, until you fill it.
 *    const h = sheet(s, { q: 'grey', tab: 'StablR Euro' });      h.ask(1, 'question one')      the question turns to ink
 *    h.say(1, [['shall grant its holders', at], '\n', ['a claim on the issuer', at2]])          words are uncovered; without a moment they stand there from the start
 *    h.say(1, [['On the EU list.', at]], { note: true })     our own note, one line under the words of the paper. hard: words and letters are simply there, for typing
 *    h.num(1, 'p. 4', at)       a page number drops into its box; returns { go({ y, h }, at) } for a box that has to make room for more numbers
 *    h.tone(1, 'grey', at)      ink or grey for a whole line           h.field(1, at, until)     the answer line turns yellow: this one is yours
 *    h.enter(at) slides in from the right, h.leave(at) out again       h.fold(at) / h.unfold(at) along the line under question three
 *    h.go({ x, y, k }, at, dur)   moves it away from its place, in px, and makes it larger       h.flip(at) turns the folded sheet over: h.rear() is its other side
 *  Lines that already have an answer when the scene begins: rows: { 1: { a: ['shall grant its holders', 'a claim on the issuer'], n: 'p. 4' }, 2: { a: 'StablR Ltd, Malta.', note: 'On the EU list.', n: 'p. 8' } }. */
export function sheet(s, { q = 'grey', rows = {}, tab = '', foot = true, z = 10, folded = false, parent } = {}) {
  look(s); const el = s.html(`<div class="dm ui" style="left:1140px;top:48px;width:720px;height:900px;z-index:${z};transform-origin:0 0"><div class="dm-half" data-h="0" style="top:0;box-shadow:inset 6px 0 0 ${TONE.ink},inset -6px 0 0 ${TONE.ink},inset 0 6px 0 ${TONE.ink}"></div><div class="dm-half" data-h="1" style="top:450px;transform-origin:0 0"></div>${tab ? `<div class="dm-tab" style="position:absolute;left:0;top:-42px;height:44px;padding:0 22px;background:${TONE.ink};color:${TONE.paper};font:700 30px/44px Archivo;font-variation-settings:'wdth' 84;white-space:nowrap">${tab}</div>` : ''}</div>`, parent || s.world);
  const half = [...el.querySelectorAll('.dm-half')]; half[0].insertAdjacentHTML('beforeend', '<i class="dm-rule" style="top:446px"></i>'); const T = { x: track(0), y: track(0), k: track(1), s: track(0), f: track(folded ? 0 : 1) }, R = {}, other = t => ((Math.round(T.s(t)) % 2) + 2) % 2 === 1; let sides = 0; drive(s, el, t => { const c = Math.abs(Math.cos(Math.PI * T.s(t))); return `translate(${T.x(t).toFixed(2)}px,${T.y(t).toFixed(2)}px)` + (T.k(t) === 1 ? '' : ` scale(${T.k(t).toFixed(5)})`) + (c > 0.9999 ? '' : ` translate(360px,0) scale(${Math.max(0.01, c).toFixed(4)},1) translate(-360px,0)`); }, 'style.transform');
  const face = (e, back) => s.onFrame(t => { const v = other(t) === back ? '' : 'none'; if (e._side !== v) { e._side = v; e.style.display = v; } }); drive(s, half[1], t => (T.f(t) < 0.004 ? 'none' : `scaleY(${T.f(t).toFixed(4)})`), 'style.transform'); drive(s, half[1], t => (T.f(t) < 0.004 || other(t) ? 'none' : ''), 'style.display'); face(half[0], false); if (tab) face(el.querySelector('.dm-tab'), false);
  const shade = s.html(`<div style="position:absolute;inset:0;background:${TONE.ink}"></div>`, half[1]); shade.style.zIndex = 5; drive(s, shade, t => (0.5 * (1 - T.f(t))).toFixed(3), 'style.opacity');
  for (let n = 1; n <= 5; n++) {
    const e = s.html(`<div class="dm-row" style="top:${((n - 1) % 3) * 150}px">${n === 1 ? '' : '<i class="dm-rule"></i>'}<i class="dm-field"></i><b class="dm-no">${n}</b><span class="dm-q">${QUESTIONS[n]}</span><i class="dm-box"></i><div class="dm-w"></div></div>`, half[n > 3 ? 1 : 0]), $ = c => e.querySelector(c), asks = [[-1, rows[n]?.q || (rows[n]?.a ? 'ink' : q)]], tones = [[-1, rows[n]?.tone || 'ink']], fields = [];
    const at = (l, t) => { let v = l[0][1]; for (const [a, x] of l) { if (t < a) break; v = x; } return v; }, sort = l => l.sort((a, b) => a[0] - b[0]);
    let was; s.onFrame(t => { const v = at(asks, t); if (v === was) return; was = v; const no = $('.dm-no'), ink = v !== 'grey'; $('.dm-q').style.color = ink ? TONE.ink : TONE.dim; no.style.color = v === 'yours' ? TONE.ink : ink ? TONE.paper : TONE.dim; no.style.background = v === 'yours' ? TONE.yellow : ink ? TONE.ink : 'none'; no.style.borderColor = ink ? TONE.ink : TONE.line; });
    drive(s, $('.dm-w'), t => (at(tones, t) === 'ink' ? TONE.ink : '#8d8f94'), 'style.color'); drive(s, $('.dm-field'), t => { let k = 0; for (const [a, b] of fields) if (t >= a && t < b + 0.3) k = Math.max(k, t < b ? E('grid')(clamp((t - a) / 0.34)) : 1 - E('leave')(clamp((t - b) / 0.26))); return `scaleX(${k.toFixed(4)})`; }, 'style.transform');
    drive(s, $('.dm-no'), t => { let k = 1; for (const [a] of asks) if (a > 0) k -= hop(t, a, 0.5, 0.3); return k === 1 ? '' : `scale(${k.toFixed(3)})`; }, 'style.transform');
    R[n] = { e, wrap: $('.dm-w'), asks, tones, fields, sort };
  }
  half[1].insertAdjacentHTML('beforeend', `<i class="dm-rule" style="top:298px"></i><i class="dm-rule" style="top:446px;height:6px"></i>${foot ? '<i class="dm-foot" style="left:24px;top:316px;width:430px;height:50px"></i><i class="dm-foot" style="left:24px;top:380px;width:600px;height:50px"></i>' : ''}`);
  const h = { el, T, half, rows: R,
    /** The other side of the folded sheet, 720 by 450. Draw on it: h.rear(). It comes up with h.flip(at), which turns the sheet over; the next h.flip turns it back. */
    rear: () => { if (!h.other) { h.other = s.html(`<div style="position:absolute;left:0;top:0;width:720px;height:450px;background:#fff;box-shadow:inset 0 0 0 6px ${TONE.ink}"></div>`, el); face(h.other, true); } return h.other; },
    flip: (a, dur = 0.5) => { h.rear(); const t0 = s.at(a); T.s.to(++sides, t0, dur, 'sine.inOut'); return h; }, flipped: () => { h.rear(); sides = 1; T.s = track(1); return h; },
    go: (to, a, dur = 0.6, ease = 'grid') => { const t0 = s.at(a); for (const k of ['x', 'y', 'k']) if (to[k] !== undefined) T[k].to(to[k], t0, dur, ease); smear(s, t => [T.x(t), T.y(t), T.k(t) * 800], t0, t0 + dur); return h; },
    ask: (n, a, state = 'ink', gain = null) => { R[n].asks.push([s.at(a), state]); R[n].sort(R[n].asks); if (gain !== null) s.sfx('pop', s.at(a), { gain }); return h; }, tone: (n, state, a) => { R[n].tones.push([s.at(a), state]); R[n].sort(R[n].tones); return h; }, field: (n, a, b) => { R[n].fields.push([s.at(a), b === undefined ? 1e9 : s.at(b)]); return h; },
    say: (n, list, { until, color, y = 0, size, S, note = false, hard = false } = {}) => { const d = s.html(`<div class="dm-a${note ? ' dm-note' : ''}" style="left:24px;top:${note ? 97 : 54}px"></div>`, R[n].wrap), b = until === undefined ? 1e9 : s.at(until); if (y) d.style.top = (note ? 97 : 54) + y + 'px'; if (color) { const T = R[n].tones, col = TONE[color] || color; drive(s, d, t => { let v = T[0][1]; for (const [a, x] of T) { if (t < a) break; v = x; } return v === 'ink' ? col : ''; }, 'style.color'); } if (size) d.style.fontSize = size + 'px'; if (S) d.style.fontVariationSettings = `'wdth' ${S}`; for (const q of list) { if (q === '\n') { d.append(document.createElement('br')); continue; } const [html, a0] = [].concat(q), sp = document.createElement('span'); sp.innerHTML = html; d.append(sp); if (a0 === undefined && b > 1e8) continue; const a = a0 === undefined ? -1 : s.at(a0); if (!hard) drive(s, sp, t => { const p = E('grid')(clamp((t - a) / 0.3)), o = E('leave')(clamp((t - b) / 0.22)); return p >= 1 && o <= 0 ? '' : `inset(-12% ${p < 1 ? 101 - 102 * p : -2}% -12% ${o > 0 ? 102 * o - 1 : -2}%)`; }, 'style.clipPath'); drive(s, sp, t => (t >= a && t < b + 0.22 ? '' : 'hidden'), 'style.visibility'); } return d; },
    num: (n, txt, a0, { until, from = -84, y = 58, hh = 64 } = {}) => { const e = s.html(`<i class="dm-n" style="left:602px">${txt}</i>`, R[n].wrap), a = a0 === undefined ? -1 : s.at(a0), b = until === undefined ? 1e9 : s.at(until), Y = track(y), H = track(hh); drive(s, e, t => (t >= a && t < b ? '' : 'hidden'), 'style.visibility'); drive(s, e, t => `translate(0,${(Y(t) + (a < 0 ? 0 : from * (1 - fall(t, a + 0.2, 0.2, 0.1)))).toFixed(2)}px)`, 'style.transform'); let last; s.onFrame(t => { const v = H(t); if (v === last) return; last = v; e.style.height = v + 'px'; e.style.lineHeight = v - 11 + 'px'; e.style.fontSize = (v < 60 ? 34 : 40) + 'px'; }); return { el: e, go: (to, at2, dur = 0.3) => { if (to.y !== undefined) Y.to(to.y, s.at(at2), dur, 'grid'); if (to.h !== undefined) H.to(to.h, s.at(at2), dur, 'grid'); } }; },
    enter: (a, dur = 0.55) => { const t0 = s.at(a); T.x = track(800).to(0, t0, dur, 'snap'); smear(s, t => [T.x(t)], t0, t0 + dur); return h; }, leave: (a, dur = 0.34) => { const t0 = s.at(a); T.x.to(820, t0, dur, 'leave'); smear(s, t => [T.x(t)], t0, t0 + dur); return h; }, back: (a, dur = 0.5) => { const t0 = s.at(a); T.x.to(0, t0, dur, 'land'); smear(s, t => [T.x(t)], t0, t0 + dur); return h; },
    fold: (a, dur = 0.42) => { T.f.to(0, s.at(a), dur, 'power2.in'); return h; }, unfold: (a, dur = 0.42) => { T.f.to(1, s.at(a), dur, 'snap'); return h; } };
  for (const [n, r] of Object.entries(rows)) { if (r.a) h.say(+n, [].concat(r.a).flatMap((x, i) => (i ? ['\n', [x]] : [[x]])), { S: r.S }); if (r.note) h.say(+n, [[r.note]], { note: true, S: r.noteS, color: r.noteColor }); if (r.n) [].concat(r.n).forEach((x, i, all) => h.num(+n, x, undefined, all.length > 1 ? { y: 12 + i * 43, hh: 40 } : {})); if (r.field) h.field(+n, 0); }
  return h;
}

// ------------------------------------------------------------------ the search box
/** A search box of our own. words: [[text, at, seconds a letter]], each new one takes the place of the one before. hits: [[text, at]].
 *    const f = search(s, el, { x, y, w, h, words: [['claim', '"claim"', 0.08]], hits: [['5 hits', 'five hits']] })     the caret stays after the last letter and blinks */
export function search(s, parent, { x = 36, y = 30, w = 948, h = 96, size = 60, words = [], hits = [], z = 3, sound = true } = {}) {
  look(s); const el = s.html(`<div class="dm-find ui" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z};padding-left:${h * 0.98}px"><svg width="${h}" height="${h}" viewBox="0 0 96 96" style="position:absolute;left:0;top:-7px"><circle cx="42" cy="44" r="18" fill="none" stroke="${TONE.ink}" stroke-width="8"/><path d="M55,57 L74,76" stroke="${TONE.ink}" stroke-width="11"/></svg><span class="w" style="font-size:${size}px;line-height:1"></span><i class="caret" style="height:${size * 0.92}px"></i>${hits.length ? `<b class="h" style="padding:0 ${h * 0.3}px;font-size:${size * 0.75}px"></b>` : ''}</div>`, parent);
  const W = words.map(([txt, a, per = 0.07]) => ({ txt, a: s.on(a), per })), H = hits.map(([txt, a]) => [txt, s.at(a)]), span = el.querySelector('.w'), caret = el.querySelector('.caret'), tab = el.querySelector('.h'); if (sound) for (const q of W) [...q.txt].forEach((c, i) => s.sfx(c === ' ' ? 'key-space' : 'key', q.a + i * q.per, { gain: -5 }));
  let l1, l2, l3; s.onFrame(t => { let q = null; for (const v of W) if (t >= v.a) q = v; const n = q ? Math.min(q.txt.length, 1 + Math.floor((t - q.a) / q.per)) : 0, str = q ? q.txt.slice(0, n) : '', since = q ? t - q.a - q.txt.length * q.per : t, on = since < 0 || Math.floor(since * 1.9) % 2 === 0; if (str !== l1) { l1 = str; span.textContent = str; } if (on !== l2) { l2 = on; caret.style.visibility = on ? '' : 'hidden'; } if (tab) { let u = null; for (const v of H) if (t >= v[1]) u = v; const k = u ? E('snap')(clamp((t - u[1]) / 0.22)) : 0, key = (u ? u[0] : '') + k.toFixed(3); if (key !== l3) { l3 = key; tab.textContent = u ? u[0] : ''; tab.style.visibility = u ? '' : 'hidden'; tab.style.transform = `translateX(${((1 - k) * 110).toFixed(1)}%)`; } } });
  return { el, end: W.length ? W.at(-1).a + W.at(-1).txt.length * W.at(-1).per : 0 };
}

// ------------------------------------------------------------------ the page
/** A page of a paper that comes up in front of the counter, all grey bars. It rises out of the strip and drops back into it.
 *    const p = page(s, { up: 'type "claim"', drop: 11.4, head: ['StablR Euro, white paper', '2 December 2025'], words: [['claim', '"claim"', 0.08]], hits: [['5 hits', 'five hits']], gap: [430, 2] });
 *  hold: [y, height] keeps a piece of the page free, for fields() or for something of your own.
 *  gap: [y on the page, number of lines] keeps room for a sentence; its bars turn into type when a cutting is read there.
 *  p.marks([4, 4, 10], at) lights up the hits in the index of all pages at its right edge; p.first(at) picks out the first one. race(from, until): all pages run through.
 *  p.y(t) is how far below its place it stands. p.el takes anything else that belongs on it (origin: its top left corner, 1020 px wide). */
export function page(s, { up, drop, dur = 0.5, head = [], words, hits, gap, hold, of = 58, rest = 0, z = 14, bars = 15, seed = 1, find = true, tone = 'blue', gain = 0, parent } = {}) {
  look(s); const a = s.at(up), b = drop === undefined ? 1e9 : s.at(drop), Y = track(960).to(rest, a, dur, 'snap'); s.sfx('paper-slide', a, { gain: gain + 1 }).sfx('thump', a + dur * 0.62, { gain: gain - 12 }); if (b < 1e8) s.sfx('paper-slide', b, { gain: gain - 3, rate: 1.25 }); if (b < 1e8) Y.to(970, b, 0.34, 'leave'); smear(s, t => [Y(t)], a, a + dur); if (b < 1e8) smear(s, t => [Y(t)], b, b + 0.34);
  const el = s.html(`<div class="dm ui" style="left:60px;top:48px;width:1020px;height:960px;z-index:${z};background:#fff;box-shadow:inset 0 0 0 6px ${TONE.ink}"><div style="position:absolute;left:6px;top:6px;right:6px;height:12px;background:${TONE[tone]}"></div></div>`, parent || s.world); drive(s, el, t => `translateY(${Y(t).toFixed(2)}px)`, 'style.transform'); drive(s, el, t => (t >= a && t < b + 0.34 ? '' : 'none'), 'style.display');
  const top = find ? 146 : 44; if (head.length) s.html(`<div style="position:absolute;left:40px;right:40px;top:${top}px;display:flex;justify-content:space-between;font:650 30px/36px Archivo;font-variation-settings:'wdth' 86;color:${TONE.dim};white-space:nowrap"><span>${head[0]}</span><span>${head[1] || ''}</span></div>`, el);
  const f = find && words ? search(s, el, { words, hits }) : null, y0 = top + 68, span = 960 - y0, B = [], free = gap ? [gap[0], gap[1] * 55 + 26] : hold; let y = y0, i = 0, held = !free;
  while (y < 930 && i < bars) { if (!held && y + 30 > free[0]) { y = free[0] + free[1]; held = true; continue; } const end = (i + 1) % 6 === 0; B.push([y, Math.round(890 * (end ? 0.46 + 0.2 * noise(i, seed) : 0.9 + 0.1 * noise(i, seed + 3)))]); y += end ? 62 : 44; i++; }
  // the text stands on two rolls that take turns, so that it can run on under the search box
  const run = s.html(`<div style="position:absolute;inset:0;clip-path:inset(${y0 - 12}px 6px 6px 6px)"></div>`, el), leafs = [], S = track(0), wipes = []; let seen = 0;
  const leaf = j => { const d = s.html('<div style="position:absolute;left:0;top:0;width:900px"></div>', run), put = (x, y, w) => { const e = s.html('<i class="dm-bar"></i>', d); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; return e; }, bar = B.map(([by, w], i) => put(40, by, j ? Math.round(w * (0.86 + 0.14 * noise(i, 31))) : w)), cover = gap ? Array.from({ length: gap[1] }, (_, k) => { const e = put(40, gap[0] + k * 54.6 + 18, 880 - k * 120); e.style.transformOrigin = '100% 0'; return e; }) : [], at = t => { const k = Math.floor(S(t) + 1e-6); return (k % 2 === j ? k : k + 1); };
    if (j) drive(s, d, t => `translateY(${((at(t) - S(t)) * span).toFixed(1)}px)`, 'style.transform'); else drive(s, d, t => (S(t) ? `translateY(${((at(t) - S(t)) * span).toFixed(1)}px)` : ''), 'style.transform'); s.onFrame(t => { const L = at(t); cover.forEach((e, r) => { let k = 1; for (const w of wipes) if (w.leaf === L && w.row === r) k = Math.min(k, 1 - w.k(t)); const v = `scaleX(${k.toFixed(4)})`; if (e._v !== v) { e._v = v; e.style.transform = v; } }); }); return leafs[j] = { el: d, bar, cover }; };
  const { bar } = leaf(0);
  // the index: one dash for every page of the paper
  const ix = svg('svg', { width: 60, height: 720, viewBox: '0 0 60 720' }, el); ix.style.cssText = `position:absolute;left:944px;top:${y0 - 4}px;overflow:visible`; const step = 12, dash = Array.from({ length: of }, (_, k) => svg('rect', { x: 18, y: k * step, width: 22, height: 6, fill: TONE.bar }, ix));
  const p = { el, Y, y: t => Y(t), from: a, until: b, gap, bars: bar, wipes, find: f, end: b + 0.34, span, top: y0, rolled: t => S(t),
    /** The text runs on to the next place, as a viewer does when one asks for the next hit. Cuttings on the new place: leaf: 1. */
    roll: (at, { n = 1, dur = 0.5, ease = 'grid' } = {}) => { if (!leafs[1]) leaf(1); const t0 = s.at(at); seen += n; S.to(seen, t0, dur, ease); smear(s, t => [S(t) * span], t0, t0 + dur); return p; },
    /** Hits in the index, one mark for each. */
    marks: (list, at, per = 0.07) => { const t0 = s.at(at), row = {}, wide = list.length > 12 ? 11 : 30; p.hit = list.map((n, k) => { const j = row[n] = (row[n] ?? -1) + 1, e = svg('rect', { x: 44 - wide - j * (wide + 4), y: (n - 1) * step - 5, width: wide, height: 16, fill: TONE.yellow, stroke: TONE.ink, 'stroke-width': 4 }, ix); drive(s, e, t => (t >= t0 + k * per ? '' : 'none'), 'style.display'); if (k < 6) s.sfx('tick', t0 + k * per, { gain: gain - 3 }); return e; }); return p; },
    first: (at, k = 0, until) => { const e = p.hit[k], t0 = s.at(at), t1 = until === undefined ? 1e9 : s.at(until), by = +e.getAttribute('y') + 8, bx = +e.getAttribute('x') + +e.getAttribute('width') / 2; drive(s, e, t => { const q = 1 + 0.9 * (E('snap')(clamp((t - t0) / 0.24)) - E('leave')(clamp((t - t1) / 0.2))); return `translate(${bx} ${by}) scale(${q.toFixed(3)}) translate(${-bx} ${-by})`; }); return p; },
    /** Every page runs through, and nothing lights up. show(n) is told the page, from 1 to the last. */
    race: (from, until, show) => { const t0 = s.at(from), t1 = s.at(until), d = t1 - t0; p.roll(t0, { n: Math.round(d * 8), dur: d, ease: 'power1.inOut' }); let last = -1; s.onFrame(t => { const n = t < t0 ? 0 : t < t1 ? 1 + Math.floor((of - 1) * (t - t0) / d) : of; if (n === last) return; last = n; dash.forEach((e, k) => e.setAttribute('fill', n && k + 1 <= n ? TONE.ink : TONE.bar)); if (show) show(n); }); return p; } };
  return p;
}

/** A sentence that is found on a page, comes forward to be read, travels to its line on the sheet and stays there: one object all the way.
 *    const q = cutting(s, { on: p, text: 'shall grant its holders\na <em>claim</em> on the <u>issuer</u>', no: 'p. 4', read: '#claim' });
 *    q.lift('a claim', { x: 100, y: 330, k: 2.3 });  q.mark(0, 'claim on');  q.land(h, 1, '#write');  q.numLand(h, 1, 'page number');
 *  noAt: the moment of the page number, when it is said apart from the sentence. ny: how much lower it stands, beside a sentence that needs the whole line. leaf: 1 for a sentence that comes up after p.roll(at). row: which line of the page's gap it stands in, when a page holds more than one sentence. q.gone(at) takes it away.
 *  S is the width of its type: narrower for a long line (62.5 is the narrowest). <em> gets a yellow marker, <u> a blue one with paper type. Its size at k 1 is the size on the sheet (40 px); on the page it has k 1.3 (52 px).
 *  q.go({ x, y, k, r }, at, dur) and q.numGo({ x, y, k }, at, dur) move it anywhere. Once it has landed, the sheet's own type takes over at the same place. */
export function cutting(s, { on: p, text, no, read, noAt, ny = 0, row = 0, leaf = 0, z = 40, k = 1.3, nk = 1.5, S = 70, quick = 0.55, gain = 0 } = {}) {
  look(s); const rows = text.split('\n'), mk = html => html.replace(/<(em|u)>/g, '<$1 style="text-decoration:none">'), plain = rows.map(r => r.replace(/<[^>]+>/g, '')), t0 = s.at(read);
  const el = s.html(`<div class="dm ui" style="left:0;top:0;z-index:${z};transform-origin:0 0"><i class="bg" style="position:absolute;inset:-9px -16px -8px -16px;background:#fff"></i><div class="dm-a" style="position:relative;font-variation-settings:'wdth' ${S}">${rows.map(r => `<span>${mk(r)}</span>`).join('<br>')}</div></div>`, s.world), bg = el.querySelector('.bg'), span = [...el.querySelectorAll('.dm-a > span')], tag = [...el.querySelectorAll('em,u')];
  s.sfx('marker', t0, { gain: gain - 4 }); const px = AT.page.x + 40, py = t => AT.page.y + p.y(t) + p.gap[0] + row * 54.6 + (leaf - p.rolled(t)) * p.span, under = t => t < free && (py(t) - p.y(t) < AT.page.y + p.top - 26 || py(t) - p.y(t) > AT.page.y + 900), T = { x: track(px), y: track(0).to(t => py(t), -1, 0), k: track(k), r: track(0) }, marks = [], num = no ? pageNo(s, { no, x: px + 890 - 96 * nk, y: t => py(t) - 6 + ny, k: nk, at: noAt ?? t0 + 0.24, z: z + 1, gain, hide: under }) : null; let gone = 1e9, free = 1e9, down = 1e9;
  rows.forEach((_, i) => p.wipes.push({ leaf, row: row + i, k: t => clamp(E('inout')(clamp((t - t0) / quick)) * 1.12 - i * 0.12) })); drive(s, el, t => (t >= t0 && t < gone && !under(t) ? '' : 'hidden'), 'style.visibility');
  drive(s, el, t => `translate(${T.x(t).toFixed(2)}px,${T.y(t).toFixed(2)}px) rotate(${T.r(t).toFixed(3)}deg) scale(${T.k(t).toFixed(5)})`, 'style.transform');
  span.forEach((e, i) => drive(s, e, t => { const c = clamp(E('inout')(clamp((t - t0) / quick)) * 1.12 - i * 0.12); return c >= 1 ? '' : `inset(-10% ${(100 - 100 * clamp(c * 880 / (e.offsetWidth * k))).toFixed(2)}% -10% -2%)`; }, 'style.clipPath'));
  drive(s, bg, t => (t >= free && t < down ? `0 0 0 ${(6 / T.k(t)).toFixed(2)}px ${TONE.ink}` : 'none'), 'style.boxShadow'); drive(s, bg, t => (t >= free && t < down ? '' : 'hidden'), 'style.visibility');
  tag.forEach((e, i) => { const y = e.tagName === 'EM', col = y ? TONE.yellow : TONE.blue; e.style.cssText = `text-decoration:none;background:linear-gradient(${col},${col}) no-repeat 0 50%/0% 100%;padding:0 .07em;margin:0 -.07em`; s.onFrame(t => { const m = marks.find(q => q[0] === i), out = E('inout')(clamp((t - down - 0.14) / 0.3)), v = m ? (1 - (1 - clamp((t - m[1]) / 0.32)) ** 3) * (1 - out) : 0; if (e._v === v) return; e._v = v; e.style.backgroundPosition = out > 0 ? '100% 50%' : '0 50%'; e.style.backgroundSize = `${v * 100}% 100%`; e.style.color = !y && v > 0.5 ? TONE.paper : ''; }); });
  const c = { el, num, T, plain, mark: (i, at) => { marks.push([i, s.at(at)]); s.sfx('marker', s.at(at), { gain: gain - 5 }); return c; }, go: (to, at, dur = 0.5, ease = 'grid') => { const a = s.at(at); for (const q of ['x', 'y', 'k', 'r']) if (to[q] !== undefined) T[q].to(to[q], a, dur, ease); smear(s, t => [T.x(t), T.y(t), T.k(t) * 400], a, a + dur); free = Math.min(free, a); return c; }, numGo: (...a) => { num.go(...a); return c; },
    gone: at => { gone = s.at(at); return c; }, lift: (at, to, { num: n, dur = 0.42 } = {}) => { c.go(to, at, dur, 'snap'); s.sfx('whoosh-soft', s.at(at) + dur * 0.4, { gain: gain - 9 }); if (n) num.go(n, at, dur, 'snap'); return c; },
    /** It is down on line n of the sheet h exactly at `at`. */
    land: (h, n, at, { dur = 0.5, ease = 'grid', line = 0 } = {}) => { const L = s.on(at), q = AT.answer(n); s.sfx('swipe', L - dur * 0.5, { gain: gain - 9 }).sfx('stamp', L, { gain: gain - 3 }); c.go({ x: q.x, y: q.y + line * 42, k: 1, r: 0 }, L - dur, dur, ease); down = L; gone = marks.length ? L + 0.5 : L; const own = gone, d = h.say(n, plain.flatMap((x, i) => (i ? ['\n', [x, L - 9]] : [[x, L - 9]])), { y: line * 42, S }); d.style.visibility = 'hidden'; drive(s, d, t => (t >= own ? '' : 'hidden'), 'style.visibility'); return c; },
    numLand: (h, n, at, o) => { c.box = num.land(h, n, at, o); return c; } };
  return c;
}
/** A page number in its box, as a thing that can fly: const n = pageNo(s, { no: 'p. 8', x, y, k: 1.5, at: 'eight' }); n.go({ x, y, k }, at, dur); n.land(h, 2, 'window'). x and y may be functions of time. */
export function pageNo(s, { no, x, y, k = 1.5, at, z = 41, gain = 0, hide = () => false } = {}) {
  look(s); const el = s.html(`<div class="dm ui" style="left:0;top:0;z-index:${z};transform-origin:0 0"><i class="dm-n">${no}</i></div>`, s.world), t0 = s.at(at), T = { x: track(0).to(x, -1, 0), y: track(0).to(y, -1, 0), k: track(k) }; let gone = 1e9, free = 1e9; drive(s, el, t => (t >= t0 && t < gone && !hide(t) ? '' : 'hidden'), 'style.visibility'); drive(s, el, t => `translate(${T.x(t).toFixed(2)}px,${(T.y(t) - (t < free ? 60 * (1 - fall(t, t0 + 0.22, 0.22, 0.1)) : 0)).toFixed(2)}px) scale(${T.k(t).toFixed(5)})`, 'style.transform'); s.sfx('tick', t0 + 0.2, { gain: gain });
  const n = { el, T, go: (to, at, dur = 0.5, ease = 'grid') => { const a = s.at(at); for (const q of ['x', 'y', 'k']) if (to[q] !== undefined) T[q].to(to[q], a, dur, ease); smear(s, t => [T.x(t), T.y(t)], a, a + dur); free = Math.min(free, a); return n; }, gone: at => { gone = s.at(at); return n; },
    land: (h, l, at, { dur = 0.42, ease = 'grid' } = {}) => { const L = s.on(at), q = AT.number(l); s.sfx('latch', L, { gain: gain - 4 }); n.go({ x: q.x, y: q.y, k: 1 }, L - dur, dur, ease); gone = L; return h.num(l, no, L, { from: 0 }); } };
  return n;
}

// ------------------------------------------------------------------ other things of the place
/** Rows of a table on a page, read one after another: a small label and a large value under a rule. fields(s, p, [['Name of Issuer', 'StablR Ltd.', '#name', 'firm'], ...], { y: 330 }).
 *  A row whose last word is 'firm' gets a blue marker with paper type. Returns the values as elements. */
export function fields(s, p, rows, { y = 330, h = 116, x = 40, w = 890, at = 350, size = 58, gain = -3 } = {}) {
  return rows.map(([label, value, read, who, S = 80], i) => { const t0 = s.at(read), e = s.html(`<div style="position:absolute;left:${x}px;top:${y + i * h}px;width:${w}px;height:${h}px;background:#fff;border-top:4px solid ${TONE.ink};box-sizing:border-box;font-family:Archivo;white-space:nowrap"><i class="dm-bar" style="left:0;top:44px;width:${240 + i * 24}px"></i><i class="dm-bar" style="left:${at}px;top:44px;width:${470 - i * 60}px"></i><span class="l" style="position:absolute;left:0;top:36px;font-weight:600;font-size:34px;line-height:40px;font-variation-settings:'wdth' 80;color:${TONE.dim}">${label}</span><b class="v" style="position:absolute;left:${at - 14}px;top:16px;height:78px;padding:0 14px;font-weight:800;font-size:${size}px;line-height:78px;letter-spacing:-.012em;font-variation-settings:'wdth' ${S};background:linear-gradient(${TONE.blue},${TONE.blue}) no-repeat 0 0/0% 100%">${value}</b></div>`, p.el), bars = [...e.querySelectorAll('.dm-bar')], l = e.querySelector('.l'), v = e.querySelector('.v');
    s.sfx('marker', t0, { gain }); for (const q of bars) drive(s, q, t => (t >= t0 ? 'none' : ''), 'style.display'); drive(s, l, t => (t >= t0 ? '' : 'hidden'), 'style.visibility'); drive(s, v, t => (t >= t0 ? '' : 'hidden'), 'style.visibility'); drive(s, v, t => { const q = E('inout')(clamp((t - t0) / 0.3)); return q >= 1 ? '' : `inset(0 ${(100 - 100 * q).toFixed(1)}% 0 0)`; }, 'style.clipPath'); if (who === 'firm') { drive(s, v, t => `${(100 * E('inout')(clamp((t - t0 - 0.24) / 0.3))).toFixed(1)}% 100%`, 'style.backgroundSize'); drive(s, v, t => (t >= t0 + 0.4 ? TONE.paper : ''), 'style.color'); } return v; });
}
/** A pane that is slid in front of the wall and shows what is behind it: the cord of the shutter, and who holds it.
 *    const x = xray(s, { at: 'so yes', until: 'for how long' });  fist(s, x.g, { x: AT.cord, y: 470 });      x.g is a drawing in frame units that is only seen through the pane */
export function xray(s, { x = 620, y = 262, w = 470, h = 520, at, until, z = 8, shut = true, gain = 0, parent } = {}) {
  const a = s.at(at), b = until === undefined ? 1e9 : s.at(until), X = track(1100).to(0, a, 0.5, 'snap'), g = board(s, z, parent), id = `xr${s.index}-${s.root.querySelectorAll('clipPath').length}`; if (b < 1e8) X.to(1100, b, 0.36, 'leave'); smear(s, t => [X(t)], a, a + 0.5); if (b < 1e8) smear(s, t => [X(t)], b, b + 0.36);
  const r = rect(svg('clipPath', { id }, g), [x, y, w, h], 'white'), inn = svg('g', { 'clip-path': `url(#${id})` }, g), frame = svg('g', {}, g); rect(inn, [x - 20, y - 20, w + 40, h + 40], 'white');
  if (shut) { for (let i = 0; i < 14; i++) rect(inn, [210, 246 + i * 30, 750, 3], 'line'); rect(inn, [210, 634, 750, 32], 'line'); } rect(inn, [954, 230, 12, 450], 'line'); rect(inn, [150, 666, 870, 44], 'white', 6, 'line'); rect(inn, [186, 190, 798, 56], 'line');
  const cord = svg('g', {}, inn); rect(cord, [AT.cord - 5, -40, 10, 640], 'ink'); rect(cord, [AT.cord - 15, 588, 30, 54], 'white', 7); const top = svg('g', {}, inn);
  rect(frame, [x, y, w, h], null, 14); rect(frame, [x - 34, y + h / 2 - 60, 34, 120], 'ink'); drive(s, frame, t => `translate(${X(t).toFixed(1)} 0)`); drive(s, r, t => (x + X(t)).toFixed(1), 'x'); drive(s, g, t => (t >= a && t < b + 0.36 ? '' : 'none'), 'style.display');
  s.sfx('slide', a, { gain: gain - 4 }).sfx('knock', a + 0.3, { gain: gain - 8 }); if (b < 1e8) s.sfx('slide', b, { gain: gain - 9, rate: 1.3 }); return { el: g, g: top, cord, X, x, y, w, h };
}
/** A counter of somebody else, grey, for a look at the whole street. x, y: how far it stands from ours (one section of the wall is 1110 by 900). blank: nothing is known about it, name: a word on its board. */
export function neighbour(p, { x = 0, y = 0, shut = false, blank = false, name = '', wall = true, k = 1 } = {}) {
  const g = svg('g', { transform: `translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}` }, p), G = (r, f, lw = 0, l = 'ink') => svg('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: GREY[f] || TONE[f] || f, stroke: lw ? GREY[l] : null, 'stroke-width': lw || null }, g);
  if (wall) { G([0, 0, 1110, 900], 'blue'); G([1100, 0, 10, 900], 'deep'); } G([210, 60, 750, 114], 'sign', 9); if (name) type(g, name, 585, 149, { size: 90, S: 92, anchor: 'middle', fill: 'paper' }); else { G([336, 98, 300, 38], 'blue'); G([660, 98, 174, 38], 'blue'); } G([210, 246, 750, 420], shut ? 'red' : 'room', 14); if (blank) for (const [a, b] of [[420, 66], [506, 20], [860, 46]]) svg('path', { d: `M${a},253 h${b} l-145,406 h${-b} Z`, fill: GREY.white }, g);
  if (shut) for (let i = 1; i < 14; i++) G([217, 246 + i * 30, 736, 5], 'rust'); else if (!blank) { G([240, 282, 230, 240], 'white', 6); for (const y of [360, 474]) G([500, y, 418, 9], 'ink'); for (let i = 0; i < 8; i++) { const b = AT.box(i); G([b.x, b.y, b.w, b.h], 'white', 5); } } G([186, 190, 798, 56], 'ink'); G([150, 666, 870, 44], 'paper', 9); return g;
}
/** The picture as a thing that can be made smaller, so that something can be shown beside or under it. Build into st.el (parent: st.el). st.go({ x, y, k }, at, dur) */
export function stage(s, { h = 948, z = 1 } = {}) {
  const el = s.html(`<div style="position:absolute;left:0;top:0;width:1920px;height:${h}px;overflow:hidden;transform-origin:0 0;z-index:${z};background:${TONE.paper}"></div>`), T = { x: track(0), y: track(0), k: track(1) }; drive(s, el, t => `translate(${T.x(t).toFixed(2)}px,${T.y(t).toFixed(2)}px) scale(${T.k(t).toFixed(5)})`, 'style.transform'); drive(s, el, t => (T.k(t) > 0.999 ? '' : `0 0 0 ${(12 / T.k(t)).toFixed(1)}px ${TONE.ink}`), 'style.boxShadow');
  const st = { el, T, go: (to, at, dur = 0.6, ease = 'grid') => { const a = s.at(at); for (const k of ['x', 'y', 'k']) if (to[k] !== undefined) T[k].to(to[k], a, dur, ease); smear(s, t => [T.x(t), T.y(t), T.k(t) * 1000], a, a + dur); return st; } }; return st;
}
/** Somebody seen from the front, from the chest up. Origin: the middle of the lower edge. */
export function bust(p, { w = 130, fill = 'slab', line = 7 } = {}) { const g = svg('g', {}, p), f = TONE[fill] || fill, a = { fill: f, stroke: TONE.ink, 'stroke-width': line }, body = svg('path', { d: `M${-w / 2},0 V${-w * 0.38} Q${-w / 2},${-w * 0.66} ${-w * 0.2},${-w * 0.7} H${w * 0.2} Q${w / 2},${-w * 0.66} ${w / 2},${-w * 0.38} V0 Z`, ...a }, g), face = svg('circle', { cx: 0, cy: -w * 1.0, r: w * 0.36, ...a }, g); return { el: g, parts: [body, face], paint: c => { for (const e of [body, face]) e.setAttribute('fill', TONE[c] || c); } }; }
/** A barrier that swings down in front of the ledge, with a sign that turns over. It is red, because it can stop you.
 *    const b = barrier(s, c, { at: '#checks', sign: 'who you', words: ['Your name, please.', 'This check may cost money.'] });  b.turn(1, 'may charge you')
 *  up: the moment it swings up again. gone: the moment it drops out of the picture. at: -1 for one that is already down when the scene begins. */
export function barrier(s, c, { at, sign, words = [], y = 596, x = 90, z = 7, up, gone, size = 48, S = 73, parent } = {}) {
  const L = s.on(at), g = board(s, z, parent), arm = svg('g', {}, g), px = 1046, w = px - x, b = up === undefined ? 1e9 : s.at(up); rect(g, [px - 26, y - 34, 52, 420], 'ink'); for (let i = 0, n = Math.floor(w / 75); i <= n; i++) rect(arm, [x + i * 75, y, Math.min(75, px - x - i * 75), 44], i % 2 ? 'paper' : 'red'); rect(arm, [x, y, w, 44], null, 8); svg('circle', { cx: px, cy: y + 22, r: 15, fill: TONE.paper, stroke: TONE.ink, 'stroke-width': 8 }, g);
  drive(s, arm, t => { const u = t < b ? 84 * (1 - fall(t, L, 0.36, 0.05)) : 84 * E('grid')(clamp((t - b) / 0.5)); return `rotate(${u.toFixed(2)} ${px} ${y + 22})`; }); drive(s, g, t => (t >= L - 0.8 ? '' : 'none'), 'style.display'); if (L > 0) { s.sfx('latch', L, { gain: 1 }).sfx('knock', L, { gain: -2, rate: 0.7 }); smear(s, t => [fall(t, L, 0.36, 0) * 1400], L - 0.36, L); }
  if (gone !== undefined) { const G = s.at(gone), Y = track(0).to(1000, G, 0.42, 'leave'); drive(s, g, t => `translateY(${Y(t).toFixed(1)}px)`, 'style.transform'); smear(s, t => [Y(t)], G, G + 0.42); s.sfx('slide', G, { gain: -3, rate: 1.2 }); }
  const hang = svg('g', {}, g), T = s.on(sign ?? at), W = 584, H = 104, sx = x + 22, plates = words.map(str => { const f = svg('g', {}, hang); for (const q of [90, W - 90]) rect(f, [q - 3, -14, 6, 20], 'ink'); rect(f, [0, 0, W, H], 'white', 8); type(f, str, W / 2, 70, { size, S, anchor: 'middle' }); return f; }), turn = turner(s, plates);
  drive(s, hang, t => `translate(${sx + W / 2} ${(y + 58 - 700 * (1 - fall(t, T, 0.3, 0.03))).toFixed(1)}) scale(${turn.k(t).toFixed(3)} 1) translate(${-W / 2} 0)`); drive(s, hang, t => (t >= T - 0.3 && t < b ? '' : 'none'), 'style.display'); if (T > 0) s.sfx('knock', T, { gain: -4 });
  return { el: g, turn: (f, t) => { turn.to(f, t); s.sfx('paper-flip', t, { gain: -1 }); }, y: y + 44 };
}
/** A kitchen clock that is set: figures that run up to a time and stop. timer(s, { x, y, at: 'ten minutes', to: 10 }) in minutes. */
export function timer(s, { x, y, at, to = 10, w = 330, z = 12, dur = 0.7, parent } = {}) {
  const e = s.html(`<div class="ui" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w * 0.42}px;z-index:${z};background:${TONE.ink};color:${TONE.paper};font:800 ${w * 0.34}px/${w * 0.43}px Archivo;font-variation-settings:'wdth' 88;font-feature-settings:'tnum';text-align:center;letter-spacing:-.01em;box-shadow:0 0 0 8px ${TONE.ink},inset 0 0 0 6px ${TONE.paper}">0:00</div>`, parent || s.world), a = s.at(at); drive(s, e, t => (t >= a - 0.24 ? '' : 'hidden'), 'style.visibility'); drive(s, e, t => `translateY(${(-700 * (1 - fall(t, a, 0.24, 0.03))).toFixed(1)}px)`, 'style.transform');
  let last; s.onFrame(t => { const m = Math.round(to * clamp((t - a - 0.1) / dur)); if (m === last) return; last = m; e.textContent = `${m}:00`; }); s.sfx('knock', a, { gain: -2 }); for (let i = 0; i < to; i++) s.sfx('tick', a + 0.1 + (i + 0.5) / to * dur, { gain: -3 }); return e;
}
/** A pile of n sheets with its first page towards us: every sheet is one line of its edge. land: the moment it hits the ground. Returns the front page as a drawing (origin: its corner). */
export function pile(s, { n = 58, x = 150, y = 262, w = 640, h = 650, dx = 4.4, dy = -2.9, z = 12, land, head = [], parent } = {}) {
  const g = board(s, z, parent), m = svg('g', {}, g), L = land === undefined ? -9 : s.on(land), back = svg('path', { fill: TONE.white, stroke: TONE.ink, 'stroke-width': 6 }, m), edge = svg('path', { fill: 'none', stroke: TONE.ink, 'stroke-width': 1.5 }, m), f = svg('g', { transform: `translate(${x} ${y})` }, m); rect(f, [0, 0, w, h], 'white', 8);
  let last; s.onFrame(t => { const open = 1 + 0.5 * (t < L ? 1 : Math.exp(-(t - L) * 12) * Math.cos((t - L) * 26)), v = Math.abs(open - 1) < 0.002 ? 1 : open; if (v === last) return; last = v; const X = dx * v * n, Yy = dy * v * n; back.setAttribute('d', `M${x},${y} l${X},${Yy} h${w} v${h} l${-X},${-Yy} Z`); let d = ''; for (let i = 1; i < n; i++) { const a = dx * v * i, b = dy * v * i; d += `M${x + a},${(y + b).toFixed(1)} h${w} v${h} `; } edge.setAttribute('d', d); });
  if (land !== undefined) { drive(s, m, t => `translate(0 ${((fall(t, L, 0.42, 0.012) - 1) * 1300 + jolt(t, L, 5)).toFixed(2)})`); drive(s, g, t => (t >= L - 0.42 ? '' : 'none'), 'style.display'); smear(s, t => [fall(t, L, 0.42, 0) * 1300], L - 0.42, L); }
  if (head[0]) type(f, head[0], 44, 84, { size: 50, S: 80 }); if (head[1]) type(f, head[1], 44, 130, { size: 36, S: 84, weight: 600, fill: 'dim' }); return { el: g, g: m, front: f, x, y, w, h, land: L };
}
/** A key of a keyboard. press: the moments it goes down. */
export function keycap(s, word, { x, y, w = 190, h = 180, z = 12, at, press = [], size = 84, parent } = {}) {
  const g = board(s, z, parent), m = svg('g', {}, g), a = at === undefined ? -9 : s.on(at), P = press.map(p => s.on(p)), deep = 26; rect(m, [x, y + deep, w, h], 'ink', 9); const cap = svg('g', {}, m); rect(cap, [x, y, w, h], 'white', 9); type(cap, word, x + w / 2, y + h / 2 + size * 0.34, { size, S: 84, anchor: 'middle' });
  drive(s, cap, t => { let d = 0; for (const p of P) d = Math.max(d, t < p - 0.05 || t > p + 0.3 ? 0 : t < p ? (t - p + 0.05) / 0.05 : t < p + 0.12 ? 1 : 1 - (t - p - 0.12) / 0.18); return `translate(0 ${(d * (deep - 5)).toFixed(2)})`; }); if (at !== undefined) { drive(s, m, t => `translate(0 ${((fall(t, a, 0.3, 0.02) - 1) * 900).toFixed(2)})`); drive(s, g, t => (t >= a - 0.3 ? '' : 'none'), 'style.display'); } for (const [i, p] of P.entries()) s.sfx(i || word.length > 1 ? 'key-enter' : 'key', p, { gain: 1 }); return g;
}
/** A key, lying with its bit to the right. Origin: the middle of its ring. */
export function key(p, { k = 1, fill = 'ink' } = {}) { const g = svg('g', { transform: `scale(${k})` }, p); svg('circle', { r: 24, fill: 'none', stroke: TONE[fill] || fill, 'stroke-width': 13 }, g); for (const r of [[28, -7, 104, 14], [96, 0, 13, 30], [118, 0, 14, 38]]) rect(g, r, fill); return g; }
/** The face of a clock. hands: false leaves them out. */
export function dial(p, { x, y, r = 120, hands = null, line = 14 } = {}) { const g = svg('g', { transform: `translate(${x} ${y})` }, p); svg('circle', { r, fill: TONE.white, stroke: TONE.ink, 'stroke-width': line }, g); for (let i = 0; i < 12; i++) svg('rect', { x: -r * 0.035 * (i % 3 ? 1 : 1.7), y: -r * 0.84, width: r * 0.07 * (i % 3 ? 1 : 1.7), height: r * (i % 3 ? 0.14 : 0.23), fill: TONE.ink, transform: `rotate(${i * 30})` }, g); svg('circle', { r: r * 0.065, fill: TONE.ink }, g); if (hands) hands(g, r); return g; }
/** A head from above, with its nose towards `look` (degrees, 0 is up). Draw it at the origin of a group that you move. */
export function head(p, { r = 74, fill = 'slab', line = 10 } = {}) { const g = svg('g', {}, p), edge = fill === 'ink' ? TONE.paper : TONE.ink; svg('rect', { x: -r * 1.9, y: -r * 0.42, width: r * 3.8, height: r * 1.12, rx: r * 0.54, fill: TONE[fill] || fill, stroke: edge, 'stroke-width': line }, g); svg('path', { d: `M${-r * 0.26},${-r * 0.86} L0,${-r * 1.36} L${r * 0.26},${-r * 0.86} Z`, fill: TONE[fill] || fill, stroke: edge, 'stroke-width': line, 'stroke-linejoin': 'miter' }, g); svg('circle', { r, fill: TONE[fill] || fill, stroke: edge, 'stroke-width': line }, g); return g; }
/** A rubber stamp that comes down on paper: words in a frame, a little out of true. at: the moment it hits. */
export function stamp(s, html, { x, y, r = -5, size = 54, at, z = 44, parent, color = 'ink', bg = 'white', S = 78 } = {}) {
  const e = s.html(`<div class="ui" style="position:absolute;left:${x}px;top:${y}px;z-index:${z};padding:${size * 0.16}px ${size * 0.34}px ${size * 0.13}px;border:${Math.round(size * 0.12)}px solid ${TONE[color]};background:${bg ? TONE[bg] : 'none'};color:${TONE[color]};font:800 ${size}px/1 Archivo;font-variation-settings:'wdth' ${S};letter-spacing:-.01em;white-space:nowrap;transform-origin:50% 50%"></div>`, parent || s.world); e.innerHTML = html; const a = s.on(at);
  drive(s, e, t => { const p = clamp((t - a + 0.13) / 0.13), k = 1 + 0.55 * (1 - p * p); return `rotate(${r + (1 - p) * 5}deg) scale(${k.toFixed(3)})`; }, 'style.transform'); drive(s, e, t => (t >= a - 0.13 ? '' : 'hidden'), 'style.visibility'); return e;
}
