// The things that come back in this film, so that they look the same in every scene: the card with the three lines, the card with the question, the flags on the pins, the path of a pin, the needle of a scale, the hole in a card.
import { gsap } from 'gsap';
import { svg } from 'kit';
import { UNIT, SQ, card, write, scribble, label, prop, roll, timer, come, onOrange, ORANGE, appear, gone, div, put, tile, HERE, PROPS } from './world.js';

// Figures on labels and plates are as tall as the capitals and stand on one line. (The figures that this face uses by itself hang below the line, and its 0 looks like the letter o.) It has to be there before the first label is measured.
document.head.append(Object.assign(document.createElement('style'), { textContent: "#stage[data-theme=kitchen] .k-label,#stage[data-theme=kitchen] .k-dish{font-feature-settings:'lnum'}" }));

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

/** The first picture of the film, which comes back in 'again': the question card at the top, the egg timer below it, the orange on the left. Returns { Q, T, o, spot }.
 *  orange: false if you let it roll in yourself: roll(s, [[0.1, -420], [1.3, spot.x]], { y: spot.y, size: spot.size, parent, z: 5 }). written: the question stands there already. */
export function setting(s, parent, { written = false, orange = true } = {}) {
  const spot = { x: 330, y: 640, size: 1.5 }, Q = question(s, { x: 640, y: 96, rot: -0.6, parent, written, z: 3 }), T = timer(s, { x: 1420, y: 800, size: 0.95, rot: 4, parent, z: 4 }), o = orange ? roll(s, [[0, spot.x]], { y: spot.y, size: spot.size, parent, z: 5, sfx: null }) : null; return { Q, T, o, spot };
}

/** THE MASTER PICTURE: the card "In my head", what the viewer knows by now. It starts with two guesses and ends with the whole explanation, in four rows:
 *    0 closer to the Sun (guessed in 'ask', struck out in 'sydney' on "No")   1 a tilt? (guessed in 'ask'; loses its question mark when it is understood)   2 steeper light ('torch')   3 longer days ('days')
 *  960 x 560 px at size 1. have: the rows that stand there already. struck, sure: row 0 is struck out already, row 1 has no question mark any more. gap: the hole beside "a tilt?" is in it (cut in 'ask', closed in 'torch') and the mark under the guess; H.hole is the hole. H.write(row, at, { dur | until }), H.strike(at), H.sure(at). H.rows[i] are the written rows. */
export const KNOWN = ['closer to the Sun', 'a tilt?', 'steeper light', 'longer days'];
export function inHead(s, { x = 480, y = 200, have = [], struck = false, sure = false, gap = false, ...o } = {}) {
  const H = card(s, { x, y, w: 960, h: 560, head: 'In my head', gap: 100, top: 120, rules: 4, ...o }); H.rows = [];
  H.write = (row, at, how = {}) => { const e = H.rows[row] = write(s, H, KNOWN[row], { row, x: 70, size: 68, at, ...(how.dur || how.until ? {} : { dur: 0.6 }), ...how }); return e; };
  H.strike = (at, how = {}) => scribble(s, H, 'strike', H.rows[0], at, how); H.sure = at => { const w = [...H.rows[1].querySelectorAll('i')].at(-1), q = div('display:inline-block', null, '', '?'); w.textContent = w.textContent.replace('?', ''); w.append(q); if (at !== undefined) { gone(s, q, at); s.sfx('scrape', at, { gain: -10 }); } else q.remove(); return H; };
  for (const i of have) H.write(i, 0, { dur: 0.01, pencil: false, sfx: null }); if (struck) scribble(s, H, 'strike', H.rows[0], 0, { dur: 0.01, sfx: null }); if (sure) H.sure();
  if (gap) { H.hole = gapIn(s, H, x, y); if (!sure && have.includes(1)) scribble(s, H, 'under', H.rows[1], 0, { width: 8, dur: 0.01, sfx: null }); } return H;
}
/** The hole beside "a tilt?": where it is on the card, and the outline that a pastry cutter leaves. */
export const GAP = { dx: 336, dy: 234, w: 330, h: 112 };
export function wavy(w, h, d = 6, step = 24) { const nx = Math.round(w / step), ny = Math.round(h / step), off = u => d * (0.5 - 0.5 * Math.cos(2 * Math.PI * u)), p = [], N = 8; for (let i = 0; i < nx * N; i++) p.push([i / N / nx * w, off(i / N)]); for (let i = 0; i < ny * N; i++) p.push([w - off(i / N), i / N / ny * h]); for (let i = 0; i < nx * N; i++) p.push([w - i / N / nx * w, h - off(i / N)]); for (let i = 0; i < ny * N; i++) p.push([off(i / N), h - i / N / ny * h]); return 'M' + p.map(q => q.map(v => v.toFixed(1)).join(',')).join('L') + 'Z'; }
/** The shadow that the edge of a hole throws on the cloth in it. */
export function rim(e, w, h, out) { const v = svg('svg', { style: 'position:absolute;left:0;top:0;overflow:visible', width: w, height: h }, e); svg('path', { d: out, fill: 'none', stroke: 'rgba(20,32,66,.62)', 'stroke-width': 18, transform: 'translate(5,8)', style: 'filter:blur(5px)' }, v); svg('path', { d: out, fill: 'none', stroke: 'rgba(20,32,66,.4)', 'stroke-width': 3 }, v); }
/** The hole as a part of the card: when the card moves or turns, the cloth that shows through it stays where it is. x, y: the corner of the card. */
function gapIn(s, H, x, y) {
  const { dx, dy, w, h } = GAP, out = wavy(w, h), M = 800, e = div(`position:absolute;left:${dx}px;top:${dy}px;width:${w}px;height:${h}px;z-index:2;overflow:hidden;clip-path:path('${out}')`, H), c = div(tile('top', x - M, y - M, 960 + 2 * M, 560 + 2 * M, SQ * 8, SQ * 8) + `;transform-origin:${480 + M}px ${280 + M}px`, e); c.style.left = -dx - M + 'px'; c.style.top = -dy - M + 'px'; rim(e, w, h, out);
  s.onFrame(() => { const v = k => +gsap.getProperty(H, k); put(c, 'transform', `scale(${(1 / (v('scaleX') || 1)).toFixed(4)}) rotate(${(-v('rotation')).toFixed(3)}deg) translate(${(-v('x')).toFixed(2)}px,${(-v('y')).toFixed(2)}px)`); }); return e;
}
/** The picture of a pin seen from above has a hairline in it, the shadow of its needle, that runs far out over whatever lies there: hairless(prop(s, 'pin-red', …)) takes it away. */
export const hairless = p => { const m = `radial-gradient(circle at ${(220 * p.f).toFixed(1)}px ${(210 * p.f).toFixed(1)}px,#000 ${(88 * p.f).toFixed(1)}px,transparent ${(120 * p.f).toFixed(1)}px)`; p.im.style.webkitMaskImage = m; p.im.style.maskImage = m; return p; };
/** The leaves of the wall calendar for "a week later": from the Sunday on which the Earth is closest to the Sun to the next one. calendar(s, { days: WEEK, … }), then tear(at) seven times. */
export const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => [d, String(3 + i), 'January 2027']);

