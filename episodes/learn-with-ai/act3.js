// Act 3: the torch and the four squares, the two days, the week, and the second long look at the orange.
//
//   torch  one torch, one beam that never gets wider: 4 squares, then 13.6. The wall stands behind the table, the cloth lies in front of it as seen from above, and both share one x: the beam ends on the squares that are counted
//   days   the day as a runner of cloth, one square across for each hour, from midnight to midnight; the "Why?" is pinned down with the blue pin
//   week   the leaves of the week bury what you know; forty words are forty little boats
//   open   the same question again: the room goes dark on "with one half lit", the blue pin draws its way round the orange, and the "Why?" comes down
import { shot as set, cut as jump, prop, card, sheet, write, scribble, label, dish, calendar, phone, lamp, light, stand, orbit, come, slide, leave, hop, appear, gone, div, put, read, SQ, FPS, UNIT, HERE, ORANGE, onOrange, noise, clamp } from './world.js';
import { inHead, question, hole, flag, WEEK, GAP, wavy } from './things.js';
import { svg, screens, syncWords } from 'kit';

const { torch: T, days: D, open: TALK } = await read('../data.json');
export const SUN = { june: [3 + 43 / 60, 20 + 21 / 60], december: [8 + 4 / 60, 15 + 54 / 60] };      // sunrise and sunset in London, universal time: US Naval Observatory, 21 June and 22 December 2027 (S9 in the script)
const NAVY = 'US Naval Observatory: London, 21 June and 22 December 2027', STUDY = 'Karpicke and Roediger, Science, 2008';

// ------------------------------------------------------------------ small tools
// A shot, its camera and the things in it have to change on the same tick of the stop-motion clock: or for two frames the camera is in the new shot and the table still in the old one. K: the tick next to a moment, a hair early, so that what is switched there is there on that tick and not one later.
const TICK = 1 / FPS, HAIR = 0.002, K = t => Math.max(0, Math.round(t * FPS) / FPS - HAIR), cut = (s, at, view) => jump(s, at ? at + HAIR : 0, view);
/** A shot of its own: nothing in it can lie on top of the next one. */
const shot = (...a) => { const e = set(...a); e.style.isolation = 'isolate'; return e; };
const io = p => p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, out = p => 1 - (1 - p) ** 3, rad = a => a * Math.PI / 180;
/** A value along [[time, value], ...]. */
export const along = (path, ease = p => p) => t => { let v = path[0][1]; for (let i = 1; i < path.length; i++) { const [a, p] = path[i - 1], [b, q] = path[i]; if (t < a) break; v = p + (q - p) * ease(clamp((t - a) / Math.max(1e-6, b - a))); } return v; };
const attr = (e, k, v) => { const c = e._a ??= {}; if (c[k] !== v) { c[k] = v; e.setAttribute(k, v); } };
const say = (e, v) => { if (e.textContent !== v) e.textContent = v; };
const show = (e, on) => put(e, 'visibility', on ? 'inherit' : 'hidden');
const draw = (parent, z, first) => { const v = svg('svg', { style: `position:absolute;left:0;top:0;overflow:visible${z === undefined ? '' : `;z-index:${z}`}`, width: 4, height: 4 }); if (first) parent.insertBefore(v, first); else parent.appendChild(v); return v; };
/** A piece of the cloth. name: 'top-dusk' in the dark, or 'sun': the same squares with the light on them, golden and white. (Yellow light on the blue squares of top-lit turns them olive.) */
const cloth = (s, parent, name, css, x, y, k = 1) => { const sun = name === 'sun', f = `${HERE}cloth/${sun ? 'top' : name}.webp`; s.img(f); return div(`position:absolute;${css};background:${sun ? 'linear-gradient(#ffd766,#ffd766),' : ''}url(${f}) ${x}px ${y}px/${960 * k}px ${960 * k}px${sun ? ';background-blend-mode:color' : ''}`, parent); };
const fig = (v, css = '') => `<span style="font-feature-settings:'lnum';${css}">${v}</span>`;

/** The line that says where a number comes from. Like source() of the kit, but it is there from one picture to the next: nothing fades in this film. */
const credit = (s, html, at, { until } = {}) => { const e = div('left:64px', s.hud, 'src', html); appear(s, e, K(s.at(at))); if (until !== undefined) gone(s, e, until); return e; };
/** Sunlight that can get thinner: .thin(share) of the light, over a warm dark ground, so that it stays the same light and doesn't take the blue of the night. */
function sunny(s, parent, css, x, y, k = 1) { const e = div(`position:absolute;${css}`, parent), lo = cloth(s, e, 'top-dusk', 'inset:0;filter:sepia(1) saturate(2.6) hue-rotate(-10deg) brightness(.8)', x, y, k), hi = cloth(s, e, 'sun', 'inset:0', x, y, k); e.layers = [lo, hi]; e.thin = share => put(hi, 'opacity', (share ** (1 / 2.2)).toFixed(3)); return e; }      // (a screen needs the root of it)
/** A pencil mark that is drawn, one piece at every tick of the clock, with its own sound. */
function mark(s, host, kind, target, at, { dur = 0.34, sfx = 'pencil', gain = -8, ...o } = {}) { const t0 = s.at(at); scribble(s, host, kind, target, t0, { ...o, sfx: null, dur: 0.001 }); const p = host.lastElementChild.firstChild; if (sfx) s.sfx(sfx, t0, { gain }); s.onFrame(t => attr(p, 'stroke-dasharray', `${clamp((t - t0 + TICK) / dur).toFixed(3)} 2`)); return host.lastElementChild; }
/** The blue pin seen from above. The needle's shadow is a hairline that runs far out of the picture of the pin: it is masked away. */
function pinned(s, o) { const p = prop(s, 'pin-blue', o), m = `radial-gradient(circle at ${(225 * p.f).toFixed(1)}px ${(212 * p.f).toFixed(1)}px,#000 ${(84 * p.f).toFixed(1)}px,transparent ${(116 * p.f).toFixed(1)}px)`; p.im.style.webkitMaskImage = m; p.im.style.maskImage = m; return p; }

/** A round paper chip with a number, for counting squares. */
function chip(s, parent, text, x, y, at, { size = 66, color = '#16244a', z = 5, sfx = 'tick', gain = -3, rate = 1 } = {}) {
  const e = div(`position:absolute;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;background:#fdfdfb;box-shadow:1px 2px 2px rgba(10,16,44,.35),3px 5px 8px rgba(10,16,44,.32);display:grid;place-content:center;font:400 ${size * 0.62}px/1 'Young Serif';letter-spacing:-.03em;color:${color};font-feature-settings:'lnum';z-index:${z}`, parent, '', text);
  e._x = x; e._y = y; e._r = 0; if (at !== undefined) { come(s, e, at, { from: 'pop', sfx: null }); if (sfx) s.sfx(sfx, at, { gain, rate }); } return e;
}

