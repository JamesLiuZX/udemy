// Three covers for the article, 5 to 2, no words. Three techniques, so that the choice is by look as well as by idea:
// cover-chain is a small 3D set, cover-pen is drawn with the marker, cover-ladder is flat colour.
import * as THREE from 'three';
import { svg } from 'kit';
import { range } from 'kit/film.js';
import { stage3d } from 'kit/stage3d.js';
import { PROPS } from 'kit/stage3d/props.js';
import { Build, rbox, prism, rrect, tube, cyl, ball, put, up, tiny, rad } from 'kit/stage3d/geo.js';
import { tone } from 'kit/stage3d/colour.js';
import { film as whiteboard } from 'kit/looks/marker.js';
import { RED, BLUE, YELLOW, NIGHT, board, box, poly, rope, wrap } from './figures-tall.js';

const V = THREE.Vector3;

// ------------------------------------------------------------------ 1. the door on its chain, seen from inside
// x to the right, y up, z towards the viewer. The leaf hangs on the left and its free edge comes a little towards us. Links lie in front of it all the way.
const OUT = '#f2602f', HINGE = -4.86, AJAR = 3, WIDE = 5, HIGH = 3.1, THICK = 0.26, FRAME = 0.25;
/** A point on the leaf: r along it from the hinge, z in front of it. */
const leaf = (r, y, z = 0) => { const a = rad(AJAR); return new V(HINGE + r * Math.cos(a) - z * Math.sin(a), y, r * Math.sin(a) + z * Math.cos(a)); };
/** One link: a closed loop round c, long side along t, flat side along w. */
const link = (c, t, w, long, wide, wire) => {
  const pts = [], R = wide / 2, L = long / 2 - R; for (const [s, from] of [[1, -90], [-1, 90]]) for (let i = 0; i <= 40; i++) { const a = rad(from + 180 * i / 40); pts.push([s * L + R * Math.cos(a), R * Math.sin(a)]); }
  return tube(pts.map(([a, b]) => c.clone().addScaledVector(t, a).addScaledVector(w, b).toArray()), wire, { bend: 0, closed: true, radial: 28 });
};
PROPS.chainedDoor = function (P) {
  const blue = tone(BLUE), night = tone('#1b1e27'), frame = tone('#30343f'), brass = tone(YELLOW).multiplyScalar(1.3), D = P.group('leaf', [HINGE, 0, 0]); D.rotation.y = -rad(AJAR);
  const planks = new Build(); for (const r of [1.8, 2.6, 3.4, 4.2]) planks.add(put(rbox(0.788, HIGH, THICK, 0.028, 3), { pos: [r + 0.4, 0, -THICK / 2] }), blue, 'clay');
  planks.add(tiny(put(new THREE.BoxGeometry(0.012, HIGH, THICK - 0.03), { pos: [WIDE, HIGH / 2, -THICK / 2 - 0.004] })), tone('#ff9c5e'), 'screen');             // the light catches the edge of the door
  P.mesh(planks, {}, D);
  P.mesh(new Build().add(put(rbox(0.86, HIGH, 0.5, 0.035, 3), { pos: [1.24, 0, FRAME - 0.25] }), frame, 'clay').add(put(rbox(1.2, HIGH, 0.3, 0.02, 2), { pos: [2.2, 0, -0.2] }), night, 'clay')
    .add(tiny(put(new THREE.BoxGeometry(3.2, HIGH, 0.02), { pos: [0.7, HIGH / 2, -0.75] })), tone(OUT), 'screen'), {});

  // The rail on the door: a plate with a keyhole slot. The plate on the frame. A stud on each, long enough to carry a link.
  const y = 2.05, hook = 3.79, post = 1.29, rail = hook - 0.33, key = [...range(0, 61).map(i => { const a = rad(24 + 312 * i / 60); return [-0.40 + 0.115 * Math.cos(a), 0.115 * Math.sin(a)]; }), [0.40, -0.047], [0.44, 0], [0.40, 0.047]];
  P.mesh(new Build().add(up(prism(rrect(1.24, 0.35, 0.07), 0.07, { b: [0, 0.02], holes: [key] }), { pos: [rail, y, 0] }), brass, 'paint').add(put(new THREE.BoxGeometry(1.1, 0.26, 0.012), { pos: [rail, y, 0.008] }), night, 'clay'), {}, D);
  const stud = (B, [x, h, z], len) => B.add(up(cyl(0.05, len, { b: 0, seg: 72 }), { pos: [x, h, z] }), brass, 'paint').add(up(cyl(0.118, 0.06, { b: 0.025, seg: 96, n: 6 }), { pos: [x, h, z + len] }), brass, 'paint');
  P.mesh(stud(new Build(), [hook, y, 0.02], 0.29), {}, D); P.mesh(stud(new Build().add(up(prism(rrect(0.46, 0.64, 0.07), 0.07, { b: [0, 0.02] }), { pos: [post, y, FRAME] }), brass, 'paint'), [post, y, FRAME + 0.05], 0.27), {});

  // Seven links. The first and the last hang on the studs, so the chain is as long as they are and the slack follows from it.
  const A = leaf(hook, y, 0.215), Z = new V(post, y, FRAME + 0.225), n = 7, wire = 0.068, long = 0.49, wide = 0.29, pitch = long - 2 * wire, total = n * pitch - 0.10;
  const at = (u, sag) => A.clone().lerp(Z, u).add(new V(0, -4 * sag * u * (1 - u), 0.10 * u * (1 - u))), size = sag => range(0, 200).reduce((l, i) => l + at(i / 200, sag).distanceTo(at((i + 1) / 200, sag)), 0); let lo = 0, hi = 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; size(m) < total ? lo = m : hi = m; }
  const pt = d => { let l = 0; for (let i = 0; i < 400; i++) { const a = at(i / 400, lo), b = at((i + 1) / 400, lo), q = a.distanceTo(b); if (l + q >= d) return a.lerp(b, (d - l) / q); l += q; } return Z.clone(); };
  const chain = new Build(), eye = new V(Math.sin(rad(14)), 0.06, Math.cos(rad(14))); range(0, n).forEach(i => { const d = i * pitch + long / 2 - wire - 0.05, c = pt(d), t = pt(Math.min(total, d + 0.06)).sub(pt(Math.max(0, d - 0.06))).normalize(), f = eye.clone().addScaledVector(t, -eye.dot(t)).normalize(), s = f.clone().cross(t), a = rad(i % 2 ? 74 : 8); chain.add(link(c, t, s.multiplyScalar(Math.cos(a)).addScaledVector(f, Math.sin(a)), long, wide, wire), brass, 'paint'); });
  P.mesh(chain, {});
  const k = 4.60, h = 1.20; P.mesh(new Build().add(up(cyl(0.15, 0.05, { b: 0.02, seg: 96 }), { pos: [k, h, 0] }), night, 'clay').add(up(cyl(0.065, 0.2, { b: 0 }), { pos: [k, h, 0.04] }), night, 'clay').add(put(ball(0.17, 80), { pos: [k, h, 0.30] }), night, 'paint'), {}, D);
};

