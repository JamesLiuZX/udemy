// What the first half of the film (one to silent) builds on top of the world: shots with a table and a camera of their own, moves in steps of a twelfth of a second,
// and the things that only these nine scenes need: an envelope that opens, a tent, a copier, a street door. Nothing is remembered from one mount to the next.
import { stage, census, cells, heap, trim, sample, label, tape, sheet, selvedge, sign, cut, layers, paper, piece, strand, curve, slack, coil, drawPiece, drawStitch, drawNeedle, drawPin, drawTool, tool, bent, once, small, pic, corners, word, h2, vn, lin, dist, swatch, button, leaf, number, seam, SLOT, WIDE, PH, PILES, NAVY, INK, ease, cl, mix } from './world.js';

export const tick12 = t => Math.floor(t * 12 + 1e-4) / 12;
/** The names of the noises that really stand in a file: a new one first, an old one as long as it is missing. */
const HAVE = await fetch('/studio/audio/sfx/index.json').then(r => r.json()).catch(() => ({})), known = n => n in HAVE || (HAVE.sounds && n in HAVE.sounds) || Object.keys(HAVE).some(k => k.startsWith(n + '-'));
export const hear = (s, names, t, o) => { const n = [].concat(names).find(known); if (n) s.sfx(n, t, o); return s; };
/** The world's own acts bring their own noises (every patch that is laid down says "towel"). While f runs they are silent, so that the scene can have its own beat. */
export const mute = (s, f) => { const own = Object.prototype.hasOwnProperty.call(s, 'sfx'), was = s.sfx; s.sfx = () => s; try { return f(); } finally { if (own) s.sfx = was; else delete s.sfx; } };

// ---------------------------------------------------------------- shots
/** One shot of a scene: its own table and its own camera between two moments (a: 0, a time or words; b: left away = to the end). A cut is a hard cut. What lies on the table moves twelve times a second, the camera glides.
 *    const st = shot(s, 'And in 2026', 'Both of those', { ground: 'linen' });
 *    st.move(node, { x: 300, rot: 4 }, 2.4, .5)        from where it is to somewhere else       st.land(node, 2.4, { from: [600, -300, 20] })   it is laid down and lies there at 2.4
 *    st.gone(node, 5, { to: [0, 900, 10] })            it is taken away                         st.before(t => ...)                              something of your own, before every picture */
