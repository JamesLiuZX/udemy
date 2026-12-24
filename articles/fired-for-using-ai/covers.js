// fired-for-using-ai: three covers, three techniques. No words, no numbers.
//   node studio/tools/stills.mjs articles/fired-for-using-ai --scenes covers.js --format 5:2 --scale 1.5 --png     -> 3000 x 1200
// cover-box: a set in 3D (clay). cover-plane: felt tip on paper (kit/looks/marker.js). cover-rulebook: flat shapes in the colours of the figures.
import * as THREE from 'three';
import { svg, clamp, noise } from 'kit';
import { film, stage, range } from 'kit/film.js';
import { PROPS } from 'kit/stage3d/props.js';
import { Build, prism, lathe, rbox, cyl, tube, put, up, tiny, rrect, rad } from 'kit/stage3d/geo.js';
import { tone, shade, mix } from 'kit/stage3d/colour.js';
import { film as marker } from 'kit/looks/marker.js';
import { BLUE, DARK, INK, sheet } from './figures.js';

// ------------------------------------------------------------------ cover-box: what you carry out of an office
const V = THREE.Vector3, KRAFT = '#c6935a', INNER = '#dcb585', CORE = '#8a6236', T = 0.064;
/** Corrugated board: two liners, and a darker core that stays back a little at every edge. It stands on y = 0 with its outside at z = 0, looking at +z.
 *  shape(e), hole(e): its outline, e units further in. at: turns and moves, one after another. */
function board(b, shape, at, hole) {
  const lay = (z, d, e, c, f) => { const g = up(prism(shape(e), d, { b: 0.004, nb: 1, holes: hole ? [hole(e)] : [] }), { pos: [0, 0, z] }); at.forEach(q => put(g, q)); b.add(g, tone(c), f); };
  lay(-T, 0.015, 0, INNER, 'paper'); lay(-T + 0.015, T - 0.03, 0.014, CORE, 'clay'); lay(-0.015, 0.015, 0, KRAFT, 'paper');
}
const wall = (w, h) => e => rrect(w - 2 * e, h - 2 * e, 0.012, 0, h / 2);
const flap = (w, f) => e => [[-w / 2 + 0.02 + e, e, 0.01], [w / 2 - 0.02 - e, e, 0.01], [w / 2 - 0.05 - e, f - e, 0.025], [-w / 2 + 0.05 + e, f - e, 0.025]];

/** A leaf on its own stalk. It starts upright at the origin, leans towards +x and arches over. */
function leaf({ len = 0.95, wide = 0.16, lean = 12, arch = 50, fold = 0.34, nu = 8, ns = 26 }) {
  const a = q => rad(lean + arch * q ** 1.35), mid = [[0, 0, a(0)]];
  for (let i = 0; i < ns; i++) { const [r, y] = mid[i], k = a((i + 0.5) / ns); mid.push([r + Math.sin(k) * len / ns, y + Math.cos(k) * len / ns, a((i + 1) / ns)]); }
  const half = q => { const v = clamp((q - 0.2) / 0.8); return 0.012 * (1 - v) + wide * Math.sin(Math.PI * v ** 0.8) ** 0.8; }, pos = [], nor = [], uv = [], idx = [], row = nu + 1;
  const at = (u, i, side) => { const [r, y, k] = mid[i], h = half(i / ns), n = Math.sqrt(u * u + 0.02) * h * fold + side * 0.006 * (1 - u * u); return new V(r - Math.cos(k) * n, y + Math.sin(k) * n, u * h); };
  for (const side of [1, -1]) for (let i = 0; i <= ns; i++) for (let j = 0; j <= nu; j++) {
    const u = j / nu * 2 - 1, p = at(u, i, side), du = at(Math.min(1, u + 0.12), i, side).sub(at(Math.max(-1, u - 0.12), i, side)), di = at(u, Math.min(ns, i + 1), side).sub(at(u, Math.max(0, i - 1), side)), k = mid[i][2], up1 = new V(-Math.cos(k), Math.sin(k), 0);
    let n = du.cross(di); if (n.lengthSq() < 1e-12) n = up1.clone(); n.normalize(); if (n.dot(up1) * side < 0) n.negate(); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(0, 0);
  }
  const P = i => new V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), N = i => new V(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]), tri = (p, q, r) => { const c = P(q).sub(P(p)).cross(P(r).sub(P(p))); if (c.lengthSq() < 1e-16) return; c.dot(N(p).add(N(q)).add(N(r))) < 0 ? idx.push(p, r, q) : idx.push(p, q, r); };
  for (const o of [0, row * (ns + 1)]) for (let i = 0; i < ns; i++) for (let j = 0; j < nu; j++) { const p = o + i * row + j; tri(p, p + 1, p + row + 1); tri(p, p + row + 1, p + row); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.mid = mid;
  if (ns > 10) g.low = () => leaf({ len, wide, lean, arch, fold, nu: 2, ns: 8 }); return g;
}

