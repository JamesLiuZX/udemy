// The "page" look: a page of a well-set school book that moves. White paper, printed ink, four spot colours. For theme 'page'.
//
//   import { HUE, press, head, layer, say, fig, paper, stamp, hatch, slip, track, prog } from 'kit/looks/page.js';
//   export default { theme: 'page', overlay: head({ no: '6.3', title: 'The reliability maths of multi-step agents' }), scenes: {
//     open(s) {
//       const art = press(s);                                            // one canvas behind the words, seen through the scene camera
//       art(0, 'and then', (g, t) => { hatch(g, 200, 700, 900, 14); });  // painted from the start until those words are said
//       say(s, '95', 300, 200, 't-h1 t-num', 'ninety-five', { mode: 'pop' });
//       fig(s, 1, 'A hundred tickets, ten doors', 0.4);
//     } } };
//
// How the look moves
//   1. Black prints first, then colour. The colour plate sits a hair out of register, as it does on a real press.
//   2. Shade is made of lines. No blur, no soft shadow, no tint without an outline.
//   3. Things are slid, stamped, folded, turned over or written. Nothing floats and nothing glows.
//   4. The running head and the line under the figure hold still from cut to cut. Only the picture changes.
//
// Pictures are painted on one canvas a scene, words are DOM on top of it, so that lint can read them. A picture is a function of
// time alone: draw(g, t). g takes every call of a 2D canvas. The calls are written down first and only painted when they differ
// from the last frame, so a moment in which nothing moves costs the renderer nothing.
import { gsap, CustomEase } from 'gsap';
import { clamp, lerp, noise, col, place, ease, ink, svg } from '../core.js';
import { text, reveal } from '../type.js';
import { mark } from '../marks.js';

export { clamp, lerp, noise };
export const HUE = { paper: '#ffffff', panel: '#f5f7f9', ink: '#14181d', soft: '#45505e', faint: '#65717f', firm: '#b7c1cc', rule: '#dae0e7', blue: '#1b4f8f', red: '#a63229', green: '#1c6b4c', ochre: '#8a5a08', blueT: '#c9d8ec', redT: '#ecc9c4', ochreT: '#f1dcae', greenT: '#cfe4d8' };
CustomEase.create('press', '0.5,0,0.9,0.4');        // a stamp or a plate comes down
CustomEase.create('leaf', '0.45,0,0.15,1');         // a door, a page, a lid
const E = e => (typeof e === 'function' ? e : gsap.parseEase(e || 'inout'));

export const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
/** From one moment to another in scene seconds. a: 0 for the start, or a spoken phrase, or seconds. b: the same, or nothing for the end. */
export const span = (s, a, b) => [a === 0 ? -1 : s.at(a), b == null ? 1e9 : s.at(b)];
/** How far a move that starts at t0 and takes d seconds has come, eased, 0 to 1. */
export const prog = (t, t0, d = 0.6, e = 'inout') => (t <= t0 ? 0 : t >= t0 + d ? 1 : E(e)((t - t0) / d));
/** A value over time. const x = track(0).to(100, 1.2, 0.6); x(1.5) is a number. Moves may overlap. */
export function track(v0) {
  const seg = [], f = t => { let v = v0; for (const q of seg) { if (t < q.t) break; v += (q.v - v) * (t >= q.t + q.d ? 1 : q.e((t - q.t) / q.d)); } return v; };
  f.to = (v, t, d = 0.6, e = 'inout') => { seg.push({ v, t, d, e: E(e) }); seg.sort((a, b) => a.t - b.t); return f; }; f.set = (v, t) => f.to(v, t, 0); return f;
}
/** Mix two hex colours. mix('#1b4f8f', '#ffffff', 0.7) is mostly white. */
const MEMO = new Map(), hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, p) => { if (p <= 0) return a; if (p >= 1) return b; const q = Math.round(p * 32), k = a + b + q; if (!MEMO.has(k)) { const A = hex(a), B = hex(b); MEMO.set(k, '#' + A.map((v, i) => Math.round(lerp(v, B[i], q / 32)).toString(16).padStart(2, '0')).join('')); } return MEMO.get(k); };

