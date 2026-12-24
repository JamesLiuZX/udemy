// The things that come back in this film, so that they look the same in every scene: the card with the three lines, the card with the question, the flags on the pins, the path of a pin, the needle of a scale, the hole in a card.
import { svg } from 'kit';
import { UNIT, SQ, card, write, label, onOrange, ORANGE, appear, gone, div, put, tile, HERE, PROPS } from './world.js';

/** The three lines, letter for letter, broken into the six rows of the card. Line 1 is rows 0 to 2, line 2 is row 3, line 3 is rows 4 and 5. */
export const ROWS = ["I want to understand why it's warmer", 'in summer than in winter.', "My first guess: because we're closer to the Sun.", "Don't tell me. Ask me one question at a time.", 'If I leave something out, say so,', 'and ask me for it.'];
/** The card with the three lines: 1560 x 900 px at size 1. have: how many rows are on it already (0 to 6). L.write(row, at, { dur | until, ... }) writes one more row: with dur it takes that long, without it every word waits until it is spoken.
 *  L.rows[2].word('closer') is the element of a word, for a pencil mark: scribble(s, L, 'strike', L.rows[2].word('closer'), at). L.number(n, at) puts the number of a line on the card; numbers of rows that are there already stand there already. */
export function lines(s, { x = 180, y = 90, have = 0, head = 'Three lines', ...o } = {}) {
  const L = card(s, { x, y, w: 1560, h: 900, head, gap: 118, top: 130, rules: 6, ...o }), first = [0, 3, 4]; L.rows = [];
  L.number = (n, at) => { const e = div(`position:absolute;left:46px;top:${L.base(first[n - 1]) - 92}px;width:80px;text-align:center;font:400 84px/1 'Young Serif';color:#d9601a;font-feature-settings:'lnum'`, L, '', String(n)); if (at !== undefined) { appear(s, e, at); s.sfx('stamp', at, { gain: -12 }); } return e; };
  L.write = (row, at, how = {}) => { if (first.includes(row) && how.number !== false) L.number(first.indexOf(row) + 1, how.number); return L.rows[row] = write(s, L, ROWS[row], { row, x: 150, size: 58, at, ...how }); };
  for (let i = 0; i < have; i++) L.write(i, 0, { dur: 0.01, pencil: false, sfx: null }); return L;
}
/** The question of the film on its card, 1180 x 470 px: it is the same card in the first scene and in 'again'. written: it stands there from the start; else Q.write(at) writes it as it is spoken. */
export function question(s, { x = 370, y = 120, written = false, ...o } = {}) {
  const Q = card(s, { x, y, w: 1180, h: 470, head: 'Say it out loud', gap: 118, top: 130, rules: 2, ...o }), text = ['Why is it warmer in summer', 'than in winter?'];
  Q.write = (at, how = {}) => { Q.rows = [write(s, Q, text[0], { row: 0, size: 72, x: 60, at, until: how.dur ? undefined : 'summer', ...how }), write(s, Q, text[1], { row: 1, size: 72, x: 60, at: how.dur ? s.at(at) + how.dur : 'than in winter', ...how })]; return Q; };
  if (written) Q.write(0, { dur: 0.01, pencil: false, sfx: null }); return Q;
}

