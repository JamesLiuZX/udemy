// The world of the film: what is made of paper here, and how it moves. Two inks and a yellow (kit/looks/riso.js).
// Coral is a person and a voice. Blue is the machine and its sheet. Yellow is the mark. White paper is what is left of an answer: words.
// The master picture: a mouth, a strip with the words that are really said, a machine that reads it, a yellow mark, a note for the hiring manager.
import { clamp, lerp, ease } from 'kit';
import { box, ring, dice, INK, PAPER } from 'kit/looks/riso.js';
import * as A from 'kit/looks/riso-art.js';

export { clamp, lerp, box, ring, dice, A };
export const DATA = await (await fetch(new URL('./data.json', import.meta.url))).json();
export const PICK = Object.fromEntries(await Promise.all(['written', 'gaps', 'coach', 'note-ordered', 'note-trick'].map(async n => [n, await (await fetch(new URL(`./assets/${n}.json`, import.meta.url))).json()])));
export const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), E = (n, p) => ease(n)(clamp(p)), f1 = n => +n.toFixed(1);
export const AVG = 'Average of 20 runs, Claude Sonnet', PEOPLE = 'Invented people. Computer voices.';

/** One ink or paint for each of the eleven answers: tickets, cards and columns wear the same everywhere. [[ink, tint], what is printed over it]. dark: words on it are white. */
export const COAT = {
  ordered: { c: [['b', 1]], dark: true }, second_language: { c: [['y', 1], ['b', 0.5]] }, no_numbers: { c: [['b', 0.4]] }, spoken: { c: [['a', 0.5]] }, polished: { c: [['a', 1]], dark: true },
  buzzwords_added: { c: [['y', 1], ['a', 0.5]] }, short: { c: [['y', 1]] }, long: { c: [['y', 0.5]] }, asked_for_100: { c: [['k', 1]], dark: true }, clinic_before: { c: [['a', 0.35], ['b', 0.35]] }, clinic_after: { c: [['a', 1], ['b', 0.5]], dark: true },
};
/** Fill a shape with the coat of an answer. */
export const coat = (g, d, arm) => { COAT[arm].c.forEach(([ink, tint], i) => g.shape(d, ink, { tint, over: i > 0 })); return g; };

// ------------------------------------------------------------------ paper and type
/** A piece of paper cut by hand: its corners are a few pixels off. */
export const cut = (x, y, w, h, seed = 1, j = 5) => { const R = dice(seed), q = () => f1(R(-j, j)); return `M${x + q()},${y + q()} L${x + w + q()},${y + q()} L${x + w + q()},${y + h + q()} L${x + q()},${y + h + q()} Z`; };
const PEN = document.createElement('canvas').getContext('2d');
/** How wide printed words are at 1 px, in the display face of the look. fit: the size at which they are w wide. */
export const wide = str => { PEN.font = '900 100px "Archivo"'; PEN.fontStretch = 'expanded'; PEN.letterSpacing = '-4.5px'; return Math.max(...str.split('\n').map(l => PEN.measureText(l).width + 4.5)) / 100; }, fit = (str, w) => w / wide(str);
/** The same for the plain face. */
export const plain = str => { PEN.font = '760 100px "Archivo"'; PEN.fontStretch = 'normal'; PEN.letterSpacing = '-2px'; return (PEN.measureText(str).width + 2) / 100; };
/** Paper that lies on something: shadow in dots, body, a dark edge. Returns the group. */
export const sheet = (g, x, y, w, h, { ink = 'w', tint = 1, seed = 1, j = 5, edge = 7, shadow = [10, 15] } = {}) => { const d = cut(x, y, w, h, seed, j), c = g.add(); if (shadow) c.add(...shadow).shape(d, 'b', { tint: 0.4 }); c.shape(d, ink, { tint }); if (edge) c.line(d, edge, 'k', { join: 'miter' }); return c; };
const ADV = 0.5796;                                                             // Courier Prime with the spacing of the look: every letter is this wide, in em
/** Typewriter words in a column, so that the place of every word is known. Returns { g, lines, W, H, find(words, n) -> boxes, words: [{ g, x, y, w, i }] }.
 *  one: every word becomes a piece of its own (to let it arrive, fall or be lifted out). */
