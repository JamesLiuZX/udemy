// The "swiss" look: flat fields of colour, a hard grid, type with a real width axis, squares that are the data.
//
//   import { M, gx, gy, HUE, track, block, elastic, bigNumber, powers, wall, flood, credit } from 'kit/looks/swiss.js';
//   theme: 'swiss'
//
// How the look moves
//   1. Everything sits on one square module: 12 columns by 6 rows of 150 px. gx(3) is the left edge of column 3,
//      gy(2) the top of row 2. The strip under row 6 is left for the source line.
//   2. Blocks travel with their leading edge first and their trailing edge a few frames later, so a fast move
//      draws its own smear. No fades, no shadows (software windows excepted), no rounded cards.
//   3. Type is cut to fit its box in both directions with the font's own width axis (62 to 125 per cent), never scaled
//      out of shape. When the box changes, the letters follow.
//   4. One thing is handed to the next shot: use the same block, or start a scene in the pose the last one ended in.
//
// Everything here is a pure function of time. Moves are written on tracks, not on the GSAP timeline, so any part can
// ask where another part is at any moment: tile.follow(t => name.dot(9, t), 'spoken phrase', 0.5).
import { gsap, CustomEase } from 'gsap';
import { svg, clamp, lerp, noise, col } from '../core.js';

// ------------------------------------------------------------------ grid, colours, eases
export const M = 150, COLS = 12, ROWS = 6, X0 = 60, Y0 = 48;
export const gx = n => X0 + n * M, gy = n => Y0 + n * M;
/** A box in modules: cell(col, row, cols, rows, inset) */
export const cell = (c, r, w = 1, h = 1, inset = 0) => ({ x: gx(c) + inset, y: gy(r) + inset, w: w * M - 2 * inset, h: h * M - 2 * inset });
export const FULL = { x: 0, y: 0, w: 1920, h: 1080 };
export const HUE = { red: '#e4502a', blue: '#2447d6', yellow: '#ffc72e', ink: '#14161a', paper: '#f6f5f1' };
const hue = c => HUE[c] || col(c);

CustomEase.create('grid', '0.7,0,0.1,1');            // the look's own move: a short wind-up, then it locks on the grid
CustomEase.create('land', '0.05,0.7,0.1,1');         // something arrives and stops
CustomEase.create('leave', '0.5,0,0.9,0.3');         // something goes
const E = e => (typeof e === 'function' ? e : gsap.parseEase(e || 'grid'));

/** A value over time. const x = track(0).to(100, 1.2, 0.6); x(1.5) is a number. A target may itself be a function of time. */
export function track(v0) {
  const seg = [], f = t => { let v = v0; for (const q of seg) { if (t < q.t) break; const p = q.d > 0 ? clamp((t - q.t) / q.d) : 1; v += ((typeof q.v === 'function' ? q.v(t) : q.v) - v) * (p >= 1 ? 1 : q.e(p)); } return v; };
  f.to = (v, t, d = 0.6, e = 'grid') => { seg.push({ v, t, d, e: E(e) }); seg.sort((a, b) => a.t - b.t); return f; };
  f.set = (v, t) => f.to(v, t, 0); return f;
}

/** Layer that is redrawn only when its values changed. */
const memo = draw => { let last; return (...a) => { const k = a.map(v => (typeof v === 'number' ? v.toFixed(3) : v)).join(); if (k !== last) { last = k; draw(...a); } }; };

/** The moment a track first reaches a value, between a and b. */
export function when(f, v, a, b) { let lo = a, hi = b; const up = f(b) > f(a); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; (f(m) < v) === up ? lo = m : hi = m; } return hi; }

// ------------------------------------------------------------------ views
// A view is { x, y, z }: where the origin of a drawing lies on screen, and its scale.
/** The view that puts world box B on the screen with its top left corner at (x, y), at scale z. */
export const onto = (B, x, y, z) => ({ x: x - B.x * z, y: y - B.y * z, z });
/** From one view to another as a zoom lens does it: even speed in powers, one point of the picture stands still. */
export function zoomed(a, b, p) { if (Math.abs(a.z / b.z - 1) < 1e-6) return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), z: b.z }; const z = a.z * (b.z / a.z) ** p, k = (z - a.z) / (b.z - a.z); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z }; }
/** A view over time: flight(first, [view, at, dur, ease], ...). Times are seconds. */
export function flight(first, ...legs) { return t => { let v = first; for (const [to, at, dur = 1, e = 'grid'] of legs) { if (t < at) break; v = zoomed(v, to, E(e)(clamp((t - at) / dur))); } return v; }; }
/** Drive the scene camera with a flight. */
export function lens(s, view) { const put = t => { const v = view(t); s.cam.x = (s.W / 2 - v.x) / v.z; s.cam.y = (s.H / 2 - v.y) / v.z; s.cam.zoom = v.z; }; put(0); s.tl.to({}, { duration: s.dur + 1, ease: 'none', onUpdate: () => put(s.tl.time()) }, 0); return view; }

