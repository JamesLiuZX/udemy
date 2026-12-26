// The toy theatre itself: the box, its camera, its lamps, its doors, the house and its six rooms, the harbour. Explained in world.js.
import { gsap } from 'gsap';

// ------------------------------------------------------------------ measures
export const FPS = 12, W = 1920, H = 1080, CAM = 40, HK = 440 / 1800;                 // things move twelve times a second; the camera stands 40 cm in front of the first sheet; a room in the house is .2444 of the room seen from near
export const OPEN = [60, 36, 1860, 960], ROOMS = ['book', 'phone', 'ward', 'post', 'till', 'files'];
const CX = [420, 900, 1380], CY = [292, 584];
/** Where a room stands in the house, in pixels of the house view: [x, y, w, h]. */
export const cell = r => { const i = ROOMS.indexOf(r); if (i < 0) throw new Error(`no room "${r}". There are: ${ROOMS.join(', ')}`); return [CX[i % 3], CY[i / 3 | 0], 440, 924 * HK]; };
/** The y of the floor at a depth, in the pixels of a room (or of the quay). */
export const floor = d => 540 + 420 * CAM / (CAM + d);
export const HERE = new URL('./assets/', import.meta.url).pathname, read = async f => (await fetch(HERE + f)).json();
export const [PIECES, TIN, GLYPHS, SIGNS] = await Promise.all(['pieces.json', 'tin.json', 'letters.json', 'signs.json'].map(read));
export const SIGN = Object.fromEntries(Object.entries(SIGNS).map(([k, d]) => [k, new Path2D(d)]));

// ------------------------------------------------------------------ small tools
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, p) => a + (b - a) * p, smooth = (a, b, v) => { const p = clamp((v - a) / (b - a)); return p * p * (3 - 2 * p); };
export const tick = t => Math.max(0, Math.floor(t * FPS + 1e-3) / FPS);              // the picture that is on at t
export const div = (css, parent, cls = '', html = '') => { const e = document.createElement('div'); if (cls) e.className = cls; e.style.cssText = css; e.innerHTML = html; parent?.appendChild(e); return e; };
export const put = (e, k, v) => { const c = e._k ??= {}; if (c[k] !== v) { c[k] = v; e.style[k] = v; } };              // write a style only when it changes: a still moment costs nothing
export const rng = seed => { let a = (typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed * 2654435761) | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const pics = new Map(), ready = {};
/** A picture from assets/, decoded once for the whole film. */
export const pic = n => { if (!pics.has(n)) pics.set(n, fetch(HERE + n + '.webp').then(r => { if (!r.ok) throw new Error('no picture assets/' + n + '.webp'); return r.blob(); }).then(createImageBitmap).then(b => ready[n] = b)); return pics.get(n); };
export const got = n => ready[n];
export const board = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; c.g = g; return c; };
export const ease = e => typeof e === 'function' ? e : gsap.parseEase(e) || (p => p);

/** A value over time, without any memory: to() plans a change, at(t) reads it. */
export class Track {
  constructor(v) { this.v0 = v; this.keys = []; }
  to(v, at, dur = 0, e = 'inout', via) { this.keys.push({ v, at: Math.max(0, at), dur, e: ease(e), via }); this.keys.sort((a, b) => a.at - b.at); return this; }
  at(t) { let v = this.v0; for (const k of this.keys) { if (t < k.at - 1e-6) break; v = k.dur && t < k.at + k.dur - 1e-6 ? (typeof v === 'number' ? (k.via ?? mix)(v, k.v, k.e((t - k.at) / k.dur)) : v) : k.v; } return v; }
  /** When did the value that holds at t begin? */
  since(t) { let a = 0; for (const k of this.keys) if (k.at <= t + 1e-6) a = k.at; return a; }
}
/** How a lamp goes on: it catches, drops, and stays. */
const CATCH = [.0, .62, .22, .84, 1], lampAt = (tr, q) => { const v = tr.at(q), a = tr.since(q), n = Math.round((q - a) * FPS); return !tr.keys.length || a <= 0 ? v : v ? v * (CATCH[n] ?? 1) : n < 1 ? .3 : 0; };
const far = (a, b, p) => CAM - Math.exp(mix(Math.log(CAM - a), Math.log(CAM - b), p));                 // straight in: the same growth in every moment

// ------------------------------------------------------------------ the theatre
/** The box in which everything stands: one canvas, one camera, sheets at their depth. */
export class Theatre {
  constructor(s, view = 'house', o = {}) {
    this.s = s; this.items = []; this.pins = []; this.flags = {}; this.home = typeof view === 'string' ? ROOMS.includes(view) ? view : null : view.room ?? null; this.lamps = Object.fromEntries([...ROOMS, 'name', 'attic'].map(r => [r, new Track(0)])); this.doors = Object.fromEntries(ROOMS.map(r => [r, { swing: new Track(0), lock: new Track(0) }]));
    s.root.style.background = o.ground ?? '#1c4d58'; this.under = this.canvas(); this.dom = div('position:absolute;inset:0;pointer-events:none', s.world);
    this.morning = new Track(o.hour === 'dawn' ? 1 : 0); const [x, y, z] = this.view(view); this.cx = new Track(x); this.cy = new Track(y); this.cz = new Track(z); s.onFrame(t => this.frame(t));
  }
  canvas() { const c = board(W, H); c.style.cssText = 'position:absolute;left:0;top:0'; this.s.world.appendChild(c); return c; }
  need(...names) { names = names.flat(); if (names.includes('tin-dark')) names.push('tin-left-dark', 'tin-left-lit'); for (const n of names) this.s.load(pic(n).catch(e => this.s.fail(String(e)))); return this; }

