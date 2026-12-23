// The master picture of the film: fifty accounts, one line each, drawn from the real flips in data.json. Values are percent since the start of the year.
import { clamp, lerp, rgb, text, svg, col } from 'kit';

const get = async f => (await fetch(new URL(f, import.meta.url))).json();
export const DATA = await get('./data.json'), DAYS = 252;
const walk = bits => { const a = new Float32Array(bits.length + 1); let v = 1; for (let i = 0; i < bits.length; i++) { v *= bits[i] === '1' || bits[i] === 1 ? 1.01 : 0.99; a[i + 1] = (v - 1) * 100; } return a; };
export const Y1 = DATA.flips.map(f => walk(f.slice(0, DAYS))), Y2 = DATA.flips.map(f => walk(f.slice(DAYS)));
export const mean = L => Float32Array.from(L[0], (_, d) => L.reduce((a, l) => a + l[d], 0) / L.length);
export const at = (l, d) => { d = clamp(d, 0, l.length - 1); const i = Math.floor(d), f = d - i; return f ? lerp(l[i], l[i + 1], f) : l[i]; };
/** The bigger run: 500 coins, year one. */
export const five = async () => { const q = await get('./assets/five-hundred.json'), b = Uint8Array.from(atob(q.bits), c => c.charCodeAt(0)), n = Math.ceil(q.days / 8); return { winner: q.winner, best: q.best, lines: Array.from({ length: q.coins }, (_, i) => walk(Array.from({ length: q.days }, (_, d) => (b[i * n + (d >> 3)] >> (7 - (d & 7))) & 1))) }; };

/** Lines that grow together. v can be tweened with f.to({ ... }, at, dur): d days drawn, a how strong the crowd is, up the lines above +20%, tint green above and red below, hot the picked one, m the average, melt everyone into the average.
 *  X(day) and Y(percent) give frame positions. levels: the hairlines, with their words. */
export function fan(s, { x, y, w, h, lo = -32, hi = 56, data = Y1, days = DAYS, hot = 30, levels = [[40, '+40%'], [20, '+20%'], [0, 'level'], [-20, '-20%']], parent = s.world, crowd = 'ink-3', width = 3, hotW = 10, dots = true, calm = 'c1', calmW = 12, sizes = 40, thick = 0 }) {
  const k = Math.min(2, window.devicePixelRatio || 1), pad = 24, cv = document.createElement('canvas'), X = d => x + d / days * w, Y = p => y + (hi - p) / (hi - lo) * h; cv.width = (w + 2 * pad) * k; cv.height = (h + 2 * pad) * k;
  const g = svg('svg', {}, parent); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' });
  const rules = levels.map(([p, t]) => { const l = svg('line', { x1: x, x2: x + w, y1: Y(p), y2: Y(p), stroke: col(p ? 'line' : 'ink-3'), 'stroke-width': p ? 2 : 3 }, g), q = t && text(s, t.replace('-', '−'), { x: x - 230, y: Y(p) - sizes * 0.62, w: 206, cls: 't-small t-num', align: 'right', parent, style: `font-size:${sizes}px;font-family:var(--f-body)` }); return [l, q]; });
  Object.assign(cv.style, { position: 'absolute', left: x - pad + 'px', top: y - pad + 'px', width: w + 2 * pad + 'px', height: h + 2 * pad + 'px' }); parent.appendChild(cv); const c = cv.getContext('2d');
  const three = c => String(rgb(c)).match(/[\d.]+/g).slice(0, 3).map(Number), C = { crowd: three(crowd), hot: three('accent'), good: three('good'), bad: three('bad'), calm: three(calm) }, v = { d: 0, a: 0.5, up: 0, tint: 0, hot: 0, hotA: 1, m: 0, melt: 0, dots: 0 }, M = mean(data), last = data.map(l => l[days] ?? l[l.length - 1]);
  const one = (l, rgbv, a, W, q = 0) => {
    if (a <= 0.004) return; const n = Math.floor(v.d), S = i => [pad + i / days * w, pad + (hi - lerp(l[i], M[i], q)) / (hi - lo) * h]; c.beginPath(); c.moveTo(...S(0)); for (let i = 1; i <= n; i++) c.lineTo(...S(i));
    const f = v.d - n; if (f > 0 && n < days) { const p = S(n), r = S(n + 1); c.lineTo(lerp(p[0], r[0], f), lerp(p[1], r[1], f)); } c.strokeStyle = `rgba(${rgbv.join(',')},${a})`; c.lineWidth = W; c.stroke();
  };
  const mixed = (a, b, q) => a.map((z, i) => Math.round(lerp(z, b[i], q))); let sig = '';
  s.onFrame(() => {
    const now = Object.entries(v).filter(([q]) => q !== '_gsap').map(([, z]) => (+z).toFixed(3)).join(); if (now === sig) return; sig = now; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.lineJoin = 'round'; c.lineCap = 'round';
    data.forEach((l, i) => { if (i === hot) return; const up = last[i] > 20 ? v.up : 0, a = lerp(v.a, 0.95, up) * (1 - v.melt * 0.75); one(l, mixed(C.crowd, last[i] >= 0 ? C.good : C.bad, Math.max(v.tint, up)), a, lerp(width, hotW * 0.8, up), v.melt); });
    if (hot != null && data[hot]) one(data[hot], mixed(C.crowd, C.hot, v.hot), lerp(v.a, 1, v.hot) * v.hotA * (1 - v.melt), lerp(width, hotW, v.hot), v.melt);
    if (v.m > 0) one(M, C.calm, v.m, calmW);
    if (dots && v.dots > 0) data.forEach((l, i) => { const p = at(l, v.d); c.beginPath(); c.arc(pad + v.d / days * w, pad + (hi - p) / (hi - lo) * h, 7 * v.dots, 0, 7); c.fillStyle = `rgba(${(last[i] >= 0 ? C.good : C.bad).join(',')},1)`; c.fill(); });
  });
  const f = { v, X, Y, M, last, rules, cv, svg: g, at: (i, d = v.d) => [X(d), Y(at(data[i], d))], to: (o, t, dur = 0.6, ez = 'inout') => { s.tl.to(v, { ...o, duration: dur, ease: ez }, s.at(t)); return f; }, grow: (a, b, d = days) => { const t = s.at(a); s.tl.to(v, { d, duration: Math.max(0.05, s.at(b) - t), ease: 'none' }, t); return f; } };
  return f;
}