export function shot(s, a, b, o = {}) {
  const on = a === 0 ? -1 : s.at(a), off = b === undefined ? 1e9 : s.at(b), q = Object.create(s); q.cam = { x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0 }; q.driftV = { x: 0, y: 0, z: 1 }; q.camSet = to => { Object.assign(q.cam, to); return q; };
  const st = stage(q, o), paint = st.paint, moves = [], pre = []; let seen = null; st.from = on > 0 ? on : 0; st.to = off;
  st.paint = t => {
    const v = t >= on - 1e-6 && t < off - 1e-6; if (v !== seen) { seen = v; for (const e of [st.cv, st.words]) if (e) e.style.display = v ? '' : 'none'; } if (!v) return;
    const T = st.T = Math.max(tick12(t), st.from), done = new Map();
    for (const m of moves) { const n = m.n; let f = done.get(n); if (!f) done.set(n, f = {}); for (const p of m.props) if (!f[p]) { f[p] = 1; n[p] = n._0[p]; } if (T < m.at - 1e-6) continue; const u = cl((T - m.at) / m.dur), e = m.e(u); for (const p in m.to) n[p] = typeof m.to[p] === 'function' ? m.to[p](u, n[p]) : mix(n[p], m.to[p], e); if (m.hop && u < 1) n.lift += m.hop * Math.sin(Math.PI * u); }
    for (const f of pre) f(T); paint(T);
  };
  const plan = (n, to, at, dur, e, hop = 0) => { n._0 ||= {}; const props = Object.keys(to); if (hop) props.push('lift'); for (const p of props) if (!(p in n._0)) n._0[p] = n[p] ?? 0; moves.push({ n, to, props, at, dur: Math.max(.01, dur), hop, e: typeof e === 'string' ? ease[e] : e }); moves.sort((p, q) => p.at - q.at); return at + dur; };
  st.before = f => { pre.push(f); return st; };
  st.move = (n, to, at, dur = .5, e = 'io', { hop = 0 } = {}) => plan(n, to, s.at(at), dur, e, hop);
  /** It comes from the side, high above the cloth, and lies flat at `at`. A label is sewn down in the four steps after that. flop: how much a cloth waves as it comes down. */
  st.land = (n, at, { from = [260, -420, 24], lift = 150, dur = .42, e = 'out', sew = true, flop = 0 } = {}) => {
    at = s.at(at); const X = n.x, Y = n.y, R = n.rot, L = n.lift || 0, a0 = Math.max(st.from, at - dur); dur = at - a0; n.on = a0; n._0 = { ...n._0, x: X + from[0], y: Y + from[1], rot: R + from[2], lift: L + lift }; plan(n, { x: X, y: Y, rot: R }, a0, dur, e); plan(n, { lift: L }, a0, dur, p => p * p);
    if (n.p?.sew && sew) { n._0.stitches = 0; for (let i = 1; i <= 4; i++) plan(n, { stitches: () => i }, at + (i - 1) / 12, .01, 'io'); }
    if (flop) st.before(T => { const w = cl((at + .25 - T) / (dur + .25)); n.bend = w > 0 && T >= a0 ? { f: u => flop * w * Math.sin(u * 5 + w * 7), axis: 'x', n: 26, z0: 14 * w, id: w } : null; }); return at;
  };
  st.gone = (n, at, { to = [0, 1100, 14], lift = 120, dur = .5, e = 'in' } = {}) => { at = s.at(at); const at0 = p => { let v = n._0?.[p] ?? n[p]; for (const m of moves) if (m.n === n && p in m.to && typeof m.to[p] !== 'function') v = m.to[p]; return v; }, X = at0('x'), Y = at0('y'), R = at0('rot'); plan(n, { x: X + to[0], y: Y + to[1], rot: R + to[2] }, at, dur, e); plan(n, { lift }, at, dur * .5, 'out'); n.off = Math.min(n.off ?? 1e9, at + dur); return at + dur; };
  return st;
}
/** The long way in or out, with the blur of a real camera while it is fast. */
export const glide = (st, to, at, dur, o = {}) => { const a = st.s.at(at); st.dolly(to, a, dur, o); if (o.blur !== false) st.s.blur(a + dur * .08, dur * .84); return a + dur; };

