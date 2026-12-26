/* What moves on the sheet: the insects as actors, the magnifying glass, handwriting, names on thin lines, washes over words. world.js explains how to use it. */
import { INK, PAPER, RED, BLUE, GREEN, YEL, OCHRE, UMBER, clamp, lerp, smooth, TAU, RAD, rnd, Track, EASE, R3, curve, cut, cuts, trace, swell, wash, brush, hatch, spare, done, ragged } from './grave.js';
import { drawBug, feet, poseM, GAIT, T, mul, apply, inverse, layer, lay, tint } from './bugs.js';
import { Page, Thing, Pic, Print, FACE, widthOf, picture, leafSign, script } from './page.js';
import { scrap } from './bits.js';
const HOUSE = { Bram: [-730, 138, 'Bram', -5], '15 May': [-322, 146, 'Sat 15 May', 2], Marlow: [-470, -158, 'Marlow', -3], helpers: [-150, -146, 'helpers', 4], Kofi: [-462, 4, 'Kofi'] };                     // where the words are on the house of the caddis, and how wide
const run = u => { u = clamp(u); const a = .10, b = .14, v = 1 / (1 - a / 2 - b / 2); return u < a ? v * u * u / (2 * a) : u < 1 - b ? v * (u - a / 2) : 1 - v * (1 - u) * (1 - u) / (2 * b); };          // off at once, stops at once: how insects travel
const UP = new Set(['promise']);                                                // drawn looking up; the others look to the right

/** Where the insect is, how far it has walked and which way it looks: a list of dashes, turns and flights. */
class Way {
  constructor(x, y, a) { this.list = [{ t0: -1e9, d: 0, D0: 0, len: 0, at: () => [x, y, a], end: [x, y, a] }]; }
  get last() { return this.list.at(-1); }
  push(t, d, len, at, more = {}) { const q = this.last, r = { t0: t, d: Math.max(1e-3, d), D0: q.D0 + q.len, len, at, ease: run, ...more }; r.end = at(1); this.list.push(r); return r; }
  now(t) { let r = this.list[0]; for (const q of this.list) if (t >= q.t0) r = q; else break; const u = r.d ? r.ease((t - r.t0) / r.d) : 1; return { r, u, D: r.D0 + r.len * u, on: r.d > 0 && t < r.t0 + r.d }; }
  /** The records that belong together at the time t: from the last flight, jump or wake to the next one. Feet stand only on ground that was walked. */
  span(t) { const L = this.list; let a = 0, b = L.length; for (let i = 1; i < L.length; i++) if (L[i].jump) { if (t >= L[i].t0) a = i; else { b = i; break; } } return [a, b]; }
  /** The pose after a walked distance D (and before the first and after the last step, straight on). */
  at(D, [a, b] = [0, this.list.length]) { const L = this.list, on = (r, m) => { const [x, y, h] = r.end; return [x + Math.cos(h) * m, y + Math.sin(h) * m, h]; }, A = L[a], Da = A.D0 + A.len; if (D <= Da) return on(A, D - Da); for (let i = a + 1; i < b; i++) { const r = L[i]; if (r.len && D <= r.D0 + r.len) return r.at((D - r.D0) / r.len); } const z = L[b - 1]; return on(z, D - z.D0 - z.len); }
}
const near = (a, b) => { while (b - a > Math.PI) b -= TAU; while (b - a < -Math.PI) b += TAU; return b; };
/** A path through points as a pose of its length: starts in the direction a0, ends where the line ends. */
function road(p0, a0, pts, soft = .3) {
  const P = [p0, ...pts], L0 = Math.hypot(P[1][0] - p0[0], P[1][1] - p0[1]), off = Math.abs(near(a0, Math.atan2(P[1][1] - p0[1], P[1][0] - p0[0])) - a0); if (off > .12 && soft) P.splice(1, 0, [p0[0] + Math.cos(a0) * L0 * soft, p0[1] + Math.sin(a0) * L0 * soft]);
  const C = curve(P, false, 14), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const len = S.at(-1), pos = s => { s = clamp(s, 0, len); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const f = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [lerp(C[i - 1][0], C[i][0], f), lerp(C[i - 1][1], C[i][1], f)]; }, h = Math.min(26, len * .12);
  return { len, at: u => { const s = u * len, [x, y] = pos(s), a = pos(s - h), b = pos(s + h); return [x, y, Math.atan2(b[1] - a[1], b[0] - a[0])]; } };
}

