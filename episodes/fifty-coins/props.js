// The objects of this film, made for kit/stage3d.js. Importing this file adds them to the stage: st.add('coins'), st.add('jar'), st.add('field') ...
// One unit is a coin and a quarter. Coin i carries number i, except coin 0, which carries number 50.
import * as THREE from 'three';
import { PROPS, KINDS } from 'kit/stage3d/props.js';
import { Build, lathe, prism, rbox, cyl, ball, tube, put, up, tiny, relief, canvasTex, rrect, TAU, rad } from 'kit/stage3d/geo.js';
import { tone, shade, mix } from 'kit/stage3d/colour.js';
import { clamp, lerp, noise, ease } from 'kit';

export const R = 0.40, H = 0.10, num = i => (i === 0 ? 50 : i);
const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, UP = new V(0, 1, 0), PI = Math.PI;

// ------------------------------------------------------------------ coins
/** Heads: a plain profile, looking right, with a band in the hair and an ear, as on a real coin. */
function head(x, W) {
  const p = (a, b) => [a * W, b * W], go = (...q) => { const v = []; for (let i = 0; i < q.length; i += 2) v.push(...p(q[i], q[i + 1])); x.bezierCurveTo(...v); }; x.beginPath(); x.moveTo(...p(0.285, 0.815));
  go(0.36, 0.73, 0.355, 0.67, 0.315, 0.595); go(0.20, 0.42, 0.27, 0.19, 0.49, 0.17); go(0.635, 0.16, 0.715, 0.245, 0.71, 0.365); go(0.71, 0.40, 0.735, 0.435, 0.765, 0.485); go(0.775, 0.505, 0.75, 0.515, 0.725, 0.52); go(0.725, 0.545, 0.745, 0.55, 0.735, 0.57);
  go(0.725, 0.585, 0.725, 0.59, 0.73, 0.605); go(0.735, 0.655, 0.69, 0.69, 0.60, 0.675); go(0.585, 0.735, 0.615, 0.785, 0.665, 0.815); go(0.55, 0.875, 0.40, 0.875, 0.285, 0.815); x.closePath(); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; const cut = (w, ...q) => { x.lineWidth = W * w; x.beginPath(); x.moveTo(...p(q[0], q[1])); go(...q.slice(2)); x.stroke(); };
  cut(0.013, 0.262, 0.40, 0.40, 0.375, 0.58, 0.345, 0.705, 0.335); cut(0.013, 0.258, 0.445, 0.40, 0.42, 0.50, 0.40, 0.575, 0.385); cut(0.012, 0.30, 0.31, 0.40, 0.25, 0.54, 0.24, 0.655, 0.265); cut(0.012, 0.37, 0.235, 0.45, 0.205, 0.53, 0.20, 0.60, 0.215);
  cut(0.014, 0.455, 0.475, 0.50, 0.44, 0.525, 0.50, 0.475, 0.55); cut(0.012, 0.315, 0.555, 0.36, 0.52, 0.40, 0.49, 0.415, 0.455); x.globalCompositeOperation = 'source-over';
}
const dots = (x, W) => { for (let i = 0; i < 40; i++) { const a = i * TAU / 40; x.beginPath(); x.arc(W / 2 + Math.cos(a) * W * 0.40, W / 2 + Math.sin(a) * W * 0.40, W * 0.0085, 0, TAU); x.fill(); } };
const figure = (n, k = 0.46) => (x, W) => {
  x.font = `800 ${W * k}px "Bricolage Grotesque"`; x.fontStretch = 'condensed'; x.textAlign = 'center'; const m = x.measureText(String(n)); x.fillText(String(n), W / 2, W / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
};
/** A coin in three pieces, so that each face has its own drawing and the edge has none. u from 0 to 1: top, 2 to 3: bottom, below 0: edge. */
function coinShape(r, h, { seg = 40, reeds = 0 } = {}) {
  const rim = r * 0.13, e = h * 0.17, f = Math.min(0.02, h * 0.2), uv = (g, k) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) k < 0 ? u.setXY(i, -1, -1) : u.setXY(i, p.getX(i) / r / 2 + 0.5 + k, (k ? 1 : -1) * p.getZ(i) / r / 2 + 0.5 + k); return tiny(g); };
  const mod = reeds ? (a, x) => (x > r - 0.0025 ? x - r * 0.012 * (0.5 - 0.5 * Math.cos(a * reeds)) : x) : undefined;
  const g = new Build().add(uv(lathe([[r - rim, h, 0], [r - rim - e * 0.8, h - e, 0.006], [0, h - e]], { seg, n: 2 }), 0), 0, 'metal').add(uv(lathe([[0, e], [r - rim - e * 0.8, e, 0.006], [r - rim, 0, 0]], { seg, n: 2 }), 2), 0, 'metal')
    .add(uv(lathe([[r - rim * 1.35, e * 0.55], [r - rim, 0], [r, 0, f], [r, h, f], [r - rim, h], [r - rim * 1.35, h - e * 0.55]], { seg: reeds ? reeds * 4 : seg, n: 2, mod }), -1), 0, 'metal').geometry();
  g.low = new Build().add(lathe([[0, 0], [r, 0], [r, h], [0, h]], { seg: 14, low: false }), 0).geometry(); return g;
}
const COLS = 10, ROWS = 6; let sheet = null;
/** All fifty numbers and the head on one relief, 10 by 6 cells. */
function numbers() {
  if (sheet) return sheet; const C = 224;
  sheet = relief(C * COLS, C * ROWS, x => { for (let i = 0; i <= 50; i++) { x.save(); x.translate((i % COLS) * C, Math.floor(i / COLS) * C); if (i < 50) figure(num(i))(x, C); else head(x, C); dots(x, C); x.restore(); } }, { blur: 1.6 });
  sheet.keep = true; return sheet;
}
const patch = (m, one) => {
  m.vertexShader = m.vertexShader.replace('void main(){', `${one ? 'uniform' : 'attribute'} vec2 aCell; vec2 cell(vec2 u){ vec2 n = vec2(${COLS}., ${ROWS}.); return u.x < -.5 ? vec2(.55, .02) : u.x > 1.5 ? (vec2(0., 0.) + u - 2.)/n : (aCell + u)/n; }\nvoid main(){`).replace('vUv = uv;', 'vUv = cell(uv);'); return m;
};
const cellOf = i => [i % COLS, ROWS - 1 - Math.floor(i / COLS)];
const brassPaint = (P, r = 1) => ({ pal: [tone('brass')], relief: numbers(), depth: 1.25 * r, inlay: shade('brass', -0.66) });