  // -------------------------------------------------- the camera: along, straight in, straight out
  /** 'house' | 'harbour' | 'till' (a room, as large as the frame) | { room, x, y, zoom } | { x, y, zoom }  ->  [x, y, z] in the space of the house */
  view(v) {
    if (typeof v === 'string') v = v === 'house' ? {} : v === 'harbour' ? { x: 610, y: 430, zoom: .5 } : { room: v };
    const { x = 960, y = 540, zoom = 1 } = v; if (v.room) { const [X, Y] = cell(v.room); return [X + (x - OPEN[0]) * HK, Y + (y - OPEN[1]) * HK, CAM - CAM * HK / zoom]; }
    return [x, y, CAM - CAM / zoom];
  }
  /** Go there: first along, then straight in (or out, then along). Without a length it is a cut. */
  go(v, at = 0, dur = 0, e = 'inout') {
    const [x, y, z] = this.view(v), t = Math.max(0, this.s.at(at)), z0 = this.cz.at(t), x0 = this.cx.at(t), y0 = this.cy.at(t), f = ease(e), along = Math.hypot(x - x0, y - y0) / (CAM - Math.max(z, z0)) > 4;
    if (!dur) { for (const [k, a] of [[this.cx, x], [this.cy, y], [this.cz, z]]) t ? k.to(a, t) : k.v0 = a; return this; }
    const inw = z > z0 + .01, outw = z < z0 - .01, A = inw && along ? [0, .62] : outw && along ? [.38, 1] : [0, 1], B = inw && along ? [.30, 1] : outw && along ? [0, .70] : [0, 1], part = ([a, b]) => p => f(clamp((p - a) / (b - a)));
    this.cx.to(x, t, dur, part(A)); this.cy.to(y, t, dur, part(A)); this.cz.to(z, t, dur, part(B), far); return this;
  }
  /** A slow push while somebody talks: the picture grows by k until the end of the scene. */
  creep(k = 1.05, at = 0, dur) { const t = Math.max(0, this.s.at(at)), z = this.cz.at(t); this.cz.to(CAM - (CAM - z) / k, t, dur ?? Math.max(.1, this.s.dur - t + .5), 'none', far); return this; }
  /** The transform of a sheet: a scale and an offset. space: null = the house and the harbour, a room, or 'frame' = right in front of the camera, whatever the camera does. T.home: the space with which the theatre began; a thing that says nothing about its space stands there. */
  xf(space, d) {
    if (space === 'frame') return [1, 0, 0]; const { x, y, z } = this.c; let a, tx, ty, f;
    if (!space) { f = CAM / Math.max(.6, CAM + d - z); a = (CAM + d) / CAM * f; tx = 960 - 960 * a - (x - 960) * f; ty = 540 - 540 * a - (y - 540) * f; }
    else { const [X, Y] = cell(space); f = CAM / Math.max(.15, CAM + d * HK - z); a = (CAM + d) / CAM * HK * f; tx = 960 - 960 * a + (X + 900 * HK - x) * f; ty = 540 - 540 * a + (Y + 504 * HK - y) * f; }
    return Math.abs(a - 1) < 2e-5 && Math.abs(tx) < .02 && Math.abs(ty) < .02 ? [1, 0, 0] : [a, tx, ty];
  }
  /** px of a sheet -> px of the frame, and the scale */
  to(space, d, x, y) { const [a, tx, ty] = this.xf(space, d); return [x * a + tx, y * a + ty, a]; }

