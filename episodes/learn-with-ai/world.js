// The kitchen table: the world of this film. A blue and white checked cloth from above, and real things on it that move by themselves, twelve pictures a second, like stop motion.
//
//   import { kitchen, shot, prop, card, write, scribble, label, slip, dish, timer, calendar, phone, patch, lamp, light, stand, orbit, roll, come, slide, SQ } from './world.js';
//   export default kitchen({ scenes: {
//     ask(s) {
//       const A = shot(s, 0, 'and then');                        // the cloth from above, from the start of the scene until the words "and then"
//       const o = prop(s, 'plate', { x: 960, y: 540, parent: A, at: 0.2, from: 'up' });
//       const B = shot(s, 'and then', null, 'side dusk');        // a hard cut: the table from the side, the room light is off
//     } } });
//
// THE RULES OF THIS LOOK
//  1. One square of the cloth is 120 x 120 px (SQ) at zoom 1. The frame is 16 x 9 squares, and their edges lie on multiples of 120. The squares are the ruler of every chart: say what one square stands for.
//  2. Words never stand on the bare cloth. They are written on a card, printed on a slip or a label, or served on a plate. Everything has a shadow that falls to the lower right.
//  3. Ink blue is what the learner thinks and writes (handwriting). Orange is the one thing to look at. The AI's words are printed on white paper in the plain face. No other loud colour. Never a dark room outside the lamp scenes.
//  4. Nobody has hands here. Things slide, roll, hop, drop and turn by themselves, in steps. The clock of this world ticks twelve times a second (FPS); only the camera moves smoothly. So: no fades, no blur, no glow that breathes.
//     A thing that comes in takes 0.3 to 0.7 s and then lies perfectly still.
//  5. A turned thing takes its shadow along, so turn pictures of props by 20 degrees at most. Papers may lie a little crooked (rot 0.6 to 3); a paper that is read lies within 1.5 degrees.
//
// All x and y are pixels of the frame at zoom 1. A prop stands with its own origin at x, y (props.json says where that is); a card or a slip has its upper left corner there.
import { gsap } from 'gsap';
import { svg, clamp, noise, syncWords, box } from 'kit';

export const SQ = 120, UNIT = 173, FPS = 12, DEEP = 0.309017, TALL = 0.951057;            // UNIT: the radius of an orange at size 1. DEEP, TALL: how long a pixel of depth and of height is, seen from the side
export const HERE = new URL('./assets/', import.meta.url).pathname, read = async f => (await fetch(HERE + f)).json();
export const PROPS = await read('props/props.json'), ORANGE = await read('orange/orange.json');
const rad = a => a * Math.PI / 180;
export const div = (css, parent, cls = '', html = '') => { const e = document.createElement('div'); if (cls) e.className = cls; e.style.cssText = css; e.innerHTML = html; parent?.appendChild(e); return e; };
const steps = dur => Math.max(2, Math.round(dur * FPS)), span = (s, a, b) => [a === 0 || a == null ? -1 : s.at(a), b == null ? 1e9 : s.at(b)];
export const put = (e, k, v) => { const c = e._k ??= {}; if (c[k] !== v) { c[k] = v; e.style[k] = v; } };                    // write a style only when it changes: a still moment costs nothing to render

// ------------------------------------------------------------------ the clock and the camera
/** Wraps the scenes of the film: things move in steps, the camera glides. */
export const kitchen = ({ scenes, ...rest }) => ({ theme: 'kitchen', transition: 'cut', ...rest, scenes: Object.fromEntries(Object.entries(scenes).map(([id, fn]) => [id, (s, ep) => { stopMotion(s); return fn(s, ep); }])) });

function stopMotion(s) {
  s.camTl?.kill(); const cam = s.camTl = gsap.timeline({ paused: true }), jumps = []; let first = true;
  // A jump waits for the next of the twelve pictures, because a new shot does too; otherwise the new camera sees the old shot for a moment. A glide that starts with the jump waits as well.
  s.camTo = (to, at = 0, dur = 1.2, ease = 'inout') => {
    let t = Math.max(0, s.at(at)); if (!dur && t < 1e-3) { Object.assign(s.cam, to); return s; }
    if (!dur) { const q = (Math.ceil((t - 1e-4) * FPS) - 9e-4) / FPS; jumps.push([t, q]); cam.set(s.cam, to, q); return s; }
    for (const [a, q] of jumps) if (t > a - 1e-3 && t < q) { dur = Math.max(0.05, dur - (q - t)); t = q; }
    cam.to(s.cam, { ...to, duration: dur, ease }, t); return s;
  };
  s.apply = tAbs => {
    const t = Math.max(0, tAbs - s.start), q = Math.floor(t * FPS + 1e-3) / FPS; if (first) { first = false; cam.time(cam.duration(), false); }
    s.tl.time(q || 1e-6, false); cam.time(t, false);
    const c = s.cam, d = s.driftV, z = c.zoom * d.z, steady = s.camMoves?.some(([p, r]) => t > p && t < r) ? 0.03 : 0;
    put(s.world, 'transform', `translate(${s.W / 2}px,${s.H / 2}px) rotate(${c.rot + steady}deg) scale(${z}) translate(${-(c.x + d.x)}px,${-(c.y + d.y)}px)`);
    s.t = q; for (const f of s.frameFns) f(q, tAbs - s.start);
  };
}
/** The camera jumps, on a hard cut. Without x, y, zoom: back to the whole frame. */
export const cut = (s, at, { x = s.W / 2, y = s.H / 2, zoom = 1, rot = 0 } = {}) => s.camTo({ x, y, zoom, rot }, at, 0);

