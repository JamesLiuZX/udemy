// Drawings that lectures 4.1 and 4.2 share: people who stand, people from behind and from above, the ball with a name on it, the phone that listens, and the dark.
//   import * as K from './parts.js';                                       // 4.1
//   import * as K from '../4.1-workflow-1-a-page-of-notes/parts.js';       // 4.2
// The helpers for time and movement are the same as in lecture 10.3. "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
import { clamp, lerp, noise } from 'kit/core.js';
import { INK } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';
import * as C from '../../shared.js';

export const { O, MADE, RUN, RED, BLUE, YELLOW, rect, safe } = C, EVER = 1e9, UI = "'Schibsted Grotesk'", DARK = '#3a4150', SOFT = '#fff3ad', BROWN = '#c98f4a';
export const disc = (x, y, rx, ry = rx) => `M${x - rx},${y} A${rx},${ry} 0 1 1 ${x + rx},${y} A${rx},${ry} 0 1 1 ${x - rx},${y} Z`, box = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
export const round = (x, y, w, h, r = 20) => `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`;
export const flip = d => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_, x, y) => `${-x},${y}`), both = (d, fn) => { fn(d, -1); fn(flip(d), 1); };

// ------------------------------------------------------------------ time and movement
/** Keep the board repainting between two times. */
export const awake = (g, t0, t1) => { g.kids.push({ kind: 'live', layer: 0, phase: 1, len: 0, free: true, t0, t1, box: [0, 0, 0, 0], tip: () => [0, 0], paint() {} }); return g; };
/** Movement by a formula between two times; outside of them the board may rest. fn(seconds since the start, state, 0 to 1) */
export const stir = (g, t0, t1, fn) => { if (!g.stirs) { const was = g.live; g.stirs = []; g.calm = true; g.live = (T, s) => { was?.(T, s); for (const [a, z, f] of g.stirs) if (T > a && T < z) f(T - a, s, (T - a) / (z - a)); }; } g.stirs.push([t0, t1, fn]); return awake(g, t0, t1); };
export const shiver = (g, t0, dur = 0.5, amp = 5) => stir(g, t0, t0 + dur, (t, s, u) => { s.x += amp * Math.sin(t * 58) * (1 - u); s.r += amp * 0.22 * Math.sin(t * 47) * (1 - u); });
/** It falls and lands AT the time. */
export const drop = (g, at, { from = 900, dur = 0.26, r } = {}) => { const y = g.base.y; g.only(at - dur, g.to); g.base.y = y - from; g.move(at - dur, { y }, dur, 'power2.in'); if (r !== undefined) { const R = g.base.r; g.base.r = r; g.move(at - dur, { r: R }, dur, 'none'); } return g; };
export const rise = (g, at, { from = 620, dur = 0.3, ease = 'snap' } = {}) => { const y = g.base.y; g.only(at, g.to); g.base.y = y + from; return g.move(at, { y }, dur, ease); };
export const slide = (g, at, { dx = 0, dy = 0, dur = 0.4, ease = 'out' } = {}) => { const { x, y } = g.base; g.only(at, g.to); g.base.x = x + dx; g.base.y = y + dy; return g.move(at, { x, y }, dur, ease); };
export const ground = (b, x, y, a = -960, z = 960, w = 10) => b.add(x, y).pen(`M${a},0 C${a * 0.4},-3 ${z * 0.3},3 ${z},-2`, w).done();
/** Drawings of which one shows at a time: const s = turns({ a: group, b: group }, 'a'); s(time, 'b'). */
export const turns = (G, first) => { const ev = [[-EVER, first]], set = () => { ev.sort((a, c) => a[0] - c[0]); for (const k in G) { const sp = ev.flatMap(([t, n], j) => n === k ? [[t, ev[j + 1]?.[0] ?? EVER]] : []); G[k].during(...(sp.length ? sp : [[EVER, EVER]])); } }; set(); return (at, k) => { ev.push([at, k]); set(); }; };
/** The way through the air from stop to stop: [[second, x, y, size, height of the arc that ends here, ease], ...]. along(S)(T) gives [x, y, size]. */
export const along = S => T => { let i = 0; while (i < S.length - 2 && T >= S[i + 1][0]) i++; const a = S[i], q = S[i + 1], p = clamp((T - a[0]) / (q[0] - a[0])), u = q[5] ? q[5](p) : p; return [lerp(a[1], q[1], u), lerp(a[2], q[2], u) - 4 * (q[4] || 0) * u * (1 - u), lerp(a[3], q[3], u)]; };
/** A group flies that way and rests at the last stop. spin: degrees a second. */
export const flies = (g, S, { spin = 0, r = 0 } = {}) => { const a0 = S[0][0], z0 = S.at(-1)[0], way = along(S); g.calm = true; g.live = (T, s) => { [s.x, s.y, s.k] = way(T); s.r = r + spin * (clamp(T, a0, z0) - a0); }; return awake(g, a0, z0); };
/** Somebody's eyes go after it: h has look(), (x, y) is the middle of the face on the wall. */
export const follows = (h, x, y, S, from, to, step = 0.22) => { const way = along(S); for (let t = from; t < to; t += step) { const [bx, by] = way(t + step); h.look(t, clamp((bx - x) / 34, -13, 13), clamp((by - y) / 26, -11, 11), step); } return h; };
export const inQuad = p => p * p, outQuad = p => 1 - (1 - p) ** 2, inOut = p => p * p * (3 - 2 * p);