/** A small paper flag that follows a pin of a turning orange (o: from stand). dx, dy: where the flag hangs, seen from the head of the pin. It hides while the pin is behind the orange. */
export function flag(s, o, who, html, { at = 0, until, dx = 90, dy = -120, size = 44, parent = o.parentNode, z = 20 } = {}) {
  const e = div(`position:absolute;left:0;top:0;z-index:${z}`, parent), v = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible', width: 4, height: 4 }, e); svg('path', { d: `M0,0 L${dx},${dy}`, stroke: '#fdfdfb', 'stroke-width': 4 }, v); const l = label(s, html, { x: 0, y: 0, size, parent: e }); l.style.left = (dx > 0 ? dx - 14 : dx - l.offsetWidth + 14) + 'px'; l.style.top = dy - l.offsetHeight / 2 + 'px';
  if (at) appear(s, e, at); if (until !== undefined) gone(s, e, until); s.onFrame(t => { const q = o.pin(who, o.deg(t)); put(l, 'visibility', q.near ? 'inherit' : 'hidden'); put(v, 'visibility', q.near ? 'inherit' : 'hidden'); put(e, 'transform', `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`); }); return e;
}
/** The way that a pin has gone on the skin of the orange since `at`: a thick bright line where it was in the lamp light, a thin blue one in the dark. P.hours(t) = how many of the hours gone by were light (one full turn = 24 hours). */
export function trail(s, o, who, { at = 0, from = 0, turns = 1, parent = o.parentNode, z = 15 } = {}) {
  const [lat, lon] = ORANGE.places[who], N = 288, P = Array.from({ length: N * turns + 1 }, (_, i) => onOrange(lat, lon, from + i / N * 360, o.k * 1.012, o.light)), v = svg('svg', { style: `position:absolute;left:0;top:0;overflow:visible;z-index:${z}`, width: 4, height: 4 }, parent), [mx, my] = o.mid;
  const path = (color, w) => svg('path', { fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }, v), dark = path('#0f1b4a', 8), glow = path('rgba(255,236,170,.45)', 26), lit = path('#fff7dc', 13), t0 = s.at(at);
  const d = (n, want) => { let out = '', on = false; for (let i = 0; i <= n; i++) { const p = P[i], q = p.near && p.lit === want; if (q) out += `${on ? 'L' : 'M'}${(mx + p.x).toFixed(1)},${(my + p.y).toFixed(1)}`; on = q; } return out; }; const gonePast = t => t < t0 ? 0 : Math.min(N * turns, Math.round((o.deg(t) - from) / 360 * N));
  s.onFrame(t => { const n = Math.max(0, gonePast(t)); if (v._n === n) return; v._n = n; const l = d(n, true); lit.setAttribute('d', l); glow.setAttribute('d', l); dark.setAttribute('d', d(n, false)); }); v.hours = t => { const n = gonePast(t); let k = 0; for (let i = 1; i <= n; i++) k += P[i].lit; return k / N * 24; }; v.all = P.slice(1, N + 1).filter(p => p.lit).length / N * 24; return v;
}
/** The needle of the kitchen scale (prop 'scale'). It starts at `deg` degrees (0 = straight up); N.to(degrees, at, dur) swings it and lets it settle. */
export function needle(s, scale, { deg = -120, color = '#d9601a', length = 0.8 } = {}) {
  const a = scale.spot('anchor'), r = scale.k * length, e = div(`position:absolute;left:${a.x}px;top:${a.y}px;width:0;height:0`, scale), v = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible', width: 4, height: 4 }, e); svg('path', { d: `M${-r * 0.045},${r * 0.12} L0,${-r} L${r * 0.045},${r * 0.12} Z`, fill: color }, v); svg('circle', { r: r * 0.09, fill: '#16244a' }, v);
  s.tl.set(e, { rotation: deg }, 0); e.to = (d, at, dur = 0.8) => { const t = s.at(at); s.tl.to(e, { rotation: d, duration: dur * 0.6, ease: 'out' }, t); s.tl.to(e, { keyframes: { rotation: [d + 5, d - 3, d + 1.5, d], easeEach: 'none' }, duration: 4 / 12, ease: 'none' }, t + dur * 0.6); return e; }; return e;
}
/** A hole that shows the cloth through whatever lies there, with the shadow of its edge: frame coordinates, for papers that lie straight (rot 0). r: the roundness of its corners. */
export function hole(s, parent, { x, y, w, h, r = h / 2, at, until, z = 8 }) { const e = div(tile('top', x, y, w, h, SQ * 8, SQ * 8) + `;border-radius:${r}px;z-index:${z}`, parent); div(`position:absolute;inset:0;border-radius:${r}px;box-shadow:inset 5px 8px 12px rgba(26,40,74,.42),inset 1px 2px 2px rgba(26,40,74,.35)`, e); if (at !== undefined) appear(s, e, at); if (until !== undefined) gone(s, e, until); return e; }
