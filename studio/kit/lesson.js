// The course look: one whiteboard, real windows standing on it, and a pen that can write over both.
//
//   import { lesson } from 'kit/lesson.js'; import * as A from 'kit/looks/marker-art.js'; import * as O from 'kit/looks/marker-office.js';
//   export default lesson({
//     board: (b, T) => {                                   // the whiteboard, drawn once for the whole lecture. T('scene', 'phrase') -> film second
//       O.bigTent(b.add(3400, 900)).draw(T('open', 'tents'), 0.9); },
//     scenes: {
//       paste: (s, L) => {                                 // s is the ordinary scene, L is the desk of this lecture
//         L.start(960, 540); const f = L.file({ x: 60, y: 90, w: 860, h: 850, title: '1-meeting-notes.txt', text: NOTES });
//         L.hl([f.el, 'kofi will go'], 'Kofi takes it'); L.to([f.el, 'kofi will go'], 'Kofi takes it', { view: f.el });
//       } } });
//
// Board, windows and pen share one camera (s.cam). World units are frame pixels at zoom 1; put drawings and windows at different places
// ("stations") and travel between them with L.fly(). A scene starts where L.start() says, so two scenes that start and end at the same
// place cut without a jump.
//
// A target is a selector, an element, a box {x, y, w, h}, or [root, 'words in it', n]: the words are found letter for letter, or the scene fails.
// Pens: red is you, checking. Blue is what the answer or the file says. Yellow is the line that matters now. Black draws.
import { interpolateZoom } from 'd3';
import { Board, INK, reseed } from './looks/marker.js';
import { box, clamp, lerp, place } from './core.js';
import { win, chat, cursor } from './ui.js';

const el = (css, html = '', parent, cls = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; if (cls) e.className = cls; parent?.appendChild(e); return e; };
const UI = "'Schibsted Grotesk'";

// ------------------------------------------------------------------ boards that follow the scene's camera
/** A marker board seen through s.cam. solid: the wall itself (white, dotted). Otherwise clear film laid over the windows.
 *  It repaints only when something on it moves, starts or stops, or when the lines are redrawn (five times a second): a still moment costs nothing. */
class Sheet extends Board {
  constructor(ep, { dots = 0, solid = false, hz = 5 } = {}) { super(ep, { dots, drift: 0 }); this.isWall = solid; this.hz = hz; this.stuck = []; }
  camera() { const { cam: c, driftV: d } = this.s; return { x: c.x + d.x, y: c.y + d.y, z: c.zoom * d.z, r: c.rot }; }
  /** Keep a drawing on a piece of the page, also when that scrolls, slides or grows. */
  stick(g, node) { this.stuck.push({ g, node, o: box(this.s, node), x: g.base.x, y: g.base.y }); return g; }
  /** When does anything change? [sorted instants, stretches of movement] */
  plan() {
    if (this._plan) return this._plan; const at = [], run = [], ok = v => Number.isFinite(v) && at.push(v), span = (a, b) => { run.push([a, b]); ok(a); ok(b); };
    const go = g => { ok(g.from); ok(g.to); for (const [a, b] of g.spans || []) { ok(a); ok(b); } for (const m of g.moves) span(m.t, m.t + m.d); if (g.eraser) span(g.eraser.t0, g.eraser.t1); if (g.live && !g.calm) span(g.from, g.to); for (const q of g.kids) q.kids ? go(q) : span(q.t0, q.t1); };
    go(this); for (const g of this.tops) go(g); return (this._plan = [at.sort((a, b) => a - b), run.filter(([a, b]) => b > a)]);
  }
  frame(ctx, T, spare) {
    const cam = this.camera(), [at, run] = this.plan(), k = [0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2, 1][Math.floor(T * this.hz + 1e-4) % 12];
    let moved = ''; if (this.stuck.length) { const R = this.s.root.getBoundingClientRect(), u = R.width / this.W; for (const q of this.stuck) { if (T < q.g.from - 0.1 || T >= q.g.to) continue; const r = q.node.getBoundingClientRect(), x = ((r.left - R.left) / u - this.W / 2) / cam.z + cam.x, y = ((r.top - R.top) / u - this.H / 2) / cam.z + cam.y; const dx = Math.abs(x - q.o.x) < 1.2 ? 0 : x - q.o.x, dy = Math.abs(y - q.o.y) < 1.2 ? 0 : y - q.o.y; q.g.base.x = q.x + dx; q.g.base.y = q.y + dy; moved += dx.toFixed(1) + ',' + dy.toFixed(1) + ';'; } }
    let n = 0; for (const t of at) { if (t > T) break; n++; } const sig = [k, n, cam.x.toFixed(2), cam.y.toFixed(2), cam.z.toFixed(4), cam.r.toFixed(3), moved].join('|');
    if (sig === ctx.sig && !run.some(([a, b]) => T >= a && T <= b)) return; ctx.sig = sig;
    const D = ctx.canvas.width / this.W, V = this.view(T).map(v => v * D), R = { c: ctx, W: ctx.canvas.width, H: ctx.canvas.height, k, spare };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (this.isWall) { ctx.fillStyle = INK.paper; ctx.fillRect(0, 0, R.W, R.H); if (this.opt.dots) this.grid(ctx, V, cam.z, R); } else ctx.clearRect(0, 0, R.W, R.H);
    for (const q of this._sorted ||= this.kids.map((g, i) => [g, i]).sort((a, b) => (a[0].z || 0) - (b[0].z || 0) || a[1] - b[1]).map(g => g[0])) q.kids ? q.paint(R, T, V) : (ctx.setTransform(...V), q.paint(ctx, T, k, cam.z * D));
    for (const g of this.tops) g.paint(R, T, V);
  }
  /** Lay it into a scene. host: the element that gets the canvas. Lettering has invisible twins for lint in their own layer; a twin behind a window is hidden. */
  lay(s, host, css = '') {
    this.s = s; const layer = el('position:absolute;inset:0;pointer-events:none', '', host), twins = el('position:absolute;inset:0', '', layer); s.onFrame(() => { this.s = s; });
    super.mount(Object.create(s, { back: { value: layer }, world: { value: twins } })); layer.querySelector('canvas').style.cssText += css;
    if (this.isWall && this.labels.length) s.onFrame(() => { const W = [...s.world.querySelectorAll('.win')].filter(w => +getComputedStyle(w).opacity > 0.5).map(w => w.getBoundingClientRect()); for (const e of twins.children) { if (e.style.display === 'none') continue; const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; if (W.some(w => x > w.left && x < w.right && y > w.top && y < w.bottom)) e.style.display = 'none'; } });
    return layer;
  }
}

