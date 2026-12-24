// Three covers for the article, 5 to 2. One drawn object each, no words. Three techniques, so that the look can be chosen too:
// cover-thumb is painted clay in 3D, cover-vane is drawn on a board with a marker, cover-dog is cut from three flat colours.
import * as THREE from 'three';
import { svg } from 'kit';
import { film, stage } from 'kit/film.js';
import { film as marker } from 'kit/looks/marker.js';
import { PROPS } from 'kit/stage3d/props.js';
import { Build, prism, lathe, rrect, cyl, up } from 'kit/stage3d/geo.js';
import { tone, mix } from 'kit/stage3d/colour.js';

// ------------------------------------------------------------------ an old shop scale: two brass pans on a beam that hangs in a cast-iron foot
const ARM = 1.62, PIVOT = 1.0, POST = 0.2, TILT = 13 * Math.PI / 180, PAN = [ARM * Math.cos(TILT), PIVOT - ARM * Math.sin(TILT) + POST + 0.03];      // where the right pan carries things
PROPS.shopscale = function (P) {
  const g = P.group('body'), paint = { color: 'dark', tones: c => [c, tone('brass')] }, all = new Build(), side = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [0.25 + 1.02 * (1 - t) ** 2.3, 0.12 + 0.80 * t]; });
  all.add(prism(rrect(2.9, 1.08, 0.2), 0.14, { b: 0.045 }), 0, 'paint').add(up(prism([...side, [0.17, 0.99], [-0.17, 0.99], ...side.map(([x, y]) => [-x, y]).reverse()], 0.46, { b: 0.05 }), { pos: [0, 0, -0.23] }), 0, 'paint');
  P.mesh(all, paint, g);
  const beam = P.group('beam', [0, PIVOT, 0]), parts = new Build(), half = x => 0.07 + 0.085 * (1 - Math.abs(x / ARM) ** 1.7), xs = Array.from({ length: 25 }, (_, i) => -ARM + i * ARM / 12), bar = [...xs.map(x => [x, -half(x)]), [ARM + 0.07, 0], ...xs.map(x => [-x, half(x)]), [-ARM - 0.07, 0]];
  for (const z of [0.27, -0.36]) parts.add(up(prism(bar, 0.09, { b: 0.02 }), { pos: [0, 0, z] }), 0, 'paint');
  for (const x of [-ARM, ARM]) parts.add(cyl(0.05, 0.82, { b: 0.02 }), 1, 'metal', { rot: [90, 0, 0], pos: [x, 0, -0.41] });
  parts.add(cyl(0.14, 0.09, { b: 0.03 }), 1, 'metal', { rot: [90, 0, 0], pos: [0, 0, 0.34] }).add(up(prism([[-0.055, 0.08], [0.055, 0.08], [0.016, 0.84], [-0.016, 0.84]], 0.05, { b: 0.012 }), { pos: [0, 0, 0.355] }), 1, 'metal');
  P.mesh(parts, paint, beam); beam.rotation.z = -TILT;
  for (const s of [-1, 1]) {
    const pan = P.group(s < 0 ? 'left' : 'right', [s * ARM * Math.cos(TILT), PIVOT - s * ARM * Math.sin(TILT), 0]), dish = [[0, 0], [0.34, 0, 0.02], [0.80, 0.07, 0.12], [0.94, 0.21, 0.012], [0.912, 0.225, 0.012], [0.775, 0.10, 0.12], [0.34, 0.032, 0.05], [0, 0.03]];
    P.mesh(new Build().add(cyl(0.055, POST, { b: 0.01 }), 0, 'paint').add(lathe([[0, 0], [0.1, 0, 0.02], [0.26, 0.09, 0.05], [0.26, 0.105], [0, 0.105]], { seg: 40 }), 0, 'paint', { pos: [0, POST - 0.1, 0] }).add(lathe(dish, { seg: 110 }), 1, 'metal', { pos: [0, POST, 0] }), paint, pan);
  }
};