/** Ask the renderer for motion blur between a and b, but only while one of the positions at(t) = [px, px, ...] travels
 *  more than 12 px a frame. The engine has the same rule for the camera. Slow tails stay sharp and cost nothing. */
export function smear(s, at, a, b) {
  let prev = at(a), from = -1; const put = to => { s.blur(Math.max(0, from - 0.01), to - from + 0.02); from = -1; };
  for (let t = a + 1 / 60; t < b + 1 / 60; t += 1 / 60) { const v = at(t), hot = v.some((x, i) => Math.abs(x - prev[i]) > 6); if (hot && from < 0) from = t - 1 / 60; if (!hot && from >= 0) put(t - 1 / 60); prev = v; }
  if (from >= 0) put(b);
}

/** Put an element on a layer. Anything on s.back needs the layers stacked first, or its z-index lifts it over the world. */
const into = (s, el, parent = s.world) => { if (parent === s.back) { s.back.style.zIndex = 0; s.world.style.zIndex = 1; s.hud.style.zIndex = 2; } parent.appendChild(el); return el; };

// ------------------------------------------------------------------ blocks
/** A flat rectangle whose four edges move on their own tracks.
 *  go(box, at, dur, { ease, lag }): lag is how long the trailing edge waits (seconds). follow(fn, at, dur) hands it to a moving box. */
export function block(s, { x = 0, y = 0, w = 0, h = 0, color = 'ink', z = 1, parent, cls = '', html = '', clip = false } = {}) {
  const el = document.createElement('div'); el.className = 'sw-blk ' + cls; el.innerHTML = html; el.style.cssText = `position:absolute;z-index:${z};background:${color ? hue(color) : 'none'};${clip ? 'overflow:hidden;' : ''}`; into(s, el, parent);
  const T = { l: track(x), r: track(x + w), t: track(y), b: track(y + h), o: track(1), k: track(0) }, edges = t => [T.l(t), T.r(t), T.t(t), T.b(t)]; let end = { x, y, w, h };
  const put = memo((l, r, a, b, o, k) => { const st = el.style; st.left = l + 'px'; st.top = a + 'px'; st.width = Math.max(0, r - l) + 'px'; st.height = Math.max(0, b - a) + 'px'; st.visibility = o > 0.5 && r - l > 0.2 && b - a > 0.2 ? '' : 'hidden'; st.borderRadius = k > 0 ? `${k * 50}%` : ''; });
  s.onFrame(t => put(T.l(t), T.r(t), T.t(t), T.b(t), T.o(t), T.k(t)));
  const c = { el, T, box: t => { const l = T.l(t), a = T.t(t); return { x: l, y: a, w: T.r(t) - l, h: T.b(t) - a }; },
    go: (to, at, dur = 0.6, { ease = 'grid', lag = 0.07 } = {}) => { const t0 = s.at(at), n = { ...end, ...to }, e = end; const pair = (a, b, a0, a1, b0, b1) => { const plus = a1 + b1 > a0 + b0, still = a1 === a0 || b1 === b0; T[a].to(a1, t0 + (plus && !still ? lag : 0), dur, ease); T[b].to(b1, t0 + (!plus && !still ? lag : 0), dur, ease); };
      pair('l', 'r', e.x, n.x, e.x + e.w, n.x + n.w); pair('t', 'b', e.y, n.y, e.y + e.h, n.y + n.h); if (T.o(t0 + dur / 2) > 0.5) smear(s, edges, t0, t0 + dur + lag); end = n; return c; },
    follow: (fn, at, dur = 0.5, { ease = 'grid', lag = 0 } = {}) => { const t0 = s.at(at); T.l.to(t => fn(t).x, t0 + lag, dur, ease); T.r.to(t => fn(t).x + fn(t).w, t0, dur, ease); T.t.to(t => fn(t).y, t0, dur, ease); T.b.to(t => fn(t).y + fn(t).h, t0, dur, ease); smear(s, edges, t0, t0 + dur + lag); end = fn(t0 + dur); return c; },
    round: (k, at, dur = 0.3, ease = 'grid') => { T.k.to(k, s.at(at), dur, ease); return c; },
    show: at => { T.o = track(0).set(1, s.at(at)); return c; }, hide: at => { T.o.set(0, s.at(at)); return c; } };
  return c;
}

/** A new field of colour that wipes in from an edge and stays. lead: a second colour that runs ahead of it, one module wide. */
export function wipe(s, color, at, { from = 'right', dur = 0.6, z = 1, parent, lead, to = FULL, ease = 'grid' } = {}) {
  const off = { right: { ...to, x: to.x + to.w, w: 0 }, left: { ...to, w: 0 }, down: { ...to, y: to.y + to.h, h: 0 }, up: { ...to, h: 0 } }[from], one = c => block(s, { ...off, color: c, z, parent: parent || s.back });
  if (lead) one(lead).go(to, s.at(at) - 0.09, dur, { ease, lag: 0 }); return one(color).go(to, at, dur, { ease, lag: 0 });
}

