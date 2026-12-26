// The table: one canvas per scene, seen from above by the scene's own camera (s.cam, s.camTo, s.driftV). Things lie on it in the order in which they were added.
// A thing (node) is a plain object: x, y (its centre, unless ax/ay say otherwise), rot in degrees, k size, lift height above the cloth in pixels (its shadow moves away and softens), on / off (seconds of the scene between which it is there), hud (doesn't move with the camera).
// Everything may be tweened with s.tl; the canvas is painted again only when something has changed, so a quiet moment costs nothing.
import { Plate, once, lin, lit, mip, dye, h2, vn, blur, AZ, EL } from './light.js';
import { PILES, piece, INK } from './letters.js';
export const HERE = new URL('.', import.meta.url).href;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
export const ease = { io: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, out: p => 1 - (1 - p) ** 3, in: p => p ** 3, back: p => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2, sine: p => .5 - .5 * Math.cos(Math.PI * p), soft: p => p * p * (3 - 2 * p) };
const SX = -Math.cos(AZ), SY = -Math.sin(AZ);                                         // where shadows fall

// ---------------------------------------------------------------- pictures
const PICS = new Map();
/** A baked picture out of assets/, once per size. px: the width in which it is needed. */
export function pic(name, px = 0) { const key = name + ':' + px; if (!PICS.has(key)) PICS.set(key, fetch(HERE + 'assets/' + name).then(r => { if (!r.ok) throw new Error('missing picture ' + name); return r.arrayBuffer(); }).then(b => createImageBitmap(new Blob([b], { type: 'image/' + name.split('.').pop() }))).then(b => { if (!px || b.width <= px * 1.3) return b; const o = mip(b, px); if (o !== b) b.close?.(); return o; })); return PICS.get(key); }

