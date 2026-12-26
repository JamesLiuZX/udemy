// The master picture: the whole way as one ring, with eight beads. Explained in the head of wire.js.
import { lerp, clamp } from 'kit';
import { bent, piece, spot, weld, Line, chain, put, moved, coil } from './wire.js';
import { bead, STOPS } from './things.js';
import { bus } from './bus.js';
const { sin, cos, PI, max, min, abs, floor } = Math, TAU = 2 * PI;
/** The ring as a line. cx, cy, rx, ry: where and how large; turn: which part of the way (0 to 1, 0 is where we got on) is in front, at the bottom; gap: how far it is open, in parts of the way. deep: how much nearer the front is. */
export function hoop({ cx = 960, cy = 470, rx = 740, ry = 300, turn = 0, gap = 0.05, deep = 0.45, tails = 0, lift = 1 } = {}) {
  const N = 520, o = new Line(N), a0 = gap / 2, a1 = 1 - gap / 2; o.k = new Float32Array(N); let L = 0; for (let i = 0; i < N; i++) { const w = lerp(a0, a1, i / (N - 1)), p = place({ cx, cy, rx, ry, turn, deep, lift }, w); o.x[i] = p.x; o.y[i] = p.y; o.z[i] = p.z; o.k[i] = p.k; if (i) L += Math.hypot(o.x[i] - o.x[i - 1], o.y[i] - o.y[i - 1]); }
  if (gap > 0 && tails) for (let i = 0; i < 14; i++) { const u = (1 - i / 14) ** 2 * tails; o.y[i] += u * 12; o.z[i] += u * 30; o.y[N - 1 - i] -= u * 12; o.z[N - 1 - i] += u * 40; } o.step = L / (N - 1); return o;
}
/** A place on the way: w from 0 (the stop where we got on) once round to 1. The bus goes to the right in front. */
export function place({ cx = 960, cy = 470, rx = 740, ry = 300, turn = 0, deep = 0.45, lift = 1 } = {}, w) { const a = PI / 2 - (w - turn) * TAU, f = sin(a), wob = 1 + 0.012 * sin(w * TAU * 3 + 1) + 0.008 * sin(w * TAU * 7); return { x: cx + rx * cos(a) * wob, y: cy + ry * f * wob, z: (26 + 44 * (f + 1) / 2 + 6 * sin(w * TAU * 5)) * lift, k: 1 + deep * f, f, a: Math.atan2(-ry * cos(a), rx * f) }; }
/** Where the stops are on the way. */
export const STOP = Object.fromEntries(STOPS.map((k, i) => [k, (i + 1) / 9]));
/** The whole ring on a stage: the wire, the eight beads and a small bus. o(t) -> hoop()'s options, and done: how many beads have their colour (2.4: the third is getting its), at: where the bus is (0 to 1), heads, show. */
export function ring(st, o, { R = 30, front = false, busFront = true } = {}) {
  const get = t => { const v = typeof o === 'function' ? o(t) : o; return v && v.show !== false ? v : null; }, w = st.wire({ front }); w.is(0, t => { const v = get(t); return v ? hoop(v) : null; });
  STOPS.forEach((k, i) => bead(st, k, t => { const v = get(t); if (!v) return { show: false }; const p = place(v, STOP[k]), done = typeof v.done === 'function' ? v.done(i) : clamp((v.done ?? 0) - i); return { x: p.x, y: p.y, z: p.z, a: 0.5 * p.a * (1 - abs(p.f)) , R: (v.R ?? R) * (0.62 + 0.62 * (p.k - 0.55)) * (v.pulse?.(i) ?? 1), p: done }; }, { front }));
  const b = st.wire({ front: busFront }); b.is(0, t => { const v = get(t); if (!v || v.at == null) return null; const p = place(v, v.at), k = 0.44 * p.k; return moved(bent(bus(0, 0, k, { heads: min(3, v.heads ?? 0), road: false, turnW: v.at * 60, flip: p.f < -0.05 })), { x: p.x, y: p.y - 5 * p.k, z: p.z }); }); return { wire: w, bus: b };
}