// ------------------------------------------------------------------ type that fits its box
const STOPS = [62.5, 75, 87.5, 100, 112.5, 125], WORDS = ['extra-condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded'], PX = 400, SIDE = 640, OX = 60, OY = 440;
let cx; const seen = new Map();
const pen = (wt, k, px) => { if (!cx) { const c = document.createElement('canvas'); c.width = c.height = SIDE; cx = c.getContext('2d', { willReadFrequently: true }); } cx.font = `${wt} ${px}px Archivo`; cx.fontStretch = WORDS[k]; return cx; };
/** True outline box of a glyph per em at each width stop, read from its pixels: l, r from the origin, t above and b below the baseline. */
function glyphInk(ch, wt) {
  const key = ch + wt; if (seen.has(key)) return seen.get(key);
  const out = STOPS.map((_, k) => {
    const c = pen(wt, k, PX); c.clearRect(0, 0, SIDE, SIDE); c.fillStyle = '#000'; c.fillText(ch, OX, OY); const d = c.getImageData(0, 0, SIDE, SIDE).data, C = new Uint8Array(SIDE), R = new Uint8Array(SIDE);
    for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const a = d[(y * SIDE + x) * 4 + 3]; if (a > C[x]) C[x] = a; if (a > R[y]) R[y] = a; }
    const lo = A => { const i = A.findIndex(v => v > 10); return i < 0 ? 0 : i + 1 - A[i] / 255; }, hi = A => { let i = SIDE - 1; while (i > 0 && A[i] <= 10) i--; return i + A[i] / 255; }; const adv = c.measureText(ch).width / PX, o = { l: (lo(C) - OX) / PX, r: (hi(C) - OX) / PX, t: (OY - lo(R)) / PX, b: (hi(R) - OY) / PX, adv };
    let y = R.findIndex(v => v > 10), g = y; while (g < SIDE && R[g] > 10) g++; o.gap = (OY - g) / PX; return o;                  // gap: where the first part of a glyph ends (the dot of an i)
  }); seen.set(key, out); return out;
}
const mix = (arr, S) => { const p = clamp((S - 62.5) / 12.5, -0.04, 5), i = Math.min(4, Math.max(0, Math.floor(p))); return lerp(arr[i], arr[i + 1], p - i); };

/** Metrics of a string: origin of every glyph and its ink, all per em, at any width. */
export function setting(str, { weight = 800, tight = -0.012 } = {}) {
  const ch = [...str], G = ch.map(c => glyphInk(c === '\u0131' ? 'i' : c, weight)), org = STOPS.map((_, k) => { const c = pen(weight, k, 1000); return ch.map((g, i) => (c.measureText(ch.slice(0, i + 1).join('')).width - c.measureText(g).width) / 1000 + i * tight); });
  const n = ch.length - 1, at = (i, S) => mix(org.map(o => o[i]), S), of = (i, k, S) => mix(G[i].map(g => g[k]), S), first = ch.findIndex(c => c !== ' '), wide = STOPS.map((_, k) => org[k][n] + G[n][k].r - org[k][first] - G[first][k].l);
  return { ch, n: n + 1, at, of, first, left: S => at(first, S) + of(first, 'l', S), width: S => mix(wide, S), solve: em => { if (em <= wide[0]) return Math.max(62, 62.5 + (em - wide[0]) / (wide[1] - wide[0]) * 12.5); for (let k = 0; k < 5; k++) if (em <= wide[k + 1]) return STOPS[k] + (em - wide[k]) / (wide[k + 1] - wide[k]) * 12.5; return 125; } };
}
const REF = { cap: 'H', x: 'x', fig: '0', asc: 'd' };
const refH = (ref, wt) => (ref === 'fig' ? glyphInk('1', wt)[0].t : glyphInk(REF[ref] || ref, wt)[0].t);

/** Type cut to fill a box: the size comes from the height, the width axis from the width.
 *  h is the height of capitals (ref: 'cap'), of figures ('fig'), of small letters ('x') or of ascenders ('asc'); y + h is the baseline.
 *  Leave w out and give S (62 to 125) to set it at a fixed width. name.go(box, at, dur) reshapes it.
 *  glyph(i, t) and dot(i, t) return the box of one letter, or of the dot of an i or a full stop, at time t.
 *  lint: false for type that is cropped on purpose or fills the frame (the lint measures the em box, which is taller than the letters).
 *  hollow: indexes of an i or a full stop whose dot is left out, for a block to stand in. */
