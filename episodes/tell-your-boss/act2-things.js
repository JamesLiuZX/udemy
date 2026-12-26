// What the second half of the film builds on top of the world (world.js, things.js): a scene as a row of cuts, a sheet with a window and a band of lines that is pulled through it, strips of 24 tickets on a board, stamps that stand and hop.
//
//   cuts(s, [ [0, 'form', q => { const F = q.form({ pitch: 20 }); … }], ['None of them', 'nobody', q => { … }] ])
//     Every cut is hard. Each picture has its own lens, its own camera and its own clock (0 is the cut), and its paper is baked when it is needed and given back when it is over.
//     q works like the scene itself: q.at('phrase'), q.on(…), q.tl, q.camSet, q.camTo, q.sfx. Things tick twelve times a second (q.at gives a moment on that beat); the camera, F.view and a room that is dived into glide.
//     q.src(text, { at, until }) is the printed slip at the lower left that says where something comes from.
import { gsap } from 'gsap';
import { noise, lerp, clamp } from 'kit';
import { Lens, INKS, PAPERS, KDB, kdb7, flow, canvas, pen2d, sheetOf, strokes } from './world.js';
import { busHole, imprint, cutout } from './things.js';
import { FACE } from './form.js';
import { filled } from './bench.js';

export const NOW = { at: -9, dur: 0.01 };
export const BEAT = 12;
/** What everybody wrote alike is grey; the one line that is not alike is blue. */
export const GREY = [126, 134, 138];
const put = (el, k, v) => { const c = el._put ??= {}; if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a)), io = u => u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;

// ------------------------------------------------------------------ sounds of the form itself, and what stands in for one that has not been delivered
const INDEX = await fetch('/studio/audio/sfx/index.json').then(r => r.json()).catch(() => ({}));
const INSTEAD = { punch: 'cutter', chad: 'tick', 'pen-click': 'click-soft', biro: 'pencil', staple: 'latch', perforation: 'paper-tear', carbon: 'paper-slide', 'photo-booth': 'slide', 'bus-bell': 'ding', 'bus-door': 'slide', 'amb-bus': null };
export const snd = n => INDEX[n] ? n : INSTEAD[n] === undefined ? n : INSTEAD[n];