/** Many numbered coins, each on its own way. pose(i, t, o) fills o.p (its middle) and o.q (its turn, or leaves it flat, number up); o.on = false hides it.
 *  plinth(i, t) returns the height of the pillar under home(i), or 0; paint(i, t) its colour. box: the room they move in, for the light. */
PROPS.coins = function (P, { n = 50, pose, home, plinth, paint, box = [[-6, 0, -4], [6, 3, 4]], r = R, h = H, wide = 0.84, cast = true }) {
  const g = coinShape(r, h); g.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => cellOf(i % 50)).flat()), 2));
  const mat = patch(P.st.view.paint(brassPaint(P))), hold = new THREE.Box3(new V(...box[0]), new V(...box[1])), make = (geo, m, on = true) => { const im = new THREE.InstancedMesh(geo, m, n); im.low = geo.low; im.frustumCulled = false; if (on) P.rig.add(im); im.box = hold; return im; };
  P.im = make(g, mat); if (!cast) P.im.layers.set(0); let pil = null, tints = null;
  if (plinth) {
    const b = new Build().add(rbox(wide, 1, wide, 0.03, 2), 0, 'paint').geometry(); pil = P.pil = make(b, P.st.view.paint({ pal: [tone('white')] })); tints = Array.from({ length: n }, () => new THREE.Color()); for (let i = 0; i < n; i++) pil.setColorAt(i, tone(paint ? paint(i, 0) : 'white'));
  }
  const o = { p: new V(), q: new Q(), on: true, s: 1 }, m = new M4(), z = new V(), L = new Float32Array(n * 16), B = new Float32Array(n * 16), flat = new Q(), T = new V(); P.where = i => { const e = P.im.instanceMatrix.array; return new V(e[i * 16 + 12], e[i * 16 + 13], e[i * 16 + 14]); };
  const set = (im, A) => { const e = im.instanceMatrix.array; let diff = false; for (let k = 0; k < A.length; k++) if (Math.abs(e[k] - A[k]) > 1e-6) { diff = true; break; } if (diff) { e.set(A); im.instanceMatrix.needsUpdate = true; } };
  P.updates.push(t => {
    let tint = false;
    for (let i = 0; i < n; i++) {
      o.on = true; o.s = 1; o.q.copy(flat); o.p.set(0, h / 2, 0); const k = pil ? Math.max(0, plinth(i, t)) : 0, a = home ? home(i, t) : null; if (a) o.p.set(a[0], (a[1] || 0) + k + h / 2, a[2]); pose?.(i, t, o);
      z.setScalar(o.on ? o.s : 0); T.set(0, -h / 2, 0).multiplyScalar(o.s).applyQuaternion(o.q).add(o.p); m.compose(T, o.q, z).toArray(L, i * 16);
      if (pil) { m.compose(T.set(a[0], a[1] || 0, a[2]), flat, z.set(k > 0.004 ? 1 : 0, Math.max(k, 1e-4), k > 0.004 ? 1 : 0)).toArray(B, i * 16); if (paint) { const c = tone(paint(i, t)); if (!c.equals(tints[i])) { tints[i].copy(c); pil.setColorAt(i, c); tint = true; } } }
    }
    set(P.im, L); if (pil) { set(pil, B); if (tint) pil.instanceColor.needsUpdate = true; }
  });
};