  // -------------------------------------------------- the lamps and the doors
  /** The lamp in a room goes on (or off). Rooms, 'name' (the sign on the front) and 'attic' (the round window). At 0 it has been on all along. */
  lamp(r, at = 0, on = 1) { for (const k of [].concat(r === 'all' ? [...ROOMS, 'name', 'attic'] : r)) { const t = this.s.at(at); t <= 0 ? this.lamps[k].v0 = +on : this.lamps[k].to(+on, t); } return this; }
  /** How bright a lamp is at q, 0 to 1. By day it adds little: a lamp that somebody forgot. */
  light(r, q) { return this.lamps[r] ? lampAt(this.lamps[r], q) * (1 - .6 * this.morning.at(q)) : 0; }
  /** A door: 'open' | 'shut' | 'locked' (a bar and a padlock) | 'ajar' (it swings in the wind). At 0 it has been like that all along. */
  door(r, state, at = 0, dur) {
    for (const k of [].concat(r === 'all' ? ROOMS : r)) {
      const d = this.doors[k], t = this.s.at(at), set = (tr, v, D = 0, e = 'none') => t <= 0 ? tr.v0 = v : tr.to(v, t, D, e);
      if (state === 'open') set(d.lock, 0), set(d.swing, 0, dur ?? .6, 'out'); else if (state === 'shut') set(d.lock, 0), set(d.swing, 1, dur ?? .42, 'power2.in'); else if (state === 'locked') { const was = d.swing.at(t); set(d.swing, 1, dur ?? .42, 'power2.in'); t <= 0 ? d.lock.v0 = 1 : d.lock.to(1, t + (was > .99 ? 0 : (dur ?? .42) + 1 / FPS)); } else if (state === 'ajar') set(d.swing, .3, dur ?? .6, 'out'), d.wind = t; else throw new Error(`no door state "${state}"`);
    } return this;
  }
  /** How far a door is shut at q, 0 to 1, with the wind in it. */
  swing(r, q) { const d = this.doors[r]; if (!d) return 0; const v = d.swing.at(q); if (d.wind === undefined || q < d.wind || v < .01 || v > .99) return v; const p = (q - d.wind) * 1.15 + cell(r)[0] * .01; return clamp(v + .12 * Math.sin(p * 2.1) + .07 * Math.sin(p * 4.7 + 1)); }

  /** Morning comes: 0 = night, 1 = dawn, grey and a little rosy, the lamps look pale in it. theatre(s, view, { hour: 'dawn' }) begins there. */
  dawn(at = 0, dur = 3, v = 1) { const t = this.s.at(at); t <= 0 && !dur ? this.morning.v0 = v : this.morning.to(v, t, dur, 'none'); return this; }

  // -------------------------------------------------- what stands in it
  /** Put something in: { depth, space (a room, or nothing for the house), draw(g, q, t, T, a), sig(q, t) }. Larger depths are further away. The canvas is already in the pixels of that sheet; a is their size in the frame. sig: everything that the look depends on. */
  add(o) { o.n = this.items.length; this.items.push(o); return o; }
  /** Fix an element (a letter, a slip) at a depth, so that it moves with the camera. x, y: its left upper corner. */
  pin(e, { space = null, depth = 0, x = 0, y = 0 } = {}) { e.style.position = 'absolute'; e.style.left = e.style.top = '0'; e.style.transformOrigin = '0 0'; this.dom.appendChild(e); this.pins.push({ e, space, depth, x, y }); return e; }

  frame(t) {
    const q = tick(t), r5 = v => Math.round(v * 1e5) / 1e5; this.c = { x: r5(this.cx.at(t)), y: r5(this.cy.at(t)), z: r5(this.cz.at(t)) }; this.q = q;
    const dawn = Math.round(this.morning.at(q) * 24) / 24, cam = `${this.c.x}|${this.c.y}|${this.c.z}`, all = this.items.map(i => ({ i, d: deep(i), key: i.n + ':' + (i.sig ? i.sig(q, t, this) : q) })).sort((a, b) => b.d - a.d || a.i.n - b.i.n), sig = cam + '|' + dawn + '|' + all.map(e => e.key).join('|');
    for (const p of this.pins) { const [a, x, y] = this.xf(p.space, p.depth); put(p.e, 'transform', `translate(${(x + p.x * a).toFixed(2)}px,${(y + p.y * a).toFixed(2)}px) scale(${a.toFixed(5)})`); }
    if (sig === this.last) return; this.last = sig; const used = new Set();
    // While the camera stands still, the sheets behind the first one that changes are kept as one picture (the same bytes: they were drawn once and copied), so that a walk through a room doesn't cost the room again.
    const under = all.filter(e => !e.i.front), over = all.filter(e => e.i.front), K = under.map(e => e.key), was = this.was, B = this.base ??= { n: 0, K: [], cam: '' }, G = this.under.g; this.was = { cam, K };
    const draw = (g, e) => { const [a, x, y] = this.xf(e.i.space ?? null, e.i.depth); g.save(); g.setTransform(a, 0, 0, a, x, y); e.i.draw(g, q, t, this, a); g.restore(); };
    let same = 0, from = 0; if (was?.cam === cam) while (same < K.length && K[same] === was.K[same]) same++;
    G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, W, H); if (under.length) used.add(this.under); if (B.n && B.cam === cam && B.n <= same && B.K.every((k, n) => k === K[n])) { G.drawImage(B.c, 0, 0); from = B.n; }
    under.forEach((e, n) => { if (n >= from) draw(G, e); if (n === same - 1 && same > from) { const b = (B.c ??= board(W, H)).g; b.clearRect(0, 0, W, H); b.drawImage(this.under, 0, 0); Object.assign(B, { n: same, K: K.slice(0, same), cam }); } });
    for (const e of over) { const c = this.over ??= this.canvas(), g = c.g; if (!used.has(c)) { used.add(c); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } draw(g, e); }
    if (dawn) for (const c of used) { const g = c.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = dawn; g.globalCompositeOperation = c === this.over ? 'source-atop' : 'color-dodge'; if (c !== this.over) { g.fillStyle = '#7d6257'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = dawn * .5; g.fillStyle = '#e6cdbf'; g.fillRect(0, 0, W, H); } g.restore(); }
  }
}
const deep = i => i.space === 'frame' ? i.depth - 90 : i.space ? i.depth * HK + (i.lift ?? 0) : i.sort ?? i.depth;       // things in a room lie between the sheets of the house; the photograph of the whole house is their backcloth
/** The box. view: 'house', 'harbour', a room, or { room, x, y, zoom } */
export const theatre = (s, view, o) => new Theatre(s, view, o);