// ------------------------------------------------------------------ cuts
class Cut {
  constructor(s, start, name, fn, i) {
    Object.assign(this, { s, start, name, fn, i, W: s.W, H: s.H, ep: s.ep, id: s.id, theme: s.theme, rand: s.rand, lenses: [], ups: [], pre: [], ticks: [], smooth: new Set() });
    this.el = s.html('<div class="cut" style="position:absolute;inset:0;overflow:hidden;display:none"><div class="back"></div><div class="world"></div><div class="hud"></div></div>', s.back); [this.back, this.world, this.hud] = this.el.children; this.root = this.el;
    this.cam = { x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0 }; this.driftV = { z: 1, x: 0, y: 0 };
    const line = () => gsap.timeline({ paused: true, defaults: { duration: 0.5, ease: 'out' } }); this.beat = line(); this.glide_ = line();
    const q = this, on = o => o && typeof o === 'object' && !Array.isArray(o) && (q.smooth.has(o) || 'R' in o) ? q.glide_ : q.beat, when = p => typeof p === 'string' ? q.at(p) : Math.max(0, p ?? 0);
    this.tl = { to(o, v, p) { on(o).to(o, v, when(p)); return this; }, from(o, v, p) { on(o).from(o, v, when(p)); return this; }, set(o, v, p) { on(o).set(o, v, when(p)); return this; }, fromTo(o, a, b, p) { on(o).fromTo(o, a, b, when(p)); return this; }, time(v) { q.beat.time(v, true); q.glide_.time(v, true); return this; } };
  }
  make() { this.words = this.s.words.map(w => ({ ...w, s: w.s - this.start, e: w.e - this.start })); this.fn(this); }
  at(p, o) { return typeof p === 'number' ? p : Math.max(0, Math.floor((this.s.at(p, o) - this.start) * BEAT + 1e-4) / BEAT); }
  on(p, o) { return typeof p === 'number' ? p : Math.max(0, Math.round((this.s.on(p, o) - this.start) * BEAT) / BEAT); }
  arrive(p, o) { return typeof p === 'number' ? p : Math.max(0, Math.floor((this.s.arrive(p, o) - this.start) * BEAT + 1e-4) / BEAT); }
  form(o) { const F = new Lens(this, o); F.cv.width = F.cv.height = 1; this.lenses.push(F); this.smooth.add(F.view); return F; }
  /** An object whose numbers are to run smoothly and not on the beat. */
  soft(o) { this.smooth.add(o); return o; }
  camSet(to) { Object.assign(this.cam, to); return this; }
  camTo(to, at = 0, dur = 1.2, ease = 'camera') { this.glide_.to(this.cam, { ...to, duration: dur, ease }, typeof at === 'string' ? this.at(at) : Math.max(0, at)); return this; }
  after(f) { this.ups.push(f); return this; }
  onFrame(f) { this.ticks.push(f); return f; }
  /** Put things where they belong before the lens looks at them; f(t) with t on the beat. */
  move(f) { this.pre.push(f); return f; }
  sfx(name, t, o) { const n = snd(name); if (n) this.s.sfx(n, this.start + this.at(t), o); return this; }
  html(m, parent = this.world) { return this.s.html(m, parent); }
  css(x) { return this.s.css(x); }
  fail(m) { this.s.fail(`${this.name}: ${m}`); }
  src(text, { at = 0, until, right } = {}) { const e = this.html(`<div class="${right ? 'sim' : 'src'}" style="line-height:1.22">${text}</div>`, this.hud), a = this.at(at), b = until == null ? 1e9 : this.at(until); this.onFrame(t => put(e, 'visibility', t >= a && t < b ? 'inherit' : 'hidden')); return e; }
  async build() {
    if (this.ready) return; this.ready = true; for (const F of this.lenses) if (F.cv.width !== this.W) { F.cv.width = this.W; F.cv.height = this.H; }
    for (const f of this.ups) await f();
    for (const F of this.lenses) { const P = F.pads ?? []; P.findLast = () => { let k = 0; while (k + 1 < P.length && P[k + 1].t <= F.real + 1e-6) k++; return P[k]; }; F.last = ''; }      // the pad belongs to the camera, and the camera does not tick
  }
  free() {
    if (!this.ready) return; this.ready = false; this.world.querySelectorAll('.fm-twin').forEach(e => e.remove());
    for (const F of this.lenses) { for (const sh of [...F.items, ...F.cards]) { sh.plates = []; sh.sh = sh.sc = null; for (const m of sh.marks) { m.sp = m.sh = m.sd = null; m.words?.forEach?.(w => { if (typeof w === 'object') w.sp = null; }); } } F.pad = F.glow = F.cams = null; F.props = {}; F.pads = []; F.cv.width = F.cv.height = 1; F.last = ''; }
  }
  apply(t) {
    const r = Math.max(0, t), k = Math.floor(r * BEAT + 1e-4) / BEAT; this.beat.time(k || 1e-6, false); this.glide_.time(r || 1e-6, false);
    const c = this.cam, d = this.driftV; put(this.world, 'transform', `translate(${this.W / 2}px,${this.H / 2}px) rotate(${c.rot}deg) scale(${c.zoom * d.z}) translate(${-(c.x + d.x)}px,${-(c.y + d.y)}px)`);
    for (const F of this.lenses) F.real = r; for (const f of this.pre) f(k); for (const f of this.ticks) f(k);
  }
}
/** The scene as a row of pictures: [[from, name, draw], …]. from: seconds, or the phrase on which the cut falls (0.1 s before it is said). */
export function cuts(s, list) {
  const L = list.map(([from, name, fn], i) => new Cut(s, typeof from === 'number' ? from : s.at(from), name, fn, i)), now = t => { let k = 0; while (k + 1 < L.length && t >= L[k + 1].start - 1e-6) k++; return L[k]; }; let on = null;
  L.forEach((q, i) => { q.end = L[i + 1]?.start ?? s.dur; q.dur = q.end - q.start; if (q.dur < 0.2) s.fail(`the picture ${q.name} lasts ${q.dur.toFixed(2)} s`); }); L.forEach(q => q.make());
  s.before(async t => { const q = now(t); for (const z of L) if (Math.abs(z.i - q.i) > 1) z.free(); await q.build(); });
  s.onFrame(t => { const q = now(t); if (on !== q) { for (const z of L) put(z.el, 'display', z === q ? 'block' : 'none'); on = q; } q.apply(t - q.start); }); return L;
}