export function elastic(s, str, { x = 0, y = 0, w, h = 200, S, ref = 'cap', weight = 800, color = 'ink', tight = -0.012, align = 'left', z = 3, parent, hollow = [], lint = true } = {}) {
  const shown = [...str].map((c, i) => (hollow.includes(i) ? (c === 'i' ? '\u0131' : '') : c)).join(''), m = setting(str, { weight, tight }), R = refH(ref, weight); if (w === undefined) w = m.width(S ?? 100) * h / R;
  const root = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z};pointer-events:none`; if (!lint) root.dataset.lint = 'off'; into(s, root, parent);
  const g = svg('text', { 'xml:space': 'preserve' }, root); g.textContent = shown; g.style.cssText = `font-family:Archivo;font-weight:${weight};fill:${hue(color)};white-space:pre`;
  const T = { x: track(x), y: track(y), w: track(w), h: track(h), d: track(0), o: track(1) }, edges = t => [T.x(t), T.x(t) + T.w(t), T.y(t), T.y(t) + T.h(t)]; let end = { x, y, w, h };
  const pose = t => { const X = T.x(t), Y = T.y(t), W = T.w(t), H = T.h(t); let F = H / R; const V = m.solve(W / F), real = m.width(V) * F; if (real > W * 1.002 && V <= 62.01) F *= W / real; const slack = W - m.width(V) * F; return { F, V, base: Y + H, ox: X - m.left(V) * F + (align === 'center' ? slack / 2 : align === 'right' ? slack : 0) }; };
  const put = memo((F, V, base, ox, d, o) => { g.setAttribute('x', ox); g.setAttribute('y', base + d); g.setAttribute('font-size', F); g.style.fontVariationSettings = `'wdth' ${V.toFixed(3)}`; g.style.letterSpacing = `${tight * F}px`; root.style.visibility = o > 0.5 ? '' : 'hidden'; root.style.clipPath = d ? `inset(${base - 0.76 * F}px -4000px ${1080 - base - 0.24 * F}px -4000px)` : ''; });
  s.onFrame(t => { const p = pose(t); put(p.F, p.V, p.base, p.ox, T.d(t), T.o(t)); });
  const c = { el: root, node: g, T, m, pose, box: t => ({ x: T.x(t), y: T.y(t), w: T.w(t), h: T.h(t) }),
    go: (to, at, dur = 0.6, { ease = 'grid' } = {}) => { const t0 = s.at(at); end = { ...end, ...to }; for (const k of 'xywh') T[k].to(end[k], t0, dur, ease); smear(s, edges, t0, t0 + dur); return c; },
    /** Take the box from a function of time from now on, for type that belongs to something that moves. */
    follow: (fn, at, dur = 0, ease = 'grid') => { for (const k of 'xywh') T[k].to(t => fn(t)[k], s.at(at), dur, ease); return c; },
    /** Rise out of its own line (from: 1 below, -1 above), or leave the same way. */
    rise: (at, dur = 0.45, from = 1) => { const H = h / R, t0 = s.at(at); T.d = track(from * H).to(0, t0, dur, 'land'); T.o = track(0).set(1, t0); smear(s, t => [T.d(t)], t0, t0 + dur); return c; }, sink: (at, dur = 0.25, to = -1) => { const t0 = s.at(at); T.d.to(t => to * T.h(t) / R, t0, dur, 'leave'); T.o.set(0, t0 + dur); smear(s, t => [T.d(t)], t0, t0 + dur - 0.01); return c; },
    show: at => { T.o = track(0).set(1, s.at(at)); return c; }, hide: at => { T.o.set(0, s.at(at)); return c; },
    glyph: (i, t) => { const p = pose(t), o = p.ox + m.at(i, p.V) * p.F, q = k => m.of(i, k, p.V) * p.F; return { x: o + q('l'), y: p.base - q('t'), w: q('r') - q('l'), h: q('t') + q('b') }; },
    /** The dot of an i or a full stop as a true square, standing on the bottom edge of the printed one. */
    dot: (i, t) => { const p = pose(t), o = p.ox + m.at(i, p.V) * p.F, q = k => m.of(i, k, p.V) * p.F, low = str[i] === 'i' ? p.base - q('gap') : p.base, a = str[i] === 'i' ? q('r') - q('l') : Math.max(q('t'), q('r') - q('l')); return { x: o + q('l'), y: low - a, w: a, h: a }; } };
  return c;
}
/** The width setting (62 to 125) at which a string of reference height h fills w px. */
export const fitS = (str, w, h, { ref = 'cap', weight = 800, tight = -0.012 } = {}) => setting(str, { weight, tight }).solve(w * refH(ref, weight) / h);
/** Boxes of parts of one line of type, so that words can start as one line and then move on their own: pieces('Cede & Co.', ['Cede', '& Co.'], { x, y, w, h }) */
export function pieces(str, parts, { x, y, w, h }, { ref = 'cap', weight = 800, tight = -0.012 } = {}) {
  const m = setting(str, { weight, tight }), R = refH(ref, weight); let F = h / R; const S = m.solve(w / F), real = m.width(S) * F; if (real > w * 1.002) F *= w / real; let from = 0;
  return parts.map(p => { const a = str.indexOf(p, from), n = [...p].length, b = a + n - 1; from = b + 1; const l = m.at(a, S) + m.of(a, 'l', S) - m.left(S), r = m.at(b, S) + m.of(b, 'r', S) - m.left(S); return { x: x + l * F, y: y + h - F * R, w: (r - l) * F, h: F * R }; });
}
/** Natural width in px of a string whose reference height is h, at width S. */
export const natural = (str, h, S = 100, { ref = 'cap', weight = 800, tight = -0.012 } = {}) => setting(str, { weight, tight }).width(S) * h / refH(ref, weight);

// ------------------------------------------------------------------ canvas helper with a real shutter
/** A full-frame canvas drawn by paint(ctx, t). While blur(t) is true a frame is the average of n moments, like an open shutter.
 *  That is the cheap way to blur a drawing with many parts. When other elements move along with it, call smear() instead and the renderer blurs them all.
 *  under: a colour laid down first, for a picture that covers the whole frame.
 *  key(t): a string that says what is drawn; while it stays the same nothing is redrawn, and the renderer can reuse the frame. */
export function plate(s, paint, { z = 0, parent, n = 9, shutter = 0.6, blur = () => false, from = -1, until = 1e9, under, key } = {}) {
  const make = () => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; return c; }, el = make(); el.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:${z}`; into(s, el, parent || s.back); const ctx = el.getContext('2d'); let tmp, tx, sum, last;
  const one = (c, t) => { c.globalAlpha = 1; if (under) { c.fillStyle = HUE[under] || under; c.fillRect(0, 0, 1920, 1080); } else c.clearRect(0, 0, 1920, 1080); paint(c, t); };
  s.onFrame(t => { const on = t >= from && t < until; el.style.display = on ? '' : 'none'; if (!on) return; if (!blur(t)) { const k = key ? key(t) : NaN; if (k !== last) { last = k; one(ctx, t); } return; } last = NaN;
    // A running average, so flat colours keep their exact value. A picture with holes in it needs 16 bits a channel for that.
    if (!tmp) { tmp = make(); tx = tmp.getContext('2d'); if (!under) sum = make().getContext('2d', { colorType: 'float16' }); } const a = sum || ctx; a.fillStyle = '#000';
    for (let i = 0; i < n; i++) { one(tx, Math.max(0, t + ((i + 0.5) / n - 0.5) * shutter / 30)); a.globalAlpha = 1 / (i + 1); if (sum) { a.globalCompositeOperation = 'destination-out'; a.fillRect(0, 0, 1920, 1080); a.globalCompositeOperation = 'lighter'; } a.drawImage(tmp, 0, 0); }
    a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; if (sum) { ctx.globalAlpha = 1; ctx.clearRect(0, 0, 1920, 1080); ctx.drawImage(sum.canvas, 0, 0); } });
  return el;
}