/** The whole load in one prop: the box with its four flaps, a plant, a mug, and a laptop cable that hangs over the edge. */
PROPS.carton = function (P, { w = 3.1, h = 1.5, d = 1.75 }) {
  const b = new Build(), side = d - 2 * T, W = [[0, [0, 0, d / 2], w, 0.60, 112], [90, [w / 2, 0, 0], side, 0.94, 76], [180, [0, 0, -d / 2], w, 0.60, 98], [-90, [-w / 2, 0, 0], side, 0.94, 63]];
  for (const [a, [x, , z], len, f, open] of W) {
    board(b, wall(len, h), [{ rot: [0, a, 0], pos: [x, 0, z] }], Math.abs(a) === 90 ? e => rrect(0.60 + 2 * e, 0.19 + 2 * e, 0.095 + e, 0, h - 0.42) : null);
    board(b, flap(len, f), [{ rot: [open, 0, 0] }, { rot: [0, a, 0], pos: [x, h, z] }]);
  }
  b.add(rbox(w - 0.14, 0.05, d - 0.14, 0.01, 1), tone(INNER), 'paper');
  // what lies underneath: something dark (it shows through the hole for the hand), a stack of paper, and a folder on it
  b.add(rbox(1.36, 1.14, 1.44, 0.015, 1), tone('#3a2b1d'), 'clay', { pos: [0.74, 0.04, 0] }).add(rbox(1.34, 0.10, 1.42, 0.01, 1), tone('white'), 'paper', { pos: [0.74, 1.18, 0] }).add(rbox(1.30, 0.03, 1.40, 0.01, 1), mix('c1', 'white', 0.62), 'paper', { rot: [0, 5, 0], pos: [0.74, 1.285, 0] });
  // the mug
  const M = { pos: [0.90, 1.318, 0.16] }, blue = tone('c1'); b.add(lathe([[0, 0], [0.265, 0, 0.05], [0.285, 0.66, 0.012], [0.262, 0.66, 0.012]], { seg: 64 }), blue, 'paint', M).add(lathe([[0.262, 0.66, 0.012], [0.250, 0.64], [0.235, 0.09, 0.05], [0, 0.07]], { seg: 64 }), tone('white'), 'paint', M);
  b.add(tube([[0.26, 0.54, 0], [0.46, 0.53, 0], [0.50, 0.33, 0], [0.45, 0.14, 0], [0.25, 0.13, 0]], 0.042, { bend: 0.13, n: 8 }), blue, 'paint', { rot: [0, 8, 0], pos: M.pos });
  // the plant
  const at = [-0.80, 0.86, -0.10], pot = '#c9603a'; b.add(lathe([[0, 0], [0.28, 0, 0.03], [0.355, 0.62], [0.42, 0.62, 0.02], [0.43, 0.82, 0.03], [0.375, 0.82, 0.02], [0.36, 0.72]], { seg: 64 }), tone(pot), 'clay', { pos: at }).add(cyl(0.372, 0.02, { b: 0.004, seg: 40 }), tone('#4b3526'), 'clay', { pos: [at[0], at[1] + 0.72, at[2]] });
  for (const i of range(0, 13)) {
    const ring = i < 3 ? 0 : i < 8 ? 1 : 2, o = [{ len: 0.94, lean: 5, arch: 24 }, { len: 0.98, lean: 15, arch: 48 }, { len: 0.90, lean: 31, arch: 60 }][ring], k = noise(i, 4), g = leaf({ ...o, len: o.len * (0.92 + 0.14 * k), lean: o.lean + 6 * noise(i, 6), wide: 0.165 + 0.03 * noise(i, 8) }), turn = i * 137.5 + 20, mid = g.mid;
    const pose = { rot: [0, turn, 0], pos: [at[0], at[1] + 0.72, at[2]] }; b.add(g, shade('c3', (k - 0.62) * 0.34), 'paint', pose);
    b.add(tiny(tube(mid.slice(2, -2).map(([r, y, a]) => [r - Math.cos(a) * 0.016, y + Math.sin(a) * 0.016, 0]), 0.008, { bend: 0, radial: 6 })), mix(shade('c3', (k - 0.62) * 0.34), 'white', 0.34), 'paint', pose);
  }
  // the cable, over the edge and down the flap; its plug hangs in the air
  const c = tone('white'), q = { rot: [0, 14, -4], pos: [-0.02, 1.17, 1.535] };
  b.add(tube([[0.52, 1.36, -0.52], [0.22, 1.36, -0.05], [0.05, 1.50, 0.55], [0, 1.62, 0.90], [-0.02, 1.488, 1.172], [-0.03, 1.383, 1.432], [-0.03, 1.31, 1.53], [-0.02, 1.13, 1.535]], 0.034, { bend: 0.16, n: 10, radial: 18 }), c, 'paint');
  const plug = [put(cyl(0.066, 0.15, { r2: 0.046, b: 0.01, seg: 28 }), { pos: [0, -0.15, 0] }), up(prism([[-0.10, -0.13, 0.05], [0.10, -0.13, 0.05], [0.170, -0.26, 0.07], [0.178, -0.50, 0.03], [-0.178, -0.50, 0.03], [-0.170, -0.26, 0.07]], 0.22, { b: 0.05, nb: 5 }), { pos: [0, 0, -0.11] })]; plug.forEach(g => b.add(put(g, q), c, 'paint'));
  for (const x of [-0.09, 0.09]) b.add(put(put(cyl(0.036, 0.24, { b: 0.018, seg: 20 }), { pos: [x, -0.72, 0] }), q), tone('silver'), 'paint');
  P.mesh(b, { color: KRAFT });
};