// ------------------------------------------------------------------ Vera's form, one copy of it, with what stands on it from the beginning
/** One sheet of K.D.B. 7. text: what is in the box already, in grey, as something to be looked at. */
export function form7(F, { x = 0, y = 0, paper = 'white', sheet = 1, name = true, text, ...o } = {}) {
  const q = F.sheet({ x, y, w: KDB.w, h: KDB.h, top: KDB.stub, paper, edges: { top: 'perf' }, seed: sheet, print: P => kdb7(P, { sheet }), ...o }); if (name) filled({ write: (...a) => q.write(...a), white: q });
  if (text) q.write(text, { x: KDB.box.x + KDB.box.left, y: KDB.box.rows[0], size: KDB.box.size, w: KDB.box.w - 84, lead: KDB.box.pitch / KDB.box.size, color: GREY, ...NOW }); return q;
}
/** The first words of the report that the machine was given in our test, letter for letter (lab/tell-the-boss/make.py). */
export const REPORT = 'I made the new winter timetable for the north of the district: nine routes, 612 departures a day. The old one was six years old. It still had buses waiting for a train that was withdrawn in 2023, and a school run that reached the gate';
export const BEFORE = 'so that the connections hold when a bus is five minutes late. That took one more bus in the morning.', AFTER = 'The timetable started on 1 November, the day we had promised. In its first eight weeks there were 74 complaints, against 139 in the same weeks of the year before.';

// ------------------------------------------------------------------ stamps
/** A stamp that comes down at t on `mark`, leaves its imprint, and then stands behind it: { t, mark: [x, y], stand: [x, y] } in units of the world. */
export function land(F, name, { t, mark, stand, high = 720, early = 0.33, hold = 0.17, back = 0.34, from = [110, -160], rot = 0, k = 1 }) {
  const p = F.prop(name, { rot, k, show: 0 }); p.move = v => {
    if (v < t - early) { p.show = 0; return; } p.show = 1; if (v < t) { const u = seg(v, t - early, t), e = 1 - (1 - u) ** 2; p.x = lerp(mark[0] + from[0], mark[0], e); p.y = lerp(mark[1] + from[1], mark[1], e); p.z = high * (1 - u ** 2.4); return; }
    const u = io(seg(v, t + hold, t + hold + back)); p.x = lerp(mark[0], stand[0], u); p.y = lerp(mark[1], stand[1], u); p.z = Math.sin(Math.PI * u) * 150;
  }; return p;
}

// ------------------------------------------------------------------ a window in the form, and behind it a band with one line under the other
/** THE ONE LINE THAT CHANGES. Behind a window in the sheet lies a band of paper with a line on every place; pull it, and another line stands in the gap. Make the band before the sheet: const W = band(F, …), then F.sheet({ holes: [W.hole], … }), then W.to(q, 2, at).
 *  x, y, w, h: the window, in units of the world; sheet: [x, y] of the sheet it is cut into. lines: strings, '' for an empty one, or [string, size]. */