/** One large coin that stands, tips over and rattles flat like a real one (an Euler disc). face: 'head' or a number. fall(at), yaw: degrees. */
PROPS.hero = function (P, { r = 1.25, h = 0.235, face = 'head', yaw = -14, turn = 0, back = 'head' }) {
  const g = coinShape(r, h, { reeds: 72 }), S = 640, w = P.group('coin'), art = f => (f === 'head' ? head : figure(f, 0.50));
  const a = relief(S * 2, S, x => { art(face)(x, S); dots(x, S); x.translate(S, 0); art(back)(x, S); dots(x, S); }, { blur: 4 }), m = P.st.view.paint({ pal: [tone('brass')], relief: a, depth: 1.5, inlay: shade('brass', -0.60) });
  m.vertexShader = m.vertexShader.replace('vUv = uv;', 'vUv = uv.x < -.5 ? vec2(.004, .004) : uv.x > 1.5 ? vec2((uv.x - 2.)*.5 + .5, uv.y - 2.) : vec2(uv.x*.5, uv.y);');
  const me = new THREE.Mesh(g, m); m.tones = c => [c]; me.frustumCulled = false; w.add(me); let t0 = 1e9; const A = 0.42, B = 1.75, axis = new V(), q = new Q(), spin = new Q();
  P.fall = (at, { sfx = true } = {}) => { t0 = P.s.at(at); if (sfx && P.st.sound) { P.s.sfx('coin', t0 + A * 0.98, { gain: 2 }); } return P; }; P.rest = () => t0 + A + B;
  P.updates.push((t, rest) => {
    const y = rad(yaw + turn * Math.min(t, t0)); let th = PI / 2, ph = PI / 2 - y; const u = t - t0;
    if (u > 0) {
      const a1 = rad(34); if (u < A) th = lerp(PI / 2, a1, Math.pow(u / A, 2.3)); else { const k = clamp((u - A) / B); th = a1 * Math.pow(1 - k, 0.62); ph += TAU * 5.2 * (1 - Math.pow(1 - k, 0.70)); }
    }
    axis.set(Math.sin(ph), 0, -Math.cos(ph)); q.setFromAxisAngle(axis, th); const c = new V(0, r * Math.sin(th) + h / 2 * Math.cos(th), 0); if (u > 0) { const k = clamp(u / A) ** 2.3; c.x -= Math.cos(ph) * h / 2 * (1 - k); c.z -= Math.sin(ph) * h / 2 * (1 - k); }
    w.quaternion.copy(q).multiply(spin); w.position.copy(new V(0, -h / 2, 0).applyQuaternion(w.quaternion)).add(c);
  });
};

// ------------------------------------------------------------------ the jar
const GLASS_V = 'varying vec3 vN, vW; varying float vY; void main(){ vec4 w = modelMatrix*vec4(position, 1.); vW = w.xyz; vY = position.y; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }';
const GLASS_F = `varying vec3 vN, vW; varying float vY; uniform vec3 uL, uA, uB; uniform float uFront, uTop, uDim;
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float nv = clamp(dot(N, V), 0., 1.), f = pow(1. - nv, 2.4);
  vec3 q = normalize(vec3(uL.x, 0., uL.z)), side = normalize(cross(vec3(0., 1., 0.), vec3(V.x, 0., V.z))); float k = dot(normalize(vec3(N.x, 0., N.z) + 1e-5), side), y = vY/uTop;
  float win = smoothstep(-.80, -.74, k)*(1. - smoothstep(-.52, -.44, k))*smoothstep(.10, .16, y)*(1. - smoothstep(.74, .80, y)), slit = smoothstep(.66, .70, k)*(1. - smoothstep(.76, .80, k))*smoothstep(.16, .24, y)*(1. - smoothstep(.60, .70, y));
  float hi = uFront*(win*.40 + slit*.24)*step(abs(N.y), .5), a = mix(uFront > .5 ? .05 : .09, .60, f); vec3 c = mix(uA, uB, f); a *= 1. - uDim; hi *= 1. - uDim; gl_FragColor = vec4(c*a*(1. - hi) + vec3(1.)*hi, a*(1. - hi) + hi); }`;
