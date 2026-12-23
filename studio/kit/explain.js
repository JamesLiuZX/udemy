// Mechanisms and arguments: a rule list that grows, before and after, a control panel, a cutaway, actors with motives,
// a slot whose occupant is replaced, an exploded stack, and a chain of pages that many people hold.
//
// Shared habits. Every method takes a time the way s.at() does: a spoken phrase, '#cue' or seconds. Lists count from 0.
// A moving value is a track (explain-base.js): it can be read at any time, past or future. So a component can ask where an
// actor will stand when a line is spoken, moves may be written in any order, and seeking backwards gives the same picture.
import { svg, place, col, box, ink, ease, clamp, lerp, noise } from './core.js';
import { stroke } from './marks.js';
import { div, attr, css, n1, mix, uid, track, layer, spread } from './explain-base.js';
import { figure } from './explain-cast.js';
export { cast, figure } from './explain-cast.js';
export { chain } from './explain-chain.js';

// ------------------------------------------------------------------ the rule list that grows
/** A fixed column of rules. Each new rule leaves the thing on the stage that proves it and lands in the list; older rules step back.
 *    const r = rules(s, { x: 1130, y: 150, w: 694, title: 'House rules' });
 *    r.add('Ask before money moves', 'rule one', { from: '#invoice' });
 *    r.focus(0, 'remember the first').strike(1, 'forget the second').all('that is the list', { x: 300, y: 200, scale: 1.4 });
 *  options: title, at: 0.2 (the heading), size: 56, gap: 26, num: true, color: 'accent', rest: 0.6 (older rules), parent, sfx: true
 *  add:     from: selector | element | {x, y, w, h} (left out: written in place), dur: 0.7, id: a name to use instead of the index
 *  focus, strike: an index from 0 or an id.  all: every rule at full strength; x, y, scale also move the column, for a recap. */
export function rules(s, { x, y, w, title = '', at = 0.2, size = 56, gap = 26, num = true, color = 'accent', rest = 0.6, parent, sfx = true } = {}) {
  const tall = s.H > s.W; x ??= tall ? 90 : 1130; y ??= tall ? 1060 : 150; w ??= tall ? s.W - 180 : 694;
  const el = div('rules' + (num ? '' : ' nonum'), title ? `<div class="rules-h">${title}</div>` : '', parent || s.world), bar = div('rules-bar', '', el), R = []; place(el, { x, y, w, z: 20 });
  el.style.fontSize = size + 'px'; el.style.setProperty('--gap', gap + 'px'); el.style.setProperty('--rc', col(color));
  if (y < s.H) s.after(() => { const over = Math.ceil(box(s, el).y + box(s, el).h - s.H); if (over > 0) s.fail(`rules: the list runs ${over} px out of the frame. Use fewer or shorter rules, or a smaller size`); });
  const tx = track(s, 0), ty = track(s, 0), k = track(s, 1), t1 = s.at(at); s.tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'move' }, t1); if (title) s.tl.fromTo(el.firstChild, { clipPath: 'inset(-20% 100% -30% -2%)' }, { clipPath: 'inset(-20% -4% -30% -2%)', duration: 0.45, ease: 'move' }, t1 + 0.12);
  s.onFrame(t => { css(el, 'transform', `translate(${n1(tx.at(t))}px,${n1(ty.at(t))}px) scale(${k.at(t).toFixed(4)})`); for (const r of R) { css(r.row, 'opacity', r.a.at(t).toFixed(3)); css(r.row, '--on', Math.round(r.on.at(t) * 100) + '%'); } });
  const get = i => { const r = R.find((q, j) => q.id === i || j === i); if (!r) s.fail(`rules: no rule "${i}". There are ${R.length}, counted from 0`); return r; };
  const fly = (r, from, t0, dur) => {                                       // a frame lifts off the proof, opens into the shape of the row and lets the words appear
    const S = box(s, typeof from === 'function' ? from() : from), D = box(s, r.row), P = 16, top = r === R[0] ? 0 : P, Q = { x: D.x - P, y: D.y - top, w: D.w + 2 * P, h: D.h + top + P }, src = div('rule-src', '', s.world), f = div('rule-fly' + (num ? '' : ' nonum'), '', s.world), copy = r.row.cloneNode(true), edge = div('rule-edge', '', r.row), E = ease('move');
    place(src, { x: S.x - 10, y: S.y - 10, w: S.w + 20, h: S.h + 20 }); f.style.fontSize = size + 'px'; f.style.setProperty('--gap', gap + 'px'); for (const e of [src, f]) e.style.setProperty('--rc', col(color)); f.appendChild(copy); place(copy, { x: P, y: top, w: D.w }); copy.style.margin = 0; copy.style.setProperty('--on', '100%'); edge.style.top = -top + 'px'; const bow = Math.min(90, Math.hypot(Q.x - S.x, Q.y - S.y) * 0.09) * (S.y > Q.y ? 1 : -1);      // from below it arrives from below, so it never crosses the older rules
    s.onFrame(t => {
      const p = clamp((t - t0) / dur), e = E(p), on = t >= t0 && p < 1; css(src, 'opacity', clamp((t - t0 + 0.14) / 0.12) * clamp(1 - (t - t0 - dur) / 0.3)); css(r.row, 'visibility', p < 1 ? 'hidden' : 'inherit'); css(edge, 'opacity', p < 1 ? 0 : clamp(1 - (t - t0 - dur - 0.1) / 0.35)); css(f, 'display', on ? 'block' : 'none'); if (!on) return;
      place(f, { x: n1(lerp(S.x - 10, Q.x, e)), y: n1(lerp(S.y - 10, Q.y, e) + Math.sin(Math.PI * e) * bow), w: n1(lerp(S.w + 20, Q.w, e)), h: n1(lerp(S.h + 20, Q.h, e)) }); css(f, '--fill', Math.round(clamp(e / 0.3) * 100) + '%'); css(copy, 'opacity', clamp((e - 0.3) / 0.35));
    });
    s.blur(t0 + 0.02, dur * 0.6);
  };
  const c = { el, rows: R,
    add: (html, at2, { from, id, dur = 0.7 } = {}) => {
      const row = div('rule', `<b>${R.length + 1}</b><div class="rule-t"><span>${html}</span></div>`, el), t0 = s.at(at2), end = t0 + (from ? dur : 0.45), r = { row, id: id ?? R.length, t0, end, a: track(s, 1), on: track(s, 1) };
      for (const q of R) { q.a.to(rest, t0, 0.2, 'out'); q.on.to(0, t0, 0.2, 'out'); } R.push(r);
      if (from) { s.after(() => fly(r, from, t0, dur)); if (sfx) s.sfx('swipe', t0 + 0.04, { gain: -6 }).sfx('tick', end - 0.02); }
      else { s.tl.fromTo(row, { clipPath: 'inset(-10% 100% -10% -2%)' }, { clipPath: 'inset(-10% -4% -10% -2%)', duration: 0.45, ease: 'move' }, t0); if (sfx) s.sfx('tick', t0 + 0.06); }
      return c; },
    focus: (i, at2) => { const r = get(i); for (const q of R) { q.a.to(q === r ? 1 : 0.4, at2, 0.25, 'out'); q.on.to(q === r ? 1 : 0, at2, 0.25, 'out'); } return c; },
    strike: (i, at2, { dur = 0.35 } = {}) => { const r = get(i), t0 = s.at(at2); if (!r) return c; const g = svg('svg', { class: 'rule-x' }, r.row);
      s.after(() => { const D = box(s, r.row), L = box(s, r.row.querySelector('span')).rects, all = L.reduce((a, q) => a + q.w, 0); let u = t0; L.forEach((q, i2) => { const d = dur * Math.max(0.5, L.length * q.w / all), a = q.x - D.x - 12, b = q.x - D.x + q.w + 14, m = q.y - D.y + q.h * 0.55; stroke(s, Array.from({ length: 13 }, (_, j) => [lerp(a, b, j / 12), m + 5 - 12 * j / 12 + (noise(j, i2 + 3) - 0.5) * 4]), u, { dur: d, size: size * 0.2, color: 'bad', parent: g, sfx: sfx && !i2 ? 'marker' : null }); u += d * 0.9; }); });
      r.a.to(rest, t0 + dur, 0.3, 'out'); r.on.to(0, t0 + dur, 0.3, 'out'); return c; },
    all: (at2, { x: X, y: Y, scale, dur = 0.8 } = {}) => { const t0 = s.at(at2); R.forEach((q, i) => { q.a.to(1, t0 + i * 0.08, 0.25, 'out'); q.on.to(1, t0 + i * 0.08, 0.25, 'out'); }); if (X !== undefined) tx.to(X - x, t0, dur); if (Y !== undefined) ty.to(Y - y, t0, dur); if (scale) k.to(scale, t0, dur); return c; } };
  return c;
}