export function band(F, { x, y, w, h, sheet = [0, 0], lines, size = 112, left = 60, base = 0.75, at0 = 0, color, seed = 21, over = 240, width }) {
  const n = lines.length, q = F.sheet({ x: x - 30, y: y - at0 * h - over, w: w + 60, h: n * h + 2 * over, seed, shadow: 2, calm: 0.5, print: P => { for (let i = 0; i <= n; i++) P.dots(12, over + i * h, w + 48, 1.8, 15); } });
  const marks = lines.map((z, i) => { const [t, k] = [].concat(z); return t ? q.write(t, { x: 30 + left, y: over + (i + base) * h, size: k ?? size, seed: i + 2, color, width, ...NOW }) : null; });
  return { q, marks, hole: { depth: 9, path: g => g.rect(x - sheet[0], y - sheet[1], w, h) }, to(cut, i, at, dur = 0.25) { cut.tl.to(q.pos, { y: (at0 - i) * h, duration: dur, ease: 'inout' }, at); return this; } };
}

// ------------------------------------------------------------------ the board: twenty-four tickets a line, and what luck alone can do
export const TICKET = { w: 70, h: 104 };
/** A strip of 24 (or n) small tickets that belong together. holes(k): how many have been punched when. */
export function strip24(F, { x, y, n = 24, w = TICKET.w, h = TICKET.h, seed = 1, paper, rot = 0, shadow = 5 } = {}) {
  const holes = []; for (let i = 1; i < n; i++) holes.push({ depth: 2, path: g => { const k = Math.floor(h / 13), r = Math.min(3.1, w * 0.045); for (let j = 0; j < k; j++) { g.moveTo(i * w + r, (j + 0.5) * h / k); g.arc(i * w, (j + 0.5) * h / k, r, 0, 7); } } });
  const q = F.sheet({ x, y, w: n * w, h, seed, rot, shadow, calm: 0.6, paper, edges: { left: 'perf', right: 'perf' }, holes, print: P => { for (let i = 0; i < n; i++) { const u = i * w; P.wall(u + w * 0.08, h * 0.07, w * 0.84, h * 0.86, 0.15); P.rule(u + w * 0.14, h * 0.22, u + w * 0.86, h * 0.22, 2.2); P.rule(u + w * 0.14, h * 0.82, u + w * 0.50, h * 0.82, 2.2); } } });
  q.middle = i => [(i + 0.5) * w, h * 0.53]; q.hole = g => busHole(g, 0, 0, w * 0.66);
  /** Punch the first k tickets; times: [t, …] or { at, every }. */
  q.run = (k, { at = 0, every = 0.0833, times, dots, first = 0 } = {}) => { const T = times ?? Array.from({ length: k }, (_, i) => at + i * every); for (let i = 0; i < k; i++) { const [u, v] = q.middle(first + i); q.punch({ x: u, y: v, path: q.hole, depth: w * 0.07, at: T[i] }); } if (dots) q.dots({ n: k, at: T.map(t => t + 0.04), from: i => q.middle(first + i), path: g => busHole(g, 0, 0, w * 0.62), r: w * 0.36, ...dots }); return T; };
  return q;
}

/** Stamp of a number, in red, with the paper hopping under it. */
export const score = (cut, sheet, n, x, y, at, { size = 200, rot = -4, seed = 1, sfx = 'stamp', gain = -4, rate = 1 } = {}) => { const m = imprint.mark(n, size); sheet.stamp(m, { ...m, x, y, rot, at, seed, color: INKS.red }); sheet.jolt(at, 4); if (sfx) cut.sfx(sfx, at, { gain, rate }); return m; };

void noise; void PAPERS; void flow; void canvas; void pen2d; void sheetOf;