export function typed(g, str, { x = 0, y = 0, size = 60, cols, w, lh = 1.3, ink = 'd', read = 'quote', one = false, last } = {}) {
  const adv = size * ADV, N = cols || Math.floor(w / adv), G = g.add(x, y), L = [''], at = []; let i = 0;
  for (const m of str.matchAll(/\n|\S+/g)) { if (m[0] === '\n') { L.push(''); continue; } const t = m[0]; if (L.at(-1) && L.at(-1).length + 1 + t.length > N) { if (last && L.length === last) break; L.push(''); } const col = L.at(-1) ? L.at(-1).length + 1 : 0; L[L.length - 1] += (col ? ' ' : '') + t; at.push({ t, si: m.index, line: L.length - 1, col, i: i++ }); }
  const base = r => size * 0.8 + r * size * lh, words = at.map(o => ({ ...o, x: o.col * adv, y: base(o.line), w: o.t.length * adv }));
  if (one) for (const o of words) { o.g = G.text(o.t, { x: o.x, y: o.y, size, face: 'type', ink, read }); } else G.text(L.join('\n'), { x: 0, y: base(0), size, face: 'type', ink, line: lh, read });
  /** The boxes of a phrase, one for each line that it touches. a: the words, or [from, to] in the letters of str. */
  const find = (a, n = 1) => { let p = -1; if (Array.isArray(a)) p = a[0]; else for (let k = 0; k < n; k++) p = str.indexOf(a, p + 1); if (p < 0) throw new Error(`typed: "${a}" is not in "${str.slice(0, 60)}"`); const q = Array.isArray(a) ? a[1] : p + a.length, rows = new Map(); for (const o of words) { const s0 = Math.max(p, o.si), s1 = Math.min(q, o.si + o.t.length); if (s1 <= s0) continue; const x0 = (o.col + s0 - o.si) * adv, x1 = (o.col + s1 - o.si) * adv, r = rows.get(o.line); if (r) { r.x = Math.min(r.x, x0); r.w = Math.max(r.x + r.w, x1) - r.x; } else rows.set(o.line, { x: x0, y: o.y - size * 0.7, w: x1 - x0, h: size * 0.94, line: o.line }); } return [...rows.values()]; };
  return { g: G, lines: L, words, find, adv, size, W: Math.max(...L.map(l => l.length)) * adv, H: L.length * size * lh, base };
}
/** A ring that somebody draws round a word with a soft pencil: once round and a little further. */
export const loop = ({ x, y, w, h }, seed = 1, pad = 12) => { const R = dice(seed * 7 + 3), cx = x + w / 2, cy = y + h / 2, rx = w / 2 + pad * 1.5, ry = h / 2 + pad, e = 2 / 2.7, P = range(0, 19).map(i => { const a = -2.5 + i * 0.39, c = Math.cos(a), s = Math.sin(a), k = 1 + (i > 15 ? 0.05 * (i - 15) : 0) + R(-0.018, 0.018); return [cx + rx * k * Math.sign(c) * Math.abs(c) ** e, cy + ry * k * Math.sign(s) * Math.abs(s) ** e]; }); let d = `M${f1(P[0][0])},${f1(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const [p0, p1, p2, p3] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`; } return d; };
/** A tick, drawn in one go. Origin: where its short arm begins. About 120 wide. */
export const TICK = 'M0,0 C16,14 28,30 38,52 C58,4 88,-42 128,-78';
/** The flat type of the page that belongs to a shot: it comes and goes in the same picture as the print. ink: 'k' on paper and yellow, 'w' on blue and on coral. */
export function words(s, p, a, b, html, { x = 96, y, r, w, size = 60, ink = 'k', cls = 't-h3', align, style = '', hud = false } = {}) {
  const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = `position:absolute;${r === undefined ? `left:${x}px` : `right:${r}px`};top:${y}px;${w ? `width:${w}px;` : 'white-space:nowrap;'}font-size:${size}px;color:${ink === 'w' ? PAPER : INK};${align ? `text-align:${align};` : ''}visibility:hidden;${ink === 'w' ? 'background-image:linear-gradient(transparent,transparent);' : ''}${style}`;
  (hud ? s.hud : s.world).appendChild(e); const t0 = a == null || a === 0 ? -1 : p.cut(a), t1 = b == null ? 1e9 : p.cut(b); let was = null; s.onFrame(t => { const on = t >= t0 - 1e-4 && t < t1 - 1e-4; if (on !== was) { was = on; e.style.visibility = on ? 'visible' : 'hidden'; } }); return e;
}
/** Where something comes from: a slip of paper in the lower left corner. */
export const src = (s, p, a, b, html, o = {}) => words(s, p, a, b, html, { x: 56, y: 1012, size: 28, cls: 'src', hud: true, style: `bottom:auto;background:${PAPER};padding:6px 16px 7px;line-height:1.2;`, ...o });
/** Tells the viewer that nobody here is real, as the first scene does. */
export const people = (s, p, a, b) => words(s, p, a, b, PEOPLE, { r: 56, y: 14, size: 28, cls: 'src', hud: true, style: `bottom:auto;left:auto;background:${PAPER};padding:6px 16px 7px;line-height:1.2;` });

