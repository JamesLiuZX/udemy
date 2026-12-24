// Shared helpers for kit components.
import { gsap } from 'gsap';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const px = v => (typeof v === 'number' ? `${v}px` : v);
export const ease = name => gsap.parseEase(name);
export const NS = 'http://www.w3.org/2000/svg';

/** Create an SVG element with attributes. */
export function svg(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

/** Absolutely positioned box. `at` = {x, y, w, h}; x and y may be 'center'. */
export function place(el, { x, y, w, h, r, b, z } = {}) {
  el.style.position = 'absolute';
  if (w !== undefined) el.style.width = px(w); if (h !== undefined) el.style.height = px(h);
  if (x !== undefined) el.style.left = px(x); if (y !== undefined) el.style.top = px(y);
  if (r !== undefined) el.style.right = px(r); if (b !== undefined) el.style.bottom = px(b);
  if (z !== undefined) el.style.zIndex = z;
  return el;
}

/** Colour token or literal -> CSS value. 'accent' -> var(--accent), 'c1' -> var(--c1), '#123456' stays. */
export const col = c => !c ? 'currentColor' : /^(#|rgb|hsl|var|oklch|color|currentColor|none|transparent)/.test(c) ? c : `var(--${c})`;
/** Resolve a token to a concrete colour, for canvas and WebGL. */
export function rgb(c, near = document.getElementById('stage')) {
  const d = document.createElement('i'); d.style.color = col(c); near.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v;
}

/** Layout box of an element in its scene's world coordinates, ignoring every transform (tweens and camera). */
export function box(s, target) {
  const el = typeof target === 'string' ? s.$(target) : target;
  if (!el) { s.fail(`box("${target}") matches nothing`); return { x: 0, y: 0, w: 10, h: 10, cx: 5, cy: 5, rects: [] }; }
  if (!(el instanceof Element)) return { x: el.x, y: el.y, w: el.w ?? 0, h: el.h ?? 0, cx: el.x + (el.w ?? 0) / 2, cy: el.y + (el.h ?? 0) / 2, rects: [el] };
  const undo = [];
  const visible = s.root.style.display; s.root.style.display = '';
  for (let n = el; n && n !== s.root.parentNode; n = n.parentNode) {
    if (!n.style) continue;
    const st = n.style; undo.push([st, st.transform, st.translate, st.rotate, st.scale]);
    st.transform = 'none'; st.translate = 'none'; st.rotate = 'none'; st.scale = 'none';
  }
  const base = s.root.getBoundingClientRect(), k = base.width / s.W || 1;
  const fix = r => ({ x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k });
  const b = fix(el.getBoundingClientRect()), rects = [...el.getClientRects()].map(fix);
  for (const [st, a, c, d, e] of undo) { st.transform = a; st.translate = c; st.rotate = d; st.scale = e; }
  s.root.style.display = visible;
  return { ...b, cx: b.x + b.w / 2, cy: b.y + b.h / 2, rects };
}

/** One SVG sheet per scene for hand-drawn marks, connectors and arrows, in world coordinates. */
/** multiply: ink that darkens what lies beneath it, like a highlighter. The whole sheet has to blend: inside a layer of its own a single path can't see the page. */
export function ink(s, { under = false, multiply = false } = {}) {
  const key = under ? '_inkUnder' : multiply ? '_inkMul' : '_ink';
  if (!s[key]) {
    s[key] = svg('svg', { class: 'ink', width: s.W, height: s.H, viewBox: `0 0 ${s.W} ${s.H}` });
    Object.assign(s[key].style, { position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', zIndex: under ? 0 : 40, ...(multiply && { mixBlendMode: 'multiply' }) });
    under ? s.world.prepend(s[key]) : s.world.appendChild(s[key]);
  }
  return s[key];
}

/** A component whose picture is draw(state). The state object is tweened on the timeline and redrawn only when it changed. */
export function reactive(s, state, draw) {
  let last = '';
  const run = t => { const sig = JSON.stringify(state, (k, v) => (k === '_gsap' ? undefined : typeof v === 'number' ? +v.toFixed(4) : v)); if (sig !== last) { last = sig; draw(state, t); } };
  s.onFrame(run);
  return { state, to: (to, at, dur = 0.8, ez = 'inout') => s.tl.to(state, { ...to, duration: dur, ease: ez }, s.at(at)), redraw: () => { last = ''; } };
}

export const fmt = {
  int: v => Math.round(v).toLocaleString('en-GB'),
  dec: n => v => v.toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }),
  pct: (n = 0) => v => v.toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }) + '%',
  usd: (n = 0) => v => (v < 0 ? '-' : '') + '$' + Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }),
  usdShort: v => { const a = Math.abs(v), f = (x, u) => '$' + (x >= 100 ? Math.round(x) : +x.toFixed(1)).toLocaleString('en-GB') + u; return (v < 0 ? '-' : '') + (a >= 1e12 ? f(a / 1e12, 'tn') : a >= 1e9 ? f(a / 1e9, 'bn') : a >= 1e6 ? f(a / 1e6, 'm') : a >= 1e4 ? f(a / 1e3, 'k') : '$' + Math.round(a).toLocaleString('en-GB')); },
  short: v => { const a = Math.abs(v), f = (x, u) => (x >= 100 ? Math.round(x) : +x.toFixed(1)).toLocaleString('en-GB') + u; return (v < 0 ? '-' : '') + (a >= 1e12 ? f(a / 1e12, 'tn') : a >= 1e9 ? f(a / 1e9, 'bn') : a >= 1e6 ? f(a / 1e6, 'm') : a >= 1e4 ? f(a / 1e3, 'k') : Math.round(a).toLocaleString('en-GB')); },
};

/** Deterministic noise in 0..1 for a pair of numbers. */
export const noise = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/** Smooth 1D value noise, about -1..1. */
export const wobble = (t, seed = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(noise(i, seed), noise(i + 1, seed), u) * 2 - 1; };

/** Wrap a phrase inside an element so it can be marked, zoomed or coloured. Returns the wrapping spans (one per text node touched). */
export function phrase(s, el, text, cls = 'ph') {
  el = s.$(el); const N = x => x.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s/g, ' '), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), map = []; let str = '';
  for (let n; (n = tw.nextNode());) { const t = N(n.textContent); for (let i = 0; i < t.length; i++) { if (t[i] === ' ' && (str.endsWith(' ') || !str)) continue; str += t[i]; map.push([n, i]); } }
  const q = N(text).replace(/ +/g, ' ').trim(), at = str.indexOf(q); if (at < 0) { s.fail(`phrase("${text}") is not in the element`); return []; }
  const parts = new Map(); for (const [n, i] of map.slice(at, at + q.length)) { const p = parts.get(n) || [i, i]; p[1] = i; parts.set(n, p); }
  return [...parts].map(([n, [a, b]]) => { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b + 1); const sp = document.createElement('span'); sp.className = cls; r.surroundContents(sp); return sp; });
}