export class Bug extends Thing {
  constructor(p, kind, { x = 960, y = 500, size = 420, look = 0, z = 40, num = null, colour = 0, as = null, shadow = 1, wing, open = 0, seed = 1, flip, clear, tails = 1 } = {}) {
    super(p, z); this.kind = kind; this.seed = seed; const s = kind === 'promise' ? -90 : 0; this.k = new Track(size / 1000); this.tone = new Track(colour); this.touch = [0, 0]; this.shade = shadow; this.clear = clear ?? (p.pics.line ? 0 : 9); this.num = num && (typeof num === 'string' ? { text: num } : num); this.fixed = flip;
    for (const [n, v] of Object.entries({ opened: open, wing: wing ?? 1, legs: 1, body: 1, solid: 0, out: 1, under: 0, feel: 0, twitching: 0, alt: 0, tail: tails, lean: 0, spread: 0, bend: 0 })) this[n] = new Track(v); this.acts = [];
    if (as) this.hideAs(as); else this.way = new Way(x, y, (look + s) * RAD);
  }
  at(t) { return this.p.s.at(t); }
  // ---- hidden in print
  /** Pretend to be printed: total and yes are a word, the others one letter of the text. The letter itself is taken off the sheet, the insect stands there in solid ink. */
  hideAs(b) {
    this.box = b; const S = b.size, it = b.item; this.hidden = true; it.lose(0, b);
    if (this.kind === 'total') { this.k.set(-1, b.w / 590); const face = FACE[b.words[0].face]; this.num = { text: b.words[0].t.replace(/[.,;]$/, ''), ...this.num, font: face, size: S / this.k.at(0), plain: true }; this.legs.set(-1, 0); this.body.set(-1, 0); this.way = new Way(b.x + b.w / 2 + 146 * this.k.at(0), b.cy + S * .01, 0); this.shadow0 = 0; }
    else if (this.kind === 'yes') { this.k.set(-1, S / 262); this.legs.set(-1, 0); this.body.set(-1, 0); this.out.set(-1, 0); this.way = new Way(b.x + b.w * .5 + 40 * this.k.at(0), b.cy - S * .02, 0); }
    else if (this.kind === 'promise') { this.solid.set(-1, 1); this.wing.set(-1, .135); this.feel.set(-1, .5); this.k.set(-1, S * .70 / 800); this.way = new Way(b.cx, b.base - S * .70 * .60, -90 * RAD); }
    else if (this.kind === 'today') { this.solid.set(-1, 1); this.wing.set(-1, .30); this.legs.set(-1, 0); this.tail.set(-1, .34); this.k.set(-1, S * .70 / 900); this.way = new Way(b.cx + S * .02, b.base - S * .10, -58 * RAD); }
    else if (this.kind === 'page') { this.solid.set(-1, 1); this.legs.set(-1, 0); this.bend.set(-1, 1); this.tail.set(-1, 0); this.k.set(-1, S * .36 / 1150); this.way = new Way(b.cx + S * .02, b.base - S * .05, -78 * RAD); }
    else { this.solid.set(-1, 1); this.legs.set(-1, 0); this.k.set(-1, S * .62 / 1000); this.way = new Way(b.cx, b.cy, -14 * RAD); }
    this.shade0 = this.shade; this.shade = 0; this.wokeAt = this.sleptAt = Infinity;
  }
  /** It moves. In a quarter of a second the letter is an insect. size: how long it is then, in px. */
  wake(t, size) {
    t = this.at(t); const b = this.box, S = b.size, k0 = this.k.at(t), k1 = (size || S * ({ total: 4.6, yes: 4.4, promise: 3.6, today: 3.0, page: 2.6, chairs: 3.0 })[this.kind]) / 1000; this.wokeAt = t;
    if (this.kind === 'total') { this.legs.to(t, 1, .22, 'land'); this.body.set(t + .30, .3).to(t + .301, 1, .16, 'land'); this.k.to(t + .30, k1, .2, 'land'); }
    else if (this.kind === 'yes') { this.body.set(t, .8).to(t + .001, 1, .18, 'land'); this.out.to(t + .34, 1, .24, 'out'); this.legs.set(t + .34, 1); this.k.to(t, k1, .18, 'land'); }
    else if (this.kind === 'promise') { this.solid.set(t + .10, 0); this.k.to(t, k1, .30, 'land'); this.wing.to(t + .02, 1, .34, 'land'); this.feel.to(t, 0, .3); }
    else if (this.kind === 'today') { this.solid.set(t + .10, 0); this.k.to(t, k1, .26, 'land'); this.wing.to(t, 1, .26, 'land'); this.tail.to(t, 1, .36, 'out'); this.legs.to(t + .08, 1, .15); this.way.push(t, .24, this.k.at(t) * 200, u => { const e = this.way.list[0].end; return [e[0], lerp(e[1], b.base - 250 * k1, u), lerp(e[2], -8 * RAD, u)]; }, { ease: EASE.land, jump: true }); }
    else { this.solid.set(t + .10, 0); this.k.to(t, k1, .22, 'land'); this.legs.to(t + .06, 1, .16, 'land'); this.bend.to(t, 0, .22, 'out'); this.tail.to(t, 1, .3, 'out'); }
    return this;
  }
  // ---- moving
  /** Runs to a place (a point, a list of points) in short dashes and stands still. speed: body lengths a second. Returns itself; .end is the time when it stands. */
  walk(t, to, { speed = 3.4, dash = 1.5, rest = .26, size, soft = .3 } = {}) {
    t = this.at(t); if (size) this.k.to(t, size / 1000, .5, 'inout'); const len = (size || this.k.at(t) * 1000), pts = Array.isArray(to[0]) ? to : [to], e = this.way.last.end, R = this.level(road([e[0], e[1]], e[2], pts, GAIT[this.kind]?.side ? 0 : soft), e, pts), n = Math.max(1, Math.round(R.len / (len * dash))), q = rnd(this.seed * 31 + this.way.list.length); let u0 = 0;
    for (let i = 0; i < n; i++) { const u1 = i === n - 1 ? 1 : (i + 1 + (q() - .5) * .5) / n, d = R.len * (u1 - u0) / (len * speed) + .06, a = u0; this.way.push(t, d, R.len * (u1 - u0), u => R.at(lerp(a, u1, u))); t += d; if (i < n - 1) t += rest * (.5 + q()); u0 = u1; } this.end = t; return this;
  }
  /** Drawn from the side (mayfly, caddis): it never stands on its head. It looks left or right, and climbs. */
  level(R, e, pts) {
    if (!GAIT[this.kind]?.side) return R; const dx = pts.at(-1)[0] - e[0], old = Math.cos(e[2]) < -.01 ? -1 : 1, dir = Math.abs(dx) > R.len * .35 ? Math.sign(dx) : old, M = dir > 0 ? 0 : Math.PI, go = R.at; return { len: R.len, at: u => { const [x, y, a] = go(u), h = clamp(near(M, a), M - .42, M + .42); return [x, y, dir === old ? lerp(near(M, e[2]), h, smooth(0, .15, u)) : h]; } };
  }
  /** Turns on the spot. */
  turn(t, deg, d = .22) { t = this.at(t); const [x, y, a] = this.way.last.end, b = near(a, (deg + (UP.has(this.kind) ? -90 : 0)) * RAD), s = this.k.at(t) * 1000; this.way.push(t, d, Math.abs(b - a) * s * .32, u => [x, y, lerp(a, b, u)], { ease: EASE.out }); this.end = t + d; return this; }
  /** Flies through the points. beat: strokes a second. turn: it looks where it flies (a butterfly), or keeps its nose up (a mayfly). Lands at the last point unless land is false. */
  fly(t, pts, { dur = 1.6, beat = this.kind === 'promise' ? 5 : 11, bob = 34, land = true, ease = 'inout', size, turn = this.kind !== 'today', look } = {}) {
    t = this.at(t); if (size) this.k.to(t, size / 1000, dur, 'inout'); const e = this.way.last.end, P = Array.isArray(pts[0]) ? pts : [pts], R = road([e[0], e[1]], e[2], P, 0), a1 = look === undefined ? null : (look + (UP.has(this.kind) ? -90 : 0)) * RAD, dx = P.at(-1)[0] - e[0], back = !turn && (a1 !== null ? Math.cos(a1) * Math.cos(e[2]) < -.01 : Math.abs(dx) > R.len * .35 && dx * Math.cos(e[2]) < 0), e2 = back ? Math.PI - e[2] : e[2]; this.way.push(t, dur, R.len, u => { const [x, y, a] = R.at(u); let h = turn ? a : e2; h = lerp(e2, near(e2, h), smooth(0, .25, u)); if (a1 !== null) h = lerp(h, near(h, a1), smooth(.72, 1, u)); const s = bob * this.k.at(t + dur * u) / .4 * Math.sin(u * dur * beat * .5 * TAU) * smooth(0, .1, u) * smooth(1, .85, u); return [x, y + s, h]; }, { ease: EASE[ease] || ease, fly: true, jump: true, beat }); this.alt.to(t, 1, Math.min(.4, dur * .4), 'out'); if (land) this.alt.to(t + dur - Math.min(.3, dur * .3), 0, Math.min(.3, dur * .3), 'in'); if (this.kind === 'total') { this.opened.to(t, 1, .12, 'out'); if (land) this.opened.to(t + dur, 0, .16, 'land'); } this.end = t + dur; return this;
  }
  /** Moves without walking (it is carried). f(t) gives [x, y, angle in degrees] from t on, until another command. */
  carried(t, f) { t = this.at(t); this.way.push(t, 1e6, 0, () => [0, 0, 0], { carry: f, jump: true }); return this; }
  /** From t on it lies above everything up to z: it has got out through a hole. */
  above(t, z = 90) { const q = new Thing(this.p, z), b = this; q.t0 = this.at(t); q.sig = u => b.sig(u); q.draw = (g, u) => b.draw(g, u); q.words = () => b.words(); this.t1 = q.t0; return this; }
  put(t, x, y, look) { t = this.at(t); const a = look === undefined ? this.way.last.end[2] : (look + (UP.has(this.kind) ? -90 : 0)) * RAD; this.way.push(t, 1e-3, 0, () => [x, y, a], { jump: true }); return this; }
  open(t, v = 1, d = .3) { this.opened.to(this.at(t), v, d, v ? 'land' : 'out'); return this; }
  fold(t, v = .05, d = .3) { this.wing.to(this.at(t), v, d, 'out'); return this; }
  /** A butterfly turned over: what is on the other side? Nothing. */
  over(t, v = 1, d = .5) { t = this.at(t); this.wing.to(t, .02, d / 2, 'in').to(t + d / 2, 1, d / 2, 'land'); this.under.set(t + d / 2, v); return this; }
  /** The mayfly after its one day: the wing comes off and sways down like a piece of paper. to: where it ends, from the place where it sat, in body lengths. .shedEnd: when it lies there. */
  shed(t, { to = [.62, .40], dur = 1.5, z = this.z - 1 } = {}) {
    if (this.kind !== 'today') this.p.s.fail('only the mayfly loses its wing: p.bug("today")'); t = this.at(t); const q = this.state(t), b = this, side = Math.cos(q.a) < -.01 ? -1 : 1, L = 1000 * q.k, hinge = apply(poseM(q.x, q.y, q.a, q.k, side), [128, -176]), f = new Thing(this.p, z); this.wing.set(t, 0); this.shedEnd = t + dur; f.t0 = t; f.sig = u => R3(Math.min(u, t + dur)) + R3(b.tone.at(u));
    f.draw = (g, u) => { const e = clamp((u - t) / dur), s = Math.sin(e * TAU * 1.5) * (1 - e) ** .8, x = hinge[0] + side * (to[0] * L * e + s * L * .20), y = hinge[1] + to[1] * L * (e ** 1.35) - Math.abs(s) * L * .05, a = q.a + side * (lerp(0, 82, e * e * (3 - 2 * e)) + s * 34) * RAD; drawBug(g, 'today', { only: [['wing', T(0, 0, 0, q.wing, lerp(1, .92, e))]] }, { x, y, a, k: q.k, flip: side, colour: b.tone.at(u), shadow: 1, alt: (1 - e) * .8 }); }; return this;
  }
  /** Back to sleep: it is a printed letter again, at its old place, and nothing on the page gives it away. */
  sleep(t, d = .24) {
    if (!this.hidden) this.p.s.fail('it was never a letter: p.bug(kind, { as: a.letter(...) })'); t = this.at(t); const [x, y, a] = this.way.last.end, h = this.way.list[0].end, first = T_ => T_.at(-.5); this.way.push(t, d, 0, u => [lerp(x, h[0], u), lerp(y, h[1], u), lerp(a, near(a, h[2]), u)], { jump: true, ease: EASE.inout });
    for (const n of ['k', 'legs', 'tail', 'bend', 'feel', 'body', 'out']) this[n].to(t, first(this[n]), d, 'inout'); if (!this.shedEnd) this.wing.to(t, first(this.wing), d, 'inout'); this.solid.set(t + d * .6, 1); this.sleptAt = this.end = t + d; return this;
  }
  twitch(t, n = 2) { t = this.at(t); for (let i = 0; i < n; i++) this.twitching.to(t + i * .13, (i % 2 ? -1 : 1) * .7, .05, 'out').to(t + i * .13 + .06, 0, .06, 'out'); return this; }
  hideIn(t, d = .12) { this.out.to(this.at(t), 0, d, 'out'); return this; } comeOut(t, d = .7) { this.out.to(this.at(t), 1, d, 'inout'); return this; }
  /** The colour runs into it, from where the brush touches it. from: in units of the insect. */
  paint(t, { dur = .8, from = [0, 0], to = 1 } = {}) { this.touch = from; this.tone.to(this.at(t), to, dur, 'out'); return this; }
  grow(t, size, d = .5, ease = 'inout') { this.k.to(this.at(t), size / 1000, d, ease); return this; }
  /** The house of the caddis: one of its words (Bram, 15 May, Marlow, helpers, Kofi) comes forward and gets the yellow brush. */
  light(t, word, d = .22) { const w = HOUSE[word] || this.p.s.fail(`the house has no "${word}": ${Object.keys(HOUSE).join(', ')}`); (this.words_ ||= []).push({ word, at: w, old: true, q: new Track(0).to(this.at(t), 1, d, 'land') }); return this; }
  /** ... and a new word is glued on: what somebody really said. */
  glue(t, word, [x, y] = [-420, 0], d = .26) { (this.words_ ||= []).push({ word, at: [x, y], q: new Track(0).to(this.at(t), 1, d, 'land') }); return this; }
  onHouse(g, t, q, a, flip) { g.save(); g.translate(q.x, q.y - q.alt * 26); g.rotate(a); g.scale(q.k, q.k * flip); g.translate(420, 0); for (const w of this.words_) { const u = w.q.at(t); if (u <= 0) continue; const [x, y, say, r = 0] = w.at, W = 620, dy = 26 * ((x + 480) / 520) ** 2 - 12; if (w.word === 'Kofi' && w.old) brush(g, [[x - W * .52, y + dy + 14], [x, y + dy - 8], [x + W * .52, y + dy + 6]], 250, YEL, { part: clamp(u), alpha: .8 }); else if (w.old) scrap(g, say, x, y + dy, r, { size: 98, fill: '#fbdd7a', k: .55 + .45 * u }); else scrap(g, w.word, x + (1 - u) * 260, y - (1 - u) * 620, 5 + (1 - u) * 40, { k: 1 + (1 - u) * .5 }); } g.restore(); }
  // ---- now
  state(t) {
    const w = this.way.now(t), carry = w.r.carry; let x, y, a; if (carry) { const c = carry(t); [x, y] = c; a = ((c[2] ?? 0) + (UP.has(this.kind) ? -90 : 0)) * RAD; } else [x, y, a] = w.r.at(w.u); const k = this.k.at(t), fly = w.r.fly && w.on, ph = fly ? (t - w.r.t0) * w.r.beat : 0; let wing = this.wing.at(t); if (fly && this.kind === 'promise') wing = .10 + .90 * Math.abs(Math.cos(ph * Math.PI)) ** .8;
    return { x, y, a, k, D: w.D, wing, fly: fly ? ph + .001 : 0, on: w.on, opened: this.opened.at(t), legs: this.legs.at(t), body: this.body.at(t), solid: this.solid.at(t), out: this.out.at(t), under: this.under.at(t), feel: this.feel.at(t), twitch: this.twitching.at(t), alt: this.alt.at(t), tail: this.tail.at(t), lean: this.lean.at(t), bend: this.bend.at(t), tone: this.tone.at(t), spread: fly && this.kind === 'promise' ? Math.sin(ph * TAU) * .5 : 0 };
  }
  /** Where a point of its body is on the sheet: [0, 0] is its middle. */
  spot(t, [u, v] = [0, 0]) { const q = this.state(this.at(t)); return apply(poseM(q.x, q.y, q.a + (UP.has(this.kind) ? Math.PI / 2 : 0), q.k, Math.cos(q.a) < -.01 && !UP.has(this.kind) ? -1 : 1), [u, v]); }
  sig(t) { const q = this.state(t); return Object.values(q).map(v => R3(typeof v === 'number' ? v : 0)).join() + (this.words_ ? '/' + R3(this.words_.map(w => w.q.at(t))) : ''); }
  words() { return this.num && (!this.hidden || this.wokeAt < Infinity) ? this.num.text : ''; }
  draw(g, t) {
    if (t >= this.sleptAt) return this.plain(g); const q = this.state(t), up = UP.has(this.kind), a = up ? q.a + Math.PI / 2 : q.a, flip = up ? 1 : this.fixed || (Math.cos(a) < -.01 ? -1 : 1), woken = !this.hidden || t >= this.wokeAt; let F = [], st = { ...q, open: q.opened, fly: q.fly };
    if (GAIT[this.kind]) { if (q.fly) { const G = GAIT[this.kind]; F = [0, 1, 2].flatMap(j => (G.side ? [1, 2] : [1, -1]).map(s => [j, s, [G.rest[j][0] * .8, G.rest[j][1] * (s === -1 ? -1 : 1) * (G.side ? .8 : .7)]])); st.tuck = G.side ? .25 : .45; } else { const part = this.way.span(t); F = feet(this.kind, q.D / q.k, D => { const [x, y, b] = this.way.at(D * q.k, part), o = this.way.now(t).r.carry ? [q.x, q.y, q.a] : [x, y, b]; return poseM(o[0] / q.k, o[1] / q.k, o[2], 1, flip); }); } st.feet = F; }
    if (this.kind === 'page' && !this.way.now(t).r.carry) { const I = inverse(poseM(q.x / q.k, q.y / q.k, q.a, 1, flip)), B = q.bend; st.along = d => { if (B) { const s = d / 1150 * 1.5 * B; return [Math.cos(-s), Math.sin(-s), -Math.sin(-s), Math.cos(-s), -d * lerp(1, .82, B) * Math.cos(s * .5), d * lerp(1, .82, B) * Math.sin(s * .5)]; } const D = q.D / q.k - d, [x, y, b] = this.way.at(D * q.k, this.way.span(t)), sw = Math.sin(D / 330 * TAU * .5) * 13 * clamp(d / 260); return mul(I, poseM(x / q.k - Math.sin(b) * sw, y / q.k + Math.cos(b) * sw, b + Math.cos(D / 330 * TAU * .5) * .07 * clamp(d / 200), 1, flip)); }; st.sway = 0; }
    const num = this.num && { ...this.num, flip: flip < 0, ...(this.hidden && !(t >= this.wokeAt + .30) ? {} : { plain: false }) }; if (this.kind === 'yes' && this.hidden && !woken) return this.plain(g); if (this.hidden && !woken && this.kind !== 'total') return this.disguise(g, q.twitch);
    if (this.kind === 'total' && this.hidden && q.body < .02) { this.numberOnLegs(g, q, st, num); return; }
    const lift = q.alt * 26; drawBug(g, this.kind, st, { x: q.x, y: q.y - lift, a, k: q.k * (1 + .08 * q.alt), flip, colour: q.tone, from: this.touch, solid: q.solid, shadow: woken ? this.shade0 ?? this.shade : 0, clear: woken ? Math.min(this.clear, q.k * 24) : 0, alt: q.alt, num }); if (this.words_) this.onHouse(g, t, q, a, flip);
  }
  /** Not yet awake: the printed letter itself, with two or three hairs too many. They tremble when it twitches. The ink is a little fresher than the ink around it: that is the viewer's chance. */
  disguise(g, tw = 0) {
    const b = this.box, S = b.size, x = b.cx, y = b.base, hair = (P, w) => cut(g, P.map(([u, v]) => [x + u * S, y + v * S]), w.map(v => v * S)); const q = tw * .05;
    if (this.kind === 'promise') { g.save(); g.beginPath(); g.rect(x - S, y - S * .60, S * 2, S * 2); g.clip(); this.plain(g); g.restore(); for (const s of [-1, 1]) hair([[s * .022, -.588], [s * (.05 + q * .6), -.665], [s * (.125 + q * .8), -.70 - q * .5], [s * (.165 + q), -.675 - q * .8]], [.062, .030, .026, .050]); return; }
    if (this.kind === 'chairs') { leafSign(g, x, y - S * .24, S * .62); for (const [u, v, m] of [[-.02, -.30, -1], [.10, -.24, -1], [-.10, .17, 1], [.06, .12, 1]]) hair([[u, v - .24 + .24], [u + .03, v + m * .08], [u + .07 + q, v + m * .10]].map(([c, d]) => [c, d - .24]), [.026, .020, .008]); for (const s of [-1, 1]) hair([[.30, -.25], [.38, -.27 + s * (.03 + q)], [.43, -.27 + s * (.06 + q)]], [.020, .014, .006]); return; }
    this.plain(g); if (this.kind === 'today') { for (const i of [-1, 0, 1]) hair([[-.165, .235], [-.25, .30 + i * (.035 + q)], [-.34, .33 + i * (.075 + q)]], [.014, .011, .004]); for (const s of [-1, 1]) hair([[.225, -.475], [.245 + s * .02, -.53], [.255 + s * (.05 + q), -.575]], [.013, .010, .005]); }
    if (this.kind === 'page') { for (const s of [-1, 1]) hair([[s * .018, -.085], [s * (.05 + q), -.15], [s * (.105 + q), -.185]], [.014, .011, .005]); for (const i of [-1, 0, 1]) hair([[-.035, .135], [-.06 + i * .02, .17], [-.085 + i * (.045 + q), .215]], [.011, .009, .004]); }
  }
  plain(g) { const b = this.box; if (!b.words.length) return; g.font = FACE[b.words[0].face].replace('{}', b.size); g.fillStyle = g.strokeStyle = INK; g.lineJoin = 'round'; g.lineWidth = b.size * .011; const s = b.letter || b.words[0].t, x = b.letter ? b.x : b.words[0].x; g.fillText(s, x, b.words[0].y); g.strokeText(s, x, b.words[0].y); }
  numberOnLegs(g, q, st, num) { const b = this.box; if (q.legs > .02) { const lift = (q.legs) * b.size * .10; drawBug(g, 'total', { ...st, body: 0 }, { x: q.x, y: q.y - lift, a: 0, k: b.w / 590, colour: 0, shadow: 0 }); g.save(); g.translate(0, -lift); this.plain(g); g.restore(); } else this.plain(g); }
}

