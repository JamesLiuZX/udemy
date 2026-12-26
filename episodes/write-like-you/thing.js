// thing.js: whatever lies in the album, and how it moves. world.js is the file to read.
import { C, clamp, lerp } from './paper.js';

export const W = 1920, H = 1080, PAGE = { w: 3840, h: 2160, gutter: -110, edge: 3960, head: -150, foot: 2290 };            // one page fills the frame at zoom .5; the page to its left lies from x -4180 to the gutter
const M = () => new DOMMatrix();

// ---- how things move. Every one of these has a weight in it; none of them bounces.
export const EASE = {
  go: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2,         // a hand moves something across the page
  in: p => p ** 2.4, out: p => 1 - (1 - p) ** 3, soft: p => 0.5 - Math.cos(Math.PI * p) / 2, line: p => p,
  set: p => { const q = 1 - (1 - p) ** 3.4; return q + Math.sin(p * Math.PI) * 0.022 * (1 - p); },                         // put down: quick, and a hair too far before it lies
  drop: p => p < .82 ? (p / .82) ** 2 : 1,                           // the last centimetre, under its own weight
  push: p => { const q = p * p * p * (p * (6 * p - 15) + 10); return q; },                                                   // the camera
};

export class Thing {
  constructor(A, o = {}) { this.A = A; this.base = { x: 0, y: 0, r: 0, k: 1, lift: 0, w: 1, ...o }; this.z = o.z ?? 0; this.segs = []; this.from = -Infinity; this.to = Infinity; this.words = []; this.n = A.count++; this.seed = (o.seed ?? this.n * 7 + 3) | 0; A.cur.things.push(this); }
  /** From here to there: { x, y, r, k, lift } in dur seconds. Call them in the order in which they happen. */
  go(when, to, dur = .7, ease = 'go') { const t = this.A.t(when), at = this.state(t + 1e-6), seg = { t, d: Math.max(1e-4, dur), to: {}, e: EASE[ease] || ease }; for (const p in to) seg.to[p] = [at[p] ?? 0, to[p]]; this.segs.push(seg); return this; }
  state(t) { const s = { ...this.base }; for (const g of this.segs) { if (t < g.t) continue; const q = g.e(clamp((t - g.t) / g.d)); for (const p in g.to) s[p] = lerp(g.to[p][0], g.to[p][1], q); } return s; }
  /** It lies there from this moment on, or only until then. */
  show(when) { this.from = this.A.t(when); return this; }
  hide(when) { this.to = this.A.t(when); return this; }
  /** A hand brings it in from outside the frame and puts it down: from = 'left' | 'right' | 'top' | 'bottom' or [dx, dy]. dur is the whole of it. */
  put(when, from = 'right', dur = .75) { const t = this.A.t(when), b = this.base, far = { left: [-2300, 160], right: [2300, -120], top: [180, -1500], bottom: [-160, 1500] }[from] || from, sg = Math.sign(far[0] + far[1]) || 1, home = { x: b.x, y: b.y, r: b.r }; this.from = t; Object.assign(b, { x: b.x + far[0], y: b.y + far[1], r: b.r + sg * 7, lift: 1 }); this.go(t, { x: home.x, y: home.y, r: home.r + sg * .5 }, dur * .8, 'out'); this.go(t + dur * .52, { lift: 0 }, dur * .42, 'drop'); this.go(t + dur * .86, { r: home.r }, dur * .16, 'out'); return this; }
  /** Taken off the page. */
  take(when, to = 'right', dur = .6) { const t = this.A.t(when), s = this.state(t), far = { left: [-2500, -200], right: [2500, 100], top: [140, -1700], bottom: [120, 1700] }[to] || to; this.go(t, { lift: .8 }, dur * .4, 'out'); this.go(t + dur * .12, { x: s.x + far[0], y: s.y + far[1], r: s.r + Math.sign(far[0] + far[1]) * 9 }, dur * .88, 'in'); this.to = t + dur; return this; }
  /** Nudged: something bumps into it. */
  nudge(when, dx, dy, r = 0, dur = .22) { const s = this.state(this.A.t(when)); return this.go(when, { x: s.x + dx, y: s.y + dy, r: s.r + r }, dur, 'out'); }
  /** From this moment it lies higher (or lower) than before: z 0 photographs, 1 pencil, 2 letters, 3 slips, 6 the telephone. */
  raise(when, z) { (this.ups ||= []).push([this.A.t(when), z]); return this; }
  zAt(t) { if (this.host) return this.host.zAt(t) + this.above + this.z * .001; let z = this.z; if (this.ups) for (const [a, b] of this.ups) if (t >= a) z = b; return z; }
  on(t) { return t >= this.from - 1e-9 && t < this.to && (!this.host || this.host.on(t)); }
  matrix(s) { return M().translate(s.x, s.y).rotate(s.r).scale(s.k * (1 + s.lift * .05)); }
  key(t) { const s = this.state(t); let k = ''; for (const p in s) k += (+s[p]).toFixed(3) + ','; return k + (this.extra?.(t) ?? '') + (this.host ? '>' + this.host.key(t) : ''); }
  /** It lies on something else and goes wherever that goes: a ring round a word on a slip, a line of pencil under a photograph. Call it when the other thing has its place, and all the moves that come before. above: how much higher it lies (less than 0: under it). */
  with(o, above = .04) { this.host = o; this.above = above; this.hold = o.matrix(o.state(1e9)).inverse(); return this; }
  carry(t) { const o = this.host, m = o.matrix(o.state(t)).multiply(this.hold), q = o.host && o.carry(t); return q ? q.multiply(m) : m; }
  /** Where some of its words stand, [x, y, w, h] on the page: A.mark('ring', ...slip.find('so')). n: the second, the third time that they occur. They have to stand on one line. It reckons with the place where the thing lies after the moves it has been given so far. */
  find(words, n = 1) {
    const q = String(words).replace(/'/g, '\u2019'), W_ = /[\p{L}\p{N}\u2019]/u; let k = 0; for (const l of this.rowsOf?.() || []) { const s = l.text.replace(/'/g, '\u2019'); for (let j = s.indexOf(q); j >= 0; j = s.indexOf(q, j + 1)) { if (W_.test(q[0]) && W_.test(s[j - 1] || ' ') || W_.test(q.at(-1)) && W_.test(s[j + q.length] || ' ') || ++k < n) continue; const a = l.x(j), b = l.x(j + q.length), m = this.matrix(this.state(1e9)), p = m.transformPoint({ x: (a + b) / 2, y: l.y - l.size * .25 }), g = Math.hypot(m.a, m.b), w = (b - a) * g, h = l.size * .96 * g; return [p.x - w / 2, p.y - h / 2, w, h]; } }
    throw new Error(`"${words}"${n > 1 ? ` (time ${n})` : ''} does not stand on one line of "${(this.rowsOf?.() || []).map(l => l.text).join(' / ').slice(0, 160)}"`); }
  load() {} build() {}
  paint() {}
  /** Words for the checker: str on the baseline-free box x, y (upper left), size = em, line = distance of lines. */
  say(str, x, y, size, line, face = 'Album Pencil', color = C.white, bg = [58, 66, 61], quote = false) { this.words.push({ str, x, y, size, line, face, color, bg, quote }); }
}
