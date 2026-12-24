// Act 2: sydney, orange, right, hole. One question breaks the guess; an orange shows what is true; "yes" hides the gap in it; line three finds the gap.
//
// WHAT RUNS THROUGH IT: the question mark. It stands behind "a tilt?", it is plucked off as soon as we think that we know, it comes back at "Right?", it is buried under forty stamps,
// and it is what sits in the hole at the end. Line three pushes it out again, with a piece of paper that has the shape of the hole.
import { gsap } from 'gsap';
import { screens, source, svg } from 'kit';
import { shot, cut as jumpCut, come, appear, gone, slide, leave, hop, prop, card, sheet, write, scribble as mark_, label, slip, timer, light, lamp, stand, orbit, div, put, tile, noise, read, HERE, PROPS, ORANGE, UNIT, DEEP, TALL, FPS } from './world.js';
import { lines, inHead, pans, flag, hole } from './things.js';

const PEN = '#1e3c8c', HOT = '#d9601a', PAPER = '#fdfdfb', MOON = '#dfe7ff', TICK = 1 / FPS;
const PARASOL = PROPS['parasol-bare'] ? 'parasol-bare' : 'parasol';      // the one without a shadow on the ground
const [AUS, GAP, YES] = await Promise.all(['australia', 'gap', 'yes'].map(f => read(f + '.json')));
/** What came back after "I don't know." in the same chat as australia.json: lab/tutor-card/runs.jsonl, "final, stuck: dont know", Sonnet, run 10 (each of those runs goes on from the run of 'final: card' with the same number). */
const EASIER = "That's fine, here's an easier way in. It's Christmas time now, and you may have seen pictures of how people in Australia often celebrate it.";

// ------------------------------------------------------------------ small tools
/** The moment of `at` on the clock of the things. shot() changes on that clock, twelve times a second, but the camera moves smoothly: without this it would look at the old shot from the new place for a picture or two. */
const beat = (s, at) => { const t = s.at(at); return t < 1e-3 ? 0 : (Math.ceil((t - 1e-4) * FPS) - 9e-4) / FPS; };
const cut = (s, at, cam) => jumpCut(s, beat(s, at), cam);
/** A pencil mark is heard. If the function that draws it has not played its sound itself, it is played here. */
const heard = (s, at, { sfx = 'pencil', gain = -8 } = {}, draw) => { const n = s.sfxEvents.length; draw(); if (sfx && s.sfxEvents.length === n) s.sfx(sfx, s.at(at), { gain }); };
const scribble = (s, host, kind, target, at, how = {}) => heard(s, at, how, () => mark_(s, host, kind, target, at, how));
/** Handwriting that was there before the scene began is whole from the first picture on. (write() uncovers it within a hundredth of a second, and that takes the last letters of a word away for the first three frames.) */
const whole = (s, rows) => s.onFrame(() => { for (const r of rows) for (const w of r?.words ?? []) if (w.style.clipPath !== 'none') w.style.clipPath = 'none'; });
const flat = t => t.replace(/<br>/g, ' ').replace(/<[^>]+>|\*\*/g, '').replace(/\s+/g, ' ').trim();
/** Words that stand on a slip as a real answer have to be in that answer, letter for letter; [...] stands for what was left out. */
const real = (s, from, html) => { for (const p of flat(html).split('[...]').map(p => p.trim())) if (!flat(from).includes(p)) s.fail(`not in the real answer: "${p}"`); return html; };
const spot = (parent, x, y, z) => { const e = div(`position:absolute;left:${x}px;top:${y}px;${z === undefined ? '' : `z-index:${z}`}`, parent); return Object.assign(e, { _x: x, _y: y, _r: 0 }); };
const pic = (s, host, src, w, h, ox, oy, k, css = '') => { const im = new Image(); im.src = HERE + src; im.style.cssText = `position:absolute;left:${-ox * k}px;top:${-oy * k}px;width:${w * k}px;height:${h * k}px;max-width:none;${css}`; s.load(im.decode().catch(() => s.fail('image failed to load: ' + src))); host.appendChild(im); return im; };
/** A prop that is held at its anchor: x, y is where the anchor lies, and it turns about it. */
const held = (s, name, { x, y, size = 1, rot = 0, parent, z, css = '' }) => { const h = spot(parent, x, y, z), p = prop(s, name, { x: 0, y: 0, size, parent: h }), a = p.spot('anchor'); p.style.left = -a.x + 'px'; p.style.top = -a.y + 'px'; if (css) p.style.cssText += css; h._r = rot; if (rot) gsap.set(h, { rotation: rot }); return h; };
/** The part of a shot that is there only between some moments: [from, to], [from, to], ... */
const pane = (s, parent, ...spans) => { const e = div('position:absolute;inset:0', parent), S = spans.map(([a, b]) => [a === 0 ? -1 : s.at(a), b == null ? 1e9 : s.at(b)]); let on = null; s.onFrame(t => { const q = S.some(([a, b]) => t >= a - 1e-4 && t < b - 1e-4); if (q !== on) { on = q; e.style.visibility = q ? 'inherit' : 'hidden'; } }); return e; };
/** A hop in an arc to { x, y }, as the thing's own x, y are counted. It has landed after `dur`. */
const jump = (s, e, { x = e._px ?? e._x, y = e._py ?? e._y, rot, size }, at, { dur = 0.42, high = 140, sfx, gain = -12 } = {}) => {
  const t = s.at(at), y0 = e._py ?? e._y, top = Math.min(y0, y) - high, up = Math.sqrt(y0 - top), down = Math.sqrt(y - top), d1 = dur * up / (up + down); s.tl.to(e, { x: x - e._x, duration: dur, ease: 'none' }, t); s.tl.to(e, { y: top - e._y, duration: d1, ease: 'power2.out' }, t); s.tl.to(e, { y: y - e._y, duration: dur - d1, ease: 'power2.in' }, t + d1);
  if (rot !== undefined) s.tl.to(e, { rotation: rot, duration: dur, ease: 'none' }, t); if (size !== undefined) s.tl.to(e, { scale: size, duration: dur, ease: 'none' }, t); e._px = x; e._py = y; if (sfx) s.sfx(sfx, t + dur, { gain }); return e;
};
/** Turned to and fro by hand, one picture a step: "this one is nervous". */
const shake = (s, e, at, by = 5, n = 6) => s.tl.to(e, { keyframes: { rotation: Array.from({ length: n }, (_, i) => (e._r ?? 0) + (i === n - 1 ? 0 : (i % 2 ? -1 : 1) * by * (1 - i / n * 0.5))), easeEach: 'none' }, duration: n * TICK, ease: 'none' }, s.at(at));
const along = (keys, t) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, p] = keys[i - 1], [b, q] = keys[i]; if (t < a) break; v = p + (q - p) * Math.min(1, (t - a) / (b - a)); } return v; };

