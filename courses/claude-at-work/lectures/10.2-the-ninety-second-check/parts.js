// Drawings of lecture 10.2: the watch that is cut like a cake, the pane of glass it hangs on, the phone, the family of numbers.
//   import * as W from './parts.js';        "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { clamp } from 'kit/core.js';
import { Board, Group, flatten } from 'kit/looks/marker.js';
import * as P from '../10.3-what-never-to-paste/parts.js';
import * as Q from '../5.3-when-the-numbers-cannot-tell-you-why/parts.js';
import * as C from '../../shared.js';

const { O, disc, box, round, both, stir, eyes, SEAT } = P, { BLUE, rect } = C, EVER = 1e9;
export const YEL = '#ffe45c', PALE = '#cfe0fa', DARK = '#17191e', RED_ = '#c2401f';

// ------------------------------------------------------------------ the pane of glass
/** A pane in front of everything: what is drawn on it does not move with the camera. It is painted anew five times a second, exactly as often as the watch ticks (t0: when it starts); between the times given to moving() it is painted for every frame. */
export class Glass extends Board {
  constructor(ep, t0 = 0) { super(ep, { dots: 0, drift: 0 }); this.busy = []; this.t0 = t0; }
  camera() { return { x: this.W / 2, y: this.H / 2, z: 1, r: 0 }; }
  moving(a, z) { this.busy.push([a, z]); return this; }
  frame(ctx, T, spare) {
    const n = Math.floor((T - this.t0) * 5 + 1e-3), sig = this.busy.some(([a, z]) => T >= a && T <= z) ? {} : n; if (sig === ctx.sig) return; ctx.sig = sig; const D = ctx.canvas.width / this.W, V = this.view(T).map(v => v * D), R = { c: ctx, W: ctx.canvas.width, H: ctx.canvas.height, k: [0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2, 1][((n % 12) + 12) % 12], spare };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, R.W, R.H); if (this._n !== this.kids.length) { this._n = this.kids.length; this._sorted = null; } for (const q of this._sorted ||= this.kids.map((g, i) => [g, i]).sort((a, b) => (a[0].z || 0) - (b[0].z || 0) || a[1] - b[1]).map(g => g[0])) q.paint(R, T, V);
  }
  /** Hang it into a scene, over the windows and the pens. */
  lay(s) { const layer = document.createElement('div'), twins = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0;pointer-events:none'; twins.style.cssText = 'position:absolute;inset:0'; layer.append(twins); s.hud.appendChild(layer); super.mount(Object.create(s, { back: { value: layer }, world: { value: twins } })); }
}

// ------------------------------------------------------------------ the watch
export const MOVES = [['Count', 0, 20], ['Trace', 20, 60], ['Ask', 60, 70], ['Read', 70, 90]];
const HUB = 38, RIM = 84, pt = (r, v) => { const a = v / 45 * Math.PI; return [r * Math.sin(a), -r * Math.cos(a)].map(q => +q.toFixed(2)); };
/** The outline of a slice of the ninety seconds, from second a to second z. */
export const slice = (a, z, r0 = HUB, r1 = RIM) => { const big = z - a > 45 ? 1 : 0; return `M${pt(r0, a)} L${pt(r1, a)} A${r1},${r1} 0 ${big} 1 ${pt(r1, z)} L${pt(r0, z)} A${r0},${r0} 0 ${big} 0 ${pt(r0, a)} Z`; };
const sector = (c, a, z, r0, r1, fill, line) => { const w = v => v / 45 * Math.PI - Math.PI / 2; c.beginPath(); c.arc(0, 0, r1, w(a), w(z)); c.arc(0, 0, r0, w(z), w(a), true); c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = DARK; c.stroke(); } };
/** The watch of 10.1 with the ninety seconds cut like a cake: 20, 40, 10 and 20. Origin: the middle of the dial; 200 wide, 250 high. gone(T): how many seconds have passed; the hand moves in fifths of a second, like a real one, and the slices empty behind it.
 *  t0: from then on the number in the middle counts down from 90. hub: a fixed number instead. secs: [from, to], the seconds of each slice.
 *  Returns { slices, hand, press(at), num }; a slice has .col (its colour), .line (the cut round it) and .num. On the wall tell it with P.awake() when the hand moves. */
