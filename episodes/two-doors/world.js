// The world of "What you sign": one room, five lines on its floor, two doors, and a small blue square with an eye.
//
//   YELLOW is you and what is yours.  BLUE is the AI.  RED is the broker and its paper.  INK is type and walls.  Paper is the street.
//
// The room is drawn once, as a plan in frame units (1920 by 1080 at scale 1). Every scene looks at it through its own camera:
//   const cam = fly(s, V(960, 480, 1), [V(300, 480, 2), 'level zero', 0.9]);  const L = lay(s, { view: cam });  const R = plan(s, L.el);
// Everything is a pure function of time: moves are written on tracks (see kit/looks/swiss.js), nothing is remembered between two mounts.
import { svg, clamp, lerp, noise, ease } from 'kit';
import { HUE, FULL, track, zoomed, flight, smear, block, elastic, label, plate, setting } from 'kit/looks/swiss.js';

export const TONE = { floor: '#f0b21c', lit: '#ffdd78', slab: '#e2e0d8', grey: '#d5d4ce', bar: '#dcdad3', white: '#ffffff', deep: '#1c3ab8' };
const hue = c => HUE[c] || TONE[c] || c;
const hidden = (el, on) => { const v = on ? '' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };

// ------------------------------------------------------------------ cameras and layers
/** Look at the point (cx, cy) of a layer at zoom z. The point lands a little above the middle, because the captions need the foot of the frame. */
export const V = (cx, cy, z = 1, sx = 960, sy = 480) => ({ x: sx - cx * z, y: sy - cy * z, z });
/** A flight between views, with motion blur while it is fast. legs: [view, at, dur, ease], `at` may be a spoken phrase. */
export function fly(s, first, ...legs) {
  const L = legs.map(([v, at, d = 0.9, e]) => [v, s.at(at), d, e]), f = flight(first, ...L);
  for (const [, a, d] of L) smear(s, t => { const v = f(t); return [v.x, v.y, v.x + 1920 * v.z, v.y + 1080 * v.z]; }, a, a + d); return f;
}
/** A layer with its own camera, there from one moment to another as a hard cut. */
export function lay(s, { view, from = -1, until, z = 1, parent, clip = false } = {}) {
  const el = s.html('<div></div>', parent || s.world), a = from === -1 ? -1 : s.at(from), b = until === undefined ? 1e9 : s.at(until);
  el.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:${z};transform-origin:0 0;${clip ? 'overflow:hidden;' : ''}`; let last;
  s.onFrame(t => { const on = t >= a && t < b, v = on && view ? view(t) : null, k = `${on}${v ? `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.z.toFixed(5)}` : ''}`; if (k === last) return; last = k; el.style.display = on ? '' : 'none'; if (v) el.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`; });
  return { el, view: view || (() => ({ x: 0, y: 0, z: 1 })), from: a, until: b };
}
/** A full field of colour between two moments. */
export function field(s, color, from = -1, until, { z = 0, parent } = {}) { if (parent && from === -1 && until === undefined) parent.style.background = hue(color); const b = block(s, { ...FULL, color: hue(color), z, parent }); if (from !== -1) b.show(from); if (until !== undefined) b.hide(until); return b; }
/** Something with several states: steps(v0, [[at, v], ...]) is a function of time. */
export const steps = (s, v0, list) => { const q = list.map(([a, v]) => [s.at(a), v]).sort((a, b) => a[0] - b[0]); return t => { let v = v0; for (const [a, x] of q) { if (t < a) break; v = x; } return v; }; };