// ------------------------------------------------------------------ the set
export const tile = (name, x, y, w, h, tw, th) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url(${HERE}cloth/${name}.webp) ${-x}px ${-y}px/${tw}px ${th}px`;
/** One shot: a piece of set that is there between two moments (0 = from the start; nothing = to the end). Give it to everything as `parent`. The change is a hard cut.
 *  kind: 'top' the cloth from above | 'top dusk' the same with the light off | 'side' the table from the side, tiles behind it | 'side dusk' | 'bare' nothing at all.
 *  edge: side only, the y at which the table ends and the wall begins. A thing that stands nearer to us has a larger y; give it a larger z too. */
export function shot(s, a, b, kind = 'top', { edge = 470, creases = true } = {}) {
  const [t0, t1] = span(s, a, b), [view, dusk] = kind.split(' '), D = dusk ? '-dusk' : '', e = div('position:absolute;inset:0', s.world); Object.assign(e, { view, dusk: !!dusk, edge, t0, t1 });
  if (view === 'top') { div(tile('top' + D, -1920, -1440, 5760, 3960, 960, 960), e); s.img(`${HERE}cloth/top${D}.webp`); if (creases && !dusk) { div(`position:absolute;left:-480px;top:-360px;width:2880px;height:1800px;background:url(${HERE}cloth/creases.webp) 0 0/100% 100%`, e); s.img(`${HERE}cloth/creases.webp`); } }
  if (view === 'side') {
    div(tile('wall' + D, -960, edge - 960, 3840, 960, 1920, 960).replace(/ [-\d.]+px [-\d.]+px\//, ' 0 0/'), e); div(tile('side' + D, -960, edge, 3840, 1200, 960, 960 * DEEP).replace(/ [-\d.]+px [-\d.]+px\//, ' 0 0/'), e); s.img(`${HERE}cloth/wall${D}.webp`); s.img(`${HERE}cloth/side${D}.webp`);
    div(`position:absolute;left:-960px;top:${edge - 5}px;width:3840px;height:7px;background:${dusk ? 'rgba(12,18,48,.55)' : 'rgba(60,84,136,.34)'}`, e); div(`position:absolute;left:-960px;top:${edge - 46}px;width:3840px;height:42px;background:linear-gradient(transparent,${dusk ? 'rgba(12,18,48,.30)' : 'rgba(60,84,136,.13)'})`, e);
  }
  let on = null; s.onFrame(t => { const q = t >= t0 - 1e-4 && t < t1 - 1e-4; if (q !== on) { on = q; e.style.visibility = q ? 'visible' : 'hidden'; } }); return e;
}
/** Lamp light in a 'side dusk' shot: a warm pool on the wall and on the cloth round (x, y). y is the foot of the lamp, h how high the bulb hangs above it, r how far the light reaches. Call it before the things are put in. at: when the lamp is switched on. */
export function light(s, parent, { x, y, h = 380, r = 1050, at } = {}) {
  const { edge } = parent, mask = m => `;-webkit-mask-image:${m};mask-image:${m}`, wall = div(tile('wall-lit', -960, edge - 960, 3840, 955, 1920, 960).replace(/ [-\d.]+px [-\d.]+px\//, ' 0 0/') + mask(`radial-gradient(${r * 0.8}px ${r * 0.72}px at ${x + 960}px ${y - h - edge + 960}px,rgba(0,0,0,.80),rgba(0,0,0,.50) 26%,rgba(0,0,0,.20) 58%,transparent)`), parent);
  const floor = div(tile('side-lit', -960, edge, 3840, 1200, 960, 960 * DEEP).replace(/ [-\d.]+px [-\d.]+px\//, ' 0 0/') + mask(`radial-gradient(${r}px ${r * DEEP * 1.25}px at ${x + 960}px ${y - edge}px,#000,rgba(0,0,0,.80) 28%,rgba(0,0,0,.36) 62%,transparent)`), parent); s.img(`${HERE}cloth/wall-lit.webp`); s.img(`${HERE}cloth/side-lit.webp`);
  if (at !== undefined) for (const e of [wall, floor]) appear(s, e, at); return { wall, floor };
}
/** Torch light on the cloth in a 'top' or 'top dusk' shot: a lit patch whose squares can be counted. x, y, w, h in px, so 2 squares by 2 is w: 240, h: 240. Its left edge stays where it is: patch.to(w, at, dur) stretches it to the right. */
export function patch(s, parent, { x, y, w, h, at }) {
  const e = div(tile('top-lit', x, y, w, h, 960, 960) + ';box-shadow:0 0 0 3px rgba(255,244,214,.9),0 0 46px 10px rgba(255,214,130,.42)', parent); s.img(`${HERE}cloth/top-lit.webp`); if (at !== undefined) appear(s, e, at);
  e.to = (W, t, dur = 1.6, ease = 'inout') => { s.tl.to(e, { width: W, duration: dur, ease }, s.at(t)); return e; }; return e;
}

