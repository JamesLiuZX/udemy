// Charts for video: drawn from data, every value readable without a hover, and able to move.
// The usual story move is a change of scale or a change of focus, so domains, draw progress and
// emphasis are all tweenable: c.domain({y:[0,100]}, 'spoken phrase'), c.focus('A', 'spoken phrase').
//
// House rules (dataviz method): one axis; solid hairline grid; series colours --c1..--c4 in fixed
// order; text in ink colours, never in the series colour; label ends and extremes, not every point.
import * as d3 from 'd3';
import { svg, place, col, clamp, lerp, reactive, fmt } from './core.js';

const T = (parent, str, a = {}, st = {}) => { const e = svg('text', a, parent); e.textContent = str; Object.assign(e.style, { fill: 'var(--ink-2)', fontFamily: 'var(--f-body)', fontSize: '30px', fontWeight: 550, fontVariantNumeric: 'tabular-nums', ...st }); return e; };
const parseX = v => (typeof v === 'string' ? +d3.isoParse(v.length === 4 ? v + '-01-01' : v) : v instanceof Date ? +v : v);

function frame(s, { x = 160, y = 200, w = 1600, h = 700, title, sub, parent, cls = '' } = {}) {
  const el = document.createElement('div'); el.className = 'chart ' + cls; place(el, { x, y, w, h }); (parent || s.world).appendChild(el);
  const head = document.createElement('div'); head.className = 'chart-head'; el.appendChild(head);
  if (title) head.insertAdjacentHTML('beforeend', `<div class="t-h3 chart-title">${title}</div>`); if (sub) head.insertAdjacentHTML('beforeend', `<div class="t-small chart-sub">${sub}</div>`);
  const hh = title || sub ? head.offsetHeight + 34 : 0, root = svg('svg', { width: w, height: h - hh, viewBox: `0 0 ${w} ${h - hh}` }, el); root.style.marginTop = hh ? '34px' : 0;
  return { el, head, root, w, h: h - hh };
}

/** Line or area chart.
 *  series: [{ id, label, data: [[x, y], ...], color: 'c1', area: false, width: 7, end: 'text shown at the line end' }]
 *  x: { domain, ticks: [..] | n, fmt }, y: { domain, ticks, fmt, side: 'left' }  */