// ------------------------------------------------------------------ the AI
/** A blue square with an eye. It walks like an inchworm: the leading edge goes first, the other edge follows. */
export function ai(s, { x = 0, y = 0, size = 110, z = 30, parent, look = [0, 0], open = 1, color = 'blue', eye = 0.31 } = {}) {
  const root = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z};pointer-events:none`; (parent || s.world).appendChild(root);
  const body = svg('rect', { fill: hue(color) }, root), white = svg('ellipse', { fill: HUE.paper }, root), pupil = svg('ellipse', { fill: HUE.ink }, root);
  const T = { l: track(x), r: track(x + size), t: track(y), b: track(y + size), lx: track(look[0]), ly: track(look[1]), op: track(open), o: track(1) }; let end = { x, y, w: size, h: size };
  const edges = t => [T.l(t), T.r(t), T.t(t), T.b(t)], box = t => ({ x: T.l(t), y: T.t(t), w: T.r(t) - T.l(t), h: T.b(t) - T.t(t) }), mid = t => { const b = box(t); return [b.x + b.w / 2, b.y + b.h / 2]; }; let last;
  s.onFrame(t => {
    const on = T.o(t) > 0.5, b = box(t), m = Math.min(b.w, b.h), R = m * eye, pr = R * 0.52, op = Math.max(0.045, T.op(t)), lx = T.lx(t), ly = T.ly(t), k = [on, b.x.toFixed(2), b.y.toFixed(2), b.w.toFixed(2), b.h.toFixed(2), op.toFixed(3), lx.toFixed(3), ly.toFixed(3)].join(); if (k === last) return; last = k;
    root.style.visibility = on ? '' : 'hidden'; if (!on) return; const cx = b.x + b.w / 2, cy = b.y + b.h / 2, go = (R - pr) * 0.92; body.setAttribute('x', b.x); body.setAttribute('y', b.y); body.setAttribute('width', b.w); body.setAttribute('height', b.h);
    white.setAttribute('cx', cx); white.setAttribute('cy', cy); white.setAttribute('rx', R); white.setAttribute('ry', R * op); pupil.setAttribute('cx', cx + lx * go); pupil.setAttribute('cy', cy + ly * go * op); pupil.setAttribute('rx', pr); pupil.setAttribute('ry', Math.min(pr, R * op * 0.98) * (op < 0.1 ? 0 : 1));
  });
  const c = { el: root, T, box, mid, body,
    go: (to, at, dur = 0.42, { ease = 'grid', lag = 0.09 } = {}) => { const t0 = s.at(at), n = { x: to.x ?? end.x, y: to.y ?? end.y, w: to.size ?? to.w ?? end.w, h: to.size ?? to.h ?? end.h }, e = end;
      const pair = (p, q, p0, p1, q0, q1) => { const plus = p1 + q1 > p0 + q0, still = p1 === p0 || q1 === q0; T[p].to(p1, t0 + (plus && !still ? lag : 0), dur, ease); T[q].to(q1, t0 + (!plus && !still ? lag : 0), dur, ease); };
      pair('l', 'r', e.x, n.x, e.x + e.w, n.x + n.w); pair('t', 'b', e.y, n.y, e.y + e.h, n.y + n.h); smear(s, edges, t0, t0 + dur + lag); end = n; return c; },
    /** A walk through points (top left corners), one push a leg. Returns the moment it stands still. */
    walk: (pts, at, per = 0.4, o = {}) => { let t = s.at(at); pts.forEach(([X, Y]) => { c.go({ x: X, y: Y }, t, per, o); t += per + 0.06; }); return t; },
    look: (v, at, dur = 0.16) => { const t = s.at(at); T.lx.to(v[0], t, dur, 'land'); T.ly.to(v[1], t, dur, 'land'); return c; },
    /** Look at a point of its own layer, or at something that moves: fn(t) => [x, y]. */
    watch: (p, at, dur = 0.2) => { const f = typeof p === 'function' ? p : () => p, d = t => { const [X, Y] = f(t), [cx, cy] = mid(t), L = Math.hypot(X - cx, Y - cy) || 1, k = Math.min(1, L / (box(t).w * 0.9)); return [(X - cx) / L * k, (Y - cy) / L * k]; }, t0 = s.at(at); T.lx.to(t => d(t)[0], t0, dur, 'land'); T.ly.to(t => d(t)[1], t0, dur, 'land'); return c; },
    lid: (v, at, dur = 0.1) => { T.op.to(v, s.at(at), dur, 'power2.inOut'); return c; }, blink: (at, v = 1) => { const t = s.at(at); T.op.to(0, t - 0.06, 0.07, 'none'); T.op.to(v, t + 0.05, 0.1, 'none'); return c; },
    /** Run against something and spring back. */
    bump: ([dx, dy], at, d = 0.13) => { const t = s.at(at), e = end; for (const [k, v, w] of [['l', e.x, dx], ['r', e.x + e.w, dx], ['t', e.y, dy], ['b', e.y + e.h, dy]]) { if (!w) continue; T[k].to(v + w, t - d, d, 'power2.in'); T[k].to(v, t, d * 1.8, 'land'); } return c; },
    rim: (color, at = -1) => { const t0 = at === -1 ? -1 : s.at(at); s.onFrame(t => { body.style.stroke = t >= t0 && color ? hue(color) : ''; body.style.strokeWidth = t >= t0 && color ? 9 : 0; }); return c; },
    follow: (fn, at, dur = 0.3, ease = 'grid') => { const t0 = s.at(at); T.l.to(t => fn(t).x, t0, dur, ease); T.r.to(t => fn(t).x + fn(t).w, t0, dur, ease); T.t.to(t => fn(t).y, t0, dur, ease); T.b.to(t => fn(t).y + (fn(t).h ?? fn(t).w), t0, dur, ease); const n = fn(t0 + dur); end = { x: n.x, y: n.y, w: n.w, h: n.h ?? n.w }; return c; },
    show: at => { T.o = track(0).set(1, s.at(at)); return c; }, hide: at => { T.o.set(0, s.at(at)); return c; } };
  return c;
}

// ------------------------------------------------------------------ your hand
const FIST = { point: [[-0.3, 11.6, 4.6, null, 'ink'], [2.55, 4.5, 1.55, 3.4], [4.05, 4.9, 1.45, 3], [1, 4.2, 1.6, 3.6], [-0.85, 6.4, 6.35, 3.8], [-0.85, 0, 1.75, 7.2], [-2.5, 6.1, 1.8, 3.4], [-0.9, 10.2, 5.9, 1.4, 'paper']], grip: [[0.2, 10.4, 4.6, null, 'ink'], [-1.6, 3.4, 7.6, 5.4], [-0.6, 8.8, 5.6, 1.6, 'paper'], [-1.1, 0, 2.3, 6.2]] };
/** The same hand on a canvas. */
export function paintHand(c, x, y, size, rot = 0, arm = 8) { const u = size / 10; c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.scale(u, u); c.lineWidth = 0.5; c.strokeStyle = HUE.ink; for (const [a, b, w, h, f = 'yellow'] of FIST.point) { c.fillStyle = HUE[f]; c.beginPath(); c.rect(a, b, w, h ?? arm); c.fill(); c.stroke(); } c.restore(); }
/** A hand made of rectangles. The tip of its finger is at (x, y). rot 0 points up, 90 to the right. kind 'grip' holds the lower edge of a sheet, with the thumb on top of it. */
export function hand(s, { x = 0, y = 0, size = 200, rot = 0, z = 40, parent, kind = 'point', arm = 60, flip = false } = {}) {
  const root = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z};pointer-events:none`; (parent || s.world).appendChild(root); const g = svg('g', {}, root);
  for (const [a, b, w, h, fill = 'yellow'] of FIST[kind]) svg('rect', { x: a, y: b, width: w, height: h ?? arm, fill: hue(fill), stroke: HUE.ink, 'stroke-width': 0.34, 'stroke-linejoin': 'miter' }, g);
  const T = { x: track(x), y: track(y), rot: track(rot), k: track(1), o: track(1) }; let last;
  s.onFrame(t => { const on = T.o(t) > 0.5, a = T.rot(t), k = T.k(t), u = size / 10 * k, X = T.x(t), Y = T.y(t), q = [on, X.toFixed(2), Y.toFixed(2), a.toFixed(3), u.toFixed(4)].join(); if (q === last) return; last = q; root.style.visibility = on ? '' : 'hidden'; g.setAttribute('transform', `translate(${X} ${Y}) rotate(${a}) scale(${flip ? -u : u} ${u})`); });
  const c = { el: root, T, box: t => ({ x: T.x(t), y: T.y(t), w: 1, h: 1 }), at: t => [T.x(t), T.y(t)],
    /** Arrive at a point at the moment `t`. */
    to: ([X, Y], t, dur = 0.45, { ease = 'grid', rot: a } = {}) => { const t1 = s.at(t), t0 = t1 - dur; T.x.to(X, t0, dur, ease); T.y.to(Y, t0, dur, ease); if (a !== undefined) T.rot.to(a, t0, dur, ease); smear(s, t => [T.x(t), T.y(t)], t0, t1); return c; },
    press: (t, { sfx = 'click', gain = 0 } = {}) => { const k = s.on(t); T.k.to(0.93, k - 0.07, 0.07, 'none'); T.k.to(1, k + 0.05, 0.14, 'land'); if (sfx) s.sfx(sfx, k, { gain }); return c; },
    follow: (fn, at, dur = 0) => { T.x.to(t => fn(t)[0], s.at(at), dur); T.y.to(t => fn(t)[1], s.at(at), dur); return c; },
    show: at => { T.o = track(0).set(1, s.at(at)); return c; }, hide: at => { T.o.set(0, s.at(at)); return c; } };
  return c;
}

// ------------------------------------------------------------------ words as they are said
/** Every word of `html` is there from the moment it is spoken. The words must follow the script from `from` on. `lead` words may stand from the start.
 *  Returns the element. Tags inside html stay; each word becomes a span. */