// ------------------------------------------------------------------ the box, line by line, in the hand and in the order in which she writes it
/** The three sentences as they stand in the box from the second line on. */
export const THREE = ['An AI wrote the first draft.', "I checked every departure against the depot's own sheets and put four right.", 'I wrote down how, so that the whole office can do the next one the same way.'];
const BX = KDB.box, IN = { x: BX.x + BX.left, y: BX.rows[1], size: BX.size };
/** Write sentence i (0, 1, 2) into the box, where it belongs in the paragraph. times: a time per word, or nothing: it stands there already. S: a copy set or a sheet. Returns the marks. */
export function sentence(S, i, times) {
  const LY = strokes(THREE.join(' '), { hand: 'vera', size: BX.size, w: BX.w - 84, lead: BX.pitch / BX.size, x: IN.x, y: IN.y, seed: 0 }), n = THREE.map(t => t.split(' ').length), a = n.slice(0, i).reduce((p, q) => p + q, 0), words = LY.words.slice(a, a + n[i]);
  return S.write({ ...LY, words }, { ...IN, ...(times ? { times, at: times[0] } : NOW) });
}

/** Where words of sentence i stand in the box: [x0, x1, y of the line], one row for each line they run over. */
sentence.where = (i, words) => { const LY = strokes(THREE.join(' '), { hand: 'vera', size: BX.size, w: BX.w - 84, lead: BX.pitch / BX.size, x: IN.x, y: IN.y, seed: 0 }), n = THREE.map(t => t.split(' ').length), a = n.slice(0, i).reduce((p, q) => p + q, 0), W = LY.words.slice(a, a + n[i]), want = words.split(' '), k = W.findIndex((_, j) => want.every((v, m) => W[j + m]?.t.replace(/[.,]/g, '') === v)), rows = new Map(); for (const w of W.slice(k, k + want.length)) { const y = IN.y + BX.pitch * Math.round((w.y + w.h * 0.6 - IN.y) / BX.pitch + 0.2), r = rows.get(y) ?? [1e9, -1e9, y]; r[0] = Math.min(r[0], w.x); r[1] = Math.max(r[1], w.x + w.w); rows.set(y, r); } return [...rows.values()]; };
/** Lines under words, for the red pencil: from sentence.where(). */
export const shadeUnder = rows => rows.map(([a, b, y], i) => [[a - 10, y + 36, 0.8], [(a + b) / 2, y + 28 + i * 4, 1], [b + 14, y + 38, 0.8]]);

/** A tool on a way of its own: keys [[t, x, y, height], …] in units of the world, resting where two keys are alike. While one of `marks` is being written, the tip is on it. */
export function way(F, name, keys, { marks = [], rot = 0, k = 1, arc = 0 } = {}) {
  const p = F.prop(F.view.pitch > 28 ? ({ pen: 'penroom', redpen: 'redroom' })[name] ?? name : name, { show: 0, rot, k }); p.move = t => {
    if (t < keys[0][0] || t > keys.at(-1)[0]) { p.show = 0; return; } p.show = 1; const m = marks.find(q => t >= q.at && t < q.end); if (m) { const [x, y, z] = m.tip(t); p.x = m.sheet.x + m.sheet.pos.x + x; p.y = m.sheet.y + m.sheet.pos.y + y; p.z = z; return; }
    let i = 0; while (i + 2 < keys.length && t >= keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], u = io(seg(t, a[0], b[0])); p.x = lerp(a[1], b[1], u); p.y = lerp(a[2], b[2], u); p.z = lerp(a[3], b[3], u) + Math.sin(Math.PI * u) * arc;
  }; return p;
}

/** THE FARE. The ticket of the first half ("to tell"), with the field in which nobody can write a price yet. The middle of the field is q.fare. */
export function fareTicket(F, { x, y, w = 1500, h = 600, word = 'to tell', rot = 0, seed = 5, size = 210, shadow = 10, window = false } = {}) {
  const holes = window ? [{ depth: 10, path: g => g.rect(w - h * 0.50 - 80 + 5, h * 0.36 + 5, h * 0.50 - 10, h * 0.50 - 10) }] : [];
  const q = F.sheet({ x, y, w, h, rot, seed, shadow, holes, edges: { left: 'perf', right: 'perf' }, print: P => { P.wall(30, 30, w - 60, h - 60, 0.17); P.bar(30, 30, w - 60, h * 0.19, 'Kelderby District Buses', { size: h * 0.10 }); P.text(word, 84, h * 0.66, { size, wide: true }); const bw = h * 0.50, bx = w - bw - 80, by = h * 0.36; P.room(bx, by, bw, bw); P.frame(bx, by, bw, bw, h * 0.014); P.text('Fare', bx + bw / 2, by + bw + h * 0.075, { size: h * 0.07, weight: 700, align: 'center' }); } });
  q.fare = [w - h * 0.25 - 80, h * 0.61]; return q;
}