// ------------------------------------------------------------------ a hand in clay: round cones that melt into each other, and a skin over them. The tip of the thumb is the origin.
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cone = ([ax, ay, az], b, ra, rb) => { const bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, q = bx * bx + by * by + bz * bz; return (x, y, z) => { x -= ax; y -= ay; z -= az; const t = Math.max(0, Math.min(1, (x * bx + y * by + z * bz) / q)); x -= bx * t; y -= by * t; z -= bz * t; return Math.sqrt(x * x + y * y + z * z) - ra - (rb - ra) * t; }; };
const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
const UP = unit([0.10, 0.86, -0.50]), N = (() => { const n = unit(add([0, 0, 1], UP, -UP[2])), w = cross(UP, n), t = -15 * Math.PI / 180; return add(n.map(v => v * Math.cos(t)), w, Math.sin(t)); })(), ACROSS = cross(UP, N);      // along the thumb, out of its nail, across it
const TIP = [0, 0.46, 0.14], JOINT = add(TIP, UP, 0.84), BASE = add(JOINT, unit([0.42, 0.88, 0.05]), 1.02), HEEL = [1.36, 2.86, -0.5];
const thumb = (() => { const a = cone(TIP, JOINT, 0.505, 0.455), b = cone(JOINT, BASE, 0.43, 0.50); return (x, y, z) => { const h = ((x - TIP[0]) * N[0] + (y - TIP[1]) * N[1] + (z - TIP[2]) * N[2]) * 0.22; return melt(a(x + N[0] * h, y + N[1] * h, z + N[2] * h), b(x, y, z), 0.18); }; })();
const finger = z => { const [a, b, c, d] = [[0.10, 3.10 + (z + 0.8) * -0.06, z], [-0.86, 2.80, z - 0.02], [-0.82, 2.12, z], [-0.26, 1.88, z + 0.04]], p = cone(a, b, 0.40, 0.365), q = cone(b, c, 0.365, 0.33), r = cone(c, d, 0.33, 0.305); return (x, y, w) => melt(melt(p(x, y, w), q(x, y, w), 0.1), r(x, y, w), 0.1); };
const hand = (() => {
  const palm = [cone(BASE, HEEL, 0.56, 0.70), cone([0.58, 3.04, -1.35], [1.46, 3.12, -1.1], 0.62, 0.68), cone([1.46, 3.06, -0.98], [4.2, 4.1, -1.15], 0.68, 0.62)], F = [-0.80, -1.45, -2.08].map(finger);
  const crease = (x, y, z) => { x -= JOINT[0]; y -= JOINT[1]; z -= JOINT[2]; const out = x * N[0] + y * N[1] + z * N[2], a = (x * ACROSS[0] + y * ACROSS[1] + z * ACROSS[2]) / 0.40, s = x * UP[0] + y * UP[1] + z * UP[2] + a * a * 0.05; if (out < 0.1 || a * a > 1 || s < -0.3 || s > 0.4) return 0; let d = 0; for (const [c, h] of [[-0.10, 0.7], [0.03, 1], [0.16, 0.8]]) d += h * Math.exp(-(((s - c) / 0.032) ** 2)); return 0.024 * d * (1 - a * a); };
  return (x, y, z) => { const p = melt(melt(palm[0](x, y, z), palm[1](x, y, z), 0.5), palm[2](x, y, z), 0.4); let d = melt(thumb(x, y, z) + crease(x, y, z), p, 0.36); for (const f of F) d = Math.min(d, melt(f(x, y, z), p, 0.12)); return d; };
})();
const slope = (f, [x, y, z], e) => unit([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]);
const solid = (pos, nor, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); return g; };
/** A mesh over a distance field: one point in every cell of the grid that the surface passes through (surface nets). */
const skin = (f, lo, hi, h) => {
  const [nx, ny, nz] = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), V = new Float32Array(nx * ny * nz), id = new Int32Array(V.length).fill(-1), at = (i, j, k) => (k * ny + j) * nx + i, P = [], Q = [], I = [], S = 5;
  for (let c = 0; c < nz; c += S) for (let b = 0; b < ny; b += S) for (let a = 0; a < nx; a += S) {
    const v = f(lo[0] + (a + 2) * h, lo[1] + (b + 2) * h, lo[2] + (c + 2) * h), far = Math.abs(v) > S * h * 1.3;                                 // nothing to see in this block
    for (let k = c; k < Math.min(nz, c + S); k++) for (let j = b; j < Math.min(ny, b + S); j++) for (let i = a; i < Math.min(nx, a + S); i++) V[at(i, j, k)] = far ? v : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map(q => V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let inside = 0; for (const v of c) inside += v < 0; if (inside === 0 || inside === 8) continue;
    let p = [0, 0, 0], n = 0; for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); p[0] += (a & 1) + ((b & 1) - (a & 1)) * t; p[1] += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; p[2] += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    p = [lo[0] + (i + p[0] / n) * h, lo[1] + (j + p[1] / n) * h, lo[2] + (k + p[2] / n) * h]; p = add(p, slope(f, p, h / 2), -f(...p)); id[at(i, j, k)] = P.length / 3; P.push(...p); Q.push(...slope(f, p, h * 0.7));
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const v = V[at(i, j, k)] < 0;
    for (const [o, a, b] of [[at(i + 1, j, k), [0, 1, 0], [0, 0, 1]], [at(i, j + 1, k), [0, 0, 1], [1, 0, 0]], [at(i, j, k + 1), [1, 0, 0], [0, 1, 0]]]) if (V[o] < 0 !== v) {
      const q = (s, t) => id[at(i - a[0] * s - b[0] * t, j - a[1] * s - b[1] * t, k - a[2] * s - b[2] * t)], [w, x, y, z] = [q(1, 1), q(0, 1), q(0, 0), q(1, 0)]; if (Math.min(w, x, y, z) >= 0) I.push(...(v ? [w, x, y, w, y, z] : [w, y, x, w, z, y])); } }
  return solid(P, Q, I);
};
/** The nail: a thin plate that follows the thumb and sinks into it at its edge. */
const nail = (wide = 0.35, long = 0.39, R = 18, S = 72) => {
  const P = [], I = [], pow = v => Math.sign(v) * Math.abs(v) ** 0.78;
  for (let r = 0; r <= R; r++) for (let a = 0; a < S; a++) { const q = r / R, w = a / S * Math.PI * 2; let p = add(add(add(TIP, UP, 0.07 + long * q * pow(Math.sin(w))), ACROSS, wide * q * pow(Math.cos(w))), N, 1.1); for (let i = 0; i < 40; i++) p = add(p, N, -0.8 * thumb(...p)); P.push(...add(p, N, 0.036 * Math.sqrt(1 - q ** 5) - 0.008)); }
  for (let r = 0; r < R; r++) for (let a = 0; a < S; a++) { const b = (a + 1) % S, o = r * S; I.push(o + a, o + S + a, o + S + b, o + a, o + S + b, o + b); }
  const g = solid(P, null, I); g.computeVertexNormals(); g.low = false; return g;
};
PROPS.thumb = function (P) { const f = skin(hand, [-1.5, -0.2, -2.6], [4.0, 4.6, 0.9], 0.028); f.low = () => skin(hand, [-1.5, -0.2, -2.6], [4.0, 4.6, 0.9], 0.13); P.mesh(new Build().add(f, 0, 'clay').add(nail(), 1, 'paint'), { color: 'c2', tones: c => [c, mix(c, '#ffffff', 0.54)] }); };