export function said(s, el, from, { n = 1, at, skip = 0, dim } = {}) {
  const t0 = s.on(from, { n }), i0 = s.words.findIndex(w => Math.abs(w.s - t0) < 1e-6), spans = [];
  const walk = q => { if (q.nodeType === 3) { if (!q.textContent.trim()) return; const f = document.createDocumentFragment(); for (const p of q.textContent.split(/(\s+)/)) { if (!p) continue; if (/^\s+$/.test(p)) f.append(p); else { const w = document.createElement('span'); w.textContent = p; f.append(w); spans.push(w); } } q.replaceWith(f); } else if (q.nodeType === 1 && !q.dataset.still) [...q.childNodes].forEach(walk); }; walk(el);
  const real = spans.filter(w => /[a-z0-9]/i.test(w.textContent)); let k = -1; const T = spans.map(w => { if (real.includes(w)) k++; const word = s.words[Math.min(s.words.length - 1, Math.max(0, i0) + Math.max(0, k) + skip)]; return (at !== undefined ? s.at(at) : word ? word.s - 0.06 : t0); });
  let last = -1; s.onFrame(t => { let m = 0; for (const a of T) if (t >= a) m++; if (m === last) return; last = m; spans.forEach((w, i) => { if (dim) w.style.color = i < m ? '' : dim; else w.style.visibility = i < m ? '' : 'hidden'; }); }); el.times = T; return el;
}
/** Lines of type that keep their breaks. Moved and scaled as one piece: q.go({ x, y, k }, at, dur). marks on words: <em> is a yellow marker that is drawn at `mark`. */
export function lines(s, html, { x = 0, y = 0, k = 1, size = 120, S = 84, weight = 800, lh = 1.02, color = 'ink', z = 8, parent, mark, markDur = 0.4, markColor = 'yellow', at, until, w } = {}) {
  const el = s.html(`<div class="tw-lines">${html}</div>`, parent || s.world); el.style.cssText = `position:absolute;left:0;top:0;${w ? `width:${w}px;` : 'white-space:nowrap;'}transform-origin:0 0;font:${weight} ${size}px/${lh} Archivo;font-variation-settings:'wdth' ${S};letter-spacing:-.018em;z-index:${z};color:${hue(color)}`;
  const T = { x: track(x), y: track(y), k: track(k), o: track(1) }, M = []; let last, ink = [[-1, color]]; if (at !== undefined) T.o = track(0).set(1, s.at(at)); if (until !== undefined) T.o.set(0, s.at(until));
  const mk = el.querySelectorAll('em'); mk.forEach(e => { e.style.cssText = `font-style:normal;background:linear-gradient(${hue(markColor)},${hue(markColor)}) no-repeat 0 62%/0% 86%;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 .06em;margin:0 -.06em`; }); if (mark !== undefined) [].concat(mark).forEach((m, i) => M.push([mk[i], s.at(m)]));
  s.onFrame(t => { const on = T.o(t) > 0.5, c = ink.filter(([a]) => t >= a).at(-1)[1], q = [on, T.x(t).toFixed(2), T.y(t).toFixed(2), T.k(t).toFixed(5), c, ...M.map(([, a]) => clamp((t - a) / markDur).toFixed(3))].join(); if (q === last) return; last = q; el.style.visibility = on ? '' : 'hidden'; el.style.transform = `translate(${T.x(t)}px,${T.y(t)}px) scale(${T.k(t)})`; el.style.color = hue(c); M.forEach(([e, a]) => { const p = clamp((t - a) / markDur); e.style.backgroundSize = `${(1 - (1 - p) ** 3) * 100}% 86%`; }); });
  const c = { el, T, go: (to, at2, dur = 0.6, ease = 'grid') => { const t0 = s.at(at2); for (const n of ['x', 'y', 'k']) if (to[n] !== undefined) T[n].to(to[n], t0, dur, ease); smear(s, t => [T.x(t), T.y(t), T.x(t) + 900 * T.k(t)], t0, t0 + dur); return c; }, ink: (col, at2) => { ink.push([s.at(at2), col]); ink.sort((a, b) => a[0] - b[0]); return c; }, hide: at2 => { T.o.set(0, s.at(at2)); return c; } };
  return c;
}

// ------------------------------------------------------------------ paper
/** Grey lines of a text that is not to be read. */
export const greek = (n, { w = 1000, h = 22, gap = 24, seed = 1, last = 0.6, color = 'bar' } = {}) => Array.from({ length: n }, (_, i) => `<i style="display:block;height:${h}px;margin-bottom:${gap}px;width:${Math.round(w * (i === n - 1 ? last : 0.86 + 0.14 * noise(i, seed)))}px;background:${hue(color)}"></i>`).join('');
/** A plain sheet in our own type. head and date stand on its top edge, tone is the colour of its strip: red for the broker's paper, blue for the AI maker's, ink for a fund's.
 *  Returns the block; put things into sheet.el. start: [box, at, dur, ease] opens it out of a smaller box. roll: [px, at, dur] scrolls the text under its heading, which stays. */
export function sheet(s, { x, y, w, h, head = '', date = '', tone = 'red', z = 6, parent, pad = 54, outline = false, size = 30, body = '', cls = '', start, roll } = {}) {
  const b = block(s, { x, y, w, h, color: TONE.white, z, parent, clip: true, cls, html: `<div style="position:absolute;left:0;top:0;width:${w}px;height:14px;background:${hue(tone)}"></div><div class="tw-roll" style="position:absolute;left:0;top:0;width:${w}px">${body}</div>${head ? `<div class="tw-head" style="position:absolute;left:0;top:14px;width:${w}px;background:${TONE.white};padding:${Math.round(pad * 0.5)}px ${pad}px ${Math.round(pad * 0.3)}px;box-sizing:border-box;font:750 ${size}px/1.16 Archivo;font-variation-settings:'wdth' 92;color:${HUE.ink}">${head}${date ? `<br><span style="font-weight:550;color:#454a52">${date}</span>` : ''}</div>` : ''}` });
  if (start) { const [B, at, dur = 0.46, ease = 'grid'] = start, t0 = s.at(at); for (const [k, a, z1] of [['l', B.x, x], ['r', B.x + B.w, x + w], ['t', B.y, y], ['b', B.y + B.h, y + h]]) b.T[k] = track(a).to(z1, t0, dur, ease); smear(s, t => [b.T.l(t), b.T.r(t), b.T.t(t), b.T.b(t)], t0, t0 + dur); }
  if (roll) { const [by, at, dur = 0.9, ease = 'inout'] = roll, f = track(0).to(-by, s.at(at), dur, ease), e = b.el.querySelector('.tw-roll'); let last; smear(s, t => [f(t)], s.at(at), s.at(at) + dur); s.onFrame(t => { const v = f(t).toFixed(1); if (v !== last) { last = v; e.style.transform = `translateY(${v}px)`; } }); }
  if (outline) b.el.style.boxShadow = `inset 0 0 0 5px ${HUE.ink}`; return b;
}

