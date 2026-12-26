// people.js: people of whom there is no photograph, because we made them up. They are drawn in white pencil on the card, in an empty set of paper corners.
// A white pencil draws the light and leaves the dark to the card. Their strokes lie in assets/<name>.bin in the order in which a hand makes them (bake/people.py), so they can be drawn while somebody speaks.
import { T, C, asset, rnd } from './paper.js';
import { pencil, written } from './letters.js';
import { Thing } from './thing.js';

const read = (buf, k) => { const B = new DataView(buf), out = []; let i = 0; while (i < B.byteLength) { const n = B.getUint8(i); let x = B.getUint16(i + 1, true), y = B.getUint16(i + 3, true); const P = new Float32Array(n * 3); P.p = B.getUint8(i + 5) / 255; i += 6; P[0] = x * k; P[1] = y * k; for (let j = 1; j < n; j++, i += 3) { x += B.getInt8(i); y += B.getInt8(i + 1); P[j * 3] = x * k; P[j * 3 + 1] = y * k; P[j * 3 + 2] = B.getUint8(i + 2) / 20 * k; } P[2] = P[5] || 1; out.push(P); } return out; };
/** Nobody draws a shoulder down to a ruled line: towards the foot of the drawing each stroke lifts where the hand happens to lift. low: where this one ends, len: over which length it gets thinner. */
const runOut = (P, low, len) => { const n = P.length / 3, out = []; let a = -1, in_ = 0; for (let j = 0; j < n; j++) in_ += P[j * 3 + 1] < low; if (in_ === n) return [P]; for (let j = 0; j <= n; j++) { const on = j < n && P[j * 3 + 1] < low; if (on && a < 0) a = j; if (!on && a >= 0) { if (j - a > 1) { const Q = P.slice(a * 3, j * 3); Q.p = P.p; if (a > 0 || j < n) for (let i = 0; i < j - a; i++) { const d = Math.min(a > 0 ? Math.hypot(Q[i * 3] - Q[0], Q[i * 3 + 1] - Q[1]) : 1e9, j < n ? Math.hypot(Q[i * 3] - Q[Q.length - 3], Q[i * 3 + 1] - Q[Q.length - 2]) : 1e9); Q[i * 3 + 2] *= Math.min(1, .12 + d / len); } out.push(Q); } a = -1; } } return out; };
/** who: 'dot' (extension 214) or 'customer' (forty oak boards). x, y: the middle of the drawing, w: its width in units (as drawn: dot 1500, customer 1200). near: the closest zoom at which it is seen. */
export class Person extends Thing {
  constructor(A, who, { x = 1000, y = 1000, w, near = 1, press = .92, color = 'white', z = 1, r = 0 } = {}) { super(A, { x, y, r, z }); const f = T.people[who]; if (!f) throw new Error(`nobody called "${who}" in assets/people.json: ${Object.keys(T.people).join(', ')}`); this.who = who; this.w = w || f.w; this.k = this.w / f.w; this.h = f.h * this.k; this.o = { near, press, color: C[color] || color }; }
  async load() { const H = this.h * .985, r = rnd(17), all = read(await asset(this.who + '.bin'), this.k).filter(P => { let low = 0; for (let i = 1; i < P.length; i += 3) low += P[i] > H; return low * 3 < P.length * .3; }), Y = all.map(P => { let y = 0; for (let i = 1; i < P.length; i += 3) y = Math.max(y, P[i]); return y; }).sort((a, b) => a - b), foot = Math.min(H, Y[Y.length * .997 | 0]); this.S = all.flatMap(P => runOut(P, foot * (1 - .15 * r() ** 1.5), this.k * 90)); }
  build() { this.I = pencil(this.S, { color: this.o.color, res: this.o.near, press: this.o.press, at: [this.base.x - this.w / 2, this.base.y - this.h / 2], seed: 5, sharp: .62 }); }
  /** Drawn from this moment, in dur seconds. */
  write(when, dur = 3.5) { this.base.w = 0; return this.go(when, { w: 1 }, dur, 'line'); }
  paint(c, s) { c.save(); c.translate(s.x, s.y); if (s.r) c.rotate(s.r * Math.PI / 180); c.translate(-this.w / 2, -this.h / 2); written(c, this.I, s.w, 2); c.restore(); }
}