// ------------------------------------------------------------------ before and after
/** Two layers with the same crop and the same scale, and one wipe between them.
 *    const b = beforeAfter(s, { x: 160, y: 170, w: 1600, h: 740, before: p => messy(p), after: '#tidy', labels: ['Monday', 'Friday'] });
 *    b.wipe(1, 'four facts', 0.9).wipe(0.5, 'side by side').wipe(0, 'go back');            // the number is the share of the frame that shows "after"
 *  layers:  a builder (parent) => ..., something already on the frame, a picture path, or markup. Positions inside are relative to the frame.
 *  options: from: 'right' | 'left' | 'up' | 'down' (the side "after" comes from), start: 0, labels: [..] | false, inside: labels in the corners
 *           instead of outside the frame (automatic when there is no room above), grip: true, frame: true (hairline), color: 'accent' (the label of "after"), parent, z, sfx: true */
export function beforeAfter(s, { x, y, w, h, before, after, labels = ['Before', 'After'], from = 'right', start = 0, inside, grip = true, frame = true, color = 'accent', parent, z = 4, sfx = true } = {}) {
  const tall = s.H > s.W; x ??= tall ? 60 : 160; w ??= s.W - 2 * x; y ??= tall ? 420 : 170; h ??= tall ? 1000 : 740; const V = from === 'up' || from === 'down', flip = from === 'left' || from === 'up', L = V ? h : w; inside ??= y < 96;
  const el = div('ba' + (frame ? ' ba-frame' : ''), '', parent || s.world), view = div('ba-view', '', el); place(el, { x, y, w, h, z }); el.style.setProperty('--rc', col(color));
  const [A, B] = [before, after].map(what => { const c = div('ba-side', '', view), i = div('ba-in', '', c); layer(s, i, what, x, y); return { c, i }; }), p = track(s, start), tags = [], tr = (e, v) => css(e, 'transform', V ? `translateY(${n1(v)}px)` : `translateX(${n1(v)}px)`);
  if (labels) labels.forEach((tx, i) => { const far = (i === 1) !== flip, e = div(`ba-tag ${i ? 'ba-new' : ''} ${inside ? 'in' : 'over'}`, tx, inside ? [A, B][i].i : el); if (V) { e.style.left = 0; e.style[far ? 'bottom' : 'top'] = inside ? 0 : 'auto'; if (!inside) e.style[far ? 'top' : 'bottom'] = 'calc(100% + 26px)'; } else { e.style[far ? 'right' : 'left'] = 0; if (inside) e.style.top = 0; } tags.push(e); });
  const line = div('ba-line' + (V ? ' v' : ''), grip ? '<svg viewBox="-40 -40 80 80" width="80" height="80"><circle r="35"/><path d="M-9 -13L-22 0L-9 13M9 -13L22 0L9 13"/></svg>' : '', el), bar = !inside && labels ? div('ba-bar' + (V ? ' v' : ''), '<i></i>', el) : null;
  s.onFrame(t => {
    const q = clamp(p.at(t)), E = L * (flip ? q : 1 - q), one = flip ? B : A, two = flip ? A : B, moving = q > 0.0005 && q < 0.9995;
    tr(one.c, E - L); tr(one.i, L - E); tr(two.c, E); tr(two.i, -E); for (const [o, gone] of [[A, q >= 0.9995], [B, q <= 0.0005]]) css(o.c, 'visibility', gone ? 'hidden' : 'inherit');
    view.dataset.lint = moving ? 'off' : '';                                 // while words are cut by the line the checker must not call that a fault
    css(line, V ? 'top' : 'left', n1(E) + 'px'); css(line, 'opacity', clamp(Math.min(E, L - E) / 14)); if (bar) css(bar.firstChild, V ? 'height' : 'width', n1(q * 100) + '%'); if (!inside) tags.forEach((e, i) => css(e, 'opacity', clamp((i ? q : 1 - q) / 0.08)));
  });
  if (bar && flip) bar.firstChild.style[V ? 'bottom' : 'right'] = 'auto';
  const c = { el, before: A.i, after: B.i, share: t => p.at(t),
    wipe: (to, at, dur = 0.9) => { const t0 = s.at(at), d = Math.abs(to - p.at(t0)); p.to(to, t0, dur, 'inout'); if (sfx && d) s.sfx('slide', t0 + dur * 0.12, { gain: -2 }); return c; } };
  return c;
}