/** Things that belong together and are moved as one: g.put(piece, {...}), g.own(f, {...}), g.photo(path, w, {...}); their places are measured from the middle of the group. */
export function group(st, o = {}) {
  const kids = [], D = { x: 0, y: 0, rot: 0, k: 1, kx: 1, ky: 1, lift: 0, a: 1, on: -1, off: 1e9, z: 0, ax: .5, ay: .5 };
  const g = st.draw((c, t) => { for (const n of [...kids].sort((a, b) => a.z - b.z)) { if (t < n.on - 1e-6 || t >= n.off - 1e-6 || n.a <= 0) continue; c.save(); c.translate(n.x, n.y); n._rot = (n.rot + g.rot) * Math.PI / 180; if (n.rot) c.rotate(n.rot * Math.PI / 180); if (n.k !== 1 || n.kx !== 1 || n.ky !== 1) c.scale(n.k * n.kx, n.k * n.ky); if (n.clip) { c.beginPath(); n.clip(c); c.clip(); } if (n.f) n.f(c, t, n); else if (n.p) { c.translate(-n.ax * n.p.w, -n.ay * n.p.h); drawPiece(c, n.p, n); if (n.p.sew) corners(c, n.p, n.stitches ?? 4); } c.restore(); } },
    { ...o, key: t => kids.map(n => t < n.on - 1e-6 || t >= n.off - 1e-6 ? '-' : [n.x, n.y, n.rot, n.k, n.kx, n.ky, n.lift, n.a, n.stitches ?? 4, n.p ? 1 : 0].map(v => (+v).toFixed(2)).join() + (n.bend ? n.bend.id ?? '' : '') + (n.key ? n.key(t, n) : '')).join('|') + (o.key ? o.key(t) : '') });
  g.kids = kids; const add = n => { kids.push(n); return n; };
  g.put = (p, q = {}) => { const n = add({ ...D, p, ...q }), S = { label: ['', '#f2eee3', '#1a1f2b'], tape: ['ui', '#25387a', '#eff0ee'], sheet: ['ui', '#20242e', '#f4f3ee'], selvedge: ['src', '#1b2130', '#eceded'] }[p.kind]; if (S) word(st, p, t => { if (t < n.on || t >= n.off || t < g.on || t >= g.off) return null; const r = g.rot * Math.PI / 180, X = (n.x - (n.ax * p.w - (p.x0 ?? p.pad ?? 0)) * n.k) * g.k, Y = (n.y - (n.ay * p.h - (p.y0 ?? p.pad ?? 0)) * n.k) * g.k; return { x: g.x + X * Math.cos(r) - Y * Math.sin(r), y: g.y + X * Math.sin(r) + Y * Math.cos(r), k: n.k * g.k, hud: g.hud }; }, { cls: S[0], fg: S[1], bg: S[2] }); return n; };
  g.own = (f, q = {}) => add({ ...D, f, ...q });
  g.photo = (path, w, q = {}) => { const n = add({ ...D, p: null, ...q }); st.s.load(pic(path, Math.round(w * (q.res || 1.4))).then(b => { n.p = piece(b, b.width / w); })); return n; };
  /** Where a point of the group is on the table. */
  g.point = (x, y) => { const r = g.rot * Math.PI / 180, X = x * g.k * g.kx, Y = y * g.k * g.ky; return [g.x + X * Math.cos(r) - Y * Math.sin(r), g.y + X * Math.sin(r) + Y * Math.cos(r)]; };
  return g;
}

// ---------------------------------------------------------------- words
/** A source on the printed edge of a cloth, lower left, above the captions. Long ones are cut into several strips, one below the other. */
export const src = (st, lines, { x = 56, y = 905, size = 28, ...o } = {}) => [].concat(lines).map((l, i, L) => st.put(selvedge(l, { size }), { x, y: y - (L.length - 1 - i) * size * 1.72, ax: 0, z: 40 + i, hud: true, rot: (h2(i, l.length, 9) - .5) * .5, ...o }));
/** Letters that were cut out of cloth, one after the other. */
export const letters = (st, p, x, y, o = {}) => p.letters.map(l => st.put(l, { x: x + l.x + l.w / 2, y: y + l.y + l.h / 2, ...o }));

// ---------------------------------------------------------------- a patch on its own
/** One patch of the week as a loose thing that is moved by its middle. pile: the thread round it (sewn: 0..1), label: true or words, tag: the care sign. */
export function loose(st, name, { x = 0, y = 0, k = 1, rot = 0, z = 0, pile = null, text = '', size = 29, tag = false, res = 1.6, on = -1, off = 1e9, lift = 4 } = {}) {
  const w = WIDE[name], L = SLOT[name]?.s || [], g = group(st, { x, y, k, rot, z, on, off }); g.w = w; g.h = PH; g.sewn = pile ? 1 : 0; g.name = name;
  g.cloth = g.photo(`patch/${name}.avif`, w + 16, { res: res * k, lift, z: 0 });
  if (L.length) g.own(c => { c.translate(-w / 2, -PH / 2); const n = pile ? g.sewn * L.length : 0; for (let i = 0; i < L.length; i++) { const [a, b, d, e] = L[i], dir = Math.abs(d - a) > Math.abs(e - b) ? (d > a ? 0 : 2) : e > b ? 1 : 3; if (i < n) { const P = PILES[Array.isArray(pile) ? pile[a < w / 2 ? 0 : 1] : pile]; drawStitch(c, P.stitch, P.color, a, b, dir, i % 4); } else if (name !== 'uniform') drawStitch(c, 'run', '#d3d5d3', a, b, dir, i % 4, { r: 1.25 }); } }, { z: 1, key: () => (g.sewn * L.length).toFixed(1) });
  if (text) { const p = label(text, { size, res: Math.max(1.2, Math.min(4, k * 1.3)) }); g.label = g.put(p, { x: -w / 2 + 30 + p.w / 2, y: PH / 2 - 30 - p.h / 2, rot: (h2(w, size, 9) - .5) * 2.4, z: 2, lift: 1 }); }
  if (tag && pile) [].concat(pile).forEach((q, j) => { const p = sign(q, { size: 54, res: Math.max(1.6, k * 1.3) }); g.put(p, { x: -w / 2 + 30 + j * 62 + p.w / 2, y: -PH / 2 - 6 + p.h / 2, z: 3, lift: 2.5, rot: (h2(j, w, 6) - .5) * 3 }); });
  return g;
}