/** A glass jar with a paper label that is written by hand. JAR: inner radius 0.98, so that assets/pour.json fits it. write(text, at). */
PROPS.jar = function (P, { r = 1.05, h = 2.62, neck = 0.99, label = true, turn = 12, tilt = 0 }) {
  const B = P.group('body'), prof = [[0, 0], [r * 0.95, 0, 0.05], [r, 0.09, 0.09], [r, h * 0.80, 0.20], [neck, h * 0.90, 0.10], [neck, h - 0.05, 0.02], [neck + 0.075, h - 0.05, 0.03], [neck + 0.075, h + 0.06, 0.035], [neck - 0.03, h + 0.06, 0.03], [neck - 0.03, h * 0.93]];
  const g = lathe(prof, { seg: 96, n: 6 }), U = f => ({ uL: P.st.view.u.uL, uA: { value: new V(0.80, 0.90, 0.87) }, uB: { value: new V(0.42, 0.58, 0.54) }, uFront: { value: f }, uTop: { value: h }, uDim: { value: 0 } });
  for (const [f, side, o] of [[0, THREE.BackSide, 3], [1, THREE.FrontSide, 6]]) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: GLASS_V, fragmentShader: GLASS_F, uniforms: U(f), side, transparent: true, premultipliedAlpha: true, depthWrite: false })); m.material.pal = []; m.layers.set(1); m.renderOrder = o; m.frustumCulled = false; B.add(m); }
  const veil = new THREE.Mesh(new Build().add(cyl(r, h, { b: 0.02, seg: 24 }), 0).geometry(), P.st.view.paint({ pal: [mix('bg', 'ink-3', 0.35)] })); veil.material.pal = null; veil.material.uniforms.uDim.value = 0.66; veil.layers.set(5); veil.frustumCulled = false; B.add(veil);      // glass throws only a light shadow
  P.updates.push(() => { B.rotation.z = rad(tilt); }); P.anchor('mouth', [0, h, 0], B); P.anchor('side', [r, h * 0.45, 0], B); P.h = h; P.r = r; P.thud = 'glass';
  if (!label) return;
  const W = 760, HH = 330, lw = 1.62, lh = lw * HH / W, y0 = 0.84, R1 = r + 0.014, lg = new THREE.PlaneGeometry(lw, lh, 30, 1), p = lg.attributes.position, nn = lg.attributes.normal;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) / R1; nn.setXYZ(i, Math.sin(a), 0, Math.cos(a)); p.setXYZ(i, R1 * Math.sin(a), y0 + lh / 2 + p.getY(i), R1 * Math.cos(a)); } const holder = P.group('label', [0, 0, 0], B); holder.rotation.y = rad(turn);
  const words = []; let shown = -1; const paint = (x, k) => {
    x.clearRect(0, 0, W, HH); x.fillStyle = '#fbf8ee'; x.beginPath(); x.roundRect(4, 4, W - 8, HH - 8, 26); x.fill(); x.strokeStyle = '#bb2f26'; x.lineWidth = 7; x.beginPath(); x.roundRect(24, 24, W - 48, HH - 48, 14); x.stroke();
    for (const [txt, , , size] of words) { x.save(); x.font = `700 ${size}px Caveat`; x.textAlign = 'center'; x.fillStyle = '#1b2421'; const w = x.measureText(txt).width; x.beginPath(); x.rect(W / 2 - w / 2 - 14, 0, (w + 28) * k, HH); x.clip(); x.fillText(txt, W / 2, HH / 2 + size * 0.24); x.restore(); }
  };
  const tex = canvasTex(W, HH, x => paint(x, 0), { premul: true }), ctx = tex.image.getContext('2d'), n = lg.attributes.position.count, c = new Float32Array(n * 4); for (let i = 0; i < n; i++) c.set([1, 1, 1, 3 * 2 + 1], i * 4); lg.setAttribute('aCol', new THREE.BufferAttribute(c, 4));
  const lm = new THREE.Mesh(lg, P.st.view.paint({ map: tex, decal: true, premul: true })); lm.frustumCulled = false; lm.layers.set(1); lm.renderOrder = 7; holder.add(lm);
  P.write = (txt, at, { dur = 0.7, size = 190 } = {}) => { const t = P.s.at(at); words.push([txt, t, dur, size]); P.hit('pencil', t); return P; };
  P.updates.push(t => { const k = words.length ? clamp((t - words[0][1]) / words[0][2]) : 0, q = Math.round(k * 60); if (q !== shown) { shown = q; paint(ctx, k); tex.needsUpdate = true; } });
};