/** A stroke of colour over words (yellow: look here) or anywhere. It lies under the ink. */
export class Stroke extends Thing {
  constructor(p, t, pts, { width = 70, colour = YEL, dur = .35, z = 12, seed = 3, alpha = .8 } = {}) { super(p, z); this.lines = Array.isArray(pts[0][0]) ? pts : [pts]; Object.assign(this, { width, colour, seed, alpha }); this.part = new Track(0).to(p.s.at(t), this.lines.length, dur * this.lines.length, 'inout'); }
  sig(t) { return R3(this.part.at(t)); } draw(g, t) { const q = this.part.at(t); this.lines.forEach((P, i) => brush(g, P, this.width, this.colour, { part: clamp(q - i), seed: this.seed + i, alpha: this.alpha })); }
}
/** Her handwriting. It is written, not shown: letter after letter, at the speed of a pen. */
export class Hand extends Thing {
  constructor(p, text, { x, y, size = 58, colour = BLUE, z = 60, t = 0, speed = 26, align = 'left', rot = -1.5, w = 1200, lead = 1.02 } = {}) { super(p, z); Object.assign(this, { x, y, size, colour, align, rot, lead: size * lead }); this.rows = text.split('\n'); this.text = this.rows.join(' '); this.w = Math.max(...this.rows.map(r => widthOf(r, 'hand', size))); this.n = this.text.length; this.part = new Track(0).to(p.s.at(t), this.rows.length, this.n / speed, 'none'); this.end = p.s.at(t) + this.n / speed; }
  /** Something takes the writing along, a net for instance: f(t) is where it hangs then, [x, y] is the middle of the first line. */
  carried(t, f) { this.carry = [this.p.s.at(t), f]; return this; }
  place(t) { if (!this.carry || t < this.carry[0]) return [this.x, this.y, this.rot]; const [x, y, r = 0] = this.carry[1](t), w = this.align === 'left' ? widthOf(this.rows[0], 'hand', this.size) / 2 : 0; return [x - w, y + this.size * .3, this.rot + r]; }
  sig(t) { return R3([this.part.at(t), ...(this.carry ? this.place(t) : [])]); } words(t) { return this.part.at(t) > .9 ? this.text : ''; }
  /** Where the nib is, for a hand that holds a pen. */
  nib(t) { const q = this.part.at(t), i = Math.min(this.rows.length - 1, Math.floor(q)), w = widthOf(this.rows[i], 'hand', this.size), dx = this.align === 'right' ? -w : this.align === 'centre' ? -w / 2 : 0; return [this.x + dx + w * (q - i), this.y + i * this.lead - 6 + Math.sin(q * 40) * this.size * .12]; }
  draw(g, t) { const q = this.part.at(t); if (q <= 0) return; const [X, Y, turn] = this.place(t); g.save(); g.translate(X, Y); g.rotate(turn * RAD); this.rows.forEach((r, i) => { const u = clamp(q - i); if (!u) return; const w = widthOf(r, 'hand', this.size), dx = this.align === 'right' ? -w : this.align === 'centre' ? -w / 2 : 0, y = i * this.lead; g.save(); if (u < 1) { const e = dx - 20 + (w + 40) * u; g.beginPath(); g.moveTo(dx - 40, y - this.size * 1.3); g.lineTo(e + this.size * .3, y - this.size * 1.3); g.lineTo(e - this.size * .12, y + this.size * .7); g.lineTo(dx - 40, y + this.size * .7); g.clip(); } script(g, r, dx, y, this.size, this.colour); g.restore(); }); g.restore(); }
}
/** A thin line from a thing to its name. from: a point, words (print.find(), paper.spot()) or a function of time; to: where the name begins. */
export class Leader extends Thing {
  constructor(p, t, from, to, { colour = INK, z = 58, w = 1.8, dur = .24, bend = 0, dot = true } = {}) { super(p, z); this.a = from; Object.assign(this, { to, colour, w, bend, dot }); this.part = new Track(0).to(p.s.at(t), 1, dur, 'out'); this.end = p.s.at(t) + dur; }
  /** From words the line starts above or below them (beside them if its end is level with them), so that it never strikes them out. */
  from(t) { const a = typeof this.a === 'function' ? this.a(t) : this.a; if (a?.cx === undefined) return a; const dx = this.to[0] - a.cx, dy = this.to[1] - a.cy, h = (a.size || a.h) * .60, w = a.w / 2; return Math.abs(dy) > h * .8 ? [a.cx + clamp(dx * .12, -w * .7, w * .7), a.cy + Math.sign(dy) * h] : [a.cx + Math.sign(dx) * (w + 10), a.cy]; }
  sig(t) { return R3([this.part.at(t), ...(this.part.at(t) > 0 ? this.from(t) : [])]); }
  draw(g, t) { const q = this.part.at(t); if (!q) return; const A = this.from(t), B = this.to, m = [(A[0] + B[0]) / 2 + (B[1] - A[1]) * this.bend, (A[1] + B[1]) / 2 - (B[0] - A[0]) * this.bend]; cut(g, [A, m, B], [this.w * .7, this.w, this.w * 1.1], { colour: this.colour, part: q }); if (this.dot) { g.beginPath(); g.arc(A[0], A[1], this.w * 1.9, 0, TAU); g.fillStyle = this.colour; g.fill(); } }
}