// ------------------------------------------------------------------ powers of ten
/** A field of squares seen from further and further away. u(t) is the power of ten: the frame holds exactly 10^u squares.
 *  The square at `focus` keeps its own colour, and is lost in the crowd as the count grows. solid(t) from 0 to 1 closes the gaps. */
export function powers(s, u, { focus = [480, 300], one = 'yellow', all = 'red', gap = 'paper', solid = () => 0, z = 0, until, parent } = {}) {
  const pitch = q => (q < 1 ? 2140 * Math.pow(455.4 / 2140, q) : 1440 / Math.pow(10, q / 2)), fx = focus[0] / 1920, fy = focus[1] / 1080;
  return plate(s, (c, t) => {
    const p = pitch(u(t)), ox = focus[0] - fx * p, oy = focus[1] - fy * p, k = 1 - solid(t), K = c.globalAlpha; if (p > 1.2) { c.fillStyle = HUE[one] || one; c.fillRect(ox, oy, p, p); }
    c.fillStyle = HUE[gap] || gap; for (let q = p, n = 0, inn = 0; q < 24000; q *= 10, inn = inn * 10 + 4, n++) {                    // blocks of 10 by 10, of 100 by 100 and so on; the one square is the fifth in each
      if (q < 7) continue; const w = q * (0.052 / (1 + q / 260) + 0.0022), x0 = ox - inn * p, y0 = oy - inn * p; c.globalAlpha = K * clamp((q - 7) / 22) * k;
      for (let x = x0 - Math.ceil(x0 / q) * q; x < 1920 + w; x += q) c.fillRect(x - w / 2, 0, w, 1080); for (let y = y0 - Math.ceil(y0 / q) * q; y < 1080 + w; y += q) c.fillRect(0, y - w / 2, 1920, w); }
    c.globalAlpha = K;
  }, { z, until, parent, under: all, n: 24, key: t => u(t).toFixed(5) + solid(t).toFixed(3), blur: t => Math.abs(u(t + 0.01) - u(t - 0.01)) > 0.02 && solid(t) < 1 });
}

