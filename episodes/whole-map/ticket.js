// The ticket with the ring on it, the punch, and the machine at his belt that prints. Explained in the head of wire.js.
import { clamp, lerp } from 'kit';
import { tick, chain, put, smooth, moved, bent } from './wire.js';
import { paper, trace, HOLE, STOPS, CARD, PRINT } from './things.js';
const { sin, cos, PI, max, min, abs, floor } = Math, TAU = 2 * PI;
export const TW = 1400, TH = 640, ICON = 122, C = { x: 700, y: 318, rx: 556, ry: 212 };
/** The middle of a stop's picture on the ticket, in the ticket's own pixels. */
export const seat = k => { const a = PI / 2 - (STOPS.indexOf(k) + 1) / 9 * TAU; return [C.x + C.rx * cos(a), C.y + C.ry * sin(a)]; };
const INK = 'rgba(29,35,51,.92)', TYPE = "font-family:'Archivo';font-stretch:70%;font-weight:800;text-align:center;line-height:.86;letter-spacing:-.005em";
/** The ticket on a stage. where(t) as in paper(). holes: { ask: seconds, ... }, the moment at which each hole is there (0: from the start). words: the print in its middle. */
export function ticket(st, where, { holes = {}, words = true, z } = {}) {
  const T = Object.fromEntries(Object.entries(holes).map(([k, v]) => [k, v === 0 ? -1 : st.s.at(v)])), p = paper(st, TW, TH, where, {
    col: CARD, teeth: 'left right', holes: STOPS.map(k => { const [x, y] = seat(k); return { polys: HOLE[k], x: x - ICON / 2, y: y - ICON / 2, k: ICON / 100, at: T[k] ?? 1e9 }; }),
    print(g, t) {
      g.strokeStyle = INK; g.fillStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 6; const cl = []; g.beginPath(); for (let i = 0; i <= 200; i++) { const w = 0.028 + 0.944 * i / 200, a = PI / 2 - w * TAU, x = C.x + C.rx * cos(a), y = C.y + C.ry * sin(a), off = STOPS.some(k => { const [u, v] = seat(k); return Math.hypot(x - u, y - v) < ICON * 0.66; }); off ? cl.push(0) : cl.at(-1) ? g.lineTo(x, y) : g.moveTo(x, y); if (!off) cl.push(1); } g.stroke();
      g.lineWidth = 2.5; g.strokeRect(34, 26, TW - 68, TH - 52); g.lineWidth = 5; for (const k of STOPS) if (t < (T[k] ?? 1e9)) { const [x, y] = seat(k); g.beginPath(); trace(g, HOLE[k], x - ICON / 2, y - ICON / 2, ICON / 100); g.fillStyle = 'rgba(29,35,51,.10)'; g.fill('evenodd'); g.stroke(); }
    }, sig: t => STOPS.filter(k => t < (T[k] ?? 1e9)).length });
  if (words) { p.text('ONCE ROUND', `left:${C.x - 400}px;top:${C.y - 82}px;width:800px;font-size:134px;${TYPE}`); p.text('EIGHT STOPS', `left:${C.x - 300}px;top:${C.y + 48}px;width:600px;font-size:56px;${TYPE};font-weight:700;letter-spacing:.06em`); } return p;
}
/** What falls out when a hole is punched: at: the moment, from: [x, y] on the wall, k: its size (1 = 100 px). */
export function chad(st, kind, at, from, k = ICON / 100, { dx = 60, dur = 1.1 } = {}) { const t0 = st.s.at(at); return paper(st, 100, 100, t => { const e = tick(t) - t0; if (e < 0 || e > dur) return { show: false }; return { x: from[0] - 50 * k + dx * e, y: from[1] - 50 * k + 260 * e * e + 40 * e, rot: 210 * e, k, z: 60 + 80 * e }; }, { col: CARD, shape: HOLE[kind] }); }
/** The punch, from the front: a frame that sits round the picture, a joint, two handles. x, y: the middle of the frame; rot: where the handles go (degrees, 0 = right); open: 1 open, 0 pressed. */
export const punch = (x, y, { rot = 38, open = 1, k = 1, z = 60 } = {}) => { const h = lerp(46, 168, open); return put(`860,${-h * 1.12} 520,${-h * 0.92} 250,${-h * 0.42} 168,-6^14 110,40!10 88,92!16 -92,92!18 -92,-92!18 88,-92!16 110,-40!10 168,6^34 250,${h * 0.42} 520,${h * 0.92} 860,${h * 1.12}`, x, y, k, { rot, z }); };
/** The machine at his belt: a box with a crank. x, y: the middle of its slot, on its left side. a: the crank's turn (radians). */
export const machine = (x, y, { k = 1, a = 0, out = 700 } = {}) => put(chain('0,-96!8', '0,-150!26 220,-150!26 220,110!26 6,110!26 0,96!8', '16,60!8 200,60!8 200,-10!8', `118,-10 ${118 + 62 * cos(a)},${-10 + 62 * sin(a)}^40 ${118 + 62 * cos(a) + 12},${-10 + 62 * sin(a) + 14}@13^60 ${124},${-4}^30`, '204,8!8 226,30', `${out * 0.5},60 ${out},40`), x, y, k, { z: 30 });
/** A strip of card that comes out of the machine to the left, one word after the other as they are spoken. x: the slot; y: its upper edge; h: how wide the card is.
 *  html: the words. cue: from which spoken phrase on (it takes one spoken word for each word of the strip), or a list of moments. until: when it is gone. size: of the letters. */
export function strip(st, html, { x = 1560, y = 400, h = 190, size = 118, cue, times, until, rot = 0, z = 34, pad = 46, lead = 0.12, col = CARD, weight = 800, stretch = 72, wide } = {}) {
  const s = st.s, words = html.split(' '), t0 = times ? null : s.on(cue), all = s.words, i0 = times ? 0 : all.findIndex(w => w.s >= t0 - 0.02), T = times ? times.map(v => s.on(v)) : words.map((_, i) => all[min(all.length - 1, i0 + i)]?.s ?? t0 + i * 0.3), end = until == null ? 1e9 : s.at(until); let W = wide ?? 1600, edge = words.map((_, i) => W * (i + 1) / words.length);
  const p = paper(st, W, h, t => { let L = 0; for (let i = 0; i < words.length; i++) { const e = clamp((t - (T[i] - lead - 0.16)) / 0.17); if (e > 0) L = lerp(i ? edge[i - 1] : 0, i === words.length - 1 ? P.full : edge[i], e); if (spans[i]) { const v = t >= T[i] - lead - 0.02 ? 'inherit' : 'hidden'; if (spans[i]._v !== v) { spans[i]._v = v; spans[i].style.visibility = v; } } } const on = L > 1 && t < end; return { show: on, x: x - L * cos(rot * PI / 180), y: y - L * sin(rot * PI / 180), rot, z, out: [0, 0, L, h] }; }, { col, teeth: 'left' });
  const box = p.text(words.map(w => `<span>${w}</span>`).join(' '), `left:${pad}px;top:0;height:${h}px;line-height:${h * 1.02}px;white-space:nowrap;font:${weight} ${size}px/${h * 1.02}px 'Archivo';font-stretch:${stretch}%;letter-spacing:-.005em`), spans = [...box.querySelectorAll('span')], P = p; P.full = W; P.T = T;
  s.after(() => { edge = spans.map(e => pad + e.offsetLeft + e.offsetWidth + size * 0.12); P.full = wide ?? edge.at(-1) + pad; }); return p;
}