// ------------------------------------------------------------------ the press
const R = v => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : Array.isArray(v) ? v.join(' ') : v);
const recorder = () => { const log = [], fn = {}; return { log, g: new Proxy({}, { get: (_, k) => fn[k] ||= (...a) => { log.push(k, a.length); for (const v of a) log.push(R(v)); }, set: (_, k, v) => { log.push('=', k, R(v)); return true; } }) }; };
const replay = (c, L) => { for (let i = 0; i < L.length;) { const k = L[i], n = L[i + 1]; if (k === '=') { c[n] = L[i + 2]; i += 3; } else { const a = L.slice(i + 2, i + 2 + n); if (k === 'setLineDash') c.setLineDash(a[0] === '' ? [] : String(a[0]).split(' ').map(Number)); else c[k](...a); i += 2 + n; } } };
const same = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };

/** The canvas of a scene. const art = press(s); art(from, until, draw, {flat}). It is seen through the scene camera; flat: true ignores the camera. */
export function press(s, { parent = s.back } = {}) {
  const k = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'), arts = []; let last = null; cv.width = s.W * k; cv.height = s.H * k; cv.style.cssText = `position:absolute;left:0;top:0;width:${s.W}px;height:${s.H}px`; parent.appendChild(cv); const c = cv.getContext('2d');
  s.onFrame(t => {
    const { g, log } = recorder(), m = s.cam, z = m.zoom * s.driftV.z;
    for (const a of arts) { if (t < a.t0 - 1e-4 || t >= a.t1 - 1e-4) continue; g.save(); if (!a.flat) { g.translate(s.W / 2, s.H / 2); if (m.rot) g.rotate(m.rot * Math.PI / 180); g.scale(z, z); g.translate(-(m.x + s.driftV.x), -(m.y + s.driftV.y)); } a.draw(g, t); g.restore(); }
    if (last && same(log, last)) return; last = log; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, s.W, s.H); c.lineJoin = 'miter'; c.lineCap = 'butt'; replay(c, log);
  });
  return (a, b, draw, o = {}) => { const [t0, t1] = span(s, a, b); arts.push({ t0, t1, draw, ...o }); };
}

// ------------------------------------------------------------------ strokes and tones, all of them drawn on g
export const line = (g, x0, y0, x1, y1, lw = 3, c = HUE.ink) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
/** A polyline, or the first part of one: p runs from 0 to 1 while it is being drawn. */
export function poly(g, pts, { p = 1, lw = 3, stroke = HUE.ink, fill, close = false } = {}) {
  if (p <= 0) return; let L = close ? [...pts, pts[0]] : pts;
  if (p < 1) { const d = L.map((q, i) => (i ? Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]) : 0)); let rest = d.reduce((a, b) => a + b, 0) * p; const out = [L[0]]; for (let i = 1; i < L.length && rest > 0; i++) { const u = Math.min(1, rest / d[i]); out.push([lerp(L[i - 1][0], L[i][0], u), lerp(L[i - 1][1], L[i][1], u)]); rest -= d[i]; } L = out; }
  g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (close && p >= 1) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
/** The colour plate of a shape: a flat tint over black lines that are already there, a hair out of register. */
export const plate = (g, pts, c, dx = 4, dy = 0) => { g.globalCompositeOperation = 'multiply'; poly(g, pts.map(([x, y]) => [x + dx, y + dy]), { close: true, fill: c, stroke: null }); g.globalCompositeOperation = 'source-over'; };
export const box = (g, x, y, w, h, o = {}) => poly(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { close: true, ...o });
export const disc = (g, x, y, r, { fill, stroke = HUE.ink, lw = 3, sx = 1, a0 = 0, a1 = 7 } = {}) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, r * Math.abs(sx)), r, 0, a0, Math.min(a1, a0 + Math.PI * 2)); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
/** Shade: slanting lines inside a rectangle. back: lean the other way. */
export function hatch(g, x, y, w, h, { gap = 9, lw = 1.6, color = HUE.ink, back = false } = {}) {
  if (w <= 0 || h <= 0) return; g.beginPath(); for (let d = gap / 2; d < w + h; d += gap) { const a = [Math.min(d, w), Math.max(0, d - w)], b = [Math.max(0, d - h), Math.min(d, h)], X = v => (back ? x + w - v : x + v); g.moveTo(X(a[0]), y + a[1]); g.lineTo(X(b[0]), y + b[1]); } g.strokeStyle = color; g.lineWidth = lw; g.stroke();
}
/** A sheet of paper that lies on the page: ruled edge, shadow of lines. */
export const leaf = (g, x, y, w, h, { d = 14, lw = 3, fill = HUE.paper } = {}) => { hatch(g, x + d, y + d, w, h, { gap: 7, lw: 1.5 }); box(g, x, y, w, h, { fill, lw }); };