// ------------------------------------------------------------------ the voice on paper
/** The strip that comes out of a mouth. Origin: the corner of the mouth; the paper runs to the left, and every word is pushed out as it is said, so the first word is the first to leave.
 *  text: what is printed on it (more than is said is fine: the rest stays inside). from: the phrase it starts with. pace: [from, to, words] pushes it out evenly instead, when somebody else is talking. inner: how far the paper reaches back into the mouth. Returns { g, x(T), size }. */
export function ticker(g, text, { from, n = 1, count, size = 74, h = size * 1.72, ink = 'k', paper = 'w', tint = 1, inner = 60, tail = 40, lead = 0.05, shadow = true, len = 3600, stop, pace } = {}) {
  const S = g.sheet.s, t0 = S.on(from, { n }), W = S.words.filter(w => w.s >= t0 - 1e-3), T = text.split(/\s+/), adv = size * ADV, N = count ?? T.length, ends = []; let c = 0; for (const t of T) { c += t.length + 1; ends.push(c); }
  const key = []; if (pace) { const [a, b, k] = pace.map(g.t, g); for (let i = 0; i < k; i++) key.push([a + (b - a) * i / k, 0.2, ends[i]]); } else for (let i = 0; i < Math.min(N, W.length, T.length); i++) key.push([W[i].s - lead, clamp((W[i].e - W[i].s) * 0.75, 0.13, 0.4), ends[i]]);
  const out = t => { let v = 0; for (const [a, d, e] of key) { if (t < a) break; v = lerp(v, e, E('power2.out', (t - a) / d)); } return v; };
  const clip = g.inside(box(-len - 400, -h, len + 400 + inner, 2 * h + 40), () => {}), all = clip.add(), pad = size * 0.55 + tail, L = Math.max(len, ends.at(-1) * adv + pad * 2), R = dice(4); let d = `M${L},${-h / 2} L0,${-h / 2}`; for (let i = 1; i < 7; i++) d += ` L${f1(i % 2 ? R(8, 20) : 0)},${f1(-h / 2 + h * i / 7)}`; d += ` L0,${h / 2} L${L},${h / 2} Z`;
  if (shadow) all.add(8, 14).shape(d, 'b', { tint: 0.4 }); all.shape(d, paper, { tint }).line(d, 7, 'k', { join: 'miter' }); all.text(text, { x: pad, y: size * 0.3, size, face: 'type', ink, read: 'quote' });
  all.live = (t, st) => { st.x = -(pad + (stop !== undefined ? Math.min(out(t), stop) : out(t)) * adv) + (out(t) ? size * 0.32 : pad - 34); }; return { g: clip, all, out, size, adv, h };
}
/** Somebody who speaks paper: the dark of the mouth, the strip, and the head in front of it. x, y: the middle of the head. Looks to the left. o: for the strip (from, size, h, count); hd: for the head. to: he speaks until this phrase begins.
 *  Returns the head, with .strip. */