export function watch(g, { gone = () => 0, t0, hub = '90', secs, lit = true, tint = PALE, over } = {}) {
  const step = T => Math.floor(clamp(gone(T), 0, 900) * 5 + 1e-3) / 5, lap = g.add(), top = g.add(0, -106); top.solid(box(-9, -22, 18, 30), 5.5).solid(round(-23, -40, 46, 20, 5), 6.5).felt(box(-23, -40, 46, 20), 'blue', { gap: 10, slop: 1 }); for (const s of [-1, 1]) g.add(0, 0, { r: s * 38 }, q => q.solid(round(-10, -122, 20, 20, 4), 6));
  const f = g.add(); f.solid(disc(0, 0, 100), 10); for (let i = 0; i < 18; i++) { const v = i * 5; f.pen(`M${pt(i % 2 ? 91 : 88, v)} L${pt(94, v)}`, i % 2 ? 2.6 : 4, { phase: 1 }); }
  if (over) Q.live(lap, (c, T) => { const v = step(T) - 90; if (v > 0) sector(c, 0, Math.min(v, 89.9), 108, 128, RED_, 4.4); }, [-130, -130, 130, 130]);
  const slices = MOVES.map(([, a, z]) => {
    const q = g.add(), col = q.col = q.add(); Q.live(col, (c, T) => { const v = step(T), from = Math.max(a, v); if (from < z) sector(c, from, z, HUB, RIM, lit && v >= a && v < z && v > 0 ? YEL : tint); }, [-100, -100, 100, 100]); (q.line = q.add()).pen(slice(a, z), 4.2);
    if (secs) { const [x, y] = pt(61, (a + z) / 2), w = q.num = q.add(); w.write(String(z - a), { x, y: y + 11, size: 32, align: 'center', read: false }); w.only(...secs); } return q;
  });
  const hand = g.add(); hand.pen('M0,-36 L0,-93', 8, { c: 'blue', taper: [0, 0.5] }); hand.calm = true; hand.live = (T, s) => { s.r += step(T) * 4; }; const m = g.add(); m.solid(disc(0, 0, HUB), 6);
  const put = (str, a, z) => { const q = m.add(), size = str.length > 2 ? 40 : 57; q.write(str, { x: 0, y: size * 0.35, size, align: 'center', read: false }); q.only(a, z); return q; }; const num = []; if (t0 !== undefined) for (let n = 90; n >= 0; n--) num.push(put(String(n), n === 90 ? -EVER : t0 + 90 - n - 1e-3, n ? t0 + 91 - n - 1e-3 : EVER)); else if (hub !== null) num.push(put(hub, -EVER, EVER));
  return { slices, hand, num, m, top, put, press: at => { top.move(at - 0.06, { y: -98 }, 0.06).move(at + 0.05, { y: -106 }, 0.1); } };
}
/** A clock face without a digit, of which the first quarter fills. part(T): 0 to 1. Origin: the middle; r its radius. */
export function quarter(g, r, part) {
  g.solid(disc(0, 0, r), 11); const w = g.add(); Q.live(w, (c, T) => { const v = clamp(part(T)) * Math.PI / 2; if (v < 0.01) return; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.93, -Math.PI / 2, -Math.PI / 2 + v); c.closePath(); c.fillStyle = YEL; c.fill(); }, [-r, -r, r, r]); const f = g.add(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 ? 0.84 : 0.74; f.pen(`M${Math.sin(a) * r * l},${-Math.cos(a) * r * l} L${Math.sin(a) * r * 0.93},${-Math.cos(a) * r * 0.93}`, i % 3 ? 7 : 11, { phase: 1 }); }
  f.pen(`M0,0 L0,${-r * 0.72}`, 9, { c: 'grey' }); const h = g.add(); h.pen(`M0,${r * 0.1} L0,${-r * 0.8}`, 12, { c: 'blue' }); h.calm = true; h.live = (T, s) => { s.r += clamp(part(T)) * 90; }; g.add().dot(0, 0, 13); return { wedge: w, hand: h };
}