// ------------------------------------------------------------------ the weathercock, with its beak to the left. Origin: where its feet stand on the arrow.
const COCK = 'M-236,-316 C-218,-332 -204,-338 -194,-344 C-210,-372 -190,-396 -168,-380 C-172,-414 -138,-420 -130,-390 C-122,-418 -90,-412 -96,-378 C-78,-392 -62,-372 -78,-348 C-66,-302 -48,-258 4,-236 C44,-220 84,-226 108,-256 C126,-336 186,-404 276,-408 C236,-380 218,-350 212,-318 C244,-358 294,-374 338,-352 C294,-338 266,-308 252,-276 C288,-302 334,-302 362,-272 C316,-270 280,-246 258,-214 C292,-226 326,-218 342,-192 C300,-196 258,-180 228,-150 C196,-110 150,-80 98,-66 L72,0 L30,0 L34,-58 C-44,-64 -112,-90 -152,-140 C-186,-182 -196,-226 -188,-262 C-210,-248 -230,-264 -222,-292 C-219,-300 -214,-304 -208,-306 Z';
const vane = marker(b => {
  b.cam(0, { x: 880, y: 400, z: 1, r: 0 }, 0); const roof = x => 590 + Math.abs(x - 1000) * 0.235, both = f => [-1, 1].forEach(f);
  b.add().felt('M990,-30 C1170,-30 1290,96 1290,262 C1290,428 1160,540 990,540 C820,540 696,424 696,262 C696,96 812,-30 990,-30 Z', 'hl', { gap: 62, a: -34, slop: 10 });
  const house = b.add(); house.solid(`M-200,${roof(-200)} L1000,590 L2200,${roof(2200)} L2200,960 L-200,960 Z`, 12).solid('M944,860 L944,734 C944,696 968,676 1000,676 C1032,676 1056,696 1056,734 L1056,860 Z', 11).pen('M1000,680 L1000,860', 8).pen('M946,748 L1054,748', 8);
  const board = `M-200,${roof(-200)} L1000,590 L2200,${roof(2200)} L2200,${roof(2200) + 36} L1000,628 L-200,${roof(-200) + 36} Z`; b.add().solid(board, 12).felt(board, 'ink', { gap: 24, a: 58, slop: 4 });
  const pole = b.add(1000, 392); pole.solid('M-34,214 L-20,168 L20,168 L34,214 Z', 11).solid('M-8,6 L8,6 L8,172 L-8,172 Z', 10, { fill: 'ink' }).pen('M-104,92 L104,92', 13).pen('M-46,68 L46,116', 13); both(s => pole.dot(112 * s, 92, 15).dot(54 * s, 92 + 29 * s, 13)); pole.dot(0, 92, 19);
  const cock = b.add(1000, 392, { k: 0.85 }); cock.solid('M-404,6 L-306,-42 L-306,-10 L236,-10 L262,-46 L344,-46 L312,6 L344,58 L262,58 L236,22 L-306,22 L-306,54 Z', 12, { fill: 'ink' });
  cock.add().solid(COCK, 13, { fill: 'ink' }); const line = cock.add(); line.dot(-176, -322, 13, 'white').pen('M-96,-196 C-60,-128 30,-108 108,-150 C84,-150 66,-160 54,-176', 10, { c: 'white' }).pen('M-62,-198 C-34,-160 4,-150 40,-158', 8, { c: 'white' });
  for (const d of ['M150,-226 C166,-292 198,-346 236,-376', 'M178,-204 C206,-262 244,-312 288,-336', 'M196,-178 C230,-222 270,-258 314,-272', 'M196,-150 C230,-178 262,-198 300,-202']) line.pen(d, 8, { c: 'white' });
  const wind = b.add(-200, 0); wind.pen('M598,540 C650,462 726,360 838,276 C872,250 908,268 898,300 C890,322 862,316 866,294', 12, { taper: [2, 0.6] }).pen('M614,566 C668,520 722,470 782,434', 12, { taper: [2, 2] }).pen('M618,596 C688,564 752,546 812,540 C852,536 866,570 840,584 C822,592 808,576 820,562', 12, { taper: [2, 0.6] });
  const man = b.add(308, roof(308) + 2); man.pen('M-13,-68 C-17,-46 -19,-26 -20,-8', 10).pen('M11,-68 C15,-46 18,-26 20,-8', 10).pen('M-24,-4 L4,-4', 12).pen('M16,-4 L44,-4', 12);
  man.add().solid('M-22,-132 C-40,-120 -40,-86 -32,-62 C-14,-54 12,-54 28,-62 C36,-88 32,-120 18,-132 C6,-138 -12,-138 -22,-132 Z', 8).felt('M-22,-132 C-40,-120 -40,-86 -32,-62 C-14,-54 12,-54 28,-62 C36,-88 32,-120 18,-132 C6,-138 -12,-138 -22,-132 Z', 'red', { gap: 14, slop: 2 });
  man.add().solid('M-26,-170 C-28,-194 -8,-208 14,-206 C30,-204 38,-194 40,-184 C54,-184 62,-176 60,-166 C58,-156 48,-152 38,-154 C32,-140 18,-134 4,-134 C-14,-136 -26,-150 -26,-170 Z', 8).pen('M-28,-176 C-34,-202 -10,-220 12,-214 C22,-212 30,-206 32,-200', 13).pen('M20,-182 C24,-187 30,-187 34,-182', 5).dot(64, -168, 5);
  man.add().pen('M-10,-118 C6,-92 26,-92 40,-112 L52,-140', 14, { c: 'red' });
}, { dots: 0, drift: 0 });