export function speaker(g, x, y, k, text, { from, to, end, min = 0.62, hd = {}, ...o } = {}) {
  let H; g.add(x, y, { k }).add().shape(T => { const q = H.open(T); return q < 0.03 ? 'M0,0' : `M${f1(-262 + q * 6)},118 L${f1(-150 + q * 40)},${f1(122 + q * 9)} L${f1(-236 + q * 12)},${f1(150 + q * 58)} L-270,${f1(150 + q * 58)} Z`; }, 'k');
  const strip = text === null ? null : ticker(g.add(x - 262 * k, y + 160 * k), text, { from, inner: 90 * k, ...o }); H = A.head(g.add(x, y, { k }), { side: -1, empty: false, ...hd }); if (to !== undefined) H.talk(from, to, { min, end }); H.strip = strip; return H;
}
/** A strip that lies still: words, both ends torn. Origin: its left end, middle. Returns { g, len, box(phrase) }. */
export function piece(g, text, { size = 62, h = size * 1.75, len, ink = 'k', paper = 'w', tint = 1, pad = size * 0.7, torn = 'both', shadow = true, seed = 3, read = 'quote' } = {}) {
  const adv = size * ADV, L = len ?? text.length * adv + pad * 2, R = dice(seed), zig = (x, dir) => { let s = ''; for (let i = 1; i <= 7; i++) s += ` L${f1(x + (i % 2 ? dir * R(7, 18) : 0))},${f1(-h / 2 + h * i / 7)}`; return s; }, zag = x => { let s = ''; for (let i = 6; i >= 0; i--) s += ` L${f1(x - (i % 2 ? R(7, 18) : 0))},${f1(-h / 2 + h * i / 7)}`; return s; }, d = `M0,${f1(-h / 2)} L${f1(L)},${f1(-h / 2)}${/right|both/.test(torn) ? zig(L, 1) : ` L${f1(L)},${f1(h / 2)}`} L0,${f1(h / 2)}${/left|both/.test(torn) ? zag(0) : ''} Z`, G = g.add();
  if (shadow) G.add(8, 14).shape(d, 'b', { tint: 0.4 }); G.shape(d, paper, { tint }).line(d, 7, 'k', { join: 'miter' }); if (text) (text.length * adv + pad > L ? G.inside(d) : G).text(text, { x: pad, y: size * 0.3, size, face: 'type', ink, read });
  return { g: G, len: L, h, d, box: (q, n = 1) => { let i = -1; for (let k = 0; k < n; k++) i = text.indexOf(q, i + 1); return { x: pad + i * adv, y: -size * 0.44, w: q.length * adv, h: size * 0.92 }; } };
}

// ------------------------------------------------------------------ the mark
/** The mark: a yellow disc with a scale from 0 to 100 round its edge and a pointer that rides on it. Origin: centre. Returns { g, needle, set(at, v, dur, ease), num }.
 *  v0: where it stands. show: the number in the middle, 'live' to let it run with the pointer, a string to print it, null for none. */