// ------------------------------------------------------------------ the phone
const KEYS = ['789×', '456-', '123+', 'C0.='], KX = i => -141 + i * 94, KY = j => -62 + j * 108;
/** A phone that is a calculator. Origin: the middle; 430 wide, 800 high. type(numbers, from, to): the sum is typed in between these seconds, one key after the other. Returns { type, spot(key), display }. */
export function phone(g) {
  g.solid(round(-215, -400, 430, 800, 58), 9, { fill: '#5d656f' }).solid(round(-194, -376, 388, 752, 40), 7); g.add().solid(round(-46, -364, 92, 16, 8), 4, { fill: '#5d656f' }); const spots = {}, lights = {};
  KEYS.forEach((row, j) => [...row].forEach((ch, i) => { const q = g.add(KX(i), KY(j)), op = i === 3 || ch === 'C'; q.solid(round(-41, -46, 82, 92, 18), 5.5, { fill: ch === '=' ? '#1d62c9' : op ? SEAT : '#f1f4f8' }); const l = q.add(); l.solid(round(-41, -46, 82, 92, 18), 5.5, { fill: YEL }); l.only(EVER); if (ch === '×') q.add().pen('M-14,-14 L14,14 M14,-14 L-14,14', 7); else if (ch === '-') q.add().pen('M-16,0 L16,0', 7); else q.add().write(ch, { x: 0, y: 24, size: 70, align: 'center', read: false, pen: ch === '=' ? 'white' : 'ink' }); spots[ch] = [KX(i), KY(j)]; lights[ch] = { g: l, on: [] }; }));
  const d = g.add(), last = {}, show = (slot, at, str, o) => { const q = d.add(); q.write(str, { align: 'right', read: false, ...o }); if (last[slot]) last[slot].to = at; q.only(at, EVER); last[slot] = q; return q; }, big = (at, v, pen) => show('big', at, v, { x: 172, y: -172, size: 116, pen }), small = (at, v) => show('small', at, v, { x: 172, y: -286, size: 58, pen: 'grey' }), cs = v => String(v).replace(/\B(?=(\d{3})+$)/g, ','); big(-EVER, '0'); d.pen('M-172,-128 L172,-129', 4, { c: 'grey' });
  const press = (at, ch) => { lights[ch].on.push([at, at + 0.11]); }, light = () => { for (const { g: l, on } of Object.values(lights)) { l.only(); on.length ? l.during(...on) : l.only(EVER); } };
  return { d, big, small, spot: ch => spots[ch], type(nums, from, to) {
    const seq = nums.flatMap((v, i) => [...[...String(v)].map((ch, k) => ({ ch, i, text: String(v).slice(0, k + 1), first: !k })), { ch: i === nums.length - 1 ? '=' : '+', i, end: true }]), W = seq.map(q => q.end ? 1.35 : 1), all = W.reduce((a, v) => a + v, 0) - 1; let t = from, sum = 0; const keys = [], starts = [];
    seq.forEach((q, n) => { press(t, q.ch); keys.push([t, q.ch]); if (q.first) starts.push(t); if (q.end) { sum += nums[q.i]; if (q.ch === '=') { big(t, cs(sum), 'blue'); if (last.small) last.small.to = t; } else small(t, cs(sum) + ' +'); } else big(t, cs(+q.text)); t += W[n] * (to - from) / all; }); light(); return { keys, starts, end: keys.at(-1)[0], sum };
  } };
}
/** A red hand that types: its fingertip goes from key to key. g: a group with the origin of the phone. */
export function typist(g, keys, spot, { from, to, k = 2.35 } = {}) { const h = g.add(230, 620), a = h.add(0, 0, { r: -15 }); P.hand(a.add(6 * k, 98 * k), 'point', { k }); h.only(from, to); const [x0, y0] = spot(keys[0][1]); h.move(from, { x: x0, y: y0 + 34 }, keys[0][0] - from - 0.06, 'out'); keys.forEach(([t, ch], i) => { const [x, y] = spot(ch), n = keys[i + 1]; h.move(t - 0.05, { x, y: y + 10 }, 0.05); if (n) { const [X, Y] = spot(n[1]); h.move(t + 0.03, { x: X, y: Y + 30 }, Math.max(0.05, n[0] - t - 0.09), 'inout'); } }); h.move(keys.at(-1)[0] + 0.12, { x: 320, y: 700 }, 0.4, 'power2.in'); return h; }