// ---------------------------------------------------------------- the envelope
const KRAFT = '#b9864f', KRAFT2 = '#8f6437';
/** A big brown envelope, seen from the side on which it is closed. What is put in between back and front (e.slip(node)) goes in. me.open: 1 = the flap stands up, 0 = it is shut. k: 1 = 900 wide. */
export function kraft(st, { x = 960, y = 560, k = 1, rot = 0, z = 0, w = 900, h = 560, open = 1, on = -1, off = 1e9, string = true } = {}) {
  const F = 270, g = group(st, { x, y, k, rot, z, on, off }), res = Math.min(1.5, Math.max(.6, k * 1.2)), weave = { kind: 'plain', pitch: 1.5, thick: 3, res };
  const inner = cut('kraft-in', w, h, c => c.fillRect(0, 0, w, h), { color: KRAFT2, ...weave }), front = cut('kraft-front', w, h, c => { c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .43, h * .19); c.quadraticCurveTo(w / 2, h * .23, w * .57, h * .19); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(0, h); c.fill(); }, { color: KRAFT, thread: '#f0dcae', inset: 13, ...weave }), shape = c => { c.beginPath(); c.moveTo(4, 0); c.lineTo(w - 4, 0); c.lineTo(w * .60, F - 26); c.quadraticCurveTo(w / 2, F + 22, w * .40, F - 26); c.closePath(); c.fill(); }, flap = cut('kraft-flap', w, F + 20, shape, { color: KRAFT, thread: '#f0dcae', inset: 13, ...weave }), under = cut('kraft-flap2', w, F + 20, shape, { color: KRAFT2, ...weave });
  g.open = open; g.w = w; g.h = h; g.mouth = -h / 2; g.put(inner, { z: 0, lift: 5 }); g.put(front, { z: 50, lift: 3 }); const b1 = button('#8a4a34', { R: 21, holes: 2, thread: '#f0dcae' }), b2 = button('#8a4a34', { R: 21, holes: 2, thread: '#f0dcae', seed: 3 });
  const angle = () => g.open * Math.PI, fl = up => c => { const a = angle(); if ((a > Math.PI / 2) !== up) return; c.translate(-flap.w / 2, -h / 2 - 9); drawPiece(c, flap, { lift: 3, bend: { f: () => a, axis: 'y', n: 9, back: under, z0: a > 2.9 ? 0 : 2 } }); if (!up && a < .5) { c.translate(flap.w / 2 - b1.w / 2, F - 62); drawPiece(c, b1, { lift: 3 }); } };
  g.own(fl(true), { z: -1, key: () => g.open.toFixed(3) }); g.own(fl(false), { z: 60, key: () => g.open.toFixed(3) }); if (string) { g.put(b2, { x: 0, y: -h / 2 + F + 62, z: 58, lift: 3 }); g.own(c => { if (g.tied > 0) { const P = [], A = [0, -h / 2 + F - 30], B = [0, -h / 2 + F + 62]; for (let i = 0; i <= 60 * g.tied; i++) { const a = i / 60 * Math.PI * 4; P.push([28 * Math.sin(a), mix(A[1], B[1], .5 - .5 * Math.cos(a / 1)) + (Math.cos(a) > 0 ? -24 : 24) * Math.abs(Math.cos(a))]); } strand(c, P, 2.6, '#d6c39a', { lift: 6 }); } }, { z: 70, key: () => (g.tied || 0).toFixed(2) }); } g.tied = 0;
  /** A thing that goes in: it is drawn between back and front, in the coordinates of the envelope. */
  g.slip = (p, q = {}) => p.f ? g.own(p.f, { z: 10, ...q }) : g.put(p, { z: 10, ...q }); g.slipPhoto = (path, w, q = {}) => g.photo(path, w, { z: 10, ...q });
  /** Address, written on the front. */
  g.write = (p, q = {}) => g.put(p, { z: 55, lift: 1, ...q });
  return g;
}