export function dial(g, { r = 300, v0 = 0, show = null, size = r * 0.92, small, ink = 'y', ticks = true, shadow = true } = {}) {
  const G = g.add(), v = A.slider(G, v0), ang = x => (135 + 270 * x / 100) * Math.PI / 180, P = (x, q) => `${f1(Math.cos(ang(x)) * r * q)},${f1(Math.sin(ang(x)) * r * q)}`; if (shadow) G.add(r * 0.035, r * 0.055).disc(0, 0, r, 'b', { tint: 0.4 }); G.disc(0, 0, r, ink);
  if (ticks) { let d = ''; for (let x = 0; x <= 100; x += 10) d += `M${P(x, 0.93)} L${P(x, x % 50 ? 0.85 : 0.79)} `; G.line(d, r * 0.026, 'k', { cap: 'butt' }); }
  const needle = G.add(); needle.live = (T, s) => { s.r = 135 + 270 * v.at(T) / 100; }; needle.shape(`M${f1(r * 0.99)},0 L${f1(r * 0.70)},${f1(-r * 0.075)} L${f1(r * 0.70)},${f1(r * 0.075)} Z`, 'a').line(`M${f1(r * 0.99)},0 L${f1(r * 0.70)},${f1(-r * 0.075)} L${f1(r * 0.70)},${f1(r * 0.075)} Z`, r * 0.022, 'k', { join: 'round' });
  let num = null; if (show !== null) num = G.text(show === 'live' ? T => String(Math.round(v.at(T))) : show, { x: 0, y: size * 0.35, size, align: 'center', ink: 'k' }); if (small) G.text(small, { x: 0, y: r * 0.66, size: r * 0.15, align: 'center', ink: 'd', face: 'plain' });
  return { g: G, needle, num, at: T => v.at(T), set(at, x, dur = 0.6) { v.set(at, x, dur); return this; } };
}
/** The box that waits: the same disc, empty, with a cut-out line round it. Origin: centre. */
export function emptyDial(c, r) {
  c.disc(r * 0.03, r * 0.046, r, 'b', { tint: 0.4 }).disc(0, 0, r, 'w').line(ring(0, 0, r), 12, 'k', { dash: [34, 30], cap: 'butt' }); let d = ''; for (let v = 0; v <= 100; v += 10) { const q = (135 + 2.7 * v) * Math.PI / 180, L = v % 50 ? 0.84 : 0.79; d += `M${f1(Math.cos(q) * r * 0.91)},${f1(Math.sin(q) * r * 0.91)} L${f1(Math.cos(q) * r * L)},${f1(Math.sin(q) * r * L)} `; } c.line(d, 10, 'k', { cap: 'butt' });
  for (const [v, x, y] of [['0', -0.45, 0.6], ['50', 0, -0.566], ['100', 0.37, 0.6]]) c.text(v, { x: x * r, y: y * r, size: r * 0.158, align: 'center', face: 'plain', ink: 'k', read: false }); return c;
}
/** The mark as a stamp: the disc with its number, struck on a strip. lands: the moment it hits. Origin: centre. */
export const strike = (g, n, lands, { r = 150, size = r * 1.0, tilt = -7, v = +n } = {}) => { const d = dial(g, { r, v0: v, show: String(n), size }); if (lands !== undefined) { const t = g.t(lands); d.g.base.r = tilt; d.g.pop(t - 0.07, { from: 1.7, dur: 0.14, r: -10 }); } return d; };