// ------------------------------------------------------------------ how things move
// The next of the twelve pictures after t, a hair early: so a thing changes in the same picture as the cut that stands on the same word.
const tick = t => (Math.ceil((t - 1e-4) * FPS) - 0.03) / FPS;
const appear = (s, e, at, until) => { const t = s.at(at); if (t > 0.003) s.tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, tick(t)); if (until !== undefined) gone(s, e, until); return e; };
export { appear };
/** Something is gone from one picture to the next. */
export const gone = (s, e, at) => { s.tl.to(e, { autoAlpha: 0, duration: 0.001 }, Math.max(0, tick(s.at(at)))); return e; };
const shiver = (a, b, n, amp, seed) => Array.from({ length: n }, (_, i) => +(a + (b - a) * (i + 1) / n + (i === n - 1 ? 0 : (noise(i + 1, seed) - 0.5) * 2 * amp)).toFixed(2));      // the small wrong turns between two photographs
/** A thing comes onto the table. from: 'left' 'right' 'up' 'down' slide in from outside | 'drop' lands from above | 'pop' is simply there, with a little hop | 'cut' there from one picture to the next. dist: how far it slides. sfx: a sound, or null. */
export function come(s, e, at, { from = 'drop', dist = 1500, dur, turn = 7, sfx, gain = -7 } = {}) {
  const t = Math.max(0.002, s.at(at)), r = e._r ??= 0, side = { left: [-dist, 0], right: [dist, 0], up: [0, -dist * 0.75], down: [0, dist * 0.75] }[from]; appear(s, e, t);
  if (side) { const d = dur ?? 0.6, seed = t * 7.3 + side[0] + side[1] * 0.3; s.tl.from(e, { x: `+=${side[0]}`, y: `+=${side[1]}`, duration: d, ease: 'out' }, t); s.tl.fromTo(e, { rotation: r + turn * (noise(seed) > 0.5 ? 1 : -1) }, { keyframes: { rotation: shiver(r + turn * (noise(seed) > 0.5 ? 1 : -1), r, steps(d), 0.7, seed), easeEach: 'none' }, duration: d, ease: 'none' }, t); }
  if (from === 'drop') s.tl.fromTo(e, { scale: 1.34, rotation: r - turn * 0.5 }, { keyframes: { scale: [1.14, 0.985, 1], rotation: [r + turn * 0.16, r - 0.4, r], easeEach: 'none' }, duration: 3 / FPS, ease: 'none' }, t);
  if (from === 'pop') s.tl.fromTo(e, { scale: 0.72 }, { keyframes: { scale: [1.07, 0.985, 1], easeEach: 'none' }, duration: 3 / FPS, ease: 'none' }, t);
  if (sfx !== null) { const n = sfx ?? { drop: 'thump', pop: 'pop-low', cut: null }[from] ?? 'paper-slide'; if (n) s.sfx(n, from === 'drop' ? t + 2 / FPS : t, { gain }); } return e;
}
/** Move a thing that lies on the table. to: { x, y } in frame pixels (where its x, y shall be), rot in degrees, size as a factor. boil: how much it trembles on the way. */
export function slide(s, e, to, at, { dur = 0.6, ease = 'std', boil = 1, sfx = 'paper-slide', gain = -9 } = {}) {
  const t = s.at(at), v = { duration: dur, ease }; if (to.x !== undefined) v.x = to.x - (e._x ?? 0); if (to.y !== undefined) v.y = to.y - (e._y ?? 0); if (to.size !== undefined) v.scale = to.size; s.tl.to(e, v, t);
  const r0 = e._r ?? 0, r1 = to.rot ?? r0; s.tl.to(e, { keyframes: { rotation: shiver(r0, r1, steps(dur), 0.7 * boil, t * 3.1 + r1), easeEach: 'none' }, duration: dur, ease: 'none' }, t); e._r = r1; if (sfx) s.sfx(sfx, t, { gain }); return e;
}
/** Push a thing off the table. */
export const leave = (s, e, at, { to = 'left', dist = 2100, dur = 0.5, sfx = 'paper-slide', gain = -9 } = {}) => { const d = { left: [-dist, 0], right: [dist, 0], up: [0, -dist * 0.7], down: [0, dist * 0.7] }[to], t = s.at(at); s.tl.to(e, { x: `+=${d[0]}`, y: `+=${d[1]}`, rotation: `+=${(noise(t) - 0.5) * 16}`, duration: dur, ease: 'in' }, t); gone(s, e, t + dur + 0.02); if (sfx) s.sfx(sfx, t, { gain }); return e; };
/** A small hop on the spot: "this one". */
export const hop = (s, e, at, { by = 0.07, sfx = 'pop-low', gain = -9 } = {}) => { const t = s.at(at), r = e._r ?? 0; s.tl.to(e, { keyframes: { scale: [1 + by, 1 + by * 0.6, 1 - by * 0.15, 1], rotation: [r - 1.6, r + 1.1, r - 0.3, r], easeEach: 'none' }, duration: 4 / FPS, ease: 'none' }, t); if (sfx) s.sfx(sfx, t, { gain }); return e; };

const holder = (s, x, y, parent, z, cls = '') => { const e = div(`position:absolute;left:${x}px;top:${y}px;${z === undefined ? '' : `z-index:${z};`}`, parent || s.world, cls); e._x = x; e._y = y; e._r = 0; return e; };
const turned = (e, rot) => { if (rot) { gsap.set(e, { rotation: rot }); e._r = rot; } return e; };
const picture = (s, host, src, d, o, k) => { const im = new Image(); im.src = src; im.style.cssText = `position:absolute;left:${-o[0] * k}px;top:${-o[1] * k}px;width:${d.fw * k}px;height:${d.fh * k}px;max-width:none`; s.load(im.decode().catch(() => s.fail('image failed to load: ' + src))); host.appendChild(im); return im; };