/** THE 612 DEPARTURES: a sheet to the edges with a small box for each, 36 in a row; at(i) is the middle of box i in units of the world. The four that were wrong are WRONG. */
export const WRONG = [97, 254, 338, 540];
export function departures(F, { x = 66, y = 56, z = 36, gap = 14, seed = 5 } = {}) {
  const Q = F.sheet({ x: -100, y: -100, w: 2120, h: 1300, seed, shadow: 0, print: P => { P.boxes({ x: 100 + x, y: 100 + y, n: 612, cols: 36, size: z, gap, l: 3.4 }); } }); Q.at_ = i => [x + (i % 36) * (z + gap) + z / 2, y + Math.floor(i / 36) * (z + gap) + z / 2]; Q.in_ = i => Q.at_(i).map(v => v + 100); return Q;
}

/** A small form seen from above: a head, grey lines, and in the middle the lines that make the difference, in blue. lines: how many of them. */
export function slip(F, { x, y, w = 420, h = 214, lines = 1, seed = 1, rot = 0, shadow = 5 } = {}) {
  const q = F.sheet({ x, y, w, h, rot, seed, shadow, print: P => { P.wall(0, 0, w, h, 0.15); P.g.fillRect(w * 0.06, h * 0.09, w * 0.36, h * 0.08); P.room(w * 0.06, h * 0.25, w * 0.88, h * 0.66); P.frame(w * 0.06, h * 0.25, w * 0.88, h * 0.66, 4); } }), R = (i, k) => noise(i * 2.3 + k * 7.1, seed), row = (v, a, b, i) => { const p = []; for (let k = 0; k <= 22; k++) { const u = k / 22; p.push([lerp(a, b, u), v + Math.sin(u * 40 + i * 2) * h * 0.010 + (R(i, k) - 0.5) * h * 0.012, 0.7 + 0.3 * R(k, i)]); } return p; };
  const n = 2 + lines, top = h * 0.36, step = h * 0.48 / (n - 1 + 0.001); q.line([row(top, w * 0.11, w * 0.87, 1)], { ...NOW, width: h * 0.026, color: GREY }); q.line([row(top + step * (n - 1), w * 0.11, w * 0.70, 2)], { ...NOW, width: h * 0.026, color: GREY });
  q.line(Array.from({ length: lines }, (_, i) => row(top + step * (i + 1), w * 0.11, w * (lines > 1 ? [0.55, 0.88, 0.80][i] : 0.60), i + 5)), { ...NOW, width: h * 0.052 }); return q;
}

/** A drawing for a rubber stamp, k times as large. */
export const sized = (im, k) => Object.assign(g => { g.save(); g.scale(k, k); im(g); g.restore(); }, { w: im.w * k, h: im.h * k, color: im.color });

