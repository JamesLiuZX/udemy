// Three covers for the article, 5 to 2, no words and no digits. The cloth is the film's in all of them, technique and ground are three, so that the choice is by look as well as by idea:
// cover-tassel is a small 3D set on the light cloth, cover-straws is drawn with a pen on a page torn out of a school pad, cover-ruler is cut paper on the same cloth in a deeper blue.
import * as THREE from 'three';
import { clamp, lerp, noise } from 'kit';
import { stage3d } from 'kit/stage3d.js';
import { PROPS } from 'kit/stage3d/props.js';
import { Build, rbox, lathe, ball, put, tiny, rad } from 'kit/stage3d/geo.js';
import { tone } from 'kit/stage3d/colour.js';
import { Group, reseed } from 'kit/looks/marker.js';
import { kitchen, shot, div, HERE } from '/episodes/learn-with-ai/world.js';
import { PEN, PAPER, ORANGE, cloth, canvas, tooth, ruler, shade } from './figures-tall.js';

const V = THREE.Vector3, soft = t => { t = clamp(t); return t * t * (3 - 2 * t); }, hump = (x, m, w) => (Math.abs(x - m) < w ? Math.cos((x - m) / w * Math.PI / 2) ** 2 : 0);

// ------------------------------------------------------------------ 1. the tassel is a measuring tape
// x to the right, y up, z towards us. The board of the cap is turned by TURN, so one of its edges looks to the front and to the right. The tape goes over that edge.
const TURN = 40, HALF = 1.45, CAP = 0.84, TOP = CAP + 0.074, WIDE = 0.56, VIEW = { az: 0, el: 27, dist: 14.04, x: 1.336, y: 0.339, z: 0, fov: 14 };
/** The way of the tape, a point every 0.04: where it is (p), which way is across it (b), which way its printed side looks (n). */
function way(length) {
  const out = [], add = (d, y, tilt) => { const a = rad(TURN), u = new V(Math.cos(a), 0, Math.sin(a)); out.push({ p: u.clone().multiplyScalar(d).setY(y), b: new V(-u.z, 0, u.x), n: u.clone().multiplyScalar(Math.sin(tilt)).setY(Math.cos(tilt)) }); };
  const edge = HALF + 0.014, r = 0.06, R = 0.3, y0 = TOP + 0.003; for (let d = -0.3; d < edge - r; d += 0.04) add(d, y0, 0); for (let i = 0; i <= 8; i++) { const t = Math.PI / 2 * i / 8; add(edge - r + r * Math.sin(t), y0 - r + r * Math.cos(t), t); }
  for (let i = 1; i < 14; i++) add(edge, lerp(y0 - r, R, i / 14), Math.PI / 2); for (let i = 0; i <= 14; i++) { const t = Math.PI / 2 * i / 14; add(edge + R - R * Math.cos(t), R - R * Math.sin(t) + 0.003, Math.PI / 2 - t); }
  // On the table: it turns to the right, then away from us, and rises twice, because nobody has pulled it straight.
  const o = out.at(-1).p, h = l => 0.003 + 0.13 * hump(l, 1.75, 0.75) + 0.19 * hump(l, 3.75, 0.9) + 0.1 * hump(l, 5.6, 0.7), head = l => rad(TURN - (TURN + 27) * soft(l / 2.5) + 17 * soft((l - 3.2) / 2.2)); let x = o.x, z = o.z;
  for (let l = 0.04; l < length; l += 0.04) { const a = head(l), k = (h(l + 0.02) - h(l - 0.02)) / 0.04, c = 1 / Math.hypot(1, k); x += Math.cos(a) * 0.04 * c; z += Math.sin(a) * 0.04 * c; out.push({ p: new V(x, h(l), z), b: new V(-Math.sin(a), 0, Math.cos(a)), n: new V(-Math.cos(a) * k * c, c, -Math.sin(a) * k * c) }); }
  return out;
}
/** A flat strip along such a way, from a to b across it, t thick, lying so far above the way. */
function strap(W, a, b, t, above = 0) {
  const pos = [], nor = [], idx = [], P = (c, k, h) => c.p.clone().addScaledVector(c.b, k).addScaledVector(c.n, h + above);
  const face = (f, N) => { const o = pos.length / 3; W.forEach((c, i) => { const m = N(c); for (const [k, h] of f) { const v = P(c, k, h); pos.push(v.x, v.y, v.z); nor.push(m.x, m.y, m.z); } if (i) { const j = o + i * 2; idx.push([j - 2, j - 1, j], [j - 1, j + 1, j]); } }); };
  face([[a, t], [b, t]], c => c.n); face([[a, 0], [b, 0]], c => c.n.clone().negate()); face([[a, 0], [a, t]], c => c.b.clone().negate()); face([[b, 0], [b, t]], c => c.b);
  const v = i => new V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), m = i => new V(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.setIndex(idx.flatMap(([i, j, k]) => (v(j).sub(v(i)).cross(v(k).sub(v(i))).dot(m(i)) < 0 ? [i, k, j] : [i, j, k]))); return g;      // winding follows the normals
}
PROPS.longTassel = function (P) {
  const black = tone('#1d2029'), yellow = tone('#f7c52b'), ink = tone('#1b1d24'), W = way(8.4), t = 0.012;
  P.mesh(new Build().add(lathe([[0, 0], [1.05, 0, 0.03], [1.065, 0.2, 0.03], [1.01, 0.235, 0.02], [0.99, 0.6, 0.2], [0.9, CAP, 0.05], [0, CAP]], { seg: 160, n: 6 }), black, 'clay')
    .add(put(rbox(HALF * 2, TOP - CAP, HALF * 2, 0.03, 4), { pos: [0, CAP, 0], rot: [0, -TURN, 0] }), black, 'clay').add(put(ball(0.15, 72), { pos: [0, TOP + 0.03, 0], scale: [1, 0.62, 1] }), black, 'clay'), {});
  const L = [0]; W.forEach((c, i) => { if (i) L.push(L[i - 1] + c.p.distanceTo(W[i - 1].p)); });
  const at = l => { let i = 1; while (i < L.length - 1 && L[i] < l) i++; const f = clamp((l - L[i - 1]) / (L[i] - L[i - 1])), a = W[i - 1], b = W[i], q = k => a[k].clone().lerp(b[k], f); return { p: q('p'), b: q('b').normalize(), n: q('n').normalize() }; };
  P.mesh(new Build().add(strap(W, -WIDE / 2, WIDE / 2, t), yellow, 'paint'), {});
  P.mesh(new Build().add(strap([at(0), at(0.05), at(0.1)], -WIDE / 2 - 0.012, WIDE / 2 + 0.012, t + 0.012, -0.002), tone('#c4c8cf'), 'metal'), {});                     // the clasp at its end
  // The marks: along the near edge, and a line right across at every tenth. No digits.
  const marks = new Build(); for (let i = 1; 0.12 + i * 0.1 < L.at(-1) - 0.05; i++) { const l = 0.12 + i * 0.1, long = i % 10 ? (i % 5 ? 0.13 : 0.21) : WIDE - 0.02, w = i % 10 ? 0.019 : 0.024; marks.add(tiny(strap([at(l - w / 2), at(l + w / 2)], WIDE / 2 - 0.006 - long, WIDE / 2 - 0.006, 0.0004, t + 0.0018)), ink, 'paint'); }
  P.mesh(marks, {});
};
/** The cloth as this camera sees it, painted point by point: sq units a square, a blue one with its corner on (0, 0). */
async function table(s, parent, { el, dist, x, y, z, fov }, sq, k = 2) {
  const im = new Image(); im.src = `${HERE}cloth/top.webp`; await im.decode(); const N = im.width, T = canvas(N, N, g => g.drawImage(im, 0, 0)).getContext('2d').getImageData(0, 0, N, N).data, e = rad(el), F = s.H / 2 / Math.tan(rad(fov) / 2), one = N / 8 / sq;
  const eye = [x, y + dist * Math.sin(e), z + dist * Math.cos(e)], c = canvas(s.W * k, s.H * k, (g, W, H) => {
    const d = g.createImageData(W, H), O = d.data; for (let j = 0; j < H; j++) for (let sub = 0; sub < 2; sub++) {
      const v = (s.H / 2 - (j + 0.25 + sub * 0.5) / k) / F, dy = -Math.sin(e) + v * Math.cos(e), dz = -Math.cos(e) - v * Math.sin(e), t = -eye[1] / dy, Z = (((eye[2] + dz * t) * one) % N + N) % N, z0 = Math.floor(Z), fz = Z - z0, r0 = z0 % N * N, r1 = (z0 + 1) % N * N;
      for (let i = 0; i < W; i++) { const X = (((eye[0] + ((i + 0.5) / k - s.W / 2) / F * t) * one) % N + N) % N, x0 = Math.floor(X), fx = X - x0, a = x0 % N, b = (x0 + 1) % N, o = (j * W + i) * 4; for (let q = 0; q < 3; q++) { const u = T[(r0 + a) * 4 + q] * (1 - fx) + T[(r0 + b) * 4 + q] * fx, w = T[(r1 + a) * 4 + q] * (1 - fx) + T[(r1 + b) * 4 + q] * fx; O[o + q] += (u * (1 - fz) + w * fz) / 2; } O[o + 3] = 255; }
    } g.putImageData(d, 0, 0);
  }); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; parent.prepend(c);
}