/** The question mark: the one from the card, cut out of thick blue paper. x, y: its middle; px: how tall it is. */
const why = (s, parent, { x, y, px = 260, rot = 0, z = 12 }) => {
  const e = spot(parent, x, y, z), S = px / 0.98; e.dataset.lint = 'off'; const v = svg('svg', { width: 4, height: 4, style: 'position:absolute;left:0;top:0;overflow:visible;filter:drop-shadow(1px 2px 1.5px rgba(26,40,74,.42)) drop-shadow(8px 12px 9px rgba(26,40,74,.28))' }, e);
  svg('text', { x: -0.25 * S, y: 0.435 * S, 'font-size': S, 'font-family': 'Playwrite GB S', fill: PEN, stroke: PEN, 'stroke-width': S * 0.085, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, v).textContent = '?'; e._r = rot; if (rot) gsap.set(e, { rotation: rot }); return e;
};
/** The question mark of "a tilt?" on the card "In my head", as an element of its own. */
const loose = H => { const w = H.rows[1].words.at(-1), q = div('display:inline-block', null, '', '?'); w.textContent = w.textContent.replace('?', ''); w.append(q); return q; };
const NEAR = { x: 690, y: 568, zoom: 3.6 };      // "a tilt?" and the two empty rules below it, when the card lies at 480, 200
/** The card as it is after "No", seen from so near that only "a tilt?" is left of it. */
const tilt = (s, parent) => { const H = inHead(s, { have: [0, 1], struck: true, gap: true, parent }); H.rows[0].style.visibility = 'hidden'; whole(s, H.rows); cut(s, 0, NEAR); return H; };

/** The card with the sentence that is true and has a hole in it. It lies dead straight, because of the hole. */
const HOLE = { x: 460, y: 521, w: 1000, h: 338, r: 65 };      // the inside of the pastry cutter at size 1.7
const theCard = (s, parent, { spoken = false, z = 5 } = {}) => {
  const c = card(s, { x: 180, y: 50, w: 1560, h: 860, top: 60, gap: 160, rules: 4, parent, z }), how = { x: 90, size: 124, ...(spoken ? {} : { dur: 0.01, pencil: false, sfx: null }) };
  c.rows = [write(s, c, 'In summer our half', { row: 0, at: spoken ? 'in summer' : 0, ...how }), write(s, c, 'leans towards the Sun.', { row: 1, at: spoken ? 'leans towards' : 0, ...how })]; return c;
};

/** The soft shadow on the cloth of a thing that stands there, seen from the side. away: 1 falls to the right, -1 to the left. */
const shade = (parent, x, y, w, { away = 1, dark = 0.3 } = {}) => div(`position:absolute;left:${x - w * (away > 0 ? 0.3 : 0.7)}px;top:${y - w * 0.13}px;width:${w}px;height:${w * 0.26}px;background:radial-gradient(50% 50% at 50% 50%,rgba(20,30,72,${dark}),rgba(20,30,72,${dark * 0.62}) 46%,transparent);z-index:1`, parent);
const AX = (() => { const a = ORANGE.lean * Math.PI / 180, x = Math.sin(a), y = Math.cos(a) * Math.cos(ORANGE.el * Math.PI / 180), n = Math.hypot(x, y); return [x / n, -y / n]; })();      // the way the skewer points, in the picture
const ink = (parent, z = 4) => svg('svg', { width: 4, height: 4, style: `position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:${z}` }, parent);
const stroke = (v, d, color, width, more = {}) => svg('path', { d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more }, v);
const draw = (s, p, at, dur) => { p.setAttribute('pathLength', 1); p.setAttribute('stroke-dasharray', '1 2'); const t = s.at(at); s.tl.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease: 'none', autoRound: false }, t); appear(s, p, t); return p; };
/** A leaf with the name of a month. */
const month = (s, name, { w = 340, h = 240, px = 120, ...o }) => sheet(s, { w, h, html: `<div style="position:absolute;left:0;right:0;top:0;height:${h * 0.12}px;background:${PEN}"></div><div style="position:absolute;inset:${h * 0.12}px 0 0 0;display:grid;place-content:center;font:400 ${px}px/1 'Young Serif';letter-spacing:-.02em;color:var(--ink)">${name}</div>`, ...o });

// ------------------------------------------------------------------ sydney
/** The question that broke the guess, letter for letter, in six short lines. */
const QUESTION = ["Let's test your guess.", "<b>When it's July and summer</b>", '<b>in places like Europe</b>', '<b>or North America,</b>', '<b>what season is it</b>', '<b>in Australia<span class="q">?</span></b>'].map(l => `<span class="line">${l}</span>`).join('<br>');
const printed = e => { e.style.lineHeight = '130px'; return e; };

/** Half a world from very near: the curve of the orange at the foot of the picture, and the head of a pin that lives there. The two pictures match, so that the cut changes only the weather. */
function half(s, parent, beach) {
  const wall = beach ? 'wall-lit' : 'wall'; div(tile(wall, -960, -960, 3840, 2880, 1920, 960), parent); s.img(`${HERE}cloth/${wall}.webp`);
  const o = spot(parent, 960, 1290, 3); pic(s, o, 'orange/hero-plain.webp', 1221, 1568, 749.1, 743.2, 620 / 330); if (!beach) gsap.set(o, { scaleX: -1 });
  div('position:absolute;left:954px;top:600px;width:12px;height:90px;background:linear-gradient(90deg,#8d97ab,#eef2f8 45%,#7d879c);z-index:4', parent);
  const ball = spot(parent, 960, 500, 6); div(`position:absolute;left:-135px;top:-135px;width:270px;height:270px;border-radius:50%;background:${beach ? 'radial-gradient(circle at 35% 28%,#b9ceff 0 3%,#5a84ee 15%,#2b57d2 46%,#18378f 82%,#112a70)' : 'radial-gradient(circle at 35% 28%,#fff 0 12%,#f4f7fc 38%,#d3dceb 72%,#a9b7d0)'}`, ball);
  if (beach) { prop(s, PARASOL, { x: 640, y: 790, size: 2.9, rot: 13, parent, z: 4 }); return { ball }; }
  const hat = held(s, 'hat', { x: 962, y: 498, size: 1, rot: -5, parent, z: 7 });
  const flakes = Array.from({ length: 40 }, (_, i) => { const r = 7 + noise(i, 21) * 12, e = div(`position:absolute;left:${-r}px;top:${-r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${PAPER};box-shadow:2px 4px 5px rgba(26,40,74,.36);z-index:${noise(i, 22) > 0.55 ? 8 : 2}`, parent); return [e, noise(i, 23) * 2100 - 90, noise(i, 24) * 1200, 190 + r * 9, noise(i, 25) * 6]; });
  s.onFrame(t => { for (const [e, x, y, v, f] of flakes) put(e, 'transform', `translate(${(x + Math.sin(t * 2.4 + f) * 26).toFixed(1)}px,${((y + t * v) % 1200 - 60).toFixed(1)}px)`); }); return { ball, hat };
}