/** A copy of a piece that is only its shape: for its shadow. soft: in pixels of the film. */
function shade(p, soft) { return (p.sh ||= {})[soft] ||= (() => { const q = Math.min(1, 6 / soft) * .5, m = soft * 2.4, w = Math.ceil((p.w + 2 * m) * q), h = Math.ceil((p.h + 2 * m) * q), a = new OffscreenCanvas(w, h), c = a.getContext('2d'); c.filter = `blur(${soft * q}px)`; c.drawImage(small(p, q), m * q, m * q, p.w * q, p.h * q); c.filter = 'none'; c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0b1020'; c.fillRect(0, 0, w, h); return { bmp: a, m }; })(); }
/** The size of a bitmap that suits a scale: never more than twice as large as it is shown. */
function small(p, scale) { let i = 0; const want = p.w * scale * 1.02; while (p.mips[p.mips.length - 1].width / 2 >= want && p.mips[p.mips.length - 1].width > 8) { const c = p.mips[p.mips.length - 1]; p.mips.push(mip(c, c.width / 2)); } while (i < p.mips.length - 1 && p.mips[i + 1].width >= want) i++; return p.mips[i]; }
/** The same piece in half light: laid over it where cloth turns away from the lamp. */
function dim(p, b) { const D = p.dims ||= new Map(); if (!D.has(b)) { const o = new OffscreenCanvas(b.width, b.height), c = o.getContext('2d'); c.drawImage(b, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#0d1326'; c.globalAlpha = .82; c.fillRect(0, 0, o.width, o.height); D.set(b, o); } return D.get(b); }
function glow(p, b) { const D = p.glows ||= new Map(); if (!D.has(b)) { const o = new OffscreenCanvas(b.width, b.height), c = o.getContext('2d'); c.drawImage(b, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#fff6e2'; c.globalAlpha = .55; c.fillRect(0, 0, o.width, o.height); D.set(b, o); } return D.get(b); }

/** Another cloth out of a baked one: how is ['multiply', colour] (darker, warmer) or ['screen', colour] (paler). Its edge stays as it is. */
export const tinted = (key, b, [op, col]) => once(`tint:${key}:${op}:${col}:${b.width}`, () => { const o = new OffscreenCanvas(b.width, b.height), c = o.getContext('2d'); c.drawImage(b, 0, 0); c.globalCompositeOperation = op; c.fillStyle = col; c.fillRect(0, 0, o.width, o.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(b, 0, 0); return o; });
const scaleOf = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
/** Draw a piece with its shadow. n: { lift, bend }. The context stands at its upper left corner. */
export function drawPiece(c, p, n = {}) {
  const lift = n.lift || 0, sc = scaleOf(c), rot = n._rot || 0;
  if (n.shadow !== 0) {
    const soft = lift < 5 ? 3 : lift < 22 ? 9 : lift < 60 ? 22 : 46, s = shade(p, soft), o = 1.5 + lift * 1.15, a = (n.shadow ?? 1) * (lift < 5 ? .50 : lift < 22 ? .42 : lift < 60 ? .34 : .26), cs = Math.cos(-rot), sn = Math.sin(-rot), dx = SX * o, dy = SY * o + lift * .12;
    c.save(); c.globalAlpha *= a; c.translate(dx * cs - dy * sn, dx * sn + dy * cs); c.drawImage(s.bmp, -s.m, -s.m, p.w + 2 * s.m, p.h + 2 * s.m); c.restore();
  }
  if (n.bend) return bent(c, p, n.bend, sc); const b = small(p, sc); c.drawImage(b, 0, 0, p.w, p.h);
}
/** Cloth that isn't flat. bend: { f(u) -> slope in radians at the place u (0..1 along it), axis: 'x' | 'y', n: strips, back: a piece for the other side, z0: height at u = 0 } */
export function bent(c, p, { f, axis = 'x', n = 30, back = null, z0 = 0, from = 0, shadow = 1 }, sc = scaleOf(c)) {
  const X = axis === 'x', len = X ? p.w : p.h, wid = X ? p.h : p.w, b = small(p, sc), d = dim(p, b), g = glow(p, b), bb = back && small(back, sc), bd = back && dim(back, bb), S = []; let at = from, z = z0;
  for (let i = 0; i < n; i++) { const th = f((i + .5) / n), w = len / n; S.push({ i, th, a: at, b: at + w * Math.cos(th), z: z + w * Math.sin(th) / 2 }); at += w * Math.cos(th); z += w * Math.sin(th); }
  if (shadow) { const s = shade(p, 9); for (const q of S) if (q.z > 1.5) { const o = q.z * 1.15, x0 = Math.min(q.a, q.b), w = Math.abs(q.b - q.a) + .8, u0 = (s.m + q.i / n * len) / (len + 2 * s.m), uw = (len / n) / (len + 2 * s.m); c.globalAlpha = .30 / (1 + q.z / 160); X ? c.drawImage(s.bmp, u0 * s.bmp.width, 0, uw * s.bmp.width, s.bmp.height, x0 + SX * o, -s.m + SY * o, w, wid + 2 * s.m) : c.drawImage(s.bmp, 0, u0 * s.bmp.height, s.bmp.width, uw * s.bmp.height, -s.m + SX * o, x0 + SY * o, wid + 2 * s.m, w); } c.globalAlpha = 1; }
  for (const q of S.sort((a, b) => a.z - b.z)) {
    const over = Math.cos(q.th) < 0, src = over && bb ? bb : b, dk = over && bb ? bd : d, x0 = Math.min(q.a, q.b), w = Math.abs(q.b - q.a) + .6, k = src.width / p.w, kh = src.height / p.h, th = over ? q.th + Math.PI : q.th, l = (X ? Math.sin(th) * .827 : Math.sin(th) * .334) + Math.cos(th) * .454, e = (l + .16) / .614 * .8 + .2, u = over && back && back.mirror ? n - 1 - q.i : q.i;
    const put = im => X ? c.drawImage(im, u / n * p.w * k, 0, p.w / n * k, im.height, x0, 0, w, wid) : c.drawImage(im, 0, u / n * p.h * kh, im.width, p.h / n * kh, 0, x0, wid, w); put(src);
    if (e < .985) { c.globalAlpha = cl((1 - e) * 1.08); put(dk); c.globalAlpha = 1; } else if (e > 1.015 && !over) { c.globalAlpha = cl((e - 1) * .85, 0, .8); put(g); c.globalAlpha = 1; }
  }
  return { end: at, z };
}

// ---------------------------------------------------------------- thread
/** A loose thread along pts [[x, y], ...], in the light: shadow, body, bright side, twist. r: half its thickness. lift: height above the cloth, a number or a function of 0..1. */
export function strand(c, pts, r, color, { lift = 0, ply = true, shadow = .42 } = {}) {
  if (pts.length < 2) return; const q = lin(color), dark = lit(q, .42), mid = lit(q, .86), hi = lit(q.map(v => Math.min(1, v * 1.15 + .02)), 1.25), path = (dx, dy, l) => { c.beginPath(); pts.forEach(([x, y], i) => { const z = l ? (typeof lift === 'function' ? lift(i / (pts.length - 1)) : lift) : 0; c.lineTo(x + dx + z * SX * 1.1, y + dy + z * SY * 1.3); }); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#0b1020'; c.globalAlpha = shadow * .55; c.lineWidth = r * 3.3; path(r * .9, r * .5, 1); c.stroke(); c.globalAlpha = shadow; c.lineWidth = r * 2.2; path(r * .8, r * .45, 1); c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = dark; c.lineWidth = r * 2; path(r * .10, r * .08); c.stroke(); c.strokeStyle = mid; c.lineWidth = r * 1.62; path(-r * .10, -r * .07); c.stroke(); c.strokeStyle = hi; c.lineWidth = r * .62; c.globalAlpha = .75; path(-r * .36, -r * .26); c.stroke(); c.globalAlpha = 1;
  if (ply && r * scaleOf(c) > 1.3) { c.strokeStyle = dark; c.lineWidth = Math.max(.4, r * .20); c.globalAlpha = .62; c.beginPath(); let left = 0; const step = r * 1.75; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, L = Math.hypot(dx, dy) || 1e-6, tx = dx / L, ty = dy / L; let s = left; for (; s < L; s += step) { const x = ax + tx * s, y = ay + ty * s; c.moveTo(x - tx * r * .62 + ty * r * .82, y - ty * r * .62 - tx * r * .82); c.lineTo(x + tx * r * .62 - ty * r * .82, y + ty * r * .62 + tx * r * .82); } left = s - L; } c.stroke(); }
  c.restore();
}
/** A soft curve through a few points: for threads that curl. */
export const curve = (pts, n = 6) => { const P = [], g = i => pts[cl(i, 0, pts.length - 1)]; for (let i = 0; i < pts.length - 1; i++) { const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; P.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * v))); } } P.push(pts[pts.length - 1]); return P; };
/** Thread that hangs from a to b with some length to spare, as a curve of n points. sag: how much; swing: to which side. */
export function slack(a, b, sag = 40, swing = 0, n = 26) { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, q = Math.sin(Math.PI * t); P.push([mix(a[0], b[0], t) + swing * q + Math.sin(t * 9 + a[0]) * sag * .05 * q, mix(a[1], b[1], t) + sag * q * (1 - .25 * Math.cos(t * 6.28))]); } return P; }

/** One stitch, photographed: kind 'run' | 'cross' | 'chain' | 'blanket' | 'over', turned in quarter turns (dir 0..3), with its place: ax, ay is the start of the stitch. step: the distance to the next one. */
export function stitch(kind, color, dir = 0, v = 0, { step = 22, r = 2.15, res = 4.8 } = {}) {
  return once(`stitch:${kind}:${color}:${dir}:${v}:${step}:${r}:${res}`, () => {
    const M = 14, S = step + 2 * M, p = new Plate(S, S, { res, clear: true }), c = S / 2, on = step * .60, j = i => (h2(i, v, 5) - .5) * r * .5, R = ([x, y]) => { let a = x - step / 2, b = y; for (let k = 0; k < dir; k++) [a, b] = [-b, a]; return [c + a, c + b]; }, go = (pts, o = {}) => p.cord(pts.map(R), { r, color, seed: v * 7 + dir, B: Z, ...o }), Z = new Float32Array(p.n);
    if (kind === 'run') go([[0, j(1)], [on / 2, j(2) * .6], [on, j(3)]]);
    else if (kind === 'cross') { const a = on * .56, m = on / 2; go([[m - a, a + j(1)], [m, 0], [m + a, -a]]); go([[m - a, -a + j(2)], [m, 0], [m + a, a]], { lift: r * 1.1, seed: v + 40 }); }
    else if (kind === 'chain') { const L = step * 1.16, w = step * .24, P = []; for (let k = 0; k <= 26; k++) { const t = k / 26, a = t * Math.PI * 2; P.push([L * (.5 - .5 * Math.cos(a)), -w * Math.sin(a) * (.55 + .45 * (.5 - .5 * Math.cos(a))) * 1.25]); } go(P, { r: r * .86, ends: 1 }); }
    else if (kind === 'blanket') { go([[-1, 0], [step * .5, j(1)], [step + 1, 0]], { ends: 0, r: r * .95 }); go([[0, 0], [j(2), step * .32], [j(3) * 2, step * .66]], { lift: r * .5, r: r * .95 }); }
    else go([[0, -on * .42], [j(1), 0], [j(2), on * .42]]);
    return piece(p.light(), res, { ax: c - step / 2, ay: c, dir });
  });
}
/** Where to put a stitch bitmap so that it starts at x, y. */
export function drawStitch(c, kind, color, x, y, dir, v, o) { const p = stitch(kind, color, dir, v, o), step = o?.step ?? 22; let a = -step / 2, b = 0; for (let k = 0; k < dir; k++) [a, b] = [-b, a]; const s = small(p, scaleOf(c)); c.drawImage(s, x - p.w / 2 - a, y - p.h / 2 - b, p.w, p.h); }

/** The four small stitches that hold a woven label. n: how many are still there (0 to 4; they go in reading order). */
export function corners(c, p, n = 4, color = '#d9d4c6') { const k = p.size / 25; p.sew.forEach(([a, b], i) => { if (i < 4 - n) return; c.save(); c.translate(a, b); c.rotate((h2(i, p.size | 0, 3) - .5) * .5); c.scale(k, k); drawStitch(c, 'over', color, -3.3, 0, 0, i, { step: 11, r: .95, res: Math.min(4.8, 2.4 * Math.max(1, k / 2)) }); c.restore(); }); }

// ---------------------------------------------------------------- the canvas
export function stage(s, { ground = null, color = '#7b868e', depth = 1, bg = '#c9cbcc' } = {}) {
  const cv = document.createElement('canvas'); cv.width = s.W; cv.height = s.H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; s.back.appendChild(cv); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  const st = { s, cv, c, nodes: [], bg, W: s.W, H: s.H };
  /** Where the camera stands from the start: st.look({ x, y, zoom }). */
  st.look = to => { Object.assign(st.pose, to); s.camSet(to); return st; }; st.pose = { x: s.W / 2, y: s.H / 2, zoom: 1 };
  /** The long way in or out: the size changes by the same factor in every moment and one point of the picture stays where it is. For anything beyond a factor of two; s.camTo would rush at one end. go: how the way is shared out (ease.io, or a function of 0..1). */
  st.dolly = (to, at, dur = 2.4, { go = p => p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2, from = null } = {}) => { const A = { ...st.pose, ...from }, B = { ...A, ...to }, la = Math.log(A.zoom), lb = Math.log(B.zoom), n = Math.max(12, Math.round(dur * 30)), t0 = s.at(at), pt = u => { const e = go(u), z = Math.exp(mix(la, lb, e)), v = Math.abs(lb - la) < 1e-3 ? e : (1 / z - 1 / A.zoom) / (1 / B.zoom - 1 / A.zoom); return { x: mix(A.x, B.x, v), y: mix(A.y, B.y, v), zoom: z }; }; for (let i = 0; i < n; i++) s.tl.fromTo(s.cam, pt(i / n), { ...pt((i + 1) / n), duration: dur / n, ease: 'none', immediateRender: false }, t0 + i * dur / n); Object.assign(st.pose, B); return t0 + dur; };
  const view = () => { const k = s.cam, d = s.driftV || { x: 0, y: 0, z: 1 }; return [k.x + (d.x || 0), k.y + (d.y || 0), k.zoom * (d.z ?? 1), k.rot || 0]; };
  st.view = view;
  /** Where a point of the table is on the screen. */
  st.toScreen = (x, y) => { const [cx, cy, z] = view(); return [(x - cx) * z + s.W / 2, (y - cy) * z + s.H / 2]; };
  st.add = (n, o = {}) => { Object.assign(n, { x: 0, y: 0, rot: 0, k: 1, kx: 1, ky: 1, lift: 0, a: 1, on: -1, off: 1e9, z: 0 }, n, o); n.st = st; st.nodes.push(n); return n; };
  st.remove = n => { st.nodes.splice(st.nodes.indexOf(n), 1); };
  /** Lay any piece on the table. x, y: its centre. */
  st.put = (p, o = {}) => { const n = st.add({ kind: p.kind || 'piece', p, ax: .5, ay: .5, draw(c) { c.translate(-n.ax * n.p.w, -n.ay * n.p.h); drawPiece(c, n.p, n); if (n.p.sew) corners(c, n.p, n.stitches ?? 4); }, key: () => n.p.sew ? n.stitches ?? 4 : 0 }, o); if (SAY[p.kind]) { const [cls, fg, bg] = SAY[p.kind]; word(st, p, t => t >= n.on && t < n.off && n.a > 0 && { x: n.x - (n.ax * p.w - (p.x0 ?? p.pad ?? 0)) * n.k, y: n.y - (n.ay * p.h - (p.y0 ?? p.pad ?? 0)) * n.k, k: n.k, hud: n.hud }, { cls, fg, bg }); } return n; };
  /** A drawing of your own that moves with the camera: draw(c, t, n). key(t): what it depends on, if it moves by itself. */
  st.draw = (draw, o = {}) => st.add({ kind: 'draw', draw: (c, n, t) => draw(c, t, n), key: o.key }, o);
  /** A cloth that covers everything. name: 'linen' (the table: washed, with folds), 'drape' (the same cloth hung up: a wall behind people) or 'cotton' (calm, with the creases of its folding), in any colour; or one of the coloured pictures of assets/ground/. */
  st.cloth = (name, o = {}) => { const w = o.w || s.W * 1.12, n = st.add({ kind: 'cloth', w, p: null, draw(c) { const h = n.w * n.p.height / n.p.width; c.drawImage(n.p, -n.w / 2, -h / 2, n.w, h); } }, { x: s.W / 2, y: s.H / 2, ...o }); s.load(pic(`ground/${name}.avif`).then(b => { n.p = o.color ? once(`dye:${name}:${o.color}:${o.depth || 1}`, () => dye(b, o.color, o.depth)) : b; })); return n; };
  const sig = t => { let q = view().map(v => v.toFixed(4)).join(); for (const n of st.nodes) { if (t < n.on - 1e-6 || t >= n.off - 1e-6 || n.a <= 0) { q += '|-'; continue; } q += `|${n.x.toFixed(2)},${n.y.toFixed(2)},${n.rot.toFixed(3)},${n.k.toFixed(4)},${n.kx.toFixed(3)},${n.ky.toFixed(3)},${n.lift.toFixed(2)},${n.a}`; if (n.key) q += ';' + n.key(t, n); } return q; };
  let last = null;
  st.paint = t => {
    const g = sig(t); if (g === last) return; last = g; const [cx, cy, z, r] = view(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = bg; c.fillRect(0, 0, s.W, s.H);
    for (const n of [...st.nodes].sort((a, b) => a.z - b.z)) {
      if (t < n.on - 1e-6 || t >= n.off - 1e-6 || n.a <= 0) continue; c.setTransform(1, 0, 0, 1, 0, 0); if (!n.hud) { c.translate(s.W / 2, s.H / 2); c.scale(z, z); if (r) c.rotate(r * Math.PI / 180); c.translate(-cx, -cy); }
      c.save(); c.globalAlpha = n.a; c.translate(n.x, n.y); n._rot = n.rot * Math.PI / 180; if (n.rot) c.rotate(n._rot); if (n.k !== 1 || n.kx !== 1 || n.ky !== 1) c.scale(n.k * n.kx, n.k * n.ky); n.draw(c, n, t); c.restore();
    }
  };
  s.onFrame(t => st.paint(t)); if (ground) st.ground = st.cloth(ground, { z: -9, ...(/^(linen|cotton|drape)$/.test(ground) ? { color, depth } : {}) }); return st;
}
/** What is written on a piece also stands behind the canvas as real text, so that the studio's checks can read and measure it. Nobody sees it. */
export function word(st, p, where, { cls = '', fg = '#111', bg = '#fff' } = {}) {
  if (!st.words) { st.words = document.createElement('div'); st.words.style.cssText = 'position:absolute;inset:0;overflow:hidden'; st.s.back.insertBefore(st.words, st.cv); }
  const e = document.createElement('div'); e.className = cls; e.setAttribute('data-paper', ''); e.textContent = p.text || p.lines.join('\n'); e.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;white-space:pre;font:500 ${p.size}px Jost;line-height:1.3;color:${fg};background:${bg}`; st.words.appendChild(e);
  st.s.onFrame(t => { const q = where(t); if (!q) { e.style.visibility = 'hidden'; return; } const z = q.hud ? 1 : st.view()[2], [x, y] = q.hud ? [q.x, q.y] : st.toScreen(q.x, q.y); e.style.visibility = 'visible'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(z * (q.k ?? 1)).toFixed(4)})`; }); return e;
}
const SAY = { label: ['', '#f2eee3', '#1a1f2b'], tape: ['ui', '#25387a', '#eff0ee'], sheet: ['ui', '#20242e', '#f4f3ee'], selvedge: ['src', '#1b2130', '#eceded'] };
export { shade, small, dim, SX, SY, cl, mix };