// ------------------------------------------------------------------ drawing with the photographs
/** A piece of a photographed sheet, by moonlight and, over it, by lamplight. b: [x, y, w, h] on the sheet. l: how much lamp light, 0 to 1. */
export function sprite(g, sheet, b, x, y, l = 0) { const [sx, sy, w, h] = b, D = got(sheet + '-dark'), L = got(sheet + '-lit'), o = g.globalAlpha; if (!D) throw new Error(`the picture ${sheet}-dark.webp isn't loaded: T.need('${sheet}-dark', '${sheet}-lit') first`); if (l < .995 || !L) g.drawImage(D, sx, sy, w, h, x, y, w, h); if (l > .005 && L) { g.globalAlpha = o * l; g.drawImage(L, sx, sy, w, h, x, y, w, h); g.globalAlpha = o; } }
/** A piece by its name: piece(g, 'boats', 'trawler', x, y, { k, rot, light }). x, y: where its pivot goes (or `at`, a point in the pixels of the plate). */
export function piece(g, plate, name, x, y, { k = 1, kx, rot = 0, light = 0, at, flip } = {}) {
  const P = PIECES[plate], b = P?.box[name]; if (!b) throw new Error(`no piece ${plate}/${name}`); const [ax, ay] = at ?? P.at[name] ?? [b[4] + b[2] / 2, b[5] + b[3]];
  g.save(); g.translate(x, y); if (rot) g.rotate(rot * Math.PI / 180); g.scale((kx ?? k) * (flip ? -1 : 1), k); sprite(g, 'cut-' + plate, b, b[4] - ax, b[5] - ay, light); g.restore();
}
/** One piece of iron: 'bar', 'staple', 'lock', 'shackle', 'ring', 'spike', 'key-post' ... x, y: where its own middle (a key: its eye) goes. */
export function iron(g, n, x, y, { k = 1, light = 0, rot = 0 } = {}) { const b = TIN.iron.box[n], a = TIN.iron.at[n]; if (!b) throw new Error(`no iron "${n}"`); g.save(); g.translate(x, y); if (rot) g.rotate(rot * Math.PI / 180); g.scale(k, k); sprite(g, 'tin', b, b[4] - a[0], b[5] - a[1], light); g.restore(); }
/** A padlock. open: 0 shut to 1 sprung. near: the large photograph of it (shut), for a lock that fills the frame: T.need('macro-lock-dark', 'macro-lock-lit'). */
export function padlock(g, x, y, { k = 1, light = 0, open = 0, rot = 0, near = false } = {}) {
  if (near && got('macro-lock-dark') && !open) { const M = TIN.macro.lock, z = 1 / M.k; g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(k * z, k * z); sprite(g, 'macro-lock', M.box, -M.at[0], -M.at[1], light); g.restore(); return; }
  const at = TIN.iron.at, b = TIN.iron.box, dx = at.shackle[0] - at.lock[0], dy = at.shackle[1] - at.lock[1]; g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(k, k); g.save(); if (open) { g.translate(-80, dy - 58 * open); g.rotate(-.30 * open); g.translate(80, -dy); } sprite(g, 'tin', b.shackle, b.shackle[4] - at.lock[0], b.shackle[5] - at.lock[1], light); g.restore(); sprite(g, 'tin', b.lock, b.lock[4] - at.lock[0], b.lock[5] - at.lock[1], light); g.restore(); }
/** Bar and padlock in front of two shut leaves. x, y: the middle of the bar. drop: 1 = in place, 0 = high above. */
export function hardware(g, x, y, { k = 1, light = 0, open = 0, near = false } = {}) { g.save(); g.shadowColor = 'rgba(8,28,34,.55)'; g.shadowBlur = 16 * k; g.shadowOffsetX = 5 * k; g.shadowOffsetY = 10 * k; iron(g, 'bar', x, y, { k: 1.02 * k, light }); g.restore(); iron(g, 'staple', x, y - 4 * k, { k, light }); padlock(g, x, y + 122 * k, { k: .94 * k, light, open, near }); }

const crop = (img, x, y, w, h, feather = 0) => { const c = board(w, h), g = c.g; g.drawImage(img, -x, -y); if (feather) { const m = board(w, h).g; m.filter = `blur(${feather / 2}px)`; m.fillRect(feather, feather, w - 2 * feather, h - 2 * feather); g.globalCompositeOperation = 'destination-in'; g.drawImage(m.canvas, 0, 0); } return c; };