/** One ticket. kind: 'shut' an envelope, 'right' blue, 'wrong' red with a stroke through it, so that nobody has to rely on the colour.
 *  x, y is its middle. turn: 0 to 1 is one flip, ghost: 0 to 1 fades it to the pale print that it leaves behind. */
export function slip(g, x, y, w, h, kind, { turn = 0, from = kind, ghost = 0, rot = 0 } = {}) {
  const c = Math.cos(turn * Math.PI), k = turn < 0.5 ? from : kind, W = w * Math.max(0.04, Math.abs(c)), X = x - W / 2, Y = y - h / 2, big = w > 40, lw = big ? 2.6 : 1.5, off = big ? 3 : 1.6;
  if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.translate(-x, -y); }
  if (k === 'shut') { g.fillStyle = HUE.paper; g.fillRect(X, Y, W, h); g.beginPath(); g.moveTo(X, Y); g.lineTo(x, Y + h * 0.56); g.lineTo(X + W, Y); g.strokeStyle = mix(HUE.ink, HUE.paper, ghost * 0.75); g.lineWidth = lw * 0.8; g.stroke(); g.lineWidth = lw; g.strokeRect(X, Y, W, h); }
  else {
    const hue = k === 'right' ? HUE.blue : HUE.red, pale = k === 'right' ? HUE.blueT : HUE.redT; g.fillStyle = mix(hue, pale, ghost); g.fillRect(X + off * (1 - ghost), Y + off * 0.8 * (1 - ghost), W, h);
    if (k === 'wrong') { g.beginPath(); g.moveTo(X + W * 0.24, Y + h * 0.78); g.lineTo(X + W * 0.76, Y + h * 0.22); g.strokeStyle = HUE.paper; g.lineWidth = lw * 1.25; g.stroke(); }
    if (ghost < 1) { g.strokeStyle = mix(HUE.ink, pale, ghost); g.lineWidth = lw; g.strokeRect(X, Y, W, h); }
  }
  if (rot) g.restore();
}