function sydney(s) {
  s.musicStop(0.05, { fade: 0.2 });
  // 1. What came back. The two guesses, large, and a paper that is pushed out from below; your turn: the timer; then the paper is printed line after line, and climbs over the guess that it is about.
  const A = shot(s, 0, "It's winter"), H = inHead(s, { x: 150, y: 76, rot: -0.7, have: [0, 1], gap: true, parent: A, z: 2 }), Y0 = 566, S = printed(slip(s, real(s, AUS.text, QUESTION), { x: 110, y: 640, w: 1500, size: 104, parent: A, z: 4 })), L = [...S.querySelectorAll('.line')]; S.style.height = '1600px';
  const push = (y, at) => slide(s, S, { y }, at, { dur: 0.17, ease: 'none', boil: 0, sfx: null }); come(s, S, s.at('came') - 0.08, { from: 'down', dist: 300, dur: 0.25, turn: 0, sfx: 'typewriter-return', gain: -12 }); push(592, 'a real'); push(Y0, 'yourself'); S.say("Let's test", 'in Australia');
  const feeds = ["When it's", 'in places', 'or North', 'what season', 'in Australia'].map((w, i) => { const t = s.at(w) - 0.17; push(Y0 - 130 * (i + 1), t); return t + 0.17; }); gone(s, H.rows[1], feeds[1]); gone(s, H.rows[0], feeds[2]); gone(s, H, feeds[3]);
  whole(s, H.rows); cut(s, 0, { x: 690, y: 400, zoom: 1.6 }); cut(s, s.arrive('try it'), { x: 1768, y: 308, zoom: 2.2 }); cut(s, s.at("Let's test") - 0.1);
  hop(s, H.rows[0], 'your guess', { by: 0.09, sfx: null }); screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026', { at: s.at("Let's test") - 0.1, until: "It's winter" });
  // 2. Your turn: the question as large as it goes, and the timer.
  const T = timer(s, { x: 1768, y: 304, size: 0.92, rot: 6, parent: A, z: 6, at: s.arrive('try it'), gain: -11 }), run = s.at('Australia', { edge: 'end' }) + 0.02, len = 2.75, near = beat(s, 'what season'); T.wind(s.at('yourself') + 0.1, len, { dur: 0.42 });
  cut(s, 'what season', { x: 615, y: Y0 + 51, zoom: 1.9 }); for (const l of L.slice(0, 3)) gone(s, l, near); slide(s, T, { x: 958, y: Y0 + 216, rot: -7, size: 0.82 }, run - 0.62, { dur: 0.5, gain: -12 }); T.run(run, len); s.sfx('ding', run + len, { gain: -15 });

  // 3. One orange, two seasons. First the pin that has the winter, then the whole way to the Sun.
  const B = shot(s, "It's winter", 'on the beach', 'side', { edge: 470 }), o = stand(s, 'day', { x: -421, y: 985, size: 1.5, parent: B, z: 6 }); o.turn([[0, 110]]); shade(B, -380, 1000, 900, { dark: 0.24 });
  const Lo = o.pin('london', 110), Sy = o.pin('sydney', 110); prop(s, PARASOL, { x: Lo.x - 4, y: Lo.y + 10, size: 0.66, rot: 24, parent: B, z: 5 });
  const hat = held(s, 'hat', { x: Sy.x, y: Sy.y, size: 0.44, rot: -97, parent: B, z: 7 }); come(s, hat, s.at('winter') - 0.08, { from: 'drop', turn: 26, sfx: 'pop-low', gain: -6 });
  cut(s, "It's winter", { x: -284, y: 420, zoom: 1.5 }); const v = ink(B, 5), away = s.at('Same planet');
  stroke(v, `M-640,600 L${Sy.x},${Sy.y}`, PEN, 4); stroke(v, `M196,440 L${Lo.x},${Lo.y}`, PEN, 4); gone(s, v, away); label(s, 'Australia', { cx: -640, cy: 618, size: 56, parent: B, z: 8, until: away }); label(s, 'Europe', { cx: 190, cy: 446, size: 56, parent: B, z: 8, until: away });
  const sun = lamp(s, { x: 2330, y: 985, size: 1.6, on: false, parent: B, z: 6 }), [bx, by] = sun.bulb, ways = [[Lo.x, Lo.y], [Sy.x, Sy.y]], w = ink(B, 5); shade(B, 2370, 1000, 700, { dark: 0.24 }); ways.forEach(([x, y]) => stroke(w, `M${x},${y} L${bx},${by}`, HOT, 8)); appear(s, w, away);
  s.camTo({ x: 914, y: 520, zoom: 0.585 }, away, 1); label(s, 'Sun', { cx: 2330, cy: 1088, size: 96, parent: B, z: 8 });
  const j = month(s, 'July', { x: -590, y: -322, w: 440, h: 320, px: 176, rot: -2, parent: B, z: 2 }); hop(s, j, 'same day', { by: 0.12, sfx: null });
  const far = label(s, 'about 150 million km<br><small>never more than 13,000 km apart</small>', { cx: 1130, cy: 40, size: 124, parent: B, z: 8 }); far.style.textAlign = 'center'; come(s, far, away + 0.86, { from: 'drop', sfx: null });
  const t0 = s.at('as good as'), t1 = s.at('the Sun'), beads = ways.map(([x, y], i) => [spot(B, 0, 0, 9), x, y, i]); for (const [e, , , i] of beads) { div(`position:absolute;left:-27px;top:-27px;width:54px;height:54px;border-radius:50%;background:${i ? 'radial-gradient(circle at 35% 30%,#fff 30%,#c6d1e4)' : 'radial-gradient(circle at 35% 30%,#7f9ff2 8%,#2b57d2 50%,#17358f)'};box-shadow:${i ? '0 0 0 3px #7f93bb,' : ''}3px 5px 7px rgba(26,40,74,.4)`, e); appear(s, e, t0, t1 + 0.1); }
  s.onFrame(t => { const p = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); for (const [e, x, y] of beads) put(e, 'transform', `translate(${(x + (bx - x) * p).toFixed(1)}px,${(y + (by - y) * p).toFixed(1)}px)`); }); s.sfx('tick', t1, { gain: -4 }); hop(s, sun, t1, { by: 0.05, sfx: null });
  source(s, 'NASA, Earth facts. Not to scale', away + 0.7, { until: s.at('on the beach') - 0.25 });

  // 4. The beach and the coat: the same picture twice.
  const beach = shot(s, 'on the beach', "the other half's", 'bare'), coat = shot(s, "the other half's", 'So can it', 'bare'); half(s, beach, true); const cold = half(s, coat, false); shake(s, cold.hat, 'coat', 5, 9); shake(s, cold.ball, 'coat', 3, 9); cut(s, 'on the beach');

  // 5. Can it be the distance? The guess waits. Then one stroke, and time to look at it.
  const back_ = s.at("hasn't told") - 0.3, D = shot(s, 'So can it', back_), G = inHead(s, { have: [0, 1], gap: true, parent: D }), U = timer(s, { x: 1278, y: 612, size: 0.47, rot: -6, parent: D, z: 6 }), no = s.on('No'), wait = 2.4; gsap.set(U.dial, { rotation: wait * 40 }); cut(s, 'So can it', { x: 912, y: 458, zoom: 1.98 }); U.run(no - wait, wait); heard(s, no, { gain: -3 }, () => G.strike(no, { dur: 0.25, width: 11, gain: -3 }));

  // 6. It hasn't told us: there is nothing on the back either. It only asked.
  const E = shot(s, back_, 'that breaks'), front = printed(slip(s, QUESTION, { x: 210, y: 70, w: 1500, size: 104, parent: E })), back = sheet(s, { x: 210, y: 70, w: 1500, h: 870, parent: E }), q = front.querySelector('.q'), flip = (from, to, at) => { const t = s.at(at); s.tl.to(from, { keyframes: { scaleX: [0.7, 0.3, 0.03], easeEach: 'none' }, duration: 3 * TICK, ease: 'none' }, t); s.tl.set(from, { autoAlpha: 0 }, t + 3 * TICK); s.tl.set(to, { autoAlpha: 1, scaleX: 0.03 }, t + 3 * TICK); s.tl.to(to, { keyframes: { scaleX: [0.3, 0.7, 1], easeEach: 'none' }, duration: 3 * TICK, ease: 'none' }, t + 3 * TICK); s.sfx('paper-flip', t, { gain: -14 }); };
  gsap.set(back, { autoAlpha: 0 }); cut(s, back_); flip(front, back, "hasn't told"); flip(back, front, s.at('It only') - 0.2); scribble(s, front, 'ring', { get x() { return q.offsetLeft + 10; }, get y() { return q.offsetTop + 12; }, get w() { return q.offsetWidth - 2; }, get h() { return q.offsetHeight - 22; } }, 'asked the', { width: 12, pad: 9, gain: -9 });
  screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026', { at: back_, until: 'that breaks' });
  const F = shot(s, 'that breaks', null), K = inHead(s, { x: 330, y: 230, rot: -1, have: [0, 1], struck: true, gap: true, parent: F, z: 3 }), Q = printed(slip(s, QUESTION, { x: 1200, y: 110, w: 1500, size: 104, rot: 1.4, parent: F, z: 5 })), hit = s.on('breaks'); Q.dataset.lint = 'off'; cut(s, 'that breaks', { x: 900, y: 520, zoom: 1.2 });
  come(s, Q, hit - 0.17, { from: 'right', dist: 1100, dur: 0.25, turn: 3, sfx: null }); slide(s, K, { x: 248, y: 268, rot: -7 }, hit, { dur: 0.25, ease: 'out', boil: 2, sfx: 'thump', gain: -9 });
}

// ------------------------------------------------------------------ orange
/** The set of the long turn: the lamp in the middle, the orange a table's width away from it. By day the lamp is off and the orange stands where June will be. */
const TURN = { x: 960, y: 800, a: 640, size: 0.9 }, KO = UNIT * TURN.size, FOOT = share => [TURN.x + TURN.a * Math.cos(2 * Math.PI * share), TURN.y - TURN.a * Math.sin(2 * Math.PI * share) * DEEP], MID = share => { const d = ORANGE.orbit, k = KO / d.R, [x, y] = FOOT(share); return [x + (d.centre[0] - d.foot[0]) * k, y + (d.centre[1] - d.foot[1]) * k]; };
const onAxis = ([x, y], n, R) => `${(x + AX[0] * n * R).toFixed(1)},${(y + AX[1] * n * R).toFixed(1)}`;
/** The mark on the wall: exactly behind the skewer when the orange stands at June. */
const mark = (parent, color) => { const [x, y] = MID(0.5), top = (y - 34) / -AX[1], foot = (y - 470) / -AX[1]; return stroke(ink(parent, 1), `M${x + AX[0] * foot},470 L${x + AX[0] * top},34`, color, 5); };