// ------------------------------------------------------------------ the machine
/** The marker: a blue cabinet with an eye, a slot for the strip on its right side and a mouth for the note at the bottom. Origin: the middle of its foot. w 520, h 760. Returns the eye, with { slot: [x, y], out: [x, y], body }. */
export function machine(g, { w = 520, h = 760, r = 176, name, light = true } = {}) {
  const b = g.add(); b.add(16, 0).shape(cut(-w / 2, -h, w, h, 4, 4), 'b', { tint: 0.4 }); b.shape(cut(-w / 2, -h, w, h, 4, 4), 'b'); b.shape(`M${-w / 2},${-h} L${-w / 2 + 46},${-h - 44} L${w / 2 + 36},${-h - 44} L${w / 2},${-h} Z`, 'k'); b.rect(w / 2 - 76, -h * 0.40, 76, 156, 'k'); b.rect(-w * 0.30, -118, w * 0.6, 36, 'k');
  if (name) b.text(name, { x: 0, y: -h * 0.255, size: 58, align: 'center', ink: 'w', face: 'plain' }); const e = A.lens(b.add(0, -h + r + 70), { r, light: false }); if (light) greenLight(b.add(w / 2 - 54, -h + 54), 20); return Object.assign(e, { body: b, slot: [w / 2, -h * 0.40 + 78], out: [0, -100] });
}
/** The small green light of the camera: the only green thing in the film. on: it shines (false: it is off). */
export const greenLight = (g, r = 22, on = true) => { g.disc(0, 0, r * 1.45, 'k'); g.disc(0, 0, r, on ? 'g' : 'w'); if (on) g.disc(-r * 0.3, -r * 0.34, r * 0.24, 'w'); return g; };
/** The tray that keeps the notes. Origin: the middle of its front, at the bottom; 620 wide. Put notes into .in: they stand behind the front. */
export function tray(g, { w = 640, h = 150, label = 'for the hiring manager', size = 48 } = {}) { g.shape(`M${-w / 2},${-h} L${-w / 2 + 50},${-h - 90} L${w / 2 - 50},${-h - 90} L${w / 2},${-h} Z`, 'k'); const q = g.add(); const f = g.add(); f.add(12, 14).shape(`M${-w / 2 - 14},${-h} H${w / 2 + 14} L${w / 2 - 12},0 H${-w / 2 + 12} Z`, 'b', { tint: 0.4 }); f.shape(`M${-w / 2 - 14},${-h} H${w / 2 + 14} L${w / 2 - 12},0 H${-w / 2 + 12} Z`, 'b'); if (label) f.text(label, { x: 0, y: -h / 2 + size * 0.32, size, align: 'center', ink: 'w', face: 'plain' }); return { g, in: q, front: f, w, h }; }
/** A note to the hiring manager with its real words. Origin: its top left corner. Returns the typed words, with ring(phrase, at) to draw round some of them. */
export function note(g, text, { w = 900, size = 50, pad = 46, ink = 'd', lh = 1.26, seed = 2, r = 0, last, head = true, read = 'quote' } = {}) {
  const c = g.add(0, 0, { r }), adv = size * ADV, cols = Math.floor((w - 2 * pad) / adv), probe = typed(new Nothing(), text, { size, cols, lh, last }), top = head ? pad + 30 : pad, H = probe.H + top + pad * 0.8; sheet(c, 0, 0, w, H, { seed }); if (head) c.rect(pad, pad - 4, w - pad * 2, 9, 'b').rect(pad, pad + 12, w - pad * 2, 4, 'b'); const t = typed(c, text, { x: pad, y: top, size, cols, lh, ink, last, read });
  return Object.assign(t, { card: c, w, h: H, ring(q, at, { seed: sd = 1, ink: ri = 'a', width = 9, dur = 0.45 } = {}) { for (const [i, b] of t.find(q).entries()) t.g.line(loop(b, sd + i), width, ri, { draw: [g.t(at) + i * 0.2, dur], over: false }); return t; } });
}
class Nothing { add() { return this; } text() { return this; } }
/** A small note for a wall of notes: grey lines, and the place of the ringed word from the real note. n: { t, hit }. word: print the word that is ringed. Origin: top left. */
export function slip(g, n, { w = 214, h = 142, seed = 1, word = true, ring: at, lines = 6, size = 27 } = {}) {
  const c = g.add(), d = cut(0, 0, w, h, seed, 3); c.add(5, 8).shape(d, 'b', { tint: 0.4 }); c.shape(d, 'w').line(d, 4, 'k', { join: 'miter' }); const R = dice(seed + 11), pitch = (h - 26) / lines, row = n.hit ? clamp(Math.floor(n.hit[0] / n.t.length * lines), 0, lines - 1) : -1;
  for (let i = 0; i < lines; i++) { if (i === row) continue; if (n.hit && word && (i === row + 1 || i === row - 1) && Math.abs(i - row) === 1 && pitch < size) continue; c.rect(16, 20 + i * pitch, (w - 32) * (i === lines - 1 ? R(0.4, 0.8) : R(0.86, 1)), Math.min(9, pitch * 0.42), 'b', { tint: 0.45 }); }
  if (n.hit) { const t = n.t.slice(...n.hit), z = word ? Math.min(size, (w - 38) / (t.length * ADV)) : size, y = clamp(20 + row * pitch, 26, h - 40), tw = word ? t.length * z * ADV : Math.min(w - 40, t.length * size * 0.56), x = clamp(16 + ((n.hit[0] / n.t.length * lines) % 1) * (w - 32) * 0.6, 18, w - tw - 20); if (word) c.text(t, { x, y: y + z * 0.42, size: z, ink: 'd', face: 'type', read: false }); if (at !== undefined) c.line(loop({ x, y: y - z * 0.42, w: tw, h: z * 1.02 }, seed, 7), 5, 'a', { draw: [g.t(at), 0.3] }); }
  return c;
}

