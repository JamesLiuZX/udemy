// The room inside the bus, the punch and the ring that come back at every stop, and a small handwriting in wire. Explained in the head of wire.js.
import { clamp, lerp } from 'kit';
import { bent, chain, put, moved, tick, EASE, smooth } from './wire.js';
import { sit } from './people.js';
import { frames, panes, rail, street } from './bus.js';
import { ring, STOP, place } from './ring.js';
import { bead, paper, STOPS, COL, CARD, HOLE, tint } from './things.js';
import { ticket, punch, seat, ICON, TW, TH } from './ticket.js';
import { blink, sway, ss } from './acting.js';
const { sin, cos, PI, max, min, abs, floor } = Math;

// ------------------------------------------------------------------ the room: nine windows in a row, a seat in front of each. Window i has its middle at mid(i); the floor is at FLOOR.
export const PITCH = 630, FLOOR = 884, SEAT = 734, mid = i => 330 + PITCH * i;
/** Who sits where, once they are on. */
export const PLACE = { you: 0, bride: 1, ruth: 2, photographer: 3, orange: 4, robin: 5, vera: 6, goose: 7, lift: 8 };
/** The room. from, to: which windows. on: who is on the bus. outside: a line in the wall's pixels, or a list for street(); drive(t): how far the street has gone by. pose: { bride: t => ({...}) } for sit(). k: how large the people are. Seats without anybody stay empty. night: the windows are dark, and the light is in here. */
export function room(o, { from = 0, to = 2, on = [], outside = ['house', 'tree', 'lamp', 'house', 'bush'], at0 = 0, horizon = 566, drive, pose = {}, k = 1.08, hang = 0, straps, deep = 0.9, seats = true, x0, x1, night = false } = {}) {
  const P = { x: 60 + from * PITCH, n: to - from + 1 }, win = panes(P), L = x0 ?? P.x - 1200, R = x1 ?? P.x + P.n * PITCH + 1200;
  night ? o.paint('under', g => { g.fillStyle = 'rgb(27,34,62)'; for (const q of win) { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); } }, { still: true }) : o.shade(win, { deep }); if (outside) { const list = Array.isArray(outside) && typeof outside[0] === 'string', st = bent(list ? street(outside, 0, 60).line : outside), lay = o.wire({ color: night ? 'pale' : 'far', clip: win }); lay.is(0, list ? (drive ? t => moved(st, { x: P.x + at0 - drive(t), y: horizon }) : moved(st, { x: P.x + at0, y: horizon })) : drive ? t => moved(st, { x: -drive(t) }) : st); }
  o.wire().is(0, frames(P, L, R)); const xs = straps ?? Array.from({ length: P.n }, (_, i) => mid(from + i)); o.wire({ z: 20 }).is(0, hang === null ? rail(96, xs, 0, L, R) : t => rail(96, xs, typeof hang === 'function' ? hang(t) : sway(t, o.a, 8), L, R));
  if (!seats) return; const who = Array.from({ length: P.n }, (_, i) => { const name = Object.keys(PLACE).find(n => PLACE[n] === from + i); return on.includes(name) ? name : 'nobody'; });
  // everybody blinks; whoever has a pose of his own does more
  o.wire({ z: 24 }).is(0, t => chain(`${L},${FLOOR}^0`, ...who.map((n, i) => sit(n === 'orange' ? 'nobody' : n, mid(from + i) - 40, SEAT, k, n === 'nobody' || n === 'orange' ? {} : { lid: blink(t, i + from + 2), ...pose[n]?.(t) })), `${R},${FLOOR}^0`));
}

// ------------------------------------------------------------------ the punch, and the ring. The same at every stop
/** The punch closes on #punch, in a card of the answer: a hole in the shape of the stop, beside the last word, and the dot of card falls out.
 *  card: a slip or a strip; x, y: the upper left corner of the hole on it (x may be a function of the card); size: pixels; from: where the punch comes from (degrees: 0 from the right, 90 from below). */