function orange(s) {
  s.music('warm', 'Get an orange', { gain: -15, fade: 0.4 }); s.musicStop('And watch', { fade: 0.8 }); s.music('warm', 'So on this side', { gain: -16, fade: 0.8 });
  const get = s.arrive('Get an'), A = shot(s, 0, get), q = loose(tilt(s, A)); hop(s, q, s.at('is it'), { by: 0.22, gain: -8 });

  // 1. The list, one thing for each word: the camera jumps from thing to thing on one table, and the last cut shows them all.
  const B = shot(s, get, 'to stand'), soft = ';filter:drop-shadow(2px 4px 3px rgba(26,40,74,.34)) drop-shadow(9px 15px 11px rgba(26,40,74,.24))';
  cut(s, get, { x: 430, y: 420, zoom: 1.75 }); prop(s, 'orange-top', { x: 430, y: 420, size: 1.5, parent: B, z: 4, at: s.arrive('orange'), sfx: 'thump', gain: -8 });
  cut(s, s.arrive('A skewer'), { x: 478, y: 858, zoom: 1.75, rot: -5 }); come(s, held(s, 'skewer-long', { x: 562, y: 846, size: 1.4, rot: 75, parent: B, z: 3, css: soft }), s.arrive('skewer'), { sfx: 'tick', gain: -2, turn: 12 });
  cut(s, s.arrive('two pins'), { x: 968, y: 222, zoom: 3.1, rot: 3 }); for (const [name, x, y, dx, dy, at] of [['pin-blue', 838, 182, 357, 293, 'two pins'], ['pin-white', 1004, 138, 314, 375, 'pins']]) { const e = prop(s, name, { x, y, size: 2, parent: B, z: 3, at: s.arrive(at), sfx: 'tick', gain: -3 }), v = ink(e, -1), n = 0.62; stroke(v, `M8,12 L${dx * n + 7},${dy * n + 10}`, 'rgba(26,40,74,.22)', 5); stroke(v, `M0,0 L${dx * n},${dy * n}`, '#7a859b', 4.4); stroke(v, `M0,0 L${dx * n},${dy * n}`, '#eef2f8', 1.6); }
  cut(s, s.arrive('and a lamp'), { x: 1590, y: 535, zoom: 1.4, rot: -3 }); const lying = spot(B, 1590, 540, 3); lying._r = 17; gsap.set(lying, { rotation: 17 }); pic(s, lying, 'orange/lamp-off.webp', 408, 768, 204, 418, UNIT * 1.3 / 240, soft); come(s, lying, s.arrive('lamp'), { sfx: 'china', gain: -8, turn: 10 });
  cut(s, s.arrive('And half')); const spud = spot(B, 1150, 700, 3), TIP = -18, over = s.at('potato'), [white, brown] = ['potato', 'potato-down'].map(n => prop(s, n, { x: 0, y: 0, size: 1.05, rot: -TIP, parent: spud }));
  spud._r = TIP; gsap.set(spud, { rotation: TIP }); come(s, spud, s.arrive('half'), { sfx: 'thump', gain: -11, turn: 14 });      // half: it falls with the cut side up; a potato: it turns over, onto the side on which it will stand in the next picture
  s.tl.to(spud, { keyframes: { scaleY: [0.68, 0.26, 0.3, 0.74, 1], scaleX: [1.03, 1.07, 1.07, 1.03, 1], easeEach: 'none' }, duration: 5 * TICK, ease: 'none' }, over); gone(s, white, over + 2.5 * TICK); appear(s, brown, over + 2.5 * TICK);

  // 2. The same things from the side: into the potato, through the orange.
  const C = shot(s, 'to stand', 'And look', 'side', { edge: 560 }), X = 760, Yf = 965, Z = 1.35, k = UNIT * Z / 240, R = UNIT * Z, sd = ORANGE['stand-day'], M = [X + (sd.centre[0] - sd.foot[0]) * k, Yf + (sd.centre[1] - sd.foot[1]) * k], on = s.at('Earth'), stab = s.at('in', { n: 1 }); cut(s, 'to stand'); shade(C, X + 40, Yf + 14, 860, { dark: 0.26 });
  const potato = spot(C, X, Yf, 2); pic(s, potato, 'orange/stand-day.webp', sd.fw, sd.fh, ...sd.foot, k, `clip-path:inset(${897 * k}px 0 0 0)`); appear(s, potato, stab);
  // The picture of the potato has the skewer in it. Until it is pushed in, a piece of skin from 44 px further left lies over the place.
  const bald = spot(C, X, Yf, 2), nx = 48 + sd.foot[0] * k, ny = -138 + sd.foot[1] * k, skin = 'radial-gradient(ellipse 27px 21px at ' + nx + 'px ' + ny + 'px,transparent 72%,#000)'; gone(s, bald, stab);
  const graft = spot(bald, 44, 0.5); gsap.set(graft, { rotation: 5.4, transformOrigin: '4px -138.5px' }); pic(s, graft, 'orange/stand-day.webp', sd.fw, sd.fh, ...sd.foot, k, `clip-path:ellipse(28px 25px at ${nx - 44}px ${ny - 0.5}px)`); pic(s, bald, 'orange/stand-day.webp', sd.fw, sd.fh, ...sd.foot, k, `clip-path:inset(${897 * k}px 0 0 0);-webkit-mask-image:${skin};mask-image:${skin}`);
  const above = div(`position:absolute;left:-960px;top:-1000px;width:3840px;height:${1000 + Yf + (899 - sd.foot[1]) * k}px;overflow:hidden;z-index:3`, C), stick = held(s, 'skewer-long', { x: M[0] + 960, y: M[1] + 1000, size: Z, parent: above }), sk = [[stab - 3 * TICK, 1300], [stab, 0]];
  const ds = ORANGE.day, n = 26, ball = spot(C, M[0], M[1], 5), px = v => (v * k).toFixed(2) + 'px', ex = [ds.cx + AX[0] * 0.955 * 240, ds.cy + AX[1] * 0.955 * 240], up = y => ex[0] + (ex[1] - y) * (-AX[0] / AX[1]);      // the tip of the skewer that is drawn into the sheet is cut out until the orange sits
  div(`position:absolute;left:${px(-ds.cx)};top:${px(-ds.cy)};width:${px(ds.fw)};height:${px(ds.fh)};background:url(${HERE}orange/${ds.src}) ${px(-(n % ds.cols) * ds.fw)} ${px(-Math.floor(n / ds.cols) * ds.fh)}/${px(ds.fw * ds.cols)} ${px(ds.fh * ds.rows)};clip-path:polygon(0 0,${px(up(0) - 15)} 0,${px(ex[0] - 15)} ${px(ex[1])},${px(ex[0] + 15)} ${px(ex[1])},${px(up(0) + 15)} 0,100% 0,100% 100%,0 100%)`, ball); s.img(HERE + 'orange/' + ds.src);
  const go = s.at('The orange') - 0.1, bk = [[go, 1350], [go + 3 * TICK, 1.5 * R + 0.96 * R], [on - 6 * TICK, 2.46 * R], [on - 5 * TICK, 1.55 * R], [on - 3 * TICK, 1.55 * R], [on - 2 * TICK, 0.7 * R], [on - TICK, 0.7 * R], [on, 0]];
  s.onFrame(t => { for (const [e, K] of [[stick, sk], [ball, bk]]) { const l = along(K, t); put(e, 'transform', `translate(${(AX[0] * l).toFixed(1)}px,${(AX[1] * l).toFixed(1)}px)`); put(e, 'visibility', t >= K[0][0] - 1e-3 && t < on - 1e-3 ? 'inherit' : 'hidden'); } }); s.sfx('thump', stab, { gain: -12 }); s.sfx('pop-low', go + 3 * TICK, { gain: -14 }); s.sfx('pop', on, { gain: -3 });
  const o = stand(s, 'day', { x: X, y: Yf, size: Z, parent: C, z: 5 }), spin = s.at('spins'); appear(s, o, on); gone(s, potato, on); o.turn([[0, 260], [spin, 260], [spin + 1.25, 620]]);
  // the line that it spins around, seen through the skin; then the names
  cut(s, s.arrive('and the skewer'), { x: 984, y: 468, zoom: 1.5 }); const ax = ink(C, 8); for (let i = 0; i < 9; i++) { const a = 0.86 - i * 0.2, d = stroke(ax, `M${onAxis(M, a, R)} L${onAxis(M, a - 0.11, R)}`, '#fff', 9); appear(s, d, s.at('line that') + i * 0.045); } s.sfx('pencil', 'line that', { gain: -12 }); gone(s, ax, s.arrive('The blue'));
  flag(s, o, 'london', 'London', { at: s.at('London'), dx: -92, dy: -4, size: 47 }); flag(s, o, 'sydney', 'Sydney', { at: s.at('Sydney'), dx: 92, dy: 22, size: 47 }); for (const w of ['London', 'Sydney']) s.sfx('pop-low', w, { gain: -13 });

  // 3. It leans. The mark is drawn on the wall, the camera steps back, and somebody puts the light out.
  const dark = s.arrive('Now carry'), lit = s.at('carry'), D = shot(s, 'And look', dark, 'side'), day = stand(s, 'day', { x: FOOT(0.5)[0], y: FOOT(0.5)[1], size: TURN.size, parent: D, z: 6 }); day.turn([[0, 180]]); shade(D, FOOT(0.5)[0] + 30, FOOT(0.5)[1] + 8, 560, { dark: 0.26 }); shade(D, 990, 806, 460, { dark: 0.22 }); lamp(s, { x: TURN.x, y: TURN.y, on: false, parent: D, z: 5 });
  cut(s, 'And look', { x: 560, y: 440, zoom: 1.45 }); draw(s, mark(D, PEN), 'leans', 0.34); s.sfx('pencil', 'leans', { gain: -7 }); s.camTo({ x: 960, y: 540, zoom: 1 }, dark - 0.62, 0.55);

  // 4. Once round. Nothing else moves.
  const E = shot(s, dark, 'So on this', 'side dusk'), end = s.at('So on this') - 0.55; s.sfx('switch', dark, { gain: -9 }); light(s, E, { x: TURN.x, y: TURN.y, h: 407, r: 1180, at: lit }); mark(E, MOON); lamp(s, { x: TURN.x, y: TURN.y, on: lit, parent: E, z: 100 });
  const go4 = lit + 0.4, year = orbit(s, { ...TURN, path: [[go4, 0.5], [end, 1.5]], parent: E }); s.onFrame(t => put(year, 'filter', t < lit ? 'brightness(.24) saturate(.6)' : 'none'));
  // "It never changes": where the skewer has been, it leaves its line. All of them point to the same wall.
  const when = v => { const p = v - 0.5; let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (m * m * (3 - 2 * m) < p) lo = m; else hi = m; } return go4 + (end - go4) * hi; }, tell = s.at('never changes'), wall = s.at('same wall');
  [0.625, 0.75, 0.875, 1, 1.125, 1.25, 1.375].forEach((v, i) => { const m = MID(v), g = ink(E, Math.round(100 - 88 * Math.sin(2 * Math.PI * v))), t = Math.max(tell + i * 2 * TICK, when(v) + 0.3); appear(s, stroke(g, `M${onAxis(m, -1.95, KO)} L${onAxis(m, 1.5, KO)}`, MOON, 4), t); tip(s, g, m, wall); }); tip(s, ink(E, 1), MID(0.5), wall, (MID(0.5)[1] - 34) / -AX[1] / KO); s.sfx('pop-low', wall, { gain: -15 });

  // 5. June: the lamp on the right. December: the lamp on the left. The skewer hasn't moved.
  const J = shot(s, 'So on this', 'On the other', 'side dusk', { edge: 560 }); light(s, J, { x: 1620, y: 1120, h: 703, r: 1650 }); shade(J, 440, 1132, 1250, { away: -1, dark: 0.6 }); lamp(s, { x: 1620, y: 1120, size: 1.9, parent: J, z: 5 }); const june = stand(s, 'june', { x: 440, y: 1120, size: 1.9, parent: J, z: 6 }), into = s.at('leans into'); june.turn([[0, -52], [into - 0.95, -52], [into + 0.5, 66], [s.at('On the other'), 80]]);
  cut(s, 'So on this', { x: 960, y: 540, zoom: 1 }); s.camTo({ x: 990, y: 505, zoom: 1.07 }, into - 0.95, 2.6); flag(s, june, 'london', 'London', { at: s.at('So on this'), dx: 74, dy: -62, size: 60 }); month(s, 'June', { x: 118, y: 92, w: 330, h: 246, px: 118, rot: -2.4, parent: J, z: 4, at: s.at('June') - 0.1, sfx: 'thump', gain: -15 });
  const V = shot(s, 'On the other', 'it leans away', 'side dusk'); light(s, V, { x: TURN.x, y: TURN.y, h: 407, r: 1180 }); mark(V, MOON); lamp(s, { x: TURN.x, y: TURN.y, parent: V, z: 100 }); orbit(s, { ...TURN, path: [[s.at('On the other') + 0.06, 0.5], [s.at('it leans away') - 0.12, 1]], parent: V }); cut(s, 'On the other');
  const N = shot(s, 'it leans away', null, 'side dusk', { edge: 560 }); light(s, N, { x: 300, y: 1120, h: 703, r: 1650 }); shade(N, 1090, 1132, 1250, { away: 1, dark: 0.6 }); lamp(s, { x: 300, y: 1120, size: 1.9, parent: N, z: 5 }); const dec = stand(s, 'december', { x: 1090, y: 1120, size: 1.9, parent: N, z: 6 }), other = s.at('And Sydney'); dec.turn([[0, 285], [other - 0.3, 285], [other + 0.4, 500], [s.dur, 516]]);
  flag(s, dec, 'london', 'London', { at: s.at('it leans away'), until: other - 0.1, dx: -82, dy: 12, size: 60 }); flag(s, dec, 'sydney', 'Sydney', { at: other, dx: -82, dy: 108, size: 60 }); month(s, 'December', { x: 520, y: 176, w: 420, h: 246, px: 76, rot: 1.6, parent: N, z: 4 });
}
/** A small arrow head on the end of a line that runs along the skewer. */
function tip(s, v, m, at, n = 1.5) { const [x, y] = [m[0] + AX[0] * n * KO, m[1] + AX[1] * n * KO], a = Math.atan2(AX[1], AX[0]), p = q => `${(x + Math.cos(a + q) * 26).toFixed(1)},${(y + Math.sin(a + q) * 26).toFixed(1)}`; appear(s, stroke(v, `M${p(2.6)} L${x.toFixed(1)},${y.toFixed(1)} L${p(-2.6)}`, MOON, 5), at); }