// ------------------------------------------------------------------ finding things
/** The box of some words inside an element, ignoring every transform, one rect for each line: phrase(s, '#notes', 'kofi will go', 1) */
export function phrase(s, root, words, n = 1) {
  const host = s.$(root), none = { x: 0, y: 0, w: 10, h: 10, cx: 5, cy: 5, rects: [{ x: 0, y: 0, w: 10, h: 10 }] }; if (!host) { s.fail(`"${root}" matches nothing (looking for "${words}")`); return none; }
  const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), bits = []; let text = ''; for (let q = walk.nextNode(); q; q = walk.nextNode()) { bits.push([q, text.length]); text += q.data.replace(/\s/g, ' '); }
  const want = words.toLowerCase(), hay = text.toLowerCase(); let i = -1; for (let k = 0; k < n; k++) { i = hay.indexOf(want, i + 1); if (i < 0) break; }
  if (i < 0) { s.fail(`the words "${words}"${n > 1 ? ` (number ${n})` : ''} are not in the text: ${text.trim().slice(0, 160)}`); return none; }
  const spot = p => { let k = bits.length - 1; while (bits[k][1] > p) k--; return [bits[k][0], p - bits[k][1]]; }, r = document.createRange(), [a, ao] = spot(i), [b, bo] = spot(i + want.length - 1); r.setStart(a, ao); r.setEnd(b, bo + 1);
  const undo = [], shown = s.root.style.display; s.root.style.display = ''; for (let q = a.parentElement; q && q !== s.root.parentNode; q = q.parentNode) { const t = q.style; undo.push([t, t.transform, t.translate, t.rotate, t.scale]); t.transform = t.translate = t.rotate = t.scale = 'none'; }
  const S = s.root.getBoundingClientRect(), k = S.width / s.W || 1, rects = []; for (const q of r.getClientRects()) { if (q.width < 0.5) continue; const c = { x: (q.left - S.left) / k, y: (q.top - S.top) / k, w: q.width / k, h: q.height / k }, l = rects.at(-1); if (l && Math.abs(l.y + l.h / 2 - c.y - c.h / 2) < Math.max(l.h, c.h) * 0.5) { const x1 = Math.max(l.x + l.w, c.x + c.w), y1 = Math.max(l.y + l.h, c.y + c.h); l.x = Math.min(l.x, c.x); l.y = Math.min(l.y, c.y); l.w = x1 - l.x; l.h = y1 - l.y; } else rects.push(c); }
  for (const [t, m, c, d, e] of undo) { t.transform = m; t.translate = c; t.rotate = d; t.scale = e; } s.root.style.display = shown;
  const x = Math.min(...rects.map(q => q.x)), y = Math.min(...rects.map(q => q.y)), x1 = Math.max(...rects.map(q => q.x + q.w)), y1 = Math.max(...rects.map(q => q.y + q.h)); return { x, y, w: x1 - x, h: y1 - y, cx: (x + x1) / 2, cy: (y + y1) / 2, rects, node: a.parentElement };
}
/** Markdown as chat apps show it: paragraphs, bold, italics, lists, tables, rules, headings. For real answers, letter for letter. */
export function md(src) {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>'), L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0;
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => inl(c.trim()));
  while (i < L.length) { const l = L[i]; if (!l.trim()) { i++; continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { out.push('<hr>'); i++; } else if (/^#{1,4} /.test(l)) { out.push(`<h4>${inl(l.replace(/^#+ /, ''))}</h4>`); i++; }
    else if (/^\s*\|/.test(l) && /^\s*\|?[\s:|-]+\|?\s*$/.test(L[i + 1] || '')) { const h = cells(l); i += 2; const rows = []; while (i < L.length && /^\s*\|/.test(L[i])) rows.push(cells(L[i++])); out.push(`<table><tr>${h.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`); }
    else if (/^\s*([-*]|\d+[.)]) /.test(l)) { const num = /^\s*\d/.test(l), it = []; while (i < L.length && (/^\s*([-*]|\d+[.)]) /.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && it.length))) { if (/^\s*([-*]|\d+[.)]) /.test(L[i])) it.push(inl(L[i].replace(/^\s*([-*]|\d+[.)]) /, ''))); else it[it.length - 1] += '<br>' + inl(L[i].trim()); i++; } out.push(`<${num ? 'ol' : 'ul'}>${it.map(x => `<li>${x}</li>`).join('')}</${num ? 'ol' : 'ul'}>`); }
    else { const p = []; while (i < L.length && L[i].trim() && !/^\s*([-*] |\d+[.)] |\||#{1,4} |-{3,}\s*$)/.test(L[i])) p.push(inl(L[i++])); if (!p.length) p.push(inl(L[i++])); out.push(`<p>${p.join('<br>')}</p>`); } }
  return out.join('');
}
/** A move that starts fast, settles slowly and never overshoots. t90: seconds until nine tenths are done. */
export const settle = (t90 = 0.45) => { const w = 3.89 / t90, d = 7.6 / w, f = u => 1 - (1 + u) * Math.exp(-u); return { dur: d, ease: p => f(w * p * d) / f(w * d) }; };

// ------------------------------------------------------------------ the desk of one scene
const KINDS = { real: ['Real screen', '#1f7a4d'], answer: ['Real answer, recreated window', '#b06f00'], teaching: ['Recreated for teaching', '#5b5f66'], money: ['Made-up account', '#a02c2c'] };
const DIR = { right: [1, 0], left: [-1, 0], top: [0, -1], bottom: [0, 1] };
const edge = (b, side, gap) => side === 'right' ? [b.x + b.w + gap, b.cy] : side === 'left' ? [b.x - gap, b.cy] : side === 'top' ? [b.cx, b.y - gap] : [b.cx, b.y + b.h + gap];

function desk(s, ep, wall) {
  const pen = new Sheet(ep), hl = new Sheet(ep); pen.s = hl.s = s; let n = 0, cam = { x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0 }, flights = 0;
  const T = (at, o) => s.start + s.at(at, o), fresh = () => reseed(1 + (((s.index + 1) * 1009 + ++n * 131) % 9973));
  const node = t => typeof t === 'string' ? s.$(t) : t instanceof Element ? t : null, find = t => { if (Array.isArray(t) && typeof t[1] === 'string') return phrase(s, ...t); const b = box(s, t); b.node = node(t); if (!b.rects?.length) b.rects = [b]; return b; };
  /** How far the pages around a thing have scrolled at a time: marks follow by themselves, but the camera and the lines between two windows have to ask. */
  const scrolled = (b, at) => { const t = s.at(at) + 0.02; let y = 0; for (let q = b?.node; q && q !== s.root; q = q.parentElement) if (q._scroll) { let v = 0; for (const [a, z] of q._scroll) { if (a > t) break; v = z; } y += v; } return y; }, when = (b, at) => { const y = scrolled(b, at); return y ? { ...b, y: b.y - y, cy: b.cy - y, rects: b.rects?.map(r => ({ ...r, y: r.y - y })) } : b; };
  const mark = (sheet, b, fn, { until, z, stay } = {}) => { fresh(); const g = sheet.add(0, 0, { z }); fn(g); if (b?.node && !stay) sheet.stick(g, b.node); if (until !== undefined) g.only(-Infinity, T(until)); return g; };
  const noise = (at, sfx, gain = -9) => { if (sfx) s.sfx(sfx, s.at(at) + 0.02, { gain }); };
  const L = {
    s, wall, pen, T, find, ui: UI,

    // ---------------------------------------------------------------- pen marks on anything
    /** Ring around a thing. Words that break over two lines get a ring on each line. */
    ring: (t, at, { c = 'red', w = 7, pad = 14, dur = 0.5, sfx, gain, ...o } = {}) => { const b = find(t); noise(at, sfx, gain); return mark(pen, b, g => b.rects.forEach(r => g.oval(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 + pad * 1.9, r.h / 2 + pad * 1.25, w, { c, from: -158, turn: 398, tilt: r.w > 400 ? -0.5 : -1.6 })), o).draw(T(at), dur, { hands: 1 }); },
    /** A line under the words, one for each line of text. */
    under: (t, at, { c = 'red', w = 8, dur, sfx, gain, drop = 2, ...o } = {}) => { const b = find(t), sum = b.rects.reduce((a, r) => a + r.w, 0); noise(at, sfx, gain); return mark(pen, b, g => b.rects.forEach(r => g.pen(`M${r.x - 6},${r.y + r.h + drop} C${r.x + r.w * 0.3},${r.y + r.h + drop + 5} ${r.x + r.w * 0.7},${r.y + r.h + drop - 3} ${r.x + r.w + 8},${r.y + r.h + drop + 1}`, w, { c })), o).draw(T(at), dur ?? clamp(sum / 1700, 0.25, 0.9), { hands: 1 }); },
    /** Yellow over the words. The text stays black. */
    hl: (t, at, { c = 'hl', k = 0.84, dur, sfx, gain, ...o } = {}) => { const b = find(t), sum = b.rects.reduce((a, r) => a + r.w, 0); noise(at, sfx, gain); return mark(hl, b, g => b.rects.forEach(r => g.highlight(r.x - 6, r.y + r.h * 0.54, r.x + r.w + 6, { w: r.h * k, c, tilt: -1.5 })), o).draw(T(at), dur ?? clamp(sum / 1500, 0.25, 1.1), { hands: 1 }); },
    /** Struck out. */
    strike: (t, at, { c = 'red', w = 8, dur = 0.3, sfx, gain, ...o } = {}) => { const b = find(t); noise(at, sfx, gain); return mark(pen, b, g => b.rects.forEach(r => g.pen(`M${r.x - 8},${r.cy ?? r.y + r.h * 0.58} C${r.x + r.w * 0.4},${r.y + r.h * 0.46} ${r.x + r.w * 0.7},${r.y + r.h * 0.6} ${r.x + r.w + 10},${r.y + r.h * 0.46}`, w, { c })), o).draw(T(at), dur, { hands: 1 }); },
    /** Hand-drawn frame around a block. */
    frame: (t, at, { c = 'red', w = 7, pad = 12, dur = 0.7, sfx, gain, ...o } = {}) => { const b = find(t), x = b.x - pad, y = b.y - pad, X = b.x + b.w + pad, Y = b.y + b.h + pad; noise(at, sfx, gain); return mark(pen, b, g => g.pen(`M${x + 4},${y - 3} L${X},${y + 2} L${X - 3},${Y} L${x + 2},${Y - 2} L${x - 1},${y - 8}`, w, { c }), o).draw(T(at), dur); },
    tick: (t, at, { c = 'blue', size = 54, side = 'right', gap = 26, w, dur = 0.26, sfx, gain, ...o } = {}) => { const b = find(t), [x, y] = side === 'on' ? [b.cx, b.cy] : edge(b, side, gap + size / 2), k = size / 2; noise(at, sfx, gain); return mark(pen, b, g => g.pen(`M${x - k * 0.95},${y + k * 0.02} C${x - k * 0.6},${y + k * 0.3} ${x - k * 0.4},${y + k * 0.6} ${x - k * 0.24},${y + k * 0.86} C${x + k * 0.1},${y + k * 0.05} ${x + k * 0.6},${y - k * 0.62} ${x + k * 1.12},${y - k * 1.05}`, w ?? size * 0.2, { c }), o).draw(T(at), dur); },
    cross: (t, at, { c = 'red', size = 46, side = 'right', gap = 26, w, dur = 0.28, sfx, gain, ...o } = {}) => { const b = find(t), [x, y] = side === 'on' ? [b.cx, b.cy] : edge(b, side, gap + size / 2), k = size / 2; noise(at, sfx, gain); return mark(pen, b, g => g.pen(`M${x - k},${y - k} L${x + k},${y + k}`, w ?? size * 0.2, { c }).pen(`M${x + k * 0.94},${y - k * 1.04} L${x - k * 0.98},${y + k}`, w ?? size * 0.2, { c }), o).draw(T(at), dur); },
    /** Curly bracket at the side of a block. */
    brace: (t, at, { c = 'red', w = 7, side = 'left', gap = 16, deep = 26, dur = 0.45, sfx, gain, ...o } = {}) => { const b = find(t), q = side === 'left' ? -1 : 1, x = q < 0 ? b.x - gap : b.x + b.w + gap, y0 = b.y - 4, y1 = b.y + b.h + 4, m = b.cy; noise(at, sfx, gain); return mark(pen, b, g => g.pen(`M${x},${y0} C${x + q * deep},${y0} ${x + q * 4},${m - 20} ${x + q * deep * 1.5},${m} C${x + q * 4},${m + 20} ${x + q * deep},${y1} ${x},${y1}`, w, { c }), o).draw(T(at), dur); },
    /** A number in a circle, beside or on a thing. */
    num: (t, k, at, { c = 'red', r = 34, side = 'left', gap = 22, dur = 0.42, sfx, gain, ...o } = {}) => { const b = Array.isArray(t) && typeof t[1] === 'number' ? { cx: t[0], cy: t[1] } : find(t), [x, y] = 'x' in b ? edge(b, side, gap + r) : [b.cx, b.cy]; noise(at, sfx, gain); return mark(pen, b, g => { g.mask(`M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y} Z`); g.oval(x, y, r, r, 6, { c, turn: 385 }); g.write(String(k), { x, y: y + r * 0.42, size: r * 1.35, align: 'center', pen: c, w: r * 0.19 }); }, o).draw(T(at), dur); },
    /** Handwriting. Give x and y, or by: a target and side. Returns the group. */
    note: (text, at, { x, y, by, side = 'right', gap = 30, size = 66, face = 'note', c = 'red', w, r = -2, align, dur, sfx, gain, ...o } = {}) => { const b = by && find(by), al = align ?? (by ? (side === 'left' ? 'right' : side === 'right' ? 'left' : 'center') : 'left'); if (b) [x, y] = [edge(b, side, gap)[0] + (x ?? 0), edge(b, side, gap)[1] + (y ?? 0) + (side === 'top' ? 0 : side === 'bottom' ? size * 0.7 : size * 0.25)]; noise(at, sfx, gain); const g = mark(pen, b, q => { q.word = q.write(text, { x, y, size, face, pen: c, align: al, r, w }); }, o); g.draw(T(at), dur ?? clamp(text.length * 0.045, 0.3, 1.4), { hands: 1.2 }); g.word.read = undefined; return g; },
    /** A line from one thing to another, also across two windows. out and into are the sides it leaves and enters by; head: false for no arrow. */
    link: (a, b, at, { c = 'blue', w = 7, out = 'right', into = 'left', gap = 12, bow = 0.4, head = 26, dot = true, dur = 0.6, sfx, gain, ...o } = {}) => {
      const free = t => Array.isArray(t) && typeof t[1] === 'number', A = free(a) ? null : when(find(a), at), Z = free(b) ? null : when(find(b), at), P = A ? edge(A, out, gap) : a, Q = Z ? edge(Z, into, gap) : b, k = Math.max(40, Math.hypot(Q[0] - P[0], Q[1] - P[1]) * bow), [ox, oy] = DIR[out], [ix, iy] = DIR[into], c1 = [P[0] + ox * k, P[1] + oy * k], c2 = [Q[0] + ix * k, Q[1] + iy * k], ang = Math.atan2(Q[1] - c2[1], Q[0] - c2[0]); noise(at, sfx, gain);
      const g = mark(pen, null, g => { g.pen(`M${P} C${c1} ${c2} ${Q}`, w, { c, taper: [0.2, 0.2] }); if (head) for (const d of [0.5, -0.5]) g.pen(`M${Q[0]},${Q[1]} L${Q[0] - Math.cos(ang + d) * head},${Q[1] - Math.sin(ang + d) * head}`, w, { c, phase: 1 }); if (dot) g.dot(P[0], P[1], w * 1.05, c); }, o); return g.draw(T(at), dur); },
    arrow: (from, to, at, o = {}) => L.link(from, to, at, { c: 'red', dot: false, out: o.out ?? 'right', into: o.into ?? 'left', ...o }),
    /** Any drawing on the clear film: L.draw('phrase', g => g.pen(...), { dur }) . z puts it over other marks. */
    draw: (at, fn, { dur = 0.6, hands, sfx, gain, ...o } = {}) => { noise(at, sfx, gain); return mark(pen, null, fn, o).draw(T(at), dur, { hands }); },

    /** Wipe every mark that is still there: L.clear('next phrase') */
    clear: at => { for (const g of [...pen.kids, ...hl.kids]) if (g.to === Infinity) g.to = T(at); return L; },

    // ---------------------------------------------------------------- camera
    /** Where the scene begins: a point and a zoom, or a target with { zoom, view }. */
    start: (a, b, z = 1) => { cam = typeof a === 'number' ? { x: a, y: b, zoom: z, rot: 0 } : aim(find(a), b); s.camSet(cam); return L; },
    /** Travel far: out, across and in again. to: {x, y, z} or a target with fill (share of the frame) or zoom. */
    fly: (to, at, { dur, rho = 0.9, ease = 'inout', ...o } = {}) => { const goal = to.x !== undefined && to.w === undefined && !(to instanceof Element) ? { x: to.x, y: to.y ?? cam.y, zoom: to.z ?? cam.zoom, rot: to.r ?? 0 } : aim(when(find(to), at), o), from = { ...cam }, W = s.W, far = Math.hypot(goal.x - from.x, goal.y - from.y), i = interpolateZoom.rho(rho)([from.x, from.y, W / from.zoom], [goal.x, goal.y, W / goal.zoom]), key = 'p' + flights++; s.cam[key] = 0;
      s.tl.to(s.cam, { [key]: 1, duration: dur ?? clamp(0.55 + far / 3600, 0.6, 1.3), ease, onUpdate() { const p = s.cam[key], v = i(p); s.cam.x = v[0]; s.cam.y = v[1]; s.cam.zoom = W / v[2]; s.cam.rot = lerp(from.rot, goal.rot, p); } }, s.at(at)); cam = goal; return L; },
    /** Lean in to read: fast start, soft landing, never past the edge of the window it belongs to (view). Default zoom 1.8. */
    to: (t, at, { t90 = 0.45, ...o } = {}) => { const g = aim(when(find(t), at), { zoom: 1.8, ...o }), c = settle(t90); s.camTo(g, at, c.dur, c.ease); cam = g; return L; },
    wide: (at, o = {}) => L.fly({ x: o.x ?? s.W / 2, y: o.y ?? s.H / 2, z: o.z ?? 1 }, at, o),

    // ---------------------------------------------------------------- windows
    win: o => { const w = win(s, o); if (o.html) w.body.innerHTML = o.html; return w; },
    /** A text file as it is on disk: every line kept. f.scroll(y or [root, 'words'], at, dur) moves the page. */
    file: ({ text, size = 38, lead = 1.42, pad = 40, mono = false, ...o }) => { const w = win(s, { cls: 'lfile', ...o }), page = el(`position:relative;padding:${pad * 0.8}px ${pad}px ${pad * 2}px;font:450 ${size}px/${lead} ${mono ? "'IBM Plex Mono'" : UI};white-space:pre-wrap;color:#17191e`, '', w.body, 'ltext'); page.innerHTML = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').split('\n').map(l => `<div class="ln">${l || '&nbsp;'}</div>`).join(''); return scroller(s, { ...w, page }); },
    /** Finished text or a real answer in a window: html, or md('...'). */
    page: ({ html, size = 38, lead = 1.4, pad = 44, ...o }) => { const w = win(s, { cls: 'lfile', ...o }), page = el(`position:relative;padding:${pad * 0.8}px ${pad}px ${pad * 2}px;font:450 ${size}px/${lead} ${UI};color:#17191e`, html, w.body, 'ltext msg reply'); return scroller(s, { ...w, page }); },
    chat: o => { const c = chat(s, { app: 'Claude', place: '', ...o }); return c; },
    cursor: o => cursor(s, o),

    // ---------------------------------------------------------------- honest labels and signs
    /** What this screen is: 'real' | 'answer' | 'teaching' | 'money', plus product, plan, date. A zoom cannot hide it. */
    label: (kind, more = '', { at = 0, until } = {}) => { if (!KINDS[kind]) s.fail(`label: no kind "${kind}"`); const [word, c] = KINDS[kind] ?? KINDS.teaching, a = s.at(at), b = until === undefined ? Infinity : s.at(until), e = el('', `<i style="background:${c}"></i><b>${word}</b>${more ? `<span>${more}</span>` : ''}`, s.hud, 'llabel'); s.onFrame(t => show(e, t >= a && t < b)); return e; },
    /** Where are we: "Step 2 of 4 · Paste". Top right, changes on the cut. */
    step: (k, of, name, { at = 0, until } = {}) => { const a = s.at(at), b = until === undefined ? Infinity : s.at(until), e = el('', `<b>Step ${k} of ${of}</b><span>${name}</span>`, s.hud, 'llabel lstep'); s.onFrame(t => show(e, t >= a && t < b)); return e; },
    /** A shortcut, pressed at `at`: L.keys('Ctrl V', at, { label: 'paste' }) */
    keys: (combo, at, { x = s.W / 2, y = 800, hold = 1.3, label = '', sfx = 'key-enter' } = {}) => { const t = s.at(at), row = el(`left:${x}px;top:${y}px`, '', s.hud, 'lkeys'), caps = combo.split(' ').map(c => el('', c, row, 'cap')); if (label) el('', label, row, 'say'); const first = t - 0.28 - 0.065 * (caps.length - 1), out = t + hold; if (sfx) s.sfx(sfx, t);
      s.onFrame(u => { show(row, u >= first && u < out + 0.15); row.style.opacity = 1 - clamp((u - out) / 0.15); caps.forEach((e, i) => { const up = 1 - (1 - clamp((u - first - i * 0.065) / 0.18)) ** 3, d = u - t, down = d < -0.08 || d > 0.3 ? 0 : d < 0 ? 1 + d / 0.08 : d < 0.08 ? 1 : 1 - (d - 0.08) / 0.22; e.style.opacity = up; e.style.transform = `translateY(${(1 - up) * 26 + down * 8}px)`; }); }); return row; },
    /** Waiting, honestly: the clock runs to the real number in 0.6 s. L.wait('Press enter', 16) */
    wait: (at, real, { unit = 's', x = s.W / 2, y = 470, hold = 0.9, dur = 0.6 } = {}) => { const t = s.at(at), e = el(`left:${x}px;top:${y}px`, `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><path/></svg><b></b>`, s.hud, 'lwait'), p = e.querySelector('path'), b = e.querySelector('b'); s.sfx('tick', t + dur, { gain: -6 }); s.onFrame(u => { const on = u >= t - 0.15 && u < t + dur + hold; show(e, on); if (!on) return; const q = clamp((u - t) / dur), a = q * 2 * Math.PI * 0.9999; b.textContent = `${Math.round(q * real)} ${unit}`; p.setAttribute('d', `M50,50 L50,8 A42,42 0 ${a > Math.PI ? 1 : 0} 1 ${50 + 42 * Math.sin(a)},${50 - 42 * Math.cos(a)} Z`); }); return t + dur; },
    /** Words fly from one place to another and arrive as other words: rough note to clean line. */
    carry: (a, b, at, { dur = 0.62, arc = 60, sfx, gain, z = 45, color = '#17191e' } = {}) => { const A = when(find(a), at), Z = when(find(b), at), t = s.at(at), from = getComputedStyle(A.node), to = getComputedStyle(Z.node), txt = t => Array.isArray(t) ? t[1] : node(t).textContent, r0 = A.rects[0], r1 = Z.rects[0], fly = el(`position:absolute;left:0;top:0;transform-origin:0 0;white-space:pre;z-index:${z};visibility:hidden;color:${color}`, '', s.world), one = el(`position:absolute;left:0;top:0;font:${from.font};background:#ffe45c;border-radius:6px;padding:0 6px`, txt(a), fly), two = el(`position:absolute;left:0;top:0;font:${to.font};background:#ffe45c;border-radius:6px;padding:0 6px;opacity:0`, txt(b), fly); one.dataset.lint = two.dataset.lint = 'off'; const S = parseFloat(to.fontSize) / parseFloat(from.fontSize); if (sfx) s.sfx(sfx, t, { gain: gain ?? -8 });
      s.onFrame(u => { const p = clamp((u - t) / dur), q = p * p * (3 - 2 * p); show(fly, p > 0 && p < 1); if (p <= 0 || p >= 1) return; const k = lerp(1, S, q); fly.style.transform = `translate(${lerp(r0.x - 6, r1.x - 6, q)}px,${lerp(r0.y, r1.y, q) - Math.sin(q * Math.PI) * arc}px)`; one.style.transformOrigin = two.style.transformOrigin = '0 0'; one.style.transform = `scale(${k})`; two.style.transform = `scale(${k / S})`; const m = clamp((p - 0.55) / 0.3); one.style.opacity = 1 - m; two.style.opacity = m; }); return t + dur; },
    done() { const a = hl.lay(s, s.root, ';mix-blend-mode:multiply'), b = pen.lay(s, s.root); a.style.mixBlendMode = 'multiply'; s.root.insertBefore(a, s.hud); s.root.insertBefore(b, s.hud); },
  };
  const show = (e, on) => { const v = on ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; };
  /** Camera state that shows a box: zoom, or fill = share of the frame. view: a window the picture must stay inside. */
  function aim(b, { zoom, fill, view, dx = 0, dy = 0, max = 3, min = 0.4 } = {}) {
    const z = zoom ?? clamp(Math.min(s.W * (fill ?? 0.7) / b.w, s.H * (fill ?? 0.7) / b.h), min, max), hw = s.W / 2 / z, hh = s.H / 2 / z; let x = b.cx + dx, y = b.cy + dy;
    if (view) { const v = find(view), fit = (q, lo, hi) => lo > hi ? (lo + hi) / 2 : clamp(q, lo, hi), m = 26; x = fit(x, v.x - m + hw, v.x + v.w + m - hw); y = fit(y, v.y - m + hh, v.y + v.h + m - hh); } return { x, y, zoom: z, rot: 0 };
  }
  return L;
}
/** Adds scroll() to a window with a long page: a number of px, or a target that should come to `at` (share of the window from the top). */
function scroller(s, w) {
  let y = 0; w.scroll = (to, at, { dur = 0.9, ease = 'inout', line = 0.32, sfx } = {}) => { const top = box(s, w.body).y, h = box(s, w.body).h, full = Math.max(0, w.page.offsetHeight - h); let v = to; if (typeof to !== 'number') { const b = Array.isArray(to) ? phrase(s, ...to) : box(s, to); v = b.y - top - h * line; } y = clamp(v, 0, full); (w.page._scroll ||= [[-1, 0]]).push([s.at(at), y]); s.tl.to(w.page, { y: -y, duration: dur, ease }, s.at(at)); if (sfx) s.sfx(sfx, s.at(at), { gain: -8 }); return y; };
  w.full = () => Math.max(0, w.page.offsetHeight - box(s, w.body).h); w.jump = to => { const top = box(s, w.body).y, h = box(s, w.body).h; let v = to; if (typeof to !== 'number') { const b = Array.isArray(to) ? phrase(s, ...to) : box(s, to); v = b.y - top - h * 0.32; } y = clamp(v, 0, w.full()); w.page._scroll = [[-1, y]]; s.tl.set(w.page, { y: -y }, 0); return y; }; return w;
}

// ------------------------------------------------------------------ the wrapper
/** Everything a lecture needs: see the top of this file. Any other key goes to the episode as it is (voiceLabel, format ...). */
export function lesson({ board, scenes, dots = 64, ...rest }) {
  let made; const wall = ep => (made ||= (() => { reseed(1); const b = new Sheet(ep, { dots, solid: true }); board?.(b, b.at, ep); return b; })()), out = {};
  for (const [id, fn] of Object.entries(scenes)) out[id] = async (s, ep) => { if (!document.getElementById('lesson-css')) { const c = document.createElement('style'); c.id = 'lesson-css'; c.textContent = CSS; document.head.appendChild(c); } const b = wall(ep); b.lay(s, s.back); const L = desk(s, ep, b); await fn(s, L); L.done(); };
  return { theme: 'marker', ...rest, scenes: out };
}

const CSS = `
[data-theme=marker] .win{border-radius:18px;box-shadow:0 0 0 3px #17191e,0 16px 34px rgba(23,25,30,.10);--u-line:#dfe3e8;--u-2:#f4f6f8;--u-bg:#fff;--u-acc:#1d62c9;font-family:${UI};font-variation-settings:normal}
[data-theme=marker] .win-bar{background:#fff;border-bottom:3px solid #17191e;color:#17191e;font:600 30px/1 ${UI}}
[data-theme=marker] .dots{left:24px;gap:11px}[data-theme=marker] .dots i{width:17px;height:17px;background:none;border:3px solid #17191e}
[data-theme=marker] .win.chat{--u-bg:#fff;--u-2:#f4f6f8;--u-line:#dfe3e8;--u-acc:#1d62c9}
[data-theme=marker] .composer{border:3px solid #b9c0c8;border-radius:22px;box-shadow:none}
[data-theme=marker] .send{background:#c3cfdf;border-radius:14px}[data-theme=marker] .send.on{background:#1d62c9}
[data-theme=marker] .msg.user{background:#e8eef7;border-radius:22px}
[data-theme=marker] .chat-hero{font:600 64px/1.1 ${UI};color:#17191e}
[data-theme=marker] .msg.reply{font:450 38px/1.4 ${UI};color:#17191e}
[data-theme=marker] .msg.reply p,[data-theme=marker] .msg.reply ul,[data-theme=marker] .msg.reply table{margin:0 0 20px}[data-theme=marker] .msg.reply p+p,[data-theme=marker] .msg.reply p+ul{margin-top:0}
[data-theme=marker] .msg.reply ul{padding-left:38px}[data-theme=marker] .msg.reply li{margin:8px 0}[data-theme=marker] .msg.reply b{font-weight:700}
[data-theme=marker] .msg.reply table{font:450 1em/1.28 ${UI}}[data-theme=marker] .msg.reply th{font-size:.86em;color:#565d66;border-bottom:3px solid #17191e;padding:8px 14px 8px 0}[data-theme=marker] .msg.reply td{border-bottom:2px solid #dfe3e8;padding:13px 14px 13px 0;vertical-align:top}
[data-theme=marker] .msg.reply hr{border:0;border-top:3px solid #b9c0c8;margin:30px 0}
[data-theme=marker] .orb{background:conic-gradient(from 0deg,#1d62c9 0 12%,transparent 12% 25%,#1d62c9 25% 37%,transparent 37% 50%,#1d62c9 50% 62%,transparent 62% 75%,#1d62c9 75% 87%,transparent 87%)}
.llabel{position:absolute;left:56px;top:14px;height:46px;display:flex;align-items:center;gap:14px;padding:0 20px 0 16px;border-radius:12px;background:#fff;color:#16171a;box-shadow:0 0 0 2px rgba(20,22,26,.16);font:500 28px/1 ${UI};font-variation-settings:normal;z-index:75;white-space:nowrap}
.llabel i{width:16px;height:16px;border-radius:50%}.llabel b{font-weight:700}
.lstep{left:auto;right:56px;padding:0 18px}.lstep b{color:#1d62c9}
.lkeys{position:absolute;display:flex;gap:16px;align-items:center;transform:translateX(-50%);z-index:62;font-variation-settings:normal}
.lkeys .cap{min-width:104px;height:104px;padding:0 30px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:20px;background:#fff;color:#16171a;font:650 50px/1 ${UI};box-shadow:0 0 0 3px #17191e,0 8px 0 #17191e}
.lkeys .say{font:600 42px/1 ${UI};color:#fff;background:#17191e;border-radius:16px;padding:22px 28px;margin-left:12px}
.lwait{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:22px;padding:20px 38px 20px 24px;box-shadow:0 0 0 3px #17191e;z-index:61;font-variation-settings:normal}.lwait svg{width:110px;height:110px}.lwait circle{fill:none;stroke:#17191e;stroke-width:7}.lwait path{fill:#1d62c9}.lwait b{font:700 84px/1 ${UI};min-width:190px;font-variant-numeric:tabular-nums}
.ltext .ln{min-height:1em}
`;