/** A number as architecture: figures on two rows that fill the frame. It counts by moving a 1 along the row and leaving noughts,
 *  then turns over to its true value. rows: ['14,532,', '182,000']; steps: the moments the 1 arrives in each place; turn: when it turns over. */
export function bigNumber(s, rows, { x = X0, y = Y0, w = COLS * M, h = 400, lead = 450, steps, turn, color = 'ink', weight = 800, z = 4, parent } = {}) {
  const F = h / refH('fig', weight), sets = rows.map(r => setting(r, { weight })), S = sets.at(-1).solve(w / F), big = document.createElement('div'); big.style.cssText = `position:absolute;left:0;top:0;z-index:${z}`; big.dataset.lint = 'off'; into(s, big, parent); const P = [], commas = [];
  rows.forEach((r, j) => { const m = sets[j], ox = x + w - (m.left(S) + m.width(S)) * F, base = y + j * lead + h; [...r].forEach((c, i) => { const q = { ch: c, row: j, base, o: ox + m.at(i, S) * F, a: (i < r.length - 1 ? (m.at(i + 1, S) - m.at(i, S)) : m.of(i, 'adv', S)) * F }; (/\d/.test(c) ? P : commas).push(q); if (c === ',') q.place = r.slice(i).replace(/\D/g, '').length + rows.slice(j + 1).join('').replace(/\D/g, '').length; }); });
  P.reverse(); const adv = d => mix(glyphInk(d, weight).map(g => g.adv), S) * F, inkOf = d => ({ l: mix(glyphInk(d, weight).map(g => g.l), S) * F, r: mix(glyphInk(d, weight).map(g => g.r), S) * F }); const node = (ch, clip) => { const r = svg('svg', { width: 1920, height: 1080 }); r.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; const g = svg('text', { 'font-size': F }, r); g.textContent = ch; g.style.cssText = `font-family:Archivo;font-weight:${weight};fill:${hue(color)};font-variation-settings:'wdth' ${S.toFixed(3)}`; big.appendChild(r); return { r, g, clip }; };
  const mid = (k, d) => P[k].o + (P[k].a - adv(d)) / 2, one = [node('1'), node('1')], pos = track(0); steps.forEach((t, i) => pos.to(i + 1, t - 0.1, 0.12, 'grid')); const top = P.length - 1;
  const nought = P.map((_, k) => (k < top ? node('0') : null)), last = P.map((q, k) => (k < top && q.ch !== '0' ? node(q.ch) : null)), sep = commas.map(q => ({ ...q, n: node(',') })), out = { one: track(0), rest: track(0), x1: track(0), y1: track(0) };
  const set = (n, X, Y, on, line, left = -4000) => { n.r.style.visibility = on ? '' : 'hidden'; if (!on) return; n.g.setAttribute('x', X); n.g.setAttribute('y', Y); n.r.style.clipPath = line === undefined && left === -4000 ? '' : `inset(${line === undefined ? -4000 : line - h - 14}px -4000px ${line === undefined ? -4000 : 1080 - line - 14}px ${left}px)`; };
  s.onFrame(t => {
    const p = pos(t), k = Math.min(top, Math.floor(p + 1e-6)), f = p - k, wrap = k < top && P[k].row !== P[k + 1].row, away = out.rest(t), go = i => (away ? 2300 * E('leave')(clamp(away * 1.35 - 0.035 * i)) : 0), I = inkOf('1');
    const X1 = wrap ? lerp(mid(k, '1'), -P[k].a * 1.2, f) : lerp(mid(k, '1'), mid(Math.min(top, k + 1), '1'), f); set(one[0], X1 + out.x1(t), P[k].base + out.y1(t), out.one(t) < 0.5); set(one[1], wrap ? lerp(1920, mid(k + 1, '1'), f) : 0, wrap ? P[k + 1].base : 0, wrap && f > 0);
    P.forEach((q, i) => { if (i === top) return; const r = E('grid')(clamp((t - turn - (top - i) * 0.026) / 0.3)); set(nought[i], mid(i, '0') + go(i), q.base - (last[i] ? r * (h + 40) : 0), p > i && (!last[i] || r < 1) && away < 1, r > 0 ? q.base : undefined, i === k ? X1 + I.r + 0.02 * F : -4000); if (last[i]) set(last[i], mid(i, q.ch) + go(i), q.base + (1 - r) * (h + 40), r > 0 && away < 1, q.base); });
    sep.forEach(q => { const i = q.place - 1; set(q.n, q.o + go(i), q.base, p >= q.place - 0.02 && away < 1); });
  });
  const c = { el: big, F, S, places: P, top, base: P[top].base, one: t => { const g = inkOf('1'), X = mid(top, '1') + out.x1(t); return { x: X + g.l, y: P[top].base - h, w: g.r - g.l, h }; },
    /** Everything but the leading 1 leaves to the right. */
    keepOne: (at, dur = 0.5) => { out.rest.to(1, s.at(at), dur, 'none'); s.blur(s.at(at), dur); return c; }, moveOne: (dx, dy, at, dur = 0.35) => { out.x1.to(dx, s.at(at), dur); out.y1.to(dy, s.at(at), dur); return c; }, dropOne: at => { out.one.set(1, s.at(at)); return c; } };
  return c;
}