// ------------------------------------------------------------------ people who stand
/** Shoes: half the distance between them, size, how far the toes turn out, colour. */
const SHOE = { ines: [32, 1, 10, DARK], bram: [48, 1.3, 14, '#9aa2ab'], kofi: [34, 1.08, 4, 'white'], mei: [27, 0.9, 4, DARK], luca: [36, 1.06, 18, DARK], asha: [30, 1, 8, YELLOW], you: [34, 1.08, 12, DARK] };
const CLOTH = { ines: '#8b939c', bram: '#aab2bb', kofi: '#5d656f', mei: '#5d656f', luca: '#aab2bb', asha: DARK, you: '#8b939c' };
const TOE = 'M-23,0 C-29,-22 -20,-41 0,-41 C20,-41 29,-22 23,0 Z';
/** One of our people from head to shoes, with hands in their pockets unless pose says otherwise. Origin: the floor between the feet; about 540 high.
 *  Returns the handles of O.cast, with up (the group of the upper half) and hand: [x, y] of the raised hand of pose 'wave'. */
export function stand(g, name, { pose = 'down', leg = 210, mood, side, sheet } = {}) {
  const P = O.CAST[name], [gap, k, turn, shoe] = SHOE[name], c = CLOTH[name], w = P.arm[0] + (pose === 'down' ? 38 : 22), a = gap + 27 * k, i = gap - 19 * k, low = g.add();
  for (const s of [-1, 1]) low.add(s * gap, 0, { r: s * turn, k }, q => q.solid(TOE, 6, { fill: shoe }));
  low.add().solid(`M${-w},${-leg - 2} L${w},${-leg - 2} C${w + 4},${-leg + 60} ${a + 12},-110 ${a},-30 L${i},-28 C${i},-80 6,${-leg + 120} 0,${-leg + 92} C-6,${-leg + 120} ${-i},-80 ${-i},-28 L${-a},-30 C${-a - 12},-110 ${-w - 4},${-leg + 60} ${-w},${-leg - 2} Z`, 7, { fill: c });
  const up = g.add(0, -leg), H = O.cast(up, name, { pose, mood, side, sheet });
  if (pose === 'down') { const f = g.add(); for (const s of [-1, 1]) f.mask(`M${s * (P.arm[0] - 6)},${-leg + 8} L${s * (w - 2)},${-leg - 8} L${s * (w - 3)},${-leg + 74} L${s * (P.arm[0] - 8)},${-leg + 74} Z`, { c }).pen(`M${s * (P.arm[0] - 10)},${-leg + 10} L${s * (w + 1)},${-leg - 9}`, 6).pen(`M${s * w},${-leg - 8} L${s * (w + 1)},${-leg + 74}`, 7); }
  const sd = side ?? P.side ?? 1; return Object.assign(H, { g, up, leg, hand: [sd * (P.arm[0] + 74), P.arm[1] - 92 - leg] });
}
/** Two legs from the knee down, for a look along the floor. Origin: the floor between the shoes. */
export const shins = (g, name, h = 300) => { const [gap, k, turn, shoe] = SHOE[name], c = CLOTH[name]; for (const s of [-1, 1]) { const q = g.add(s * gap * 1.25, 0, { k }); q.add(0, 0, { r: s * turn }, t => { t.solid(TOE, 6, { fill: shoe }).pen('M-21,-10 C-8,-14 8,-14 21,-10', 4); if (name === 'bram') t.pen('M-9,-34 L9,-29 M9,-34 L-9,-29', 3.4); if (name === 'asha' || name === 'kofi') t.pen('M-8,-32 L7,-27 M8,-32 L-7,-27', 3.4); }); q.add().solid(`M-27,${-h} L27,${-h} L24,-32 L-24,-32 Z`, 6.5, { fill: c }); } return g; };

/** Only the face of somebody, for a thought. Origin: the middle of the face; about 190 high. */
export function faceOf(g, name, { mood = 'smile' } = {}) { const q = g.add(0, 86 - O.CAST[name].chin), H = O.cast(q, name, { pose: 'none', mood }); q.kids[0].only(EVER); q.kids[2].only(EVER); return H; }
/** A cloud with something in it: what somebody thinks. Origin: the tip of its little tail. w and h: the size of the cloud. Returns the group in its middle. */
export function cloud(g, w = 250, h = 220, { side = 0, tail } = {}) {
  const cx = side * w * 0.22, cy = -92 - h / 2, n = Math.max(8, Math.round((w + h) * 1.45 / 72)), P = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.4; return [cx + w * 0.5 * Math.cos(a), cy + h * 0.5 * Math.sin(a)]; });
  g.solid(`M${P[0]} ` + P.map((p, i) => { const e = P[(i + 1) % n], m = Math.hypot(e[0] - p[0], e[1] - p[1]) * 0.56; return `A${m},${m} 0 0 1 ${e}`; }).join(' ') + ' Z', 6.5); for (const [x, y, r] of tail || [[cx * 0.55, -48, 15], [0, -14, 9]]) g.solid(disc(x, y, r, r * 0.86), 6); return g.add(cx, cy);
}