// ------------------------------------------------------------------ the house
let PARTS;                                                                          // cut once out of the photographs, never changed afterwards
const parts = () => PARTS ??= Object.fromEntries([...ROOMS.map(r => { const [x, y, w, h] = cell(r), low = y > 500, box = [x - 26, y - 22, w + 52, low ? 330 : h + 46]; return [r, { box, inner: [x - 3, y - 3, w + 6, h + 6], shut: crop(got('house-shut-dark'), x - 3, y - 3, w + 6, h + 6), lit: crop(got('house-open-lit'), ...box, 22), shutlit: crop(got('house-shut-lit'), ...box, 22) }]; }), ['name', { box: [548, 512, 1164, 80], lit: crop(got('house-open-lit'), 548, 512, 1164, 80, 10) }], ['attic', { box: [856, 90, 164, 146], lit: crop(got('house-open-lit'), 856, 90, 164, 146, 16) }]]);

/** The doorstep once more, photographed from half as far away: the quay in front of the post room and of the till. house() lays it over the large photograph when the camera is close. */
const STEP = [110, 470, 1140, 492]; let NEARS; const nears = () => NEARS ??= Object.fromEntries(['post', 'till', 'name'].map(r => { const [x, y, w, h] = parts()[r].box, X = Math.max(x, STEP[0]), Y = Math.max(y, STEP[1]), w1 = Math.min(x + w, STEP[0] + STEP[2]) - X, h1 = Math.min(y + h, STEP[1] + STEP[3]) - Y; return [r, { box: [X, Y, w1, h1], lit: crop(got('house-step-lit'), (X - STEP[0]) * 2, (Y - STEP[1]) * 2, w1 * 2, h1 * 2, 36) }]; }));
/** The house, cut open, with all its lamps and doors. */
export function house(T) {
  if (T.flags.house) return T; T.flags.house = true; T.need('house-open-dark', 'house-open-lit', 'house-shut-dark', 'house-shut-lit', 'house-step-dark', 'house-step-lit'); const far = { c: board(W, H) }, close = {};
  const st = q => [...ROOMS.map(r => [T.light(r, q), T.swing(r, q) > .995]), [T.light('name', q), false], [T.light('attic', q), false]], key = q => st(q).map(v => +v[0].toFixed(2) + (v[1] ? 's' : '')).join();
  const paint = (G, base, box, q, near) => { G.drawImage(base, ...box); st(q).forEach(([l, shut], i) => {
    const r = ROOMS[i] ?? (i === 6 ? 'name' : 'attic'), p = parts()[r], n = (near && !shut && nears()[r]) || p; if (shut) G.drawImage(p.shut, p.inner[0], p.inner[1]); if (i === 6) l = mix(.42, 1, l);                      // the name on the front: without a lamp the paper behind the letters is still pale
    if (l > .004) { G.globalAlpha = l; G.drawImage(shut ? p.shutlit : n.lit, ...n.box); G.globalAlpha = 1; }
  }); };
  T.add({ depth: 0, sort: 2.4, sig: key, draw(g, q) {
    const k = key(q), z = T.xf(null, 0)[0], v = smooth(1.2, 1.6, z); if (z > 5) return;
    if (k !== far.k) { far.k = k; far.c.g.clearRect(0, 0, W, H); paint(far.c.g, got('house-open-dark'), [0, 0, W, H], q); } g.drawImage(far.c, 0, 0);
    if (v < .01) return; if (k !== close.k) { close.k = k; const [x, y, w, h] = STEP, G = (close.c ??= board(w * 2, h * 2)).g; G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, w * 2, h * 2); G.setTransform(2, 0, 0, 2, -2 * x, -2 * y); paint(G, got('house-step-dark'), STEP, q, true);
      G.globalCompositeOperation = 'destination-out'; for (const [x0, y0, x1, y1] of [[x, 0, x + 24, 0], [x + w, 0, x + w - 60, 0], [0, y, 0, y + 26]]) { const f = G.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); G.fillStyle = f; G.fillRect(x, y, w, h); } G.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = v; g.drawImage(close.c, ...STEP);
  } });
  pages(T); for (const r of ROOMS) doorway(T, r); return T;
}
/** What stands in the appointment book as long as nobody puts real names into it with diary(): lines, hours and strips, so that it is a book and not a screen. */
function pages(T) {
  if (T.flags.pages) return; T.flags.pages = true; const R = rng('pages'), P = [[330, 226, 590], [1000, 226, 590]], rows = P.map(() => Array.from({ length: 6 }, () => [R() < .62, 150 + R() * 150, R()])); rows[0][1][0] = rows[1][4][0] = true;
  T.add({ space: 'book', depth: 4.1, sig: q => T.flags.diary ? '' : T.light('book', q).toFixed(1) + (T.swing('book', q) > .995), draw(g, q) {
    if (T.flags.diary || T.swing('book', q) > .995) return; clipRoom(g, T, 'book'); const l = T.light('book', q), ink = l > .4 ? 'rgba(35,58,66,.86)' : 'rgba(16,48,58,.8)', thin = l > .4 ? 'rgba(35,58,66,.34)' : 'rgba(16,48,58,.4)';
    P.forEach(([x, y, w], p) => { g.save(); g.translate(x, y); g.transform(1, p ? .012 : -.012, 0, 1, 0, 0); g.fillStyle = ink; g.fillRect(6, 24, 214 + 40 * p, 26); g.fillRect(4, 70, w - 8, 4); rows[p].forEach(([on, len, u], i) => { const Y = 92 + i * 67; g.fillStyle = thin; g.fillRect(4, Y + 62, w - 8, 2); g.fillRect(28, Y + 22, 58, 15); if (!on) return; g.save(); g.translate(112, Y + 5 + 3 * u); g.rotate((u - .5) * .02); g.fillStyle = l > .4 ? 'rgba(80,52,20,.38)' : 'rgba(4,26,34,.4)'; g.fillRect(4, 5, 452, 52); g.fillStyle = l > .4 ? '#d6bf8c' : '#7f9d94'; g.fillRect(0, 0, 452, 52); g.fillStyle = l > .4 ? 'rgba(255,246,214,.9)' : 'rgba(190,218,208,.6)'; g.fillRect(0, 0, 452, 1.6); g.fillStyle = ink; g.fillRect(20, 18, len, 16); g.restore(); }); g.restore(); });
  } });
}