// ------------------------------------------------------------------ a crowd of squares
/** Many flat squares on one canvas, each on its own tracks. list: [{ x, y, w, h, c, o, tag }].
 *  T.go(i, box, at, dur, { ease, lag }), T.paint(i, colour, at), T.gone(i, at), T.come(i, at). draw(ctx, tile, box, t, colour) paints one square its own way. */
export function crowd(s, list, { z = 5, parent, draw, from = -1, until = 1e9, n = 7, blurOver = 16 } = {}) {
  const Q = list.map((q, i) => ({ ...q, i, T: { l: track(q.x), r: track(q.x + q.w), t: track(q.y), b: track(q.y + (q.h ?? q.w)) }, end: { x: q.x, y: q.y, w: q.w, h: q.h ?? q.w }, ink: [[-1, q.c ?? 'yellow']], on: q.on === undefined ? [[-1, 1]] : [[-1, 0], [s.at(q.on), 1]] })), busy = [], marks = [];
  const at = (arr, t) => { let v = arr[0][1]; for (const [a, x] of arr) { if (t < a) break; v = x; } return v; }, box = (q, t) => { const l = q.T.l(t), a = q.T.t(t); return { x: l, y: a, w: q.T.r(t) - l, h: q.T.b(t) - a }; };
  const paint = (c, t) => { for (const q of Q) { if (!at(q.on, t)) continue; const b = box(q, t); if (b.w < 0.3 || b.h < 0.3) continue; const k = hue(at(q.ink, t)); if (draw) { if (draw(c, q, b, t, k) !== true) continue; } c.fillStyle = k; c.fillRect(b.x, b.y, b.w, b.h); } };
  const el = plate(s, paint, { z, parent: parent || s.world, from: s.at(from), until: s.at(until), n, key: t => { for (const [a, b] of busy) if (t >= a && t <= b) return NaN; let k = 0; for (const m of marks) if (t >= m) k++; return `${k} ${busy.filter(([, b]) => t > b).length}`; }, blur: t => busy.some(([a, b, v]) => v && t > a && t < b) });
  const c = { el, Q, box: (i, t) => box(Q[i], t), mark: (a, b) => { if (b === undefined) marks.push(s.at(a)); else busy.push([s.at(a), s.at(b), false]); return c; },
    go: (i, to, t, dur = 0.5, { ease = 'grid', lag = 0.05 } = {}) => { const q = Q[i], t0 = s.at(t), e = q.end, m = { x: to.x ?? e.x, y: to.y ?? e.y, w: to.w ?? e.w, h: to.h ?? to.w ?? e.h }; const pair = (a, b, a0, a1, b0, b1) => { const plus = a1 + b1 > a0 + b0, still = a1 === a0 || b1 === b0; q.T[a].to(a1, t0 + (plus && !still ? lag : 0), dur, ease); q.T[b].to(b1, t0 + (!plus && !still ? lag : 0), dur, ease); };
      pair('l', 'r', e.x, m.x, e.x + e.w, m.x + m.w); pair('t', 'b', e.y, m.y, e.y + e.h, m.y + m.h); const far = Math.hypot(m.x - e.x, m.y - e.y); q.end = m; busy.push([t0, t0 + dur + lag + 0.02, far / dur / 30 * 2 > blurOver]); return c; },
    paint: (i, col, t) => { const a = s.at(t); Q[i].ink.push([a, col]); Q[i].ink.sort((p, q) => p[0] - q[0]); marks.push(a); return c; },
    come: (i, t) => { const a = s.at(t); Q[i].on = [[-1, 0], [a, 1]]; marks.push(a); return c; }, gone: (i, t) => { const a = s.at(t); Q[i].on.push([a, 0]); marks.push(a); return c; } };
  return c;
}

// ------------------------------------------------------------------ drawings with a few parameters
export const P = (t, a, d = 0.5, e = 'grid') => ease(e)(clamp((t - a) / d));
/** A canvas whose picture depends only on the numbers that params(t) returns. It is redrawn when one of them changes, and blurred between the moments listed in `fast`. */
export function draw(s, params, paint, { z = 5, parent, from = -1, until = 1e9, under, n = 7, fast = [] } = {}) { const F = fast.map(([a, b]) => [s.at(a), s.at(b)]); return plate(s, (c, t) => paint(c, params(t), t), { z, parent: parent || s.world, from: from === -1 ? -1 : s.at(from), until: s.at(until), under, n, key: t => Object.values(params(t)).map(v => (typeof v === 'number' ? v.toFixed(3) : v)).join(), blur: t => F.some(([a, b]) => t > a && t < b) }); }
/** Company N is a chip maker: a thousand dollars of it is a chip, u wide with its top left corner at (x, y): an ink square with yellow pins.
 *  cut: [y0, y1] in parts of u shows only that slice of it, so twenty slices of 5% make one chip. p uncovers it from the left. */
export function chip(c, x, y, u, { cut = [0, 1], color = 'ink', letter = 'yellow', p = 1 } = {}) {
  const [a, b] = cut; if (b <= a || p <= 0) return; const whole = a <= 0 && b >= 1 && p >= 1; if (!whole) { c.save(); c.beginPath(); c.rect(x, y + a * u, u * p, (b - a) * u); c.clip(); } c.fillStyle = hue(color); c.fillRect(x, y, u, u);
  if (letter) { c.fillStyle = hue(letter); for (const k of [0.2, 0.4, 0.6, 0.8]) { const w = 0.055 * u, l = 0.085 * u, q = k * u - w / 2; c.fillRect(x + q, y, w, l); c.fillRect(x + q, y + u - l, w, l); c.fillRect(x, y + q, l, w); c.fillRect(x + u - l, y + q, l, w); }
    if (u > 20) { c.font = `800 ${u * 0.62}px Archivo`; c.fontStretch = 'normal'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('N', x + u / 2, y + u * 0.715); c.textAlign = 'left'; } }
  if (!whole) c.restore();
}

/** A cable with a plug, from (x0, y0) to its end. sag is how far it hangs through, a the way the plug points (0 is right). */
export const cable = (c, [x0, y0], [x1, y1], sag = 0, a = 0) => { c.strokeStyle = HUE.ink; c.lineWidth = 26; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(lerp(x0, x1, 0.35), y0 + sag, lerp(x0, x1, 0.7), y1 + sag * 0.2, x1, y1); c.stroke(); c.save(); c.translate(x1, y1); c.rotate(a); c.fillStyle = HUE.ink; c.fillRect(-10, -44, 92, 88); c.fillRect(82, -28, 42, 14); c.fillRect(82, 14, 42, 14); c.restore(); };
/** Three things to look for before you sign, as empty outlines with two blank lines under each: an eye, a coin, a switch, a third of the frame each. 'promise' announces them, 'connect' fills them in at the same place.
 *  at: the moment each outline starts to be drawn. bars: when the two walls between the thirds come down. */