/** The magnifying glass. What is under it is truly larger, and sharp: everything below it is drawn a second time. */
export class Lens extends Thing {
  constructor(p, { x = 960, y = 1400, r = 210, mag = 2.4, z = 80, tilt = 38, held = true, hand = 0 } = {}) { super(p, z); this.pos = new Track([x, y]); this.r = new Track(r); this.mag = new Track(mag); this.tilt = tilt; this.look = null; this.held = held; if (hand) { this.grip = p.pics.grip || p.s.fail("her hand was not loaded: sheet(s, { props: ['grip'] })"); this.joint = p.joints.grip; this.hand = +hand; } }
  to(t, [x, y], dur = .8, ease = 'inout') { this.pos.to(this.p.s.at(t), [x, y], dur, ease); return this; } zoom(t, mag, dur = .6) { this.mag.to(this.p.s.at(t), mag, dur, 'inout'); return this; } size(t, r, dur = .6, ease = 'inout') { this.r.to(this.p.s.at(t), r, dur, ease); return this; }
  /** At the end of the scene the transition 'lens' takes over: it draws the glass itself, so this one has to be gone. Use the same x, y and r there. */
  becomes(dur = .95) { this.t1 = this.p.s.dur - dur / 2; return this; }
  below(t) { return this.p.items.filter(i => i.z < this.z && i !== this && i.there(t)); }
  sig(t) { return R3([this.pos.at(t), this.r.at(t), this.mag.at(t)]) + this.below(t).map(i => i.sig(t)).join('|'); }
  draw(g, t) {
    const [x, y] = this.pos.at(t), r = this.r.at(t), m = this.mag.at(t); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.translate(x, y); g.scale(m, m); g.translate(-x, -y); const M = g.getTransform(); for (const i of this.below(t)) { g.save(); g.setTransform(M); i.draw(g, t); g.restore(); } g.restore(); this.glass(g, x, y, r);
  }
  glass(g, x, y, r) {
    g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.save(); g.clip();                                   // the edge of the glass: a few engraved arcs in the shade, and the window, in bare paper
    const arcs = []; for (let i = 0; i < 9; i++) { const q = r * (1 - .012 - i * .021), s = lerp(.62, .22, i / 9) * Math.PI, m = 45 * RAD; arcs.push([Array.from({ length: 30 }, (_, j) => { const a = m - s + 2 * s * j / 29; return [Math.cos(a) * q, Math.sin(a) * q]; }), [.2, lerp(3.4, 1.0, i / 9), .2]]); } cuts(g, arcs, INK); g.globalAlpha = .9; for (const [q, a, l, w] of [[.86, 212, 34, .050], [.78, 206, 20, .026]]) cut(g, Array.from({ length: 12 }, (_, j) => { const b = (a + l * j / 11) * RAD; return [Math.cos(b) * r * q, Math.sin(b) * r * q]; }), [r * w * .2, r * w, r * w * .2], { colour: PAPER }); g.restore();
    const W = Math.max(13, r * .085), ring = new Path2D(); ring.arc(0, 0, r + W, 0, TAU); ring.arc(0, 0, r - 1, 0, TAU, true); const h = this.tilt * RAD, dir = [Math.cos(h), Math.sin(h)], n = [-dir[1], dir[0]], at = (d, o) => [dir[0] * d + n[0] * o, dir[1] * d + n[1] * o];
    if (this.held) { const a = r + W * .8, L = r * 1.95, hw = W * .92, O = curve([at(a + r * .22, -hw * .8), at(a + r * .5, -hw * 1.25), at(a + L * .8, -hw * 1.1), at(a + L, -hw * .9), at(a + L + hw, 0), at(a + L, hw * .9), at(a + L * .8, hw * 1.1), at(a + r * .5, hw * 1.25), at(a + r * .22, hw * .8)], true, 5), N = [at(a - 2, -hw * .55), at(a + r * .26, -hw * .55), at(a + r * .26, hw * .55), at(a - 2, hw * .55)]; for (const [P, c] of [[N, OCHRE], [O, UMBER]]) { g.fillStyle = PAPER; g.beginPath(); trace(g, P); g.closePath(); g.fill(); wash(g, P, c, { alpha: .95, slip: [2, -2] }); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); }
      const l = []; for (let i = 0; i < 7; i++) { const o = lerp(.05, .98, i / 6) * hw; l.push([curve([at(a + r * .30, o), at(a + L * .5, o * 1.12), at(a + L * .99, o * .9)], false, 6), [.4, lerp(1.2, 3.2, i / 6), .4]]); } cuts(g, l, INK); cut(g, [at(a + r * .36, -hw * .62), at(a + L * .5, -hw * .72), at(a + L * .88, -hw * .6)], [.5, hw * .22, .5], { colour: PAPER }); }
    g.fillStyle = PAPER; g.fill(ring); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = YEL; g.globalAlpha = .75; g.translate(1.6, -1.4); g.fill(ring); g.fillStyle = OCHRE; g.globalAlpha = .55; g.beginPath(); g.arc(0, 0, r + W, -20 * RAD, 130 * RAD); g.arc(0, 0, r, 130 * RAD, -20 * RAD, true); g.fill(); g.restore();
    const lines = []; for (let i = 0; i < 6; i++) { const q = r + W * (.10 + i * .155), s = lerp(.40, .78, i / 5) * Math.PI; lines.push([Array.from({ length: 40 }, (_, j) => { const b = 48 * RAD - s + 2 * s * j / 39; return [Math.cos(b) * q, Math.sin(b) * q]; }), [.2, W * .115, .2]]); } cuts(g, lines, INK); g.lineWidth = 2.4; g.strokeStyle = INK; for (const q of [r - 1, r + W]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
    if (this.grip) { const [hx, hy] = at(r + W * .8 + r * 1.95 * .60, 0), k = r / 200 * this.hand, J = this.joint; g.translate(hx, hy); g.rotate(h - 38 * RAD); g.scale(k, k); g.imageSmoothingQuality = 'high'; g.drawImage(this.grip, -J[2], -J[3]); } g.restore();                       // her hand comes from below; it was drawn for a handle at 38 degrees
  }
}