// ---------------------------------------------------------------- tools that are led by a hand
/** A tool with a place, an angle (ang, radians), a height (up) and a size, all of them for st.move(). */
export const held = (st, name, { x = 0, y = 0, ang = 0, size = 1, up = 12, z = 20, on = -1, off = 1e9, hud = false } = {}) => { tool(st.s, name); const n = st.draw(c => drawTool(c, name, 0, 0, n.ang, { k: n.size, lift: n.up }), { x, y, z, on, off, hud, key: () => `${n.ang.toFixed(3)},${n.up.toFixed(1)},${n.size.toFixed(3)}` }); Object.assign(n, { ang, size, up }); return n; };

// ---------------------------------------------------------------- the two finds
/** Only what lies left of x is drawn of a thing that covers everything, and its edge throws a shadow: two cloths in one picture. */
export function half(st, n, x, { z = n.z - .5 } = {}) { const d = n.draw; n.draw = (c, m, t) => { c.save(); c.beginPath(); c.rect(-1e5, -1e5, 1e5 + x - n.x, 2e5); c.clip(); d(c, m, t); c.restore(); }; st.draw(c => { c.fillStyle = '#0b1020'; for (const [w, a] of [[54, .07], [30, .10], [15, .16], [6, .30]]) { c.globalAlpha = a; c.fillRect(x, -60, w, 1200); } }, { z }); return n; }
/** On the left the list of 1950 with one hole in it, on the right a heap of snippets. x0: where they meet. */
export function finds(st, { x0 = 940, at = [470, 372], K = 3.5, n = 250, heapAt = [1440, 880, 900, 470], color = '#8a7f74', seed = 5 } = {}) {
  const u = cells(1).find(q => q.name === 'uniform'); st.cloth('linen', { color, z: -9 }); const all = census(st, { x: at[0] - (u.x + u.w / 2) * K, y: at[1] - (u.y + 30) * K, K, gone: true, z: -3 }); half(st, all, x0);
  const h = heap(st, { n, x: heapAt[0], y: heapAt[1], w: heapAt[2], h: heapAt[3], z: 1, seed }); return { all, heap: h };
}
/** A number in cross stitch on a piece of linen: one thing that can be laid down. */
export function count(st, text, { x, y, cell = 26, pad = 1.6, rot = -1, z = 3, color = '#e9e4d4', p = 1, seed = 5, w = 0 } = {}) {
  const g = group(st, { x, y, rot, z }), n = number({ draw: (f, o) => g.own((c, t, k) => f(c, t, k), o), s: st.s }, text, { x: 0, y: -4.5 * cell, cell, center: true, thick: .16 }), W = Math.max(w, n.w + 2 * pad * cell); g.put(swatch(W, n.h + 2 * pad * cell, { color, pitch: Math.max(3, cell / 6), seed }), { z: -1, lift: 6 }); n.p = p; g.n = n; g.w = W; g.h = n.h + 2 * pad * cell; return g;
}