// ------------------------------------------------------------------ people who can lose
/** n peg people in a grid who can topple. fall(list, at, { dur, spread }) and stand(list, at). tint(list, colour, at). size: scale of one. */
PROPS.field = function (P, { n = 100, cols = 20, size = 0.5, gapX = 0.62, gapZ = 0.74, color = 'c4', lost = null, tie = false, stagger = 0.2 }) {
  const { geometry: g } = KINDS.person({ n: Math.max(n, 80) }), rows = Math.ceil(n / cols), X = i => (i % cols - (cols - 1) / 2) * gapX + (noise(i, 1) - 0.5) * 0.12, Z = i => (Math.floor(i / cols) - (rows - 1) / 2) * gapZ + (noise(i, 2) - 0.5) * 0.12;
  const mat = P.st.view.paint({ pal: [tone(color), tone(color)] }); mat.tones = c => [c, c]; const im = P.im = new THREE.InstancedMesh(g, mat, n); im.low = g.low; im.frustumCulled = false; P.rig.add(im);
  im.box = new THREE.Box3(new V(-cols * gapX / 2 - 1, 0, -rows * gapZ / 2 - 1), new V(cols * gapX / 2 + 1, 1.8 * size, rows * gapZ / 2 + 1)); for (let i = 0; i < n; i++) im.setColorAt(i, tone(color));
  const falls = Array.from({ length: n }, () => []), tints = Array.from({ length: n }, () => []), last = new Float32Array(n * 16), q = new Q(), m = new M4(), pos = new V(), sc = new V().setScalar(size), foot = 0.385 * size, now = Array.from({ length: n }, () => tone(color)); P.n = n; P.spot = i => [X(i), 0, Z(i)];
  P.fall = (list, at, { dur = 0.5, spread = 0.8, sfx = 'tick', many = 8 } = {}) => {
    const t = P.s.at(at); list.forEach((i, k) => falls[i].push([t + spread * (list.length > 1 ? k / (list.length - 1) : 0), dur, 1])); if (P.st.sound && sfx) for (let k = 0; k < Math.min(many, list.length); k++) P.s.sfx(sfx, t + dur + spread * k / Math.min(many, list.length), { gain: -9 + (k % 3) }); return P;
  };
  P.stand = (list, at, { dur = 0.5, spread = 0.3 } = {}) => { const t = P.s.at(at); list.forEach((i, k) => falls[i].push([t + spread * k / Math.max(1, list.length - 1), dur, 0])); return P; };
  P.tint = (list, c, at, { dur = 0.35, spread = 0 } = {}) => { const t = P.s.at(at); list.forEach((i, k) => tints[i].push([t + spread * k / Math.max(1, list.length - 1), dur, tone(c)])); return P; };
  const down = p => (p < 1 ? p * p : 1), lay = (i, t) => { let a = 0; for (const [q0, d, to] of falls[i]) { if (t < q0) break; const p = clamp((t - q0) / d); if (to) { const b = (t - q0 - d) / 0.22; a = down(p) - (b > 0 && b < 1 ? 0.10 * 4 * b * (1 - b) / 4 : 0); } else a = 1 - ease('inout')(p); } return a; };
  P.updates.push(t => {
    let diff = false, ink = false;
    for (let i = 0; i < n; i++) {
      const a = lay(i, t), dir = noise(i, 7) * TAU, ax = Math.cos(dir), az = Math.sin(dir), th = a * rad(86); q.setFromAxisAngle(new V(az, 0, -ax), th);      // tips over its own foot, away in direction dir
      pos.set(-ax * foot, 0, -az * foot).applyQuaternion(q).add(new V(ax * foot + X(i), 0.02 * a, az * foot + Z(i))); m.compose(pos, q, sc).toArray(last, i * 16);
      if (tints[i].length) { const c = tone(color); for (const [q0, d, to] of tints[i]) if (t > q0) c.lerp(to, clamp((t - q0) / d)); if (!c.equals(now[i])) { now[i].copy(c); im.setColorAt(i, c); ink = true; } }
    }
    const e = im.instanceMatrix.array; for (let k = 0; k < last.length; k++) if (Math.abs(e[k] - last[k]) > 1e-6) { diff = true; break; } if (diff) { e.set(last); im.instanceMatrix.needsUpdate = true; } if (ink) im.instanceColor.needsUpdate = true;
  });
};