// ------------------------------------------------------------------ the control panel
const P = (r, deg, cy = 0) => { const a = deg * Math.PI / 180; return [n1(r * Math.sin(a)), n1(cy - r * Math.cos(a))]; };
const arc = (r, a, b, cy = 0) => { const [x0, y0] = P(r, a, cy), [x1, y1] = P(r, b, cy); return Math.abs(b - a) < 0.05 ? '' : `M${x0},${y0}A${r},${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${x1},${y1}`; };
// Each control draws itself once in a box 400 wide and 300 high with x = 0 in the middle, and returns a function of its setting, 0 to 1.
const CONTROLS = {
  lever(g, c, word) {
    const cy = 262, a0 = -54, a1 = 54, n = c.ticks ?? 10; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), big = i % Math.max(1, Math.round(n / 2)) === 0, p = P(208, a, cy), q = P(big ? 236 : 224, a, cy); svg('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: big ? 'pt big' : 'pt' }, g); }
    svg('path', { d: arc(198, a0, a1, cy), class: 'pl' }, g); const run = svg('path', { class: 'pr' }, g), arm = svg('g', {}, g); svg('path', { d: `M-9,${cy}L-7,${cy - 150}H7L9,${cy}Z`, class: 'pi' }, arm); svg('circle', { cx: 0, cy: cy - 158, r: 31, class: 'pk' }, arm); svg('circle', { cx: 0, cy: cy - 158, r: 13, class: 'pc' }, arm);
    svg('path', { d: `M-66,${cy + 30}V${cy + 14}A66,66 0 0 1 66,${cy + 14}V${cy + 30}Z`, class: 'pb' }, g); svg('circle', { cx: 0, cy, r: 9, class: 'pi' }, g); for (const [v, z] of [[-1, c.lowText], [1, c.highText]]) c.extra ? word(v * 200, 300 + 40 * c.k, z, v < 0 ? 'start' : 'end') : word(v * 176, 204, z, 'middle');
    return u => { const a = lerp(a0, a1, u); attr(arm, 'transform', `rotate(${a.toFixed(2)} 0 ${cy})`); attr(run, 'd', arc(198, a0, a, cy)); };
  },
  dial(g, c, word) {
    const cy = 140, a0 = -135, a1 = 135, n = c.ticks ?? 10; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), big = i % Math.max(1, Math.round(n / 2)) === 0, p = P(120, a, cy), q = P(big ? 142 : 132, a, cy); svg('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: big ? 'pt big' : 'pt' }, g); }
    svg('path', { d: arc(110, a0, a1, cy), class: 'pl' }, g); const run = svg('path', { class: 'pr' }, g); svg('circle', { cx: 0, cy, r: 84, class: 'pb' }, g); const hand = svg('g', {}, g); svg('rect', { x: -7, y: cy - 78, width: 14, height: 46, class: 'pa' }, hand); word(-132, 288, c.lowText, 'middle'); word(132, 288, c.highText, 'middle');
    return u => { const a = lerp(a0, a1, u); attr(hand, 'transform', `rotate(${a.toFixed(2)} 0 ${cy})`); attr(run, 'd', arc(110, a0, a, cy)); };
  },
  slider(g, c, word) {
    const cy = 142, X = 164, n = c.ticks ?? 10; for (let i = 0; i <= n; i++) { const x = lerp(-X, X, i / n), big = i % Math.max(1, Math.round(n / 2)) === 0; svg('line', { x1: x, y1: cy + 52, x2: x, y2: cy + (big ? 80 : 68), class: big ? 'pt big' : 'pt' }, g); }
    svg('line', { x1: -X, y1: cy, x2: X, y2: cy, class: 'pl' }, g); const run = svg('line', { x1: -X, y1: cy, y2: cy, class: 'pr' }, g), grip = svg('g', {}, g); svg('rect', { x: -24, y: cy - 44, width: 48, height: 88, rx: 7, class: 'pb' }, grip); svg('line', { x1: 0, y1: cy - 24, x2: 0, y2: cy + 24, class: 'pr' }, grip); word(-X - 6, 268, c.lowText, 'start'); word(X + 6, 268, c.highText, 'end');
    return u => { const x = lerp(-X, X, u); attr(run, 'x2', n1(x)); attr(grip, 'transform', `translate(${n1(x)} 0)`); };
  },
  switch(g, c, word) {
    const cy = 138, back = svg('rect', { x: -124, y: cy - 60, width: 248, height: 120, rx: 14, class: 'ps' }, g), k = svg('g', {}, g); svg('rect', { x: -112, y: cy - 48, width: 108, height: 96, rx: 7, class: 'pb' }, k); for (const x of [-72, -58, -44]) svg('line', { x1: x, y1: cy - 20, x2: x, y2: cy + 20, class: 'pt' }, k);
    const w0 = word(-70, 262, c.lowText, 'middle'), w1 = word(70, 262, c.highText, 'middle'); return u => { attr(k, 'transform', `translate(${n1(116 * u)} 0)`); css(back, 'fill', mix('accent', 'bg', u)); css(w0, 'opacity', n1(1 - 0.45 * u)); css(w1, 'opacity', n1(0.55 + 0.45 * u)); };
  },
};

/** A control panel: one to four levers, dials, sliders or switches, and the values that hang on them. Move the control, wait 0.3 s, then the result
 *  moves: the wait is what shows cause.
 *    const p = panel(s, { x: 120, y: 150, w: 760, title: 'Central bank', controls: [{ id: 'rate', kind: 'lever', label: 'Interest rate', min: 0, max: 10, value: 2, format: v => v.toFixed(1) + '%' }] });
 *    p.link('rate', v => { cost.textContent = fmt.usd()(payment(v)); });        // called on every frame with the value the result has reached
 *    p.wire('rate', '#cost', 'watch').set('rate', 5, 'pulls the lever');       // a line to the result; a pulse runs along it during the wait
 *  control: id, kind: 'lever' | 'dial' | 'slider' | 'switch', label, note, min: 0, max: 10, value: min, format, unit, ticks: 10, low, high (words at the ends)
 *  options: title, wait: 0.3, follow: 0.8 (how long results take), stack: rows instead of columns (automatic when narrow), h, at (left out: there from the start), parent, z, sfx: true
 *  set:     (id, value, at, { dur: 0.55, then: t => ... })   then() gets the time the result should start, for anything on the timeline
 *  link:    (id or [ids], fn(value, ..., t)).  value(id, t) reads the result, focus(id, at) dims the other controls, all(at) brings them back. */