// ------------------------------------------------------------------ the furniture of the page
/** The running head, for the whole film: def.overlay = head({ no, title }). Its hairline fills with ink, one step a scene. */
export const head = ({ no = '', title = '' }) => ep => {
  const el = document.createElement('div'); el.className = 'hud'; el.innerHTML = `<div class="pg-head"><b>${no}</b><span>${title}</span><i></i><u></u></div>`; ep.over.appendChild(el); const u = el.querySelector('u'), sp = el.querySelector('span'); sp.style.left = 96 + el.querySelector('b').offsetWidth + 22 + 'px';
  const D = ep.duration, ends = ep.scenes.map(s => [s.start, s.end]), E1 = E('inout'), prev = ep.overlayFrame; let was = '';
  ep.overlayFrame = t => { if (prev) prev(t); let v = 0; for (const [a, b] of ends) { if (t < a) break; const p = E1(clamp((t - a) / 0.7)); v += (b / D - v) * p; } const z = v.toFixed(4); if (z !== was) { was = z; u.style.transform = `scaleX(${z})`; } };
};
/** The line under a figure: fig(s, 2, 'A hundred tickets, ten doors', 0.4). no may be '' for a plain note. */
export function fig(s, no, html, at = 0.4, { until } = {}) {
  const el = document.createElement('div'); el.className = 'src'; el.innerHTML = (no ? `<b>Fig. ${no}</b>` : '') + html; s.hud.appendChild(el); s.tl.from(el, { opacity: 0, duration: 0.4, ease: 'none' }, s.at(at)); if (until !== undefined) s.tl.to(el, { opacity: 0, duration: 0.2, ease: 'none' }, s.at(until) - 0.2); return el;
}
/** A sheet of words that exists only between two moments: a hard cut inside a scene. white: it covers the canvas. */
export function layer(s, a, b, { white = false } = {}) {
  const el = document.createElement('div'); el.style.cssText = 'position:absolute;inset:0' + (white ? ';background:var(--bg)' : ''); s.world.appendChild(el); const [t0, t1] = span(s, a, b); let on = null;
  s.onFrame(t => { const q = t >= t0 - 1e-4 && t < t1 - 1e-4; if (q !== on) { on = q; el.style.visibility = q ? 'visible' : 'hidden'; } }); return el;
}
/** Put words on the page and bring them in, in one line. */
export const say = (s, html, x, y, cls, at, { mode = 'rise', sfx, dur, dist, from, ...o } = {}) => { const el = text(s, html, { x, y, cls, ...o }); reveal(s, el, at, { mode, sfx, dur, dist, from }); return el; };
/** A pen mark (kit/marks.js) that belongs to a layer, so that it goes when the layer goes. The whole sheet of marks is overprinted: words under a highlighter stay readable. */
export const pen = (s, L, target, at, o) => { const sheets = [ink(s), ink(s, { multiply: true })], had = sheets.map(q => q.childNodes.length); mark(s, target, at, o); if (!L._ink) { L._ink = svg('svg', { width: s.W, height: s.H, viewBox: `0 0 ${s.W} ${s.H}` }, L); L._ink.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:40;mix-blend-mode:multiply'; } sheets.forEach((q, i) => [...q.childNodes].slice(had[i]).forEach(p => L._ink.appendChild(p))); };
/** Let an element follow a function of time: ride(s, el, t => [x, y]). */
export const ride = (s, el, f) => { let was = ''; s.onFrame(t => { const [x, y = 0, r = 0] = [].concat(f(t)), z = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)${r ? ` rotate(${r.toFixed(3)}deg)` : ''}`; if (z !== was) { was = z; el.style.transform = z; } }); return el; };

const lines = (w, h, gap = 7) => { let d = ''; for (let q = gap / 2; q < w + h; q += gap) d += `M${Math.min(q, w).toFixed(1)},${Math.max(0, q - w).toFixed(1)}L${Math.max(0, q - h).toFixed(1)},${Math.min(q, h).toFixed(1)}`; return d; };
/** A printed sheet made of DOM, with its shadow of lines. Everything on it moves with it. Returns the element; .page is the sheet itself. */
export function paper(s, html, { x, y, w, h, r = 0, parent, pad = '44px 52px', d = 14, style = '' } = {}) {
  const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${r ? `rotate:${r}deg;` : ''}`;
  el.innerHTML = `<svg width="${w}" height="${h}" style="position:absolute;left:${d}px;top:${d}px"><path d="${lines(w, h)}" stroke="${HUE.ink}" stroke-width="1.5" fill="none"/></svg><div class="pg-sheet ui" style="inset:0;padding:${pad};${style}">${html}</div>`; (parent || s.world).appendChild(el); el.page = el.lastElementChild; return el;
}
/** A rubber stamp: comes down hard, a little crooked, with worn ink. Put it where nothing is written. */
export function stamp(s, word, { x, y, size = 100, r = -7, color = 'bad', parent, at = 0, sfx = 'stamp' } = {}) {
  const el = document.createElement('div'), specks = range(0, 90).map(i => `<circle cx="${(noise(i, 3) * 100).toFixed(1)}%" cy="${(noise(i, 7) * 100).toFixed(1)}%" r="${(0.8 + noise(i, 11) ** 4 * 5).toFixed(1)}"/>`).join('');
  el.style.cssText = `position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;color:${col(color)};border:${size * 0.085}px solid;padding:${size * 0.12}px ${size * 0.34}px ${size * 0.16}px;font:600 ${size}px/1 'IBM Plex Sans';letter-spacing:.05em;white-space:nowrap;background:var(--bg);transform-origin:50% 50%`; el.innerHTML = `${word}<svg style="position:absolute;inset:-9%;width:118%;height:118%" fill="#fff">${specks}</svg>`; (parent || s.world).appendChild(el);
  const t = s.at(at); s.tl.set(el, { opacity: 0 }, 0).set(el, { opacity: 1 }, t).fromTo(el, { scale: 1.75 }, { scale: 1, duration: 0.13, ease: 'press' }, t).to(el, { scale: 0.985, duration: 0.05, ease: 'none' }, t + 0.13).to(el, { scale: 1, duration: 0.12, ease: 'out' }, t + 0.18); if (sfx) s.sfx(sfx, t + 0.11); return el;
}
/** The definition box of a textbook: a ruled frame, its label breaks the line. */
export function define(s, label, html, { x, y, w, parent, at = 0, size = 54 } = {}) { const el = document.createElement('div'); el.className = 'pg-def'; el.innerHTML = `<em>${label}</em>${html}`; place(el, { x, y, w }); el.style.fontSize = size + 'px'; el.style.lineHeight = 1.24; (parent || s.world).appendChild(el); reveal(s, el, at, { mode: 'wipe', dur: 0.7 }); return el; }
export { ease };