// ------------------------------------------------------------------ a register: N lines, at any scale, always the true count
/** A list of `count` names laid out in columns, drawn to scale from one line up to the whole wall. Names are blanked out.
 *  view(t): where the top left corner of the wall is on screen, and the scale. head(t): height of the title band in px at scale 1.
 *  wrote(t): how many lines have been written so far. notch: the last column of the field stops at its last line.
 *  Returns the geometry: line(n, t) is the box of line n in wall units, W the full width, tall(t) the full height. */
export function wall(s, view, { count = 21458, rows = 326, head = () => 0, pitch = M, colW = 1350, bg = 'blue', fg = 'paper', wrote = () => Infinity, notch = true, under, until, from, z = 2, parent, blur, n = 16 } = {}) {
  const C = Math.ceil(count / rows), W = new Float32Array((count + 2) * 3); for (let n = 1; n <= count; n++) { W[n * 3] = 90 + noise(n, 3) * 210; W[n * 3 + 1] = noise(n, 9) > 0.72 ? 70 + noise(n, 11) * 120 : 0; W[n * 3 + 2] = 170 + noise(n, 5) * 330; }
  const g = { C, count, rows, view, W: C * colW, tall: (t = 0) => head(t) + rows * pitch, line: (n, t = 0) => ({ x: Math.floor((n - 1) / rows) * colW, y: head(t) + ((n - 1) % rows) * pitch, w: colW, h: pitch }) };
  const paint = (c, t) => {
    const v = view(t), Z = v.z, h0 = head(t), K = c.globalAlpha, done = wrote(t), full = h0 + rows * pitch, last = notch ? h0 + (count - (C - 1) * rows) * pitch : full, small = g.W * Z < 24, X = u => v.x + u * Z, Y = u => v.y + u * Z;
    if (X(g.W) < 0 || X(0) > 1920 || Y(full) < 0 || Y(0) > 1080) return; const field = (x0, y0, x1, y1) => { const l = Math.max(-2, X(x0)), a = Math.max(-2, Y(y0)); c.fillRect(l, a, Math.max(small ? 1.3 : 0, Math.min(1922, X(x1)) - l), Math.max(small ? 1.3 : 0, Math.min(1082, Y(y1)) - a)); }, shape = () => { if (small || last === full) { field(0, 0, g.W, full); return; } field(0, 0, g.W, last); field(0, last, (C - 1) * colW, full); };
    c.fillStyle = HUE[bg] || bg; shape(); if (Z < 0.008) { c.globalAlpha = K * 0.18; c.fillStyle = HUE[fg] || fg; shape(); c.globalAlpha = K; return; }
    const c0 = Math.max(0, Math.floor(-v.x / (colW * Z))), c1 = Math.min(C - 1, Math.floor((1920 - v.x) / (colW * Z))), r0 = Math.max(0, Math.floor((-v.y / Z - h0) / pitch)), r1 = Math.min(rows - 1, Math.floor(((1080 - v.y) / Z - h0) / pitch)), ph = pitch * Z, type = ph > 26; c.fillStyle = HUE[fg] || fg;
    if (type) { c.font = `700 ${100 * Z}px Archivo`; c.fontStretch = 'extra-condensed'; c.textBaseline = 'alphabetic'; c.textRendering = 'geometricPrecision'; }
    for (let k = c0; k <= c1; k++) for (let r = r0; r <= r1; r++) {
      const n = k * rows + r + 1; if (n > count) break; const p = clamp(done - n + 1); if (p <= 0) continue; const x = X(k * colW), y = Y(h0 + r * pitch);
      if (type) { if (r || h0 > 0) { c.globalAlpha = K * 0.32 * clamp(y / 12); c.fillRect(x + 60 * Z, y - 2 * Z, (colW - 120) * Z * p, 4 * Z); c.globalAlpha = K; } c.fillText(n.toLocaleString('en-GB'), x + 60 * Z, y + 110 * Z); }
      let q = 360, end = 360 + 900 * p; for (let i = 0; i < 3; i++) { const w = W[n * 3 + i]; if (!w || q >= end) continue; c.fillRect(x + q * Z, y + 42 * Z, Math.min(w, end - q) * Z, 66 * Z); q += w + 26; }
    }
  };
  g.el = plate(s, paint, { z, n, parent: parent || s.back, under, until, from, key: t => { const v = view(t); return [v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(9), head(t).toFixed(2), wrote(t).toFixed(3)].join(); }, blur: blur || (t => { const a = view(t - 0.012), b = view(t + 0.012); return Math.abs(Math.log(a.z / b.z)) > 0.01 || (b.z > 0.2 && Math.hypot(a.x - b.x, a.y - b.y) > 14); }) }); return g;
}

