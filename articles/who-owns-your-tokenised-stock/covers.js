// Three covers for the article, 5 to 2. One drawn object each, no words and no numbers. Three techniques, so that the look can be chosen and not only the idea:
//   cover-empty-hook   a 3D set: a brass hook, a paper ticket on a string, and no coat        (you have the ticket)
//   cover-collar       flat shapes of colour: an open collar with a blank name tape            (whose is it?)
//   cover-rope         drawn by hand with the marker: one post, a rope to each side            (two queues)
import * as THREE from 'three';
import { svg } from 'kit';
import { film, stage } from 'kit/film.js';
import { PROPS } from 'kit/stage3d/props.js';
import { Build, prism, tube, cyl, ball, circle, rrect, put, tiny, TAU, rad } from 'kit/stage3d/geo.js';
import { shade } from 'kit/stage3d/colour.js';
import { film as marker } from 'kit/looks/marker.js';
import { HUE } from 'kit/looks/swiss.js';

// ------------------------------------------------------------------ cover-empty-hook
// The stage has a floor and no wall, so the floor is the wall: x is right, -z is up the wall and y comes out of it. The soft shadows of the floor then fall on the wall.
const smooth = (pts, n) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal').getPoints(n).map(v => [v.x, v.y, v.z]);
/** Look at that wall from in front: yaw to the right, pitch from above, both in degrees. */
const facing = (st, { yaw, pitch, dist, at, fov }) => {
  const T = new THREE.Vector3(...at), a = rad(yaw), e = rad(pitch), way = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), -Math.sin(e));
  st.camera.stand = () => { const c = st.view.cam; c.fov = fov; c.aspect = st.w / st.h; c.position.copy(T).addScaledVector(way, dist); c.up.set(0, 0, -1); c.lookAt(T); c.near = 0.1; c.far = 100; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  st.camera.to({ az: 0, el: 60, dist }, 0, 0);
};
/** Twine: three thin strands that wind round a line. */
const twine = (b, line, { r = 0.02, wind = 0.021, turn = 0.15 } = {}) => {
  const P = line.map(p => new THREE.Vector3(...p)), n = P.length, side = new THREE.Vector3(0, 1, 0); let len = 0;
  const F = P.map((p, i) => { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), u = side.clone().addScaledVector(t, -side.dot(t)).normalize(); if (i) len += p.distanceTo(P[i - 1]); return [p, u, t.clone().cross(u), len]; });
  for (let k = 0; k < 3; k++) b.add(tiny(tube(F.map(([p, u, v, s]) => { const a = TAU * (s / turn + k / 3), q = p.clone().addScaledVector(u, wind * Math.cos(a)).addScaledVector(v, wind * Math.sin(a)); return [q.x, q.y, q.z]; }), r, { bend: 0, radial: 8 })), k === 1 ? 1 : 0, 'paper');
  b.add(tube(line.filter((_, i) => i % 6 === 0 || i === n - 1), 0.026, { bend: 0, radial: 8 }), 1, 'paper');
};
PROPS.coathook = (p, { color = 'brass' }) => {
  const b = new Build(), arm = smooth([[0, 0.02, -0.06], [0, 0.26, -0.03], [0, 0.55, 0.16], [0, 0.88, 0.30], [0, 1.20, 0.19], [0, 1.36, -0.08], [0, 1.39, -0.28]], 44);
  b.add(prism(rrect(0.66, 1.30, 0.33), 0.09, { b: [0.01, 0.045], n: 16 }), 0, 'metal').add(prism(rrect(0.46, 1.10, 0.23), 0.045, { b: [0, 0.03], n: 16, y: 0.088 }), 0, 'metal');
  for (const z of [-0.40, 0.40]) b.add(cyl(0.082, 0.05, { b: 0.025, seg: 32 }), 0, 'metal', { pos: [0, 0.125, z] }).add(tiny(put(prism(rrect(0.125, 0.022, 0.004), 0.004, { b: 0 }), { rot: [0, z < 0 ? 35 : -50, 0], pos: [0, 0.1745, z] })), 1, 'metal');
  b.add(cyl(0.225, 0.13, { b: 0.05, seg: 48 }), 0, 'metal', { pos: [0, 0.10, -0.05] }).add(tube(arm, 0.142, { bend: 0, radial: 32 }), 0, 'metal').add(ball(0.225, 48), 0, 'metal', { pos: [0, 1.39, -0.36] });
  p.mesh(b, { color, tones: c => [c, shade(c, -0.62)] });
};
/** The ticket hangs from its hole, which is the origin. print: colour of the border and of the small hanger on it. */
PROPS.stub = (p, { w = 1.84, h = 1.08, t = 0.03, top = 0.16, color = '#f8f1dd', print = '#b3341f' }) => {
  const k = 0.135, X = w / 2, Z = h / 2, bite = (x, z, a) => Array.from({ length: 9 }, (_, i) => { const q = rad(a - i * 11.25); return [x + k * Math.cos(q), z + k * Math.sin(q)]; }), up = Z - top;      // corners bitten off, as on an entrance ticket
  const plan = [...bite(-X, -Z, 90), ...bite(X, -Z, 180), ...bite(X, Z, 270), ...bite(-X, Z, 360)], b = new Build(), hold = p.group('ticket');
  b.add(prism(plan.map(([x, z]) => [x, z - up]), t, { b: 0.006, nb: 2, holes: [circle(0.055, 28)], y: -t / 2 }), 0, 'paper'); p.mesh(b, { color }, hold);
  p.decal(w, h, (c, W, H) => {
    const u = W / w, f = (m, lw) => { const a = m * u, r = (k + 0.012) * u; c.lineWidth = lw * u; c.beginPath(); c.moveTo(a + r, a); c.lineTo(W - a - r, a); c.arc(W - a, a, r, Math.PI, Math.PI / 2, true); c.lineTo(W - a, H - a - r); c.arc(W - a, H - a, r, -Math.PI / 2, -Math.PI, true); c.lineTo(a + r, H - a); c.arc(a, H - a, r, 0, -Math.PI / 2, true); c.lineTo(a, a + r); c.arc(a, a, r, Math.PI / 2, 0, true); c.closePath(); c.stroke(); };
    c.strokeStyle = c.fillStyle = print; c.lineJoin = c.lineCap = 'round'; f(0.055, 0.026); f(0.098, 0.009);
    c.setLineDash([0.001, 0.052 * u]); c.lineWidth = 0.022 * u; for (const x of [0.36, w - 0.36]) { c.beginPath(); c.moveTo(x * u, 0.17 * u); c.lineTo(x * u, H - 0.15 * u); c.stroke(); } c.setLineDash([]);
    const x = W / 2, y = 0.66 * u, q = 0.40 * u; c.lineWidth = 0.046 * u; c.beginPath(); c.moveTo(x - 0.075 * u, y - 0.205 * u); c.arc(x, y - 0.205 * u, 0.075 * u, Math.PI, Math.PI * 2.42); c.quadraticCurveTo(x, y - 0.115 * u, x, y - 0.075 * u); c.stroke();      // a coat hanger with nothing on it
    c.beginPath(); c.moveTo(x, y - 0.075 * u); c.lineTo(x + q, y + 0.115 * u); c.quadraticCurveTo(x + q * 1.13, y + 0.185 * u, x + q * 0.97, y + 0.19 * u); c.lineTo(x - q * 0.97, y + 0.19 * u); c.quadraticCurveTo(x - q * 1.13, y + 0.185 * u, x - q, y + 0.115 * u); c.closePath(); c.stroke();
  }, { pos: [0, t / 2 + 0.0015, up], res: 900, parent: hold, finish: 3 });
};
PROPS.loop = (p, { from, over, r = 0.19, color = '#efe3c6' }) => {      // from the hole of the ticket up round the arm of the hook, and back down behind the ticket
  const [x, y, z] = from, [X, Y, Z] = over, n = 9, b = new Build(), ring = Array.from({ length: n }, (_, i) => { const a = Math.PI * (1 - i / (n - 1)); return [X + r * Math.cos(a), Y + 0.02 * Math.cos(a), Z - r * Math.sin(a)]; });
  twine(b, smooth([[x, y + 0.035, z + 0.022], [x - 0.035, y + 0.055, z - 0.05], [x - 0.12, y + 0.03, z - 0.27], ...ring, [x + 0.12, y - 0.03, z - 0.27], [x + 0.035, y - 0.055, z - 0.05], [x, y - 0.035, z + 0.022]], 150)); p.mesh(b, { color, tones: c => [c, shade(c, -0.24)] });
};
const hook = s => {
  const st = stage(s, { quality: 'still', light: { az: -124, el: 43, key: 0.68, soft: 0.2 } }), hole = [0, 0.86, 0.86];
  st.add('coathook'); st.add('loop', { from: hole, over: [0, 0.86, 0.30] }); st.add('stub', { pos: hole }).part('ticket').rotation.set(0, rad(-3.5), rad(-15), 'ZYX');
  facing(st, { yaw: 30, pitch: 5, dist: 8.05, at: [0, 0.4, 0.645], fov: 22 });
};