export function panel(s, { x, y, w, h, title = '', controls, wait = 0.3, follow = 0.8, stack, at, parent, z = 6, sfx = true } = {}) {
  if (controls.length > 4) s.fail(`panel: ${controls.length} controls, four is the limit`);
  const tall = s.H > s.W, n = controls.length; x ??= tall ? 80 : 120; y ??= tall ? 300 : 150; w ??= tall ? s.W - 2 * x : n === 1 ? 620 : Math.min(1680, 430 * n); stack ??= w / n < 330;
  const el = div('panel' + (stack ? ' stack' : ''), title ? `<div class="panel-h">${title}</div>` : '', parent || s.world), body = div('panel-b', '', el), C = {}, live = [], wires = []; place(el, { x, y, w, h, z });
  for (const q of controls) {
    const c = { kind: 'slider', min: 0, max: q.kind === 'switch' ? 1 : 10, ...q }; c.value = +(c.value ?? c.min); c.format ||= c.kind === 'switch' ? v => (v > 0.5 ? c.highText : c.lowText) : v => (+v.toFixed(1)).toLocaleString('en-GB') + (c.unit || ''); c.lowText = c.low ?? (c.kind === 'switch' ? 'Off' : ''); c.highText = c.high ?? (c.kind === 'switch' ? 'On' : ''); if (c.low === undefined && c.kind !== 'switch') { const end = v => c.format(v).replace(/\.0+(?=\D|$)/, ''); c.lowText = end(c.min); c.highText = end(c.max); }
    const cell = div('pcell', `<div class="pcell-t"><div class="pl-t">${c.label || ''}${c.note ? `<small>${c.note}</small>` : ''}</div><div class="pv t-num">${c.format(c.value)}</div></div>`, body), head = title ? el.firstChild.offsetHeight : 0, extra = c.extra = c.kind === 'lever' && Math.max(c.lowText.length, c.highText.length) > 4 ? 54 : 0, room = ((stack ? ((h ?? s.H - y - (tall ? 260 : 80)) - head) / n - 62 : h ? h - head - cell.firstChild.offsetHeight - 92 : 1e9) - extra) / 0.75;
    const W = Math.max(200, Math.min(room, stack ? Math.min(430, w * 0.46) : Math.min(n === 1 ? 560 : 430, w / n - 64))), k = c.k = 400 / W, g = svg('svg', { viewBox: `-200 0 400 ${300 + extra * k}`, width: W, height: W * 0.75 + extra, class: 'pdraw' }, cell);
    const word = (X, Y, tx, a) => { const e = svg('text', { x: X, y: Y, 'text-anchor': a, 'font-size': 40 * k, class: 'pw' }, g); e.textContent = tx; return e; };
    C[c.id] = { ...c, cell, g, now: track(s, c.value), got: track(s, c.value), a: track(s, 1), sets: [], draw: (CONTROLS[c.kind] || CONTROLS.slider)(g, c, word), out: cell.querySelector('.pv') };
  }
  if (!stack) { const T = [...body.querySelectorAll('.pl-t')], m = Math.max(...T.map(e => e.offsetHeight)); for (const e of T) e.style.minHeight = m + 'px'; }
  const get = id => { if (!C[id]) s.fail(`panel: no control "${id}". There are: ${Object.keys(C).join(', ')}`); return C[id]; }, u = (c, v) => clamp((v - c.min) / (c.max - c.min || 1));
  s.onFrame(t => { for (const c of Object.values(C)) { const v = c.now.at(t), tx = c.format(v); c.draw(u(c, v)); if (c.out.textContent !== tx) c.out.innerHTML = tx; css(c.cell, 'opacity', c.a.at(t).toFixed(3)); } for (const [ids, fn] of live) fn(...ids.map(i => C[i].got.at(t)), t); for (const f of wires) f(t); });
  if (at !== undefined) { const t0 = s.at(at); s.tl.from(el, { y: 40, opacity: 0, duration: 0.5, ease: 'enter' }, t0); if (sfx) s.sfx('slide', t0, { gain: -6 }); }
  const c = { el, controls: C, value: (id, t) => get(id).got.at(t),
    link: (id, fn) => { const ids = [].concat(id); if (ids.every(get)) live.push([ids, fn]); return c; },
    set: (id, v, at2, { dur, then } = {}) => { const q = get(id); if (!q) return c; const t0 = s.at(at2), d = dur ?? (q.kind === 'switch' ? 0.18 : 0.55), t1 = t0 + d + wait, a = u(q, q.now.at(t0)); v = +v; q.now.to(v, t0, d); q.got.to(v, t1, follow); q.sets.push(t1 - wait); then?.(t1);
      if (sfx) { if (q.kind === 'switch') s.sfx('toggle', t0 + 0.04); else if (q.kind === 'dial') { const k = Math.min(6, Math.max(1, Math.round(Math.abs(u(q, v) - a) * (q.ticks ?? 10)))); for (let i = 0; i < k; i++) s.sfx('tick', t0 + d * 0.62 * (i + 0.5) / k, { gain: -5 }); } else { s.sfx('slide', t0 + 0.02, { gain: -8 }); s.sfx('latch', t0 + d * 0.72, { gain: -2 }); } } return c; },
    /** A hairline from a control to the thing it moves. side: the panel edge it leaves from. */
    wire: (id, target, at2 = 0.3, { side, color = 'accent' } = {}) => { const q = get(id), t0 = s.at(at2); if (!q) return c;
      s.after(() => { const K = box(s, q.cell), A = box(s, el), B = box(s, target), sd = side || (B.x > A.x + A.w ? 'right' : B.x + B.w < A.x ? 'left' : B.y > A.y ? 'down' : 'up'), H = sd === 'right' || sd === 'left', v = sd === 'right' || sd === 'down' ? 1 : -1;
        const a = H ? [v > 0 ? A.x + A.w : A.x, clamp(B.cy, K.y + 40, K.y + K.h - 40)] : [K.cx, v > 0 ? A.y + A.h : A.y], b = H ? [v > 0 ? B.x - 22 : B.x + B.w + 22, B.cy] : [clamp(K.cx, B.x + 30, B.x + B.w - 30), v > 0 ? B.y - 22 : B.y + B.h + 22], m = H ? (a[0] + b[0]) / 2 : (a[1] + b[1]) / 2, r = Math.min(26, Math.abs(H ? b[1] - a[1] : b[0] - a[0]) / 2, Math.abs(m - (H ? a[0] : a[1])));
        const sg = Math.sign(H ? b[1] - a[1] : b[0] - a[0]) || 1, d = r < 1 ? `M${a}L${b}` : H ? `M${a}H${m - v * r}Q${m},${a[1]} ${m},${a[1] + sg * r}V${b[1] - sg * r}Q${m},${b[1]} ${m + v * r},${b[1]}H${b[0]}` : `M${a}V${m - v * r}Q${a[0]},${m} ${a[0] + sg * r},${m}H${b[0] - sg * r}Q${b[0]},${m} ${b[0]},${m + v * r}V${b[1]}`;
        const G = ink(s, { under: true }), base = svg('path', { d, class: 'pwire' }, G), pulse = svg('path', { d, class: 'pwire on' }, G), end = svg('circle', { cx: b[0], cy: b[1], r: 11, class: 'pwire-e' }, G), len = base.getTotalLength(), seg = Math.min(140, len * 0.5); pulse.style.stroke = end.style.fill = col(color); base.style.strokeDasharray = `${len} ${len}`; pulse.style.strokeDasharray = `${seg} ${len + seg}`;
        wires.push(t => { const p = ease('inout')(clamp((t - t0) / 0.6)); css(base, 'strokeDashoffset', n1(len * (1 - p))); css(end, 'opacity', p >= 1 ? 1 : 0); const k = q.sets.find(z => t >= z && t < z + wait); css(pulse, 'opacity', k === undefined ? 0 : 1); if (k !== undefined) css(pulse, 'strokeDashoffset', n1(seg - (len + seg) * (t - k) / wait)); }); }); return c; },
    focus: (id, at2, o = 0.3) => { for (const [k, q] of Object.entries(C)) q.a.to([].concat(id).includes(k) ? 1 : o, at2, 0.2, 'out'); return c; }, all: at2 => { for (const q of Object.values(C)) q.a.to(1, at2, 0.2, 'out'); return c; } };
  return c;
}