// ------------------------------------------------------------------ paper
/** Sheets shoot in from both sides and pile up from the bottom of the frame. rises: [{ at, dur, to, ease }], to = height in px under paper.
 *  Each sheet has its own start and lands completely, so the pile is always whole. solid(t) from 0 to 1 takes the edges out. quiet: height at the bottom of the frame without edges, for a source line. */
export function flood(s, rises, { z = 20, parent, from, until, color = 'paper', edge = 'ink', seed = 1, solid = () => 0, slide = 0.2, quiet = 0 } = {}) {
  const sheets = []; for (let y = 1080, i = 0; y > -40; i++) { const h = 14 + Math.round(noise(i, seed) * 4) * 7; y -= h; sheets.push({ y, h, dir: noise(i, seed + 2) > 0.5 ? 1 : -1, t: Infinity }); }
  let floor = 0; for (const r of rises) { const t0 = s.at(r.at), e = E(r.ease || 'power2.in'); for (const q of sheets) { const up = 1080 - q.y - q.h; if (q.t < Infinity || up >= r.to) continue; const want = (up - floor) / (r.to - floor); let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; e(m) < want ? lo = m : hi = m; } q.t = t0 + lo * r.dur; } floor = r.to; }
  const land = E('land'), X = (q, t) => (1 - land(clamp((t - q.t) / slide))) * 1960, busy = t => sheets.some(q => t > q.t && t < q.t + slide);
  const el = plate(s, (c, t) => { const k = solid(t), bar = (q, y, h) => { const far = X(q, Math.max(q.t, t - 0.008)), near = X(q, t + 0.008); if (far - near < 1) { c.fillRect(0, y, 1920, h); return; } const flip = q.dir < 0 ? x => 1920 - x : x => x, f = c.fillStyle, g = c.createLinearGradient(flip(near), 0, flip(far), 0); g.addColorStop(0, f); g.addColorStop(1, f + '00'); if (near < 1920) { c.fillStyle = g; c.fillRect(q.dir < 0 ? 0 : near, y, 1920 - near, h); } if (far < 1920) { c.fillStyle = f; c.fillRect(q.dir < 0 ? 0 : far, y, 1920 - far, h); } c.fillStyle = f; };
    for (const q of sheets) { if (t <= q.t) continue; c.fillStyle = HUE[color] || color; bar(q, q.y, q.h + 0.6); if (k < 1 && q.y < 1080 - quiet) { c.globalAlpha = 1 - k; c.fillStyle = HUE[edge] || edge; bar(q, q.y, 2.5); c.globalAlpha = 1; } } }, { z, parent: parent || s.world, from, until, key: t => (busy(t) ? NaN : sheets.filter(q => q.t < t).length + solid(t).toFixed(3)) });
  return { el, sheets };
}

// ------------------------------------------------------------------ small things
/** Source line in the strip under the grid. on: the colour of the field it stands on. */
export function credit(s, html, at, { until, on = 'red', x = X0, parent, z = 60 } = {}) {
  const el = document.createElement('div'); el.className = 'src'; el.innerHTML = html; el.style.cssText = `left:${x}px;color:${on === 'blue' ? HUE.paper : HUE.ink};z-index:${z}`; into(s, el, parent || s.hud); const a = s.at(at), b = until === undefined ? 1e9 : s.at(until); s.onFrame(t => { el.style.visibility = t >= a && t < b ? '' : 'hidden'; }); return el;
}
/** Show an element between two moments, as a hard cut. */
export function during(s, el, a, b) { const t0 = s.at(a), t1 = b === undefined ? 1e9 : s.at(b); s.onFrame(t => { el.style.visibility = t >= t0 && t < t1 ? '' : 'hidden'; }); return el; }
/** A label in the look's text face, on the grid. It is uncovered from the left, never faded. */
export function label(s, html, { x, y, w, color = 'ink', size = 54, at = 0, until, S = 88, weight = 700, parent, z = 6, lh = 1.04, style = '' }) {
  const el = document.createElement('div'); el.className = 'sw-lab'; el.innerHTML = html; el.style.cssText = `position:absolute;left:${x}px;top:${y}px;${w ? `width:${w}px;` : 'white-space:nowrap;'}font:${weight} ${size}px/${lh} Archivo;font-variation-settings:'wdth' ${S};letter-spacing:-.012em;color:${hue(color)};z-index:${z};${style}`; into(s, el, parent); const a = s.at(at), b = until === undefined ? 1e9 : s.at(until), e = E('grid');
  s.onFrame(t => { el.style.visibility = t >= a && t < b + 0.2 ? '' : 'hidden'; const p = e(clamp((t - a) / 0.32)), q = E('leave')(clamp((t - b) / 0.2)); el.style.clipPath = p < 1 ? `inset(-10% ${100 - 104 * p}% -10% -4%)` : q > 0 ? `inset(-10% -4% -10% ${104 * q}%)` : ''; }); return el;
}