/** An arm that follows its hand: from (x0, y0) to where(T) = [x, y], in the coordinates of g. Give it something to hold: hold(group). It is painted anew between a and z. */
export function reach(g, x0, y0, where, a, z, { bend = 0.2, w = 10, r = 17, hold } = {}) {
  const q = g.add(); Q.live(q, (c, T) => { const [x, y] = where(T); c.lineCap = 'round'; c.strokeStyle = DARK; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + Math.abs(x - x0) * bend, x, y); c.stroke(); }, [-700, -700, 700, 700]); P.awake(q, a, z);
  const h = g.add(); if (hold) hold(h); h.solid(disc(0, 0, r), 6); h.calm = true; h.live = (T, s) => { [s.x, s.y] = where(T); }; P.awake(h, a, z); return h;
}
/** A slot that things vanish into, but only from a time on: before that nothing is cut off. */
export class Gate extends P.Cut { constructor(board, o, d, at) { super(board, o, d); this.at = at; } kidsPaint(R, T, M, z) { if (T < this.at) Group.prototype.kidsPaint.call(this, R, T, M, z); else super.kidsPaint(R, T, M, z); } }
export const gate = (b, x, y, d, at, o = {}) => { const q = new Gate(b.board || b, { x, y, ...o }, d, at); b.kids.push(q); return q; };