// ------------------------------------------------------------------ the dog from the back window of a car
const HEAD = 'M-82,-14 C-84,-66 -40,-98 12,-92 C48,-88 74,-70 92,-48 C132,-40 176,-34 214,-26 C242,-20 252,4 240,24 C230,42 206,44 180,46 C140,50 108,62 78,74 C30,90 -30,84 -58,52 C-74,34 -81,10 -82,-14 Z';
const EAR = 'M-34,-62 C-4,-70 24,-46 22,-6 C20,38 2,92 -36,102 C-74,108 -94,70 -88,26 C-84,-10 -64,-50 -34,-62 Z';

const pics = film({ theme: 'clay', ground: { 'cover-thumb': 'lilac', 'cover-dog': '#f6f5f1' }, scenes: {
  'cover-thumb'(s) {
    const st = stage(s, { quality: 'still' }); st.add('shopscale'); st.add('thumb', { pos: [PAN[0] + 0.04, PAN[1] - 0.02, 0.02], size: 0.72 });
    st.camera.shot('front', 0, { az: 5, el: 12, on: [[-2.5, 0.0, 0.5], [2.5, 1.79, -0.5]], region: { x: 262, y: 300, w: 1140, h: 440 }, pad: 0 });
  },
  'cover-dog'(s) {
    const RED = '#e4502a', INK = '#14161a', PALE = '#f6f5f1', g = svg('svg', { width: 2000, height: 800 }, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0 });
    const put = (d, fill, o = {}, at = g) => svg('path', { d, fill, ...o }, at), [X, Y] = [1160, 268], swing = (r, a, b) => { const q = v => [X + r * Math.cos(v * Math.PI / 180), Y + r * Math.sin(v * Math.PI / 180)]; put(`M${q(a)} A${r},${r} 0 0 1 ${q(b)}`, 'none', { stroke: RED, 'stroke-width': 18, 'stroke-linecap': 'round' }); };
    put('M362,0 L1638,0 L1860,562 C1880,610 1924,636 2000,642 L2000,800 L0,800 L0,642 C76,636 120,610 140,562 Z', RED);
    put('M524,92 L1476,92 C1530,92 1562,112 1583,164 L1744,560 C1770,628 1734,684 1662,684 L338,684 C266,684 230,628 256,560 L417,164 C438,112 470,92 524,92 Z', PALE); for (const x of [-40, 1870]) svg('rect', { x, y: 694, width: 170, height: 62, rx: 20, fill: PALE }, g);
    put('M606,520 C540,500 508,444 524,372', 'none', { stroke: INK, 'stroke-width': 30, 'stroke-linecap': 'round' });
    put('M596,504 C604,444 680,414 776,420 C880,428 962,446 1026,440 C1070,434 1092,424 1098,404 L1212,404 C1216,428 1244,450 1254,494 C1264,540 1258,582 1242,608 C1278,616 1334,620 1362,632 C1392,646 1388,684 1356,684 L1104,684 C1072,684 1066,658 1036,654 L888,654 C862,654 858,684 830,684 L672,684 C612,684 576,632 582,574 C584,546 590,526 596,504 Z', INK);
    put('M852,626 C856,560 808,508 738,508', 'none', { stroke: PALE, 'stroke-width': 9, 'stroke-linecap': 'round' });
    put(`M${X - 20},330 h40 v80 h-40 Z`, INK); put('M1090,392 L1220,392 C1234,392 1240,400 1240,411 C1240,422 1234,430 1220,430 L1090,430 C1076,430 1070,422 1070,411 C1070,400 1076,392 1090,392 Z', RED, { stroke: PALE, 'stroke-width': 9, 'paint-order': 'stroke' });
    const h = svg('g', { transform: `translate(${X},${Y}) rotate(12) scale(1.16)` }, g); put(HEAD, INK, {}, h); put(EAR, INK, { stroke: PALE, 'stroke-width': 9, 'paint-order': 'stroke' }, h);
    svg('circle', { cx: 74, cy: -34, r: 15, fill: PALE }, h); svg('circle', { cx: 78, cy: -31, r: 8, fill: INK }, h); put('M226,22 C196,34 168,30 148,14', 'none', { stroke: PALE, 'stroke-width': 8, 'stroke-linecap': 'round' }, h);
    swing(322, -27, -8); swing(376, -23, -11); swing(322, 34, 53); swing(376, 38, 50);
  },
} });
pics.scenes['cover-vane'] = vane;                                                              // the marker film needs the episode as well as the scene, and film() passes only the scene
export default pics;
