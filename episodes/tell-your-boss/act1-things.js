// What the first half of the film builds on top of the world (world.js, things.js): shots with a lens of their own, Charles, corners that look out, tickets as a price, letters, a newspaper.
//
//   shots(s, [ [0, 'two', q => { const F = q.form({ pitch: 20 }); … }], ['But nearly', 'readers', q => { … }] ])
//     A scene is a row of shots, and every shot is cut hard. Each has its own lens, its own camera and its own clock (0 is the cut), so a cut may go anywhere in the world and the paper stays sharp.
//     q works like the scene itself: q.at('phrase'), q.on(…), q.tl, q.camSet, q.camTo, q.sfx, q.src(text). Things tick twelve times a second, and q.at() gives a moment on that beat; the camera and F.view glide.
//     The paper of a shot is baked when the shot is needed and given back when it is over: a scene of a minute costs no more memory than one of five seconds.
import { gsap } from 'gsap';
import { noise, lerp, clamp } from 'kit';
import { Lens, INKS, PAPERS, flow, canvas, pen2d, sheetOf, said, ring } from './world.js';
import { person, Brush, eye } from './people.js';
import { TONER, photocopy, OUTSIDE, face0, stub, imprint } from './things.js';
import { TYPE } from './press.js';

export const NOW = { at: -1, dur: 0.01 };       // something that stood there before the cut
const BEAT = 12, put = (el, k, v) => { const c = el._put ??= {}; if (c[k] !== v) { c[k] = v; el.style[k] = v; } };

// ------------------------------------------------------------------ sounds: the noises of the form itself, and what stands in for them as long as they are not there
const INDEX = await fetch('/studio/audio/sfx/index.json').then(r => r.json()).catch(() => ({}));
const INSTEAD = { punch: 'cutter', chad: 'tick', 'pen-click': 'click-soft', biro: 'pencil', staple: 'latch', perforation: 'paper-tear', carbon: 'paper-slide', 'photo-booth': 'slide', 'amb-bus': null };
/** The name of a sound that exists: snd('punch') is 'punch' if it is there, else what stands in for it. */
export const snd = n => INDEX[n] ? n : INSTEAD[n] === undefined ? n : INSTEAD[n];