/** Somebody from behind, head and shoulders. Origin: middle of the lower edge, as in O.cast; about 340 high.
 *  Returns { head, torch, aim(fn) }: with light, one hand holds a torch that can follow a point: fn(T) gives [x, y] on the board. */
export function behind(g, name, { light = false, side = 1 } = {}) {
  const P = O.CAST[name], q = g.add(), h = g.add(0, P.chin), ink = { gap: 12, a: -24, slop: 3 }, back = 'M-46,-122 C-60,-118 -70,-110 -73,-98 C-70,-60 -74,-20 -78,14 L78,14 C74,-20 70,-60 73,-98 C70,-110 60,-118 46,-122 C20,-110 -20,-110 -46,-122 Z'; P.body(q);
  if (name === 'ines' || name === 'luca') q.add().solid(back, 6.5, { fill: BLUE }).pen('M-52,-20 L52,-20', 4); if (name === 'mei') q.add().solid('M-31,-121 C-12,-108 12,-108 31,-121 C40,-80 40,-20 38,10 L-38,10 C-40,-20 -40,-80 -31,-121 Z', 0.1, { fill: SOFT }).pen('M-30,-120 C-12,-106 12,-106 30,-120', 5); if (name === 'kofi') q.add().solid('M-54,-122 C-70,-84 -34,-50 0,-48 C34,-50 70,-84 54,-122 C30,-100 -30,-100 -54,-122 Z', 6.5, { fill: BLUE }); if (name === 'bram') q.pen('M0,-104 L0,10', 5);
  h.mask('M-24,-30 L24,-30 L30,18 L-30,18 Z'); if (P.ears) P.ears(h.add());
  const cap = (d, c = 'ink') => h.add().solid(d, 7).felt(d, c, c === 'ink' ? ink : { gap: 14, a: -30, slop: 3 });
  if (name === 'ines') { cap('M-58,-34 C-86,-66 -94,-118 -80,-146 C-70,-182 -32,-197 4,-196 C46,-195 80,-174 84,-140 C92,-110 86,-66 58,-34 C34,-12 -34,-12 -58,-34 Z', 'grey').pen('M-30,-60 C-34,-90 -26,-110 -16,-120', 4).pen('M14,-44 C22,-80 20,-104 10,-118', 4); h.add().pen('M-86,-136 C-40,-120 44,-120 88,-138', 17, { taper: [0, 0] }).pen('M-82,-136 C-40,-121 44,-121 84,-138', 5, { c: 'grey' }); }
  if (name === 'bram') { cap('M-71,-112 C-74,-62 -60,-24 -40,-12 L40,-12 C60,-24 74,-62 71,-112 Z'); P.hair(h.add()); }
  if (name === 'kofi') { cap('M-57,-86 C-70,-150 -38,-178 0,-178 C38,-178 70,-150 57,-86 C52,-54 42,-34 30,-24 L-30,-24 C-42,-34 -52,-54 -57,-86 Z'); h.add(-70, -112, { r: -24 }, p => p.solid('M-6,-34 L6,-34 L6,34 L0,50 L-6,34 Z', 4.6, { fill: YELLOW })); }
  if (name === 'mei') { P.back(h.add()); h.add().pen('M-44,-138 C-34,-152 -14,-157 4,-156', 5, { c: 'white' }).pen('M16,-155 L24,-152', 5, { c: 'white' }); }
  if (name === 'luca') { cap('M-68,-90 C-88,-94 -90,-114 -72,-122 C-90,-130 -86,-158 -66,-157 C-70,-180 -46,-192 -31,-181 C-25,-200 5,-201 12,-184 C27,-199 55,-189 52,-170 C74,-172 86,-149 70,-136 C88,-126 88,-98 67,-92 C82,-82 77,-56 59,-58 C61,-38 44,-25 31,-34 C24,-17 2,-17 -4,-30 C-14,-15 -36,-19 -38,-36 C-55,-31 -68,-46 -59,-60 C-78,-62 -84,-82 -68,-90 Z'); const cu = h.add(); for (const [x, y, k] of [[-46, -148, 1], [-12, -164, -1], [28, -156, 1], [56, -134, -1], [-64, -112, -1], [2, -136, 1], [-30, -118, 1], [32, -120, -1], [-52, -80, 1], [-6, -102, -1], [48, -92, 1], [22, -80, 1], [-26, -74, -1], [44, -58, -1], [-2, -56, 1], [-40, -48, 1], [20, -44, -1]]) cu.pen(`M${x - 9 * k},${y + 6} C${x - 14 * k},${y - 10} ${x + 10 * k},${y - 14} ${x + 9 * k},${y} C${x + 8 * k},${y + 9} ${x - 5 * k},${y + 7} ${x - 2 * k},${y - 1}`, 4); }
  if (name === 'asha') { P.back(h.add()); const pl = h.add(); for (let i = 5; i >= 0; i--) { const d = 'M-19,-12 C-25,6 -11,18 0,15 C12,18 25,6 19,-12 C10,-2 -10,-2 -19,-12 Z'; pl.add(Math.sin(i) * 3, -46 + i * 23, { k: 1.12 - 0.07 * i }).solid(d, 6.5).felt(d, 'ink', { gap: 11, a: i % 2 ? 40 : -40, slop: 2 }); } h.add().pen('M-72,-84 C-84,-196 84,-196 72,-84', 14).pen('M-72,-88 C-82,-190 82,-190 72,-88', 4, { c: 'grey' }); both('M-84,-104 C-62,-112 -56,-100 -58,-76 C-58,-56 -70,-50 -84,-56 C-94,-70 -94,-90 -84,-104 Z', d => h.add().solid(d, 6, { fill: BLUE })); }
  if (name === 'you') cap('M-68,-46 C-92,-126 -52,-170 -12,-160 C-10,-184 22,-192 24,-166 C54,-170 90,-126 70,-46 C58,-10 -56,-10 -68,-46 Z');
  const R = { head: h, body: q }; if (!light) return R;
  const sleeve = { ines: 'white', bram: '#aab2bb', kofi: BLUE, mei: SOFT, luca: 'white', asha: 'white', you: RED }[name], X = side * (P.arm[0] + 42), arm = g.add(), d = `M${side * (P.arm[0] - 6)},-84 C${side * (P.arm[0] + 30)},-40 ${X + side * 10},-40 ${X},-104`; arm.pen(d, 48, { taper: [0, 0], flow: 0, rough: 0.4 }).pen(d, 35, { c: sleeve, taper: [0, 0], flow: 0, rough: 0.4 });
  const t = R.torch = g.add(X, -120); t.solid('M-13,34 L-13,-52 L13,-52 L13,34 Z', 6, { fill: '#5d656f' }).solid('M-15,-50 L15,-50 L25,-84 L-25,-84 Z', 6, { fill: '#9aa2ab' }); g.add(X, -118).solid('M-24,14 C-30,-6 -26,-20 -12,-22 C2,-26 20,-22 24,-10 C28,6 20,20 8,22 C-6,26 -20,24 -24,14 Z', 6).pen('M-22,-4 L10,-6 M-22,8 L10,7', 4);
  R.lamp = T => t.world(T, 0, -84); R.aim = fn => { t.calm = true; t.live = (T, s) => { const p = fn(T), m = t.board.parentOf(t); if (!p) return; const [hx, hy] = m.world(T, X, -120); s.r = clamp(Math.atan2(p[0] - hx, hy - p[1]) * 57.3, -58, 58); }; return R; }; return R;
}