// ------------------------------------------------------------------ the torch
const BEAM = 2 * Math.sin(rad(T.june)), X0 = 720, EDGE = 480;                                  // the beam is as thick as it has to be to light two squares across at noon in June: 1.764 squares
const wide = a => BEAM / Math.sin(rad(a)), LOW = Math.min(T.june, T.december);
/** The torch bench. angle(t): how high the light stands, in degrees; lit(t): is it switched on; back(t): how far the torch still is from its place, along its own axis. Returns { squares(t) }. */
export function bench(s, parent, { angle, lit, back = () => 0, ruler = () => false, dial }) {
  s.img(`${HERE}cloth/wall-dusk.webp`); div(`position:absolute;left:-960px;top:${EDGE - 1440}px;width:3840px;height:1440px;background:url(${HERE}cloth/wall-dusk.webp) 0 ${EDGE % 960}px/1920px 960px`, parent);
  div(`position:absolute;left:-960px;top:${EDGE - 52}px;width:3840px;height:52px;background:linear-gradient(transparent,rgba(12,18,48,.42))`, parent); div(`position:absolute;left:-960px;top:${EDGE}px;width:3840px;height:9px;background:linear-gradient(rgba(150,172,236,.55),rgba(150,172,236,.10))`, parent);
  const p = sunny(s, parent, `left:${X0}px;top:${EDGE}px;width:${2 * SQ}px;height:${2 * SQ}px;z-index:2;box-shadow:0 0 0 3px rgba(255,246,214,.9),0 0 60px 16px rgba(255,214,130,.36)`, -X0, -EDGE), v = draw(parent, 3), id = 'beam-' + s.id, g = svg('linearGradient', { id, gradientUnits: 'userSpaceOnUse' }, svg('defs', {}, v));
  svg('stop', { offset: 0, 'stop-color': '#fff6d4', 'stop-opacity': 0.96 }, g); svg('stop', { offset: 1, 'stop-color': '#ffe08c', 'stop-opacity': 0.74 }, g);
  const beam = svg('path', { fill: `url(#${id})` }, v), foot = svg('path', { stroke: '#fff6d6', 'stroke-width': 7, 'stroke-linecap': 'round' }, v), cal = svg('path', { stroke: '#16244a', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, v);
  // how high the light stands: an arc from the table up to the torch, and the number beside it. It fits between the table and the torch even at 15 degrees
  const R = 250, far = 352, arc = svg('path', { fill: 'none', stroke: '#c9d7ff', 'stroke-width': 6, 'stroke-linecap': 'round' }, draw(parent, 3)), num = label(s, '', { x: 0, y: 0, size: 64, parent, z: 7 }); num.style.fontFeatureSettings = "'lnum'"; if (dial !== undefined) { appear(s, arc, dial); come(s, num, dial, { from: 'cut', sfx: null }); }
  const O = ORANGE.torch, k = BEAM * SQ / (311 * 0.92), e = div(`position:absolute;left:0;top:0;width:0;height:0;z-index:8`, parent), im = new Image(); im.src = HERE + 'orange/' + O.src; im.style.cssText = `position:absolute;left:${-O.foot[0] * k}px;top:${-O.foot[1] * k}px;width:${O.fw * k}px;height:${O.fh * k}px;max-width:none;filter:brightness(.74) saturate(.95)`; s.load(im.decode().catch(() => s.fail('the torch failed to load'))); e.appendChild(im);
  const lens = div(`position:absolute;left:${-BEAM * SQ / 2}px;top:-9px;width:${BEAM * SQ}px;height:18px;border-radius:9px;background:#fffdf2;box-shadow:0 0 0 5px rgba(255,246,214,.55),0 0 46px 22px rgba(255,232,166,.60)`, e), h = BEAM * SQ / 2;
  s.onFrame(t => {
    const a = angle(t), on = lit(t), w = wide(a) * SQ, c = Math.cos(rad(a)), n = Math.sin(rad(a)), L = 200 + 210 * (T.june - a) / (T.june - LOW), b = back(t), lx = X0 + w / 2 - (L + b) * c, ly = EDGE - (L + b) * n;
    attr(arc, 'd', `M${X0 - R},${EDGE - 4} A${R},${R} 0 0 1 ${(X0 - R * c).toFixed(1)},${(EDGE - R * n).toFixed(1)}`); say(num, `${Math.round(a)}°`); put(num, 'translate', `calc(${(X0 - far * Math.cos(rad(a / 2))).toFixed(1)}px - 50%) calc(${(EDGE - far * Math.sin(rad(a / 2))).toFixed(1)}px - 50%)`);
    put(e, 'transform', `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px) rotate(${(a - 90).toFixed(2)}deg)`); show(lens, on); show(p, on); show(v, on); if (!on) return;
    const A = [lx - h * n, ly + h * c], B = [lx + h * n, ly - h * c]; put(p, 'width', `${w.toFixed(1)}px`); p.thin(2 / (w / SQ));       // the same light on more squares: every square gets its share
    attr(beam, 'd', `M${A.map(q => q.toFixed(1))} L${B.map(q => q.toFixed(1))} L${(X0 + w).toFixed(1)},${EDGE + 3} L${X0},${EDGE + 3} Z`); attr(foot, 'd', `M${X0},${EDGE} L${(X0 + w).toFixed(1)},${EDGE}`);
    for (const [q, u] of [['x1', lx], ['y1', ly], ['x2', X0 + w / 2], ['y2', EDGE]]) attr(g, q, u.toFixed(1));
    const m = [58 * c, 58 * n], P = [A[0] + m[0], A[1] + m[1]], Q = [B[0] + m[0], B[1] + m[1]], z = 17; attr(cal, 'd', `M${P[0].toFixed(1)},${P[1].toFixed(1)} L${Q[0].toFixed(1)},${Q[1].toFixed(1)} ${[P, Q].map(([x, y]) => `M${(x - z * c).toFixed(1)},${(y - z * n).toFixed(1)} L${(x + z * c).toFixed(1)},${(y + z * n).toFixed(1)}`).join(' ')}`); show(cal, ruler(t));
  });
  return { squares: t => wide(angle(t)) * 2, el: e };
}

// ------------------------------------------------------------------ the two days
/** A day: a runner of cloth, 24 squares long, from midnight to midnight. One square across is one hour; the hours of daylight lie in the light. hour(t): how far the light has come. night: false = the runner starts as empty paper, and the night too is filled in hour by hour. */
export function runner(s, parent, { x, y, sq = SQ, rows = 1, sun, hour = () => 24, night = true, z = 2 }) {
  const k = sq / SQ, gx = night ? -x : 0, gy = night ? -y : 0, W = 24 * sq, H = rows * sq, e = div(`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;z-index:${z};background:#c9d4f0;box-shadow:0 0 0 ${night ? 7 : 4}px #fdfdfb,2px 4px 5px rgba(16,26,64,.34),8px 14px 24px rgba(16,26,64,.30)`, parent);
  const dark = cloth(s, e, 'top-dusk', `left:0;top:0;height:100%;width:${night ? '100%' : 0}`, gx, gy, k), day = cloth(s, e, 'sun', `left:${sun[0] * sq}px;top:0;height:100%;width:0;box-shadow:0 0 0 2px rgba(255,246,214,.95)`, gx - sun[0] * sq, gy, k);
  if (!night) div(`position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 ${sq - 2}px,rgba(22,36,74,.30) ${sq - 2}px ${sq}px)`, e);
  s.onFrame(t => { const h = hour(t), d = clamp(h, sun[0], sun[1]) - sun[0]; if (!night) put(dark, 'width', `${(clamp(h, 0, 24) * sq).toFixed(1)}px`); put(day, 'width', `${(d * sq).toFixed(1)}px`); show(day, d > 0); });
  return Object.assign(e, { _x: x, _y: y, _r: 0, from: x + sun[0] * sq, to: x + sun[1] * sq });
}
/** The light runs along the day, an hour at a time, with a tick for each. Returns hour(t). */
export function sunrun(s, sun, a, b, { gain = -7 } = {}) {
  const stops = []; for (let h = Math.floor(sun[0]) + 1; h < sun[1]; h++) stops.push(h); stops.push(sun[1]); const at = stops.map((h, i) => a + (b - a) * i / (stops.length - 1)); at.forEach((u, i) => s.sfx('tick', u, { gain, rate: 0.9 + 0.35 * i / stops.length }));
  return t => { let h = sun[0]; for (let i = 0; i < stops.length; i++) if (t >= at[i] - 1e-4) h = stops[i]; return h; };
}
/** The debt of the film: a note that says "Why?", pinned down with the blue pin. It is made in 'days' and paid back in 'open'. */
function why(s, parent, { x, y, size = 1, rot = -4, z = 12, at, pin, sfx = 'paper-slide', from = 'drop' }) {
  const w = 450 * size, h = 288 * size, e = sheet(s, { x, y, w, h, rot, parent, z, css: `;transform-origin:50% 10%;font:400 ${126 * size}px/${272 * size}px 'Playwrite GB S';text-align:center;color:#1e3c8c;letter-spacing:-.02em`, html: 'Why?' }), p = pinned(s, { x: w / 2, y: 30 * size, size: 1.7 * size, parent: e, z: 3 });
  if (at !== undefined) come(s, e, at, { from, sfx }); if (pin !== undefined) come(s, p, pin, { from: 'drop', sfx: 'cork', gain: -8 }); e.pin = p; return e;
}
/** The picture that 'days' ends on and 'open' comes back to. run: when the light runs along each day, or undefined when it has long done so. */
function twoDays(s, parent, { june = [], december = [], labels = [], note, pin, noteFrom = 'drop' } = {}) {
  const J = runner(s, parent, { x: -480, y: -240, rows: 4, sun: SUN.june, hour: june.length ? sunrun(s, SUN.june, ...june) : undefined }), M = runner(s, parent, { x: -480, y: 480, rows: 4, sun: SUN.december, hour: december.length ? sunrun(s, SUN.december, ...december) : undefined });
  const tag = (html, r, y, at) => label(s, html, { cx: (r.from + r.to) / 2, cy: y, size: 144, parent, z: 8, at, sfx: null }), a = tag(`${fig(D.june)} hours`, J, 0, labels[0]), b = tag(`${fig(D.december)} hours`, M, 720, labels[1]);
  const m = [label(s, 'June', { x: -444, y: -204, size: 100, parent, z: 8 }), label(s, 'December', { x: -444, y: 516, size: 100, parent, z: 8 })], one = label(s, '<small>one square across: one hour</small>', { cx: 660, cy: 360, size: 100, parent, z: 7 });
  return { J, M, a, b, m, one, note: note === undefined ? null : why(s, parent, { x: 1530, y: 318, size: 1.78, rot: 3, at: note || undefined, pin, from: noteFrom }) };
}
const WIDE = { x: 960, y: 360, zoom: 0.62 };

/** The card "In my head" as it lies in this act: the first guess struck out, the tilt without its question mark. */
const HEAD = { x: 480, y: 262, rot: -0.7, struck: true, sure: true }, CLOSE = { x: 960, y: 552, zoom: 1.6 };
/** Words and marks that were there before the scene began: complete from its first picture on. (What is written "at 0" is only finished one tick later: for one picture the last letters and the pencil line would be missing.) */
const had = (host, rows) => { for (const r of rows) r?.classList.add('a3-had'); div('display:none', host, '', '<style>.a3-had i{clip-path:none!important}.a3-had path{opacity:1!important;visibility:inherit!important;stroke-dashoffset:0!important}</style>'); };
/** The card "In my head" as it lies there. */
const known = (s, o) => { const H = inHead(s, { ...HEAD, ...o }); had(H, [...H.rows, H.querySelector(':scope > svg')]); return H; };

// ------------------------------------------------------------------ the week
/** Forty words, four rows of ten, one square a word. Every square holds a word card and a paper boat (mashua: a boat = a word that is known). state(i, t): 0 nothing, 1 the card, 2 the boat; dx(i, t): how far the boat has sailed. */
function forty(s, parent, { y = 0, state, dx = () => 0 }) {
  const cells = Array.from({ length: 40 }, (_, i) => { const x = i % 10 * SQ + 60, Y = y + Math.floor(i / 10) * SQ + 60, r = (noise(i, y + 3) - 0.5) * 7, w = 96, h = 70;
    const c = div(`position:absolute;left:${x - w / 2}px;top:${Y - h / 2}px;width:${w}px;height:${h}px;background:#fdfdfb;border-radius:3px;box-shadow:1px 2px 2px rgba(26,40,74,.30),3px 5px 9px rgba(26,40,74,.26);transform:rotate(${r.toFixed(1)}deg);z-index:3`, parent), n = 3 + Math.round(noise(i, 9) * 3);
    const v = svg('svg', { width: w, height: h, style: 'position:absolute;left:0;top:0' }, c); svg('path', { d: `M16,40 ${Array.from({ length: n }, (_, j) => `q${64 / n / 4},${-13 - 7 * noise(i, j)} ${64 / n / 2},0 q${64 / n / 4},${11 + 5 * noise(j, i)} ${64 / n / 2},0`).join(' ')}`, fill: 'none', stroke: '#1e3c8c', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, v);
    return { c, b: prop(s, 'boat', { x, y: Y + 4, size: 0.176, rot: 0, parent, z: 4 }), r: (noise(i, y + 11) - 0.5) * 10 }; });
  s.onFrame(t => cells.forEach((q, i) => { const k = state(i, t), before = state(i, t - TICK), d = dx(i, t), fresh = k === 2 && before !== 2; show(q.c, k === 1); show(q.b, k === 2 && d < 2300); if (k === 1) put(q.c, 'scale', before === 1 ? '1' : '1.16'); if (k === 2) put(q.b, 'transform', `translate(${d.toFixed(0)}px,${d ? (Math.sin(d / 46 + i) * 5).toFixed(1) : 0}px) rotate(${(q.r + (d ? Math.sin(d / 60 + i) * 7 : 0)).toFixed(1)}deg) scale(${fresh ? 1.18 : 1})`); })); return cells;
}

// ------------------------------------------------------------------ the orange in the lamp light
/** The way of the blue pin: a ring at the height of its head, so that nothing of it is hidden. Thick and bright while the town is in the lamp light, thin and blue in the dark, one bead for every hour. from: where the pin starts (midnight); deg(t): how far the orange has turned since then. */
function ring(s, o, from, deg = () => 360) {
  const [lat, lon] = ORANGE.places.london, N = 144, my = o.mid[1] - o._y, mx = o.mid[0] - o._x, P = Array.from({ length: N + 1 }, (_, i) => { const q = onOrange(lat, lon, from + i / N * 360, o.k * 1.2, o.light); return { x: mx + q.x, y: my + q.y, near: q.near, lit: q.lit }; }), z = o.k / UNIT;
  const far = draw(o, undefined, o.children[1]), near = draw(o), line = (v, c, w) => svg('path', { fill: 'none', stroke: c, 'stroke-width': w * z, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, v), set = [[far, false], [near, true]].flatMap(([v, side]) => [[line(v, '#93b0ff', 3.6), side, false], [line(v, 'rgba(255,230,150,.42)', 19), side, true], [line(v, '#fff6d2', 8.5), side, true]]);
  const beads = Array.from({ length: 24 }, (_, i) => { const p = P[(i + 1) * N / 24]; return svg('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: (p.lit ? 9 : 5) * z, fill: p.lit ? '#ffffff' : '#93b0ff', stroke: p.lit ? '#d9601a' : 'none', 'stroke-width': 2.6 * z }, p.near ? near : far); });
  const d = (n, side, want) => { let r = '', on = false; for (let i = 0; i <= n; i++) { const p = P[i], q = P[Math.min(N, i + 1)], ok = p.near === side && p.lit === want; if (ok) r += `${on ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`; if (ok && i < n && (q.near !== side || q.lit !== want)) r += `L${q.x.toFixed(1)},${q.y.toFixed(1)}`; on = ok; } return r; };
  s.onFrame(t => { const u = deg(t), full = u >= 359.9, n = full ? N : Math.max(0, Math.round((u - 7) / 360 * N)); if (near._n === n) return; near._n = n; for (const [e, side, want] of set) e.setAttribute('d', d(n, side, want)); beads.forEach((b, i) => attr(b, 'visibility', (i + 1) * N / 24 <= n ? 'inherit' : 'hidden')); }); return near;
}
/** The orange makes one turn, from midnight to midnight, while the pin draws its ring, the runner below fills and the number counts the hours of light. */
function oneTurn(s, o, { from, a, b, sun, total, ticks = true }) {
  const deg = along([[a, 0], [b, 360]]), step = t => Math.round(deg(t) / 10) * 10; o.turn([[a, from], [b, from + 360]]); ring(s, o, from, step);
  if (ticks) for (let h = 1; h <= 24; h++) if (h - 0.5 > sun[0] && h - 0.5 < sun[1]) s.sfx('tick', a + (b - a) * h / 24 - 0.02, { gain: -4, rate: 1.5 });      // one tick for every hour of light; the night is silent
  return { hour: t => step(t) / 15, light: t => total * clamp((step(t) / 15 - sun[0]) / (sun[1] - sun[0])) };
}
/** The number that counts the hours of light. */
function clock(s, parent, name, value, { cx, cy, at }) {
  const l = label(s, `<span style="font-size:.62em;line-height:1.1">${name}</span><br><span class="n" style="display:inline-block;min-width:2.05em;font-size:2em;line-height:1;letter-spacing:-.03em;font-feature-settings:'lnum';color:#d9601a">0.0</span><br><small>hours of light</small>`, { cx, cy, size: 84, parent, z: 20, at, sfx: at === undefined ? null : undefined }), n = l.querySelector('.n'); l.style.textAlign = 'center'; s.onFrame(t => say(n, value(t).toFixed(1))); return l;
}
/** White paper that comes up from behind the table and is printed as the second voice reads. Only whole lines are ever in sight: when a line is full, the paper moves up by one. end: when it moves up once more, so that only the question is left. */
function feed(s, parent, html, { x, w, size, edge, from, until, end, z = 30, dim }) {
  const L = Math.round(size * 1.34), box = div(`position:absolute;left:${x - 40}px;top:-300px;width:${w + 80}px;height:${edge + 300}px;overflow:hidden;z-index:${z}`, parent), e = div(`position:absolute;left:40px;top:0;width:${w}px;padding:${40}px 54px 0;box-sizing:border-box;background:#fdfdfb;box-shadow:0 0 0 1px rgba(26,40,74,.10),7px 6px 20px rgba(16,24,60,.34);font:500 ${size}px/${L}px 'Schibsted Grotesk';letter-spacing:-.012em;color:#16244a`, box), inner = div('', e, '', html), list = [];
  const eat = n => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach(q => { if (!q) return; if (/^\s+$/.test(q)) f.append(q); else { const i = document.createElement('span'); i.textContent = q; f.append(i); list.push(i); } }); c.replaceWith(f); } else eat(c); }; eat(inner);
  const when = s.ep.timing.still ? list.map(() => 0) : syncWords(s, list, from, until).map(([, v]) => Math.max(0, v - 0.1)), pad = 40, rows = list.map(() => 0); let turns = [];
  s.after(() => { const line = list.map(q => Math.round((q.offsetTop - list[0].offsetTop) / L)), last = line.at(-1); line.forEach((l, i) => { rows[i] = l; }); turns = Array.from({ length: last + 1 }, (_, l) => when[line.indexOf(l)]); if (end !== undefined) turns.push(end); div(`height:900px`, e); });
  s.onFrame(t => { let n = 0; turns.forEach((u, l) => { if (l && t >= u - 0.17) n = l - (t < u - 0.17 + TICK ? 0.45 : 0); }); list.forEach((q, k) => put(q, 'opacity', t >= when[k] - 1e-3 && edge - pad - L * (n + 1 - rows[k]) > 62 ? 1 : 0)); put(e, 'transform', `translateY(${(300 + edge - pad - pad - L * (n + 1)).toFixed(1)}px)`); if (dim !== undefined) put(e, 'filter', t >= dim ? 'brightness(.92)' : 'none'); }); s.after(() => turns.slice(1).forEach(u => s.sfx('typewriter-return', Math.max(0, u - 0.17), { gain: -15 }))); return { box, e };
}

export default {
  // ================================================================ torch
  torch(s) {
    s.musicStop(0.05, { fade: 0.3 }); s.music('minimal', 'Same torch', { gain: -15, fade: 0.6 });
    const take = K(s.arrive('Take a torch')), shine = K(s.at('and shine')), on = K(s.at('steeply')), its = K(s.at('lands on')), four = K(s.on('four squares')), down = K(s.at('Now bring')), dec = K(s.at('December')), ask = K(s.at('How many')), again = K(s.on('Nearly') - 0.1), same = K(s.at('Same torch')), less = K(s.at('But now')), butter = K(s.arrive("It's the butter")), more = K(s.at('of toast')), scrape = K(s.at('scraped')), last = K(s.at("The light isn't"));

    // the sentence with the hole, as act 2 left it: we go through the hole, down to the cloth
    const A = shot(s, 0, take), P = card(s, { x: 180, y: 50, w: 1560, h: 860, top: 60, gap: 160, rules: 4, parent: A, z: 5 }); had(P, ['In summer our half', 'leans towards the Sun.'].map((h, row) => write(s, P, h, { row, x: 90, size: 124, dur: 0.01, pencil: false, sfx: null }))); hole(s, A, { x: 460, y: 521, w: 1000, h: 338, r: 65 });
    s.camTo({ x: 960, y: 690, zoom: 3.7 }, K(s.at('is missing')), take - K(s.at('is missing')) - 0.06, 'in');

    // the torch lands on the cloth
    const B = shot(s, take, shine), O = ORANGE.torch, k = 1.42, lying = div('position:absolute;left:1190px;top:905px;width:0;height:0;z-index:4', B), im = new Image(); im.src = HERE + 'orange/' + O.src; s.load(im.decode()); im.style.cssText = `position:absolute;left:${-O.foot[0] * k}px;top:${-O.foot[1] * k}px;width:${O.fw * k}px;height:${O.fh * k}px;max-width:none;transform-origin:${O.foot[0] * k}px ${O.foot[1] * k}px;transform:rotate(${T.june - 90}deg);filter:drop-shadow(2px 3px 3px rgba(26,40,74,.45)) drop-shadow(16px 22px 20px rgba(26,40,74,.36))`; lying.appendChild(im);
    come(s, lying, take + TICK, { from: 'drop', turn: 9, sfx: 'thump', gain: -4 }); cut(s, take);

    // the wall behind, the cloth in front: the beam ends on the squares that are counted
    const C = shot(s, shine, less, 'top dusk'), swing = [[0, T.june], [down + 0.42, T.june], [dec, T.december], [same, T.december], [same + 0.58, T.june], [same + 0.92, T.june], [same + 1.67, T.december]], angle = along(swing, io), lit = t => (t >= on - 1e-4 && t < down + 0.08) || t >= again - 1e-4;
    const F = bench(s, C, { angle, lit, back: along([[shine, 620], [shine + 0.42, 0]], out), ruler: t => t >= same - 1e-4, dial: on + 4 * TICK }); cut(s, shine, { x: 850, y: 330, zoom: 1.3 }); s.sfx('switch', on, { gain: -2 });
    label(s, 'the Sun', { x: 742, y: 18, size: 60, parent: C, z: 12, at: 'the Sun', until: down, sfx: null }); pinned(s, { x: X0 + SQ, y: EDGE + SQ, size: 1.75, parent: C, z: 6, at: 'London', from: 'drop', sfx: 'cork', gain: -8 }); label(s, 'London', { x: X0 + 2 * SQ + 34, y: EDGE + 28, size: 60, parent: C, z: 12, at: s.at('London') + 2 * TICK, sfx: null, until: its });
    const midday = label(s, fig('21 June, noon'), { x: 0, y: EDGE + 28, size: 60, parent: C, z: 12, at: K(s.at('noon in')), until: its, sfx: null }); midday.style.left = X0 - 34 - midday.offsetWidth + 'px';
    // four of them
    cut(s, its, { x: X0 + SQ, y: EDGE + 128, zoom: 2.55 }); const mid = n => [X0 + (Math.ceil(n / 2) - 0.5) * SQ, EDGE + (n % 2 ? 0.5 : 1.5) * SQ]; for (let n = 1; n <= 4; n++) chip(s, C, String(n), ...mid(n), four - (4 - n) * 2 * TICK, { rate: 0.9 + n * 0.06 });
    // the light goes out, the torch comes down, and the squares wait
    cut(s, down, { x: 850, y: 322, zoom: 1.15 }); s.sfx('switch', down + 0.08, { gain: -4 }); s.camTo({ x: 948, y: 441, zoom: 1.4 }, down + 0.42, dec - down - 0.42, 'inout');
    label(s, fig('22 December,') + '<br>noon', { x: 284, y: 560, size: 50, parent: C, z: 12, at: dec, until: same, sfx: null });
    label(s, 'How many<br>squares?', { cx: 1290, cy: 226, size: 96, parent: C, z: 12, at: ask, until: again, sfx: null }).style.textAlign = 'center';
    const Q = div('position:absolute;left:0;top:0;z-index:7', C), spots = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 6.5, 5.5, 4.5, 3.5], t1 = K(s.on('cover', { edge: 'end' }) - 0.2), beat = 3 * TICK, hops = spots.map((c, i) => [t1 + (i - 1) * beat, c]).slice(1).filter(([t]) => t < again - beat); hops.forEach(([t], i) => s.sfx('tick', t + TICK, { gain: -9, rate: 0.7 + i * 0.02 })); chip(s, Q, '?', X0 + 2.5 * SQ, EDGE + SQ, ask + 4 * TICK, { size: 88, color: '#d9601a', sfx: 'pop-low', gain: -8 }); gone(s, Q, again);
    s.onFrame(t => { let c = spots[0], up = 0; for (const [u, x] of hops) if (t >= u - 1e-4) { up = t < u + TICK - 1e-4 ? 1 : t < u + 2 * TICK - 1e-4 ? 0.35 : 0; c = up === 1 ? (c + x) / 2 : x; } put(Q, 'translate', `${((c - spots[0]) * SQ).toFixed(0)}px ${(-34 * up).toFixed(0)}px`); });
    // the answer: the light is there at once, the counting takes ten ticks
    s.sfx('switch', again, { gain: -2 }); for (let n = 5; n <= 14; n++) chip(s, C, String(n), ...mid(n), again + (n - 3.5) * TICK, { rate: 0.9 + n * 0.06, gain: -5 });
    const done = again + 11 * TICK, m = label(s, `<span class="n" style="display:inline-block;min-width:1.95em;text-align:center;font-size:1.9em;line-height:1.02;letter-spacing:-.03em;font-feature-settings:'lnum';color:#d9601a">${T.december_squares}</span><br>squares`, { cx: 1376, cy: 208, size: 76, parent: C, z: 12, at: done, sfx: 'thump', gain: -8 }); m.style.textAlign = 'center'; const num = m.querySelector('.n'); s.onFrame(t => say(num, t < same ? String(T.december_squares) : F.squares(t).toFixed(1)));
    credit(s, "Our own sum: noon in London, 21 June and 22 December. A beam that doesn't widen, like sunlight. The air left out.", again + 0.3, { until: butter });

    // one square of June, one square of December
    const E = shot(s, less, butter, 'bare'), Z = 3.6, ox = 312, oy = -72, x1 = 312, x2 = 1176, y1 = 360, w = 432, gather = along([[K(s.at('less than')), 0], [K(s.on('third')) - TICK, 1]], io); cut(s, less); cloth(s, E, 'top-dusk', 'left:0;top:0;width:1920px;height:1080px', ox, oy, Z);
    const glow = ';box-shadow:0 0 0 5px rgba(255,244,214,.95),0 0 70px 14px rgba(255,214,130,.40)', J1 = cloth(s, E, 'sun', `left:${x1}px;top:${y1}px;width:${w}px;height:${w}px${glow}`, ox - x1, oy - y1, Z), rest = div(`position:absolute;left:${x2}px;top:${y1}px;width:${w}px;height:${w}px;box-shadow:0 0 0 5px rgba(255,244,214,.55)`, E), D1 = div('position:absolute;left:0;bottom:0;width:100%;height:100%;overflow:hidden', rest), DL = sunny(s, D1, `left:0;bottom:0;width:${w}px;height:${w}px`, ox - x2, oy - y1, Z);
    s.onFrame(t => { const p = gather(t), h = 1 + (T.share - 1) * p; put(D1, 'height', `${(h * w).toFixed(1)}px`); DL.thin(T.share + (1 - T.share) * p); });
    const thirds = draw(rest, 3); for (const q of [1, 2]) svg('path', { d: `M0,${w * q / 3} H${w}`, stroke: 'rgba(255,255,255,.60)', 'stroke-width': 4 }, thirds); appear(s, thirds, K(s.at('a third')));
    label(s, 'June', { cx: x1 + w / 2, cy: 262, size: 84, parent: E, z: 5 }); label(s, 'December', { cx: x2 + w / 2, cy: 262, size: 84, parent: E, z: 5 }); label(s, `${fig(Math.round(T.share * 100) + '%')} <small>of June</small>`, { cx: x2 + w / 2, cy: 868, size: 76, parent: E, z: 6, at: K(s.on('third')), sfx: 'pop-low' });

    // the same with butter
    const G = shot(s, butter, last), size = 0.854, step = 462, sx = 392, top = 262, low = 716; cut(s, butter, { x: sx + 8, y: top + 6, zoom: 2.02 }); prop(s, 'toast-thick', { x: sx, y: top, size, parent: G, z: 3 });
    cut(s, more); const rows = [0, 1, 2, 3].map(i => { const x = sx + i * step, dry = prop(s, 'toast', { x, y: low, size, parent: G, z: 3, at: more + i * 1.5 * TICK, from: 'drop', turn: 5, sfx: i ? null : 'thump', gain: -12 }), thin = prop(s, 'toast-thin', { x, y: low, size, parent: G, z: 4 }); if (i === 3) { const c = div(`position:absolute;left:${-60}px;top:${-1.36 * UNIT * size}px;width:60px;height:${2.84 * UNIT * size}px;border-radius:0 6px 10px 0;box-shadow:3px 5px 7px rgba(26,40,74,.40),9px 14px 22px rgba(26,40,74,.34);z-index:-1`, dry); dry.prepend(c); } return { x, dry, thin, end: i === 3 ? 0.5 : 9 }; });
    const knife = prop(s, 'knife', { x: 0, y: low - 246, size: 0.92, parent: G, z: 9 }); Object.assign(knife.im.style, { transformOrigin: `${knife.d.origin[0] * knife.f}px ${knife.d.origin[1] * knife.f}px`, transform: 'matrix(0,1,1,0,0,0)' }); knife.style.left = '0px'; const x9 = sx + 3 * step + 46, ride = along([[scrape - 0.1, sx - 330], [scrape + 0.06, sx - 236], [K(s.on('half', { edge: 'end' })) + 0.05, x9]], p => p);
    s.onFrame(t => { const X = ride(t); put(knife, 'translate', `${X.toFixed(0)}px ${((noise(Math.round(t * FPS), 4) - 0.5) * (t > scrape && X < x9 - 1 ? 9 : 0)).toFixed(1)}px`); show(knife, t >= scrape - 0.1 - 1e-4); for (const q of rows) { const W = q.thin.d.fw * q.thin.f, l = q.x - q.thin.d.origin[0] * q.thin.f, stop = q.end < 1 ? q.x + (3 * q.end - 1.5) * UNIT * size : 1e9, v = clamp((Math.min(X, stop) - l) / W), all = clamp((stop - l) / W); put(q.thin.im, 'clipPath', `inset(0 ${((1 - v) * 100).toFixed(2)}% 0 0)`); put(q.dry.im, 'clipPath', `inset(0 ${((1 - all) * 100).toFixed(2)}% 0 ${(v * 100).toFixed(2)}%)`); } }); s.sfx('scrape', scrape - 0.04, { gain: -5, rate: 0.72 });      // two strokes of the knife, as long as its way over the bread
    label(s, 'June', { x: sx + 268, y: 60, size: 104, parent: G, z: 10, at: more, from: 'cut', sfx: null }); label(s, 'December', { cx: 1352, cy: 330, size: 104, parent: G, z: 10, at: K(s.at("That's winter")), sfx: 'thump', gain: -10 });

    // what that adds to the card
    const I = shot(s, last, null), H = known(s, { parent: I, have: [0, 1], gap: true }); cut(s, last, CLOSE); H.write(2, K(s.at("It's spread")), { dur: 0.72 });
    // and the piece that was missing since 'ask' is back in its place
    const shut = K(s.on('thinner', { edge: 'end' }) + 0.1), bit = div(`position:absolute;left:${GAP.dx}px;top:${GAP.dy}px;width:${GAP.w}px;height:${GAP.h}px;z-index:21;filter:drop-shadow(2px 4px 3px rgba(26,40,74,.4)) drop-shadow(8px 14px 11px rgba(26,40,74,.3))`, H); div(`position:absolute;inset:0;clip-path:path('${wavy(GAP.w, GAP.h)}');background:linear-gradient(#a9c3ea,#a9c3ea) 0 ${320 - GAP.dy}px/100% 2.5px no-repeat #fdfdfb`, bit);
    bit._r = 0; bit.style.transformOrigin = '50% 50%'; come(s, bit, shut, { from: 'drop', turn: 8, sfx: 'click', gain: -3 }); gone(s, bit, shut + 3 * TICK); gone(s, H.hole, shut + 3 * TICK); hop(s, H, shut + 3 * TICK, { by: 0.025, sfx: null });
  },

  // ================================================================ days
  days(s) {
    s.music('lift', 'Steeper light', { gain: -15, fade: 0.4 });
    const day = K(s.arrive('On its longest')), run = s.at('longest day'), sixteen = K(s.on('sixteen')), short = K(s.at('On its shortest')), eight = K(s.on('eight')), ask = K(s.on('Why') - 0.08), back = K(s.at('come back')), steep = K(s.at('Steeper light')), never = K(s.at('It was never'));
    // one line of the card is still empty, and the pencil knows it
    const A = shot(s, 0, day), H = known(s, { parent: A, have: [0, 1, 2] }), pen = prop(s, 'pencil-top', { x: 372, y: H.base(3) - 14, size: 0.95, parent: H, z: 30 }); cut(s, 0, CLOSE); come(s, pen, 0.1, { from: 'right', dist: 700, dur: 0.34, turn: 4, sfx: 'pencil', gain: -12 }); for (const u of [s.at('one more'), s.at('one more') + 0.25]) { s.tl.to(pen, { keyframes: { y: [-26, 0], easeEach: 'none' }, duration: 2 * TICK, ease: 'none' }, K(u)); s.sfx('tick', K(u) + 2 * TICK, { gain: -6, rate: 0.8 }); }
    // a day is a runner of 24 squares
    const B = shot(s, day, steep), two = twoDays(s, B, { june: [run, K(s.on('sixteen')) + 0.05], december: [K(s.at('shortest')) + 0.1, eight + 0.05], labels: [sixteen + 0.09, eight + 0.09], note: ask, pin: back }); cut(s, day, { x: 110, y: 60, zoom: 1.28 }); s.camTo({ x: 960, y: 46, zoom: 0.65 }, day + 0.3, sixteen - day - 0.1, 'inout'); s.camTo(WIDE, short, 0.5, 'inout');
    come(s, two.M, short, { from: 'right', dist: 3300, dur: 0.42, turn: 1.2, sfx: 'paper-slide', gain: -6 }); appear(s, two.m[1], short + 0.42); appear(s, two.one, sixteen + 0.5);
    credit(s, NAVY, sixteen, { until: steep });
    // and the card is complete
    const C = shot(s, steep, null), G = known(s, { parent: C, have: [0, 1, 2] }); cut(s, steep, CLOSE); hop(s, G.rows[2], s.at('Steeper light') + 0.05, { by: 0.05, sfx: null }); G.write(3, K(s.at('more hours')), { dur: 0.62 }); s.camTo({ x: 870, y: 482, zoom: 2.35 }, never, 1.0, 'inout');
  },

  // ================================================================ week
  week(s) {
    s.musicStop(0.1, { fade: 0.4 }); s.music('lofi', 'In one experiment', { gain: -15, fade: 0.4 }); s.musicStop("They couldn't", { fade: 0.2 });
    const feels = K(s.at('Or it feels')), week = K(s.at('And in a week')), exp = K(s.arrive('In one experiment')), forty_ = s.on('forty words'), mash = K(s.on('Swahili', { edge: 'end' }) + 0.05), boat = K(s.on('boat') - 0.04), some = K(s.at('Some kept')), others = K(s.at('Others dropped')), that = K(s.at('That day')), all = K(s.on('all forty')), later = K(s.at('A week later')), first = K(s.at('the first lot')), t32 = K(s.on('thirty-two')), rest = K(s.at('The others')), t14 = K(s.on('fourteen')), what = K(s.at('And what had')), half = K(s.at('about half')), so = K(s.arrive("So don't stop")), test = K(s.at('testing yourself')), next = K(s.arrive('And in a week', { n: 2 })), loud = K(s.at('again out loud')), part = K(s.at("That's the part")), cant = K(s.at("can't do"));

    // complete, and proud of it. Then the week falls on it, leaf by leaf
    const deal = K(forty_ - 1.72), A = shot(s, 0, deal), H = known(s, { x: 110, y: 230, parent: A, have: [0, 1, 2, 3] }); cut(s, 0, { x: 590, y: 520, zoom: 1.6 }); hop(s, H, s.at('know it'), { by: 0.05, sfx: null }); const C = calendar(s, { x: 1310, y: 196, w: 470, h: 590, days: WEEK, rot: 1.2, parent: A, z: 6 }); cut(s, feels, { x: 960, y: 500, zoom: 1.04 }); come(s, C, feels + 2 * TICK, { from: 'drop', sfx: 'thump', gain: -7 });
    C.leaves.slice(0, 7).forEach(q => { q.dataset.lint = 'off'; }); const spots = [[60, 160, -7], [590, 210, 6], [330, 150, 3], [40, 250, 5], [640, 150, -5], [250, 240, -4], [450, 190, 4]]; spots.forEach(([x, y, r], i) => { const q = C.leaves[i], u = week - HAIR + [0, 2, 3, 5, 6, 8, 9][i] * TICK, X = x - 1310, Y = y - 196; appear(s, [...C.leaves[i + 1].children].slice(0, 3), u); s.tl.set(q, { zIndex: 40 + i }, u); s.tl.to(q, { keyframes: { x: [X * 0.3, X * 0.72, X, X], y: [-120, -110, Y - 12, Y], rotation: [-10, r * 2.4, r * 1.3, r], scale: [1.05, 1.08, 1.02, 1], easeEach: 'none' }, duration: 4 * TICK, ease: 'none' }, u); if (i % 2 === 0) s.sfx('paper-tear', u, { gain: -11 }); });

    // forty words
    const F = shot(s, deal, so), order = i => (i % 10) + Math.floor(i / 10) * 3, land = i => K(forty_ - 1.92 + order(i) * 0.104), pass = (k, i) => some + 0.2 + k * 0.92 + order(i) * 0.03, turn = (k, i) => others + 0.25 + k * 0.92 + order(i) * 0.028, knows = i => noise(i, 21) < 0.42 ? 0 : noise(i, 22) < 0.6 ? 1 : 2;
    const top = (i, t) => t < land(i) ? 0 : t < some ? 1 : t >= that ? 2 : [0, 1, 2].some(k => t >= pass(k, i) - 1e-4 && t < pass(k, i) + 0.42) ? 2 : 1, low = (i, t) => { if (t >= that) return 2; const k = knows(i); if (t >= turn(k, i) - 1e-4) return 2; return [0, 1].some(q => q < k && t >= turn(q, i) - 1e-4 && t < turn(q, i) + 0.17) ? 2 : 1; };
    const sail = (from, a) => (i, t) => { if (i < from || t < a) return 0; const u = Math.max(0, t - a - (9 - i % 10) * 0.03); return 3000 * u ** 1.7; }, off32 = t32 - 0.95, off14 = rest + 2 * TICK;       // what is forgotten sails away, the boat at the front first
    forty(s, F, { y: 0, state: top, dx: sail(32, off32) }); forty(s, F, { y: 600, state: low, dx: sail(14, off14) });
    const ONE = { x: 600, y: 222, zoom: 1.5 }, TWO = { x: 600, y: 822, zoom: 1.5 }, NAMES = ['tested on every word', 'known words dropped'], name = (i, at, until, sfx = null) => label(s, NAMES[i], { x: 4, y: i * 600 - 104, size: 58, parent: F, z: 9, at, until, sfx, from: 'cut' }), count = (html, i, at, until) => { const l = label(s, html, { x: 0, y: i * 600 - 112, size: 74, parent: F, z: 9, at, until, sfx: 'thump', gain: -9 }); l.style.left = 1212 - l.offsetWidth + 'px'; };
    cut(s, deal, ONE); for (const i of [0, 5, 9]) s.sfx('paper-flip', land(i) + 0.05, { gain: -12 }); label(s, 'forty words', { x: 4, y: -104, size: 58, parent: F, z: 9, at: K(forty_) + TICK, until: mash, sfx: null });
    // one of them. The card is folded into the thing it names
    const M = shot(s, mash, some); M.style.zIndex = 40; cut(s, mash); const B = prop(s, 'boat', { x: 960, y: 520, size: 1.9, parent: M, z: 3 }), W = sheet(s, { x: 460, y: 190, w: 1000, h: 660, rot: -1.2, parent: M, z: 5, css: `;display:grid;place-content:center;font:400 208px/1 'Young Serif';letter-spacing:-.02em;color:#16244a;padding-bottom:26px;box-sizing:border-box`, html: 'mashua' }), v = draw(M, 4); v.style.filter = 'drop-shadow(2px 3px 2px rgba(26,40,74,.36)) drop-shadow(10px 16px 16px rgba(26,40,74,.30))';
    const poly = (g, pts, fill) => svg('polygon', { points: pts.map(q => q.join()).join(' '), fill, stroke: 'rgba(12,38,110,.28)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g), fold = (rot, a, b, list) => { const g = svg('g', { transform: `translate(960,520) rotate(${rot})` }, v); list.forEach(q => poly(g, ...q)); appear(s, g, a); gone(s, g, b); s.sfx('paper-flip', a, { gain: -5 }); };
    const lit = '#1e5cd1', dim = '#174bb0', pale = '#3a75e2', f1 = boat - 5 * TICK, f2 = boat - 3 * TICK, f3 = boat - TICK; gone(s, W, f1);
    fold(0.8, f1, f2, [[[[0, -330], [500, 170], [500, 330], [-500, 330], [-500, 170]], '#fdfdfb'], [[[0, -330], [-500, 170], [0, 170]], lit], [[[0, -330], [500, 170], [0, 170]], dim]]);
    fold(-1.6, f2, f3, [[[[0, -330], [-500, 170], [0, 170]], lit], [[[0, -330], [500, 170], [0, 170]], dim], [[[-500, 170], [500, 170], [348, 18], [-348, 18]], pale]]);
    fold(2, f3, boat, [[[[0, -350], [-350, 0], [0, 350]], lit], [[[0, -350], [350, 0], [0, 350]], dim], [[[-350, 0], [0, -6], [0, 350]], pale]]);
    appear(s, B, boat); s.sfx('pop-low', boat, { gain: -7 }); s.tl.to(B, { keyframes: { rotation: [-6, 5, -3, 1, 0], easeEach: 'none' }, duration: 5 * TICK, ease: 'none' }, boat);
    // asked again and again, or left alone as soon as it is known
    cut(s, some, ONE); name(0, some, that); for (let k = 0; k < 3; k++) s.sfx('paper-flip', pass(k, 0), { gain: -12, rate: 1.1 });
    cut(s, others, TWO); name(1, others, that); for (let k = 0; k < 3; k++) s.sfx('paper-flip', turn(k, 0), { gain: -10 - k * 3, rate: 1.1 });
    // the whole table: who knows how many
    const ALL = { x: 1030, y: 610, zoom: 0.82 }, serve = (html, i, at, until, how = {}) => dish(s, fig(html), { x: 1500, y: 304 + i * 600, size: 0.42, px: 206, parent: F, z: 12, at, until, from: 'right', ...how }), side = (at, until) => NAMES.map((n, i) => label(s, n, { x: 1290, y: i * 600 - 8, size: 54, parent: F, z: 13, at, until, sfx: null, from: 'cut' }));
    cut(s, that, ALL); side(that, first); [0, 1].forEach(i => { const u = that + (2 + 3 * i) * TICK; come(s, serve('40', i, u, first, { sfx: null }).text, all, { from: 'pop', sfx: i ? null : 'pop-low', gain: -8 }); s.sfx('china', u + 0.46, { gain: -9 - 3 * i }); });
    WEEK.slice(0, 7).forEach(([d, n, m], i) => { const y = [120, 560, 330, 700, 60, 480, 250][i], u = later + i * TICK, q = calendar(s, { x: -700, y, w: 380, h: 470, days: [[d, n, m]], parent: F, z: 20 + i }); q.dataset.lint = 'off'; [...q.children].slice(0, 3).forEach(z => z.remove()); appear(s, q, u); s.tl.to(q, { keyframes: { x: [440, 960, 1520, 2100, 2760, 3400], y: [-50, -90, -80, -30, 50, 120], rotation: [-14, 6, 24, 48, 70, 96], easeEach: 'none' }, duration: 6 * TICK, ease: 'none' }, u); gone(s, q, Math.min(u + 6 * TICK, first)); if (i % 3 === 0) s.sfx('paper-tear', u, { gain: -10 }); });
    cut(s, first, ONE); name(0, first, rest); s.sfx('paper-slide', off32, { gain: -5 }); count(fig(32) + ' <small>of 40</small>', 0, t32, rest);
    cut(s, rest, TWO); name(1, rest, what); s.sfx('paper-slide', off14, { gain: -3 }); count(fig(14) + ' <small>of 40</small>', 1, t14, what);
    cut(s, what, ALL); side(what, so); serve('32', 0, what, undefined, { from: 'cut', sfx: null }); serve('14', 1, what, undefined, { from: 'cut', sfx: null });
    const tags = [0, 1].map(i => { const c = sheet(s, { x: 1746, y: 136 + i * 600, w: 336, h: 330, rot: i ? 1.6 : -1.4, parent: F, z: 14, html: `<div style="position:absolute;left:0;right:0;top:24px;text-align:center;font:600 50px/1 'Schibsted Grotesk';color:#3d4b74">expected</div>`, at: K(s.at('both of them')) + i * 2 * TICK, from: 'right', dist: 700, dur: 0.34, sfx: null }); write(s, c, 'about', { base: 194, x: 56, size: 74, at: half, dur: 0.34, pencil: !i, sfx: i ? null : 'pencil' }); write(s, c, 'half', { base: 288, x: 96, size: 74, at: half + 0.36, dur: 0.3, pencil: !i, sfx: null }); return c; });
    for (const y of [240, 840]) mark(s, F, 'under', { x: -4, y: y - 26, w: 1208, h: 26 }, half + 0.3, { width: 11, dur: 0.3, sfx: null, seed: y }); for (const c of tags) hop(s, c, s.at('difference'), { by: 0.05, sfx: null }); credit(s, STUDY + '. 80 percent; the others 36 and 33 percent.', what, { until: so }); credit(s, STUDY, exp + 0.5, { until: what });

    // cover the answers, and ask
    const G = shot(s, so, next), H2 = known(s, { x: 480, y: 170, parent: G, have: [0, 1, 2, 3] }), Q = question(s, { x: 372, y: 292, rot: 0.8, parent: G, written: true, z: 5 }); cut(s, so, { x: 960, y: 470, zoom: 1.3 }); come(s, Q, test, { from: 'down', dist: 1300, dur: 0.42, sfx: 'paper-slide', gain: -4 }); for (const r of H2.rows) gone(s, r, test + 6 * TICK);
    // the day on which to ask again
    const N = shot(s, next, loud), S = calendar(s, { x: 580, y: 30, w: 760, h: 950, days: [WEEK[7]], rot: 1.4, parent: N, z: 4 }); cut(s, next); mark(s, S, 'ring', { x: 117, y: 231, w: 529, h: 448 }, s.at('a week', { n: 3 }), { width: 20, dur: 0.5, pad: 35, gain: -3, color: '#1e3c8c' });
    // the question alone; then the whole table, and the phone that isn't needed
    const Z = shot(s, loud, null); card(s, { x: 480, y: 170, w: 960, h: 560, rot: HEAD.rot, head: 'In my head', gap: 100, top: 120, rules: 4, parent: Z }); const Q2 = question(s, { x: 372, y: 292, rot: 0.8, parent: Z, written: true, z: 5 }), S2 = calendar(s, { x: 1680, y: 116, w: 560, h: 700, days: [WEEK[7]], rot: 1.4, parent: Z, z: 4 }); scribble(s, S2, 'ring', { x: 86, y: 170, w: 390, h: 330 }, 0, { width: 15, pad: 26, dur: 0.01, sfx: null, color: '#1e3c8c' });
    cut(s, loud, { x: 962, y: 664, zoom: 1.5 }); hop(s, Q2, s.at('out loud'), { by: 0.04, sfx: null }); cut(s, part, { x: 1290, y: 494, zoom: 0.98 });
    const p = phone(s, { x: 760, y: 1760, size: 1.4, rot: -9, px: 40, parent: Z, z: 9 }); p.view.style.background = '#fff'; [0, 1, 2].forEach(i => div(`position:absolute;left:${p.w / 2 - 76 + i * 58}px;top:${p.h * 0.2}px;width:36px;height:36px;border-radius:50%;background:#8b98bb`, p.view)); appear(s, p, part); gone(s, p, cant + 0.6); s.tl.to(p, { y: -880, duration: 0.42, ease: 'out' }, part); s.sfx('paper-slide', part, { gain: -8 }); hop(s, p, s.at('the AI'), { by: 0.03, sfx: null }); s.tl.to(p, { y: 0, rotation: -16, duration: 0.42, ease: 'in' }, K(cant + 0.1)); s.sfx('paper-slide', cant + 0.1, { gain: -6 });
  },

  // ================================================================ open
  open(s) {
    s.musicStop(0.05, { fade: 0.2 }); s.music('warm', 'Reading that', { gain: -15, fade: 0.6 });
    const none = K(s.at('No options')), owe = K(s.arrive('The first one')), pic = K(s.arrive('Picture')), dark = K(s.at('half lit')), whyIt = K(s.at('Why does')), look = K(s.at('Look at')), most = s.on('light', { edge: 'end' }), now = K(s.at('Now put')), side = K(s.at('December side')), turn2 = K(s.on('side', { edge: 'end' }) + 0.02), end2 = K(s.on('dark', { edge: 'end' }) - 0.05), read2 = K(s.at('Reading that')), took = K(s.at('This took')), seen = K(s.at("you've watched"));
    // the line to write, and the options go
    const A = shot(s, 0, owe), L = card(s, { x: 180, y: 84, w: 1560, h: 510, head: 'At the end', gap: 132, top: 134, rules: 2, rot: -0.6, parent: A, z: 5 }); cut(s, 0); write(s, L, 'Now ask me five open questions,', { row: 0, size: 86, x: 64, at: 'Now ask', until: 'questions' }); write(s, L, 'one at a time. No options.', { row: 1, size: 86, x: 64, at: 'one at a time', until: 'options' });
    'ABCD'.split('').forEach((c, i) => { const e = sheet(s, { x: [150, 1010, 210, 1060][i], y: [650, 664, 798, 806][i], w: [700, 640, 760, 560][i], h: 118, rot: [-1.2, 0.9, -0.5, 1.3][i], parent: A, z: 3, html: `<b style="position:absolute;left:36px;top:14px;font:400 84px/1.05 'Young Serif';color:#1e3c8c">${c}</b><i style="position:absolute;left:138px;top:50px;width:${[470, 400, 560, 330][i]}px;height:20px;background:#b9c6e2"></i>` }); leave(s, e, none + [1, 0, 3, 2][i] * 1.5 * TICK, { to: i % 2 ? 'right' : 'left', dist: 1500, dur: 0.34, sfx: i ? null : 'paper-slide', gain: -6 }); });
    // the debt
    const B = shot(s, owe, pic), two = twoDays(s, B, { note: 0 }); cut(s, owe, WIDE); two.one.remove(); s.camTo({ x: 1985, y: 590, zoom: 1.86 }, owe + 0.55, 1.35, 'inout'); hop(s, two.note, s.at('owe you'), { by: 0.06, sfx: null }); credit(s, NAVY, owe, { until: pic });
    // the question, letter for letter; what it asks you to picture happens
    const ai = TALK.turns.at(-1).ai.replace(/\n+/g, ' ').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'), C1 = shot(s, pic, dark, 'side', { edge: 480 }), C2 = shot(s, dark, look, 'side dusk', { edge: 480 }), place = { x: 1205, y: 940, size: 1.3 }, bulb = { x: 1764, y: 930, size: 1.2 }; cut(s, pic);
    lamp(s, { ...bulb, on: false, parent: C1, z: 5 }); const o1 = stand(s, 'day', { ...place, parent: C1, z: 6 }); light(s, C2, { ...bulb, h: 440, r: 1500 }); lamp(s, { ...bulb, on: true, parent: C2, z: 5 }); const o2 = stand(s, 'june', { ...place, parent: C2, z: 6 }), slow = [[pic, -70], [look, -70 + 40 * (look - pic)]]; o1.turn(slow); o2.turn(slow); s.sfx('switch', dark, { gain: -2 });
    const paper = feed(s, s.world, ai, { x: 66, w: 960, size: 66, edge: 480, from: 'Picture', until: 'daylight', end: s.on('daylight', { edge: 'end' }) + 0.45, dim: dark }).box; appear(s, paper, pic); gone(s, paper, look); screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026', { at: pic, until: look }); cut(s, whyIt, { x: 546, y: 318, zoom: 1.7 }); cut(s, K(s.on('daylight', { edge: 'end' }) + 0.1));      // close to read what it asks; and back to the orange, for the time to think
    // June: most of the turn
    const J = shot(s, look, now, 'side dusk', { edge: 500 }), zoomIn = { r: 1900, h: 600 }; light(s, J, { x: 1690, y: 1030, ...zoomIn }); lamp(s, { x: 1690, y: 1030, size: 1.55, parent: J, z: 5 }); const oj = stand(s, 'june', { x: 590, y: 1136, size: 1.907, parent: J, z: 6 }), a1 = K(s.on('pin', { edge: 'end' })) + TICK, tj = oneTurn(s, oj, { from: -90, a: a1, b: K(most) - 0.05, sun: SUN.june, total: D.june }); runner(s, J, { x: 96, y: 832, sq: 72, sun: SUN.june, hour: tj.hour, night: false, z: 12 }); clock(s, J, 'June', tj.light, { cx: 250, cy: 352 }); flag(s, oj, 'london', 'London', { at: K(s.at('blue pin')), until: a1, dx: -74, dy: 2, size: 60 });
    // the other side of the lamp
    const X = shot(s, now, turn2, 'side dusk', { edge: 390 }), lx = { x: 960, y: 786 }; light(s, X, { ...lx, h: 420, r: 1700 }); lamp(s, { ...lx, size: 1.15, parent: X, z: 100 }); orbit(s, { ...lx, a: 600, size: 1.05, path: [[now + 0.25, 0.5], [side + 0.1, 1]], parent: X }); s.sfx('whoosh-soft', (now + side) / 2 + 0.2, { gain: -9 }); label(s, 'June', { cx: 300, cy: 872, size: 66, parent: X, z: 300 }); label(s, 'December', { cx: 1560, cy: 872, size: 66, parent: X, z: 300, at: side + 0.15, sfx: null });
    // December: the same turn
    const Y = shot(s, turn2, read2, 'side dusk', { edge: 500 }); light(s, Y, { x: 230, y: 1030, ...zoomIn }); lamp(s, { x: 230, y: 1030, size: 1.55, parent: Y, z: 5 }); const od = stand(s, 'december', { x: 742, y: 1136, size: 1.907, parent: Y, z: 6 }), td = oneTurn(s, od, { from: 90, a: turn2 + 2 * TICK, b: end2, sun: SUN.december, total: D.december }); runner(s, Y, { x: 96, y: 832, sq: 72, sun: SUN.december, hour: td.hour, night: false, z: 12 }); clock(s, Y, 'December', td.light, { cx: 1668, cy: 352 });
    credit(s, NAVY, look + 0.4, { until: read2 });
    // two words on a card
    const E = shot(s, read2, took), H = known(s, { struck: false, sure: false, parent: E, have: [2, 3] }); cut(s, read2, { x: 830, y: 742, zoom: 2.9 }); mark(s, H, 'under', H.rows[3], s.at('two seconds'), { width: 8, dur: 0.42 });
    // or this
    const Z = shot(s, took, null, 'side dusk', { edge: 470 }); cut(s, took); light(s, Z, { x: 960, y: 850, h: 420, r: 1900 }); lamp(s, { x: 960, y: 850, size: 1.16, parent: Z, z: 5 });
    for (const [which, x, from, sun, total, name] of [['june', 262, -90, SUN.june, D.june, 'June'], ['december', 1262, 90, SUN.december, D.december, 'December']]) { const o = stand(s, which, { x, y: 906, size: 1.36, parent: Z, z: 6 }); o.turn([[took, from + 100], [took + 4.2, from + 460]]); ring(s, o, from); const l = which === 'june' ? 62 : 1042; runner(s, Z, { x: l, y: 852, sq: 34, sun, hour: () => 24, night: false, z: 12 }); label(s, `${fig(total)} <small>hours in ${name}</small>`, { cx: l + 408, cy: 772, size: 82, parent: Z, z: 14 }); }
    const wall = div('position:absolute;left:560px;top:-200px;width:800px;height:670px;overflow:hidden;z-index:1', Z), N = why(s, wall, { x: 220, y: 252, size: 0.8, rot: -3 }); s.tl.to(N.pin, { keyframes: { y: [-26, -150, -420], x: [6, 40, 90], easeEach: 'none' }, duration: 3 * TICK, ease: 'none' }, seen); gone(s, N.pin, seen + 3 * TICK); s.sfx('cork', seen, { gain: -5 });
    s.tl.to(N, { keyframes: { y: [6, 40, 130, 270, 460], rotation: [-3, 7, -6, 9, 12], easeEach: 'none' }, duration: 5 * TICK, ease: 'none' }, seen + 2 * TICK); gone(s, N, seen + 7 * TICK); s.sfx('paper-slide', seen + 2 * TICK, { gain: -5 }); credit(s, NAVY, took);
  },
};