export function bite(o, fx, card, kind, x, y, size = 160, { cue = '#punch', from = 40, hold = 0.4 } = {}) {
  const c = o.s.on(cue), k = size / 100, X = () => typeof x === 'function' ? x(card) : x, f = from * PI / 180, mid_ = () => card.now ? card.place([X() + size / 2, y + size / 2]) : null; card.holes.push({ polys: HOLE[kind], get x() { return X(); }, y, k, at: c });
  o.wire({ color: 'blue', z: 74, front: true }).is(0, t => { const q = mid_(); if (!q) return null; const e = tick(t) - c, come = clamp((t - (c - 0.5)) / 0.3), go = clamp((t - c - hold) / 0.3), d = 1500 * (1 - EASE.out(come)) + 1700 * go * go; return d > 1450 ? null : punch(q[0] + d * cos(f), q[1] + d * sin(f), { rot: from, open: e < -0.16 ? 1 : e < -0.08 ? 0.55 : e < 0.26 ? 0 : clamp((e - 0.26) / 0.16), k: size / 158 }); });
  paper(o, 100, 100, t => { const e = tick(t) - c - 0.3, q = mid_(); return e < 0 || e > 1 || !q ? { show: false } : { x: q[0] - 50 * k - 60 * e, y: q[1] - 50 * k + 260 * e * e + 40 * e, rot: 210 * e, k, z: 90 + 80 * e }; }, { col: CARD, shape: HOLE[kind] }); fx.punch(cue);
}
/** After the punch, always the same: through the new hole of the ticket we see the bead of this stop get its colour; then the ticket goes to its place in the middle of the ring, and the whole way is there, with the bus on it. a: when (left out: 0.7 s after the punch). */
export function round(w, s, fx, kind, a, until, { heads = 2, light, close = 2.6, hold = 0.62, back = 0.75, cy = 480, rx = 770, ry = 312, sun, size = 0.5 } = {}) {
  const o = w.shot(a ?? s.on('#punch') + 0.68, until, { light }), i = STOPS.indexOf(kind), turn = STOP[kind], G = { cy, rx, ry, turn: turn - 0.02, tails: 1, R: 40, heads }, p = place(G, turn), c = o.a + 0.2, E = o.b < 1e8 ? o.b : s.dur, bk = min(back, E - o.a - hold - 0.05), q = t => ss((tick(t) - o.a - hold) / bk); s.camTo({ x: p.x + 40, y: p.y - 24, zoom: close }, o.a - 5e-4, 0);
  if (sun) o.sunlight(sun); ring(o, t => ({ ...G, done: i + clamp((tick(t) - c) / 0.42), at: turn - 0.085 + 0.05 * ss(clamp((t - o.a) / 0.7)) + 0.4 * clamp((t - o.a - hold - bk - 0.1) / 6) ** 2, pulse: j => j === i ? 1 + 0.12 * sin(clamp((t - c) / 0.42) * PI) : 1 }), { busFront: false });
  const [u, v] = seat(kind); ticket(o, t => { const e = q(t), k = 1.75 * (size / 1.75) ** e, rot = lerp(-5, -2.4, e), r = rot * PI / 180, X = lerp(u, TW / 2, e) * k, Y = lerp(v, TH / 2, e) * k; return { x: lerp(p.x, 960, e) - X * cos(r) + Y * sin(r), y: lerp(p.y, cy - 36, e) - X * sin(r) - Y * cos(r), rot, k, z: lerp(84, 62, e) }; }, { holes: Object.fromEntries(STOPS.slice(0, i + 1).map(n => [n, 0])), words: 'title' });
  o.glide({ x: 960, y: 540, zoom: 1 }, o.a + hold, bk); fx.bead(c, i); fx.play('whoosh-soft', o.a + hold, { gain: -15 }); return o;
}

// ------------------------------------------------------------------ handwriting: one line from left to right, small letters 90 high on the line 0
const ABC = {
  f: [118, '20,-14 58,-120 70,-214 46,-238 26,-196 30,-40 34,70 14,96 2,62 34,0 72,-26'], i: [62, '26,-88!5 22,-22 34,0 54,-18'], n: [112, '10,-86!5 12,-2!5 18,-52 44,-88 62,-66 62,-20 74,0 98,-20'], e: [84, '20,-40 52,-62 44,-90 14,-78 8,-28 32,2 74,-18'],
  o: [92, '44,-88 12,-72 8,-26 34,0 62,-22 60,-66 40,-86 58,-74 88,-70'], s: [80, '34,-92!6 40,-52 48,-16 22,0 6,-14 44,-4 74,-20'], a: [104, '60,-78 30,-92 6,-52 20,-4 50,-20 64,-84!5 62,-20 74,0 96,-18'], y: [92, '8,-86!5 12,-26 36,-8 58,-40 66,-86!5 56,20 32,92 10,66 40,14 86,-22'], u: [104, '8,-86!5 10,-22 34,-2 60,-34 66,-86!5 64,-16 78,0 100,-18'], l: [62, '26,-120 44,-206 24,-226 10,-160 14,-26 30,0 56,-18'], d: [106, '58,-76 28,-92 6,-50 20,-4 50,-20 66,-220!5 62,-20 76,0 98,-18'], t: [70, '26,-150!5 20,-70 24,-10 40,0 62,-18'],
};
/** A word (one or two, small letters) bent from the wire. x, y: where its line begins; k: size. Its line goes on to the right. */
export const word = (txt, x, y, k = 1, { z = 6 } = {}) => { let u = 0; const o = []; for (const ch of txt) { if (ch === ' ') { u += 70; continue; } const [w, d] = ABC[ch]; o.push(put(d, u, 0)); u += w; } return put(chain(...o), x, y, k, { z }); };
export const wide = txt => [...txt].reduce((a, c) => a + (ABC[c]?.[0] ?? 70), 0);