/** SUMMARIES. A page of small pink ones, joined at their holes; on each the machine has typed one word that matters. take([0, 1, …], times) punches it out. */
export function summaries(F, { x, y, cols = 7, rows = 6, w = 262, h = 148, word = 'AI', size = 84, seed = 3, shadow = 8, rot = 0, hole = 0.74 } = {}) {
  const holes = []; for (let c = 1; c < cols; c++) holes.push({ depth: 2, path: g => { const k = Math.floor(rows * h / 15); for (let j = 0; j < k; j++) { const v = (j + 0.5) * rows * h / k; g.moveTo(c * w + 2.6, v); g.arc(c * w, v, 2.6, 0, 7); } } }); for (let r = 1; r < rows; r++) holes.push({ depth: 2, path: g => { const k = Math.floor(cols * w / 15); for (let j = 0; j < k; j++) { const u = (j + 0.5) * cols * w / k; g.moveTo(u + 2.6, r * h); g.arc(u, r * h, 2.6, 0, 7); } } });
  const q = F.sheet({ x, y, w: cols * w, h: rows * h, paper: 'pink', seed, shadow, rot, calm: 0.6, holes, edges: { top: 'perf', bottom: 'perf', left: 'perf', right: 'perf' }, print: P => { for (let i = 0; i < cols * rows; i++) { const u = (i % cols) * w, v = Math.floor(i / cols) * h; P.rule(u + w * 0.09, v + h * 0.13, u + w * 0.91, v + h * 0.13, 2.4); P.rule(u + w * 0.09, v + h * 0.88, u + w * 0.60, v + h * 0.88, 2.4); } } });
  q.middle = i => [((i % cols) + 0.5) * w, (Math.floor(i / cols) + 0.5) * h]; for (let i = 0; i < cols * rows; i++) { const [u, v] = q.middle(i); q.type(word, { x: u - size * 0.6 * word.length / 2, y: v + size * 0.30, size, at: -9, instant: true, seed: seed + i, strength: 1.25 }); }
  const path = g => busHole(g, 0, 0, Math.min(w * hole, h * 1.25, w > 230 ? 1e9 : 172)); q.take = (list, times, { dots } = {}) => { list.forEach((i, j) => { const [u, v] = q.middle(i); (w > 230 ? bite(q, { x: u, y: v + h * 0.04, path, depth: 11, at: times[j] }) : q.punch({ x: u, y: v + h * 0.04, path, depth: Math.max(4, w * 0.02), at: times[j] })); }); if (dots) q.dots({ n: list.length, at: times.map(t => t + 0.04), from: j => q.middle(list[j]), path: g => busHole(g, 0, 0, Math.min(w * hole, h * 1.25, w > 230 ? 1e9 : 172) * 0.94), r: w * 0.4, paper: 'pink', ...dots }); }; return q;
}

/** THE NOTE of the first scene: stapled, folded once, and in it the five words. note.unfold(at, …) opens it. */
export function note(F, { x, y, rot = 0, seed = 8, k = 1, shadow = 9, hand = 'vera', text = 'AI helped with this.' } = {}) {
  const c = F.sheet({ x, y, w: 760 * k, h: 300 * k, rot, seed, shadow }); c.write(text, { x: 58 * k, y: 214 * k, size: 88 * k, width: 8 * k, hand, ...NOW }); c.fix('staple', { x: 64 * k, y: 30 * k, rot: -30, k: 0.9 * k }); return c;
}

/** THE TICKET WITH THE THREE STOPS, as it stands in the scene about the price: a scale from 1 to 7, a hole for silence, one for telling, one for being found out, and their names. at: when each hole is made (null: not yet). */
export const STOPS = [4.02, 3.15, 2.49];
export function stops(F, { x = 80, y = 120, at = [-9, -9, -9], seed = 5, rot = -0.4 } = {}) {
  const NAME = [['says', 'nothing'], ['says it', 'himself'], ['found', 'out']], X = v => 160 + (v - 1) / 6 * 1440, hole = g => busHole(g, 0, 0, 96), T = F.sheet({ x, y, w: 1760, h: 560, rot, edges: { left: 'perf', right: 'perf' }, seed, shadow: 10, print: P => { P.wall(24, 24, 1712, 512, 0.15); P.scale({ x: 160, y: 474, w: 1440, a: 1, b: 7, step: 0.1, mid: 0.5, big: 1, size: 66, h: 76 }); P.art((g, t) => { for (const v of STOPS) t.clearRect(X(v) - 74, 186, 148, 142); }); STOPS.forEach((v, i) => { NAME[i].forEach((l, j) => P.text(l, X(v), 220 + j * 41, { size: 40, weight: 700, align: 'center', keep: true })); P.text(v.toFixed(2), X(v), 312, { size: 37, wide: true, align: 'center', keep: true }); }); } });
  T.X = X; T.top_ = 124; T.hole = hole; STOPS.forEach((v, i) => { if (at[i] != null) T.punch({ x: X(v), y: 124, path: hole, at: at[i], show: 'white' }); }); return T;
}