export function three(s, parent, at, { color = 'ink', bars = -1, z = 3 } = {}) {
  const A = at.map(a => (a === -1 ? -9 : s.at(a))); [0, 1].forEach(i => { const b = block(s, { x: 632 + i * 640, y: 0, w: 16, h: bars === -1 ? 1080 : 0, color: 'ink', z: 6, parent }); if (bars !== -1) b.go({ h: 1080 }, s.at(bars) + i * 0.1, 0.3, { lag: 0 }); });
  const ring = (c, x, y, r, p) => { if (p <= 0) return; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); c.stroke(); }, box = (c, x, y, w, h, p) => { if (p <= 0) return; let d = p * 2 * (w + h); c.beginPath(); c.moveTo(x, y); for (const [X, Y, l] of [[x + w, y, w], [x + w, y + h, h], [x, y + h, w], [x, y, h]]) { const q = clamp(d / l), [px, py] = c.at2 || [x, y]; c.at2 = [lerp(px, X, q), lerp(py, Y, q)]; c.lineTo(...c.at2); d -= l; if (d <= 0) break; } c.at2 = null; c.stroke(); };
  return draw(s, t => ({ a: P(t, A[0], 0.55, 'inout'), b: P(t, A[1], 0.5, 'inout'), c: P(t, A[2], 0.45, 'inout') }), (c, q) => { const one = p => clamp(p / 0.7), two = p => clamp((p - 0.55) / 0.45); c.strokeStyle = hue(color); c.lineWidth = 14; c.setLineDash([42, 26]); ring(c, 320, 310, 169, one(q.a)); ring(c, 320, 310, 84, two(q.a)); ring(c, 960, 310, 169, one(q.b)); box(c, 914, 264, 92, 92, two(q.b)); box(c, 1417, 127, 366, 386, one(q.c)); box(c, 1496, 184, 208, 80, two(q.c)); c.setLineDash([]); c.fillStyle = hue(color); [q.a, q.b, q.c].forEach((p, i) => [540, 400].forEach((w, j) => c.fillRect(52 + i * 640, 700 + j * 124, w * clamp((p - 0.3 - j * 0.3) / 0.4), 14))); }, { parent, z });
}

/** A flat door in perspective, hinged on one side: q.swing(k, at, dur), 0 is shut and 1 stands at a right angle to the wall. text: from when its words are there. */
export function panel(s, { x, y, w, h, color = 'red', z = 5, parent, html = '', hinge = 'left', open = 0, line = 14, text = -1, vanish = false }) {
  const el = s.html('<div></div>', parent || s.world); el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;box-sizing:border-box;border:${line}px solid ${HUE.ink};background:${hue(color)};z-index:${z};transform-origin:${hinge} 50%;backface-visibility:hidden`; el.innerHTML = `<div style="position:absolute;inset:0">${html}</div>`; const T = track(open), inn = el.firstElementChild, t1 = text === -1 ? -1 : s.at(text); let last;
  s.onFrame(t => { const k = T(t), on = t >= t1 && k < 0.9, q = k.toFixed(4) + on; if (q === last) return; last = q; if (vanish) el.style.visibility = k > 0.98 ? 'hidden' : ''; inn.style.visibility = on ? '' : 'hidden'; inn.dataset.lint = k > 0 ? 'off' : ''; el.style.transform = k ? `perspective(2600px) rotateY(${(hinge === 'left' ? -1 : 1) * k * 89}deg)` : ''; });
  const c = { el, T, swing: (k, at, dur = 0.42, ease = 'grid') => { const t0 = s.at(at); T.to(k, t0, dur, ease); s.blur(t0, dur); return c; } }; return c;
}
/** A padlock in an svg, w wide, the top left corner of its body at (x, y). set(1) is shut, set(0) stands open. */
export function padlock(root, { x, y, w, color = 'ink', hole = 'yellow' }) {
  const g = svg('g', {}, root), sh = svg('path', { d: `M${x + w * 0.2} ${y + w * 0.1}V${y - w * 0.2}A${w * 0.3} ${w * 0.3} 0 0 1 ${x + w * 0.8} ${y - w * 0.2}V${y + w * 0.1}`, fill: 'none', stroke: hue(color), 'stroke-width': w * 0.15 }, g), b = svg('rect', { x, y, width: w, height: w * 0.8, fill: hue(color) }, g); svg('circle', { cx: x + w / 2, cy: y + w * 0.33, r: w * 0.1, fill: hue(hole) }, g); svg('rect', { x: x + w * 0.455, y: y + w * 0.35, width: w * 0.09, height: w * 0.24, fill: hue(hole) }, g); let last;
  return { g, body: b, set: k => { const q = (-w * 0.3 * (1 - k)).toFixed(2); if (q !== last) { last = q; sh.setAttribute('transform', `translate(0 ${q})`); } } };
}
/** An empty svg over the frame. */
export function paper(parent, z = 5) { const r = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); r.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z};pointer-events:none`; parent.appendChild(r); return r; }

/** A letter that fills the frame: a title, grey lines, and a rule with an x and nothing on it. The rule lies at y = 830. Returns the title. */
export function letter(s, parent, { title = 'Order', w = 760, z = 2, x = 210 } = {}) {
  block(s, { x, y: 70, w: 1500, h: 1100, color: TONE.white, z, parent, html: `<i style="position:absolute;left:0;top:0;width:100%;height:46px;background:${HUE.red}"></i><div style="position:absolute;left:80px;top:372px">${greek(3, { w: 1300, h: 34, gap: 34, seed: 4 })}</div><i style="position:absolute;left:200px;top:760px;width:1220px;height:14px;background:${HUE.ink}"></i>` });
  elastic(s, 'x', { x: x + 80, y: 744, w: 86, h: 94, ref: 'x', z: z + 2, parent, lint: false }); return elastic(s, title, { x: x + 80, y: 170, w, h: 200, z: z + 2, parent, lint: false });
}
/** One tile of a directory: a mark, a name and a line that nobody has to read. */
export const card = i => { const k = Math.floor(noise(i, 2) * 4), red = i === 9, c = red ? HUE.red : k % 2 ? TONE.grey : HUE.ink; return `<i style="position:absolute;left:24px;top:24px;width:86px;height:86px;background:${c};${red ? '' : k === 1 ? 'border-radius:50%;' : k === 2 ? 'transform:rotate(45deg) scale(.74);' : ''}"></i><i style="position:absolute;left:24px;top:136px;width:${140 + 50 * noise(i, 5)}px;height:16px;background:${TONE.bar}"></i><i style="position:absolute;left:24px;top:162px;width:${90 + 50 * noise(i, 6)}px;height:12px;background:${TONE.bar}"></i>`; };
/** A line that has to stay readable while something else is shown: 40 px on its own white plate, always in the same place. */
export function strip(s, html, at, until, { y = 862, x = 60, color = 'white', ink = 'ink', z = 70, size = 40 } = {}) {
  const el = s.html(`<div class="tw-strip">${html}</div>`, s.hud), a = s.at(at), b = until === undefined ? 1e9 : s.at(until); el.style.cssText = `position:absolute;left:${x}px;top:${y}px;height:68px;padding:0 26px;box-sizing:border-box;white-space:nowrap;background:${hue(color)};color:${hue(ink)};font:650 ${size}px/68px Archivo;font-variation-settings:'wdth' 90;letter-spacing:-.008em;z-index:${z}`;
  s.onFrame(t => { hidden(el, t >= a && t < b); const p = P(t, a, 0.3); el.style.clipPath = p < 1 ? `inset(0 ${100 - 100 * p}% 0 0)` : ''; }); return el;
}