/** Nothing that stands inside a room is seen outside its opening. */
export const clipRoom = (g, T, r) => { const m = g.getTransform(), [a, x, y] = T.xf(r, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x + 62 * a, y + 38 * a, 1796 * a, 920 * a); g.clip(); g.setTransform(m); };
/** One room from near: its walls and floor, the things in it, the edge of the box, the leaves of its door. */
export function room(T, r) {
  if (T.flags['room-' + r]) return T; T.flags['room-' + r] = true; const fore = r === 'post' || r === 'phone', L = ['back', 'mid', ...(fore ? ['fore'] : [])]; T.need('front-dark', 'front-lit', ...L.flatMap(l => [`room-${r}-${l}-dark`, `room-${r}-${l}-lit`]));
  const mem = {}, show = () => T.flags.house ? smooth(.40, .62, T.xf(r, 0)[0]) : 1, light = q => +T.light(r, q).toFixed(2), hidden = q => T.swing(r, q) > .995 || show() < .01 || !seen(T, r);
  const mixed = (n, l) => { const m = mem[n] ??= { c: board(W, H) }; if (m.l !== l) { m.l = l; const G = m.c.g, D = got(n + '-dark'); G.globalAlpha = 1; G.clearRect(0, 0, W, H); if (l < .995) G.drawImage(D, 0, 0, W, H); if (l > .004) { G.globalAlpha = l; G.drawImage(got(n + '-lit'), 0, 0, W, H); } } return m.c; };
  const day = q => r === 'phone' ? Math.round(T.morning.at(q) * 24) / 24 : 0;                                      // the telephone room has the only window to the harbour: in the morning it is light behind it
  T.add({ space: r, depth: 7, lift: .02, sig: q => light(q) + ',' + day(q), draw(g, q) { if (hidden(q)) return; g.globalAlpha = show(); clipRoom(g, T, r); shell(g, T, r, mixed(`room-${r}-back`, light(q)));
    if (day(q)) { const [a, x, y] = T.xf(r, 7); g.setTransform(a, 0, 0, a, x, y); g.globalAlpha *= day(q); for (const X of [1487, 1590.5]) for (const [Y, h] of [[169, 111], [293, 110]]) { g.fillStyle = '#707c80'; g.fillRect(X, Y, 90, h); if (Y > 200) { g.fillStyle = '#2f6b75'; g.fillRect(X, Y + 26, 90, h - 26); g.fillStyle = '#275c67'; g.fillRect(X, Y + 62, 90, h - 62); g.fillStyle = 'rgba(222,236,228,.7)'; g.fillRect(X, Y + 61, 90, 1.6); } g.fillStyle = 'rgba(20,40,46,.32)'; g.fillRect(X, Y, 90, 5); g.fillRect(X, Y, 4, h); } } } });
  T.add({ space: r, depth: MID[r], sig: light, draw(g, q) { if (hidden(q)) return; g.globalAlpha = show(); clipRoom(g, T, r); g.drawImage(mixed(`room-${r}-mid`, light(q)), 0, 0); } });
  if (fore) T.add({ space: r, depth: r === 'post' ? 1.6 : 3.4, sig: q => light(q) + ',' + (T.handset?.(q) ?? 0), draw(g, q) { if (hidden(q)) return; g.globalAlpha = show(); clipRoom(g, T, r); if (r === 'phone') { const u = T.handset?.(q) ?? 0; g.shadowColor = 'rgba(10,30,36,.5)'; g.shadowBlur = 16 + 20 * u; g.shadowOffsetX = 6 + 12 * u; g.shadowOffsetY = 9 + 22 * u; g.translate(1300 * 0 + 950, 400); g.rotate(-.16 * u); g.translate(-950, -400 - 74 * u); } g.drawImage(mixed(`room-${r}-fore`, light(q)), 0, 0); } });
  T.add({ space: r, depth: .1, sig: light, draw(g, q) { const v = show(); if (v < .01 || !seen(T, r)) return; g.globalAlpha = v; const l = light(q) * (1 - .8 * T.swing(r, q)); g.drawImage(mixed('front', +l.toFixed(1)), 0, 0); } });
  if (r === 'book') pages(T); if (!T.flags.house) doorway(T, r); return T;
}
const MID = { post: 5, book: 4.4, till: 4.2, files: 4.6, phone: 4.2, ward: 4.8 }, seen = (T, r) => { const [a, x, y] = T.xf(r, 0); return x + 1860 * a > 0 && x + 60 * a < W && y + 960 * a > 0 && y + 36 * a < H; };
/** The box of a room, drawn as a box: the back wall far away, floor, ceiling and sides in narrow strips, each at its own depth. */
function shell(g, T, r, img) {
  const h = T.xf(r, 0), b = T.xf(r, 7); if (h[0] === 1 && !h[1] && !h[2] || h[0] < .4) { g.drawImage(img, 0, 0); return; }
  g.setTransform(1, 0, 0, 1, 0, 0); const [a, x, y] = b, k = CAM / (CAM + 7), X0 = 960 - 900 * k, X1 = 960 + 900 * k, Y0 = 540 - 504 * k, Y1 = 540 + 420 * k, dep = q => CAM * (1 / q - 1);
  for (const s of [-1, 1]) for (let i = 0, n = 14; i < n; i++) { const q0 = mix(1, k, i / n), q1 = mix(1, k, (i + 1) / n), xa = 960 + s * 900 * q0, xb = 960 + s * 900 * q1, A = T.to(r, dep(q0), xa, 0), B = T.to(r, dep(q1), xb, 0), m = T.xf(r, dep((q0 + q1) / 2)), l = Math.min(xa, xb), w = Math.abs(xb - xa), dx = Math.min(A[0], B[0]); g.drawImage(img, l, 0, w, H, dx - .5, m[2], Math.abs(B[0] - A[0]) + 1, H * m[0]); }
  for (const [e, c] of [[-1, 504], [1, 420]]) for (let i = 0, n = 10; i < n; i++) { const q0 = mix(1, k, i / n), q1 = mix(1, k, (i + 1) / n), ya = 540 + e * c * q0, yb = 540 + e * c * q1, A = T.to(r, dep(q0), 0, ya), B = T.to(r, dep(q1), 0, yb), m = T.xf(r, dep((q0 + q1) / 2)), u = 960 - 900 * q0, w = 1800 * q0; g.drawImage(img, u, Math.min(ya, yb), w, Math.abs(yb - ya), m[1] + u * m[0], Math.min(A[1], B[1]) - .5, w * m[0], Math.abs(B[1] - A[1]) + 1); }
  g.drawImage(img, X0, Y0, X1 - X0, Y1 - Y0, x + X0 * a - .5, y + Y0 * a - .5, (X1 - X0) * a + 1, (Y1 - Y0) * a + 1);
}