// ------------------------------------------------------------------ the cutaway
/** A front layer that is cut open to show what is underneath, with a hatched edge and up to five labels in one column.
 *    const c = cutaway(s, { x: 130, y: 120, w: 1050, h: 790, front: p => facade(p), back: p => rooms(p),
 *      labels: [{ at: [700, 640], text: 'The counter', note: 'what you see' }, { at: '#vault', text: 'The vault' }] });
 *    c.open('take the wall away').label(0, 'the counter').label(1, 'the vault').close('from the street');
 *  layers:  as in beforeAfter. A label points at [x, y] inside the frame, or at a selector or element; the column sorts itself so lines never cross.
 *  options: from: 'right' | 'left' | 'up' | 'down' (the side the front is taken away from), to: 0.64 (share that is opened), band: 34 (thickness of the cut),
 *           edge: 'cut' | 'straight', side: 'right' | 'left' (the label column) | 'down' (numbered points and a list below; automatic in 9:16), gap: 90, labelW, size: 46, color: 'ink' (lines), frame: true, seed: 3, parent, sfx: true
 *  open, close: (at, { to, dur: 1.1 }).  label: (i, at).  all(at) lights every label again. */
export function cutaway(s, { x, y, w, h, front, back, labels = [], from = 'right', to = 0.64, band = 34, edge = 'cut', side, gap = 90, labelW, size = 46, color = 'ink', frame = true, seed = 3, parent, z = 4, sfx = true } = {}) {
  const tall = s.H > s.W; side ??= tall ? 'down' : 'right'; const down = side === 'down', edgeX = tall ? 60 : 130; w ??= down ? s.W - 2 * edgeX : tall ? 560 : 1050; h ??= tall ? 720 : 790; x ??= side === 'left' ? s.W - edgeX - w : edgeX; y ??= tall ? 280 : 120; labelW ??= down ? w : side === 'right' ? s.W - 70 - (x + w + gap) : x - gap - 70;
  const V = from === 'up' || from === 'down', flip = from === 'left' || from === 'up', L = V ? h : w, M = V ? w : h, host = parent || s.world, el = div('cut' + (frame ? ' cut-frame' : ''), '', host), view = div('cut-view', '', el), B = div('cut-in', '', view), F = div('cut-in', '', view); place(el, { x, y, w, h, z }); layer(s, B, back, x, y); layer(s, F, front, x, y);
  const f = edge === 'straight' ? [0, 1] : [0, 0.13, 0.31, 0.46, 0.62, 0.79, 1], amp = edge === 'straight' ? 0 : Math.min(46, L * 0.045), off = f.map((_, i) => (i % 2 ? 1 : -1) * amp * (0.45 + 0.55 * noise(i, seed))), shut = L + amp + band + 8;
  const g = svg('svg', { width: w, height: h, class: 'cut-e' }, view), id = uid(), pt = svg('pattern', { id, width: 17, height: 17, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, svg('defs', {}, g)); svg('rect', { width: 17, height: 17, class: 'cut-bg' }, pt); svg('rect', { width: 5, height: 17, class: 'cut-h' }, pt);
  const face = svg('path', { fill: `url(#${id})` }, g), rim = svg('path', { class: 'cut-l' }, g), rim2 = svg('path', { class: 'cut-l thin' }, g), pos = track(s, shut), xy = (a, b) => (V ? `${n1(b)},${n1(a)}` : `${n1(a)},${n1(b)}`), side2 = v => (flip ? L - v : v);
  s.onFrame(t => { const E = pos.at(t), closed = E >= shut - 0.5, a = f.map((q, i) => xy(side2(E + off[i]), q * M)), b = f.map((q, i) => xy(side2(E + off[i] + band * (1 + 0.25 * (noise(i, seed + 5) - 0.5))), q * M));
    css(B, 'visibility', closed ? 'hidden' : 'inherit'); css(g, 'display', closed ? 'none' : 'block'); F.dataset.lint = closed ? '' : 'off'; css(F, 'clipPath', closed ? 'none' : `polygon(${[xy(side2(-9), -9), ...f.map((q, i) => xy(side2(E + off[i]), i === 0 ? -9 : i === f.length - 1 ? M + 9 : q * M)), xy(side2(-9), M + 9)].map(q => q.split(',').map(v => v + 'px').join(' ')).join(',')})`);
    if (closed) return; attr(face, 'd', `M${a.join('L')}L${[...b].reverse().join('L')}Z`); attr(rim, 'd', 'M' + a.join('L')); attr(rim2, 'd', 'M' + b.join('L')); });
  const lab = labels.slice(0, 5).map((q, i) => { const e = div('cut-t' + (side === 'right' ? '' : ' ' + side), `${down ? `<b>${i + 1}</b>` : ''}<span>${q.text}${q.note ? `<small>${q.note}</small>` : ''}</span>`, host); place(e, { x: down ? x : side === 'right' ? x + w + gap : x - gap - labelW, y: 0, w: labelW, z: z + 2 }); e.style.fontSize = size + 'px'; return { ...q, e, a: track(s, 1), t0: 1e9 }; }); if (labels.length > 5) s.fail(`cutaway: ${labels.length} labels, five is the limit`);
  s.after(() => { const G = svg('svg', { class: 'ink', width: s.W, height: s.H }, host); G.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z + 1}`;
    for (const q of lab) { const b = Array.isArray(q.at) ? { cx: x + q.at[0], cy: y + q.at[1] } : box(s, q.at); q.p = [b.cx, b.cy]; } if (down) { let Y = y + h + 48; lab.forEach((q, i) => { q.e.style.top = Y + 'px'; Y += q.e.offsetHeight + 26; q.dot = svg('g', { class: 'cut-no' }, G); svg('circle', { cx: q.p[0], cy: q.p[1], r: 33 }, q.dot); svg('text', { x: q.p[0], y: q.p[1] + 15, 'text-anchor': 'middle', 'font-size': 42 }, q.dot).textContent = i + 1; }); }
    else { const v = side === 'right' ? 1 : -1, e0 = side === 'right' ? x + w : x, bx = e0 + v * gap * 0.32, o = [...lab].sort((a, b) => a.p[1] - b.p[1]), wish = o.map(q => q.p[1]), cross = (a, b) => { const [n, f] = (a.p[0] - b.p[0]) * v > 0 ? [a, b] : [b, a]; return (lerp(f.p[1], f.Y, (n.p[0] - f.p[0]) / (bx - f.p[0] || 1)) - n.p[1]) * (f.Y - n.Y) < 0; };
      for (let k = 0; k < 9; k++) { spread(o.map((q, i) => [wish[i], q.e.offsetHeight]), y, y + h, 22).forEach((Y, i) => { o[i].Y = Y; }); const i = o.findIndex((q, j) => j && cross(o[j - 1], q)); if (i < 1) break; [o[i - 1], o[i]] = [o[i], o[i - 1]]; }
      lab.forEach(q => { q.e.style.top = n1(q.Y - q.e.offsetHeight / 2) + 'px'; const d = `M${q.p}L${bx},${n1(q.Y)}H${e0 + v * (gap - 20)}`; q.case = svg('path', { d, class: 'cut-case' }, G); q.line = svg('path', { d, class: 'cut-lead' }, G); q.dot = svg('circle', { cx: q.p[0], cy: q.p[1], r: 11, class: 'cut-dot' }, G); q.line.style.stroke = col(color); q.dot.style.fill = `color-mix(in oklab, ${col(color)} var(--k), var(--bg))`; q.len = q.line.getTotalLength(); for (const e of [q.case, q.line]) e.style.strokeDasharray = `${q.len} ${q.len}`; }); }
    s.onFrame(t => { for (const q of lab) { const p = ease('inout')(clamp((t - q.t0 - 0.08) / 0.38)), o = q.a.at(t), t1 = q.t0 + (down ? 0.12 : 0.36); css(q.dot, 'transform', `scale(${ease('enter')(clamp((t - q.t0) / 0.25)).toFixed(3)})`); if (q.line) { css(q.case, 'strokeDashoffset', n1(q.len * (1 - p))); css(q.line, 'strokeDashoffset', n1(q.len * (1 - p))); css(q.line, 'opacity', o.toFixed(3)); } const e = ease('enter')(clamp((t - t1) / 0.35)); css(q.e, 'opacity', (clamp((t - t1) / 0.15) * o).toFixed(3)); css(q.e, 'transform', `translateX(${n1((1 - e) * (side === 'left' ? 20 : -20))}px)`); css(q.dot, 'opacity', clamp(o / 0.68).toFixed(3)); css(q.dot, '--k', Math.round(clamp(o, 0.68) * 100) + '%'); } }); });      // a point that steps back turns grey, it never lets the drawing show through
  const c = { el, front: F, back: B,
    open: (at, { to: k = to, dur = 1.1 } = {}) => { const t0 = s.at(at); pos.to(L * (1 - k), t0, dur, 'inout'); if (sfx) s.sfx('paper-tear', t0 + 0.1, { gain: -4 }); return c; }, close: (at, { dur = 0.9 } = {}) => { const t0 = s.at(at); pos.to(shut, t0, dur, 'inout'); for (const q of lab) q.a.to(0, t0 - 0.1, 0.2, 'exit'); if (sfx) s.sfx('slide', t0, { gain: -4 }); return c; },
    label: (i, at) => { const q = lab[i]; if (!q) { s.fail(`cutaway: no label ${i}. There are ${lab.length}, counted from 0`); return c; } q.t0 = s.at(at); for (const p of lab) if (p !== q) p.a.to(0.68, q.t0, 0.2, 'out'); q.a.to(1, q.t0, 0.01); if (sfx) s.sfx('tick', q.t0 + 0.02); return c; },
    all: at => { for (const q of lab) q.a.to(1, at, 0.25, 'out'); return c; } };
  return c;
}

// ------------------------------------------------------------------ one leaves, another takes the place
/** A place with a job. Whoever fills it leaves (0.25 s), nothing happens for 0.3 s, and another drops in. The label never changes.
 *    const d = slot(s, { x: 250, y: 150, w: 640, h: 720, label: 'Check the invoices', who: { name: 'Priya', role: 'clerk' } });
 *    d.replace({ name: 'Assistant', role: 'robot' }, '#swap');
 *  who, and what replace() takes: an actor as in cast() (name, role, color, mood ...), { name, draw: (parent) => ... } or a plain builder; its origin is the middle of the floor
 *  options: label, sub (a second line), who (left out: empty), front: (parent, { w, h }) => ... (a desk or counter that stays; w and h of the space), size (of actors; left out: fits), at (left out: there from the start), parent, z, sfx: true
 *  replace: (who, at, { from: 'up' | 'left' | 'right', to: 'left' | 'right' | 'up' | 'down', gap: 0.3 })     clear: (at, { to })     dim, show: (at) */
export function slot(s, { x, y, w = 640, h = 720, label = '', sub = '', who, front, size, at, parent, z = 5, sfx = true } = {}) {
  x ??= (s.W - w) / 2; y ??= s.H > s.W ? 460 : 130; const el = div('slot', '<div class="slot-v"><i></i></div>', parent || s.world), view = el.firstChild, plate = div('slot-l', `${label}${sub ? `<small>${sub}</small>` : ''}`, el), a = track(s, at === undefined ? 1 : 0), up = track(s, at === undefined ? 0 : 40), men = []; place(el, { x, y, w, h, z });
  const H = view.clientHeight; if (front) front(div('slot-f', '', view), { w: w - 10, h: H }); const side = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const put = q => {
    const o = typeof q === 'function' ? { draw: q } : q, e = div('slot-w', '', view), tag = o.name ? div('slot-n', o.name, view) : null, m = { e, tag, fit: 1, x: track(s, 0), y: track(s, 0), sq: track(s, 1), on: track(s, 1), n: track(s, 1) }; view.insertBefore(e, view.querySelector('.slot-f'));
    if (o.draw) { const r = o.draw(e); if (r instanceof Element && !r.parentNode) e.appendChild(r); } else figure(s, { size: size ?? Math.min((H - 58 - (tag ? tag.offsetHeight + 38 : 30)) / 585, (w - 60) / (o.role === 'institution' ? 440 : 250)), live: true, ...o, x: 0, y: 0, parent: e }); if (o.draw) s.after(() => { m.fit = Math.min(1, (w - 60) / Math.max(1, ...[...e.children].map(c => box(s, c).w))); }); men.push(m); return m;
  };
  s.onFrame(t => { css(el, 'opacity', a.at(t).toFixed(3)); css(el, 'translate', `0 ${n1(up.at(t))}px`); for (const m of men) { const on = m.on.at(t) > 0.5; css(m.e, 'display', on ? 'block' : 'none'); if (on) css(m.e, 'transform', `translate(${n1(m.x.at(t))}px,${n1(m.y.at(t))}px) scale(${(m.fit * (2 - m.sq.at(t))).toFixed(3)},${(m.fit * m.sq.at(t)).toFixed(3)})`); if (m.tag) { const v = m.n.at(t); css(m.tag, 'clipPath', `inset(-20% ${n1(100 - 104 * v)}% -30% -2%)`); css(m.tag, 'opacity', v > 0.01 ? 1 : 0); } } });
  let now = who ? put(who) : null; if (at !== undefined) { const t0 = s.at(at); a.to(1, t0, 0.35, 'out'); up.to(0, t0, 0.5, 'enter'); if (sfx) s.sfx('slide', t0, { gain: -8 }); }
  const out = (t0, to) => { if (!now) return t0; const [u, v] = side[to] || side.left, m = now; m.x.to(u * (w / 2 + 330), t0, 0.25, 'exit'); m.y.to(v * (H + 60), t0, 0.25, 'exit'); m.n.to(0, t0, 0.12, 'none'); m.on.to(0, t0 + 0.25, 0); now = null; if (sfx) s.sfx('swipe', t0, { gain: -6 }); return t0 + 0.25; };
  const c = { el, clear: (at2, { to = 'left' } = {}) => { out(s.at(at2), to); return c; },
    replace: (next, at2, { from = 'up', to = 'left', gap = 0.3 } = {}) => {
      const t1 = out(s.at(at2), to) + gap, [u, v] = side[from] || side.up, m = put(next), land = t1 + 0.26; m.x = track(s, u * (w / 2 + 330)); m.y = track(s, v * (H + 60)); m.on = track(s, 0); m.n = track(s, 0); now = m;
      m.on.to(1, t1, 0); m.x.to(0, t1, 0.26, 'power2.in'); m.y.to(0, t1, 0.26, 'power2.in'); m.sq.to(0.93, land, 0.06, 'out'); m.sq.to(1, land + 0.06, 0.16, 'inout'); m.n.to(1, land + 0.1, 0.22, 'move'); if (sfx) s.sfx(v ? 'thump' : 'latch', land - 0.01); return c; },
    dim: (at2, o = 0.3) => { a.to(o, at2, 0.25, 'out'); return c; }, show: at2 => { a.to(1, at2, 0.25, 'out'); return c; } };
  return c;
}

// ------------------------------------------------------------------ the exploded stack
/** Slabs that part along one axis and get labels at the side. Seen from above at a fixed tilt, with a slow turn that gives it depth.
 *    const l = layers(s, { items: [{ id: 'app', label: 'The app', sub: 'what you tap', color: 'c1', face: drawApp }, { id: 'share', label: 'The share', color: 'c3' }] });
 *    l.explode('#explode', { label: false }).label('app', 'The app').label('share', 'the share itself').lift('share', '#lift').collapse('put it back');
 *  items:   2 to 6, from the top down: id, label, sub, color, face: (g, { w, h, on }) => ... draws on the slab in flat coordinates round 0,0 (on: a colour that reads on it), or a word
 *  options: x: 160, y: 120, w: 1600, h: 800, side: 'right' | 'left' (of the labels), size (of the labels; left out: 48 to 64, as the gaps allow), turn: 6 (degrees over the scene), parent, z, sfx: true
 *  explode: (at, { dur: 0.9, label: true })   label: (id, at)   lift: (id, at) pulls one out like a drawer and greys the others   focus: (id, at)   all: (at)   collapse: (at) */
export function layers(s, { x, y, w, h, items = [], side = 'right', size, turn = 6, parent, z = 5, sfx = true } = {}) {
  const tall = s.H > s.W; x ??= tall ? 50 : 160; y ??= tall ? 380 : 120; w ??= s.W - 2 * x; h ??= tall ? 1060 : 800; const n = items.length, el = div('lay', '', parent || s.world), R = side === 'left' ? -1 : 1, T0 = 31 * Math.PI / 180, K = 0.42, C = Math.sqrt(1 - K * K); place(el, { x, y, w, h, z });
  const G = svg('svg', { class: 'lay-s', width: w, height: h }, el), maxLab = Math.min(700, w * (tall ? 0.39 : 0.46)), gap = tall ? 44 : 96; let zoom = 1, labW = maxLab, P = (h - 30) / (1 + 0.84 * (n - 1) + 0.2), b = P / ((1.35 * Math.sin(T0) + Math.cos(T0)) * K); const maxB = (w - labW * 0.8 - gap) / (1.35 * Math.cos(T0) + Math.sin(T0)); if (b > maxB) { P *= maxB / b; b = maxB; }
  let pitch = Math.max(P * 0.84, 112); const a = 1.35 * b, th = P * 0.2, W = a * Math.cos(T0) + b * Math.sin(T0), open = track(s, 0), big = Math.min(1.45, (h - 40) / (P + (th + 9) * n), (w - 40) / W); size ??= clamp(pitch * 0.36, 48, 64); let cxO = w / 2, labX = 0;
  const L = items.map((o, i) => {
    const g = svg('g', { class: 'lay-g' }), c = o.color || ['c1', 'c2', 'c3', 'c4'][i % 4], f = (k, cls) => { const e = svg('path', { class: cls }, g); e.style.setProperty('--f', k === 1 ? col(c) : mix(c, '#0d1014', k)); return e; }, faces = [f(0.8, 'lay-f'), f(0.62, 'lay-f'), f(1, 'lay-f')], art = svg('g', { 'data-lint': 'off' }, g), on = '#fffdf8'; if (typeof o.face === 'function') o.face(art, { w: a, h: b, on, svg }); else if (o.face) { const e = svg('text', { x: 0, y: b * 0.09, 'text-anchor': 'middle', 'font-size': Math.min(b * 0.3, a * 1.5 / String(o.face).length), class: 'lay-w' }, art); e.style.fill = on; e.textContent = o.face; }
    const tag = div('lay-t' + (R < 0 ? ' left' : ''), `${o.label || ''}${o.sub ? `<small>${o.sub}</small>` : ''}`, el); tag.style.fontSize = size + 'px'; tag.style.maxWidth = maxLab + 'px'; const line = svg('path', { class: 'lay-l' }, G), dot = svg('circle', { r: 9, class: 'lay-d' }, G); dot.style.fill = col(c);
    return { o, id: o.id ?? i, g, faces, art, tag, line, dot, out: track(s, 0), fade: track(s, 1), lab: track(s, 0), own: false };
  });
  for (const q of [...L].reverse()) G.appendChild(q.g); for (const q of L) { G.appendChild(q.line); G.appendChild(q.dot); }
  const get = id => { const q = L.find((v, i) => v.id === id || i === id); if (!q) s.fail(`layers: no slab "${id}". There are: ${L.map(v => v.id).join(', ')}`); return q; }, Yi = (i, e, k) => h / 2 + (i - (n - 1) / 2) * lerp((th * C + 7) * k, pitch, e) + th * C * k / 2;
  s.after(() => { labW = Math.max(...L.map(q => q.tag.offsetWidth)) + 3; const pull = L.some(q => q.out.keys.length) ? b * (R > 0 ? 0.32 : 0.36) : 0; zoom = Math.min(1, (w - gap - labW) / (W + pull)); const Z = W * zoom, free = Math.max(0, (w - (W + pull) * zoom - gap - labW) / 2), high = Math.max(...L.map(q => q.tag.offsetHeight)); cxO = R > 0 ? free + pull * zoom + Z / 2 : w - free - pull * zoom - Z / 2; labX = R > 0 ? cxO + Z / 2 + gap : cxO - Z / 2 - gap - labW;
    pitch = Math.min((h - (P + th) * zoom) / Math.max(1, n - 1), Math.max(high + 14, P * zoom * (tall ? 0.92 : 0.84) + 8)); if (n > 1 && pitch < high) s.fail(`layers: ${n} slabs with labels this high need more room than ${h} px`);
    L.forEach((q, i) => { q.y = Yi(i, 1, zoom) + R * (a * Math.sin(T0) - b * Math.cos(T0)) / 2 * K * zoom; place(q.tag, { x: labX, y: q.y - size * 0.62, w: labW }); }); });
  s.onFrame(t => {
    const e = open.at(t), k = lerp(big, zoom, e), cx = lerp(w / 2, cxO, e), th0 = T0 + turn * Math.PI / 180 * (clamp(t / s.dur) - 0.5), co = Math.cos(th0), si = Math.sin(th0), pr = (u, v, zz, X, Y) => [n1(X + (u * co - v * si) * k), n1(Y + ((u * si + v * co) * K - zz * C) * k)];
    L.forEach((q, i) => {
      const o = q.out.at(t), Y = Yi(i, e, k), A = a / 2, B = b / 2, du = R < 0 ? o * b * 0.42 : 0, dv = R > 0 ? o * b * 0.6 : 0, at = (u, v, zz) => pr(u + du, v + dv, zz, cx, Y), [l0, f0, r0, k0] = [at(-A, B, 0), at(A, B, 0), at(A, -B, 0), at(-A, -B, 0)], [l1, f1, r1] = [at(-A, B, -th), at(A, B, -th), at(A, -B, -th)], fade = q.fade.at(t);
      attr(q.faces[0], 'd', `M${l0}L${f0}L${f1}L${l1}Z`); attr(q.faces[1], 'd', `M${f0}L${r0}L${r1}L${f1}Z`); attr(q.faces[2], 'd', `M${l0}L${f0}L${r0}L${k0}Z`); const m = at(0, 0, 0); attr(q.art, 'transform', `matrix(${(co * k).toFixed(4)} ${(si * K * k).toFixed(4)} ${(-si * k).toFixed(4)} ${(co * K * k).toFixed(4)} ${m})`); css(q.g, '--d', Math.round(fade * 100) + '%'); css(q.art, 'opacity', (0.25 + 0.75 * fade).toFixed(3));
      const v = q.lab.at(t) * clamp((e - 0.55) / 0.3), c0 = R > 0 ? r0 : l0, ex = R > 0 ? labX - 18 : labX + labW + 18, p = clamp(v / 0.6), sh = clamp((v - 0.45) / 0.55), y1 = q.y ?? c0[1]; attr(q.line, 'd', `M${c0}L${n1(lerp(c0[0], ex, p))},${n1(lerp(c0[1], y1, p))}`); css(q.line, 'opacity', v > 0.01 ? (0.25 + 0.75 * fade).toFixed(3) : 0); attr(q.dot, 'cx', c0[0]); attr(q.dot, 'cy', c0[1]); css(q.dot, 'opacity', v > 0.01 ? fade.toFixed(3) : 0); css(q.tag, 'opacity', (sh * (0.5 + 0.5 * fade)).toFixed(3)); css(q.tag, 'transform', `translateX(${n1((1 - sh) * -18 * R)}px)`);
    });
  });
  const c = { el, slabs: L,
    explode: (at, { dur = 0.9, label = true } = {}) => { const t0 = s.at(at); open.to(1, t0, dur, 'move'); if (label) L.forEach((q, i) => { if (!q.own) q.lab.to(1, t0 + dur * 0.75 + i * 0.16, 0.4, 'out'); }); if (sfx) s.sfx('slide', t0, { gain: -3 }).sfx('latch', t0 + dur * 0.62, { gain: -6 }); return c; },
    label: (id, at) => { const q = get(id); if (q) { q.own = true; q.lab.keys.length = 0; const t0 = s.at(at); q.lab.to(1, t0, 0.4, 'out'); if (sfx) s.sfx('tick', t0 + 0.05, { gain: -4 }); } return c; },
    lift: (id, at, { dim = 0.28 } = {}) => { const q = get(id), t0 = s.at(at); if (q) { for (const v of L) if (v !== q) v.fade.to(dim, t0, 0.3, 'out'); q.fade.to(1, t0, 0.2); q.out.to(1, t0 + 0.05, 0.6, 'move'); if (sfx) s.sfx('paper-slide', t0 + 0.05); } return c; },
    focus: (id, at, o = 0.28) => { const q = get(id), t0 = s.at(at); for (const v of L) v.fade.to(v === q ? 1 : o, t0, 0.25, 'out'); return c; },
    all: at => { const t0 = s.at(at); for (const v of L) { v.fade.to(1, t0, 0.25, 'out'); v.out.to(0, t0, 0.5, 'move'); } return c; },
    collapse: (at, { dur = 0.8 } = {}) => { const t0 = s.at(at); for (const v of L) { v.lab.to(0, t0, 0.2, 'out'); v.out.to(0, t0, 0.4, 'move'); v.fade.to(1, t0, 0.3, 'out'); } open.to(0, t0 + 0.2, dur, 'move'); if (sfx) s.sfx('slide', t0 + 0.2, { gain: -3 }).sfx('knock', t0 + 0.2 + dur * 0.6, { gain: -2 }); return c; } };
  return c;
}