/** The three sizes of Claude, everywhere in this film: three pans, small, middle and large, each with its name below. x, y: the middle of the middle pan; k: their size. Returns [haiku, sonnet, opus]; each has .mid = [x, y] and .r = the radius of its floor, for a number that is served in it: P[0].serve('20 of 20', at). */
export function pans(s, parent, { x = 900, y = 430, k = 1, names = ['Haiku', 'Sonnet', 'Opus'], at, step = 0.15 } = {}) {
  return [[-520, 0.50], [0, 0.66], [600, 0.86]].map(([dx, size], i) => {
    const cx = x + dx * k, e = prop(s, 'pan', { x: cx, y, size: size * k, parent, z: 3 + i, ...(at === undefined ? {} : { at: s.at(at) + i * step, from: 'drop', sfx: 'thump' }) }), f = e.spot('floor'), r = f.w / 2; Object.assign(e, { mid: [cx, y], r });
    if (names) { const l = label(s, names[i], { cx, cy: y + r * 1.62 + 34, size: 46, parent, z: 9 }); if (at !== undefined) appear(s, l, s.at(at) + i * step + 0.1); }
    e.serve = (html, when, { px = r * 0.9, color = '#fdfdfb' } = {}) => { const d = div(`position:absolute;left:${cx - r * 1.2}px;top:${y - px * 0.56}px;width:${r * 2.4}px;text-align:center;font:400 ${px}px/1.05 'Young Serif';letter-spacing:-.03em;color:${color};font-feature-settings:'lnum';z-index:10`, parent, '', html); if (when !== undefined) { appear(s, d, when); s.sfx('pop-low', when, { gain: -8 }); } return d; }; return e;
  });
}
/** A glass jar that is as full as it should be, from the side. x, y: the middle of its foot. level: 0 to 1; J.to(level, at, dur) fills or empties it in steps. name: what stands on its label. */
export function jar(s, { x, y, size = 1, level = 0, name = '', px = 40, parent, z, at, ...how } = {}) {
  const e = div(`position:absolute;left:0;top:0${z ? `;z-index:${z}` : ''}`, parent), a = prop(s, 'jar-empty', { x, y, size, parent: e }), b = prop(s, 'jar-full', { x, y, size, parent: e }), i = b.spot('inside'), P = PROPS['jar-full'], W = P.fw * b.f, H = P.fh * b.f, l = P.origin[0] * b.f + i.x, t = P.origin[1] * b.f + i.y, set = { v: level };
  const show = v => { put(b, 'visibility', v <= 0 ? 'hidden' : 'inherit'); put(b.im, 'clipPath', `inset(${(t + i.h * (1 - v)).toFixed(1)}px ${(W - l - i.w).toFixed(1)}px ${Math.max(0, H - t - i.h).toFixed(1)}px ${l.toFixed(1)}px)`); }; s.onFrame(() => show(set.v)); show(level);       // only the inside of the glass: the shadow belongs to the empty jar
  if (name) { const l = b.spot('label'); div(`position:absolute;left:${x + l.x}px;top:${y + l.y}px;width:${l.w}px;height:${l.h}px;display:grid;place-content:center;text-align:center;font:400 ${px}px/1 'Young Serif';letter-spacing:-.01em;color:#16244a`, e, '', name); }
  e.to = (v, when, dur = 0.6) => { s.tl.to(set, { v, duration: dur, ease: 'none' }, s.at(when)); return e; }; if (at !== undefined) come(s, e, at, how); return e;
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