// ------------------------------------------------------------------ cover-collar
/** Half of the coat is drawn (u to the right of the middle) and mirrored. The light comes from the upper left: planes that face it are lighter, and every shadow has a hard edge. */
const collar = s => {
  const g = svg('svg', { viewBox: '0 0 2000 800', width: 2000, height: 800 }, s.world), defs = svg('defs', {}, g); Object.assign(g.style, { position: 'absolute', left: 0, top: 0 });
  const DEEP = '#16309c', put = (d, fill, side = 1, o = {}, to = g) => svg('path', { d, fill, transform: `translate(1000,0) scale(${side},1)`, ...o }, to), both = (d, fill, o) => [1, -1].forEach(q => put(d, fill, q, o));
  const BODY = 'M0,70 C200,70 330,120 430,214 C520,276 640,306 726,372 C782,430 800,560 806,800 L0,800 Z', LINE = 'M0,232 C232,232 366,392 392,520 C398,612 384,706 362,800 L0,800 Z';
  const LEAF = 'M0,40 C196,40 346,96 432,200 C482,266 530,324 600,392 L508,456 L392,520 C366,392 232,232 0,232 Z', LAPEL = 'M392,520 L508,456 L676,462 C650,596 566,716 498,800 L362,800 C384,706 398,612 392,520 Z';
  svg('rect', { x: 0, y: 0, width: 2000, height: 800, fill: HUE.yellow }, g);
  for (const q of [1, -1]) svg('path', { d: BODY, fill: '#dfa516', transform: `translate(1044,40) scale(${q},1)` }, g);      // the shadow of the coat on the table
  both(BODY, HUE.ink); put('M556,300 C640,326 700,352 740,390 C770,440 782,560 788,800 L760,800 C752,600 730,470 690,424 C650,372 600,330 556,300 Z', '#2f343e', -1);
  const lit = svg('clipPath', { id: 'collar-lining' }, defs); for (const q of [1, -1]) svg('path', { d: LINE, transform: `translate(1000,0) scale(${q},1)` }, lit);
  both(LINE, DEEP); const inside = svg('g', { 'clip-path': 'url(#collar-lining)' }, g); for (const q of [1, -1]) svg('path', { d: LINE, fill: HUE.blue, transform: `translate(1038,56) scale(${q},1)` }, inside);
  put(LAPEL, '#454b58', -1); put(LAPEL, '#262a33', 1);
  const leaf = svg('clipPath', { id: 'collar-leaf' }, defs); for (const q of [1, -1]) svg('path', { d: LEAF, transform: `translate(1000,0) scale(${q},1)` }, leaf);      // the collar bends round the neck, so the light falls on it in three steps
  const band = svg('g', { 'clip-path': 'url(#collar-leaf)' }, g); for (const [d, c] of [['M300,0 H1700 V600 H300 Z', '#4a505e'], ['M300,0 H872 L798,300 L700,600 H300 Z', '#646c7c'], ['M1142,0 H1700 V600 H1290 L1204,300 Z', '#323741']]) svg('path', { d, fill: c }, band);
  // the seams a tailor runs along the edges
  const seam = (d, side, c) => svg('path', { d, fill: 'none', stroke: c, 'stroke-width': 4, 'stroke-dasharray': '17 11', 'stroke-linecap': 'round', transform: `translate(1000,0) scale(${side},1)` }, g);
  for (const [q, a, b] of [[-1, '#929aaa', '#747c8c'], [1, '#626979', '#4a505d']]) { seam('M0,62 C188,62 330,114 414,214 C462,278 508,332 566,388 L508,430', q, a); seam('M534,482 L648,486 C622,600 546,706 470,800', q, b); }
  svg('path', { d: 'M640,492 L580,514', stroke: '#23272f', 'stroke-width': 8, 'stroke-linecap': 'round', transform: 'translate(1000,0) scale(-1,1)' }, g);      // buttonhole on one side, button on the other
  const disc = (x, y, r, fill) => svg('circle', { cx: 1000 + x, cy: y, r, fill }, g), B = [660, 700]; disc(B[0] + 11, B[1] + 13, 36, '#050608'); disc(...B, 36, '#5b6271'); disc(...B, 25, '#4a505e'); for (const [a, b] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) disc(B[0] + a, B[1] + b, 5, HUE.ink);
  // the name tape: blank
  const tape = svg('g', { transform: 'translate(1000,462) rotate(-2.2)' }, g), W = 548, H = 148; svg('rect', { x: -W / 2 + 18, y: -H / 2 + 20, width: W, height: H, fill: DEEP }, tape); svg('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#fffdf6' }, tape);
  for (const y of [-H / 2 + 13, H / 2 - 13]) svg('line', { x1: -W / 2, x2: W / 2, y1: y, y2: y, stroke: '#d9d4c4', 'stroke-width': 4 }, tape);
  for (const q of [-1, 1]) for (let i = 0; i < 7; i++) svg('line', { x1: q * (W / 2 - 26), x2: q * (W / 2 + 9), y1: -H / 2 + 14 + i * 20, y2: -H / 2 + 14 + i * 20 + q * 3, stroke: HUE.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, tape);
};