// ------------------------------------------------------------------ furniture
/** Somebody at a desk with three screens and a lamp, seen from behind. Slots: 0 the person, 1 desk, 2 screens, 3 dark parts. */
KINDS.station = () => {
  const b = new Build(); b.add(rbox(1.62, 0.07, 0.72, 0.02, 2), 1, 'paint', { pos: [0, 0.66, -0.20] }); for (const x of [-0.74, 0.74]) b.add(rbox(0.07, 0.67, 0.62, 0.015, 1), 1, 'paint', { pos: [x, 0, -0.20] });
  for (const [x, a, z] of [[-0.50, 24, -0.30], [0, 0, -0.40], [0.50, -24, -0.30]]) { b.add(rbox(0.50, 0.34, 0.035, 0.012, 1), 3, 'paint', { rot: [-6, a, 0], pos: [x, 0.80, z] }); b.add(tiny(rbox(0.45, 0.29, 0.012, 0.004, 1)), 2, 'screen', { rot: [-6, a, 0], pos: [x + 0.018 * Math.sin(rad(a)), 0.825, z + 0.021] }); b.add(tiny(cyl(0.02, 0.10, { b: 0.004, seg: 8 })), 3, 'paint', { pos: [x, 0.72, z - 0.02] }); }
  b.add(put(lathe([[0, 0], [0.22, 0, 0.03], [0.155, 0.62, 0.02], [0, 0.66]], { seg: 20, n: 3 }), { pos: [0, 0.16, 0.36] }), 0, 'paint').add(put(ball(0.165, 20), { pos: [0, 0.95, 0.36] }), 0, 'paint').add(put(cyl(0.26, 0.05, { b: 0.012, seg: 20 }), { pos: [0, 0.14, 0.38] }), 3, 'paint').add(put(cyl(0.03, 0.14, { b: 0.004, seg: 8 }), { pos: [0, 0, 0.38] }), 3, 'paint');
  b.add(tiny(cyl(0.012, 0.26, { b: 0.002, seg: 8 })), 3, 'paint', { pos: [0.72, 0.73, -0.42] }).add(put(lathe([[0.03, 0.10], [0.10, 0]], { seg: 14, n: 1 }), { pos: [0.72, 0.95, -0.42] }), 2, 'screen');
  const g = b.geometry(); g.low = new Build().add(new THREE.BoxGeometry(1.62, 0.07, 0.72).translate(0, 0.69, -0.20), 1).add(new THREE.BoxGeometry(1.45, 0.34, 0.05).translate(0, 0.97, -0.36), 3).add(new THREE.CylinderGeometry(0.13, 0.22, 0.85, 8).translate(0, 0.55, 0.36), 0).geometry();
  return { geometry: g, size: [1.7, 1.2, 1.4], color: 'c4', tones: c => [c, tone('white'), mix('#cfe3ff', '#ffffff', 0.35), tone('dark')] };
};
KINDS.station.how = 'pop'; KINDS.station.sound = 'pop-low';
KINDS.chair = () => {
  const b = new Build().add(rbox(0.50, 0.06, 0.48, 0.02, 1), 0, 'paint', { pos: [0, 0.44, 0] }).add(rbox(0.50, 0.46, 0.05, 0.02, 1), 0, 'paint', { pos: [0, 0.52, 0.23], rot: [8, 0, 0] }); for (const [x, z] of [[-0.21, -0.20], [0.21, -0.20], [-0.21, 0.20], [0.21, 0.20]]) b.add(cyl(0.022, 0.45, { b: 0.004, seg: 8 }), 1, 'metal', { pos: [x, 0, z] });
  const g = b.geometry(); g.low = new Build().add(new THREE.BoxGeometry(0.50, 0.06, 0.48).translate(0, 0.47, 0), 0).add(new THREE.BoxGeometry(0.50, 0.46, 0.05).translate(0, 0.76, 0.25), 0).geometry(); return { geometry: g, size: [0.56, 1.0, 0.56], color: 'c1', tones: c => [c, tone('steel')] };
};
KINDS.chair.how = 'pop'; KINDS.chair.sound = 'knock';