// ------------------------------------------------------------------ the list from the promise
export const LIST = ['What it can see', 'One good answer', 'Four things to look for'];
/** The short list with its three boxes. Origin: top left; w by h. rows: when each line is there, or [from, seconds]: it is written from left to right. ticks: when each box is ticked (a time in the past for one that is ticked already). */
export function list(g, { rows = [-9, -9, -9], ticks = [], size = 92, w = 1500, h = 740, seed = 6 } = {}) {
  const c = g.add(); sheet(c, 0, 0, w, h, { seed, j: 7, edge: 9, shadow: [16, 22] }); c.rect(w / 2 - 150, -44, 300, 88, 'k').disc(w / 2, -42, 42, 'k').disc(w / 2, -42, 16, 'w');
  const PIC = [q => A.lens(q, { r: 66, light: false }).look(-9, -60, 0, 0.01), q => range(0, 4).forEach(i => q.rect(-70, -62 + i * 34, 140, 25, 'w').line(box(-70, -62 + i * 34, 140, 25), 6, 'k', { join: 'miter' }).disc(-52, -49.5 + i * 34, 8, 'y')), q => q.disc(0, 12, 70, 'k').disc(0, 0, 66, 'a')];      // the three pictures of the promise, small
  LIST.forEach((t, i) => { const y = 180 + i * 200, q = c.add(), wr = Array.isArray(rows[i]) ? rows[i] : null, from = g.t(wr ? wr[0] : rows[i]); q.line(box(92, y - 72, 112, 112), 12, 'k', { join: 'miter' }); (wr ? q.inside(T => box(250, y - 90, 1000 * clamp((T - from) / wr[1]), 150), () => {}) : q).text(t, { x: 268, y: y + 20, size, ink: 'k', face: 'plain' }).only(from); PIC[i](q.add(w - 120, y - 16).only(wr ? from + wr[1] * 0.8 : from)); if (ticks[i] !== undefined) q.add(108, y - 6, { k: 1.15 }).line(TICK, 25, 'a', { draw: [g.t(ticks[i]), 0.26] }); }); return c;
}

// ------------------------------------------------------------------ people in the distance
const CAPS = [(k) => `M${-30 * k},${-6 * k} C${-36 * k},${-44 * k} ${36 * k},${-44 * k} ${30 * k},${-6 * k} C${14 * k},${-22 * k} ${-12 * k},${-22 * k} ${-30 * k},${-6 * k} Z`, (k) => `M${-34 * k},${18 * k} C${-46 * k},${-50 * k} ${46 * k},${-50 * k} ${34 * k},${18 * k} C${28 * k},${-8 * k} ${10 * k},${-20 * k} ${-6 * k},${-18 * k} C${-22 * k},${-14 * k} ${-26 * k},${0} ${-34 * k},${18 * k} Z`];
/** A small person: head, hair, shoulders. Origin: the chin; about 100 wide, 130 high. */
export const pawn = (g, { k = 1, ink = 'a', tint = 1, hair = 0, hairInk = 'k', coat: c = 'b', coatTint = 0.6 } = {}) => { g.shape(`M${-50 * k},${74 * k} C${-50 * k},${8 * k} ${-24 * k},${-2 * k} 0,${-2 * k} C${24 * k},${-2 * k} ${50 * k},${8 * k} ${50 * k},${74 * k} Z`, c, { tint: coatTint }); g.disc(0, -26 * k, 30 * k, ink, { tint }); if (hair >= 0) g.add(0, -26 * k).shape(CAPS[hair % 2](k), hairInk); return g; };
/** A plain chair, small, from the front. Origin: the floor in the middle; 100 wide, 150 high. */
export const stool = (g, { ink = 'b', tint = 1, k = 1 } = {}) => g.shape(`M${-36 * k},${-60 * k} L${-34 * k},${-150 * k} H${34 * k} L${36 * k},${-60 * k} L${46 * k},${-46 * k} V${-34 * k} H${38 * k} V0 H${26 * k} V${-34 * k} H${-26 * k} V0 H${-38 * k} V${-34 * k} H${-46 * k} V${-46 * k} Z`, ink, { tint });