// ------------------------------------------------------------------ doors: two leaves of paper, a sign cut through both. A lock is real iron.
/** The two leaves of one room. They turn towards us about their hinges, in narrow upright strips. */
function doorway(T, r) {
  T.need('leaf-dark', 'leaf-lit', 'tin-dark', 'tin-lit'); const cache = {};
  const face = (l, big) => { const k = Math.round(l * 4) / 4, id = k + (big ? 'b' : 's'); if (cache[id]) return cache[id]; const z = big ? 1 : .3, c = board(1820 * z, 944 * z), g = c.g; g.scale(z, z); g.drawImage(got('leaf-dark'), 50, 26, 1820, 944, 0, 0, 1820, 944); if (k) { g.globalAlpha = k; g.drawImage(got('leaf-lit'), 50, 26, 1820, 944, 0, 0, 1820, 944); g.globalAlpha = 1; } sign(g, r, 910, 404, 1.35, k); return cache[id] = c; };
  T.add({ space: r, depth: -.5, sig: q => `${T.swing(r, q).toFixed(3)},${T.light(r, q).toFixed(2)},${T.doors[r].lock.at(q)}`, draw(g, q, t, T, a) {
    const sw = T.swing(r, q), near = a > .4 || !T.flags.house, l = T.light(r, q), locked = T.doors[r].lock.at(q); if (!seen(T, r) && a > .5) return; if (sw > .995) { if (near) { const f = face(l, 1); g.drawImage(f, 50, 26); } if (locked) hardware(g, 960, 664, { k: near ? 1 : 1.25, light: l * .4, near: a > 1.25 }); return; }
    const f = face(l, near), z = near ? 1 : .3, open = sw * Math.PI / 2, S = [], n = clamp(Math.round(900 * a * Math.cos(open * .98) / (near ? 5 : 12)), 6, near ? 160 : 36); g.setTransform(1, 0, 0, 1, 0, 0);                 // open: 0 = pointing at us, 90 degrees = shut
    const at = (s, u) => { const w = 900 * u, d = -.5 - w * Math.cos(open) / 96, k = CAM / (CAM + d), hx = s < 0 ? 60 : 1860, m = T.xf(r, d), x = 960 + (hx - 960 - s * w * Math.sin(open)) * k, y0 = 540 - 514 * k, y1 = 540 + 430 * k; return [x * m[0] + m[1], y0 * m[0] + m[2], y1 * m[0] + m[2]]; };
    for (const s of [-1, 1]) { const inside = s < 0 ? at(s, 1)[0] < at(s, 0)[0] : at(s, 1)[0] > at(s, 0)[0], A = at(s, 0), B = at(s, 1); g.save(); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(B[0], B[2]); g.lineTo(A[0], A[2]); g.closePath(); g.clip(); g.imageSmoothingQuality = 'medium'; for (let i = n - 1; i >= 0; i--) { const u0 = i / n, u1 = (i + 1) / n, A = at(s, u0), B = at(s, u1), x0 = Math.min(A[0], B[0]), x1 = Math.max(A[0], B[0]); if (x1 < 0 || x0 > W || x1 - x0 < .05) continue; const sx = s < 0 ? 10 + 900 * u0 : 1810 - 900 * u1, top = Math.min(A[1], B[1]), low = Math.max(A[2], B[2]); g.drawImage(f, sx * z, 0, 900 / n * z, 944 * z, x0 - .3, top, x1 - x0 + .6, low - top); }
      g.restore(); g.globalAlpha = (inside ? .30 : .42) * Math.cos(open); g.fillStyle = '#0c2a32'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(B[0], B[2]); g.lineTo(A[0], A[2]); g.fill(); g.globalAlpha = .85; g.strokeStyle = '#d6e6df'; g.lineWidth = Math.max(.8, 2 * a); g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(B[0], B[2]); g.stroke(); g.globalAlpha = 1; }
  } });
}
/** Cut a room's sign through a sheet: the lamp shines through a thin paper behind it. l: how bright, 0 to 1. The sign is 400 px across at k = 1. */
export function sign(g, r, x, y, k = 1, l = 1) { hole(g, SIGN[r], x, y, k, l); }
/** A sheet of dark paper with a keyhole in it, in front of everything: one looks through it into the scene behind, and the camera can go through it.
    const T = theatre(s, { room: 'till', zoom: .52 }); room(T, 'till'); keyhole(T, { space: 'till', depth: -22 }); T.go('till', 1, .9); */