// ------------------------------------------------------------------ paper with a life of its own
/** A sheet of paper on two legs. Origin: the floor between its feet; 300 wide, 470 high. text: a number across its chest. table: lines and columns instead of lines. Returns { eyes, arm(side, x, y, bend), mouth(at, kind), bob }. */
export function paperman(g, { text, pen = 'red', table = false, head } = {}) {
  for (const s of [-1, 1]) g.add(s * 46, -88, {}, q => { q.pen('M0,-6 L1,74', 13); q.add().solid('M-22,70 C-24,52 18,52 24,66 C48,68 52,88 40,88 L-20,88 Z', 7, { fill: '#5d656f' }); }); const bob = g.add(0, -88); bob.solid('M-150,-380 L108,-382 L150,-340 L150,4 L-150,4 Z', 9).solid('M108,-382 L110,-340 L150,-340 Z', 6, { fill: '#dfe3e8' });
  if (head) bob.pen('M-116,-346 L20,-347', 13, { c: 'blue' }); if (table) { for (let i = 0; i < 4; i++) bob.pen(`M-120,${-116 + i * 34} L120,${-117 + i * 34}`, 4, { c: 'grey' }); for (const x of [-120, -30, 50, 120]) bob.pen(`M${x},-116 L${x + 1},-14`, 4, { c: 'grey' }); } else for (let i = 0; i < 4; i++) bob.pen(`M-116,${-110 + i * 30} L${[104, 60, 112, 30][i]},${-111 + i * 30}`, 6, { c: 'grey' });
  const e = eyes(bob, 0, -290, { r: 25, gap: 72, w: 6 }), smile = bob.add(), flat = bob.add(); smile.pen('M-26,-244 C-12,-228 12,-228 26,-244', 7); flat.pen('M-20,-238 L20,-239', 7); flat.only(EVER); if (text) bob.write(text, { x: 0, y: -146, size: 88, align: 'center', pen });
  return { bob, eyes: e, arm: (s, x, y, bend = 0.2) => { const q = bob.add(), sx = s * 148, sy = -190; q.pen(`M${sx},${sy} Q${(sx + x) / 2 + (y - sy) * bend * s},${(sy + y) / 2 + Math.abs(x - sx) * bend} ${x},${y}`, 11); q.add().solid(disc(x, y, 18), 6.5); return q; }, mouth: (at, k) => { (k === 'flat' ? smile : flat).to = at; (k === 'flat' ? flat : smile).only(at); } };
}
/** A number as a member of the family: a plate with eyes on its upper edge. Origin: the middle of its upper edge; w by h. two: what it says after flip(at). Returns { eyes, flip(at) }. */
export function plate(g, one, two, { w = 620, h = 210, size = 190, pen = 'red' } = {}) {
  const side = (t, p) => { const q = g.add(); q.solid(rect(w, h, 0, h / 2), 10); q.write(t, { x: 0, y: h / 2 + size * 0.34, size, align: 'center', pen: p }); return q; }, a = side(one, pen), b = side(two, 'blue'); b.only(EVER); b.base.sx = 0.04; const e = eyes(g, 0, -26, { r: h * 0.17, gap: h * 0.5, w: 7 });
  return { eyes: e, a, b, flip: at => { a.move(at - 0.1, { sx: 0.04 }, 0.1, 'power1.in'); a.to = at; b.only(at).move(at, { sx: 1 }, 0.16, 'out'); } };
}
/** The back of an answer that lies face down: 152 by 226, like the answers of lecture 5.3. */
export const back = g => g.solid(rect(152, 226), 7, { fill: BLUE }).solid(rect(116, 190), 5, { fill: SEAT }).pen('M-44,-80 L44,80 M44,-80 L-44,80 M-56,0 L56,0', 5, { c: 'blue' });
/** A page that is folded in the middle: at first one sees its upper half, then the lower half comes down. Origin: the fold; 640 wide, 400 up and 400 down. unfold(at, dur). */
export function folded(g) {
  const up = g.add(); up.solid('M-320,-400 L320,-400 L320,0 L-320,0 Z', 9).pen('M-270,-340 L120,-342', 24).pen('M-270,-270 L60,-271', 15, { c: 'blue' }); for (const [i, w] of [500, 420].entries()) up.pen(`M-270,${-226 + i * 34} L${-270 + w},${-227 + i * 34}`, 7, { c: 'grey' }); up.solid(round(-270, -156, 540, 104, 14), 6).pen('M-240,-120 L200,-121 M-240,-88 L90,-89', 9);
  const turn = g.add(0, 0, { r: 90 }), swing = turn.add(), low = swing.add(0, 0, { r: -90 }); low.solid('M-320,0 L320,0 L320,400 L-320,400 Z', 9).pen('M-270,56 L30,55', 15, { c: 'red' }); [20, 40, 10, 20].forEach((v, i) => { const y = 98 + i * 72; low.pen(`M-270,${y} L270,${y - 1}`, 4); low.solid(box(-270, y + 14, v * 3.2, 38), 5, { fill: RED_ }); low.pen(`M-110,${y + 26} L60,${y + 25}`, 9).pen(`M-110,${y + 48} L${[210, 240, 160, 220][i]},${y + 47}`, 6, { c: 'grey' }); });
  swing.base.sx = 0.03; low.only(EVER); g.add().pen('M-320,0 L320,-1', 5, { c: 'grey' }); return { unfold: (at, dur = 0.5) => { low.only(at); swing.move(at, { sx: 1 }, dur, 'out'); } };
}
/** An X-ray picture of an arm that is not quite whole. Origin: the middle; 150 by 200. */
export const xray = g => { g.solid(rect(170, 210), 7, { fill: '#2b3a55' }); const q = g.add(0, 0, { r: 16 }); q.solid('M-12,-54 C-34,-62 -34,-92 -12,-90 C-4,-104 20,-102 22,-86 C40,-84 38,-56 16,-54 L13,52 C38,56 38,86 16,86 C10,102 -12,100 -16,86 C-38,84 -36,56 -14,52 Z', 5, { fill: '#e9eef5' }); q.add().pen('M-15,8 L-4,-4 L3,8 L16,-6', 6, { c: 'red' }); return g; };
/** Wings for a letter that has already gone. Origin: the middle of the letter, 150 by 96. */
export const winged = g => { const W = [-1, 1].map(s => { const q = g.add(s * 40, -40); q.solid(`M0,0 C${s * 30},-60 ${s * 90},-92 ${s * 132},-86 C${s * 126},-66 ${s * 118},-56 ${s * 104},-48 C${s * 104},-34 ${s * 92},-24 ${s * 74},-20 C${s * 66},-4 ${s * 30},4 0,0 Z`, 6, { fill: SEAT }); return q; }); Q.letter(g.add(), { w: 6 }); return { flap: (a, z) => W.forEach((q, i) => stir(q, a, z, (t, s) => { s.r += (i ? -1 : 1) * 21 * Math.sin(t * 26); })) }; };