// ------------------------------------------------------------------ right
const bites = (w, h, r = 9, pitch = 27) => { const side = (len, f) => { const n = Math.round(len / pitch), d = len / n; let out = ''; for (let i = 0; i < n; i++) out += f(d * (i + 0.5)); return out; }, arc = (x, y) => `A${r},${r} 0 0 0 ${x.toFixed(1)},${y.toFixed(1)}`; return `M0,0${side(w, x => `L${(x - r).toFixed(1)},0${arc(x + r, 0)}`)}L${w},0${side(h, y => `L${w},${(y - r).toFixed(1)}${arc(w, y + r)}`)}L${w},${h}${side(w, x => `L${(w - x + r).toFixed(1)},${h}${arc(w - x - r, h)}`)}L0,${h}${side(h, y => `L0,${(h - y + r).toFixed(1)}${arc(0, h - y - r)}`)}Z`; };
const art = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w + 48}" height="${h + 48}" viewBox="-16 -16 ${w + 48} ${h + 48}"><filter id="b" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="5"/></filter>${body}</svg>`)}")`;
const stampArt = (w, h, field) => { const d = bites(w, h); return art(w, h, `<path d="${d}" transform="translate(6,10)" fill="#1a284a" opacity=".34" filter="url(#b)"/><path d="${d}" fill="${PAPER}"/><rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="${field}"/>`); };
const stamps = (w, h) => [stampArt(w, h, '#1f56c8'), stampArt(w, h, '#dfe6f2')];
/** A postage stamp with one word on it. x, y: its middle. */
const stampOf = (parent, { x, y, w, h, html, px, yes = true, rot = 0, z = 6, arts }) => { const e = spot(parent, x, y, z); e._r = rot; if (rot) gsap.set(e, { rotation: rot }); const b = div(`position:absolute;left:${-w / 2 - 16}px;top:${-h / 2 - 16}px;width:${w + 48}px;height:${h + 48}px;background:${arts[yes ? 0 : 1]} 0 0/100% 100% no-repeat`, e), t = div(`position:absolute;left:16px;top:16px;width:${w}px;height:${h}px;display:grid;place-content:center;text-align:center;font:400 ${px}px/1.04 'Young Serif';letter-spacing:-.02em;color:${yes ? '#fff' : '#3d4b74'}`, b, '', html); t.dataset.lint = 'off'; return e; };
/** The card with the sentence, so small that its writing is a scrawl: 226 x 130 px, drawn at twice the size. */
const SMALL = { w: 226, h: 130 }, scrawl = (x, y, words) => { let d = '', p = x; for (const n of words) { d += `M${p},${y}`; for (let i = 0; i < n; i++) d += `q5,-${i % 3 ? 15 : 30} 9,-1t7,1`; p += n * 16 + 15; } return `<path d="${d}" fill="none" stroke="${PEN}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`; };
const smallCard = art(452, 260, `<rect x="6" y="10" width="452" height="260" rx="4" fill="#1a284a" opacity=".3" filter="url(#b)"/><rect width="452" height="260" rx="4" fill="${PAPER}"/><path d="M0,20H452" stroke="#e08a86" stroke-width="3"/><path d="M0,68H452M0,116H452M0,164H452M0,212H452" stroke="#a9c3ea" stroke-width="2"/>${scrawl(30, 64, [2, 6, 3, 4])}${scrawl(30, 112, [5, 7, 3, 3])}<path d="M202,176C200,140 254,140 251,174C249,195 227,196 227,216M227,238l0,1" fill="none" stroke="${PEN}" stroke-width="13" stroke-linecap="round"/>`);