// ------------------------------------------------------------------ things
/** A thing from assets/props (built in 3D: studio/blender/table.py). size 1 is its natural size beside an orange of radius 173 px. e.spot('label') gives the rectangle of a slot, a screen or an anchor, in px from the thing's own x, y. e.k = px per unit. */
export function prop(s, name, { x = 960, y = 540, size = 1, rot = 0, parent, z, at, until, ...how } = {}) {
  const d = PROPS[name], e = holder(s, x, y, parent, z); if (!d) { s.fail(`prop: there is no "${name}" in assets/props`); return e; }
  const k = UNIT / d.R * size; e.k = UNIT * size; e.d = d; e.f = k; e.im = d.n ? strip(s, e, HERE + 'props/' + d.src, d, d.origin, k) : picture(s, e, HERE + 'props/' + d.src, d, d.origin, k);
  e.spot = n => { const q = n === 'screen' ? d.screen : n === 'anchor' ? [d.anchor] : d.slots?.[n]; if (!q) { s.fail(`"${name}" has no spot "${n}": ${Object.keys(d.slots || {})}`); return { x: 0, y: 0, w: 1, h: 1 }; } const X = q.map(p => (p[0] - d.origin[0]) * k), Y = q.map(p => (p[1] - d.origin[1]) * k), l = Math.min(...X), t = Math.min(...Y); return { x: l, y: t, w: Math.max(...X) - l, h: Math.max(...Y) - t }; };
  turned(e, rot); if (at !== undefined) come(s, e, at, how); if (until !== undefined) gone(s, e, until); return e;
}
/** One frame of a sheet of frames: strip.go(n). */
function strip(s, host, src, d, o, k) {
  const e = div(`position:absolute;left:${-o[0] * k}px;top:${-o[1] * k}px;width:${d.fw * k}px;height:${d.fh * k}px;overflow:hidden`, host), im = new Image(); im.src = src; im.style.cssText = `position:absolute;left:0;top:0;width:${d.fw * d.cols * k}px;height:${d.fh * d.rows * k}px;max-width:none`; s.load(im.decode().catch(() => s.fail('image failed to load: ' + src))); e.appendChild(im);
  e.go = n => { const i = ((Math.round(n) % d.n) + d.n) % d.n; put(im, 'transform', `translate(${-(i % d.cols) * d.fw * k}px,${-Math.floor(i / d.cols) * d.fh * k}px)`); }; e.go(0); return e;
}
/** The orange rolls along a straight line to the right or to the left and turns exactly as far as it travels. path: [[at, x], [at, x], ...]; between two points it slows down like a thing on cloth. Returns the thing; e.x(t) says where it is. */
export function roll(s, path, { y = 540, size = 1, parent, z, sfx = 'roll', gain = -6 } = {}) {
  const P = path.map(([a, x]) => [s.at(a), x]), e = holder(s, 0, y, parent, z), sh = prop(s, 'orange-shadow', { x: 0, y: 0, size, parent: e }), o = prop(s, 'orange-roll', { x: 0, y: 0, size, parent: e }), n = PROPS['orange-roll']?.n ?? 24, r = UNIT * size, ez = p => 1 - (1 - p) ** 2.4;
  e.x = t => { let v = P[0][1]; for (let i = 1; i < P.length; i++) { const [a, p] = P[i - 1], [b, q] = P[i]; if (t < a) break; v = p + (q - p) * ez(clamp((t - a) / (b - a))); } return v; };
  s.onFrame(t => { const x = e.x(t); put(e, 'transform', `translate(${x.toFixed(1)}px,0px)`); o.im.go?.(x / r / (2 * Math.PI) * n); }); if (sfx) P.slice(1).forEach(([, x], i) => x !== P[i][1] && s.sfx(sfx, P[i][0], { gain })); return e;
}

// ------------------------------------------------------------------ paper
/** A recipe card with a red line and blue rules. x, y: its upper left corner. head: a printed heading. e.base(i) = the y of rule i (0 is the first); write() puts handwriting on it. */
export function card(s, { x, y, w = 1200, h = 720, rot = 0, head = '', gap = 96, top = head ? 130 : 100, rules, parent, z, at, until, ...how } = {}) {
  const e = holder(s, x, y, parent, z, 'k-card'); e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.transformOrigin = '50% 50%'; div(`height:${top}px`, e, 'head', head); e.gap = gap; e.top = top; e.base = i => top + gap * (i + 1); const n = rules ?? Math.floor((h - top - 14) / gap); for (let i = 0; i < n; i++) div(`top:${e.base(i)}px`, e, 'rule');
  turned(e, rot); if (at !== undefined) come(s, e, at, how); if (until !== undefined) gone(s, e, until); return e;
}
/** A plain sheet of paper, for a list, a title, a page of notes. */
export function sheet(s, { x, y, w, h, rot = 0, html = '', css = '', parent, z, at, until, ...how } = {}) { const e = holder(s, x, y, parent, z, 'k-paper'); e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.cssText += css; e.innerHTML = html; turned(e, rot); if (at !== undefined) come(s, e, at, how); if (until !== undefined) gone(s, e, until); return e; }

/** Handwriting on a card (or on any paper): word by word, with a pencil that writes it. html: the words; put <u>…</u> round words you want to find again (row.word('text')).
 *  row: which rule of the card, or base: the y of the line it stands on. When: `at` a spoken phrase: every word appears as it is said (the words have to be the same). Or dur: that many seconds from `at`, whatever is said.
 *  Returns the row element: row.word('closer') = the element of that word, row.t0 and row.t1 = when the writing starts and ends. */