export function lineChart(s, { series, x: X = {}, y: Y = {}, at = 0.2, margin = {}, curve = 'mono', labels = true, axis = true, ...pos }) {
  const f = frame(s, pos), m = { t: 26, r: labels ? 270 : 40, b: 64, l: 128, ...margin }, iw = f.w - m.l - m.r, ih = f.h - m.t - m.b;
  const S = series.map((q, i) => ({ color: `c${i + 1}`, width: 7, ...q, data: q.data.map(([a, b]) => [parseX(a), b]) })), all = S.flatMap(q => q.data), time = typeof series[0].data[0][0] === 'string';
  const st = { x0: 0, x1: 0, y0: 0, y1: 0, axis: 0, marks: {}, bands: {}, refs: {} }, dx = X.domain ? X.domain.map(parseX) : d3.extent(all, d => d[0]), dy = Y.domain || [Math.min(0, d3.min(all, d => d[1])), d3.max(all, d => d[1]) * 1.08];
  [st.x0, st.x1] = dx; [st.y0, st.y1] = dy; for (const q of S) st[q.id] = { p: 0, a: 1 };
  const g = svg('g', { transform: `translate(${m.l},${m.t})` }, f.root), gGrid = svg('g', {}, g), gBand = svg('g', {}, g), id = 'cp' + Math.random().toString(36).slice(2, 8);
  const cp = svg('clipPath', { id }, svg('defs', {}, f.root)); svg('rect', { x: -6, y: -40, width: iw + 12, height: ih + 80 }, cp); const gLine = svg('g', { 'clip-path': `url(#${id})` }, g), gTop = svg('g', {}, g), gAx = svg('g', {}, g);
  const fy = Y.fmt || fmt.short, fx = X.fmt || (time ? v => d3.utcFormat('%Y')(new Date(v)) : v => String(v)); const extra = { marks: [], bands: [], refs: [] };
  const paths = Object.fromEntries(S.map(q => { const a = q.area && svg('path', {}, gLine), l = svg('path', { fill: 'none', 'stroke-width': q.width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, gLine); l.style.stroke = col(q.color); if (a) { a.style.fill = col(q.color); a.style.opacity = 0.13; }
    const dot = svg('circle', { r: q.width * 1.7, 'stroke-width': 5 }, gTop); dot.style.fill = col(q.color); dot.style.stroke = 'var(--bg)'; const lab = svg('g', {}, gTop); return [q.id, { a, l, dot, lab }]; }));
  const gen = { mono: d3.curveMonotoneX, linear: d3.curveLinear, step: d3.curveStepAfter }[curve];
  const upto = (data, xe) => { const out = []; for (let i = 0; i < data.length; i++) { if (data[i][0] <= xe) out.push(data[i]); else { const a = data[i - 1]; if (a) { const k = (xe - a[0]) / (data[i][0] - a[0]); out.push([xe, lerp(a[1], data[i][1], k)]); } break; } } return out; };
  const R = reactive(s, st, () => {
    const sx = d3.scaleLinear([st.x0, st.x1], [0, iw]), sy = d3.scaleLinear([st.y0, st.y1], [ih, 0]); c.sx = sx; c.sy = sy;
    gGrid.replaceChildren(); gAx.replaceChildren();
    if (axis) {
      const ty = Array.isArray(Y.ticks) ? Y.ticks : sy.ticks(Y.ticks || 4), tx = Array.isArray(X.ticks) ? X.ticks.map(parseX) : time ? d3.scaleUtc([new Date(st.x0), new Date(st.x1)], [0, iw]).ticks(X.ticks || 6).map(Number) : sx.ticks(X.ticks || 6);
      for (const v of ty) { const yy = sy(v); if (yy < -2 || yy > ih + 2) continue; const L = svg('line', { x1: 0, x2: iw * st.axis, y1: yy, y2: yy, 'stroke-width': v === 0 ? 3 : 2 }, gGrid); L.style.stroke = v === 0 ? 'var(--ink-3)' : 'var(--line)'; T(gGrid, fy(v), { x: -22, y: yy + 10, 'text-anchor': 'end', opacity: st.axis }); }
      for (const v of tx) { const xx = sx(v); if (xx < -4 || xx > iw + 4) continue; T(gAx, fx(v), { x: xx, y: ih + 50, 'text-anchor': 'middle', opacity: st.axis }); }
    }
    const ends = [];
    for (const q of S) {
      const o = st[q.id], P = paths[q.id], xe = lerp(q.data[0][0], q.data.at(-1)[0], o.p), pts = o.p > 0 ? upto(q.data, xe) : [];
      const line = d3.line(d => sx(d[0]), d => sy(d[1])).curve(gen); P.l.setAttribute('d', pts.length > 1 ? line(pts) : ''); P.l.style.opacity = o.a; if (P.a) { P.a.setAttribute('d', pts.length > 1 ? d3.area(d => sx(d[0]), sy(Math.max(0, st.y0)), d => sy(d[1])).curve(gen)(pts) : ''); P.a.style.opacity = 0.13 * o.a; }
      const e = pts.at(-1), vis = e && o.p > 0.004; P.dot.style.display = vis ? '' : 'none'; P.lab.style.display = vis && labels ? '' : 'none'; if (!vis) continue; const X1 = sx(e[0]), Y1 = sy(e[1]); P.dot.setAttribute('cx', X1); P.dot.setAttribute('cy', Y1); P.dot.style.opacity = o.a; ends.push({ q, o, P, X1, Y1, v: e[1] });
    }
    // end labels: keep 40 px apart, in order
    ends.sort((a, b) => a.Y1 - b.Y1); let prev = -1e9; for (const e of ends) { e.ly = Math.max(e.Y1, prev + (e.q.end === false ? 0 : 78)); prev = e.ly; }
    for (const e of ends) { if (!labels) continue; e.P.lab.replaceChildren(); if (e.q.end === false) continue; const gl = e.P.lab; gl.setAttribute('transform', `translate(${e.X1 + 28},${e.ly})`); gl.style.opacity = 0.25 + 0.75 * e.o.a; T(gl, typeof e.q.end === 'function' ? e.q.end(e.v) : (e.q.fmt || fy)(e.v), { x: 0, y: e.q.label ? 4 : 13 }, { fill: 'var(--ink)', fontSize: '42px', fontWeight: 700, fontFamily: 'var(--f-num)' }); if (e.q.label) T(gl, e.q.label, { x: 0, y: 38 }, { fontSize: '28px' }); }
    for (const b of extra.bands) { const o = st.bands[b.k]; const a = sx(b.x0), z = sx(b.x1); b.r.setAttribute('x', a); b.r.setAttribute('width', Math.max(0, z - a)); b.r.setAttribute('height', ih * o.p); b.g.style.opacity = o.a; if (b.t) { b.t.setAttribute('x', (a + z) / 2); b.t.style.opacity = o.p; } }
    for (const r of extra.refs) { const o = st.refs[r.k], yy = sy(r.v); r.l.setAttribute('x2', iw * o.p); r.l.setAttribute('y1', yy); r.l.setAttribute('y2', yy); r.t.setAttribute('x', iw * o.p - 8); r.t.setAttribute('y', yy - 16); r.t.style.opacity = o.p; }
    for (const p of extra.marks) { const o = st.marks[p.k], q = S.find(z => z.id === p.id), pt = upto(q.data, p.x).at(-1), a = sx(p.x), b = sy(pt[1]); p.g.setAttribute('transform', `translate(${a},${b})`); p.g.style.opacity = clamp(o.p * 3); p.c.setAttribute('r', 15 * o.p); p.ln.setAttribute('y2', p.dy * o.p); }
  });
  const c = { ...f, series: S, state: st, iw, ih, m, R,
    axes: (t = at, d = 0.7) => { s.tl.to(st, { axis: 1, duration: d, ease: 'std' }, s.at(t)); return c; },
    draw: (sid, t = at, d = 1.6, e = 'power2.inOut') => { for (const k of [].concat(sid ?? S.map(q => q.id))) s.tl.to(st[k], { p: 1, duration: d, ease: e }, s.at(t)); return c; },
    drawTo: (sid, xv, t, d = 1.2, e = 'power2.inOut') => { const q = S.find(z => z.id === sid), a = q.data[0][0], b = q.data.at(-1)[0]; s.tl.to(st[sid], { p: (parseX(xv) - a) / (b - a), duration: d, ease: e }, s.at(t)); return c; },
    domain: ({ x: dx2, y: dy2 }, t, d = 1.4, e = 'inout') => { const to = {}; if (dx2) [to.x0, to.x1] = dx2.map(parseX); if (dy2) [to.y0, to.y1] = dy2; s.tl.to(st, { ...to, duration: d, ease: e }, s.at(t)); return c; },
    focus: (ids, t, d = 0.5) => { const keep = ids && [].concat(ids); for (const q of S) s.tl.to(st[q.id], { a: !keep || keep.includes(q.id) ? 1 : 0.18, duration: d, ease: 'none' }, s.at(t)); return c; },
    /** Label a point: a ring on the line and a short text above (dy < 0) or below it. */
    point: (sid, xv, html, t, { dy = -120, anchor = 'middle' } = {}) => { const k = 'm' + extra.marks.length, gg = svg('g', {}, gTop); st.marks[k] = { p: 0 }; const ln = svg('line', { x1: 0, x2: 0, y1: 0, y2: 0, 'stroke-width': 3 }, gg); ln.style.stroke = 'var(--ink-2)'; const ci = svg('circle', { r: 0, 'stroke-width': 5 }, gg); ci.style.fill = 'var(--bg)'; ci.style.stroke = 'var(--ink)';
      const rows = String(html).split('|'); rows.forEach((r, i) => T(gg, r, { x: 0, y: dy < 0 ? dy - 14 - (rows.length - 1 - i) * 40 : dy + 40 + i * 40, 'text-anchor': anchor }, { fill: 'var(--ink)', fontSize: '32px', fontWeight: i ? 500 : 700 })); extra.marks.push({ k, id: sid, x: parseX(xv), g: gg, c: ci, ln, dy }); s.tl.to(st.marks[k], { p: 1, duration: 0.5, ease: 'std' }, s.at(t)); s.sfx('pop', s.at(t) + 0.1, { gain: -4 }); return c; },
    band: (x0, x1, label, t, { color = 'accent', opacity = 0.14 } = {}) => { const k = 'b' + extra.bands.length, gg = svg('g', {}, gBand), r = svg('rect', { y: 0 }, gg); r.style.fill = col(color); r.style.opacity = opacity; st.bands[k] = { p: 0, a: 1 }; const tx = label && T(gg, label, { y: 34, 'text-anchor': 'middle' }, { fill: 'var(--ink)', fontSize: '30px', fontWeight: 650 }); extra.bands.push({ k, x0: parseX(x0), x1: parseX(x1), g: gg, r, t: tx }); s.tl.to(st.bands[k], { p: 1, duration: 0.7, ease: 'std' }, s.at(t)); return c; },
    ref: (v, label, t) => { const k = 'r' + extra.refs.length, l = svg('line', { x1: 0, x2: 0, 'stroke-width': 4, 'stroke-dasharray': '16 11' }, gTop); l.style.stroke = 'var(--ink-2)'; st.refs[k] = { p: 0 }; extra.refs.push({ k, v, l, t: T(gTop, label, { 'text-anchor': 'end' }, { fill: 'var(--ink)', fontWeight: 650 }) }); s.tl.to(st.refs[k], { p: 1, duration: 0.8, ease: 'std' }, s.at(t)); return c; },
    /** Frame coordinates of a data value, for arrows and callouts. */
    xy: (xv, yv) => { const sx = d3.scaleLinear(dx, [0, iw]), sy = d3.scaleLinear(dy, [ih, 0]); return [pos.x + m.l + sx(parseX(xv)), pos.y + (pos.h - f.h) + m.t + sy(yv)]; } };
  c.axes(at); return c;
}

/** Ranked bars. data: [{ id, label, value, color, note }]. dir: 'h' (default) or 'v'. Values sit at the bar end. */
export function barChart(s, { data, dir = 'h', at = 0.2, stagger = 0.09, dur = 0.9, format = fmt.short, max, thickness, labelW = 380, gap = 0.42, sfx = 'tick', ...pos }) {
  const f = frame(s, pos), D = data.map(d => ({ color: 'c1', ...d })), st = { max: max ?? d3.max(D, d => d.value) }; D.forEach((d, i) => { st[d.id ?? i] = { p: 0, a: 1, v: d.value, i }; });
  const n = D.length, horiz = dir === 'h', slot = (horiz ? f.h : f.w) / n, th = Math.min(thickness ?? 84, slot * (1 - gap)), base = f.h - 70, g = svg('g', {}, f.root);
  const nodes = D.map(d => { const gg = svg('g', {}, g), bar = svg('path', {}, gg); bar.style.fill = col(d.color); const lab = T(gg, d.label, {}, { fill: 'var(--ink)', fontSize: horiz ? '36px' : '32px', fontWeight: 600 }), val = T(gg, '', {}, { fill: 'var(--ink)', fontSize: horiz ? '42px' : '40px', fontWeight: 700, fontFamily: 'var(--f-num)' }), note = d.note && T(gg, d.note, {}, { fontSize: '28px' }); return { gg, bar, lab, val, note }; });
  const ax = svg('line', horiz ? { x1: labelW, x2: labelW, y1: 0, y2: f.h, 'stroke-width': 3 } : { x1: 0, x2: f.w, y1: base, y2: base, 'stroke-width': 3 }, g); ax.style.stroke = 'var(--ink-3)';
  const R = reactive(s, st, () => D.forEach((d, i) => {
    const o = st[d.id ?? i], N = nodes[i], r = 8, len = Math.max(0, (o.v / st.max) * (horiz ? f.w - labelW - 210 : base - 70) * o.p); N.gg.style.opacity = o.a;
    if (horiz) { const y = o.i * slot + (slot - th) / 2, x = labelW, q = Math.min(r, len); N.bar.setAttribute('d', len > 0.5 ? `M${x},${y}h${len - q}a${q},${q} 0 0 1 ${q},${q}v${th - 2 * q}a${q},${q} 0 0 1 ${-q},${q}h${-(len - q)}Z` : ''); N.lab.setAttribute('x', labelW - 26); N.lab.setAttribute('y', y + th / 2 + 12); N.lab.setAttribute('text-anchor', 'end'); N.lab.style.opacity = clamp(o.p * 5); N.val.setAttribute('x', x + len + 20); N.val.setAttribute('y', y + th / 2 + 14); N.val.style.opacity = clamp(o.p * 4); if (N.note) { N.note.setAttribute('x', labelW - 26); N.note.setAttribute('y', y + th / 2 + 46); N.note.setAttribute('text-anchor', 'end'); N.note.style.opacity = clamp(o.p * 5); } }
    else { const x = o.i * slot + (slot - th) / 2, q = Math.min(r, len); N.bar.setAttribute('d', len > 0.5 ? `M${x},${base}v${-(len - q)}a${q},${q} 0 0 1 ${q},${-q}h${th - 2 * q}a${q},${q} 0 0 1 ${q},${q}v${len - q}Z` : ''); N.lab.setAttribute('x', x + th / 2); N.lab.setAttribute('y', base + 48); N.lab.setAttribute('text-anchor', 'middle'); N.lab.style.opacity = clamp(o.p * 5); N.val.setAttribute('x', x + th / 2); N.val.setAttribute('y', base - len - 20); N.val.setAttribute('text-anchor', 'middle'); N.val.style.opacity = clamp(o.p * 4); }
    N.val.textContent = format(o.v * Math.min(1, o.p));
  }));
  const c = { ...f, state: st, R,
    grow: (t = at, only) => { const list = only ? [].concat(only) : D.map((d, i) => d.id ?? i); list.forEach((k, j) => { s.tl.to(st[k], { p: 1, duration: dur, ease: 'std' }, s.at(t) + j * stagger); if (sfx) s.sfx(sfx, s.at(t) + j * stagger + 0.12, { gain: -3, rate: 1 + j * 0.05 }); }); return c; },
    focus: (ids, t, d = 0.4) => { const keep = ids && [].concat(ids); D.forEach((q, i) => { const k = q.id ?? i; s.tl.to(st[k], { a: !keep || keep.includes(k) ? 1 : 0.22, duration: d, ease: 'none' }, s.at(t)); }); return c; },
    value: (id, v, t, d = 1) => { s.tl.to(st[id], { v, duration: d, ease: 'std' }, s.at(t)); return c; },
    scale: (mx, t, d = 1.2) => { s.tl.to(st, { max: mx, duration: d, ease: 'inout' }, s.at(t)); return c; },
    order: (ids, t, d = 0.9) => { ids.forEach((k, i) => s.tl.to(st[k], { i, duration: d, ease: 'inout' }, s.at(t))); return c; },
    bar: id => nodes[D.findIndex((d, i) => (d.id ?? i) === id)].bar };
  return c;
}

/** One square per unit: makes a ratio or a crowd countable. fill(k, t, {color}) colours the next k cells. */
export function units(s, { n = 100, cols = 10, size = 52, gap = 12, x = 200, y = 200, color = 'line', shape = 'square', radius = 8, icon, parent, at = 0.2, sfx = 'data', enter = true } = {}) {
  const W = cols * (size + gap) - gap, H = Math.ceil(n / cols) * (size + gap) - gap, root = svg('svg', { width: W, height: H }, (() => { const d = place(document.createElement('div'), { x, y, w: W, h: H }); (parent || s.world).appendChild(d); root0 = d; return d; })()), cells = []; let filled = 0;
  for (let i = 0; i < n; i++) { const cx = (i % cols) * (size + gap), cy = Math.floor(i / cols) * (size + gap); const e = icon ? svg('path', { d: icon.d, transform: `translate(${cx},${cy}) scale(${size / (icon.size || 256)})` }, root) : shape === 'dot' ? svg('circle', { cx: cx + size / 2, cy: cy + size / 2, r: size / 2 }, root) : svg('rect', { x: cx, y: cy, width: size, height: size, rx: radius }, root); e.style.fill = col(color); cells.push(e); }
  if (enter) s.tl.from(cells, { opacity: 0, duration: 0.25, stagger: { amount: 0.6 }, ease: 'none' }, s.at(at));
  const c = { el: root0, cells, w: W, h: H, fill: (k, t, { color: cc = 'accent', dur = 0.9, from, order } = {}) => { const a = from ?? filled, part = order ? order.slice(a, a + k).map(i => cells[i]) : cells.slice(a, a + k); filled = a + k; const st = dur / Math.max(1, part.length); s.tl.to(part, { fill: resolve(col(cc)), duration: 0.18, stagger: st, ease: 'none' }, s.at(t)); if (sfx) for (let i = 0; i < Math.min(16, k); i++) s.sfx(sfx, s.at(t) + (i / Math.min(16, k)) * dur, { gain: -3 }); return c; },
    dim: (list, t, o = 0.2) => { s.tl.to(list ? list.map(i => cells[i]) : cells, { opacity: o, duration: 0.4, ease: 'none' }, s.at(t)); return c; } };
  return c;
}
let root0; const resolve = v => { const d = document.createElement('i'); d.style.color = v; document.getElementById('stage').appendChild(d); const r = getComputedStyle(d).color; d.remove(); return r; };

/** One whole split into parts. parts: [{ id, label, value, color }]. The parts can be pulled apart one at a time. */
export function splitBar(s, { parts, x = 160, y = 460, w = 1600, h = 130, at = 0.3, dur = 1.1, format = fmt.pct(), gap = 6, labelSize = 34 } = {}) {
  const el = place(document.createElement('div'), { x, y, w, h: h + 120 }); s.world.appendChild(el); const total = parts.reduce((a, p) => a + p.value, 0), st = { p: 0 }; const rows = parts.map((p, i) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;top:0;height:${h}px;border-radius:10px;background:${col(p.color || 'c' + (i + 1))};overflow:visible`; const v = document.createElement('div'); v.className = 't-num'; v.style.cssText = `position:absolute;left:22px;top:0;line-height:${h}px;font-weight:750;font-size:${Math.min(58, h * 0.48)}px;color:${p.on || '#fff'};white-space:nowrap`; v.textContent = format(p.value); const l = document.createElement('div'); l.style.cssText = `position:absolute;left:4px;top:${h + 18}px;font-size:${labelSize}px;line-height:1.15;font-weight:600;color:var(--ink);white-space:nowrap`; l.innerHTML = p.label; d.append(v, l); el.appendChild(d); st['a' + i] = 1; st['y' + i] = 0; return { d, v, l }; });
  const R = reactive(s, st, () => { let cx = 0; parts.forEach((p, i) => { const full = (p.value / total) * w * st.p, r = rows[i]; r.d.style.left = cx + 'px'; r.d.style.width = Math.max(0, full - gap) + 'px'; r.d.style.opacity = st['a' + i]; r.d.style.transform = `translateY(${st['y' + i]}px)`; r.v.style.opacity = full > r.v.scrollWidth + 44 ? clamp((st.p - 0.6) * 4) : 0; r.l.style.opacity = clamp((st.p - 0.75) * 5); cx += full; }); });
  s.tl.to(st, { p: 1, duration: dur, ease: 'std' }, s.at(at)); const ix = id => parts.findIndex(p => p.id === id);
  return { el, state: st, R, focus: (ids, t) => { const k = [].concat(ids); parts.forEach((p, i) => s.tl.to(st, { ['a' + i]: k.includes(p.id) ? 1 : 0.22, duration: 0.4, ease: 'none' }, s.at(t))); }, lift: (id, t, dy = -26) => s.tl.to(st, { ['y' + ix(id)]: dy, duration: 0.5, ease: 'snap' }, s.at(t)), part: id => rows[ix(id)].d };
}

/** Horizontal timeline with a playhead. events: [{ t: '1968-06-12', label, note, up }]. go(t) moves the head and lights events it passes. */
export function timeline(s, { from, to, events = [], x = 140, y = 620, w = 1640, ticks, fx = v => d3.utcFormat('%Y')(new Date(v)), at = 0.2, color = 'accent' } = {}) {
  const el = place(document.createElement('div'), { x, y: y - 300, w, h: 600 }); s.world.appendChild(el); const g = svg('g', { transform: 'translate(0,300)' }, svg('svg', { width: w, height: 600 }, el)); const sx = d3.scaleLinear([parseX(from), parseX(to)], [0, w]), st = { p: 0, h: 0 };
  const base = svg('line', { x1: 0, y1: 0, y2: 0, 'stroke-width': 4 }, g); base.style.stroke = 'var(--ink-3)'; const run = svg('line', { x1: 0, y1: 0, y2: 0, 'stroke-width': 10, 'stroke-linecap': 'round' }, g); run.style.stroke = col(color); const tk = (ticks || sx.ticks(6)).map(v => { const X = sx(parseX(v)), gg = svg('g', { transform: `translate(${X},0)` }, g); const l = svg('line', { y1: 0, y2: 16, 'stroke-width': 3 }, gg); l.style.stroke = 'var(--ink-3)'; T(gg, fx(parseX(v)), { y: 56, 'text-anchor': 'middle' }); return gg; });
  const ev = events.map((e, i) => { const X = sx(parseX(e.t)), up = e.up ?? i % 2 === 0, len = e.len || 120, gg = svg('g', { transform: `translate(${X},0)` }, g), l = svg('line', { y1: 0, y2: up ? -len : len + 40, 'stroke-width': 3 }, gg); l.style.stroke = 'var(--ink-2)'; const d = svg('circle', { r: 15, 'stroke-width': 6 }, gg); d.style.fill = col(e.color || color); d.style.stroke = 'var(--bg)'; const tt = svg('g', { transform: `translate(0,${up ? -len - 24 : len + 82})` }, gg), rows = String(e.label).split('|'), an = e.anchor || 'middle'; rows.forEach((r, k) => T(tt, r, { y: up ? -(rows.length - 1 - k + (e.note ? 1 : 0)) * 44 : k * 44, 'text-anchor': an }, { fill: 'var(--ink)', fontSize: '36px', fontWeight: 700 })); if (e.note) T(tt, e.note, { y: up ? 0 : rows.length * 44, 'text-anchor': an }, { fontSize: '28px' }); st['e' + i] = 0; return { gg, l, d, tt, X, up, len }; });
  const head = svg('circle', { r: 13 }, g); head.style.fill = col(color);
  reactive(s, st, () => { base.setAttribute('x2', w * st.p); tk.forEach((k, i) => { k.style.opacity = clamp(st.p * tk.length - i); }); run.setAttribute('x2', st.h); head.setAttribute('cx', st.h); head.style.opacity = st.h > 0 ? 1 : 0; ev.forEach((e, i) => { const q = st['e' + i]; e.d.setAttribute('r', 15 * q); e.l.setAttribute('y2', (e.up ? -e.len : e.len + 40) * q); e.tt.style.opacity = clamp(q * 2 - 1); }); });
  s.tl.to(st, { p: 1, duration: 0.9, ease: 'std' }, s.at(at));
  const c = { el, state: st, x: v => x + sx(parseX(v)), show: (i, t) => { s.tl.to(st, { ['e' + i]: 1, duration: 0.5, ease: 'std' }, s.at(t)); s.sfx('pop', s.at(t) + 0.08, { gain: -5 }); return c; },
    go: (v, t, d = 1.2) => { const X = sx(parseX(v)), t0 = s.at(t); s.tl.to(st, { h: X, duration: d, ease: 'inout' }, t0); ev.forEach((e, i) => { if (!e.lit && e.X <= X + 1) { e.lit = true; c.show(i, t0 + d * 0.72); } }); return c; } };
  return c;
}