export function keyhole(T, { space = null, x = 960, y = 540, k = 1, depth = -12, paper = '#17414c', until } = {}) {
  T.need('paper'); const r = 150, p = new Path2D(`M${x - 9000},${y - 9000} H${x + 9000} V${y + 9000} H${x - 9000} Z M${x - r * .62 * k},${y - 10 * k} A${r * k},${r * k} 0 1 1 ${x + r * .62 * k},${y - 10 * k} L${x + r * 1.02 * k},${y + r * 2.1 * k} L${x - r * .98 * k},${y + r * 2.12 * k} Z`), t1 = until === undefined ? 1e9 : T.s.at(until);
  return T.add({ space, depth, sig: q => q < t1 ? '1' : '', draw(g, q, t, T, a) { const near = CAM + depth * (space ? HK : 1) - T.c.z; if (near < 1.1 || q >= t1) return; g.save(); g.shadowColor = 'rgba(4,20,26,.8)'; g.shadowBlur = Math.min(90, 46 * a); g.shadowOffsetX = 10 * a; g.shadowOffsetY = 18 * a; g.fillStyle = paper; g.fill(p, 'evenodd'); g.restore(); const pat = got('paper') && g.createPattern(got('paper'), 'repeat'); if (pat) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = pat; g.fill(p, 'evenodd'); g.restore(); } g.strokeStyle = 'rgba(214,232,226,.9)'; g.lineWidth = 3.4; g.stroke(p); } });
}
/** Cut any shape (a Path2D) through a sheet and hang a lamp behind it. */
export function hole(g, p, x, y, k = 1, l = 1, { glow = ['#fff6da', '#f8e2ae', '#e6bd77'], r = 300, thick = 1, off = '#3f676e' } = {}) {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; const m = g.getTransform(), z = Math.hypot(m.a, m.b), R = 4 * r, rim = new Path2D(`M${-R},${-R} H${R} V${R} H${-R} Z`), d = 3.2 * thick; rim.addPath(p);
  g.save(); g.clip(p, 'evenodd'); g.fillStyle = off; g.fillRect(-R, -R, 2 * R, 2 * R); if (l > .004) { const G = g.createRadialGradient(r * .06, -r * .1, r * .06, 0, 0, r); G.addColorStop(0, glow[0]); G.addColorStop(.6, glow[1]); G.addColorStop(1, glow[2]); g.globalAlpha = l; g.fillStyle = G; g.fillRect(-R, -R, 2 * R, 2 * R); g.globalAlpha = 1; }
  g.translate(d, d * 1.3); g.shadowColor = l > .5 ? 'rgba(92,54,16,.62)' : 'rgba(6,24,30,.75)'; g.shadowBlur = 9 * z * thick; g.shadowOffsetX = 3 * z * thick; g.shadowOffsetY = 5 * z * thick; g.fillStyle = l > .5 ? '#a88f5e' : '#2c545c'; g.fill(rim, 'evenodd'); g.restore();          // the thickness of the card, and its shadow on the thin paper behind
  g.lineWidth = Math.max(1.1, 1.7 * thick); g.strokeStyle = l > .004 ? 'rgba(255,247,226,.92)' : 'rgba(206,226,222,.8)'; g.stroke(p); g.restore();
}