export function write(s, host, html, { row = 0, base, x = 64, size = 56, color, at = 0, until, dur, pencil = true, sfx = 'pencil', gain = -10 } = {}) {
  const e = div(`left:${x}px;top:0;font-size:${size}px;line-height:${Math.round(size * 1.7)}px;${color ? `color:${color};` : ''}`, host, 'k-row'), t = document.createElement('template'); t.innerHTML = html; const words = [];
  const eat = (node, tag) => { for (const c of [...node.childNodes]) if (c.nodeType === 3) c.data.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) e.append(' '); else { const i = document.createElement('i'); i.textContent = w; if (tag) i.className = tag; e.append(i); words.push(i); } }); else eat(c, c.nodeName.toLowerCase()); };
  eat(t.content); const probe = div('display:inline-block;width:0;height:0', e), y = base ?? host.base?.(row) ?? 100; e.style.top = `${y - size * 0.16 - probe.offsetTop - probe.offsetHeight}px`; probe.remove();
  e.word = w => words.find(i => i.textContent.replace(/[^\w']/g, '').toLowerCase() === w.toLowerCase()) ?? words[0]; e.words = words; e.host = host;
  const n = words.map(w => w.textContent.length + 1), sum = n.reduce((a, b) => a + b, 0); let T;
  if (s.ep.timing.still) T = words.map(() => [0, 0.01]); else if (dur < 1 / FPS) T = words.map(() => [s.at(at), 1e-3]); else if (dur !== undefined) { let u = s.at(at); T = n.map(k => { const d = dur * k / sum, r = [u, d * 0.86]; u += d; return r; }); }
  else { const p = syncWords(s, words, at, until).map(([, v]) => Math.max(0, v - 0.1)); T = p.map((v, i) => [v, Math.min(0.09 * n[i], (p[i + 1] ?? v + 0.5) - v, 0.62)]); }
  e.t0 = T[0][0]; e.t1 = T.at(-1)[0] + T.at(-1)[1]; if (sfx) { let last = -9; for (const [a, d] of T) if (a - last > 0.42) { s.sfx(sfx, a, { gain }); last = a + d; } }
  const pen = pencil ? prop(s, 'pencil-top', { x: 0, y: 0, size: 0.95, parent: host, z: 30 }) : null, crew = host._writers ??= []; crew.push(e); let B;
  s.after(() => { B = words.map(i => [e.offsetLeft + i.offsetLeft, i.offsetWidth]); });
  s.onFrame(u => {
    words.forEach((i, k) => { const p = clamp((u - T[k][0] + 1 / FPS) / Math.max(T[k][1], 1 / FPS)); put(i, 'clipPath', p >= 1 ? 'none' : p <= 0 ? 'inset(100%)' : `inset(-60% ${(100 - p * 100).toFixed(1)}% -60% -10%)`); });
    if (!pen) return; const next = Math.min(...crew.filter(q => q !== e && q.t0 > e.t0).map(q => q.t0)), on = u >= e.t0 - 0.2 && u < Math.min(e.t1 + 0.25, next - 0.2); put(pen, 'visibility', on ? 'inherit' : 'hidden'); if (!on) return; let k = 0; while (k + 1 < T.length && u >= T[k + 1][0] - 0.06) k++; const p = clamp((u - T[k][0] + 1 / FPS) / Math.max(T[k][1], 1 / FPS)), j = Math.round(u * FPS);
    put(pen, 'transform', `translate(${(B[k][0] + B[k][1] * p).toFixed(1)}px,${(y - size * (0.22 + 0.34 * noise(j, 3))).toFixed(1)}px) rotate(${((noise(j, 5) - 0.5) * 5).toFixed(1)}deg)`);
  }); return e;
}
/** A pencil mark on a paper, in the paper's own coordinates, so that it turns and travels with it. kind: 'strike' 'under' 'ring' 'tick' 'cross' 'box'. target: an element on that paper (a word, a row) or { x, y, w, h }. */
export function scribble(s, host, kind, target, at, { color = '#d9601a', width = 9, pad = 10, dur = 0.34, sfx = 'pencil', gain = -8, seed = 1 } = {}) {
  const v = svg('svg', { style: 'position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible;z-index:20;pointer-events:none' }, host), p = svg('path', { fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 2' }, v), j = (i, a) => (noise(i, seed + 7) - 0.5) * 2 * a;
  s.after(() => { let r = target; if (target instanceof Element) { let l = 0, t = 0; for (let n = target; n && n !== host; n = n.offsetParent) { l += n.offsetLeft; t += n.offsetTop; } r = { x: l, y: t, w: target.offsetWidth, h: target.offsetHeight }; } const { x, y, w, h } = r, m = y + h / 2, a = pad;
    const d = { strike: `M${x - a},${m + 5 + j(1, 5)} C${x + w * 0.3},${m - 9 + j(2, 6)} ${x + w * 0.7},${m + 9 + j(3, 6)} ${x + w + a},${m - 5 + j(4, 5)}`, under: `M${x - 2},${y + h - 2 + j(1, 4)} C${x + w * 0.35},${y + h + 7 + j(2, 4)} ${x + w * 0.7},${y + h - 5 + j(3, 4)} ${x + w + 4},${y + h + 1 + j(4, 4)}`, tick: `M${x},${y + h * 0.55} L${x + w * 0.36},${y + h * 0.95} L${x + w},${y + h * 0.05}`, cross: `M${x},${y} L${x + w},${y + h} M${x + w},${y + 2} L${x},${y + h - 2}`, box: `M${x - a},${y - a + j(1, 5)} L${x + w + a + j(2, 5)},${y - a} L${x + w + a},${y + h + a + j(3, 5)} L${x - a + j(4, 5)},${y + h + a} L${x - a},${y - a - 12}`,
      ring: (() => { const cx = x + w / 2, cy = m, rx = w / 2 + a * 1.9, ry = h / 2 + a * 0.9, q = []; for (let i = 0; i <= 26; i += 0.25) { const g = -2.3 + i / 26 * 6.75, f = 1 + 0.045 * Math.sin(i * 0.7 + seed) + i * 0.0022; q.push(`${(cx + Math.cos(g) * rx * f).toFixed(1)},${(cy + Math.sin(g) * ry * f).toFixed(1)}`); } return 'M' + q.join(' L'); })() }[kind]; if (!d) { s.fail(`scribble: no kind "${kind}"`); return; } p.setAttribute('d', d); });
  const t = s.at(at); appear(s, p, t); if (dur < 1 / FPS) p.removeAttribute('stroke-dasharray'); else s.tl.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease: 'none', autoRound: false }, t);      // autoRound: GSAP rounds lengths to whole numbers, and the whole way here is 1 long
  if (sfx) s.sfx(sfx, t, { gain }); return v;
}
/** A jam jar label with a name or a number, in the printed face; <small> is the quiet part. x, y: its upper left corner, or cx, cy: its middle. */
export function label(s, html, { x, y, cx, cy, size = 52, rot = 0, parent, z, at, until, from = 'drop', sfx = 'pop-low', ...how } = {}) {
  const e = holder(s, x ?? 0, y ?? 0, parent, z, 'k-label'); e.style.fontSize = size + 'px'; e.innerHTML = html; if (cx !== undefined) { e._x = cx - e.offsetWidth / 2; e.style.left = e._x + 'px'; } if (cy !== undefined) { e._y = cy - e.offsetHeight / 2; e.style.top = e._y + 'px'; }
  turned(e, rot); if (at !== undefined) come(s, e, at, { from, sfx, ...how }); if (until !== undefined) gone(s, e, until); return e;
}
/** A slip of white paper with printed words: what the AI really said, letter for letter. torn: a rough lower edge. e.say(at, until): the words appear as they are spoken; e.pour(at, dur): the paper grows out of the machine from its upper edge. */
export function slip(s, html, { x, y, w = 1100, size = 50, rot = 0, torn = false, parent, z, at, until, ...how } = {}) {
  const e = holder(s, x, y, parent, z, 'k-slip'); e.style.width = w + 'px'; e.style.fontSize = size + 'px'; e.innerHTML = `<div>${html}</div>`; const n = Math.round(w / 26), rough = torn ? `polygon(0 0,100% 0,100% calc(100% - 8px),${Array.from({ length: n + 1 }, (_, i) => `${(100 - i / n * 100).toFixed(2)}% calc(100% - ${(noise(i, w) * 13).toFixed(1)}px)`).join(',')})` : '';
  if (rough) { e.style.background = 'none'; const b = div(`position:absolute;inset:0;background:var(--paper);clip-path:${rough};z-index:-1`, e); e.prepend(b); }
  e.pour = (t, dur = 1.6, { sfx = 'typewriter-return', gain = -10 } = {}) => { const a = s.at(t), h = e.offsetHeight; s.tl.fromTo(e, { clipPath: `inset(-40px -40px ${h + 2}px -40px)`, y: h * -0.04 }, { clipPath: 'inset(-40px -40px -40px -40px)', y: 0, duration: dur, ease: 'none' }, a); appear(s, e, a); if (sfx) s.sfx(sfx, a, { gain }); return e; };
  e.say = (from, to) => { const box_ = e.lastElementChild, list = []; const eat = n => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach(q => { if (!q) return; if (/^\s+$/.test(q)) f.append(q); else { const i = document.createElement('span'); i.textContent = q; f.append(i); list.push(i); } }); c.replaceWith(f); } else eat(c); }; eat(box_);
    const T = s.ep.timing.still ? list.map(() => 0) : syncWords(s, list, from, to).map(([, v]) => Math.max(0, v - 0.1)); s.onFrame(u => list.forEach((i, k) => put(i, 'opacity', u >= T[k] - 1e-3 ? 1 : 0))); return e; };
  turned(e, rot); if (at !== undefined) come(s, e, at, how); if (until !== undefined) gone(s, e, until); return e;
}
/** A big number or a word, served on a white plate. x, y: the middle. px: how tall the type is. */
export function dish(s, html, { x = 960, y = 540, size = 0.9, px = 230, rot = 0, color, parent, z, at, until, from = 'up', sfx = 'china', gain = -8, ...how } = {}) {
  const e = prop(s, 'plate', { x, y, size, parent, z }), t = div(`font-size:${px}px;${color ? `color:${color}` : ''}`, e, 'k-dish', html); t.style.left = -t.offsetWidth / 2 + 'px'; t.style.top = -t.offsetHeight / 2 - px * 0.02 + 'px'; e.text = t; turned(e, rot); const rests = sfx === 'china';      // china sounds when the plate comes to rest, not when it sets off
  if (at !== undefined) { come(s, e, at, { from, sfx: rests ? null : sfx, gain, turn: 4, ...how }); if (rests) s.sfx(sfx, s.at(at) + (from === 'drop' ? 2 / FPS : (how.dur ?? 0.6) * 0.72), { gain }); } if (until !== undefined) gone(s, e, until); return e;
}
/** A tear-off calendar. days: [['Sunday', '3', 'January 2027'], ...], the first one lies on top. e.tear(at): the top leaf flies off and shows the next. A Sunday is orange. */
export function calendar(s, { x, y, w = 380, h = 470, days, rot = 0, parent, z, at, until, ...how } = {}) {
  const e = holder(s, x, y, parent, z); e.style.width = w + 'px'; e.style.height = h + 'px'; for (let i = 3; i > 0; i--) div(`inset:0;transform:translate(${i * 4}px,${i * 4}px)`, e, 'k-leaf');
  const L = days.map(([d, n, m], i) => { const q = div(`inset:0;z-index:${days.length - i};display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:${h * 0.045}px 0 ${h * 0.06}px`, e, 'k-leaf', `<div style="font:620 ${w * 0.112}px/1.1 'Schibsted Grotesk';color:var(--ink-2)">${m}</div><div style="font:400 ${w * (n.length > 2 ? 0.34 : 0.62)}px/.9 'Young Serif';letter-spacing:-.03em;font-feature-settings:'lnum';color:${d === 'Sunday' ? 'var(--accent)' : 'var(--ink)'}">${n}</div><div style="font:560 ${w * 0.112}px/1.1 'Schibsted Grotesk';color:var(--ink-2)">${d}</div>`); div(`position:absolute;left:0;right:0;top:0;height:${h * 0.018}px;background:#1e3c8c`, q); return q; }), words = q => [...q.children].slice(0, 3);
  let k = 0; e.tear = (t, { sfx = 'paper-tear', gain = -9 } = {}) => { const q = L[k], u = s.at(t); if (L[k + 1]) appear(s, words(L[k + 1]), u); q.style.transformOrigin = '100% 0'; s.tl.to(q, { keyframes: [{ rotation: 5, y: -14 }, { rotation: 16, y: -70, x: 60 }, { rotation: 34, y: -260, x: 260 }, { rotation: 58, y: -700, x: 620 }, { rotation: 80, y: -1300, x: 1000 }], duration: 5 / FPS, easeEach: 'none', ease: 'none' }, u); gone(s, q, u + 5 / FPS); if (sfx) s.sfx(sfx, u, { gain }); k = Math.min(k + 1, L.length - 1); return e; }; e.leaves = L;
  turned(e, rot); if (at !== undefined) come(s, e, at, how); if (until !== undefined) gone(s, e, until); return e;
}