// ------------------------------------------------------------------ the two doors, seen from inside
export const D = { y: 290, h: 622, w: 330, x: [255, 1335], floor: 912, tone: ['blue', 'red'] };
/** The wall with its doors. open: how far each leaf stands open at the start, 0 to 1. d.swing(i, k, at, dur) turns a leaf on its hinge. */
export function facade(s, parent, { doors = [0, 1], open = [0, 0], nums = true, behind = 'paper', z = 4, floor = true, hinge = [0, 0], rise } = {}) {
  const root = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); root.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z};pointer-events:none`; parent.appendChild(root);
  const front = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); front.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z + 4};pointer-events:none`; parent.appendChild(front);
  if (floor) svg('rect', { x: -3000, y: D.floor, width: 8000, height: 14, fill: HUE.ink }, root); const S = [];
  doors.forEach(i => {
    const x = D.x[i], g = svg('g', {}, root), f = svg('g', {}, front), b = 20; const gap = svg('rect', { x, y: D.y, width: D.w, height: D.h, fill: hue(behind) }, g);
    svg('path', { d: `M${x - b / 2} ${D.floor}V${D.y - b / 2}H${x + D.w + b / 2}V${D.floor}`, fill: 'none', stroke: HUE.ink, 'stroke-width': b }, g); const leaf = svg('path', { fill: HUE[D.tone[i]], stroke: HUE.ink, 'stroke-width': 7, 'stroke-linejoin': 'miter' }, f), num = svg('g', {}, f), txt = svg('text', { x: 40, y: 250, 'font-size': 280, 'text-anchor': 'start' }, num), knob = svg('rect', { width: 26, height: 60, fill: HUE.ink }, f);
    txt.textContent = i + 1; txt.style.cssText = `font-family:Archivo;font-weight:800;fill:${i ? HUE.ink : HUE.paper};font-variation-settings:'wdth' 100;letter-spacing:-.04em`; if (!nums) txt.style.display = 'none'; txt.dataset.lint = 'off';
    const T = track(open[i] ?? 0), H = hinge[i]; let last; S[i] = { T, gap, g, f, leaf, num };
    s.onFrame(t => { const k = T(t), q = k.toFixed(4); if (q === last) return; last = q; const a = k * 1.45, c = Math.cos(a), e = Math.sin(a) * 58, X = u => (H ? x + D.w - u * c : x + u * c), fx = X(D.w); leaf.setAttribute('d', `M${X(0)} ${D.y}L${fx} ${D.y - e}V${D.floor + e * 0.5}L${X(0)} ${D.floor}Z`);
      const sk = -0.62 * e / D.w; num.setAttribute('transform', H ? `matrix(${c} ${-sk} 0 1 ${x + D.w - D.w * c} ${D.y + sk * D.w})` : `matrix(${c} ${sk} 0 1 ${x} ${D.y})`); num.style.visibility = c > 0.16 ? '' : 'hidden'; const kx = H ? fx + 20 * c : fx - 46 * c; knob.setAttribute('x', kx); knob.setAttribute('width', Math.max(2, 26 * c)); knob.setAttribute('y', D.y + D.h * 0.5); });
  });
  const c = { root, front, S, swing: (i, k, at, dur = 0.6, ease = 'grid') => { S[i].T.to(k, s.at(at), dur, ease); s.blur(s.at(at), dur); return c; }, box: i => ({ x: D.x[i], y: D.y, w: D.w, h: D.h }) }; return c;
}

// ------------------------------------------------------------------ the plan of the room
export const G = { top: 78, bot: 918, L: [210, 450, 810, 1110, 1770], front: 480, back: 1410, win: [300, 560], door: [650, 800],
  room: { x: 510, y: 78, w: 900, h: 840 }, board: { x: 545, y: 78, w: 246, h: 168 }, desk: { x: 1130, y: 380, w: 190, h: 190 }, safe: { x: 1206, y: 92, w: 190, h: 190 }, yard: { x: 1440, y: 330, w: 480, h: 588 }, cup: { x: 510, y: 575, w: 56, h: 62 },
  at: [[96, 470], [336, 375], [696, 290], [996, 420], [1656, 440]], size: 110 };
/** Where the AI goes when it walks from one line to the next. */
export const WAY = { 1: [[336, 470], [336, 375]], 2: [[336, 670], [560, 670], [696, 670], [696, 290]], 3: [[996, 290], [996, 420]], 4: [[996, 670], [1150, 670], [1656, 670], [1656, 440]] };

/** The room from above. Everything is there from the start unless `build` gives it a moment: { floor, walls, safe, line: [t0 .. t4], board, desk, doors, window, carpet }.
 *  Returns what scenes need to move: line(n) lights a number, door(i, k, at), shut(at), sight, letter, notes and so on. */