// ------------------------------------------------------------------ 2. the pen on its chain, by hand
const pen = whiteboard(b => {
  b.cam(0, { x: 1000, y: 400, z: 1, r: 0 }, 0); const top = 468, edge = 716;
  b.add(0, 0, { z: 0 }, g => { g.mask(`M-40,${top} L2040,${top} L2040,${edge} L-40,${edge} Z`).felt(`M-40,${top} L2040,${top} L2040,${edge} L-40,${edge} Z`, 'hl', { gap: 46, a: -3, slop: 6 }).line(-40, top, 2040, top - 2, 9).line(-40, edge, 2040, edge + 2, 15).line(-40, edge + 42, 2040, edge + 40, 6); });

  // the chain: from the end of the pen down to the counter, once round, and off to its plate
  const d = 'M842,112 C960,40 1062,150 1052,330 C1044,500 1096,646 1262,644 C1420,640 1452,520 1322,512 C1196,506 1168,606 1298,650 C1420,690 1560,650 1640,590';
  const p = svg('path', { d }), L = p.getTotalLength(), n = Math.round(L / 40); b.add(0, 0, { z: 3 }, g => { g.pen(d, 7); }); b.add(0, 0, { z: 4 }, g => range(1, n).forEach(i => { const q = p.getPointAtLength(L * i / n); g.dot(q.x, q.y, 16, 'ink'); }));
  b.add(1654, 584, { z: 5 }, g => { g.solid('M-74,4 C-74,-28 74,-28 74,4 L74,16 C74,48 -74,48 -74,16 Z', 9).pen('M-74,6 C-74,38 74,38 74,6', 6).oval(0, 0, 26, 11, 8).dot(-8, -2, 8); });

  // the foot, the pen in it, and the cup that holds it
  b.add(556, 590, { z: 5 }, g => { g.solid('M-196,6 C-196,-62 196,-62 196,6 L196,30 C196,98 -196,98 -196,30 Z', 13, { fill: 'ink' }); g.add(0, 0, q => q.solid('M-196,4 C-196,-62 196,-62 196,4 C196,70 -196,70 -196,4 Z', 11)); });
  b.add(572, 578, { z: 6, r: -60 }, g => {
    g.solid('M70,-36 L486,-34 C520,-32 532,-18 532,0 C532,18 520,32 486,34 L70,36 Z', 12).felt('M70,-32 L400,-30 L400,30 L70,32 Z', 'blue', { gap: 21, a: 2 }).felt('M424,-31 L486,-30 C516,-28 526,-16 526,0 C526,16 516,28 486,30 L424,31 Z', 'ink', { gap: 17, a: 84 }).pen('M402,-34 L402,34', 9).pen('M422,-34 L422,34', 9).pen('M176,-17 L372,-16', 9, { c: 'white' }).oval(552, 0, 20, 17, 9);
    g.add(0, 0, q => q.solid('M-24,-46 L118,-66 C138,-66 138,66 118,66 L-24,46 C-40,40 -40,-40 -24,-46 Z', 13).felt('M-20,-40 L112,-59 L112,59 L-20,40 Z', 'ink', { gap: 19, a: 88 }).pen('M118,-66 C100,-60 100,60 118,66', 8, { c: 'white' }));
  });

  // the wall and the front edge of the counter. They are drawn last and lie at the back, so the picture is not white at the top, where a light page would swallow it
  const wall = `M-40,-40 L2040,-40 L2040,${top} L-40,${top} Z`; b.add(0, 0, { z: -1 }, g => { g.mask(wall, { c: '#cfe1fb' }).felt(wall, '#b7d1f7', { gap: 72, a: 4, slop: 8 }).mask(`M-40,${edge} L2040,${edge} L2040,840 L-40,840 Z`, { c: '#f2bd32' }); });
}, { dots: 64, drift: 0 });