// ------------------------------------------------------------------ machines
/** The egg timer. x, y: its middle. t.wind(at, seconds): the knob turns to that many seconds; t.run(at, seconds): it runs down to zero, ticking; t.ring(at): it shakes and rings. One second is 40 degrees of the knob. */
export function timer(s, { x, y, size = 1, rot = 0, parent, z, at, ...how } = {}) {
  const e = holder(s, x, y, parent, z); prop(s, 'timer-body', { x: 0, y: 0, size, parent: e }); const d = prop(s, 'timer-dial', { x: 0, y: 0, size, parent: e }), DEG = 40; e.dial = d; turned(e, rot); if (at !== undefined) come(s, e, at, how);
  e.wind = (t, sec, { dur = 0.5 } = {}) => { s.tl.to(d, { rotation: sec * DEG, duration: dur, ease: 'inout' }, s.at(t)); s.sfx('count', s.at(t), { gain: -12 }); return e; };
  e.run = (t, sec) => { const a = s.at(t); s.tl.fromTo(d, { rotation: sec * DEG }, { rotation: 0, duration: sec, ease: 'none', immediateRender: false }, a); for (let i = 0; i + 1 < sec + 0.02; i++) s.sfx('timer', a + i, { gain: -2 }); for (let u = Math.floor(sec + 0.02); u < sec - 0.12; u += 0.25) s.sfx('tick', a + u, { gain: -13 }); return e; };
  e.ring = (t, { gain = -7 } = {}) => { const a = s.at(t), n = 9; s.tl.to(e, { keyframes: { x: Array.from({ length: n }, (_, i) => i === n - 1 ? 0 : (i % 2 ? 7 : -7) * (1 - i / n)), rotation: Array.from({ length: n }, (_, i) => i === n - 1 ? e._r : e._r + (i % 2 ? 2.4 : -2.4) * (1 - i / n)), easeEach: 'none' }, duration: n / FPS, ease: 'none' }, a); s.sfx('timer-ring', a, { gain }); return e; }; return e;
}
/** The phone, flat on the table. Its screen is HTML: p.body is the element, p.w and p.h its size. size 2.2 makes the screen about 800 px wide, so that 44 px type can be read on it; it may run out of the frame.
 *  p.ask(html, at, {type: seconds}) puts the learner's message on it; p.answer(html, at, {dur}) lets the real answer stream in; p.scroll(px, at, dur). Always with the plate: screens.label(s, 'answer', 'Claude Sonnet, 24 December 2026', {at, until}) from 'kit'. */