/** A sheet of paper on the floor (or standing, lean: degrees). draw(ctx, w, h) at 420 px a unit. */
PROPS.paper = function (P, { w = 1.7, d = 2.2, draw, lean = 0, t = 0.02 }) {
  const g = P.group('sheet'); P.mesh(new Build().add(rbox(w, t, d, 0.006, 1), 0, 'paper'), { color: 'white' }, g); P.decal(w, d, draw, { pos: [0, t + 0.002, 0], res: 420, parent: g, finish: 3 }); if (lean) g.rotation.x = rad(lean); P.thud = 'paper-slide';
};
/** Everything there is to own, as one round cake with n unequal shares. take(at) lifts the outer rim (what it costs) off every share. Parts: 0 ... n-1, rim0 ... */
PROPS.market = function (P, { shares = [20, 16, 14, 12, 11, 10, 9, 8], r = 1.75, h = 0.34, color = 'c1', cost = 'bad', keep = 0.90, gap = 0.028 }) {
  let a0 = rad(90); const sum = shares.reduce((a, b) => a + b); P.n = shares.length; P.mid = []; const v = { k: 0 }, rims = [];
  shares.forEach((q, i) => {
    const a1 = a0 + q / sum * TAU, m = (a0 + a1) / 2, k = Math.max(6, Math.round((a1 - a0) * 18)), ar = (R, f, t) => Array.from({ length: k + 1 }, (_, j) => { const a = lerp(f, t, j / k), g = gap / 2 / R; return [R * Math.cos(clamp(a, f + g, t - g)), R * Math.sin(clamp(a, f + g, t - g))]; }), c = [Math.cos(m) * gap, Math.sin(m) * gap];
    const G = P.group(i), H = P.group('rim' + i, [0, 0, 0], G), tint = mix(color, i % 2 ? '#ffffff' : color, i % 2 ? 0.16 : 0); P.mesh(new Build().add(prism([c, ...ar(r * keep, a0, a1)], h, { b: 0.028, crease: 30 }), 0, 'paint'), { color: tint }, G); P.mesh(new Build().add(prism([...ar(r, a0, a1), ...ar(r * keep + 0.012, a0, a1).reverse()], h, { b: 0.02, crease: 30 }), 0, 'paint'), { color: tint }, H);
    rims.push([H, m, i]); P.mid.push([Math.cos(m), -Math.sin(m)]); a0 = a1;
  });
  P.take = (at, { dur = 1.6, color: c = cost } = {}) => { const t = P.s.at(at); rims.forEach(([, , i]) => P.part('rim' + i).color(c, t, { dur: 0.3 })); P.s.tl.to(v, { k: 1, duration: dur, ease: 'none' }, t + 0.35); if (P.st.sound) rims.forEach((_, i) => P.s.sfx('tick', t + 0.4 + i * dur / rims.length * 0.7, { gain: -5 })); return P; };
  P.updates.push(() => rims.forEach(([H, m, i]) => { const k = ease('inout')(clamp(v.k * 1.9 - i / rims.length * 0.9)), e = k * k; H.position.set(Math.cos(m) * 2.2 * k, 1.5 * k * (1 - k) * 2.2 + 0.0, -Math.sin(m) * 2.2 * k); H.scale.setScalar(Math.max(0.001, 1 - e * 0.55)); H.visible = k < 0.995; }));
};
/** A potted plant that grows. grow(v, at): 0 a sprout, 1 at the ceiling. */
PROPS.plant = function (P, { size = 1, color = 'c3' }) {
  P.mesh(new Build().add(lathe([[0, 0], [0.17, 0, 0.02], [0.24, 0.34, 0.02], [0.20, 0.34, 0.01], [0.19, 0.28], [0, 0.28]], { seg: 32 }), 0, 'paint'), { color: 'c2' }); const v = { g: 0.05 }, G = P.group('leaves', [0, 0.28, 0]), leaf = () => prism([[0, 0], [0.13, 0.16, 0.06], [0.11, 0.42, 0.10], [0, 0.62], [-0.11, 0.42, 0.10], [-0.13, 0.16, 0.06]], 0.018, { b: 0.006 }), L = [];
  for (let i = 0; i < 16; i++) { const g = new THREE.Group(); G.add(g); P.mesh(new Build().add(put(leaf(), { rot: [38 + (i % 3) * 9, 0, 0] }), 0, 'paint'), { color: shade(color, (noise(i, 4) - 0.6) * 0.35) }, g); g.rotation.y = i * 2.399963; L.push([g, i]); }
  const stem = P.mesh(new Build().add(cyl(0.028, 1, { b: 0.004, seg: 12 }), 0, 'paint'), { color: shade(color, -0.35) }, G); P.grow = (k, at, { dur = 2, ease: e = 'none' } = {}) => { P.s.tl.to(v, { g: k, duration: dur, ease: e }, P.s.at(at)); return P; };
  P.updates.push((t, rest) => { const g = rest ? 1 : v.g, h = 0.10 + 2.2 * g * size; stem.scale.y = h; for (const [o, i] of L) { const f = (i + 0.5) / 16, k = clamp((g * 1.25 - f * 0.9) * 4); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.001, k * (0.62 + 0.5 * (1 - f) * g + 0.15))); o.position.y = h * f; } });
};
/** A thin ring lying on the floor: where the edge of something was. */
PROPS.ring = function (P, { r = 1.75, w = 0.022, color = 'ink', dash = 0 }) { const b = new Build(); if (!dash) b.add(tiny(tube(Array.from({ length: 72 }, (_, i) => [r * Math.cos(i / 72 * TAU), 0.012, r * Math.sin(i / 72 * TAU)]), w, { closed: true, bend: 0, radial: 6 })), 0, 'paint'); else for (let i = 0; i < dash; i++) b.add(tiny(tube(Array.from({ length: 5 }, (_, j) => { const a = (i + j / 8) / dash * TAU; return [r * Math.cos(a), 0.012, r * Math.sin(a)]; }), w, { bend: 0, radial: 6 })), 0, 'paint'); P.mesh(b, { color }); };