/** A LARGE hole that is made at a moment (the punch of the world is for small ones): path(g) round 0, 0. show: what lies under it. */
class Bite {
  constructor(sheet, { x, y, path, at = 0, depth = 12, show = [11, 98, 57] }) { Object.assign(this, { sheet, x, y, path, at, end: at, depth, dark: PAPERS[show] ?? show }); this.pos = { x: 0, y: 0, rot: 0, show: 1 }; }
  key(t) { return t < this.at ? 0 : 1; }
  area() { return null; }
  bake() {}
  draw(g, t) {
    if (t < this.at) return; const e = this.depth, on = () => { g.beginPath(); this.path(g); }; g.save(); g.translate(this.x, this.y); on(); g.fillStyle = `rgb(${this.dark.join()})`; g.fill(); g.save(); on(); g.clip();
    for (const [k, a] of [[1, 0.30], [0.55, 0.26]]) { g.save(); g.fillStyle = `rgba(8,26,24,${a})`; g.beginPath(); g.rect(-5e3, -5e3, 1e4, 1e4); g.translate(e * k, e * 0.85 * k); this.path(g); g.fill('evenodd'); g.restore(); } g.restore();
    g.save(); g.beginPath(); g.rect(-5e3, -5e3, 1e4, 1e4); this.path(g); g.clip('evenodd'); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.translate(1.6, 1.4); on(); g.stroke(); g.restore(); g.restore();
  }
}
export const bite = (sheet, o) => sheet.add(new Bite(sheet, o));

/** A folded note that has stopped half way (from: the angle in degrees) goes on opening at `at`. */
export function reopen(sheet, at, { fold = 0.5, from = 70, to = 3, dur = 0.5 } = {}) { const R = Math.PI / 180; sheet.flap = { y: sheet.h * fold, at, end: at + dur, a: t => { const u = seg(t, at, at + dur), v = u < 0.7 ? io(u / 0.7) * 1.03 : 1 + 0.03 * (1 - (u - 0.7) / 0.3); return Math.max(0.02, lerp(from, to, v)) * R; } }; return sheet; }

/** A STRING OF PAPER FLAGS between x0 and x1 on a sheet, its middle `sag` lower, a word on each, in the three papers of the form. Returns what lies there (three things, one a paper): tween their pos together. */
export function garland(q, { x0, x1, y, sag = 90, n = 9, word = 'AI', w = 150, h = 190 } = {}) {
  const at = u => [lerp(x0, x1, u), y + sag * (1 - (2 * u - 1) ** 2)], box = [x0 - 20, y - 20, x1 - x0 + 40, sag + h + 60];
  return ['white', 'yellow', 'pink'].map((paper, k) => q.lay(cutout((g, t, p) => {
    if (!k) { g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 60; i++) { const [a, b] = at(i / 60); i ? g.lineTo(a, b) : g.moveTo(a, b); } g.stroke(); }
    for (let i = k; i < n; i += 3) { const u = (i + 0.5) / n, [a, b] = at(u), [c, d] = at(u + 0.01), r = Math.atan2(d - b, c - a), tri = z => { z.beginPath(); z.moveTo(-w / 2, 0); z.lineTo(w / 2, 0); z.lineTo(0, h); z.closePath(); }; for (const z of [p, g]) { z.save(); z.translate(a, b + 3); z.rotate(r); tri(z); } p.fill(); g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.font = `400 ${w * 0.40}px ${FACE.wide}`; g.textAlign = 'center'; g.fillText(word, 0, h * 0.36); p.restore(); g.restore(); }
  }, { box, paper, x: 0, y: 0, shadow: 4 })));
}