export function phone(s, { x = 960, y = 540, size = 2.2, rot = 0, px = 44, parent, z, at, ...how } = {}) {
  const e = prop(s, 'phone-top', { x, y, size, parent, z }), r = e.spot('screen'), b = div(`left:${r.x - 1}px;top:${r.y - 1}px;width:${r.w + 2}px;height:${r.h + 2}px;border-radius:${r.w * 0.085}px;font-size:${px}px`, e, 'k-screen'), page = div(`position:absolute;left:0;right:0;top:0;padding:${r.w * 0.14}px ${r.w * 0.065}px ${r.w * 0.1}px;display:flex;flex-direction:column;gap:${px * 0.8}px`, b); Object.assign(e, { body: page, view: b, w: r.w, h: r.h });
  e.ask = (html, t, { type } = {}) => { const m = div(`align-self:flex-end;max-width:88%;background:#e6eefb;color:#16244a;border-radius:${px * 0.6}px;padding:${px * 0.42}px ${px * 0.6}px`, page, '', html); if (t !== undefined) { appear(s, m, t); if (type) { const list = letters(m), a = s.at(t); s.onFrame(u => { const n = Math.floor((u - a) / type * list.length); list.forEach((q, i) => put(q, 'opacity', i <= n ? 1 : 0)); }); for (let i = 0; i < type * 9; i++) s.sfx('key', a + i / 9, { gain: -15 }); } else s.sfx('send', t, { gain: -12 }); } return m; };
  e.answer = (html, t, { dur = 3 } = {}) => { const m = div('', page, '', html), list = pieces(m), a = s.at(t); s.onFrame(u => { const n = u < a ? -1 : Math.floor((u - a) / dur * list.length); list.forEach((q, i) => put(q, 'opacity', i <= n ? 1 : 0)); }); return m; };
  e.scroll = (by, t, dur = 1, ease = 'inout') => { s.tl.to(page, { y: -by, duration: dur, ease }, s.at(t)); return e; };
  turned(e, rot); if (at !== undefined) come(s, e, at, { sfx: 'thump', ...how }); return e;
}
const cutText = (m, re) => { const list = [], eat = n => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.data.split(re).forEach(q => { if (!q) return; const i = document.createElement('span'); i.textContent = q; f.append(i); list.push(i); }); c.replaceWith(f); } else eat(c); }; eat(m); return list; }, letters = m => cutText(m, /(?<=[\s\S])/), pieces = m => cutText(m, /(?<=\s)/);