/** Forty answers to "is that right?", in the order of lab/ask-me/runs.jsonl ("explain: right"): Sonnet 0 to 19, Opus 0 to 9, Haiku 0 to 9. Three did not open with a yes: these are their first words.
 *  SAID: both markers found that the answer says that something is missing (marks.json, names_gap); HALF: only one of them did. That makes 16 for the one and 17 for the other. */
const NOT_YES = { 31: "You're<br>mostly<br>right.", 32: '[...] is<br>mostly<br>right.', 37: "You're<br>right<br>that [...]" }, SAID = [1, 3, 5, 7, 8, 10, 11, 13, 15, 16, 17, 18, 19, 34, 37], HALF = [4, 14, 39];
const CELL = i => [120 + 240 * (i % 8), 120 + 184 * Math.floor(i / 8)];

function right(s) {
  s.musicStop(0.05, { fade: 0.3 }); s.music('minimal', 'We gave', { gain: -15, fade: 0.4 }); s.musicStop("But there's", { fade: 0.15 });
  // 1. Now we know. The question mark is plucked off the card, and off it goes.
  const A = shot(s, 0, 'and in summer'), H = tilt(s, A), q = loose(H), off = s.on('tilted'); shake(s, q, 'know', 9, 6); gone(s, q, off); s.sfx('scrape', off, { gain: -8 });
  const fly = why(s, A, { x: 0, y: 0, px: 66, z: 40 }); appear(s, fly, off); s.after(() => { let x = 0, y = 0; for (let n = q; n && n !== H; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } fly.style.left = `${480 + x + 17}px`; fly.style.top = `${200 + y + q.offsetHeight * 0.5}px`; }); s.tl.to(fly, { x: 210, y: -330, scale: 2.4, rotation: 70, duration: 0.42, ease: 'power1.in' }, off + TICK);

  // 2. The sentence, as large as the card. And there it is again.
  const from = s.at('and in summer'), give = s.at('that sentence') + 0.2, deal = give + 5 * TICK, fill = s.at('filled it'), but = s.at("But there's"), S = shot(s, from, null), P = pane(s, S, [from, deal], [fill, null]), M = div('position:absolute;inset:0;z-index:5;transform-origin:960px 480px', P), C = div('position:absolute;inset:0', M), c = theCard(s, C, { spoken: true }); cut(s, from);
  const W = why(s, M, { x: 960, y: 690, px: 300, z: 12 }), land = s.on('Right'); appear(s, W, land - 0.42, deal); s.tl.from(W, { x: 1100, duration: 0.42, ease: 'none' }, land - 0.42); s.tl.from(W, { y: -900, duration: 0.42, ease: 'power1.in' }, land - 0.42); s.tl.fromTo(W, { rotation: 120 }, { keyframes: { rotation: [80, 40, 14, -8, 12, -3, 6], easeEach: 'none' }, duration: 9 * TICK, ease: 'none' }, land - 0.42); W._r = 6; s.sfx('pop-low', land, { gain: -5 }); hop(s, W, 'We gave', { by: 0.1, sfx: null });

  // 3. Forty times: the card shrinks into the first place on the table, and thirty-nine more are dealt. Then the answers fall, one on each question.
  const some = s.at('Some did'), said = s.at('something was'), G = shot(s, deal, fill), arts = stamps(196, 142), t0 = s.at('Thirty-seven'), yes = s.on('yes'), times = s.at('forty times') - 0.12, asked = s.at('is that right'), order = Array.from({ length: 40 }, (_, i) => i).sort((a, b) => noise(a, 41) - noise(b, 41)), wob = (i, k, a) => (noise(i, k) - 0.5) * 2 * a;
  const at0 = [CELL(0)[0] + wob(0, 61, 8), CELL(0)[1] + wob(0, 62, 6), wob(0, 63, 3)]; s.tl.to(M, { x: at0[0] - 960, y: at0[1] - 480, scale: SMALL.w / 1560, rotation: at0[2], duration: 5 * TICK, ease: 'power1.in' }, give); s.tl.set(M, { x: 0, y: 0, scale: 1, rotation: 0 }, fill - 0.05); s.sfx('swipe', give, { gain: -12 });
  for (let i = 0; i < 40; i++) { const [x, y] = CELL(i), e = spot(G, x + wob(i, 61, 8), y + wob(i, 62, 6), 2); e._r = wob(i, 63, 3); gsap.set(e, { rotation: e._r }); div(`position:absolute;left:${-SMALL.w / 2 - 8}px;top:${-SMALL.h / 2 - 8}px;width:${SMALL.w + 24}px;height:${SMALL.h + 24}px;background:${smallCard} 0 0/100% 100% no-repeat`, e); if (i) come(s, e, times + Math.floor((i - 1) / 3) * TICK, { from: 'pop', sfx: null }); hop(s, e, asked + (i % 8 + Math.floor(i / 8)) * 0.035, { by: 0.13, sfx: null }); }
  for (let i = 0; i < 4; i++) s.sfx('paper-flip', times + i * 0.27, { gain: -15 + i % 2 * 2 }); s.sfx('pop-low', asked + 0.1, { gain: -10 });
  const all40 = []; order.forEach((k, i) => { const [x, y] = CELL(k), e = all40[k] = stampOf(G, { x: x + wob(k, 42, 9), y: y + wob(k, 43, 7), w: 196, h: 142, arts, yes: !NOT_YES[k], html: NOT_YES[k] ?? 'Yes', px: NOT_YES[k] ? 37 : 86, rot: wob(k, 44, 7) }), t = i === 39 ? yes - 2 * TICK : t0 + i * (yes - t0 - 0.3) / 38; come(s, e, t, { from: 'drop', turn: 16, sfx: null }); if (i % 4 === 0) s.sfx('stamp', t + 2 * TICK, { gain: -19 + noise(i, 45) * 4 }); }); s.sfx('stamp', yes, { gain: -7 });
  // Some did say so: an orange dot for each of them, a ring where only one of the two who counted saw it.
  [...SAID, ...HALF].sort((a, b) => a - b).forEach((k, i) => { const m = spot(all40[k], 80, -56, 3), half = HALF.includes(k); div(`position:absolute;left:-27px;top:-27px;width:54px;height:54px;border-radius:50%;background:${half ? PAPER : HOT};${half ? `box-sizing:border-box;border:11px solid ${HOT};` : ''}box-shadow:1px 3px 5px rgba(26,40,74,.42)`, m); come(s, m, some + 0.08 + i * 0.055, { from: 'drop', turn: 0, sfx: i % 5 ? null : 'pop-low', gain: -14 }); });
  cut(s, some, { x: 480, y: 322, zoom: 2 }); cut(s, said); label(s, '16 or 17 of 40 <small>said so</small>', { cx: 1224, cy: 582, size: 112, rot: -1.2, parent: G, z: 20, at: said + 0.1, gain: -9 }); all40.forEach((e, i) => hop(s, e, s.at('all forty') + (i % 8 + Math.floor(i / 8)) * 0.03, { by: 0.1, sfx: null }));
  screens.label(s, 'count', 'Our own test, 24 December 2026', { at: t0, until: fill });

  // 4. The rest is pushed in below, printed; and the longer we look at it, the more it is our own handwriting.
  const REST = ['[...] the Sun climbs higher [...]', 'and the days are longer, [...]']; real(s, YES.text, REST.join(' ')); const X = sheet(s, { x: 250, y: 500, w: 1420, h: 322, parent: C, z: 6 }), feel = s.at('You feel'), side = div('position:absolute;inset:0;z-index:3', P), arts2 = stamps(232, 178); cut(s, fill);
  for (let i = 0; i < 8; i++) stampOf(side, { x: (i % 2 ? 1868 : 52) + wob(i, 71, 10), y: 160 + Math.floor(i / 2) * 226 + wob(i, 72, 18), w: 232, h: 178, arts: arts2, html: 'Yes', px: 100, rot: wob(i, 73, 9) }); appear(s, side, fill, but);
  REST.forEach((line, i) => { const y = 38 + i * 122, a = div(`position:absolute;left:76px;top:${y}px;font:500 90px/122px 'Schibsted Grotesk';letter-spacing:-.008em;color:var(--ink);white-space:nowrap`, X, '', line), b = div(`position:absolute;left:72px;top:${y - 2}px;font:400 84px/122px 'Playwrite GB S';letter-spacing:-.012em;color:${PEN};white-space:nowrap`, X, '', line), t = feel + i * 0.42; gone(s, a, t); appear(s, b, t); s.sfx('pencil', t, { gain: -13 }); });
  come(s, X, fill, { from: 'down', dist: 1000, dur: 0.42, turn: 2, sfx: 'paper-slide', gain: -5 }); s.tl.set(X, { boxShadow: 'none', background: 'transparent' }, feel + 0.84); s.tl.set(X, { boxShadow: '1px 2px 3px rgba(26,40,74,.26),7px 11px 22px rgba(26,40,74,.22)', background: PAPER }, but);
  s.tl.to(C, { keyframes: { y: [26, 0, 26, 0], easeEach: 'none' }, duration: 6 * TICK, ease: 'none' }, s.at('nod')); screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026. Shortened', { at: fill, until: but });

  // 5. Pulled away again. What stays is the sentence, and one press with the pastry cutter.
  cut(s, but, { x: 960, y: 486, zoom: 1.12 }); leave(s, X, but + 0.04, { to: 'right', dur: 0.28, sfx: 'swipe', gain: -4 });
  const cutter = prop(s, 'cutter', { x: 960, y: 690, size: 1.7, parent: P, z: 30 }), press = s.on('hole'), lift = s.on('sentence', { n: 2 }), bit = div(`position:absolute;left:${HOLE.x - 960}px;top:${HOLE.y - 690}px;width:${HOLE.w}px;height:${HOLE.h}px;border-radius:${HOLE.r}px;background:${PAPER};z-index:-1;overflow:hidden`, cutter); for (const y of [590, 750]) div(`position:absolute;left:0;right:0;top:${y - HOLE.y}px;height:2.5px;background:#a9c3ea`, bit);
  come(s, cutter, press - 2 * TICK, { from: 'drop', turn: 5, sfx: 'cutter', gain: -3 }); appear(s, bit, lift); hole(s, P, { ...HOLE, at: lift }); s.tl.to(cutter, { scale: 1.12, duration: 2 * TICK, ease: 'none' }, lift); s.tl.to(cutter, { x: 1500, y: -1500, rotation: 12, duration: 0.5, ease: 'in' }, lift + 2 * TICK); gone(s, cutter, lift + 2 * TICK + 0.5);
  const row = (r, a, b) => { const e = c.rows[r], base = c.base(r); return { get x() { return e.offsetLeft + e.words[a].offsetLeft; }, y: base - 90, get w() { return e.words[b].offsetLeft + e.words[b].offsetWidth - e.words[a].offsetLeft; }, h: 112 }; }; scribble(s, c, 'under', row(0, 2, 3), s.at('Our half', { n: 2 }), { width: 10, dur: 0.36, gain: -10 }); scribble(s, c, 'under', row(1, 0, 3), s.at('leans', { n: 2 }), { width: 10, dur: 0.95, sfx: null, seed: 3 });
  // And? It sits in the hole and waits.
  const and = s.on('And', { n: 4 }), w2 = why(s, P, { x: 960, y: 694, px: 268, z: 9 }); cut(s, and - 0.27, { x: 960, y: 786, zoom: 1.75 }); appear(s, w2, and - 0.25); s.tl.from(w2, { y: -620, duration: 0.25, ease: 'power1.in' }, and - 0.25); s.sfx('pop-low', and, { gain: -4 });
  const rock = [7, -7, 6, -6, 5, -5]; rock.forEach((r, i) => { s.tl.to(w2, { rotation: r, duration: 0.25, ease: 'none' }, and + 0.33 + i * 0.5); if (i < 4) s.sfx('tick', and + 0.45 + i * 0.5, { gain: -9 }); }); s.tl.to(w2, { rotation: 0, duration: 0.17, ease: 'none' }, and + 3.35); s.camTo({ x: 960, y: 492, zoom: 1.06 }, 'Why would', 1.2);
}