// ------------------------------------------------------------------ 2. four straws, by hand
// A wide tumbler, so that a straw can lean flat and be very long. All in the frame's px; y of the rim, of the water, of the foot.
const MID = 826, RIM = 470, WATER = 590, FOOT = 712, THICK = 24, FLAT = 0.16, INKY = { c: PEN, taper: [0, 0] }, wall = y => lerp(230, 194, (y - RIM) / (FOOT - RIM)), DEEP = wall(WATER) - 6;
//              x at the rim, y there, how far it goes to the right for one px down, y where it enters the water, y of the tip. The two that lean on the far side come first, the long one lies in front of them all.
const STRAWS = [[-96, 431, 0.17, 578, 300], [72, 431, -0.16, 578, 300], [-184, 462, 0.95, 591, 300], [194, 466, -1.415, 600, 100, ORANGE, '#b9470c']].map(([r, y, m, dip, tip, fill, stripe = '#2f66cf']) => ({ x: Y => MID + r + (Y - y) * m, dip, tip, fill, stripe, wide: THICK * Math.hypot(1, m) }));
const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`, arc = (x, y, r, h) => `C${pt(x - r * 0.94, y + h * 1.32)} ${pt(x + r * 0.94, y + h * 1.32)} ${pt(x + r, y)}`, bow = (y, r, h, x = MID) => `M${pt(x - r, y)} ${arc(x, y, r, h)}`;
/** A straw from its open end at a down to b, and on past it: the canvas cuts it off at the water. */
const rod = (g, a, b, { fill, stripe }) => g.add(0, 0, {}, q => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, on = (l, k) => [a[0] + ux * l - uy * k * THICK, a[1] + uy * l + ux * k * THICK], P = (l, k) => pt(...on(l, k)), to = L + 60, line = { over: 0, c: PEN, taper: [0, 0] };
  const body = k => `M${P(0, -k)} L${P(0, k)} L${P(to, k)} L${P(to, -k)} Z`; q.mask(body(1), { c: fill ? '#f2a462' : PAPER }); if (fill) q.felt(body(0.84), fill, { gap: 13, a: Math.atan2(uy, ux) * 180 / Math.PI, slop: 1.2, inset: 3 });
  for (let l = 46; l < to - 20; l += 64) q.pen(`M${P(l, -0.8)} C${P(l + 14, -0.36)} ${P(l + 30, 0.36)} ${P(l + 44, 0.8)}`, 12, { c: stripe, taper: [0, 0], rough: 0.5 });
  for (const k of [-1, 1]) q.line(...on(0, k), ...on(to, k), 11, line);
  const end = Array.from({ length: 32 }, (_, i) => { const t = i / 32 * Math.PI * 2; return on(11 * Math.sin(t), Math.cos(t)); }); q.add(0, 0, {}, o => o.mask(end, { c: PAPER }).pen(`M${end.map(e => pt(...e)).join(' L')} Z`, 8, { c: PEN, rough: 0.4 }));
});
/** The drawing in the order in which it lies: [where the ink may go, what]. The drink hides what is under it, so every straw ends where it goes in, with a round cut. */
const TUMBLER = [
  [null, g => { const layer = fn => g.add(0, 0, {}, fn);
    layer(q => [[210, 262], [199, 222], [184, 168], [164, 92]].forEach(([x, l], i) => q.line(MID + x, FOOT + 3 + i * 11, MID + x + l, FOOT + 1 + i * 11, 5.5, { c: '#8497cc', over: 5, taper: [0.4, 2.4] })));      // its shadow, quickly
    layer(q => q.pen(bow(RIM, 230, -36), 10, INKY));
    const drink = `${bow(WATER, DEEP, 30)} L${pt(MID + 187, FOOT - 27)} ${arc(MID, FOOT - 27, -187, 29)} Z`, top = `${bow(WATER, DEEP, -30)} ${arc(MID, WATER, -DEEP, 30)} Z`;
    layer(q => q.mask(drink, { c: '#bdd6f8' }).felt(`${bow(WATER + 12, DEEP - 10, 30)} L${pt(MID + 180, FOOT - 42)} ${arc(MID, FOOT - 42, -180, 28)} Z`, '#7fadec', { gap: 23, a: -7, alpha: 0.42, slop: 3 })); layer(q => q.mask(top, { c: '#dbe9fc' }));
    layer(q => q.pen(bow(WATER, DEEP + 2, -30), 6, INKY).pen(bow(WATER, DEEP + 2, 30), 9, INKY)); }],
  ...STRAWS.flatMap(({ x, dip, tip, fill, stripe, wide }) => [
    [c => { c.rect(0, -50, 2000, dip + 50); c.moveTo(x(dip) + wide, dip); c.ellipse(x(dip), dip, wide, wide * FLAT, 0, 0, Math.PI); }, g => rod(g, [x(tip), tip], [x(dip), dip], { fill, stripe })],
    [null, g => g.pen(bow(dip, wide, wide * FLAT * 1.02, x(dip)), 7, INKY)]]),
  [null, g => { const layer = fn => g.add(0, 0, {}, fn);
    layer(q => q.pen(bow(FOOT - 27, 189, 29), 7, INKY).pen(`M${pt(MID - 188, RIM + 58)} L${pt(MID - 168, FOOT - 60)}`, 11, { c: PEN }).pen(`M${pt(MID - 160, RIM + 80)} L${pt(MID - 149, RIM + 152)}`, 8, { c: PEN }));
    layer(q => q.pen(`M${pt(MID - 229, RIM + 9)} L${pt(MID - 194, FOOT)} C${pt(MID - 183, FOOT + 43)} ${pt(MID + 183, FOOT + 43)} ${pt(MID + 194, FOOT)} L${pt(MID + 229, RIM + 9)}`, 15, INKY).pen(bow(RIM, 230, 36), 13, INKY)); }]];
/** A page torn out of a squared school pad: pale squares of q px, and a row of torn holes down its left side. */
function leaf(parent, { x, y, w, h, q = 44 }) {
  const k = 2, m = 20, off = (i, s, a) => (noise(i * 1.7, s) - 0.5) * 2 * a, e = canvas((w + m) * k, h * k, g => {
    g.scale(k, k); g.translate(m, 0); g.fillStyle = PAPER; g.beginPath(); g.moveTo(w, -9); g.lineTo(w, h + 9); for (let i = Math.ceil(h / 6); i >= -1; i--) g.lineTo(off(i, 3, 2.2), i * 6); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,108,200,.24)'; for (let X = 62; X < w; X += q) g.fillRect(X, 0, 1.7, h); for (let Y = q / 2; Y < h; Y += q) g.fillRect(-m, Y, w + m, 1.7); g.save(); g.scale(0.5, 0.5); g.fillStyle = g.createPattern(tooth(), 'repeat'); g.fillRect(-2 * m, 0, 2 * (w + m), 2 * h); g.restore();
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let i = 0; i * q < h; i++) { const Y = (i + 1) * q; g.beginPath(); g.arc(30, Y, 11, 0, 7); g.fill(); g.beginPath(); g.moveTo(-9, Y - 4 + off(i, 5, 5)); g.lineTo(9, Y - 6 + off(i, 6, 3)); g.lineTo(27, Y - 8); g.lineTo(27, Y + 8); g.lineTo(12, Y + 5 + off(i, 7, 3)); g.lineTo(-9, Y + 6 + off(i, 8, 5)); g.closePath(); g.fill(); }
  }); e.style.cssText = `position:absolute;left:${x - m}px;top:${y}px;width:${w + m}px;height:${h}px;filter:${shade(1.5)}`; parent.appendChild(e); return e;
}

// ------------------------------------------------------------------ 3. paper
/** A strip of paper from above, with a height z(x) over the table. The light comes from the left: where the paper rises it is brighter, where it falls it is darker, and its shadow moves away. */
function strip(parent, { x, y, w, h, c, seed, z = () => 0 }) {
  const k = 2, m = 70, e = canvas((w + 2 * m) * k, (h + 2 * m) * k, g => {
    g.scale(k, k); g.translate(m, m); const j = (i, q, a) => (noise(i * 3.1 + q, seed * 5.7 + q) - 0.5) * 2 * a, n = Math.max(3, Math.round(w / 210)), shape = (dx = () => 0, dy = () => 0) => { g.beginPath(); for (let i = 0; i <= n * 8; i++) { const X = w * i / n / 8, a = i / 8, f = a - Math.floor(a), J = q => lerp(j(Math.floor(a), q, 1.6), j(Math.floor(a) + 1, q, 1.6), f); g.lineTo(X + dx(X), J(1) + dy(X)); } for (let i = n * 8; i >= 0; i--) { const X = w * i / n / 8, a = i / 8, f = a - Math.floor(a), J = q => lerp(j(Math.floor(a), q, 1.6), j(Math.floor(a) + 1, q, 1.6), f); g.lineTo(X + dx(X) + (i === n * 8 ? 2.4 : 0), h + J(3) + dy(X)); } g.closePath(); };
    for (const [a, b, r, o] of [[0.5, 0.6, 1.5, 0.42], [2.5, 4, 4, 0.24], [6.5, 10, 9, 0.24]]) { g.filter = `blur(${r * k}px)`; g.fillStyle = `rgba(26,40,74,${o})`; shape(X => a + 0.62 * z(X), X => b + 0.95 * z(X)); g.fill(); } g.filter = 'none';
    shape(); g.fillStyle = c; g.fill(); g.save(); g.clip(); for (let X = 0; X < w; X += 2) { const s = (z(X + 1) - z(X - 1)) / 2; g.fillStyle = s > 0 ? `rgba(255,255,255,${Math.min(0.5, s * 1.6).toFixed(3)})` : `rgba(64,44,30,${Math.min(0.3, -s * 1.15).toFixed(3)})`; g.fillRect(X, -4, 2.05, h + 8); }
    g.fillStyle = g.createPattern(tooth(), 'repeat'); g.save(); g.scale(0.5, 0.5); g.fillRect(0, -8, w * 2, h * 2 + 16); g.restore(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke(); g.strokeStyle = 'rgba(26,40,74,.16)'; g.beginPath(); g.moveTo(0, h - 0.6); g.lineTo(w, h - 0.6); g.stroke(); g.restore();
  }); e.style.cssText = `position:absolute;left:${x - m}px;top:${y - m}px;width:${w + 2 * m}px;height:${h + 2 * m}px`; parent.appendChild(e); return e;
}

export default kitchen({ voiceLabel: false, scenes: {
  'cover-tassel'(s) {
    const A = shot(s, 0, null, 'bare'); s.load(table(s, A, VIEW, 0.62)); const st = stage3d(s, { quality: 'still', bg: 'transparent', light: { az: -52, el: 48, key: 0.82, soft: 0.26, rim: 0.34 } }); st.add('longTassel'); st.camera.set(VIEW);
  },
  'cover-straws'(s) {
    const A = cloth(s, 150, -50, -100), k = 2, host = div('position:absolute;inset:0;transform:rotate(-2deg)', A); leaf(host, { x: 226, y: -90, w: 1580, h: 980 });
    reseed(7); const ink = canvas(s.W * k, s.H * k, (c, W, H) => { for (const [where, draw] of TUMBLER) { const g = new Group(null); draw(g); c.save(); if (where) { c.setTransform(k, 0, 0, k, 0, 0); c.beginPath(); where(c); c.clip(); } g.paint({ c, W, H, k: 0 }, 0, [k, 0, 0, k, 0, 0]); c.restore(); } }); ink.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:multiply'; host.appendChild(ink);
  },
  'cover-ruler'(s) {
    const A = cloth(s, 150, -60, -110); div('position:absolute;inset:0;background:#668ddd;mix-blend-mode:multiply', A);      // the same cloth, dyed: white paper disappears on white squares
    const g = div('position:absolute;left:236px;top:116px;width:10px;height:10px;transform-origin:0 0;transform:rotate(-7deg)', A), H = 106, step = 130, bent = (w, up) => x => 2.6 * hump(x, w * 0.4, w * 0.46) + up * soft((x - w + 130) / 130) ** 1.4;      // nearly flat, the end lifted a little
    [[520, 2, 17], [410, 5, 11], [465, 8, 20]].forEach(([w, seed, up], i) => strip(g, { x: [0, 3, -3][i], y: i * step, w, h: H, c: PAPER, seed, z: bent(w, up) }));
    ruler(g, { x: -48, y: 3 * step + H + 27, l: 1190, w: 128, zero: 48, step: 18.2, n: 59, long: i => (i % 10 ? (i % 5 ? 21 : 33) : 48), seed: 11, hole: 42 });
    strip(g, { x: 0, y: 3 * step, w: 1980, h: H, c: ORANGE, seed: 12, z: x => 8 * hump(x, 900, 330) + 20 * hump(x, 1800, 400) });
  },
} });