// ------------------------------------------------------------------ shots
class Shot {
  constructor(s, start, name, fn, i) {
    Object.assign(this, { s, start, name, fn, i, W: s.W, H: s.H, ep: s.ep, id: s.id, theme: s.theme, rand: s.rand, lenses: [], ups: [], frames: [], glides: [], views: new Set() });
    this.el = s.html('<div class="shot" style="position:absolute;inset:0;overflow:hidden;display:none"><div class="back"></div><div class="world"></div><div class="hud"></div></div>', s.back); [this.back, this.world, this.hud] = this.el.children; this.root = this.el;
    this.cam = { x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0 }; this.driftV = { z: 1, x: 0, y: 0 };
    const line = () => gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'out' } }); this.things = line(); this.lens = line();      // two clocks: things tick, the lens glides
    const q = this, on = o => o && typeof o === 'object' && (q.views.has(o) || 'R' in o) ? q.lens : q.things, when = p => typeof p === 'string' ? q.at(p) : Math.max(0, p ?? 0);
    this.tl = { to(o, v, p) { on(o).to(o, v, when(p)); return this; }, from(o, v, p) { on(o).from(o, v, when(p)); return this; }, set(o, v, p) { on(o).set(o, v, when(p)); return this; }, fromTo(o, a, b, p) { on(o).fromTo(o, a, b, when(p)); return this; }, time(v) { q.things.time(v, true); q.lens.time(v, true); return this; } };
  }
  make() { this.words = this.s.words.map(w => ({ ...w, s: w.s - this.start, e: w.e - this.start })); this.fn(this); }
  /** The phrase as it is said in this shot: the first one from the cut on, if the scene says it more than once. */
  say(p, o = {}) { const z = typeof o === 'number' ? { offset: o } : o; if (z.n || p.startsWith('#')) return z; const N = w => w.toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/[^\p{L}\p{N}%$'.]/gu, '').replace(/^[.']+|[.']+$/g, ''), want = p.split(/\s+/).map(N).filter(Boolean), W = this.s.words, have = W.map(w => N(w.w)); let n = 0; for (let i = 0; i + want.length <= have.length; i++) if (want.every((w, k) => have[i + k] === w)) { n++; if (W[i].s >= this.start - 0.02) return { ...z, n }; } return z; }
  /** A phrase that is said before the cut or after the end of the shot is a mistake: say so. */
  own(p, v) { if (v < this.start - 0.35 || v > this.end + 0.35) this.fail(`"${p}" is said at ${v.toFixed(2)} s, but the shot runs from ${this.start.toFixed(2)} to ${this.end.toFixed(2)}`); return v - this.start; }
  /** A moment of this shot, on the beat of the things (a twelfth of a second or less before s.at()). */
  at(p, o) { return typeof p === 'number' ? p : Math.max(0, Math.floor(this.own(p, this.s.at(p, this.say(p, o))) * BEAT + 1e-4) / BEAT); }
  /** On the word itself, for a punch line: the nearest beat. */
  on(p, o) { return typeof p === 'number' ? p : Math.max(0, Math.round(this.own(p, this.s.on(p, this.say(p, o))) * BEAT) / BEAT); }
  arrive(p, o) { return typeof p === 'number' ? p : Math.max(0, Math.floor(this.own(p, this.s.arrive(p, this.say(p, o))) * BEAT + 1e-4) / BEAT); }
  form(o) { const F = new Lens(this, o); this.lenses.push(F); this.views.add(F.view); return F; }
  camSet(to) { Object.assign(this.cam, to); return this; }
  camTo(to, at = 0, dur = 1.2, ease = 'camera') { this.lens.to(this.cam, { ...to, duration: dur, ease }, typeof at === 'string' ? this.at(at) : Math.max(0, at)); return this; }
  /** The camera jumps inside a shot: a hard cut. For flat lenses only (pitch 0); a lens that looks at an angle bakes its paper for one stretch, so there a cut is a new shot. */
  cut(to, at) { const t = typeof at === 'string' ? this.at(at) : Math.max(0, at); (this.jumps ??= []).push(t); this.lens.set(this.cam, to, t); return this; }
  after(f) { this.ups.push(f); return this; }
  /** Stretches of this shot in which the camera runs so fast that the eye would see it jump from frame to frame: [[from, to], …]. They get motion blur, like the fast moves of the engine's own camera. */
  fast(fps = 30, limit = 24) {
    const out = [], c = this.cam, X = [[0, 0], [this.W, 0], [0, this.H], [this.W, this.H]]; let m = null; if (!this.lens.getChildren(false).length) return out;
    for (let t = 0; t < this.dur; t += 1 / fps) { this.lens.time(t || 1e-6, false); const n = [c.x, c.y, c.zoom]; if (m && !this.jumps?.some(j => j > t - 1.01 / fps && j <= t + 1e-6)) { const v = Math.max(...X.map(([x, y]) => { const wx = (x - this.W / 2) / m[2] + m[0], wy = (y - this.H / 2) / m[2] + m[1]; return Math.hypot((wx - n[0]) * n[2] + this.W / 2 - x, (wy - n[1]) * n[2] + this.H / 2 - y); })); if (v > limit) { const a = Math.max(0, t - 1.5 / fps), b = t + 0.5 / fps, l = out.at(-1); if (l && a <= l[1] + 2 / fps) l[1] = b; else out.push([a, b]); } } m = n; }
    this.lens.time(0); return out;
  }
  onFrame(f) { this.frames.push(f); return f; }
  glide(f) { this.glides.push(f); return f; }
  sfx(name, t, o) { const n = snd(name); if (n) this.s.sfx(n, this.start + this.at(t), o); return this; }
  /** The typebars: n letters from t on, one strike for every third, never quite even. */
  typing(t, n, { cps = 30, gain = -7 } = {}) { for (let i = 0; i < n; i += 3) this.sfx('typewriter', this.at(t) + i / cps * (0.94 + noise(i, 61) * 0.12), { gain: gain - noise(i, 62) * 2.5, rate: 0.97 + noise(i, 63) * 0.06 }); return this; }
  html(m, parent = this.world) { return this.s.html(m, parent); }
  css(x) { return this.s.css(x); }
  fail(m) { this.s.fail(`${this.name}: ${m}`); }
  /** The printed slip that names a source. at, until: moments of the shot. small: a second line. */
  src(text, { at = 0, until } = {}) { const e = this.html(`<div class="src">${text}</div>`, this.hud), a = this.at(at), b = until == null ? 1e9 : this.at(until); this.onFrame(t => put(e, 'visibility', t >= a && t < b ? 'inherit' : 'hidden')); return e; }
  async build() {
    if (this.ready) return; this.ready = true; for (const F of this.lenses) if (F.cv.width !== this.W) { F.cv.width = this.W; F.cv.height = this.H; }
    for (const f of this.ups) await f();
    for (const F of this.lenses) { const P = F.pads ?? []; P.findLast = () => { let k = 0; while (k + 1 < P.length && P[k + 1].t <= F.real + 1e-6) k++; return P[k]; }; F.last = ''; }      // which pad is needed is a question of the camera, and the camera does not tick
  }
  free() {
    if (!this.ready) return; this.ready = false; this.world.querySelectorAll('.fm-twin').forEach(e => e.remove());
    for (const F of this.lenses) { for (const sh of [...F.items, ...F.cards]) { sh.plates = []; sh.sh = sh.sc = null; for (const m of sh.marks) { m.sp = m.sh = m.sd = null; m.words?.forEach?.(w => { if (typeof w === 'object') w.sp = null; }); } } F.pad = F.glow = F.cams = null; F.props = {}; F.pads = []; F.cv.width = F.cv.height = 1; F.last = ''; }
  }
  apply(t) {
    const r = Math.max(0, t), k = Math.floor(r * BEAT + 1e-4) / BEAT; this.things.time(k || 1e-6, false); this.lens.time(r || 1e-6, false);
    const c = this.cam, d = this.driftV; put(this.world, 'transform', `translate(${this.W / 2}px,${this.H / 2}px) rotate(${c.rot}deg) scale(${c.zoom * d.z}) translate(${-(c.x + d.x)}px,${-(c.y + d.y)}px)`);
    for (const F of this.lenses) F.real = r; for (const f of this.frames) f(k); for (const f of this.glides) f(r);
  }
}
/** The scene as a row of shots: [[from, name, draw], …]. from: seconds, or the phrase on which the cut falls (0.1 s before it is said). */
export function shots(s, list) {
  const L = list.map(([from, name, fn], i) => new Shot(s, typeof from === 'number' ? from : s.at(from), name, fn, i)), now = t => { let k = 0; while (k + 1 < L.length && t >= L[k + 1].start - 1e-6) k++; return L[k]; }; let on = null;
  L.forEach((q, i) => { q.end = L[i + 1]?.start ?? s.dur; q.dur = q.end - q.start; if (q.dur < 0.2) s.fail(`the shot ${q.name} lasts ${q.dur.toFixed(2)} s`); }); L.forEach(q => q.make()); for (const q of L) for (const [a, b] of q.fast()) s.blur(q.start + a, Math.min(b, q.dur - 0.02) - a);
  s.before(async t => { const q = now(t); for (const z of L) if (Math.abs(z.i - q.i) > 1) z.free(); await q.build(); });
  s.onFrame(t => { const q = now(t); if (on !== q) { for (const z of L) put(z.el, 'display', z === q ? 'block' : 'none'); on = q; } q.apply(t - q.start); }); return L;
}

// ------------------------------------------------------------------ people
const STILL = { blink: 0, look: 0, down: 0, brow: 0, mouth: 0 };
/** Charles, the tax adviser that a hundred and ninety-five people imagined: round, tidy, a pencil moustache, hair that he combs with water. 400 by 520, like the others. */
export function charles(g, t, state = {}) {
  const z = { ...STILL, ...state }; for (const c of [g, t]) { c.save(); c.beginPath(); c.rect(0, 0, 400, 520); c.clip(); } const b = new Brush(g, t);
  b.tint('0,0 400,0 400,520 0,520', 0.12, true);
  b.bare('146,390 90,404 36,434 8,480 -2,524 402,524 392,480 364,434 310,404 254,390 200,440'); b.tint('146,390 90,404 36,434 8,480 -2,524 402,524 392,480 364,434 310,404 254,390 236,440 214,522 188,522 164,440', 0.5);
  b.s('146,390 88,406 36,434 8,482 -2,524', 6, 0.1, 0.1).s('254,390 312,406 364,434 392,482 402,524', 6, 0.1, 0.1); b.many('146,392 158,452 190,524|254,392 242,452 210,524', 6, 0.1, 0.1); b.many('150,396 116,420 134,440 122,452 186,524|250,396 284,420 266,440 278,452 214,524', 5, 0.1, 0.1);
  b.bare('100,226 94,268 102,316 122,352 152,378 168,392 200,420 232,392 248,378 278,352 298,316 306,268 300,226 282,152 200,116 118,152');
  b.tint('232,132 282,154 300,226 306,268 298,316 278,352 248,380 226,404 208,412 230,380 262,344 278,300 280,262 270,238 276,212 262,172', 0.34); b.tint('150,376 200,394 250,376 240,396 200,418 160,396', 0.42);
  // hair: a wet parting on the left, flat as a ruler; ears that stand out
  const H = '98,232 90,190 98,146 130,106 182,86 240,88 288,116 310,160 306,232 294,206 286,170 258,150 210,146 160,150 142,132 128,160 112,190'; b.ink(H); b.light('146,126 190,108 246,114 284,142', 4, 0.2, 0.4).light('150,138 196,124 246,130 276,152', 3.4, 0.2, 0.4).light('108,184 118,152 134,134', 3.4, 0.2, 0.4).light('140,128 134,108', 3, 0, 0.3);
  b.bare('98,238 82,232 76,258 86,286 100,288').s('98,236 82,232 76,258 86,286 102,288', 5).s('90,248 86,262 94,274', 2.8, 0.3, 0.3); b.bare('302,238 318,232 324,258 314,286 300,288').s('302,236 318,232 324,258 314,286 298,288', 5).s('310,248 314,262 306,274', 2.8, 0.3, 0.3);
  b.s('99,230 94,268 102,316 122,352 160,382 200,390 240,382 278,352 298,316 306,268 301,230', 6, 0.1, 0.1).s('160,384 176,400 200,404 224,400 240,384', 4, 0.3, 0.3);
  b.s([[130, 212 - z.brow * 6], [154, 200 - z.brow * 8], [182, 208 - z.brow * 5]], 7, 0.2, 0.4).s([[218, 208 - z.brow * 5], [246, 200 - z.brow * 8], [270, 212 - z.brow * 6]], 7, 0.4, 0.2);
  b.g.lineWidth = 5; for (const x of [156, 244]) { b.g.beginPath(); b.g.arc(x, 246, 33, 0, 7); b.g.stroke(); } b.s('189,240 200,234 211,240', 5, 0, 0).s('123,242 106,236', 4.6, 0, 0).s('277,242 294,236', 4.6, 0, 0);
  eye(b, 156, 248, 18, { lid: 0.22, look: z.look, blink: z.blink, down: z.down, side: -1, r: 6.6, lash: 5 }); eye(b, 244, 248, 18, { lid: 0.22, look: z.look, blink: z.blink, down: z.down, side: 1, r: 6.6, lash: 5 });
  b.s('200,262 206,284 212,294 200,302 188,297', 4.8, 0.3, 0.3); b.ink('200,316 178,314 156,322 176,324 200,322 224,324 244,322 222,314'); b.light('200,314 200,325', 3, 0, 0); b.s([[176, 340 - z.mouth * 2], [200, 343], [226, 339 - z.mouth * 4]], 4.6, 0.25, 0.25).s('188,356 200,359 214,356', 3, 0.4, 0.4); b.many('140,300 132,316 134,332|262,300 270,316 268,332', 3, 0.3, 0.6);
  // collar, a narrow tie, a pen in the pocket
  b.bare('166,392 146,404 172,444 200,424 228,444 254,404 234,392 200,420'); b.s('166,392 146,404 172,444 200,424', 4.6, 0.1, 0.1).s('234,392 254,404 228,444 200,424', 4.6, 0.1, 0.1); b.ink('190,426 210,426 214,444 208,456 216,524 184,524 192,456 186,444'); b.light('188,470 214,462', 3, 0, 0).light('186,492 216,484', 3, 0, 0).light('185,514 217,506', 3, 0, 0); b.s('296,470 344,470', 4, 0, 0).s('312,470 312,446', 6, 0, 0).s('326,470 326,452', 5, 0, 0);
  for (const c of [g, t]) c.restore();
}
/** Any drawing of 400 by 520 as a passport photograph, like photo() for the people of the world. faint: drawn in dashes, as somebody who is only imagined. */
export function portrait(draw, { x, y, rot = 0, k = 1, at = 0, states = { it: {} }, pick, shadow = 5 } = {}) {
  const make = z => d => sheetOf({ x: -220 * k, y: -280 * k, w: 440 * k, h: 560 * k, d, paper: [251, 251, 247], wear: 0.6, off: [1.6, -1.2], screen: 6.6 * Math.max(k, 0.8), draw: (g, t) => { for (const c of [g, t]) { c.scale(k, k); c.translate(-200, -260); } draw(g, t, z); } });
  return { x, y, rot, at, shadow, pick: pick ?? (() => Object.keys(states)[0]), states: Object.fromEntries(Object.entries(states).map(([n, z]) => [n, make(z)])) };
}
/** Is one of these short moments now? For a blink: blinks(t, [1.2, 3.4]). */
export const blinks = (t, T, d = 0.15) => T.some(b => t >= b && t < b + d);

// ------------------------------------------------------------------ marks of our own. They look like the marks of the world to a sheet: at, end, key, area, bake, draw
class Many {
  constructor(sheet, D, { bake, draw, at, end }) { Object.assign(this, { sheet, D, at, end, _bake: bake, _draw: draw, pos: { x: 0, y: 0, rot: 0, show: 1 } }); }
  key(t) { let n = 0; for (const q of this.D) n += q.key ? q.key(t) : q.t <= t ? 1 : 0; return n; }
  area() { return null; }
  async bake(d) { await this._bake(d, this); }
  draw(g, t) { this._draw(g, t, this); }
}
/** Corners of a paper that look out from behind small photographs, as if somebody had just pushed them there. places: [[x, y, w], …], the upper right corner of a photograph and its width; at: one moment each. They come up in two steps, clipped at the edge of the photograph. */
export function corners(sheet, places, { at, tilt = 0.34, color = INKS.form, paper = PAPERS.white } = {}) {
  const D = places.map((p, i) => ({ x: p[0], y: p[1], w: p[2], t: Array.isArray(at) ? at[i] : at, a: tilt + (noise(i, 5) - 0.5) * 0.3, i })), step = 1 / BEAT;
  return sheet.add(new Many(sheet, D, { at: Math.min(...D.map(q => q.t)), end: Math.max(...D.map(q => q.t)) + 2 * step, bake() {}, draw(g, t) {
    for (const q of D) { if (t < q.t) continue; const w = q.w, up = t < q.t + step ? 0.45 : 1; g.save(); g.beginPath(); g.rect(q.x - w * 1.2, q.y - w * 1.2, w * 2.4, w * 1.2); g.rect(q.x, q.y - w, w * 1.2, w * 2); g.clip(); g.translate(q.x - w * 0.26, q.y - w * 0.20 * up); g.rotate(q.a); g.fillStyle = `rgb(${paper})`; g.strokeStyle = `rgb(${color})`; g.lineWidth = Math.max(2, w * 0.034);
      g.fillRect(0, 0, w * 0.46, w * 0.6); g.strokeRect(0, 0, w * 0.46, w * 0.6); g.beginPath(); for (let j = 0; j < 2; j++) { g.moveTo(w * 0.08, w * (0.12 + j * 0.1)); g.lineTo(w * (0.38 - j * 0.1), w * (0.12 + j * 0.1)); } g.stroke(); g.restore(); } } }));
}
/** The small machine has been here: READ, many times, small. places: [[x, y, w], …], at: one moment for all, or one each. */
export function reads(sheet, places, { at = 0, every = 0, n = 1 } = {}) {
  const D = places.map((p, i) => ({ x: p[0], y: p[1], w: p[2], t: Array.isArray(at) ? at[i] : at + i * every, a: (noise(i, 31) - 0.5) * 0.34 })); let sp;
  return sheet.add(new Many(sheet, D, { at: Math.min(...D.map(q => q.t)), end: Math.max(...D.map(q => q.t)), bake(d) { const im = imprint.read(n), k = Math.max(0.2, D[0].w / im.w * d); const c = canvas(im.w * k, im.h * k), g = pen2d(c); g.setTransform(k, 0, 0, k, im.w * k / 2, im.h * k / 2); g.fillStyle = g.strokeStyle = `rgb(${INKS.machine})`; im(g); sp = { c, r: im.h / im.w }; }, draw(g, t) { for (const q of D) { if (t < q.t || !sp) continue; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.92; g.drawImage(sp.c, -q.w / 2, -q.w * sp.r / 2, q.w, q.w * sp.r); g.restore(); } } }));
}
/** Which of n are chosen: k numbers out of 0 … n - 1, spread out, always the same ones. */
export const some = (n, k, seed = 1) => Array.from({ length: n }, (_, i) => i).sort((a, b) => noise(a, seed) - noise(b, seed)).slice(0, k).sort((a, b) => a - b);
/** The places of a crowd of small photographs, for corners(): [[x of the right edge, y of the upper edge, w], …]. The same numbers as for crowd(). */
export const seats = ({ x = 0, y = 0, n = 100, cols = 20, w = 76, gap = 14 }) => Array.from({ length: n }, (_, i) => [x + (i % cols) * (w + gap) + w, y + Math.floor(i / cols) * (w * 1.3 + gap), w]);

// ------------------------------------------------------------------ paper from outside
const xs = (n, seed) => { const o = []; let i = 0, k = seed; while (i < n) { k = (k * 73 + 41) % 997; const m = Math.min(2 + k % 7, Math.max(1, n - i)); o.push('x'.repeat(m)); i += m + 1; } return o.join(' '); };
const EMAIL = [25, 22, 26, 15, 25, 23, 11];
/** One of the two emails: the same letter, line by line. k: its size. Returns the sheet; q.tick7 are the lines of the seven red ticks. */
export function email(F, { x, y, rot = 0, seed = 4, k = 1, staple = true, shadow = 7 } = {}) {
  const y0 = 296, w = 880 * k, h = 1060 * k, q = F.sheet({ x, y, w, h, rot, seed, ...TONER, shadow, print: photocopy(P => { P.text('Dear all,', 78 * k, 178 * k, { size: 66 * k, weight: 500, face: OUTSIDE }); [...EMAIL, 0, 9].forEach((m, j) => m && P.text(xs(m, j === 8 ? 31 : 7 + j), 80 * k, (y0 + j * 62) * k, { size: 42 * k, weight: 400, face: TYPE.face, keep: true, fat: 2.4 * k })); }, { w, h, seed: 3 }) });
  if (staple) q.fix('staple', { x: 110 * k, y: 56 * k, rot: -40, k: 0.9 * Math.max(k, 0.5) }); q.tick7 = EMAIL.map((_, j) => [[752, y0 + j * 62 - 18, 0.7], [766, y0 + j * 62 + 2, 1], [812, y0 + j * 62 - 48, 0.7]].map(([a, b, c]) => [a * k, b * k, c])); return q;
}
/** Handwriting to be looked at and not read: words out of m, n and u. */
export const scrawl = (words, seed = 1) => Array.from({ length: words }, (_, i) => Array.from({ length: 2 + Math.floor(noise(i, seed) * 6) }, (_, j) => 'mnuwnmuelr'[Math.floor(noise(i * 7 + j, seed + 1) * 10)]).join('')).join(' ');

// ------------------------------------------------------------------ a price is a strip of tickets
/** A strip of n tickets, each w by h, joined at their holes; to: 'right' or 'down'. draw(P, i, u, v, w, h) prints ticket i with its corner at u, v; without it, word and head are printed on every one. cut: after how many it is torn: then [first part, rest]. */
export function strip(F, { x, y, n, w = 66, h = 150, to = 'right', cut, word, head, draw, seed = 1, shadow = 5, rot = 0, size = 0.44, paper } = {}) {
  const R = to === 'right', print = draw ?? ((P, i, u, v) => { P.wall(u + w * 0.09, v + h * 0.06, w * 0.82, h * 0.88, 0.17); if (word) P.text(word, u + w / 2, v + h * 0.70, { size: w * size, wide: true, align: 'center', keep: true }); if (head) P.text(head, u + w / 2, v + h * 0.24, { size: w * 0.155, weight: 700, align: 'center', keep: true }); P.rule(u + w * 0.14, v + h * (word ? 0.30 : 0.24), u + w * 0.86, v + h * (word ? 0.30 : 0.24), Math.max(1.6, w * 0.03)); if (!word) P.num('', u + w / 2, v + h * 0.60, w * 0.21); });
  const make = (a, m) => { const holes = [], L = R ? h : w, r = clamp(L * 0.018, 1.8, 5.5), k = Math.max(5, Math.floor(L / (r * 3.7))); for (let i = 1; i < m; i++) holes.push({ depth: Math.min(2.2, r * 0.6), path: g => { for (let j = 0; j < k; j++) { const e = (j + 0.5) * L / k, X = R ? i * w : e, Y = R ? e : i * h; g.moveTo(X + r, Y); g.arc(X, Y, r, 0, 7); } } });
    return F.sheet({ x: R ? x + a * w : x, y: R ? y : y + a * h, w: R ? m * w : w, h: R ? h : m * h, seed: seed + a, rot, shadow, calm: 0.6, paper, edges: R ? { left: 'perf', right: 'perf' } : { top: 'perf', bottom: 'perf' }, holes, print: P => { for (let i = 0; i < m; i++) print(P, a + i, R ? i * w : 0, R ? 0 : i * h, w, h); } }); };
  return cut != null ? [make(0, cut), make(cut, n - cut)] : make(0, n);
}
/** A ticket with a word on it and a field for the fare, which nobody knows yet. Returns the sheet; the middle of the field is at q.fare. */
export function fare(F, { x, y, w = 1500, h = 600, word, rot = 0, seed = 5, size = 210, shadow = 10, note = 'Fare' } = {}) {
  const q = F.sheet({ x, y, w, h, rot, seed, shadow, edges: { left: 'perf', right: 'perf' }, print: P => { P.wall(30, 30, w - 60, h - 60, 0.17); P.bar(30, 30, w - 60, h * 0.19, 'Kelderby District Buses', { size: h * 0.10 }); P.text(word, 84, h * 0.66, { size, wide: true }); const bw = h * 0.50, bx = w - bw - 80, by = h * 0.36; P.room(bx, by, bw, bw); P.frame(bx, by, bw, bw, h * 0.014); P.text(note, bx + bw / 2, by + bw + h * 0.075, { size: h * 0.07, weight: 700, align: 'center' }); } });
  q.fare = [w - h * 0.25 - 80, h * 0.61]; return q;
}
/** Small photographs in rows, with places left out: skip(column, row). Returns [x, y, w] of every one. */
export function mob(P, { x, y, cols, rows, w, gap = 8, first = 0, n = 1e9, skip = () => false, draw = face0 }) { const at = []; P.art((g, t) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (skip(c, r) || at.length >= n) continue; const u = x + c * (w + gap), v = y + r * (w * 1.3 + gap); for (const z of [g, t]) z.clearRect(u, v, w, w * 1.3); draw(g, t, first + at.length, u, v, w); at.push([u, v, w]); } }); return at; }
/** Somebody who reads a newspaper: only the eyes look over it. */
export function reader(g, t, i, x, y, w) {
  face0(g, t, i, x, y, w); const k = w / 100, r = j => noise(i * 1.7 + j, 23); for (const c of [g, t]) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.rect(1.6, 1.6, 96.8, 126.8); c.clip(); c.translate(50, 67 + r(1) * 4); c.rotate((r(2) - 0.5) * 0.16); c.clearRect(-42, 0, 84, 90); }
  g.lineWidth = 2.2; g.strokeRect(-42, 0, 84, 90); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 90); g.stroke(); g.fillRect(-37, 6, 30, 6); g.fillRect(-37, 14, 20, 3.4); g.fillRect(6, 6, 31, 3.4); for (let j = 0; j < 7; j++) { g.globalAlpha = 0.8; g.fillRect(-37, 22 + j * 5.4, 30 - r(j + 5) * 9, 1.7); if (j > 2) g.fillRect(6, 22 + j * 5.4, 31 - r(j + 15) * 9, 1.7); g.globalAlpha = 1; } g.strokeRect(6, 13, 31, 21);
  for (const c of [g, t]) c.restore(); g.lineWidth = 3 * k; g.strokeRect(x, y, 100 * k, 130 * k);
}
/** One of the readers (or of the faces) blinks: the number, corner and width with which it was drawn, and when. */
export function blinker(sheet, i, x, y, w, at, dur = 0.16) {
  const k = w / 100, r = n => noise(i * 3.17 + n, 41), hw = 21 + r(1) * 8, cy = 56 + r(2) * 4, cx = 50 + (r(4) - 0.5) * 3, ey = cy - 2 + r(11) * 3, m = sheet.add(new Many(sheet, [{ t: at }, { t: at + dur }], { at, end: at + dur, bake() {}, draw(g, t) { if (t < at || t >= at + dur) return; g.fillStyle = `rgb(${PAPERS.white})`; g.strokeStyle = `rgb(${INKS.form})`; g.lineWidth = 2.6 * k; g.lineCap = 'round'; for (const s of [-1, 1]) { const u = x + (cx + s * hw * 0.42) * k, v = y + ey * k; g.beginPath(); g.arc(u, v, 4.6 * k, 0, 7); g.fill(); g.beginPath(); g.moveTo(u - 4 * k, v); g.lineTo(u + 4 * k, v + 0.5 * k); g.stroke(); } } })); return m;
}
export { face0 };
/** The cover of a bound report, 760 by 1000 at k 1. */
export function report(F, { x, y, k = 1, rot = 0, seed = 3, shadow = 12, title = 'Report', holes = true } = {}) { const w = 760 * k, h = 1000 * k; const q = F.sheet({ x, y, w, h, rot, seed, shadow, print: P => { P.wall(0, 0, w, h, 0.2); P.room(90 * k, 170 * k, 580 * k, 200 * k); P.frame(90 * k, 170 * k, 580 * k, 200 * k, 8 * k); P.text(title, 380 * k, 305 * k, { size: 108 * k, wide: true, align: 'center' }); P.greek(90 * k, 470 * k, 580 * k, 5, { lead: 40 * k, l: 11 * k, tint: 0.7 }); P.rule(34 * k, 0, 34 * k, h, 5 * k); } }); if (holes) q.fix('eyelet', { x: 70 * k, y: 70 * k, k: 0.8 * k }); return q; }
/** A plain car, seen from the side, about 300 wide at k 1; x, y: the middle of the ground under it. */
export function car(g, t, x, y, k = 1, kind = 0) { const b = new Brush(g, t); for (const c of [g, t]) { c.save(); c.translate(x, y); c.scale(k, k); } const body = [[-150, -34], [-148, -62], [-96, -74], [-58, -112 - kind * 8], [44, -112 - kind * 8], [92, -76], [142, -66], [152, -34]]; b.bare(body); if (kind % 2) b.ink(body); else { b.tint(body, 0.5); g.lineWidth = 6; b.path(g, body); g.stroke(); } const win = [[-78, -78], [-48, -102 - kind * 6], [-8, -102 - kind * 6], [-8, -78]], win2 = [[4, -78], [4, -102 - kind * 6], [36, -102 - kind * 6], [70, -78]]; for (const z of [win, win2]) { b.bare(z); g.lineWidth = 4; b.path(g, z); g.stroke(); } for (const u of [-88, 88]) { for (const c of [g, t]) { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(u, -26, 34, 0, 7); c.fill(); c.restore(); } g.beginPath(); g.arc(u, -26, 26, 0, 7); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(u, -26, 11, 0, 7); g.fill(); g.restore(); } for (const c of [g, t]) c.restore(); }
/** An empty place for a photograph, with a word in it. */
export const vacant = (P, x, y, w, h, word, size = 40) => { P.room(x, y, w, h); P.frame(x, y, w, h, 6); for (const [a, b] of [[x + 26, y + 26], [x + w - 26, y + 26], [x + 26, y + h - 26], [x + w - 26, y + h - 26]]) P.rule(a - 12, b, a + 12, b, 3), P.rule(a, b - 12, a, b + 12, 3); if (word) P.text(word, x + w / 2, y + h / 2 + size * 0.35, { size, weight: 700, align: 'center' }); };
void stub; void said; void ring; void person; void flow; void canvas; void pen2d; void lerp;