/** Somebody from straight above. Origin: the middle of the head; they look towards the top of the picture, so turn the group. 240 wide. */
export function above(g, name) {
  const cl = { ines: BLUE, bram: '#aab2bb', kofi: BLUE, mei: YELLOW, luca: BLUE, asha: 'white', you: RED }[name], hair = name === 'ines' ? '#c3c9d0' : name === 'bram' ? BLUE : DARK, [gap, k, , shoe] = SHOE[name], w = O.CAST[name].arm[0] + 48;
  for (const s of [-1, 1]) g.add(s * gap, -74, { k, r: s * 6 }, q => q.solid('M-18,30 C-22,-6 -14,-26 0,-26 C14,-26 22,-6 18,30 Z', 5.5, { fill: shoe }));
  g.add().solid(`M${-w},14 C${-w - 4},-26 ${-w * 0.6},-46 0,-46 C${w * 0.6},-46 ${w + 4},-26 ${w},14 C${w - 6},52 ${w * 0.5},62 0,60 C${-w * 0.5},62 ${-w + 6},52 ${-w},14 Z`, 7.5, { fill: cl }); if (name === 'asha') g.pen(`M${-w + 10},-10 L${-w + 14},36 M${-w + 34},-24 L${-w + 36},50 M${w - 10},-10 L${w - 14},36 M${w - 34},-24 L${w - 36},50`, 6);
  const h = g.add(); h.solid('M-9,-60 C-8,-78 8,-78 9,-60 Z', 5.5).solid(disc(0, -4, 60, 64), 7); if (name === 'bram') h.add().solid('M-46,-44 C-30,-80 30,-80 46,-44 Z', 6, { fill: DARK });
  const top = h.add(); top.solid(name === 'mei' ? 'M-66,-30 L66,-30 C76,10 60,62 0,66 C-60,62 -76,10 -66,-30 Z' : name === 'bram' ? disc(0, 0, 68, 66) : disc(0, 6, 61, 56), 7, { fill: hair });
  if (name === 'ines') top.add().pen('M-66,-26 C-30,-38 30,-38 66,-26', 13).solid(disc(-24, -44, 19, 15), 5.5).solid(disc(24, -44, 19, 15), 5.5); if (name === 'bram') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; top.pen(`M${Math.cos(a) * 24},${Math.sin(a) * 24} L${Math.cos(a) * 60},${Math.sin(a) * 58}`, 3.6); } top.add().solid(disc(0, 0, 19), 6.5); }
  if (name === 'kofi') { both('M-60,-12 C-76,-16 -76,18 -60,14', d => h.add().solid(d, 5.5)); h.add(68, -14, { r: 4 }, p => p.solid('M-6,-36 L0,-50 L6,-36 L6,32 L-6,32 Z', 4.6, { fill: YELLOW })); } if (name === 'mei') top.pen('M0,-28 L0,40', 4, { c: 'white' }).pen('M-34,-8 C-38,14 -30,34 -20,44', 4, { c: 'white' });
  if (name === 'luca') for (let i = 0; i < 9; i++) { const a = i * 0.698, x = Math.cos(a) * 48, y = 6 + Math.sin(a) * 44; top.solid(disc(x, y, 21, 19), 5.5, { fill: DARK }).pen(`M${x - 8},${y + 4} C${x - 10},${y - 10} ${x + 10},${y - 10} ${x + 6},${y + 3}`, 3.6, { c: 'grey' }); }
  if (name === 'asha') { for (let i = 0; i < 4; i++) top.add(4 + i * 4, 70 + i * 23, { k: 1 - i * 0.1 }).solid('M-18,-12 C-24,6 -11,18 0,15 C12,18 24,6 18,-12 C10,-2 -10,-2 -18,-12 Z', 6, { fill: DARK }); top.add().pen('M-66,2 C-30,-10 30,-10 66,2', 13).pen('M-62,2 C-30,-9 30,-9 62,2', 4, { c: 'grey' }); both('M-80,-20 L-60,-20 L-60,24 L-80,24 Z', d => top.solid(d, 6, { fill: BLUE })); }
  return { head: h };
}