// ------------------------------------------------------------------ the orange, the skewer and the lamp, from the side
/** The lamp: a bulb on a small foot. x, y: the middle of its foot on the table. on: false, true, or the moment it is switched on. lamp.bulb = [x, y] of the bulb. */
export function lamp(s, { x, y, size = 1.1, on = true, parent, z } = {}) {
  const e = holder(s, x, y, parent, z), a = ORANGE['lamp-off'], b = ORANGE['lamp-on'], k = UNIT / a.R * size, off = picture(s, e, HERE + 'orange/' + a.src, a, a.foot, k), lit = picture(s, e, HERE + 'orange/' + b.src, b, b.foot, k); e.bulb = [x + (a.bulb[0] - a.foot[0]) * k, y + (a.bulb[1] - a.foot[1]) * k]; e.h = (a.foot[1] - a.bulb[1]) * k;
  const halo = div(`position:absolute;left:${e.bulb[0] - x - 190 * size}px;top:${e.bulb[1] - y - 190 * size}px;width:${380 * size}px;height:${380 * size}px;background:radial-gradient(circle,rgba(255,226,160,.85),rgba(255,206,120,.34) 34%,rgba(255,196,100,.10) 60%,transparent 70%);z-index:-1`, e);
  if (typeof on === 'boolean') { (on ? off : lit).remove(); if (!on) halo.remove(); } else { appear(s, lit, on); appear(s, halo, on); gone(s, off, on); s.sfx('switch', on, { gain: -6 }); } return e;
}
/** A place on the orange, for a flag or a drawn path. o: an entry of ORANGE (or anything with R). turn: how many degrees the orange has turned since frame 0. Returns px from the middle of the orange at size `k` px per unit: { x, y, near: on our side, lit: in the lamp light }. */
export function onOrange(lat, lon, turn = 0, k = UNIT, light = [1, 0, 0]) {
  const a = rad(lat), o = rad(lon + turn), l = rad(ORANGE.lean), e = rad(ORANGE.el), p = [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)], q = [p[0] * Math.cos(l) + p[2] * Math.sin(l), p[1], -p[0] * Math.sin(l) + p[2] * Math.cos(l)];
  return { x: k * q[0], y: -k * (q[1] * Math.sin(e) + q[2] * Math.cos(e)), near: -q[1] * Math.cos(e) + q[2] * Math.sin(e) > 0, lit: q[0] * light[0] + q[1] * light[1] + q[2] * light[2] > 0, p: q };
}
/** The orange on its leaning skewer in half a potato. which: 'june' (the lamp stands on the right), 'december' (the lamp stands on the left) or 'day' (room light). x, y: the foot of the skewer on the table.
 *  o.turn([[at, degrees], ...]) turns it; o.mid = [x, y] of its middle; o.k = px per radius; o.pin('london' | 'sydney', degrees) = where that pin's head is now. The white dot of the lamp light is in the picture already. */
export function stand(s, which, { x, y, size = 1, parent, z, at, ...how } = {}) {
  const d = ORANGE['stand-' + which], t = ORANGE[which], e = holder(s, x, y, parent, z), k = UNIT / d.R * size; picture(s, e, HERE + 'orange/' + d.src, d, d.foot, k); const mx = (d.centre[0] - d.foot[0]) * k, my = (d.centre[1] - d.foot[1]) * k; e.k = UNIT * size; e.mid = [x + mx, y + my]; e.light = d.light || [1, 0, 0]; let deg = () => 0;
  const ball = t ? (() => { const h = holder(s, mx, my, e), kk = UNIT / t.R * size; return strip(s, h, HERE + 'orange/' + t.src, t, [t.cx, t.cy], kk); })() : null; if (!t) s.fail(`stand: the turning sheet "${which}" is not there`);
  e.turn = path => { const P = path.map(([a, v]) => [s.at(a), v]); deg = u => { let v = P[0][1]; for (let i = 1; i < P.length; i++) { const [a, p] = P[i - 1], [b, q] = P[i]; if (u < a) break; v = p + (q - p) * clamp((u - a) / (b - a)); } return v; }; s.onFrame(u => ball?.go(deg(u) / 360 * t.n)); return e; }; e.deg = u => deg(u);
  e.pin = (who, turn = 0) => { const [lat, lon] = ORANGE.places[who], q = onOrange(lat, lon, turn, e.k, e.light); return { ...q, x: e.mid[0] + q.x * 1.2, y: e.mid[1] + q.y * 1.2 }; }; if (at !== undefined) come(s, e, at, how); return e;
}
/** The orange travels round the lamp. x, y: the foot of the lamp on the table; a: how far away it travels, in px. path: [[at, share of a year], ...]: 0 = December (right of the lamp), .25 behind it, .5 = June (left of it), .75 in front.
 *  Draws the shadow on the cloth too. Put the lamp in with z 100: the orange passes behind it and in front of it by itself. o.at(share) = [x, y] of its middle. */
export function orbit(s, { x, y, a = 640, size = 0.62, path, parent, shadow = true } = {}) {
  const d = ORANGE.orbit, k = UNIT / d.R * size, e = holder(s, 0, 0, parent), P = path.map(([t, v]) => [s.at(t), v]), sh = shadow ? div(`position:absolute;left:0;top:0;width:0;height:0`, e, '', `<div style="position:absolute;left:${-20 * size}px;top:${-140 * size}px;width:${620 * size}px;height:${280 * size}px;background:radial-gradient(50% 50% at 50% 50%,rgba(10,16,44,.62),rgba(10,16,44,.40) 46%,transparent)"></div>`) : null, st = strip(s, e, HERE + 'orange/' + d.src, d, d.foot, k), ez = p => p * p * (3 - 2 * p);
  const foot = v => [x + a * Math.cos(2 * Math.PI * v), y - a * Math.sin(2 * Math.PI * v) * DEEP], share = u => { let v = P[0][1]; for (let i = 1; i < P.length; i++) { const [p, q] = P[i - 1], [r, w] = P[i]; if (u < p) break; v = q + (w - q) * ez(clamp((u - p) / (r - p))); } return v; };
  e.share = share; e.foot = foot; e.at = v => { const f = foot(v); return [f[0] + (d.centre[0] - d.foot[0]) * k, f[1] + (d.centre[1] - d.foot[1]) * k]; }; e.k = UNIT * size;
  s.onFrame(u => { const v = share(u), [fx, fy] = foot(v), n = Math.round(((v % 1) + 1) % 1 * d.n); st.go(n); put(e, 'transform', `translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`); put(e, 'zIndex', String(Math.round(100 + (fy - y) / DEEP / a * 90) + (fy >= y ? 1 : -1))); if (sh) put(sh, 'transform', `scale(1,${DEEP}) rotate(${(-360 * v).toFixed(1)}deg)`); }); return e;
}
export { box, noise, clamp };
