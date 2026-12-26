// Small lives: when somebody blinks, how a bus rocks, how a strap hangs. All from the time alone.
import { noise } from 'kit';
import { tick } from './wire.js';
const { sin, PI, max, min, abs, floor } = Math;
/** 1 open, 0 shut: a blink about every four seconds, at moments of its own for every seed. */
export const blink = (t, seed = 1, every = 3.7) => { const i = floor(t / every), at = (i + 0.2 + 0.6 * noise(i, seed)) * every, e = tick(t) - at; return e >= 0 && e < 0.17 ? (e < 0.08 ? 0.35 : 0) : 1; };
/** The bus on its road: degrees, small and uneven. */
export const rock = (t, a = 1, seed = 0) => a * (0.6 * sin(t * 5.1 + seed) + 0.4 * sin(t * 8.3 + seed * 2)) ;
/** The engine at a stop: a tremble of one pixel. */
export const idle = (t, a = 1) => a * (floor(t * 12) % 2 ? 0.6 : -0.6);
/** Something that hangs and was given a push at t0: degrees. */
export const sway = (t, t0 = 0, a = 9, seed = 0) => { const e = t - t0; return e < 0 ? 0 : a * Math.exp(-0.7 * e) * sin(e * 4.6 + seed); };
/** While one of these words is spoken the mouth moves: 0 or 1, changing with the words. who: only that voice. */
export const mouth = (s, t, who) => { const i = s.words.findIndex(w => t >= w.s - 0.04 && t < w.e + 0.02 && (!who || w.who === who || w.speaker === who || w.voice === who)); return i < 0 ? 0 : (floor(t * 12) + i) % 2; };
/** A soft start and a soft end, for 0 to 1. */
export const ss = p => { p = max(0, min(1, p)); return p * p * (3 - 2 * p); };
/** 0 before a, 1 after a + d, soft in between. */
export const ramp = (t, a, d = 0.4) => ss((t - a) / d);