export function plan(s, parent, { build = {}, yard = 'paper', lit = [], numbers = true, carpet = true, letter = true, notes = 0, slabs = true, z = 2 } = {}) {
  const R = {}, P = s.html('<div style="position:absolute;left:0;top:0;width:1920px;height:1080px"></div>', parent), svgOn = (zz, on = P) => { const r = svg('svg', { width: 1920, height: 1080, viewBox: '0 0 1920 1080' }); r.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${zz};pointer-events:none`; on.appendChild(r); return r; }; P.style.zIndex = z; R.house = P;
  const from = (el, key) => { if (build[key] === undefined) return el; const a = s.at(build[key]); s.onFrame(t => hidden(el, t >= a)); return el; };
  // the street: paper, with the joints of its slabs
  if (slabs) { const r = svgOn(z - 1, parent), bits = []; for (let y = -12; y < 9; y++) for (let x = -14; x < 4; x++) { const X = 480 - (x + 1) * 150 - (y & 1 ? 75 : 0), Y = y * 150 + 18; if (X < 480) bits.push(`M${X} ${Y}V${Y + 150}`); } for (let y = -12; y < 9; y++) bits.push(`M-2200 ${y * 150 + 18}H480`); svg('path', { d: bits.join(''), stroke: TONE.slab, 'stroke-width': 5, fill: 'none' }, r); R.street = from(r, 'street'); }
  /** The whole building slides off, and the street stays. */
  R.leave = (at, dur = 0.7, dx = 2300) => { const f = track(0).to(dx, s.at(at), dur, 'leave'); smear(s, t => [f(t)], s.at(at), s.at(at) + dur); s.onFrame(t => { P.style.transform = f(t) ? `translateX(${f(t)}px)` : ''; }); return R; };
  // the yard behind the back door
  const Y = G.yard; R.yard = block(s, { ...Y, color: hue(yard), z: z, parent: P }); if (build.yard !== undefined) R.yard.show(build.yard);
  // floor and walls
  const F = G.room; R.floor = block(s, { ...F, color: 'yellow', z, parent: P }); if (build.floor !== undefined) { const f = build.floor; R.floor.T.l = track(f.box.x); R.floor.T.r = track(f.box.x + f.box.w); R.floor.T.t = track(f.box.y); R.floor.T.b = track(f.box.y + f.box.h); R.floor.go({ ...F }, f.at, f.dur ?? 0.7); }
  const W = 30, wall = (x, y, w, h, k = 0, dir = 'x') => { const b = block(s, { x, y, w, h, color: 'ink', z: z + 6, parent: P }); if (build.walls !== undefined) { const t = s.at(build.walls) + k; if (dir === 'x') { b.T.r = track(x).to(x + w, t, 0.45, 'grid'); } else b.T.b = track(y).to(y + h, t, 0.45, 'grid'); } return b; };
  const [wa, wb] = G.win, [da, db] = G.door; R.walls = [wall(480, 48, 960, W, 0), wall(480, G.bot, 960, W, 0.1), wall(480, 48, W, wa - 48, 0.12, 'y'), wall(480, wb, W, da - wb, 0.2, 'y'), wall(480, db, W, G.bot + W - db, 0.26, 'y'), wall(1410, 48, W, da - 48, 0.3, 'y'), wall(1410, db, W, G.bot + W - db, 0.4, 'y')];
  // numbers painted on the floor, and the five lines
  const tones = [TONE.slab, TONE.slab, TONE.floor, TONE.floor, yard === 'paper' ? TONE.slab : TONE.deep]; R.num = []; R.line = [];
  G.L.forEach((x, i) => {
    const top = i === 4 ? Y.y : G.top, h = (i === 4 ? Y.y + Y.h : G.bot) - top, on = i < 2 ? parent : P, b = block(s, { x: x - 5, y: top, w: 10, h, color: 'ink', z: i < 2 ? z - 1 : z + 1, parent: on }), t0 = build.line && s.at(build.line[i]); if (build.line) { b.T.b = track(top).to(top + h, t0, 0.4, 'grid'); } R.line.push(b);
    if (!numbers) return; const e = elastic(s, String(i), { x: x - 190, y: 640, w: 155, h: 220, ref: 'fig', color: tones[i], z: i < 2 ? z - 1 : z + 1, parent: on, lint: false }), sw = [[-1, lit.includes(i) ? 1 : 0]]; if (build.line) e.show(t0 + 0.1); let was; s.onFrame(t => { let v = 0; for (const [a, k] of sw) { if (t < a) break; v = k; } if (v !== was) { was = v; e.node.style.fill = v ? HUE.ink : tones[i]; } });
    R.num.push({ e, light: (k, at) => { sw.push([s.at(at), k]); sw.sort((a, b) => a[0] - b[0]); } });
  });
  /** Only number n is ink from this moment on. */
  R.stand = (n, at) => { R.num.forEach((q, i) => q.light(i === n ? 1 : 0, at)); return R; };
  // the window: a gap with two panes
  const win = from(svgOn(z + 7), 'window'); svg('rect', { x: 480, y: wa, width: W, height: wb - wa, fill: '#fff' }, win); svg('path', { d: `M483 ${wa}V${wb}M507 ${wa}V${wb}M480 ${(wa + wb) / 2}H510`, stroke: HUE.ink, 'stroke-width': 6, fill: 'none' }, win); R.window = win;
  R.shutter = block(s, { x: 474, y: wa, w: 42, h: 0, color: 'ink', z: z + 9, parent: P });
  // the doors: a leaf on its hinge and the arc it may turn through. 1 is wide open
  R.leaf = [0, 1].map(i => {
    const r = from(svgOn(z + 8), 'doors'), x = i ? 1425 : 495, col = i ? HUE.red : HUE.blue, hy = da; svg('rect', { x: x - 15, y: da, width: W, height: db - da, fill: HUE.paper }, r); const arc = svg('path', { fill: 'none', stroke: HUE.ink, 'stroke-width': 4 }, r), leaf = svg('rect', { x: -9, y: 0, width: 18, height: db - da, fill: col, stroke: HUE.ink, 'stroke-width': 4 }, r), T = track(0); let last;
    s.onFrame(t => { const k = T(t), q = k.toFixed(4); if (q === last) return; last = q; const a = k * -88; leaf.setAttribute('transform', `translate(${x} ${hy}) rotate(${a})`); const L = db - da, rr = a * Math.PI / 180, ex = x - Math.sin(rr) * L, ey = hy + Math.cos(rr) * L; arc.setAttribute('d', Math.abs(a) > 2 ? `M${x} ${hy + L}A${L} ${L} 0 0 0 ${ex} ${ey}` : ''); });
    return { T, swing: (k, at, dur = 0.5, ease = 'grid') => T.to(k, s.at(at), dur, ease) }; });
  R.door = (i, k, at, dur, ease) => { R.leaf[i].swing(k, at, dur, ease); return R; };
  // what the AI sees through the glass: a wedge of lighter floor
  const sg = svgOn(z), wedge = svg('path', { fill: TONE.lit }, sg), clipId = `room-${s.id}-${Math.round(noise(P.childNodes.length, 3) * 1e6)}`; sg.insertAdjacentHTML('afterbegin', `<clipPath id="${clipId}"><rect x="510" y="78" width="900" height="840"/></clipPath>`); wedge.setAttribute('clip-path', `url(#${clipId})`); const K = track(0); R.sight = K; let kl;
  s.onFrame(t => { const k = K(t), q = k.toFixed(4); if (q === kl) return; kl = q; const ex = 400, ey = 430, far = 1600, y = b => ey + (b - ey) / (510 - ex) * (far - ex) * 1; const m = (wa + wb) / 2, a = lerp(m, wa, k), b = lerp(m, wb, k); wedge.setAttribute('d', k > 0.001 ? `M510 ${a}L${far} ${y(a)}V${y(b)}L510 ${b}Z` : ''); });
  // what you own: fifty squares on the floor, a thousand dollars each
  if (carpet) { const r = from(svgOn(z + 3), 'carpet'), C = [], X = 548, p = 25; for (let i = 0; i < 50; i++) C.push(svg('rect', { x: X + (i % 10) * p, y: 440 + Math.floor(i / 10) * p, width: p - 5, height: p - 5, fill: HUE.yellow, stroke: HUE.ink, 'stroke-width': 3 }, r)); R.carpet = C; R.pop = (at, dur = 0.8) => { const t0 = s.at(at); s.onFrame(t => { if (t < t0 - 0.1 || t > t0 + dur + 0.5) { if (R._pop) { C.forEach(c => c.setAttribute('fill', HUE.yellow)); R._pop = 0; } return; } R._pop = 1; C.forEach((c, i) => { const a = t0 + (i % 10) / 10 * dur + Math.floor(i / 10) * 0.03; c.setAttribute('fill', t > a && t < a + 0.22 ? '#fff' : HUE.yellow); }); }); }; }
  // pinboard and notes
  const B = G.board, bo = from(svgOn(z + 3), 'board'); svg('rect', { x: B.x, y: B.y + 6, width: B.w, height: B.h, fill: HUE.paper, stroke: HUE.ink, 'stroke-width': 12 }, bo); R.board = bo; R.notes = [];
  R.note = (word, i, at, sfx = 'stamp') => { const x = B.x + 16 + i * 112, y = B.y + 30, b = block(s, { x, y, w: 102, h: 118, color: 'blue', z: z + 5, parent: P, html: `<b data-lint="off" style="position:absolute;left:9px;top:8px;font:750 30px/1 Archivo;font-variation-settings:'wdth' 80;color:${HUE.paper}">${word}</b><i style="position:absolute;left:10px;top:54px;width:74px;height:7px;background:${HUE.paper}"></i><i style="position:absolute;left:10px;top:72px;width:58px;height:7px;background:${HUE.paper}"></i><i style="position:absolute;left:10px;top:90px;width:66px;height:7px;background:${HUE.paper}"></i>` }); if (at !== undefined) { b.show(at); if (sfx) s.sfx(sfx, at, { gain: -6 }); } R.notes.push(b); return b; };
  for (let i = 0; i < notes; i++) R.note(['Alert', 'List'][i], i);
  // desk, your chair, and a letter on the desk
  const K2 = G.desk, de = from(svgOn(z + 3), 'desk'); svg('rect', { x: K2.x, y: K2.y, width: K2.w, height: K2.h, fill: HUE.ink }, de); svg('rect', { x: K2.x + K2.w + 12, y: K2.y + 48, width: 58, height: 94, fill: HUE.yellow, stroke: HUE.ink, 'stroke-width': 8 }, de); R.desk = de;
  if (letter) { const le = block(s, { x: K2.x + 34, y: K2.y + 30, w: 116, h: 134, color: TONE.white, z: z + 5, parent: P, html: order() }); R.letter = le; if (build.letter !== undefined) le.show(build.letter); }
  // the safe: a seam, two hinges, four holes where a handle would sit. It never opens
  const sa = from(svgOn(z + 4), 'safe'); safeArt(sa, G.safe); R.safe = sa;
  // the cupboard with the off switch, on the wall between window and door
  const cu = from(svgOn(z + 9), 'cup'); svg('rect', { x: G.cup.x, y: G.cup.y, width: G.cup.w, height: G.cup.h, fill: HUE.red, stroke: HUE.ink, 'stroke-width': 6 }, cu); const lever = svg('rect', { x: G.cup.x + 20, y: G.cup.y + 12, width: 16, height: 26, fill: HUE.paper }, cu); R.cup = cu; R.lever = at => { const a = s.at(at); s.onFrame(t => lever.setAttribute('y', G.cup.y + (t < a ? 12 : 24))); };
  // the fence around the yard, post by post
  R.fence = (at = -1, dur = 1.2, { sign = true } = {}) => { const r = svgOn(z + 6), t0 = at === -1 ? -1 : s.at(at), pts = []; for (let x = Y.x + 46; x < Y.x + Y.w - 20; x += 62) pts.push([x, Y.y]); for (let y = Y.y + 36; y < Y.y + Y.h - 20; y += 62) pts.push([Y.x + Y.w, y, 1]); for (let x = Y.x + Y.w - 32; x > Y.x + 20; x -= 62) pts.push([x, Y.y + Y.h]); const E = pts.map(([x, y, v]) => svg('rect', { x: x - (v ? 34 : 9), y: y - (v ? 9 : 34), width: v ? 68 : 18, height: v ? 18 : 68, fill: HUE.ink }, r)), rail = [[Y.x, Y.y - 6, 0], [Y.x + Y.w - 6, Y.y, 1], [Y.x, Y.y + Y.h - 6, 0]].map(([x, y, v]) => svg('rect', { x, y, width: v ? 12 : Y.w, height: v ? Y.h : 12, fill: HUE.ink }, r)); let last; s.onFrame(t => { const k = t0 < 0 ? 1 : clamp((t - t0) / dur), q = k.toFixed(3); if (q === last) return; last = q; E.forEach((e, i) => hidden(e, k >= (i + 0.5) / E.length)); rail.forEach((e, i) => { const p = clamp(k * 3 - i); if (i === 1) e.setAttribute('height', Y.h * p); else e.setAttribute('width', Y.w * p); if (i === 2) e.setAttribute('x', Y.x + Y.w * (1 - p)); }); }); if (sign) { const b = block(s, { x: Y.x + 40, y: Y.y - 48, w: 326, h: 96, color: 'ink', z: z + 8, parent: P, html: `<b style="position:absolute;left:0;right:0;top:23px;text-align:center;font:750 50px/1 Archivo;font-variation-settings:'wdth' 84;color:${HUE.paper}">AI Partition</b>` }); if (t0 >= 0) b.show(t0 + dur); R.sign = b; } return R; };
  return R;
}
/** The safe, drawn into an svg group at any size. */
export function safeArt(root, { x, y, w, h = w }) { const u = w / 190, r = (a, b, c, d, fill, extra = {}) => svg('rect', { x: x + a * u, y: y + b * u, width: c * u, height: d * u, fill, ...extra }, root); r(0, 0, 190, 190, HUE.ink); r(21, 21, 148, 148, 'none', { stroke: HUE.yellow, 'stroke-width': 5 * u }); r(8, 46, 20, 28, HUE.yellow); r(8, 116, 20, 28, HUE.yellow); for (const [a, b] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) svg('circle', { cx: x + (112 + a) * u, cy: y + (95 + b) * u, r: 4.6 * u, fill: HUE.yellow }, root); return root; }
/** An order that is written out and not signed, 116 by 134 units: a red strip, lines, a rule with an x and nothing on it. */
export function order({ title = 'Order' } = {}) { const g = (l, t, w, c = TONE.bar, h = 7) => `<i style="position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;background:${c}"></i>`; return `<i style="position:absolute;left:0;top:0;width:100%;height:9px;background:${HUE.red}"></i><b data-lint="off" style="position:absolute;left:12px;top:17px;font:800 24px/1 Archivo;font-variation-settings:'wdth' 92;color:${HUE.ink}">${title}</b>${g(12, 48, 88)}${g(12, 62, 72)}${g(12, 76, 80)}<b style="position:absolute;left:11px;top:97px;font:700 16px/1 Archivo;color:${HUE.ink}">x</b>${g(24, 113, 80, HUE.ink, 3)}`; }