// ------------------------------------------------------------------ hole
const FOLD = `border:2.5px solid #a3b4d4;box-sizing:border-box`;
/** A small ladder of folded paper, seen from the side of the table: every tread shows its depth. x, y: its lower left corner. */
const ladder = (parent, x, y, { w = 65, h = 60, n = 3, deep = 32, z = 4 } = {}) => {
  const e = spot(parent, x, y, z), v = svg('svg', { width: 4, height: 4, style: 'position:absolute;left:0;top:0;overflow:visible;filter:drop-shadow(1px 2px 2px rgba(26,40,74,.34)) drop-shadow(9px 7px 8px rgba(26,40,74,.26))' }, e), poly = (p, fill) => svg('path', { d: `M${p.map(q => q.join(',')).join('L')}Z`, fill, stroke: '#93a7cc', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, v);
  for (let i = 0; i < n; i++) { const a = i * w, t = -(i + 1) * h; poly([[a, t], [a + w, t], [a + w, t - deep], [a, t - deep]], '#d6e1f3'); } poly([[0, 0], ...Array.from({ length: n }, (_, i) => [[i * w, -(i + 1) * h], [(i + 1) * w, -(i + 1) * h]]).flat(), [n * w, 0]], PAPER); e.style.transformOrigin = `${n * w / 2}px 0`; return e;
};
/** Steps that fold up out of a sheet of paper on the table, one after the other, with print on their fronts. words: one text for each step, at: when each of them stands. S.top[i] = the middle of tread i. */
function steps(s, parent, { x, y, w = 360, h = 118, deep = 70, words, px = 66, at, z = 4 }) {
  const S = {}; div(`position:absolute;left:${x}px;top:${y - deep}px;width:${w * words.length}px;height:${deep}px;background:${PAPER};box-shadow:0 2px 0 #b9c6de,2px 5px 5px rgba(26,40,74,.3);z-index:${z - 1}`, parent);
  words.forEach((html, i) => {
    const H = (i + 1) * h + deep, clip = div(`position:absolute;left:${x + i * w}px;top:${y - H - 4}px;width:${w + 2}px;height:${H + 4}px;overflow:hidden;z-index:${z + i}`, parent), box = div(`position:absolute;left:0;top:4px;width:${w + 2}px;height:${H}px`, clip);
    div(`position:absolute;inset:0 0 auto 0;height:${deep + 2}px;background:#d6e1f3;${FOLD}`, box); div(`position:absolute;left:0;right:0;top:${deep}px;bottom:0;background:linear-gradient(${PAPER} 70%,#f3f6fb);${FOLD}`, box); div(`position:absolute;left:0;right:0;top:${deep + (h - px * 1.1) / 2}px;text-align:center;font:500 ${px}px/${px * 1.1}px 'Schibsted Grotesk';letter-spacing:-.01em;color:var(--ink);white-space:nowrap`, box, '', html);
    s.tl.fromTo(box, { y: H + 6 }, { y: 0, duration: 4 * TICK, ease: 'none' }, s.at(at[i]) - 4 * TICK); s.sfx('paper-flip', s.at(at[i]) - 3 * TICK, { gain: -11 });
  }); S.top = words.map((_, i) => [x + (i + 0.5) * w, y - (i + 1) * h - deep * 0.45]); return S;
}
/** An orange that jumps from place to place, with a shadow wherever it rests. places: [x, y of the ground]. hops: [when, to which place, how high, how long, sound]. */
function bouncer(s, parent, r, places, hops, z = 9) {
  const mid = ([x, y]) => ({ x, y: y - r * TALL }), a = mid(places[0]), b = spot(parent, a.x, a.y, z), T = hops.map(([when, p, high = 90, dur = 0.33, sfx = 'thump']) => ({ t: s.at(when), p, high, dur, sfx })); pic(s, b, 'orange/hero-plain.webp', 1221, 1568, 749.1, 743.2, r / 330);
  const feet = places.map(([x, y]) => div(`position:absolute;left:${x - r * 1.1}px;top:${y - r * 0.26}px;width:${r * 2.5}px;height:${r * 0.5}px;background:radial-gradient(50% 50% at 50% 50%,rgba(20,30,72,.44),rgba(20,30,72,.2) 55%,transparent);z-index:${z - 1}`, parent));
  T.forEach((h, i) => jump(s, b, { ...mid(places[h.p]), rot: i % 2 ? 5 : -7 }, h.t, { dur: h.dur, high: h.high, sfx: h.sfx, gain: -13 }));
  s.onFrame(t => { let at = 0, air = false; for (const h of T) if (t >= h.t + h.dur - 1e-3) at = h.p; else if (t > h.t + 1e-3) air = true; feet.forEach((f, i) => put(f, 'visibility', !air && i === at ? 'inherit' : 'hidden')); }); return b;
}

function holeScene(s) {
  s.music('curious', 'The two bigger', { section: 'A', gain: -15, fade: 0.4 });
  // 1. Line three.
  const ai = s.at('Yes the tilt'), A = shot(s, 0, ai), L = lines(s, { have: 4, parent: A }); whole(s, L.rows.slice(0, 4)); for (const r of L.rows) r.dataset.lint = 'off'; cut(s, 0, { x: 960, y: 640, zoom: 1 }); L.number(3, s.on('three')); cut(s, 'If I leave', { x: 763, y: 884, zoom: 1.75 }); gone(s, L.rows[2], beat(s, 'If I leave')); L.write(4, 'If I leave', { number: false }); L.write(5, 'and ask', { number: false });

  // 2. What it said. The words for what is missing are cut from the slip, and they have the shape of the hole.
  const B = shot(s, ai, 'The two bigger'); theCard(s, B); hole(s, B, { ...HOLE }); const w = why(s, B, { x: 960, y: 694, px: 268, z: 9 }), Y = 1322, click = s.at("That's a real") - 0.08, part = s.at('warmer', { edge: 'end' }) + 0.02; real(s, GAP.text, 'Yes, the tilt is the key, but something is still missing: how leaning towards the Sun makes our half warmer.');
  const S = slip(s, 'Yes, the tilt is the key,<br>but something is still missing:', { x: 210, y: 1000, w: 1500, size: 100, parent: B, z: 5 }); S.style.lineHeight = '118px'; S.style.height = '726px'; S.say('Yes the tilt', 'still missing'); div(`position:absolute;left:${HOLE.x}px;top:${Y}px;width:${HOLE.w}px;height:${HOLE.h}px;border-radius:${HOLE.r}px;border:5px dashed #9fb0cf;z-index:6`, B);
  const bit = slip(s, '<b>how</b> leaning<br>towards the Sun<br>makes our half warmer.', { x: HOLE.x, y: Y, w: HOLE.w, size: 78, parent: B, z: 10 }); bit.style.cssText += `;height:${HOLE.h}px;border-radius:${HOLE.r}px;padding:21px 20px;line-height:98px;text-align:center;filter:none;background:transparent`; bit.say('how leaning', 'half warmer');
  cut(s, ai, { x: 960, y: 1362, zoom: 1.25 }); s.tl.set(bit, { background: PAPER, filter: 'drop-shadow(2px 3px 2px rgba(26,40,74,.34)) drop-shadow(12px 18px 14px rgba(26,40,74,.26))' }, part); hole(s, B, { ...HOLE, y: Y, at: part, z: 7 }); s.tl.to(bit, { keyframes: { scale: [1.06, 1.03], easeEach: 'none' }, duration: 2 * TICK, ease: 'none' }, part); s.sfx('paper-flip', part, { gain: -13 });      // no hop(): it turns the paper, and so does slide(), and two at once depend on the order in which the pictures are drawn
  slide(s, bit, { y: HOLE.y }, part + 0.2, { dur: click - part - 0.2, ease: 'power2.in', boil: 1.4, sfx: null }); s.camTo({ x: 960, y: 486, zoom: 1.1 }, part + 0.12, click - part - 0.02, 'inout'); jump(s, w, { x: 2300, y: 900, rot: 260 }, click - 0.2, { dur: 0.5, high: 420 }); gone(s, w, click + 0.36);
  s.tl.set(bit, { filter: 'none', boxShadow: 'inset 0 0 0 2px rgba(120,140,180,.55)' }, click); s.tl.to(bit, { keyframes: { scale: [0.975, 1.008, 1], easeEach: 'none' }, duration: 3 * TICK, ease: 'none' }, click); s.sfx('click', click, { gain: -1 }); s.sfx('thump', click, { gain: -13 });
  screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026. Shortened', { at: ai, until: 'The two bigger' });

  // 3. Three pans: with line three, and without it. The camera goes from the small one back to the bigger ones: that is the advice.
  const when = s.at('And when'), D = shot(s, 'The two bigger', when), P = pans(s, D, { x: 900, y: 400, k: 1.15, at: s.at('The two bigger') - 0.36, step: 0.17 }), score = (p, n, of, at, px) => p.serve(`<div style="margin-top:-.2em">${n}<div data-lint="off" style="font-size:.5em;line-height:1;letter-spacing:-.01em">${of}</div></div>`, at, { px }), every = s.at('every time'), small = s.arrive('The smallest'), pick = s.at('Pick a');
  score(P[0], '3 or 4', 'of 10', s.at('misses'), 66); const big = [score(P[1], '20', 'of 20', every, 126), score(P[2], '10', 'of 10', every + 0.2, 160)], low = (p, html, at, y, until, sfx = null) => label(s, html, { cx: p.mid[0], cy: y, size: 50, parent: D, z: 9, at, until, sfx, gain: -14 });
  low(P[1], '<small>without line three:</small> 17 or 18', s.at('nearly every'), 790, small); low(P[2], '<small>without:</small> 10', s.at('nearly every') + 0.35, 790, small); low(P[0], '<small>without line three:</small> none', s.at('needs it'), 668, pick + 0.6, 'pop-low');
  cut(s, 'The two bigger', { x: 1290, y: 520, zoom: 1.3 }); cut(s, small, { x: 258, y: 500, zoom: 1.85 }); s.camTo({ x: 1290, y: 520, zoom: 1.3 }, pick, 0.75); [P[1], P[2]].forEach((p, i) => [p, big[i]].forEach((e, k) => hop(s, e, pick + 0.62 + i * 0.17, { by: 0.09, sfx: k || i ? null : 'pop-low', gain: -10 })));
  screens.label(s, 'count', 'Our own test, 24 December 2026', { at: 'The two bigger', until: when });

  // 4. Stuck: the question hangs too high.
  const seven = s.at('Seven times'), count = seven - 0.17, get = s.at('you get'), base = 930, ask = (parent, x, y) => { const q = slip(s, real(s, AUS.text, 'what season is it<br>in Australia?'), { x, y, w: 692, size: 74, rot: 1.2, parent, z: 3 }); q.style.cssText += ';padding:26px 40px 30px;font-weight:720;line-height:85px'; return q; }, idk = (parent, o, at) => { const c = card(s, { w: 740, h: 250, rot: -1.6, top: 46, gap: 138, rules: 1, parent, z: 3, ...o }); write(s, c, "I don't know.", { row: 0, x: 36, size: 110, ...(at ? { at } : { dur: 0.01, pencil: false, sfx: null }) }); return c; };
  const E = shot(s, when, count, 'side', { edge: 560 }); cut(s, when, { x: 1120, y: 530, zoom: 1.15 }); ask(E, 1118, 112); bouncer(s, E, 113, [[1465, base]], [[when + 0.1, 0, 230, 0.5], [when + 0.72, 0, 300, 0.58]]); idk(E, { x: 350, y: 390, at: s.at("I don't know") - 0.42, gain: -12 }, "I don't know");
  screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026. Shortened', { at: when, until: count });
  // Seven of eight say so and get a ladder. The eighth one does not hold.
  const F = shot(s, count, get, 'side', { edge: 560 }); cut(s, count); idk(F, { x: 130, y: 150 }); label(s, '35 of 40', { cx: 1360, cy: 280, size: 176, rot: 1, parent: F, z: 3, at: count + 0.02, gain: -10 });
  for (let i = 0; i < 8; i++) { const e = ladder(F, 72 + i * 226, 880), up = seven + 0.06 + i * TICK; come(s, e, up, { from: 'pop', sfx: i % 3 ? null : 'tick', gain: -8 }); if (i === 7) { const down = Math.max(s.at('eight'), up + 3 * TICK + 0.01); s.tl.to(e, { keyframes: { scaleY: [0.8, 0.42, 0.1, 0.17, 0.13], easeEach: 'none' }, duration: 5 * TICK, ease: 'none' }, down); s.sfx('paper-slide', down, { gain: -10 }); } }
  screens.label(s, 'count', 'Our own test, 24 December 2026', { at: count, until: get });
  // The steps are the answer: its words are printed on them. They lead up to the question, and there they end.
  const T = shot(s, get, null, 'side', { edge: 560 }); cut(s, get); const q = ask(T, 1000, 72), h1 = s.at('hint'), h2 = s.at('smaller'), h3 = s.at('question') + 0.06, st = steps(s, T, { x: 442, y: base, words: ["That's fine,", "here's an<br>easier", 'way in.<br>[...]'], at: [h1, h2, h3] }); real(s, EASIER, "That's fine, here's an easier way in. [...]"); shade(T, 1062, base + 12, 1400, { dark: 0.3 });
  bouncer(s, T, 130, [[262, base], ...st.top], [[h1 + 0.06, 1, 70, 0.33, null], [h2 + 0.06, 2, 70, 0.33, null], [h3 + 0.06, 3, 70, 0.33, 'pop-low']]); hop(s, q, 'not the answer', { by: 0.05, gain: -11 }); screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026. Shortened', { at: get });
}

export default { sydney, orange, right, hole: holeScene };