// ------------------------------------------------------------------ cover-rope
const BRASS = '#eab53f', bez = ([a, b, c, d], n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = 1 - t; return [0, 1].map(k => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t * t * t * d[k]); });
/** A twisted rope along a curve: its strands cross it as a spiral seen from the side, and bulge a little at the edge. */
const rope = (g, curve, w, c) => {
  const raw = bez(curve, 400), L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const len = L.at(-1), pitch = 58, lean = pitch * 1.5;
  const at = s => { s = Math.max(0, Math.min(len - 0.01, s)); let i = 1; while (L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1]), a = raw[i - 1], b = raw[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, -(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const pt = (s, o) => { const [x, y, nx, ny] = at(s); return [x + nx * o, y + ny * o]; }, r = w / 2, edge = (q, shift) => { const out = []; for (let s = 0; s <= len; s += 5) out.push(pt(s, q * (r - 5 + 6.5 * Math.abs(Math.sin(Math.PI * (s - shift) / pitch))))); return out; };
  const A = edge(1, 0), B = edge(-1, lean), body = [...A, ...[...B].reverse()]; body.closed = true;
  g.mask([body]).felt([body], c, { gap: 27, a: 20, slop: 6 }); for (const o of [r - 10, 10 - r]) g.pen([Array.from({ length: Math.floor(len / 8) }, (_, i) => pt(i * 8, o))], 18, { c, kind: 'felt', taper: [0, 0], rough: 0.4, seed: 7 });      // once along each edge, so that no white is left inside the outline
  g.pen([A], 8, { taper: [0, 0] }).pen([B], 8, { taper: [0, 0] });
  for (let s = -lean; s < len; s += pitch) {
    const S = []; for (let k = 0; k <= 14; k++) { const t = k / 14, q = s + lean * t; if (q >= 0 && q <= len) S.push(pt(q, r * 0.93 * Math.cos(Math.PI * t))); } if (S.length > 3) g.pen([S], 6, { taper: [0.4, 0.4], rough: 0.6 });
    for (const [d, a, b] of [[0.36, 0.30, 0.62], [0.66, 0.40, 0.74]]) { const F = []; for (let k = 0; k <= 6; k++) { const t = a + (b - a) * k / 6, q = s + pitch * d + lean * t; if (q >= 0 && q <= len) F.push(pt(q, r * 0.93 * Math.cos(Math.PI * t))); } if (F.length > 3) g.pen([F], 3.2, { taper: [0.8, 1.6], rough: 0.6 }); }
  }
};
const queue = marker(b => {
  const box = (x, y, w, h, r) => `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`;
  const part = (d, o = {}) => b.add(0, 0, g => { g.mask(d, { c: 'white' }).felt(d, BRASS, { gap: 24, a: -74, ...o }).pen(d, 8.5); });
  for (const [q, c] of [[-1, 'blue'], [1, 'red']]) {
    b.add(0, 0, g => rope(g, [[1000 + q * 112, 308], [1000 + q * 244, 650], [1000 + q * 600, 830], [1000 + q * 1110, 440]], 82, c));
    b.add(1000 + q * 100, 276, { r: q * -22 }, g => { const d = 'M-36,-22 L36,-22 L46,60 L-46,60 Z'; g.mask(d, { c: 'white' }).felt(d, BRASS, { gap: 22, a: -70 }).pen(d, 8).pen('M-42,34 L42,34', 6); g.pen(`M0,-24 C0,-44 ${-4 * q},-54 ${-18 * q},-58`, 15, { taper: [0, 0] }); });      // the cap at the end of the rope
  }
  part('M812,746 C812,698 884,680 958,666 L1042,666 C1116,680 1188,698 1188,746 Z', { a: -12 }); part(box(792, 742, 416, 30, 12), { a: -6, gap: 20 });
  part('M962,308 L1038,308 L1040,668 L960,668 Z'); part(box(944, 296, 112, 26, 10), { gap: 20 }); part(box(916, 194, 168, 104, 20)); part(box(948, 172, 104, 24, 9), { gap: 20 });
  part('M930,108 A70,70 0 1 1 1070,108 A70,70 0 1 1 930,108 Z');
  b.add(0, 0, g => { g.pen('M965,80 C974,66 987,58 1004,56', 13, { c: 'white' }).pen('M984,334 L984,640', 13, { c: 'white', taper: [0.3, 0.3] }).pen('M940,220 L940,270', 12, { c: 'white', taper: [0.3, 0.3] })
    .hatch('M1018,328 L1038,328 L1040,660 L1020,660 Z', { a: 24, gap: 17, w: 4 }).hatch('M1040,140 C1060,128 1067,108 1062,82 C1056,114 1038,138 1008,156 Z', { a: 40, gap: 12, w: 4 }).hatch('M1050,204 L1078,204 L1078,288 L1050,288 Z', { a: 24, gap: 16, w: 4 }).hatch('M1092,688 L1168,714 L1182,740 L1108,740 Z', { a: 24, gap: 17, w: 4 }); });
}, { dots: 64, drift: 0 });

export default film({ theme: 'clay', ground: { 'cover-empty-hook': '#2f6d84', 'cover-collar': HUE.yellow, 'cover-rope': '#fdfdfc' }, scenes: { 'cover-empty-hook': hook, 'cover-collar': collar, 'cover-rope': s => queue(s, s.ep) } });
