// Hand-made marks drawn over the frame: highlighter, underline, circle, box, strike, bracket, arrow, tick, cross.
// Strokes are real brush outlines (perfect-freehand) that grow along their path, not a dash-offset trick,
// so they taper and wobble like a pen.
import { getStroke } from 'freehand';
import { svg, ink, box, col, noise, clamp, lerp } from './core.js';

const outline = pts => { if (!pts.length) return ''; let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}Q`; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, e] = pts[(i + 1) % pts.length]; d += `${a.toFixed(1)},${b.toFixed(1)} ${((a + c) / 2).toFixed(1)},${((b + e) / 2).toFixed(1)} `; } return d + 'Z'; };

/** Draw a list of points as a brush stroke between two times. Returns the path element. */
export function stroke(s, pts, at, { dur = 0.6, color = 'accent', size = 10, taper = true, under = false, opacity = 1, blend, parent, ease = 'power1.inOut', sfx, z } = {}) {
  const t0 = s.at(at), path = svg('path', { fill: col(color), opacity }, parent || ink(s, { under })); if (blend) path.style.mixBlendMode = blend; path.style.fill = col(color);
  const v = { p: 0 }; s.tl.fromTo(v, { p: 0 }, { p: 1, duration: dur, ease }, t0); let last = -1;
  s.onFrame(() => {
    if (v.p === last) return; last = v.p; const n = v.p * (pts.length - 1), k = Math.floor(n), part = pts.slice(0, k + 1);
    if (k < pts.length - 1 && v.p > 0) { const a = pts[k], b = pts[k + 1], f = n - k; part.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0.5]); }
    path.setAttribute('d', v.p <= 0 ? '' : outline(getStroke(part, { size, thinning: 0.35, smoothing: 0.6, streamline: 0.2, simulatePressure: true, start: { taper: taper ? size * 1.2 : 0 }, end: { taper: taper && v.p < 1 ? 0 : taper ? size * 1.6 : 0 }, last: v.p >= 1 })));
  });
  if (sfx) s.sfx(sfx, t0 + dur * 0.4); path.end = t0 + dur; return path;
}

const jitter = (pts, amp, seed) => pts.map(([x, y], i) => [x + (noise(i, seed) - 0.5) * amp, y + (noise(i, seed + 9) - 0.5) * amp]);
const line = (a, b, n = 14, bow = 0) => Array.from({ length: n + 1 }, (_, i) => { const p = i / n; return [lerp(a[0], b[0], p), lerp(a[1], b[1], p) + Math.sin(p * Math.PI) * bow]; });

/** Mark an element. kind: highlight, underline, double, circle, box, strike, bracket, tick, cross. target: selector, element or {x,y,w,h}. */
export function mark(s, target, at, { kind = 'underline', color, dur, size, pad = 10, seed, sfx = 'marker', opacity } = {}) {
  const b = box(s, target), sd = seed ?? Math.round(b.x + b.y); color ??= { highlight: 'hl', tick: 'good', cross: 'bad', strike: 'bad' }[kind] || 'accent';
  const o = { color, sfx };
  if (kind === 'highlight') {                      // one bar per line of text, slightly uneven, multiplied over the ink
    const rows = b.rects.length ? b.rects : [b], total = rows.reduce((q, r) => q + r.w, 0); let t = s.at(at); const D = dur ?? clamp(total / 1500, 0.35, 1.4);
    return rows.map((r, i) => {
      const d = D * r.w / total, y = r.y + r.h * 0.54, H = r.h * 0.62; const top = [], bot = [], n = Math.max(6, Math.round(r.w / 60));
      for (let k = 0; k <= n; k++) { const X = r.x - pad + (r.w + 2 * pad) * k / n; top.push([X, y - H / 2 + (noise(k, sd + i) - 0.5) * 5]); bot.push([X + (noise(k, sd + 3) - 0.5) * 6, y + H / 2 + (noise(k, sd + i + 5) - 0.5) * 5]); }
      const p = svg('path', { d: 'M' + [...top, ...bot.reverse()].map(q => q.map(v => v.toFixed(1)).join(',')).join('L') + 'Z' }, ink(s, { multiply: true })); p.style.fill = col(color); p.style.opacity = opacity ?? 1;
      s.tl.fromTo(p, { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% -2% -20% 0%)', duration: d, ease: 'power1.inOut' }, t); if (sfx && i === 0) s.sfx(sfx, t + 0.05); t += d * 0.92; return p;
    });
  }
  const X0 = b.x - pad, X1 = b.x + b.w + pad, Y0 = b.y - pad, Y1 = b.y + b.h + pad;
  if (kind === 'underline') return stroke(s, jitter(line([X0, b.y + b.h + pad * 0.3], [X1, b.y + b.h + pad * 0.1], 18, 5), 3, sd), at, { dur: dur ?? 0.45, size: size ?? 11, ...o });
  if (kind === 'double') { const y = b.y + b.h + pad * 0.3; stroke(s, jitter(line([X0, y], [X1, y - 3], 16, 4), 3, sd), at, { dur: 0.34, size: size ?? 9, ...o }); return stroke(s, jitter(line([X1 - 14, y + 16], [X0 + 20, y + 19], 16, 3), 3, sd + 4), s.at(at) + 0.36, { dur: 0.32, size: size ?? 9, ...o, sfx: null }); }
  if (kind === 'strike') return stroke(s, jitter(line([X0, b.cy + 6], [X1, b.cy - 8], 14, -4), 4, sd), at, { dur: dur ?? 0.3, size: size ?? 14, ...o });
  if (kind === 'circle') {
    const rx = b.w / 2 + pad * 2.4, ry = b.h / 2 + pad * 1.9, n = 46, pts = []; for (let i = 0; i <= n; i++) { const a = -2.3 + (i / n) * Math.PI * 2.16, k = 1 + 0.045 * Math.sin(a * 2 + sd) - 0.05 * (i / n); pts.push([b.cx + Math.cos(a) * rx * k, b.cy + Math.sin(a) * ry * k]); }
    return stroke(s, pts, at, { dur: dur ?? 0.7, size: size ?? 11, ...o });
  }
  if (kind === 'box') { const pts = [...line([X0, Y0 + 4], [X1, Y0], 12), ...line([X1, Y0], [X1 - 3, Y1], 8), ...line([X1 - 3, Y1], [X0 + 2, Y1 - 3], 12), ...line([X0 + 2, Y1 - 3], [X0 - 1, Y0 - 6], 8)]; return stroke(s, jitter(pts, 3, sd), at, { dur: dur ?? 0.8, size: size ?? 9, ...o }); }
  if (kind === 'bracket') { const x = X0 - 6, w = 26; return stroke(s, jitter([...line([x + w, Y0], [x, Y0 + 4], 4), ...line([x, Y0 + 4], [x, Y1 - 4], 12), ...line([x, Y1 - 4], [x + w, Y1], 4)], 2.5, sd), at, { dur: dur ?? 0.55, size: size ?? 10, ...o }); }
  if (kind === 'tick') { const k = Math.min(b.w, b.h), x = b.cx, y = b.cy; return stroke(s, jitter([...line([x - k * 0.42, y + k * 0.04], [x - k * 0.1, y + k * 0.36], 6), ...line([x - k * 0.1, y + k * 0.36], [x + k * 0.5, y - k * 0.42], 10)], 2, sd), at, { dur: dur ?? 0.32, size: size ?? 14, ...o }); }
  if (kind === 'cross') { const k = Math.min(b.w, b.h) * 0.42, x = b.cx, y = b.cy; stroke(s, jitter(line([x - k, y - k], [x + k, y + k], 8), 3, sd), at, { dur: 0.18, size: size ?? 14, ...o }); return stroke(s, jitter(line([x + k, y - k], [x - k, y + k], 8), 3, sd + 2), s.at(at) + 0.2, { dur: 0.18, size: size ?? 14, ...o, sfx: null }); }
  throw new Error('unknown mark ' + kind);
}

/** Curved arrow from one thing to another. from/to: selector, element, or [x, y]. bend: sideways bow as a share of length. */
export function arrow(s, from, to, at, { dur = 0.55, color = 'ink', size = 8, bend = 0.18, gap = 18, head = 30, sfx = 'marker', side } = {}) {
  const pt = q => Array.isArray(q) ? { cx: q[0], cy: q[1], w: 0, h: 0 } : box(s, q); const A = pt(from), B = pt(to);
  const edge = (P, Q) => { const dx = Q.cx - P.cx, dy = Q.cy - P.cy, L = Math.hypot(dx, dy) || 1; if (!P.w) return [P.cx, P.cy]; const k = Math.min((P.w / 2 + gap) / Math.max(1e-6, Math.abs(dx)), (P.h / 2 + gap) / Math.max(1e-6, Math.abs(dy))); return [P.cx + dx * Math.min(k, 0.9), P.cy + dy * Math.min(k, 0.9)]; };
  const a = edge(A, B), b = edge(B, A), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), c = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend];
  const pts = Array.from({ length: 25 }, (_, i) => { const p = i / 24, q = 1 - p; return [q * q * a[0] + 2 * q * p * c[0] + p * p * b[0], q * q * a[1] + 2 * q * p * c[1] + p * p * b[1]]; });
  stroke(s, jitter(pts, 2, Math.round(L)), at, { dur, color, size, sfx }); const ang = Math.atan2(b[1] - c[1], b[0] - c[0]), t = s.at(at) + dur * 0.86;
  for (const [i, d] of [0.52, -0.52].entries()) stroke(s, line([b[0], b[1]], [b[0] - Math.cos(ang + d) * head, b[1] - Math.sin(ang + d) * head], 6), t + i * 0.07, { dur: 0.13, color, size });
  return { start: a, end: b, done: t + 0.2 };
}

/** A short label with a leader line to the thing it explains. */
export function callout(s, target, html, at, { side = 'right', dist = 90, cls = 't-small', color = 'ink', w = 420, dy = 0, dx = 0, dot = true } = {}) {
  const b = box(s, target), t = s.at(at), p = { right: [b.x + b.w + 12, b.cy], left: [b.x - 12, b.cy], up: [b.cx, b.y - 12], down: [b.cx, b.y + b.h + 12] }[side], v = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] }[side], q = [p[0] + v[0] * dist + dx, p[1] + v[1] * dist + dy];
  const el = document.createElement('div'); el.className = 'callout ' + cls; el.innerHTML = html; el.style.cssText = `position:absolute;width:${w}px;color:${col(color)};z-index:41`; s.world.appendChild(el);
  const put = { right: () => [q[0] + 16, q[1] - el.offsetHeight / 2], left: () => [q[0] - 16 - w, q[1] - el.offsetHeight / 2], up: () => [q[0] - w / 2, q[1] - 12 - el.offsetHeight], down: () => [q[0] - w / 2, q[1] + 12] }[side](); el.style.left = put[0] + 'px'; el.style.top = put[1] + 'px'; el.style.textAlign = side === 'left' ? 'right' : side === 'right' ? 'left' : 'center';
  const L = svg('path', { d: `M${p[0]},${p[1]}L${q[0]},${q[1]}`, fill: 'none', 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': 1 }, ink(s)); L.style.stroke = col(color);
  if (dot) { const d = svg('circle', { cx: p[0], cy: p[1], r: 8 }, ink(s)); d.style.fill = col(color); s.tl.from(d, { scale: 0, transformOrigin: 'center', duration: 0.3, ease: 'snap' }, t); }
  s.tl.fromTo(L, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, ease: 'std', autoRound: false }, t + 0.05).from(el, { opacity: 0, x: -v[0] * 18, y: -v[1] * 18, duration: 0.4 }, t + 0.24); return el;
}