/** Somebody in a suit whose head is a coin. sit: true leaves room for a desk. tie(at) puts the tie on. */
PROPS.suit = function (P, { color = 'ink-2', face = 'head', tie = 'accent' }) {
  const g = P.group('body'); P.mesh(new Build().add(lathe([[0, 0], [0.42, 0, 0.05], [0.44, 0.30], [0.42, 0.72, 0.1], [0.30, 1.05, 0.1], [0.13, 1.20, 0.04], [0, 1.22]], { seg: 64, n: 5 }), 0, 'paint'), { color }, g);
  const flat = (pts, d, c, z, lift = 0.006) => P.mesh(new Build().add(tiny(up(prism(pts, d, { b: 0.006 }), { rot: [-15, 0, 0], pos: [0, 0.72, z + lift] })), 0, 'paint'), { color: c }, g); flat([[-0.13, 0.42], [0.13, 0.42], [0, 0.02]], 0.03, 'white', 0.352);
  const T = P.group('tie', [0, 0, 0], g); P.mesh(new Build().add(tiny(up(prism([[-0.042, 0.42], [0.042, 0.42], [0.03, 0.35], [0.062, 0.06], [0, -0.02], [-0.062, 0.06], [-0.03, 0.35]], 0.03, { b: 0.006 }), { rot: [-15, 0, 0], pos: [0, 0.72, 0.378] })), 0, 'paint'), { color: tie }, T);
  const r = 0.46, h = 0.10, m = P.st.view.paint({ pal: [tone('brass')], relief: relief(1024, 512, x => { (face === 'head' ? head : figure(face, 0.5))(x, 512); dots(x, 512); x.translate(512, 0); head(x, 512); dots(x, 512); }, { blur: 3 }), depth: 1.3, inlay: shade('brass', -0.6) });
  m.vertexShader = m.vertexShader.replace('vUv = uv;', 'vUv = uv.x < -.5 ? vec2(.004, .004) : uv.x > 1.5 ? vec2((uv.x - 2.)*.5 + .5, uv.y - 2.) : vec2(uv.x*.5, uv.y);'); const H = P.group('head', [0, 1.20 + r * 0.96, 0], g), me = new THREE.Mesh(coinShape(r, h, { reeds: 60 }), m); m.tones = c => [c]; me.rotation.x = PI / 2; me.position.z = -h / 2 + 0.02; me.frustumCulled = false; H.add(me);
  P.wear = at => { const t = P.s.at(at), q = P.part('tie').obj; P.s.tl.fromTo(q.position, { y: 1.6, z: 0.25 }, { y: 0, z: 0, duration: 0.32, ease: 'in' }, t - 0.3); P.updates.push(z => { q.visible = z >= t - 0.3; }); P.hit('paper-flip', t); return P; };
  P.anchor('top', [0, 1.20 + r * 2, 0]);
};
/** A plain column of paint. slab: { h, color } is a separate slice on top that can be lifted off: P.part('slab'). grow(h, at). */
PROPS.pillar = function (P, { w = 1.3, d = w, h = 1, color = 'white', slab, b = 0.04 }) {
  const v = { h }, G = P.group('trunk'), m = P.mesh(new Build().add(rbox(w, 1, d, b, 3), 0, 'paint'), { color }, G); void m; const S = slab ? P.group('slab') : null; if (S) P.mesh(new Build().add(rbox(w, slab.h, d, Math.min(b, slab.h * 0.3), 3), 0, 'paint'), { color: slab.color }, S);
  const S0 = { y: 0 }; if (S) S.userData.lift = S0; P.anchor('top', [0, 1, 0]); P.ride = []; P.carry = (prop, dy = 0) => { P.ride.push([prop, dy]); return P; }; P.level = () => v.h; P.grow = (k, at, { dur = 1, ease: e = 'inout', sfx } = {}) => { P.s.tl.to(v, { h: k, duration: dur, ease: e }, P.s.at(at)); if (sfx) P.hit(sfx, P.s.at(at)); return P; };
  P.updates.push(() => { G.scale.y = Math.max(0.001, v.h); P.anchors.top.position.y = v.h; if (S) S.position.y = v.h + 0.012 + S0.y; for (const [q, dy] of P.ride) q.obj.position.y = P.obj.position.y + v.h + dy; }); P.lift = S0;
};
/** A board that stands on the floor, drawn by draw(ctx, w, h). */
PROPS.board = function (P, { w = 0.7, h = 1.6, draw, t = 0.05, color = 'white', lean = 0, res = 420 }) {
  const g = P.group('board'); P.mesh(new Build().add(rbox(w, h, t, 0.012, 2), 0, 'paint'), { color }, g); if (draw) P.decal(w, h, draw, { pos: [0, h / 2, t / 2 + 0.002], rot: [90, 0, 0], res, parent: g }); g.rotation.x = rad(-lean); P.anchor('top', [0, h, 0], g);
};
/** Party things: balloons on strings and a cake with a candle. */
PROPS.balloons = function (P, { colors = ['c2', 'c1', 'c4', 'c3'], h = 2.3 }) {
  colors.forEach((c, i) => { const a = (i - (colors.length - 1) / 2) * 0.36, y = h + noise(i, 3) * 0.5, x = a * 1.5, g = P.group('b' + i); P.mesh(new Build().add(put(ball(0.30, 32), { pos: [x, y, noise(i, 5) * 0.3] }), 0, 'paint').add(tiny(tube([[0, 0.05, 0], [x * 0.5, y * 0.45, 0.05], [x, y - 0.31, noise(i, 5) * 0.3]], 0.008, { radial: 6 })), 1, 'paint'), { color: c, tones: q => [q, tone('ink-3')] }, g); P.updates.push(t => { g.rotation.z = rad(1.6 * Math.sin(t * 1.3 + i * 1.7)); }); });
};
PROPS.cake = function (P) { P.mesh(new Build().add(cyl(0.42, 0.24, { b: 0.03, seg: 48 }), 0, 'paint').add(put(cyl(0.425, 0.07, { b: 0.03, seg: 48 }), { pos: [0, 0.2, 0] }), 1, 'paint').add(put(cyl(0.022, 0.16, { b: 0.004, seg: 12 }), { pos: [0, 0.27, 0] }), 2, 'paint').add(put(ball(0.035, 14), { pos: [0, 0.46, 0] }), 3, 'paint'), { color: 'white', tones: () => [tone('#e9d3b5'), tone('white'), tone('c1'), tone('accent')] }); };