// ------------------------------------------------------------------ the ball
/** The ball of this lecture: a question that goes to a group, or to one person. Origin: its centre; r 100. words: '?' or a name. Returns the lettering. */
export function ball(g, words, { c = 'ink', r = 100 } = {}) {
  const q = g.add(0, 0, { k: r / 100 }); q.solid(disc(0, 0, 100), 8.5, { fill: SOFT }).felt(disc(0, 0, 95), 'hl', { gap: 25, a: -32 }).pen('M-70,-68 C-26,-40 26,-40 70,-68', 5).pen('M-70,68 C-26,40 26,40 70,68', 5);
  if (!words) return null; const big = words === '?', t = q.add().write(words, { x: 0, y: big ? 56 : 26, size: big ? 158 : 82, align: 'center', pen: c, w: big ? 17 : 10, read: false }); if (!big) t.base.k = Math.min(1, 168 / t.w); return t;
}
/** Its shadow on the floor. Origin: its middle. */
export const shade = (g, rx = 90, ry = 20) => g.mask(disc(0, 0, rx, ry), { c: '#d5dae0' });

// ------------------------------------------------------------------ things
/** A chair from the front, to stand behind a table: the one of lecture 3.3. Origin: where the table hides it. */
export const chair = g => { for (const x of [-84, 84]) g.add().solid(rect(22, 262, x, -118), 6.5); for (const y of [-224, -152, -80]) g.add().solid(rect(182, 38, 0, y), 6.5).hatch(rect(170, 30, 0, y), { a: 20, gap: 12, w: 3, c: 'grey' }); return g; };
/** A yellow card with a word. Origin: its middle. */
export const card = (g, t, w, size = 98) => { g.solid(rect(w, size * 1.34), 6.5, { fill: YELLOW }); g.write(t, { y: size * 0.3, size, align: 'center', face: 'note' }); return g; };
/** A sack of money. Origin: the middle of its foot; 170 wide, 170 high. */
export const sack = (g, t = '2,400') => { g.solid('M-60,0 C-92,-12 -92,-76 -52,-108 C-40,-118 -32,-122 -28,-130 L28,-130 C32,-122 40,-118 52,-108 C92,-76 92,-12 60,0 Z', 7.5, { fill: SOFT }).solid('M-28,-130 C-36,-146 -44,-156 -50,-166 C-24,-156 24,-156 50,-166 C44,-156 36,-146 28,-130 Z', 7, { fill: SOFT }).pen('M-32,-128 C-12,-122 12,-122 32,-128', 9, { c: 'blue' }); const q = g.write(t, { y: -34, size: 62, align: 'center' }); q.base.k = Math.min(1, 132 / q.w); return g; };
/** A pair of working gloves. Origin: the middle of their foot; about 230 wide, 150 high. */
export const gloves = g => { for (const s of [-1, 1]) { const q = g.add(s * 58, -34, { k: 1.55, r: s * 10 }); q.base.sx = s; q.add().solid('M-20,-2 L20,-2 L23,24 L-23,24 Z', 4.4, { fill: 'white' }).pen('M-21,10 L21,10', 3); q.add().solid('M-17,3 C-19,-8 -21,-17 -24,-23 C-36,-29 -46,-41 -42,-48 C-36,-55 -24,-46 -14,-37 C-16,-52 -18,-69 -11,-73 C-3,-76 1,-62 2,-48 C4,-64 7,-79 15,-78 C23,-76 19,-58 16,-46 C21,-58 28,-69 35,-65 C41,-60 33,-46 28,-36 C35,-42 44,-46 47,-40 C49,-32 37,-20 28,-10 C23,-5 20,-1 18,3 Z', 4.4, { fill: BLUE }); } return g; };
/** A parking sign. Origin: the middle of its foot; 130 wide, 330 high. */
export const parking = g => { g.solid(box(-9, -200, 18, 200), 6, { fill: '#c9cfd6' }).solid('M-56,0 C-52,-20 52,-20 56,0 Z', 6.5, { fill: '#5d656f' }); g.add().solid(round(-66, -330, 132, 140, 14), 8, { fill: BLUE }); g.write('P', { x: 0, y: -214, size: 128, align: 'center', pen: 'white', w: 17, read: false }); return g; };
/** The blue telephone of lecture 1.2. Origin: middle of its foot; 270 wide. Returns { ear }: the receiver, which can be lifted. */
export function telephone(g) {
  g.solid('M-120,0 L-96,-92 C-90,-108 -80,-112 -66,-112 L66,-112 C80,-112 90,-108 96,-92 L120,0 Z', 8).felt('M-116,-4 L-94,-90 L94,-90 L116,-4 Z', 'blue', { gap: 18 }).solid('M-40,-50 A40,34 0 1 1 40,-50 A40,34 0 1 1 -40,-50 Z', 6); for (let i = 0; i < 8; i++) g.dot(Math.cos(i * 0.785) * 25, -50 + Math.sin(i * 0.785) * 21, 5);
  const ear = g.add(0, -128); ear.solid('M-132,14 C-138,-34 -104,-46 -66,-46 L66,-46 C104,-46 138,-34 132,14 L78,14 C76,-6 70,-12 56,-12 L-56,-12 C-70,-12 -76,-6 -78,14 Z', 8).felt('M-128,10 C-132,-32 -100,-42 -66,-42 L66,-42 C100,-42 132,-32 128,10 L84,10 C78,-8 70,-14 56,-14 L-56,-14 C-70,-14 -78,-8 -84,10 Z', 'ink', { gap: 13 }); return { ear };
}
/** A tent in its bag. Origin: the middle of its foot; 330 wide, 120 high. */
export const bag = (g, c = BLUE) => { const d = 'M-150,0 C-172,-20 -172,-96 -150,-116 L150,-116 C172,-96 172,-20 150,0 Z'; g.solid(d, 8, { fill: c }).pen('M-88,-114 L-88,-3 M88,-114 L88,-3', 6).pen('M-60,-114 C-50,-152 50,-152 60,-114', 11).pen('M-150,-114 C-134,-90 -134,-26 -150,-2', 5); return g; };
/** A snail on its way. Origin: the middle of its foot; it goes to the right; 130 wide. */
export const snail = g => { g.solid('M-66,0 C-50,-14 -20,-16 10,-15 C34,-16 40,-34 44,-48 C48,-60 70,-58 68,-42 C66,-20 62,-2 44,0 Z', 5).pen('M52,-56 L46,-78 M62,-54 L66,-76', 4).dot(46, -80, 4.5).dot(66, -78, 4.5).solid(disc(-10, -40, 36, 34), 6, { fill: SOFT }).pen('M-10,-40 C-2,-48 8,-36 -2,-28 C-18,-20 -30,-34 -24,-48 C-16,-64 14,-62 18,-40', 4.4); return g; };
/** A small spider on its thread. Origin: where the thread leaves it; up: how long the thread is. */
export const spider = (g, up = 900) => { g.pen(`M0,0 L0,${-up}`, 3.4, { c: 'grey', taper: [0, 0], rough: 0.2 }).solid(disc(0, 20, 22, 19), 5, { fill: DARK }); for (const s of [-1, 1]) for (const [y, x, z] of [[8, 34, -12], [16, 42, 8], [24, 42, 34], [30, 32, 52]]) g.pen(`M${s * 18},${y} Q${s * x},${(y + z) / 2 - 14} ${s * (x + 6)},${z}`, 4); g.dot(-7, 24, 4, 'white').dot(7, 24, 4, 'white'); return g; };
/** The council: a town hall with a friendly face. Origin: the middle of its foot; 330 wide, 330 high. */
export function hall(g) {
  g.solid(box(-150, -18, 300, 18), 6).solid(box(-166, -2, 332, 14), 6).solid(box(-132, -150, 264, 132), 7); for (const x of [-104, -52, 52, 104]) g.add().solid(box(x - 13, -146, 26, 126), 5.5); g.add().solid('M-26,-18 L-26,-74 C-26,-100 26,-100 26,-74 L26,-18 Z', 6, { fill: BLUE }); const r = 'M-164,-150 L0,-262 L164,-150 Z'; g.add().solid(r, 8, { fill: '#c9cfd6' });
  g.add(0, -262).pen('M0,0 L0,-72', 6).solid('M2,-72 L58,-58 L2,-42 Z', 5, { fill: YELLOW }); const f = g.add(0, -182); f.dot(-26, -12, 6.5).dot(26, -12, 6.5).pen('M-20,6 C-10,18 10,18 20,6', 6.5); return { face: f };
}
/** A phone that lies on a table, seen by those who sit there. Origin: its middle; 200 wide, 66 deep. Returns { on(at, until) }: the red light, which blinks once a second. */
export function recorder(g) {
  g.add().solid('M-104,20 C-110,18 -110,10 -106,4 L-86,-36 C-83,-42 -78,-44 -72,-44 L86,-44 C94,-44 98,-40 100,-34 L108,8 C110,18 106,22 98,22 Z', 7, { fill: '#c9cfd6' }); g.add().solid('M-104,10 L-84,-37 C-82,-41 -78,-43 -73,-43 L87,-43 C93,-43 97,-40 98,-35 L107,10 Z', 5, { fill: '#17191e' });
  const wave = g.add(), red = g.add(-52, -16), halo = g.add(-52, -16); for (let i = 0; i < 11; i++) wave.add(-10 + i * 9.4, -15, {}, q => { q.pen('M0,-1 L0,1', 5, { c: 'white', taper: [0, 0], flow: 0, rough: 0 }); q.n = i; }); red.mask(disc(0, 0, 19, 13), { c: 'red' }); halo.pen(disc(0, 0, 34, 24), 5, { c: 'red' }); red.only(EVER); halo.only(EVER);
  return { wave, red, halo, on: (at, until) => { red.only(at, until); halo.only(at, until).during(...Array.from({ length: Math.ceil(until - at) }, (_, i) => [at + i, at + i + 0.42])); wave.kids.forEach((q, i) => { q.kids[0].free = true; const h = q.add().pen('M0,-12 L0,12', 5, { c: 'white', taper: [0, 0], flow: 0, rough: 0 }).done(); h.only(at, until); stir(h, at, until, (t, s) => { h.base.k = 1; s.k = 0.25 + 1.1 * noise(Math.floor(t * 9), i * 3 + 1); }); }); } };
}
/** A sheet with the list, as this lecture draws it: two jobs on top, open questions below. 620 by 820, origin in the middle. */
export function listSheet(g, { seed = 0, open = 6, name = true, w = 620, h = 820 } = {}) {
  const n = i => 0.55 + 0.45 * noise(i, seed * 7 + 3), L = -w / 2 + 60, R = w / 2 - 60; g.solid(rect(w, h), 9); g.pen(`M${L},${-h / 2 + 70} L${L + 250},${-h / 2 + 68}`, 18);
  for (let i = 0; i < 3; i++) g.dot(L + 8, -h / 2 + 128 + i * 40, 7).pen(`M${L + 34},${-h / 2 + 128 + i * 40} L${lerp(L + 160, R, n(i))},${-h / 2 + 127 + i * 40}`, 9, { c: 'grey' });
  for (let i = 0; i < 2; i++) { const y = -h / 2 + 278 + i * 68; if (name) g.write('Kofi', { x: L, y: y + 16, size: 62, pen: 'blue', read: false }); g.pen(`M${L + 142},${y} L${lerp(L + 260, R, n(i + 5))},${y - 1}`, 11); }
  for (let i = 0; i < open; i++) { const y = -h / 2 + 430 + i * 62; g.dot(L + 8, y, 7).pen(`M${L + 34},${y} L${lerp(L + 170, R - 96, n(i + 9))},${y - 1}`, 11); g.write('?', { x: R - 30, y: y + 24, size: 72, align: 'center', pen: 'blue', w: 9, read: false }); } return g;
}

