// Helpers shared by kit/explain.js, explain-cast.js and explain-chain.js. Loads their style sheet once, before anything is measured.
import { place, col, box, ease, clamp, lerp } from './core.js';

const sheet = new URL('./kit-explain.css', import.meta.url).href;
await new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = sheet; l.onload = l.onerror = ok; document.head.appendChild(l); });

export const div = (cls, html = '', parent) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
export const attr = (e, k, v) => { const c = (e._a ||= {}); if (c[k] !== v) { c[k] = v; e.setAttribute(k, v); } };
export const css = (e, k, v) => { const c = (e._c ||= {}); if (c[k] !== v) { c[k] = v; k.startsWith('--') ? e.style.setProperty(k, v) : (e.style[k] = v); } };
export const n1 = v => +v.toFixed(1), mix = (a, b, share) => `color-mix(in oklab, ${col(a)} ${Math.round(share * 100)}%, ${col(b)})`;
export const uid = (() => { let n = 0; return () => 'x' + (++n).toString(36); })();

/** A value over time: v.to(0.6, 'spoken phrase', 0.2, 'out') plans a move, v.at(t) reads it. Overlapping moves join without a jump. */
export function track(s, v0) {
  const K = [], val = (i, t) => { if (i < 0) return v0; const k = K[i], p = k.d ? clamp((t - k.t) / k.d) : 1; return p >= 1 ? k.v : lerp(val(i - 1, k.t), k.v, k.e(p)); };
  const T = { keys: K, at: t => { let i = K.length - 1; while (i >= 0 && K[i].t > t) i--; return val(i, t); },
    to: (v, at, d = 0.5, e = 'move') => { K.push({ t: s.at(at), d, v, e: ease(e) }); K.sort((a, b) => a.t - b.t); return T; } };
  return T;
}

/** Fill a box with a layer: a builder (parent) => element, something already on the frame, a picture path, or markup. */
export function layer(s, parent, what, X = 0, Y = 0) {
  if (typeof what === 'function') { const r = what(parent); if (r instanceof Element && !r.parentNode) parent.appendChild(r); return; }
  if (typeof what === 'string' && /^\s*</.test(what)) { parent.insertAdjacentHTML('beforeend', what); return; }
  if (typeof what === 'string' && /\.(png|jpe?g|webp|svg)$/i.test(what)) { const im = s.img(what); im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block'; parent.appendChild(im); return; }
  const el = s.$(what); if (!el) { s.fail(`layer "${what}" matches nothing`); return; } const b = box(s, el); parent.appendChild(el); place(el, { x: b.x - X, y: b.y - Y });
}

/** Give each wish [centre, height] its own place in a column, as near to the wish as it can be, without overlap. Returns centres in the same order. */
export function spread(wish, lo, hi, gap) {
  const o = wish.map(([c, h], i) => ({ c, h, i })).sort((a, b) => a.c - b.c); let y = lo;
  for (const q of o) { q.y = Math.max(q.c, y + q.h / 2); y = q.y + q.h / 2 + gap; }
  let top = hi; for (const q of [...o].reverse()) { q.y = Math.min(q.y, top - q.h / 2); top = q.y - q.h / 2 - gap; }
  const out = []; for (const q of o) out[q.i] = q.y; return out;
}