// ---------------------------------------------------------------- what a director writes
Object.assign(Page.prototype, {
  print(text, o) { return new Print(this, text, o); }, bug(kind, o) { return new Bug(this, kind, o); }, lens(o) { return new Lens(this, o); }, pic(name, o) { return new Pic(this, this.pics[name] || this.s.fail(`picture "${name}" was not loaded: sheet(s, { pics: { ${name}: '...' } })`), o); },
  hand(text, o) { return new Hand(this, text, o); }, leader(t, from, to, o) { return new Leader(this, t, from, to, o); }, stroke(t, pts, o) { return new Stroke(this, t, pts, o); },
  /** Yellow over a phrase that is printed here. box: from print.find() */
  mark(t, box, o = {}) { const S = box.size; return new Stroke(this, t, box.rows.map(r => [[r.x - S * .12, r.base - S * .24], [r.x + r.w + S * .12, r.base - S * .27]]), { width: S * .86, ...o }); },
  /** A name on a thin line. at: where the name stands; side: the line comes from its left or its right end. */
  name(t, from, text, [x, y], { size = 52, side = 'left', colour = BLUE, ...o } = {}) { t = this.s.at(t); const h = new Hand(this, text, { x, y, size, t: t + .16, colour, ...o }), l = new Leader(this, t, from, side === 'left' ? [x - 14, y - size * .28] : [x + h.w + 10, y - size * .28], o); return { hand: h, line: l, end: h.end }; },
  /** Your own drawing: draw(g, t) on the canvas, sig(t) says when it changes. */
  add2(draw, { z = 30, sig = () => '' } = {}) { const x = new Thing(this, z); x.draw = draw; x.sig = sig; return x; },
});
export const sheet = Page.open;