/** A hand from above with its sleeve, as in lecture 10.3. Origin: the wrist; it points up. Red is yours. kind: 'open' | 'point' | 'fist' */
export function hand(g, kind = 'open', { c = 'red', k = 2.6, sleeve = 420 } = {}) {
  const q = g.add(0, 0, { k }), sl = `M-33,-2 L33,-2 L${33 + sleeve * 0.04},${sleeve} L${-33 - sleeve * 0.04},${sleeve} Z`, arm = q.add(); arm.solid(sl, 4.4).felt(sl, c, { gap: 14 }); const h = q.add();
  if (kind === 'point') h.solid('M-21,2 C-25,-15 -25,-30 -21,-42 L-15,-88 C-12,-100 3,-100 3,-88 L-1,-47 C4,-53 12,-52 13,-44 C20,-48 27,-42 25,-34 C30,-26 27,-12 22,2 Z', 4).pen('M12,-45 L9,-28', 2.8).pen('M24,-35 L20,-21', 2.8);
  else if (kind === 'fist') h.solid('M-24,2 C-30,-14 -30,-40 -20,-46 C-14,-52 -6,-50 -4,-46 C0,-52 10,-51 12,-46 C18,-50 28,-44 27,-34 C31,-22 28,-8 24,2 Z', 4).pen('M-4,-46 L-5,-28', 2.8).pen('M12,-46 L11,-28', 2.8);
  else h.solid('M-15,3 C-17,-8 -20,-17 -24,-23 C-36,-29 -46,-41 -42,-48 C-36,-55 -24,-46 -14,-37 C-16,-52 -18,-69 -11,-73 C-3,-76 1,-62 2,-48 C4,-64 7,-79 15,-78 C23,-76 19,-58 16,-46 C21,-58 28,-69 35,-65 C41,-60 33,-46 28,-36 C35,-42 44,-46 47,-40 C49,-32 37,-20 28,-10 C23,-5 19,-1 16,3 Z', 4);
  q.add().solid('M-35,-8 L35,-8 L36,9 L-36,9 Z', 4); return q;
}