// ------------------------------------------------------------------ somebody who knows
const trunk = (g, d, w = 7.5) => { const L = flatten(d, 8)[0], R = L.map(([x, y]) => [-x, y]), all = [[...L, ...R.slice().reverse()]]; g.mask(all).pen([L], w).pen([R], w); return all; }, FACE = 'M-56,-92 C-58,-140 -36,-162 0,-162 C36,-162 58,-140 56,-92 C56,-56 48,-28 32,-11 C21,0 10,4 0,4 C-10,4 -21,0 -32,-11 C-48,-28 -56,-56 -56,-92 Z';
/** A doctor: white coat, stethoscope, a knot of black hair. */
O.CAST.doc = { side: -1, seat: 'fold', tall: 356, label: '', job: '', arm: [66, -98, 21, 16], chin: -124, jaw: 34, cloth: () => {}, skull: FACE, ears: g => both('M-54,-88 C-70,-96 -76,-70 -64,-58 C-60,-54 -55,-56 -52,-60', d => g.solid(d, 6)),
  body: g => { trunk(g, 'M-32,-124 C-54,-118 -76,-110 -84,-88 C-90,-62 -88,-26 -88,14'); g.add().pen('M0,-92 L0,12', 5).pen('M22,-46 L58,-46 L56,-10 L24,-10 Z', 4.5); },
  over: g => { g.add().solid('M-34,-134 C-20,-112 20,-112 34,-134 L48,-120 L12,-70 L0,-88 L-12,-70 L-48,-120 Z', 6); const t = g.add(); t.pen('M-30,-124 C-42,-70 -26,-44 -2,-42 C22,-44 40,-70 30,-124', 7.5, { c: 'blue' }).pen('M-2,-42 L-2,-16', 7.5, { c: 'blue' }); g.add().solid(disc(-2, -6, 13), 5.5, { fill: '#c9cfd6' }); },
  hair: g => { const h = 'M-60,-84 C-72,-160 -34,-184 0,-184 C34,-184 72,-160 60,-84 C54,-112 40,-128 14,-134 C-14,-130 -48,-120 -60,-84 Z'; g.add(8, -196, q => q.solid(disc(0, 0, 32, 27), 6.5).felt(disc(0, 0, 32, 27), 'ink', { gap: 11, slop: 2 })); g.add().solid(h, 6.5).felt(h, 'ink', { gap: 12, a: -24, slop: 2 }); },
  face: { eye: [22, -76, 6], brow: [22, -94, 5.5, 13, 'M-13,-3 C-6,-7 6,-3 12,4'], mouth: [0, -24, 13], on: f => { f.pen('M-8,-60 C-18,-50 -16,-42 -4,-41', 5.5); both('M-38,-76 C-38,-92 -8,-92 -8,-76 C-8,-60 -38,-60 -38,-76 Z', d => f.pen(d, 4.5)); f.pen('M-8,-78 L8,-78', 4.5); } } };