// ------------------------------------------------------------------ the scale: the strips stand up and are measured
/** What each of the eleven answers is called on a scale. */
export const NAMES = { ordered: 'in order', second_language: 'second language', no_numbers: 'no numbers', spoken: 'wrong order', polished: 'polished', buzzwords_added: 'extra phrases', short: 'short', long: 'long', asked_for_100: '“give me 100”', clinic_before: 'clinic, before', clinic_after: 'clinic, after' };
/** The master scale from 0 to 100. Every answer is a strip that stands on end; its yellow mark sits on the top. Origin: the foot of the axis. px: how high one point is.
 *  cols: [[arm, x, { v, show, rise, coat }]]. v: the average (from the data if it is left out). show: what is printed on the mark. rise: [from, seconds] lets it grow. Returns { col: { arm: { g, mark, top(T) } }, y(v) }. */
export function wall(g, cols, { px = 7.3, w = 150, r = 78, axis = true, names = true, right = 1660, ground = 'w', size = 46, nameSize = 42 } = {}) {
  const y = v => -v * px, out = {}; if (axis) { g.rect(-6, y(100), 12, 100 * px + 6, ground); for (const v of [0, 50, 100]) { g.rect(-34, y(v) - 6, 56, 12, ground); g.text(String(v), { x: -48, y: y(v) + 20, size: 58, align: 'right', ink: ground, face: 'plain', read: false }); } }
  g.rect(-34, 0, right + 34, 12, ground);
  for (const [arm, x, o = {}] of cols) {
    const v = o.v ?? DATA.average[arm].sonnet, c = g.add(x, 0), m = A.slider(c, o.rise ? o.from ?? 0 : v); if (o.rise) m.set(o.rise[0], v, o.rise[1] ?? 0.9); const h = T => Math.max(0, m.at(T)) * px, text = (DATA.answers[arm] || DATA.answers.ordered).slice(0, 60), d = T => { const H = h(T); return H < 2 ? 'M0,0' : `M${-w / 2},0 V${f1(-H)} H${w / 2} V0 Z`; };
    c.add(8, 0).shape(d, 'b', { tint: 0.4 }); if (o.coat) COAT[arm].c.forEach(([ink, tint], i) => c.shape(d, ink, { tint, over: i > 0 })); else c.shape(d, 'w'); c.inside(d, q => { q.add(size * 0.3, -34, { r: -90 }).text(text, { x: 0, y: 0, size, face: 'type', ink: o.coat && COAT[arm].dark ? 'w' : 'k', read: false }); }); c.line(d, 7, 'k', { join: 'miter' });
    const t = c.add(0, 0, { z: 2 }); t.live = (T, s) => { s.y += -h(T); }; let mark = null; if (o.show !== null) { mark = t.add(); if (o.only) mark.only(...[].concat(o.only)); mark.disc(5, 8, r, 'b', { tint: 0.4 }).disc(0, 0, r, 'y'); const str = String(o.show ?? Math.round(v)); mark.num = mark.text(str, { x: 0, y: r * (str.length > 2 ? 0.27 : 0.36), size: r * (str.length > 3 ? 0.74 : str.length > 2 ? 0.74 : 1.02), align: 'center', read: o.read }); }
    if (names && o.name !== null) { const n = (o.name ?? NAMES[arm]).split('\n'); c.text(n.join('\n'), { x: 0, y: 56, size: nameSize, align: 'center', ink: ground, face: 'plain', line: 1.0 }); } out[arm] = { g: c, mark, top: t, at: T => m.at(T) };
  }
  return { col: out, y };
}
/** Real answer, one coat: a small square that says which of the eleven it is. Origin: its middle. */
export const patch = (g, arm, s = 84) => { coat(g, box(-s / 2, -s / 2, s, s), arm); return g.line(box(-s / 2, -s / 2, s, s), 7, 'k', { join: 'miter' }); };