// ------------------------------------------------------------------ cover-plane: a table, folded, on its way out
const way = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L') + ' Z';
const NOSE = [2036, 100], FAR = [215, 46], NEAR = [615, 752], C1 = [402, 466], C2 = [428, 490], KEEL = [408, 742];
/** A point of a wing: a along the fold towards the nose, b out towards the tip. */
const on = (root, tip) => (a, b) => [0, 1].map(i => root[i] + a * (NOSE[i] - root[i]) + b * (tip[i] - root[i]));

/** kit/film.js hands a scene only s, and the board also wants the episode: see the scene below. */
const plane = marker(b => {
  b.add().felt(way([[-80, -80], [2080, -80], [2080, 880], [-80, 880]]), 'hl', { gap: 88, a: -31, slop: 10 });
  const COL = 13, ROW = 5, turn = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, wing = (root, tip, tint) => {
    const g = b.add(), p = on(root, tip), cell = (i, j) => way([p(i / COL, j / ROW), p((i + 1) / COL, j / ROW), p((i + 1) / COL, (j + 1) / ROW), p(i / COL, (j + 1) / ROW)]);
    g.mask(way([root, NOSE, tip]), { c: 'white' }).felt(way([p(0, 0), p(1 / COL, 0), p(1 / COL, 1 - 1 / COL), p(0, 1)]), 'blue', { gap: 31, w: 37, inset: 24, a: turn(root, tip), slop: 2 }); for (const [i, j] of tint) g.felt(cell(i, j), '#a9c8f3', { gap: 23, w: 27, inset: 17, a: turn(root, NOSE), slop: 2 });
    for (const i of range(1, COL)) g.pen(`M${p(i / COL, 0)} L${p(i / COL, 1 - i / COL)}`, 5, { c: 'blue', taper: [0, 0], rough: 0.4 }); for (const j of range(1, ROW)) g.pen(`M${p(0, j / ROW)} L${p(1 - j / ROW, j / ROW)}`, 5, { c: 'blue', taper: [0, 0], rough: 0.4 });
    return b.add().pen(way([root, NOSE, tip]), 15);
  };
  wing(C1, FAR, [[2, 2], [4, 0], [6, 1], [8, 0]]);
  b.add().solid(way([C1, KEEL, C2, NOSE]), 10, { fill: 'ink' }); b.add().mask(way([C2, KEEL, NOSE]), { c: 'white' }).hatch(way([C2, KEEL, [566, 680]]), { a: 74, gap: 14, w: 7 }).pen(`M${C2} L${KEEL} L${[600, 666]}`, 14);
  wing(C2, NEAR, [[1, 3], [3, 1], [5, 0], [6, 1]]);
}, { dots: 0, drift: 0 });