// ------------------------------------------------------------------ 3. the ladder and the rope, flat
const WOOD = '#f8e8c8', SIDE = '#d2a871';

export default { theme: 'swiss', transition: 'cut', scenes: {
  'cover-chain'(s) {
    const st = stage3d(s, { quality: 'still', bg: '#4a4f5c', light: { az: -34, el: 36, key: 0.86, soft: 0.24, rim: 0.3 } }); st.add('chainedDoor');
    st.camera.set({ az: 14, el: 4, dist: 8.2, x: -0.25, y: 1.72, z: 0.2, fov: 12.65 });
  },
  'cover-pen': pen,
  'cover-ladder'(s) {
    const g = board(s, 2000, 800), R = 200, half = y => 290 + (y - 120) * 0.288, k = y => half(y) / 290, rungs = [120, 267, 465, 745], X = 1000;
    box(g, 0, 0, 2000, R, RED); box(g, 0, R, 2000, 800 - R, BLUE);
    // The ladder leans, so its shadow leaves it on the way down.
    const defs = svg('defs', {}, g), part = (id, y, h) => svg('rect', { x: 0, y, width: 2000, height: h }, svg('clipPath', { id }, defs)); part('cyb-over', 0, R); part('cyb-under', R, 800 - R);
    const rail = (p, q, dx, a, c, y0 = 34) => { const w = y => 27 * k(y), x = y => X + q * half(y) + dx(y); poly(p, [[x(y0) + a[0] * w(y0), y0], [x(y0) + a[1] * w(y0), y0], [x(840) + a[1] * w(840), 840], [x(840) + a[0] * w(840), 840]], c); };
    const off = y => 18 + (y - 34) * 0.2; for (const [id, c] of [['cyb-over', '#b53a1b'], ['cyb-under', NIGHT]]) { const p = svg('g', { 'clip-path': `url(#${id})` }, g); for (const q of [-1, 1]) rail(p, q, off, [-1, 1], c, 44); for (const y of rungs) box(p, X - half(y) + off(y), y + 4 * k(y), 2 * half(y), 34 * k(y), c); box(p, 0, R + 24, 2000, 16, c); }
    for (const y of rungs) { const h = 36 * k(y); box(g, X - half(y), y - h / 2, 2 * half(y), h, WOOD); box(g, X - half(y), y + h * 0.2, 2 * half(y), h * 0.3, SIDE); }
    for (const q of [-1, 1]) { rail(g, q, () => 0, [-1, 1], WOOD); rail(g, q, () => 0, q < 0 ? [0.62, 1] : [-1, -0.62], SIDE); for (const y of rungs) svg('circle', { cx: X + q * (half(y) + 5 * k(y)), cy: y, r: 9.5 * k(y), fill: SIDE }, g); }
    const o = { e: 6 }; rope(g, `M-30,${R} L2030,${R}`, 36, o); for (const q of [-1, 1]) wrap(g, X + q * half(R), R, 46, 33, o);
    rope(g, `M${X + half(R) + 40},${R + 26} C${X + half(R) + 78},${R + 70} ${X + half(R) + 66},${R + 130} ${X + half(R) + 88},${R + 178}`, 30, o);
  },
} };