// ------------------------------------------------------------------ the dark
/** The room without light: a film over the wall and the windows that only lets through what a torch falls on. Marks of the pen lie over it.
 *  spans: [[from, to], ...] in scene seconds. torches: [{ on, off, spot: t => [x, y, r], lamp: T => [x, y] }], all in board units. */
export function night(s, spans, torches, { tone = '#363d4b' } = {}) {
  const D = window.devicePixelRatio || 1, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = s.W * D; cv.height = s.H * D; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:multiply;pointer-events:none;display:none'; s.root.insertBefore(cv, s.hud);
  const blob = (x, y, r, k, i) => { c.beginPath(); for (let j = 0; j <= 48; j++) { const a = j / 48 * Math.PI * 2, q = r * (1 + 0.022 * Math.sin(a * 3 + i * 2 + k) + 0.012 * Math.sin(a * 7 + k * 2.1 + i)); j ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + q, y); } c.closePath(); c.fill(); };
  s.onFrame(t => {
    const on = spans.some(([a, z]) => t >= a && t < z); cv.style.display = on ? '' : 'none'; if (!on) return; const z = s.cam.zoom * s.driftV.z, X = x => (x - s.cam.x - s.driftV.x) * z + s.W / 2, Y = y => (y - s.cam.y - s.driftV.y) * z + s.H / 2, k = Math.floor(t * 5) % 3, live = torches.map((q, i) => ({ q, i })).filter(({ q }) => t >= q.on && t < q.off);
    c.setTransform(D, 0, 0, D, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = tone; c.fillRect(0, 0, s.W, s.H); c.globalCompositeOperation = 'lighten';
    for (const { q, i } of live) { const [x, y, r] = q.spot(t), [lx, ly] = q.lamp(s.start + t), a = [X(lx), Y(ly)], m = [X(x), Y(y)], R = r * z, d = Math.hypot(m[0] - a[0], m[1] - a[1]) || 1, n = [-(m[1] - a[1]) / d, (m[0] - a[0]) / d]; c.fillStyle = '#4a5365'; c.beginPath(); c.moveTo(a[0] + n[0] * 14 * z, a[1] + n[1] * 14 * z); c.lineTo(m[0] + n[0] * R, m[1] + n[1] * R); c.lineTo(m[0] - n[0] * R, m[1] - n[1] * R); c.lineTo(a[0] - n[0] * 14 * z, a[1] - n[1] * 14 * z); c.closePath(); c.fill(); c.fillStyle = '#6d7687'; blob(...m, R * 1.32, k, i); c.fillStyle = '#fff6d8'; blob(...a, 26 * z, k, i); }
    for (const { q, i } of live) { const [x, y, r] = q.spot(t); c.fillStyle = '#fffdf3'; blob(X(x), Y(y), r * z, k, i); } });
  return cv;
}
/** The way of a spot of light: stops [[second, x, y, r], ...]. Between them it hurries, then rests a little and trembles. */
export const wander = (S, seed = 0) => t => { let i = 0; while (i < S.length - 1 && t >= S[i + 1][0]) i++; const a = S[i], q = S[Math.min(i + 1, S.length - 1)], go = q === a ? 0 : inOut(clamp((t - Math.max(a[0], q[0] - (q[4] ?? 0.3))) / Math.min(q[4] ?? 0.3, q[0] - a[0] || 1))), j = (f, n) => 5 * Math.sin(t * f + seed * 2.7 + n) + 3 * Math.sin(t * f * 2.3 + seed + n * 3); return [lerp(a[1], q[1], go) + j(2.1, 0), lerp(a[2], q[2], go) + j(1.7, 2), lerp(a[3], q[3], go)]; };
export { A, C, INK, clamp, lerp, noise };