// ------------------------------------------------------------------ cover-rulebook: thick, open, blank
/** An open book in true perspective, filled with flat colour. */
function rulebook(s, { cover, ribbon, tail, page = '#ffffff', dim = '#dedcd3', block = '#cbc9c1', rule = DARK }) {
  const g = sheet(s), E = rad(35), D = 5.2, Z = 0.52, B = 0.045, O = 1.15, ce = Math.cos(E), se = Math.sin(E);
  const raw = ([x, y, z]) => { const w = y * se + z * ce, k = D / (D - w); return [x * k, -(y * ce - z * se) * k]; };
  const Q = [[0, 0.12], [0.05, 0.56], [0.44, 0.45], [1, 0.31]], surf = t => [0, 1].map(i => (1 - t) ** 3 * Q[0][i] + 3 * (1 - t) ** 2 * t * Q[1][i] + 3 * (1 - t) * t * t * Q[2][i] + t ** 3 * Q[3][i]), ts = (a, b, n = 40) => range(0, n + 1).map(i => a + (b - a) * i / n);
  const high = x => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; surf(m)[0] < x ? a = m : b = m; } return surf(a)[1]; };
  const all = [[-O, 0, Z + 0.06], [O, 0, Z + 0.06], ...ts(0, 1).map(t => [...surf(t), -Z]), [0, 0, Z + 0.22]].map(raw), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), K = Math.min(1540 / (2 * x1), 700 / (y1 - y0));
  const pt = p => { const [x, y] = raw(p); return [1000 + x * K, 400 + (y - (y0 + y1) / 2) * K]; }, poly = (pts, fill) => svg('path', { d: way(pts.map(pt)), fill }, g), stroke = (pts, w, c) => svg('path', { d: 'M' + pts.map(p => pt(p).map(v => v.toFixed(1)).join(',')).join(' L'), fill: 'none', stroke: c, 'stroke-width': w }, g);
  poly([[-O, B, -Z - 0.06], [O, B, -Z - 0.06], [O, B, Z + 0.06], [O, 0, Z + 0.06], [-O, 0, Z + 0.06], [-O, B, Z + 0.06]], cover);
  for (const m of [-1, 1]) {
    const edge = (k, n = 40) => ts(0, 1, n).map(t => { const [x, y] = surf(t); return [m * (x + (t * 1.045 - x) * k), y + (B - y) * k, Z]; });       // k: 0 the open page, 1 the last one
    poly([...edge(0), ...edge(1).reverse()], block); for (const i of range(1, 12)) stroke(edge(i / 12), 3, rule);
    poly([...ts(0, 1).map(t => { const [x, y] = surf(t); return [m * x, y, -Z]; }), ...ts(1, 0).map(t => { const [x, y] = surf(t); return [m * x, y, Z]; })], page);
    const to = m < 0 ? 0.36 : 0.17; poly([...ts(0, to).map(t => { const [x, y] = surf(t); return [m * x, y, -Z]; }), ...ts(to, 0).map(t => { const [x, y] = surf(t); return [m * x, y, Z]; })], dim);
  }
  // the ribbon: over the head of the book, across the page, over the front edge and on to the table
  const w = 0.046, path = z => { const q = (z + Z) / (2 * Z); return 0.15 + 0.21 * q * q * (3 - 2 * q); }, zs = ts(-Z, Z, 30), xe = path(Z), lay = (x, z) => [x, high(x) + 0.006, z], rim = (z, a, b) => ts(a, b, 8).map(k => lay(path(z) + k * w, z));
  poly([...rim(Z, -1, 1), [xe + w + 0.012, 0, Z + 0.08], [xe + w + 0.028, 0, Z + 0.23], [xe + 0.02, 0, Z + 0.175], [xe - w + 0.028, 0, Z + 0.23], [xe - w + 0.012, 0, Z + 0.08]], tail);
  poly([...rim(-Z, -1, 1), ...zs.map(z => lay(path(z) + w, z)), ...rim(Z, 1, -1), ...zs.slice().reverse().map(z => lay(path(z) - w, z))], ribbon);
}

export default film({ theme: 'clay', ground: { 'cover-box': 'sky', 'cover-plane': 'paper', 'cover-rulebook': BLUE }, scenes: {
  'cover-box'(s) { const st = stage(s, { quality: 'still' }), box = st.add('carton'); st.camera.shot('front', 0, { az: 24, el: 17, on: box, pad: 0, region: { x: 200, y: 42, w: 1600, h: 716 } }); },

  'cover-plane': s => plane(s, s.ep),

  'cover-rulebook'(s) { rulebook(s, { cover: INK, ribbon: INK, tail: '#343841' }); },
} });
