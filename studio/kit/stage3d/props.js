// The props of the stage, built from numbers. PROPS: st.add(name, options). KINDS: st.instances(kind, ...).
// Every prop also takes pos, rot, size, color and sfx (see ../stage3d.js). Options and their defaults stand in the signatures; what a prop
// can do beyond move, turn, drop, slide, rise, tip and so on is listed above it. `parts` can be opened, moved, painted and labelled on their own.
import * as THREE from 'three';
import * as topojson from 'topojson';
import * as d3 from 'd3';
import { clamp, lerp, noise, ease, fmt } from '../core.js';
import { TAU, rad, outline, rrect, ngon, circle, prism, lathe, rbox, cyl, ball, tube, sheet, relief, contours, canvasTex, put, up, tiny, simplify, area, Build } from './geo.js';
import { tone, shade, mix, over, css } from './colour.js';

const PI = Math.PI, V = THREE.Vector3;

// ------------------------------------------------------------------ drawing
export const font = (size, weight = 800, fam = '--f-display') => `${weight} ${size}px ${getComputedStyle(document.getElementById('stage')).getPropertyValue(fam).trim() || 'Archivo'}, sans-serif`;
/** One line of text, centred on (cx, cy) by its ink, shrunk if it is wider than max. least: never smaller than this share of the size, the rest is cut off with an ellipsis. */
export function write(x, str, cx, cy, size, { max = 1e9, least = 0, weight = 800, align = 'center', fam, track } = {}) {
  str = String(str); if (track && 'letterSpacing' in x) x.letterSpacing = track + 'px'; x.font = font(size, weight, fam); const w = x.measureText(str).width;
  if (w > max) {
    size *= Math.max(least, max / w); x.font = font(size, weight, fam);
    if (w * least > max) { while (str.length > 1 && x.measureText(str + '\u2026').width > max) str = str.slice(0, -1).trimEnd(); str += '\u2026'; }
  }
  x.textAlign = align; x.textBaseline = 'alphabetic'; const m = x.measureText('H');
  x.fillText(str, cx, cy + m.actualBoundingBoxAscent / 2); if (track) x.letterSpacing = '0px'; return Math.min(w, max);
}
const box2 = (x, a, b, w, h, r = 0) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
/** Small signs for coins and tokens, white on black, centred on (c, c), k px high. */
export const SIGNS = {
  bank(x, c, k) {
    const w = k * 1.12, t = c - k / 2; x.beginPath(); x.moveTo(c, t); x.lineTo(c + w / 2, t + k * 0.32); x.lineTo(c - w / 2, t + k * 0.32); x.fill();
    for (const i of [-1.5, -0.5, 0.5, 1.5]) box2(x, c + i * w * 0.23 - k * 0.055, t + k * 0.40, k * 0.11, k * 0.40);
    box2(x, c - w * 0.46, t + k * 0.84, w * 0.92, k * 0.07); box2(x, c - w / 2, t + k * 0.94, w, k * 0.08);
  },
  house(x, c, k) {
    x.beginPath(); x.moveTo(c, c - k * 0.52); x.lineTo(c + k * 0.58, c - k * 0.02); x.lineTo(c + k * 0.42, c - k * 0.02); x.lineTo(c + k * 0.42, c + k * 0.48);
    x.lineTo(c + k * 0.12, c + k * 0.48); x.lineTo(c + k * 0.12, c + k * 0.14); x.lineTo(c - k * 0.12, c + k * 0.14); x.lineTo(c - k * 0.12, c + k * 0.48);
    x.lineTo(c - k * 0.42, c + k * 0.48); x.lineTo(c - k * 0.42, c - k * 0.02); x.lineTo(c - k * 0.58, c - k * 0.02); x.fill();
  },
  tick(x, c, k) {
    x.lineWidth = k * 0.19; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(c - k * 0.38, c + k * 0.04); x.lineTo(c - k * 0.10, c + k * 0.32);
    x.lineTo(c + k * 0.42, c - k * 0.30); x.stroke();
  },
  star(x, c, k) {
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? k * 0.22 : k * 0.54, a = -PI / 2 + i * PI / 5; x.lineTo(c + r * Math.cos(a), c + r * 0.98 * Math.sin(a) + k * 0.03);
    }
    x.fill();
  },
  chart(x, c, k) { [0.34, 0.58, 0.46, 0.92].forEach((h, i) => box2(x, c + (i - 2) * k * 0.27 + k * 0.03, c + k * 0.46 - h * k, k * 0.21, h * k, k * 0.03)); },
  person(x, c, k) {
    x.beginPath(); x.arc(c, c - k * 0.26, k * 0.20, 0, TAU); x.fill(); x.beginPath();
    x.roundRect(c - k * 0.33, c + k * 0.02, k * 0.66, k * 0.46, [k * 0.3, k * 0.3, k * 0.05, k * 0.05]); x.fill();
  },
};
const sign = (text, draw) => (x, W, H) => (draw ? draw(x, W, H) : SIGNS[text] ? SIGNS[text](x, W / 2, W * 0.44) : text !== undefined && text !== '' && write(x, text, W / 2, H / 2, String(text).length > 1 ? W * 0.34 : W * 0.56, { max: W * 0.60, weight: 850 }));

const three = c => [c, shade(c, -0.24), shade(c, 0.22)];                // a colour, its shade and its light
/** Narrower at the top by s on every side: ingots, plinths. */
const taper = (g, w, d, h, s) => {
  const f = q => {
    const P = q.attributes.position, N = q.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const k = P.getY(i) / h; P.setX(i, P.getX(i) * (1 - 2 * s * k / w)); P.setZ(i, P.getZ(i) * (1 - 2 * s * k / d));
      if (N && Math.abs(N.getY(i)) < 0.9) { const y = N.getY(i) + s / h, l = Math.hypot(N.getX(i), y, N.getZ(i)); N.setXYZ(i, N.getX(i) / l, y / l, N.getZ(i) / l); }
    }
    return q;
  };
  f(g); const L = g.low; if (L) g.low = () => f(L()); return g;
};
const ingot = (w = 0.92, h = 0.24, d = 0.40) => taper(prism(rrect(w, d, 0.045), h, { b: [0.015, 0.035], nb: 2, n: 3 }), w, d, h, 0.055);
/** The same shape seen in a mirror, left for right. Do this last, after put(). */
const mirror = g => {
  const f = q => {
    if (!q.index) q.setIndex([...Array(q.attributes.position.count).keys()]); const P = q.attributes.position, N = q.attributes.normal, I = q.index.array;
    for (let i = 0; i < P.count; i++) { P.setX(i, -P.getX(i)); if (N) N.setX(i, -N.getX(i)); }
    for (let i = 0; i < I.length; i += 3) { const k = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = k; } return q;
  },
    L = g.low, A = g.at;
  f(g); if (L) { g.low = () => { const l = L(); if (A) l.applyMatrix4(A); return f(l); }; g.at = null; } return g;
};
/** A bank note bundle with its paper strap. Slots: 0 note, 1 shade, 2 light, 3 strap. */
const bundle = (b, w = 1.56, d = 0.663, h = 0.17, at = {}, fine = true) => {
  const [px = 0, py = 0, pz = 0] = at.pos || [], q = at.rot || [0, 0, 0], k = fine ? 5 : 3, t = h / k, rbox = plank(fine), place = (g, y) => put(g, { pos: [0, y, 0] }),
    A = [];
  for (let i = 0; i < k; i++) A.push([place(put(prism(rrect(w, d, 0.02), t * 0.94, { b: fine ? t * 0.2 : 0, nb: 1, n: 1 }), { pos: [(noise(i, 2) - 0.5) * 0.02, 0, (noise(i, 5) - 0.5) * 0.02] }), i * t), i % 2 ? 0 : 2]);
  A.push([tiny(place(prism(rrect(w * 0.88, d * 0.74, 0.05), 0.006, { b: 0, n: fine ? 5 : 1 }), h - t * 0.06)), 0], [tiny(place(prism(circle(d * 0.24, fine ? 20 : 10), 0.006, { b: 0 }), h - t * 0.02)), 1]);
  for (const s of [-1, 1]) A.push([tiny(put(prism(rrect(w * 0.10, d * 0.16, 0.03), 0.005, { b: 0, n: fine ? 5 : 1 }), { pos: [s * w * 0.35, h - t * 0.02, d * 0.2 * s] })), 1]);
  A.push([tiny(put(rbox(w * 0.11, h + 0.018, d + 0.022, 0.012, 1), { pos: [w * 0.22, -0.006, 0] })), 3]);
  for (const [g, c] of A) b.add(g, c, 'paper', { rot: q, pos: [px, py, pz] }); return b;
};

const plank = fine => (fine ? rbox : (w, h, d) => tiny(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0)));      // in a pile nobody sees the bevel of a plank

/** Low, fast versions for hundreds and thousands. Each returns { geometry, low (for the floor shadow), size: [w, h, d], color, tones }. */
export const KINDS = {
  person: ({ n = 100 } = {}) => {
    const s = n > 900 ? 11 : n > 400 ? 14 : n > 60 ? 20 : 30,
      b = new Build().add(lathe(BODY(n > 900 ? 4 : n > 400 ? 5 : 9), { seg: s, n: n > 900 ? 1 : 2, low: false }), 0, 'paint').add(put(ball(0.285, s), { pos: [0, 1.42, 0] }), 0, 'paint');
    const g = b.geometry();
    g.low = new Build().add(put(new THREE.CylinderGeometry(0.17, 0.40, 1.3, 6, 1, true), { pos: [0, 0.65, 0] }), 0).add(put(new THREE.OctahedronGeometry(0.31, 0), { pos: [0, 1.42, 0] }), 0).geometry();
    return { geometry: g, size: [0.82, 1.7, 0.82], color: 'c1', tones: c => [c, c] };
  },
  coin: ({ n = 100, text } = {}) => {
    const s = n > 900 ? 14 : n > 300 ? 20 : 36, r = 0.42, h = 0.09,
      g = new Build().add(lathe([[0, 0.012], [r - 0.07, 0.012], [r - 0.06, 0], [r, 0, 0.014], [r, h, 0.014], [r - 0.06, h], [r - 0.07, h - 0.012], [0, h - 0.012]], { seg: s, n: n > 900 ? 1 : 2, uvR: r }), 0, 'metal').geometry();
    g.low = new Build().add(lathe([[0, 0], [r, 0], [r, h], [0, h]], { seg: 9, low: false }), 0).geometry();
    return {
      geometry: g, size: [r * 2, h, r * 2], color: 'brass',
      paint: n > 600 ? {} : { relief: relief(256, 256, (x, W, H) => coinFace(x, W, sign(text ?? 'bank')), { blur: 2 }), depth: 0.9 }
    };
  },
  token: ({ n = 50 } = {}) => {
    const g = tokenBody(new Build(), 0.46, 0.13, n > 400 ? 1 : n > 60 ? 2 : 4).geometry(); return { geometry: g, size: [0.84, 0.13, 0.92], color: 'accent' };
  },
  note: ({ n = 50 } = {}) => {
    const g = bundle(new Build(), 1.56, 0.663, 0.17, {}, n <= 80).geometry();
    g.low = new Build().add(new THREE.BoxGeometry(1.56, 0.17, 0.663).translate(0, 0.085, 0), 0).geometry();
    return { geometry: g, size: [1.6, 0.17, 0.7], color: 'good', tones: noteTones };
  },
  sheet: () => {
    const g = new Build().add(prism(rrect(0.95, 1.34, 0.01), 0.014, { b: 0, n: 1 }), 0, 'paper').geometry();
    return { geometry: g, size: [0.95, 0.0155, 1.34], color: 'paper' };
  },
  bar: () => { const g = new Build().add(ingot(), 0, 'metal').geometry(); return { geometry: g, size: [0.92, 0.24, 0.42], color: 'brass' }; },
  box: ({ n = 50 } = {}) => {
    const g = new Build().add(rbox(0.7, 0.7, 0.7, 0.06, n > 400 ? 1 : 2), 0, 'paint').geometry();
    g.low = new Build().add(new THREE.BoxGeometry(0.7, 0.7, 0.7).translate(0, 0.35, 0), 0).geometry(); return { geometry: g, size: [0.7, 0.7, 0.7], color: 'c1' };
  },
  ball: ({ n = 50 } = {}) => {
    const g = new Build().add(put(ball(0.2, n > 300 ? 12 : 20), { pos: [0, 0.2, 0] }), 0, 'paint').geometry();
    g.low = new Build().add(put(new THREE.OctahedronGeometry(0.21, 0), { pos: [0, 0.2, 0] }), 0).geometry(); return { geometry: g, size: [0.4, 0.4, 0.4], color: 'c1' };
  },
  crate: ({ n = 50 } = {}) => {
    const g = crateBody(new Build(), 1.1, 1.0, 1.1, { lid: true, nails: false, fine: n <= 8 }).geometry();
    g.low = new Build().add(new THREE.BoxGeometry(1.14, 1.02, 1.14).translate(0, 0.51, 0), 0).geometry();
    return { geometry: g, size: [1.16, 1.02, 1.16], color: 'wood', tones: woodTones };
  },
  block: ({ floors = 5, n = 50 } = {}) => {
    const g = tower(new Build(), { w: 1.1, d: 1.1, floors, cols: 3, fh: 0.34, plain: n > 80 ? 'flat' : true });
    return { geometry: g.geometry(), size: [1.1, floors * 0.34 + 0.1, 1.1], color: 'white', tones: houseTones };
  },
};
// True to size, 1 unit = 1 metre: used by trueScale3d(). A strap of 100 notes, a brick of 1,000, a pallet of a million, a ream of 500 sheets.
const flatBox = (w, h, d, uv) => {
  const g = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), U = g.attributes.uv;
  for (let f = 0; f < 6; f++) {
    const q = uv?.(f) || [0.75, 0.985, 0, 0]; for (let i = f * 4; i < f * 4 + 4; i++) U.setXY(i, q[0] + U.getX(i) * q[2], q[1] + U.getY(i) * q[3]);
  }
  g.clearGroups(); return tiny(g);
};
const edges = (draw, W = 512, H = 512, top = 0.04) => ({ map: canvasTex(W, H, x => { x.translate(0, H * top); draw(x, W, H * (1 - top)); }) });      // the strip at the top stays clear: faces without a drawing point there
KINDS.strap = ({ w = 0.156, d = 0.0663, h = 0.0109, loose = false } = {}) => {
  const e = Math.max(h * 0.015, 0.0003), b = new Build().add(flatBox(w, h, d), 0, 'paper').add(put(flatBox(w * 0.90, e * 0.5, d * 0.76), { pos: [0, h, 0] }), 2, 'paper');
  if (loose) b.add(tiny(put(new THREE.CylinderGeometry(d * 0.24, d * 0.24, e, 20), { pos: [0, h + e / 2, 0] })), 1, 'paper'); else b.add(flatBox(w * 0.20, h + e, d * 1.012), 3, 'paper');
  const g = b.geometry();
  g.low = new Build().add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), 0).geometry(); return { geometry: g, size: [w, h, d], color: 'good', tones: noteTones };
};
KINDS.brick = ({ w = 0.156, d = 0.0663, h = 0.1092 } = {}) => {
  const g = new Build().add(flatBox(w, h, d, f => (f === 2 || f === 3 ? null : [0, 0, 1, 0.96])), 0, 'paper').geometry();
  g.low = new Build().add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), 0).geometry();
  return {
    geometry: g, size: [w, h, d], color: 'good', tones: noteTones,
    paint: edges((x, W, H) => {
      for (let i = 0; i < 10; i++) {
        x.fillStyle = css(noteTones(tone('good'))[1]); x.globalAlpha = 0.5; x.fillRect(0, H * i / 10, W, 5); x.globalAlpha = 1; x.fillStyle = css('paper');
        x.fillRect(W * 0.40, H * i / 10 + 4, W * 0.20, H / 10 - 6);
      }
    })
  };
};
KINDS.ream = ({ w = 0.21, d = 0.297, h = 0.05 } = {}) => {
  const g = new Build().add(flatBox(w, h, d, f => (f === 2 || f === 3 ? null : [0, 0, 1, 0.96])), 0, 'paper').geometry();
  g.low = new Build().add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), 0).geometry();
  return {
    geometry: g, size: [w, h, d], color: 'paper',
    paint: edges((x, W, H) => {
      for (let i = 0; i < 46; i++) {
        x.fillStyle = '#8f8a7e'; x.globalAlpha = 0.12 + 0.34 * noise(i, 3); x.fillRect(0, (i + noise(i, 1)) / 46 * H, W, 2 + noise(i, 2) * 3);
      }
      x.globalAlpha = 0.7; x.fillRect(0, H - 5, W, 5);
    })
  };
};
KINDS.pallet = ({ w = 1.219, d = 1.016, base = 0.14, load = 1.04, cols = 7, rows = 15, lw = 1.092, ld = 0.995 } = {}) => { const b = new Build(),
  B = (a, q, c, x, y, z, k = 2) => b.add(flatBox(a, q, c), k, 'clay', { pos: [x, y, z] }); for (let i = 0; i < 5; i++) B(w, 0.022, d / 5 - 0.035, 0, base - 0.022, (i - 2) * d / 5 * 0.99); for (const x of [-1, 0, 1]) {
    B(0.09, base - 0.044, d, x * (w / 2 - 0.05), 0.022, 0, 1); B(0.14, 0.022, d, x * (w / 2 - 0.07), 0, 0);
  } b.add(flatBox(lw, load, ld, f => (f === 2 ? [0, 0.5, 0.5, 0.5] : f === 4 || f === 5 ? [0, 0, 0.5, 0.5] : f === 3 ? null : [0.5, 0, 0.5, 0.5])), 0, 'paper', { pos: [0, base, 0] });
  const g = b.geometry();
  g.low = new Build().add(new THREE.BoxGeometry(lw, load, ld).translate(0, base + load / 2, 0), 0).add(new THREE.BoxGeometry(w, base, d).translate(0, base / 2, 0), 2).geometry();
  const T = noteTones(tone('good'));
  return {
    geometry: g, size: [w, base + load, d], color: 'good', tones: c => [mix(c, 'paper', 0.42), tone('#8a6a3f'), tone('#c49a62'), tone('paper')],
    paint: edges((x, W, H) => {
      const h = H / 2, k = W / 2;
      const face = (X, Y, n, m, strap) => {
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
          const a = k / n, c = h / m; x.fillStyle = css(T[noise(i * 3 + j, n) > 0.5 ? 0 : 2]); x.fillRect(X + i * a, Y + j * c, a, c); x.fillStyle = css('paper');
          if (strap) x.fillRect(X + (i + 0.40) * a, Y + j * c, a * 0.2, c); else x.fillRect(X + i * a, Y + (j + 0.45) * c, a, c * 0.05); x.fillStyle = css(T[1]);
          x.globalAlpha = 0.75; x.fillRect(X + i * a, Y + j * c, 3, c); x.fillRect(X + i * a, Y + j * c, a, 3); x.globalAlpha = 1;
        }
      };
      face(0, 0, cols, rows, true); face(0, h, cols, 10, true); face(k, h, rows, 10, false);
    }, 1024, 1024, 0)
  }; };
KINDS.person.how = 'pop'; KINDS.block.how = 'pop'; KINDS.strap.sound = KINDS.brick.sound = KINDS.ream.sound = 'paper-stack'; KINDS.pallet.sound = 'thump';
Object.assign(KINDS.person, { sound: 'pop-low' }); KINDS.coin.sound = 'coin'; KINDS.note.sound = 'paper-stack'; KINDS.sheet.sound = 'paper-slide';
KINDS.box.sound = KINDS.crate.sound = 'thump'; KINDS.token.sound = 'tick'; KINDS.bar.sound = 'knock'; KINDS.block.sound = 'thump';
const noteTones = c => [mix(c, 'paper', 0.42), mix(c, 'dark', 0.12), mix(c, 'paper', 0.68), tone('paper')],
  woodTones = c => [c, shade(c, -0.20), shade(c, 0.16), shade(c, -0.62)], houseTones = c => [c, shade(c, -0.35), mix('#3c4654', c, 0.10), mix('#5d6b7c', c, 0.18)];

// ------------------------------------------------------------------ money
function coinFace(x, W, inner) {
  const c = W / 2;
  for (let i = 0; i < 44; i++) { const a = i * TAU / 44; x.beginPath(); x.arc(c + Math.cos(a) * W * 0.392, c + Math.sin(a) * W * 0.392, W * 0.0085, 0, TAU); x.fill(); }
  inner(x, W, W);
}
/** A coin. text: up to four letters, or a sign (bank, house, tick, star, chart, person). draw(ctx, w, h): your own relief, white is raised.
 *  stand: on its edge, facing you. inlay: colour of the raised part. reeds: 0 gives a smooth edge. flip(at, { turns: 2, height: 2 }) tosses it.   st.add('coin', { text: 'house' }) */
function coin(P, { text, draw, color = 'brass', r = 0.62, h = 0.15, rim = 0.085, reeds = 64, stand = false, inlay, depth = 1.5, finish = 'metal' }) {
  const e = 0.022, reed = 0.008,
    g = lathe([
      [0, e], [r - rim - 0.02, e, 0.01], [r - rim, 0, 0.014], [r, 0, 0.022], [r, h, 0.022], [r - rim, h, 0.014], [r - rim - 0.02, h - e, 0.01], [0, h - e]
    ], { seg: reeds ? reeds * 4 : 120, n: 3, uvR: r, mod: reeds ? (a, x) => (x > r - 0.0025 ? x - reed * (0.5 - 0.5 * Math.cos(a * reeds)) : x) : undefined });
  g.low = () => lathe([[0, 0], [r, 0], [r, h], [0, h]], { seg: 20, low: false });
  if (stand) put(g, { rot: [90, 0, 0], pos: [0, r, -h / 2] }); const w = P.group('body', [0, 0, 0]);
  P.mesh(new Build().add(g, 0, finish), { color, relief: relief(640, 640, (x, W) => coinFace(x, W, sign(text, draw)), { blur: 3 }), depth, inlay: inlay && tone(inlay) }, w);
  P.anchor('face', stand ? [0, r, h / 2] : [0, h, 0]); P.thud = 'coin'; P.h = h; const tosses = [];
  P.flip = (at, { turns = 2, height = 2.2, dur = 0.9, sfx = 'coin' } = {}) => {
    const t = P.s.at(at); tosses.push([t, dur, turns, height]); P.hit(sfx, t + dur); return P;
  };
  const mid = stand ? r : h / 2;
  P.updates.push(t => {
    let a = 0, y = 0; for (const [q, d, n, H] of tosses) { const p = clamp((t - q) / d); a += p * n * TAU; if (p > 0 && p < 1) y += 4 * H * p * (1 - p); }
    w.rotation.x = a; w.position.set(0, y + mid - Math.cos(a) * mid, -Math.sin(a) * mid);
  });
}
const tokenBody = (b, r, h, k = 4) => {
  const t = PI / 6;
  return b.add(prism(ngon(6, r, t, r * 0.14), h, { holes: [ngon(6, r * 0.80, t, r * 0.09)], b: r * 0.032, nb: Math.min(3, k), n: k }), 0, 'paint').add(prism(ngon(6, r * 0.82, t), h * 0.68, { y: h * 0.16, b: 0 }), 0, 'paint');
};
/** A hexagonal token: painted, never shiny. text: letters or a sign.   st.add('token', { text: 'house', color: 'c3' }) */
function token(P, { text, draw, color = 'accent', r = 0.66, h = 0.17, stand = false, light }) {
  const t = PI / 6, q = r * 0.82, place = g => (stand ? put(g, { rot: [90, 0, 0], pos: [0, r * 0.99, -h / 2] }) : g);
  P.mesh(new Build().add(place(prism(ngon(6, r, t, r * 0.12), h, { holes: [ngon(6, r * 0.80, t, r * 0.08)], b: 0.022 })), 0, 'paint'), { color, tones: c => [c] });
  P.mesh(new Build().add(place(prism(ngon(6, q, t), h * 0.70, { y: h * 0.15, b: 0 })), 0, 'paint'), {
    color, tones: c => [shade(c, -0.10)], relief: relief(560, 646, (x, W, H) => sign(text, draw)(x, W, H), { blur: 3 }), depth: 1.3,
    inlay: light ? tone(light) : mix(color, over(color), 0.94)
  });
  P.anchor('face', stand ? [0, r, h / 2] : [0, h, 0]); P.thud = 'tick';
}
/** One thing on top of the other, in hands that are not quite steady: st.add('stack', { kind: 'sheet', n: 40, cols: 1, gap: 0.5, wob, twist }). kind: sheet, note (a strapped bundle), coin, bar, box, token.
 *  fill(k, at) brings the number on it to k, tint(k, colour, at) paints some, top(k) is its height.   st.add('stack', { kind: 'note', n: 24 }).fill(24, 'one million') */
export const stackLayout = kind => ({
  sheet: { wob: 0.045, twist: 3.5 }, note: { wob: 0.05, twist: 4 }, coin: { wob: 0.05, twist: 360 }, box: { wob: 0.05, twist: 6 }, token: { wob: 0.04, twist: 5 }
}[kind] || {});

// ------------------------------------------------------------------ boxes
/** A drawing of one's own starts with the ink, or with whatever reads on this colour. */
const inked = (draw, ink, ground) => (x, W, H) => { x.save(); x.fillStyle = x.strokeStyle = ink ? css(ink) : over(ground); draw(x, W, H); x.restore(); };
/** A painted block. text: lettering on the front. lid: true makes it a hollow box that opens (parts: lid, slot: inside).   st.add('box', { w: 1.6, text: 'Rent', lid: true }) */
function box(P, { w = 1.2, h = 1, d = 1.2, r = 0.06, color = 'accent', text, draw, ink, lid = false, finish = 'paint' }) {
  if (!lid) { P.mesh(new Build().add(rbox(w, h, d, r, 4), 0, finish), { color }); P.anchor('top', [0, h, 0]); }
  else {
    const t = 0.07;
    P.mesh(new Build().add(prism(rrect(w, d, r + 0.03), h, { holes: [rrect(w - 2 * t, d - 2 * t, r)], b: [r, 0.02] }), 0, finish).add(prism(rrect(w - t, d - t, r), 0.06, { y: 0.02, b: 0 }), 1, finish), { color, tones: three });
    const L = P.group('lid', [0, h, -d / 2 - 0.03]);
    P.mesh(new Build().add(put(prism(rrect(w + 0.07, d + 0.07, r + 0.05), 0.16, { b: [0.015, 0.045] }), { pos: [0, 0.004, d / 2 + 0.03] }), 0, finish), { color }, L);
    P.updates.push(() => { L.rotation.x = -rad(112) * P.v.open; }); P.anchor('slot', [0, 0.08, 0]); P.openSound = 'latch'; P.closeSound = 'thump';
  }
  if (text || draw) P.decal(w * 0.86, h * 0.7, draw ? inked(draw, ink, color) : ((x, W, H) => write(x, text, W / 2, H / 2, H * 0.62, { max: W * 0.94 })), { ink: draw ? undefined : ink || over(color), pos: [0, h * (lid ? 0.46 : 0.5), d / 2 + 0.002], rot: [90, 0, 0] });
}
/** Flat plates. One, or a stack that comes apart: layers: 4 or ['Property', { text: 'Trust', color: 'c3' }, ...] from the bottom up; parts are 0, 1, 2 ...
 *  names: true prints the text on the plates (large and short only; st.label reads better).   st.add('slab', { layers: [...] }).explode('three layers') */
function slab(P, { w = 3, d = 2, h = 0.22, r = 0.16, color = 'white', text, ink, layers, gap = 0.012, names = false, finish = 'paint' }) {
  const L = typeof layers === 'number' ? Array.from({ length: layers }, () => ({})) : layers || [{ text, color, h }], n = L.length; let y = 0;
  L.forEach((q, i) => {
    q = typeof q === 'string' ? { text: q } : q; const c = q.color || (layers ? ['c1', 'c2', 'c3', 'c4'][i % 4] : color), H = q.h || h, g = P.group(String(i), [0, y, 0]);
    P.mesh(new Build().add(prism(rrect(w, d, r), H, { b: Math.min(0.04, H * 0.3), n: 7 }), 0, finish), { color: c }, g);
    if (q.text && (names || !layers)) P.decal(w * 0.9, d * 0.34, (x, W, HH) => write(x, q.text, W / 2, HH / 2, HH * 0.72, { max: W * 0.96 }), { ink: ink || over(c), pos: [0, H + 0.002, d * 0.24], parent: g });
    P.blast.push([g, y, i]); y += H + gap;
  });
  P.gap = 0.6; P.anchor('top', [0, y, 0], P.parts[n - 1]?.obj); P.thud = 'knock';
}
function crateBody(b, w, h, d, { lid = true, nails = true, text, brace = !text, k = 4, fine = true } = {}) {
  const t = 0.05, F = 0.17, n = (g, c, f, at) => b.add(g, c, f, at), rbox = plank(fine);
  n(tiny(prism(rrect(w - 0.07, d - 0.07, 0.01), h - 0.06, { y: 0.03, b: 0, n: 1, holes: [rrect(w - 0.13, d - 0.13, 0.01)] })), 1, 'clay');
  n(tiny(rbox(w - 0.08, 0.05, d - 0.08, 0.005, 1)), 1, 'clay', { pos: [0, 0.03, 0] });
  for (let f = 0; f < 4; f++) { const L = f % 2 ? d : w, D = (f % 2 ? w : d) / 2, ry = f * 90, grain = f % 2 ? 'woodz' : 'woodx',
    at = (x, y, z, rz = 0) => { const a = rad(ry); return { rot: [0, ry, rz], pos: [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)] }; },
    inner = L - 0.02, ph = (h - 0.02) / k; const V0 = (g, c, x, y, z) => n(g, c, grain, at(x, y, z));
    for (let i = 0; i < k; i++) V0(tiny(rbox(inner, ph - 0.016, t, 0.010, 1)), i % 3 === 1 ? 1 : i % 3 ? 2 : 0, 0, 0.01 + i * ph, D - t * 0.6);
    const W = f % 2 ? L - 0.004 : L + t * 1.6;
    V0(tiny(rbox(W, F, t, 0.014, 2)), 0, 0, 0.004, D + t * 0.32); V0(tiny(rbox(W, F, t, 0.014, 2)), 2, 0, h - F - 0.004, D + t * 0.32);
    for (const s of [-1, 1]) n(tiny(rbox(F, h - 2 * F - 0.012, t, 0.014, 2)), 0, 'woody', at(s * (W - F) / 2, F + 0.002, D + t * 0.32));
    if (brace || f) {
      const a = Math.atan2(h - 2 * F, L - 2 * F), len = Math.hypot(h - 2 * F, L - 2 * F) - 0.06;
      const g = tiny(put(rbox(len, F * 0.86, t * 0.8, 0.012, 1), { pos: [0, -F * 0.43, 0] })); put(g, { rot: [0, 0, a * 57.2958 * (f % 2 ? 1 : -1)] });
      n(g, 1, grain, at(0, h / 2, D + t * 0.24));
    }
    if (nails) for (const s of [-1, 1]) for (const y of [F / 2, h - F / 2]) for (const q of [-0.045, 0.045]) n(tiny(put(ball(0.015, 8), { scale: [1, 1, 0.6] })), tone('dark'), 'metal', at(s * (W - F) / 2 + q, y + q * 0.7, D + t * 0.84)); }
  b.lows.push(...new Build().add(new THREE.BoxGeometry(w + t, h, d + t).translate(0, h / 2, 0), 0).lows); if (lid) crateLid(b, w, h, d, fine); return b;
}
const crateLid = (b, w, y, d, fine = true) => {
  const k = 5, W = w + 0.08, D = (d + 0.08) / k, rbox = plank(fine);
  for (let i = 0; i < k; i++) b.add(rbox(W, 0.05, D - 0.014, 0.012, 1), i % 3 === 1 ? 1 : i % 3 ? 2 : 0, 'woodx', { pos: [0, y, (i - (k - 1) / 2) * D] });
  for (const s of [-1, 1]) b.add(tiny(rbox(0.15, 0.045, d + 0.06, 0.012, 2)), 0, 'woodz', { pos: [s * w * 0.34, y + 0.05, 0] }); return b;
};
/** A shipping crate. text is stencilled on the front. open lifts the lid and leans it on the side (parts: lid, slot: inside).   st.add('crate', { text: '4471' }) */
function crate(P, { w = 1.3, h = 1.15, d = 1.3, color = 'wood', text, draw, ink = 'dark' }) {
  P.mesh(crateBody(new Build(), w, h, d, { lid: false, text: text || draw }), { color, tones: woodTones }); const L = P.group('lid', [0, h, 0]);
  P.mesh(crateLid(new Build(), w, 0.004, d), { color, tones: woodTones }, L);
  if (text || draw) P.decal(w - 0.40, h - 0.42, draw ? inked(draw, ink, color) : ((x, W, H) => {
    x.globalAlpha = 0.86; write(x, text, W / 2, H / 2, H * 0.52, { max: W * 0.92, weight: 850, track: 3 }); x.globalCompositeOperation = 'destination-out';
    x.globalAlpha = 1; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(noise(i, 1) * W, noise(i, 2) * H, 0.6 + noise(i, 3) * 2.2, 0, TAU); x.fill(); }
  }), { ink: draw ? undefined : ink, pos: [0, h / 2, d / 2 + 0.012], rot: [90, 0, 0] });
  P.anchor('slot', [0, 0.3, 0]); P.anchor('top', [0, h + 0.1, 0]); P.openSound = 'knock'; P.closeSound = 'knock';
  P.updates.push(() => {
    const p = P.v.open, a = ease('inout')(clamp(p / 0.62)), q = ease('power2.in')(clamp((p - 0.62) / 0.38));
    L.position.set(lerp(0, w * 0.5 + 0.38, a), h + Math.sin(PI * clamp(p / 0.9) * 0.5) * 0.5 * (1 - q) - q * (h - 0.62) + 0.0, 0);
    L.rotation.z = -rad(66) * a - rad(2) * q;
  });
}

// ------------------------------------------------------------------ keeping
/** A safe with a door that opens: the wheel turns, the bolts draw back, then it swings. inside: 'bars', 'notes', 'coins' or null. round: true gives a bank vault door (or st.add('vault')).
 *  parts: door, wheel; points: slot (floor inside), shelf.   st.add('safe', { inside: 'bars' }).open('the safe opens') */
function safe(P, { w = 1.9, h = 1.95, d = 1.45, color = 'c1', inside = 'bars', round = false, trim = 'brass', metal = 'steel', angle = round ? 104 : 118 }) {
  const f = 0.09, ow = round ? 0 : w - 0.42, oh = round ? 0 : h - 0.42, R = Math.min(w, h) * 0.36, cy = f + h / 2, zf = d / 2,
    hole = round ? circle(R, 56).map(p => p) : rrect(ow, oh, 0.09), B = new Build();
  B.add(up(prism(rrect(w, h, round ? 0.12 : 0.13), d, { holes: [hole], b: [0.05, round ? 0.07 : 0.055], nb: 4 }), { pos: [0, cy, -zf] }), 0, 'paint').add(up(prism(rrect(w - 0.12, h - 0.12, 0.1), 0.10, { b: 0 }), { pos: [0, cy, -zf + 0.02] }), 1, 'paint');
  for (const x of [-1, 1]) for (const z of [-1, 1]) B.add(cyl(0.11, f + 0.02, { b: 0.02, seg: 20 }), 3, 'paint', { pos: [x * (w / 2 - 0.22), 0, z * (d / 2 - 0.22)] });
  if (round) {
    B.add(up(lathe([[R + 0.012, 0], [R + 0.21, 0, 0.02], [R + 0.21, 0.045, 0.02], [R + 0.012, 0.045, 0.015]], { seg: 64 }), { pos: [0, cy, zf - 0.005] }), 3, 'metal');
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20; B.add(tiny(put(ball(0.018, 8), { pos: [Math.cos(a) * (R + 0.155), cy + Math.sin(a) * (R + 0.155), zf + 0.042] })), 3, 'metal');
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) B.add(tiny(up(prism(rrect(0.26, 0.26, 0.05), 0.022, { b: [0, 0.012] }), { pos: [x * (w / 2 - 0.20), cy + y * (h / 2 - 0.20), zf - 0.002] })), 2, 'paint').add(tiny(put(ball(0.030, 12), { scale: [1, 1, 0.6], pos: [x * (w / 2 - 0.20), cy + y * (h / 2 - 0.20), zf + 0.02] })), 3, 'metal');
  }
  const floor = round ? cy - R * 0.62 : cy - oh / 2, sw = round ? 2 * Math.sqrt(R * R - (R * 0.62) ** 2) : ow, shelfY = round ? 1e9 : cy + oh * 0.06;
  if (round) B.add(rbox(sw, 0.04, d - 0.2, 0.01, 1), 1, 'paint', { pos: [0, floor - 0.04, -0.05] }); else B.add(rbox(ow, 0.045, d - 0.34, 0.012, 1), 2, 'paint', { pos: [0, shelfY - 0.045, -0.06] });
  P.mesh(B, { color, tones: c => [c, shade(c, -0.36), shade(c, -0.12), round ? tone(metal) : tone('dark')] }); P.anchor('slot', [0, floor, 0.1]);
  P.anchor('shelf', [0, shelfY, 0]);
  if (inside) {
    const I = new Build(), notes = inside === 'notes', coins = inside === 'coins',
      [uw, uh, ud, gap] = notes ? [0.78, 0.12, 0.40, 0.70] : coins ? [0.34, 0.05, 0.34, 0.38] : [0.62, 0.17, 0.27, 0.70],      // one piece: width, height, depth, and from one to the next
      k = Math.min(1, sw * 0.94 / uw), cols = clamp(Math.floor((sw - uw * k) / (gap * k) + 1.001), 1, round ? (coins ? 3 : 1) : coins ? 6 : 3),
      zc = zf - (round ? 0.29 : 0.425), deep = notes || zc - 0.32 - ud / 2 < 0.13 - zf ? 1 : 2,
      one = (x, y, z, r) => {
        const at = { pos: [x, y, z], rot: [0, r, 0] };
        if (notes) bundle(I, uw * k, ud * k, uh, at); else I.add(coins ? cyl(0.17 * k, uh, { b: 0.012, seg: 24, n: 2 }) : ingot(uw * k, uh, ud * k), 0, 'metal', at);
      };
    for (const [f, y, room] of round ? [[0, floor, R * 1.2]] : [[0, floor, shelfY - 0.045 - floor], [1, shelfY, cy + oh / 2 - shelfY]]) {      // as much as goes between the shelves
      const most = Math.floor((room - 0.03) / uh);
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * gap * k, rows = Math.min(most, coins ? 3 + ((c * 5 + f * 3) % 6) : notes ? (f ? 2 : 4) : f ? 2 : 3);
        for (let i = 0; i < rows; i++) {
          if (coins) { one(x + (noise(i, c) - 0.5) * 0.02, y + i * uh, zc - 0.08 + (noise(c, 4) - 0.5) * 0.2, 0); continue; }
          for (let j = 0; j < Math.max(1, deep - (i === rows - 1 && c ? 1 : 0)); j++) one(x, y + i * uh, zc - j * 0.32, (noise(i + c * 5, j + f) - 0.5) * 5);
        }
      }
    }
    P.mesh(I, { color: notes ? 'good' : trim, tones: notes ? noteTones : c => [c] });
  }
  const hx = round ? -R - 0.10 : -ow / 2 - 0.01, D = P.group('door', [hx, cy, zf + (round ? -0.03 : 0.02)]), th = round ? 0.24 : 0.20,
    dw = round ? R * 2 + 0.16 : ow - 0.02, dh = round ? dw : oh - 0.02, cx = round ? -hx : ow / 2 - 0.0 + 0.01, G = new Build(), z0 = round ? -0.10 : -th + 0.045,
    front = z0 + th, beside = !round && dh < 1.3 && dw > 1.05, hk = round ? 1 : Math.min(1, beside ? dw / 1.27 : dh / 1.344, dw / 0.68, dh / 0.68),      // a low door has its dial beside the wheel, a small one has smaller fittings
    dial = [cx - (beside ? dw * 0.22 : 0), beside ? 0 : dh * 0.24], turner = [cx + (beside ? dw * 0.16 : 0), round || beside ? 0 : -dh * 0.12];
  if (round) {
    G.add(up(lathe([
      [0, 0], [R - 0.05, 0, 0.02], [R - 0.02, 0.13, 0.01], [dw / 2, 0.135, 0.02], [dw / 2, th, 0.035], [dw / 2 - 0.09, th, 0.02], [dw / 2 - 0.11, th - 0.035, 0.01],
      [0, th - 0.035]
    ], { seg: 64 }), { pos: [cx, 0, z0] }), 2, 'metal').add(up(cyl(R * 0.80, 0.02, { b: 0.006, seg: 48 }), { pos: [cx, 0, front - 0.036] }), 3, 'paint');
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + 0.314;
      G.add(tiny(tube([[cx + Math.cos(a) * 0.24, Math.sin(a) * 0.24, front - 0.005], [cx + Math.cos(a) * R * 0.76, Math.sin(a) * R * 0.76, front - 0.005]], 0.026, { bend: 0, radial: 8 })), 2, 'metal');
      G.add(tiny(put(ball(0.045, 12), { pos: [cx + Math.cos(a) * R * 0.76, Math.sin(a) * R * 0.76, front - 0.002] })), 2, 'metal');
    }
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24; G.add(tiny(put(ball(0.014, 8), { pos: [cx + Math.cos(a) * (dw / 2 - 0.045), Math.sin(a) * (dw / 2 - 0.045), front - 0.002] })), 2, 'metal');
    }
  }
  else {
    G.add(up(prism(rrect(dw, dh, 0.075), th, { b: [0.02, 0.04], nb: 4 }), { pos: [cx, 0, z0] }), 0, 'paint').add(up(prism(rrect(dw - 0.26, dh - 0.26, 0.06), 0.03, { b: [0, 0.018] }), { pos: [cx, 0, front - 0.002] }), 2, 'paint');
    for (const x of [-1, 1]) for (const y of [-1, 1]) G.add(tiny(put(ball(0.026, 10), { scale: [1, 1, 0.55], pos: [cx + x * (dw / 2 - 0.07), y * (dh / 2 - 0.07), front] })), 3, 'metal');
    G.add(tiny(put(prism(rrect(dw - 0.30, dh - 0.26, 0.05), 0.03, { b: [0, 0.014] }), { rot: [-90, 0, 0], pos: [cx - 0.02, 0, z0 + 0.002] })), 1, 'paint').add(tiny(put(rbox(0.10, dh - 0.36, 0.05, 0.02, 2), { pos: [cx + dw / 2 - 0.13, -(dh - 0.36) / 2, z0 - 0.02] })), 3, 'metal');
  }
  for (const y of [-1, 1]) {
    G.add(tiny(put(cyl(0.05, 0.26, { b: 0.012, seg: 18 }), { pos: [0, y * dh * 0.32 - 0.13, 0.03] })), 3, 'metal');
    if (round) G.add(tiny(rbox(0.30, 0.12, 0.07, 0.02, 2)), 3, 'metal', { pos: [0.15, y * dh * 0.32 - 0.06, 0.05] });
  }
  P.mesh(G, { color, tones: c => [c, shade(c, -0.3), round ? tone(metal) : shade(c, 0.10), round ? mix('dark', c, 0.12) : tone(metal)] }, D);
  if (!round) {
    const bolts = new THREE.Group(); D.add(bolts); const K = new Build();
    for (const y of [-0.3, 0, 0.3]) K.add(tiny(put(cyl(0.045, 0.24, { b: 0.012, seg: 16 }), { rot: [0, 0, -90], pos: [cx + dw / 2 - 0.12, y * dh, z0 + th * 0.42] })), 0, 'metal');
    P.mesh(K, { color: metal }, bolts);
    P.updates.push(() => { bolts.position.x = -0.13 * (ease('inout')(clamp(P.v.open / 0.34)) - ease('inout')(clamp((P.v.open - 0.72) / 0.28))); }); const S = new Build();
    S.add(up(cyl(0.15 * hk, 0.07, { b: 0.02, seg: 40 }), { pos: [...dial, front + 0.02] }), 0, 'metal').add(tiny(up(cyl(0.055 * hk, 0.06, { b: 0.015, seg: 20 }), { pos: [...dial, front + 0.085] })), 0, 'metal');
    P.mesh(S, { color: trim }, D);
    P.decal(0.27 * hk, 0.27 * hk, (x, W) => {
      x.translate(W / 2, W / 2); for (let i = 0; i < 40; i++) { x.fillRect(-W * 0.008, -W * 0.48, W * 0.016, W * (i % 5 ? 0.06 : 0.11)); x.rotate(TAU / 40); }
    }, { ink: 'dark', parent: D, pos: [...dial, front + 0.092], rot: [90, 0, 0], res: 700 });
  }
  const W = P.group('wheel', [...turner, front + (round ? 0.02 : 0.03)], D), wr = round ? 0.20 : 0.19, H = new Build(), spokes = round ? 5 : 4;
  H.add(up(cyl(0.055, 0.10, { b: 0.015, seg: 24 }), {}), 0, 'metal').add(put(tube(circle(wr, 24).map(([x, y]) => [x, y, 0.085]), 0.022, { closed: true, bend: 0, radial: 10 }), {}), 0, 'metal');
  for (let i = 0; i < spokes; i++) {
    const a = i * TAU / spokes + PI / 2;
    H.add(tiny(tube([[0, 0, 0.07], [Math.cos(a) * (wr + 0.07), Math.sin(a) * (wr + 0.07), 0.085]], 0.018, { bend: 0, radial: 8 })), 0, 'metal').add(tiny(put(ball(0.034, 14), { pos: [Math.cos(a) * (wr + 0.08), Math.sin(a) * (wr + 0.08), 0.085] })), 0, 'metal');
  }
  P.mesh(H, { color: trim }, W); W.scale.setScalar(hk);
  P.updates.push(() => {
    const p = P.v.open; W.rotation.z = -PI * 1.1 * ease('inout')(clamp(p / 0.36)); D.rotation.y = -rad(angle) * ease('inout')(clamp((p - 0.28) / 0.72));
  });
  P.openSound = null; P.closeSound = null; P.thud = 'thump-deep'; const o = P.open.bind(P), c = P.close.bind(P);
  P.open = (at, q = {}) => {
    const t = P.s.at(at), dur = q.dur ?? 1.7; if (q.sfx !== false) { P.hit('latch', t + 0.05); P.hit('vault', t + dur * 0.26, -3); }
    return o(at, { dur, ease: 'none', ...q, sfx: null });
  };
  P.close = (at, q = {}) => {
    const t = P.s.at(at), dur = q.dur ?? 1.3; if (q.sfx !== false) P.hit('thump-deep', t + dur * 0.72, -3); return c(at, { dur, ease: 'none', ...q, sfx: null });
  };
}
const vault = (P, o) => safe(P, { w: 2.2, h: 2.2, d: 1.1, round: true, color: 'sand', ...o });

// ------------------------------------------------------------------ paper
/** A ledger that opens. rows: [['12 Jan', 'Rent', '1,200'], ...] for the right page, left: rows for the left page, heads: column names, title: on the cover.
 *  lines: how many rows a page has room for (fewer is larger). open(at) turns the cover over. write(k, at) brings in the first k rows, one after another; without it they are there from the start. part: cover.   st.add('ledger', { rows }).open('open the book') */
function ledger(P, { w = 1.55, d = 2.05, h = 0.30, color = 'c1', title = 'Ledger', rows = [], left = [], heads = ['Date', 'Entry', 'Amount'], lines = 7, trim = 'brass' }) {
  const c = 0.035, pw = w - 0.07, pd = d - 0.10, ph = h / 2 - c, prof = u => ph * (0.80 + 0.20 * Math.sin(clamp(u / 0.13) * PI / 2)) - 0.012 * u,
    num = { r: rows.length, l: left.length }, W = 900, H = Math.round(W * pd / pw), tones = q => [q, tone('paper'), shade(q, -0.12), tone(trim)];
  const m = W * 0.07, lh = H / (lines + 2.1), top = lh * 1.45, body = { fam: '--f-body', least: 0.68 }; let nums = 0;       // nums: the width that the figures need
  const draw = (x, list, n) => {
    if (!nums) {
      x.font = font(lh * 0.53, 560, '--f-body'); for (const r of [...rows, ...left]) nums = Math.max(nums, x.measureText(String(r[2] ?? '')).width);
      x.font = font(lh * 0.36, 700, '--f-body'); nums = clamp(Math.max(nums, x.measureText(String(heads[2] ?? '')).width), W * 0.12, W * 0.36);
    }
    const X = [m, W * 0.30, W - m], split = W - m - nums - W * 0.03, wide = [W * 0.20, split - W * 0.32, nums], ink = '#23262c';
    x.globalAlpha = 1; x.fillStyle = css('paper'); x.fillRect(0, 0, W, H);
    x.fillStyle = css('c1'); x.globalAlpha = 0.22; for (let i = 1; i <= lines; i++) x.fillRect(m, top + i * lh, W - 2 * m, 2);
    x.fillStyle = css('c2'); x.globalAlpha = 0.35; for (const a of [W * 0.275, split]) x.fillRect(a, lh * 0.7, 2, H - lh * 1.4);
    x.globalAlpha = 1; x.fillStyle = ink;
    heads.slice(0, 3).forEach((q, i) => write(x, q, X[i], lh, lh * 0.36, { ...body, align: i === 2 ? 'right' : 'left', weight: 700, max: wide[i] }));
    x.fillRect(m, top - 4, W - 2 * m, 5);
    list.forEach((r, i) => {
      const p = clamp(n - i); if (p <= 0) return; x.save(); x.beginPath(); x.rect(0, top + i * lh, m + (W - m) * p, lh + 2); x.clip();
      r.slice(0, 3).forEach((q, k) => write(x, q, X[k], top + (i + 0.52) * lh, lh * 0.53, { ...body, align: k === 2 ? 'right' : 'left', weight: 560, max: wide[k], ...(/\d/.test(q) && { least: 0 }) }));      // names may be cut, figures never
      x.restore();
    });
  }, page = (list, n) => canvasTex(W, H, x => draw(x, list, n));
  const half = (flip, tex, to) => { const F = g => (flip ? mirror(g) : g), b = new Build(); b.add(F(put(prism(rrect(w, d, [0.02, 0.07, 0.07, 0.02]), c, { b: 0.012, n: 4 }), { pos: [w / 2, 0, 0] })), 0, 'paint'); for (const z of [-1, 1]) {
    const X = w + 0.007, q = z * (d / 2 + 0.007);
    b.add(tiny(F(prism([[X, q], [X - 0.21, q], [X, q - z * 0.21]], c + 0.012, { b: 0.006, nb: 1, y: -0.004 }))), 3, 'metal');
  }
    for (const [k, lo, hi] of [[0.985, 0, 0.34], [1, 0.36, 0.67], [0.99, 0.69, 1]]) {
      const A = [], B = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * k; A.push([u * pw, prof(u) * hi]); B.push([u * pw, prof(u) * lo]); }
      b.add(F(up(prism([...B, ...A.reverse()], pd * k, { b: 0, crease: 30 }), { pos: [0.01, c, -pd * k / 2] })), 1, 'paper');
    }
    P.mesh(b, { color, tones }, to);
    const s = put(sheet(pw * 0.985, pd * 0.985, u => prof(u * 0.985) + 0.003, { nu: 22, nv: 1, t: 0.001 }), { pos: [pw * 0.4925 + 0.01, c, 0] });
    if (flip) { const U = s.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, 1 - U.getX(i)); }
    P.mesh(new Build().add(tiny(F(s)), new THREE.Color(1, 1, 1), 'paper'), { map: tex }, to); };
  const Rt = page(rows, num.r), Lt = page(left, num.l), turn = P.group('cover', [0, h / 2, 0]), front = P.group(null, [0, -h / 2, 0], turn),
    spine = P.group(null, [-c / 2, c / 2, 0]);
  half(false, Rt, P.rig); half(true, Lt, front);
  P.mesh(new Build().add(put(rbox(c, h, d - 0.012, 0.014, 2), { pos: [0, -c / 2, 0] }), 0, 'paint'), { color, tones: q => [shade(q, -0.12)] }, spine);
  P.decal(w * 0.66, 0.44, (x, a, b) => {
    x.fillStyle = css(trim); box2(x, 0, 0, a, b, 14); x.fillStyle = css('paper'); box2(x, 10, 10, a - 20, b - 20, 8); x.fillStyle = '#23262c';
    write(x, title, a / 2, b / 2, b * 0.46, { max: a * 0.82, weight: 750 });
  }, { parent: front, pos: [-w * 0.52, -0.002, -d * 0.17], rot: [0, 0, 180] });
  P.updates.push(() => {
    const p = P.v.open; turn.rotation.z = -PI * (1 - p); spine.rotation.z = PI / 2 * ease('sine.inOut')(p);
  });      // the front half is modelled open, on the left, and starts folded over the back half
  P.write = (k, at, { page: side = 'right', dur, sfx = 'pencil' } = {}) => {
    const key = side === 'left' ? 'l' : 'r'; if (!P['wrote' + key]) { P['wrote' + key] = true; num[key] = 0; P['last' + key] = 0; }
    const n = Math.abs(k - P['last' + key]); P['last' + key] = k; P.s.tl.to(num, { [key]: k, duration: dur ?? 0.5 * Math.max(1, n), ease: 'none' }, P.s.at(at));
    P.hit(sfx, at, -6); return P;
  };
  const was = [num.r, num.l];
  P.updates.push(() => {
    [[Rt, rows, num.r], [Lt, left, num.l]].forEach(([T, list, n], i) => {
      n = +n.toFixed(3); if (n !== was[i]) { was[i] = n; draw(T.image.getContext('2d'), list, n); T.needsUpdate = true; }
    });
  });
  P.anchor('page', [w * 0.5, h / 2 + 0.02, 0]); P.openSound = 'page'; P.closeSound = 'thump'; P.thud = 'thump';
}
/** A payment or identity card, standing or lying. title, number and name are printed; draw(ctx, w, h) replaces the print and the chip.   st.add('card', { title: 'Company card', stand: true }) */
function card(P, { w = 1.90, h = 1.20, t = 0.045, color = 'c1', title = '', number = '4471', name = '', draw, chip = !draw, stand = true, lean = 12, ink }) {
  const g = P.group('body', [0, 0, 0]); if (stand) { g.rotation.x = -rad(lean); g.position.y = 0.004; } const at = q => (stand ? up(q, { pos: [0, h / 2, 0] }) : q);
  P.mesh(new Build().add(at(prism(rrect(w, h, 0.09), t, { b: 0.012, n: 6 })), 0, 'paint'), { color }, g);
  if (chip) {
    const cw = 0.27, ch = 0.21, x = -w / 2 + 0.33, y = 0.10,
      b = new Build().add(at(put(prism(rrect(cw, ch, 0.045), 0.006, { b: 0.003, nb: 1 }), { pos: [x, t, -y] })), 0, 'metal');
    P.mesh(b, { color: 'brass' }, g);
  }
  P.decal(w, h, draw ? inked(draw, ink, color) : ((x, W, H) => {
    const c = ink ? css(ink) : over(color), k = H; x.fillStyle = c;
    if (title) write(x, title, W * 0.07, k * 0.17, k * 0.115, { align: 'left', max: W * 0.7, weight: 750 }); x.strokeStyle = c; x.lineWidth = k * 0.016;
    x.lineCap = 'round';
    if (chip) {
      for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(W * 0.262, k * 0.417, k * (0.035 + i * 0.032), -0.75, 0.75); x.stroke(); } x.save();
      x.strokeStyle = 'rgba(40,28,0,.55)'; x.lineWidth = k * 0.006;
      const a = (0.33 - 0.135) / w * W, b = k * (0.5 - (0.10 + 0.105) / h), p = 0.27 / w * W, q = 0.21 / h * k;
      for (const f of [0.33, 0.66]) { x.beginPath(); x.moveTo(a, b + q * f); x.lineTo(a + p, b + q * f); x.stroke(); }
      for (const f of [0.36, 0.64]) { x.beginPath(); x.moveTo(a + p * f, b); x.lineTo(a + p * f, b + q); x.stroke(); } x.restore();
    }
    if (number) {
      for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(W * 0.085 + i * k * 0.053 + Math.floor(i / 4) * k * 0.055, k * 0.70, k * 0.014, 0, TAU); x.fill(); }
      write(x, number, W * 0.085 + k * 0.80, k * 0.70, k * 0.10, { align: 'left', weight: 650, fam: '--f-num' });
    }
    if (name) { x.globalAlpha = 0.88; write(x, name, W * 0.07, k * 0.87, k * 0.085, { align: 'left', weight: 600, max: W * 0.6, fam: '--f-body' }); }
  }), { ...(stand ? { pos: [0, h / 2, t + 0.0075], rot: [90, 0, 0] } : { pos: [0, t + 0.0075, 0] }), parent: g });
  P.thud = 'knock';
}

// ------------------------------------------------------------------ screens
/** A simple app drawn from a list, for a phone or laptop that is seen from a distance (for a screen that must be read, use st.mount with real HTML).
 *  [{ title: 'Pocket' }, { big: '£240.00', note: 'Rent received' }, { row: ['Rent', '+£240'] }, { bubble: 'Can I buy one?', me: true }, { chart: [3, 5, 4, 8] }, { button: 'Buy' }, { check: 'Done' }] */
export const ui = (list, { paper = '#ffffff', ink = '#16181d', soft = '#6b727d', line = '#e6e8ec', hue = 'accent' } = {}) => (x, W, H) => {
  const m = W * 0.075, u = Math.min(W, H * 0.62) / 9.4, c = css(hue); let y = H > W ? H * 0.075 : m; x.fillStyle = paper; x.fillRect(0, 0, W, H);
  const T = (q, X, Y, s, o) => write(x, q, X, Y, s, { align: 'left', fam: '--f-body', weight: 650, max: W - 2 * m, least: /^[^a-z]*\d[^a-z]*$/i.test(q) ? 0 : 0.75, ...o });      // words may be cut, figures never
  for (let q of list) { x.fillStyle = ink; if (typeof q !== 'object') q = { row: [String(q)] };
    if (q.title) { T(q.title, m, y + u * 0.55, u * 0.92, { weight: 750 }); y += u * 1.35; x.fillStyle = line; x.fillRect(0, y, W, 3); y += u * 0.5; }
    if (q.big) { T(q.big, m, y + u * 1.05, u * 1.9, { weight: 800, fam: '--f-num' }); y += u * 2.3; }
    if (q.note) { x.fillStyle = soft; T(q.note, m, y + u * 0.25, u * 0.62, { weight: 520 }); y += u * 1.0; }
    if (q.row) {
      let used = 0;
      if (q.row[1]) {
        x.fillStyle = /^\+/.test(q.row[1]) ? css('good') : ink;
        used = u * 0.5 + T(q.row[1], W - m, y + u * 0.6, u * 0.68, { align: 'right', fam: '--f-num', max: W * 0.5 });
      }
      x.fillStyle = ink; T(q.row[0], m, y + u * 0.6, u * 0.68, { weight: 560, max: W - 2 * m - used });
      y += u * 1.22; x.fillStyle = line; x.fillRect(m, y - 2, W - 2 * m, 2);
    }
    if (q.bubble) {
      x.font = font(u * 0.66, 520, '--f-body'); const words = q.bubble.split(' '), L = [''];
      for (const w of words) { const s = (L.at(-1) + ' ' + w).trim(); if (x.measureText(s).width > W * 0.62) L.push(w); else L[L.length - 1] = s; }
      const bw = Math.max(...L.map(s => x.measureText(s).width)) + u * 1.0, bh = L.length * u * 0.88 + u * 0.7, X = q.me ? W - m - bw : m;
      x.fillStyle = q.me ? c : '#eef0f3'; box2(x, X, y, bw, bh, u * 0.5); x.fillStyle = q.me ? over(hue) : ink;
      L.forEach((s, i) => T(s, X + u * 0.5, y + u * 0.79 + i * u * 0.88, u * 0.66, { weight: 520 })); y += bh + u * 0.36;
    }
    if (q.chart) {
      const h = q.h || u * 3.4, a = Math.max(...q.chart), w = (W - 2 * m) / q.chart.length;
      q.chart.forEach((v, i) => {
        x.fillStyle = i === q.chart.length - 1 ? c : '#cfd4db'; box2(x, m + i * w + w * 0.12, y + h * (1 - v / a), w * 0.76, h * v / a, u * 0.12);
      });
      y += h + u * 0.6;
    }
    if (q.button) {
      const h = u * 1.5, Y = q.end === false ? y : Math.max(y, H - m - h - (H > W ? u * 0.4 : 0)); x.fillStyle = c; box2(x, m, Y, W - 2 * m, h, u * 0.42);
      x.fillStyle = over(hue); write(x, q.button, W / 2, Y + h / 2, u * 0.76, { weight: 700, fam: '--f-body', max: W * 0.74, least: 0.7 }); y = Y + h + u * 0.4;
    }
    if (q.check) {
      const r = u * 1.5, X = W / 2, Y = y + r + u * 0.6; x.fillStyle = css('good'); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.strokeStyle = '#fff';
      x.lineWidth = r * 0.2; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X - r * 0.42, Y + r * 0.04); x.lineTo(X - r * 0.1, Y + r * 0.36);
      x.lineTo(X + r * 0.46, Y - r * 0.32); x.stroke(); x.fillStyle = ink;
      write(x, q.check, X, Y + r + u * 0.95, u * 0.9, { weight: 700, fam: '--f-body', max: W - 2 * m }); y = Y + r + u * 1.8;
    }
    if (q.gap) y += q.gap * u; } };
/** Screens that change: display(draw or ui list, at, { how: 'push' | 'cut' }). */
function screen(P, tex, W, H, first) {
  const f = q => (Array.isArray(q) ? ui(q) : q || ui([])), L = [[-1, f(first), 0]], x = tex.image.getContext('2d'); let was = '0';
  P.display = (q, at, { how = 'push', dur = 0.45, sfx = null } = {}) => {
    const t = P.s.at(at); L.push([t, f(q), how === 'push' ? dur : 0]); L.sort((a, b) => a[0] - b[0]); P.hit(sfx, t); return P;
  };
  P.updates.push(t => {
    let i = 0; while (i < L.length - 1 && L[i + 1][0] <= t) i++; const p = L[i][2] ? clamp((t - L[i][0]) / L[i][2]) : 1, sig = i + ':' + p.toFixed(3);
    if (sig === was) return; was = sig; const e = ease('move')(p); x.setTransform(1, 0, 0, 1, 0, 0);
    if (p < 1) { x.setTransform(1, 0, 0, 1, -W * 0.3 * e, 0); L[i - 1][1](x, W, H); x.setTransform(1, 0, 0, 1, W * (1 - e), 0); } x.save(); x.beginPath();
    x.rect(0, 0, W, H); x.clip(); L[i][1](x, W, H); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); tex.needsUpdate = true;
  });
}
/** A phone. screen: a list for ui(), draw(ctx, w, h) at 600 px wide, or nothing. display(next, at) changes it, st.mount(phone, html) puts real HTML on it.
 *  stand: upright and leaning back a little; false: flat on its back. part: screen.   st.add('phone', { screen: [{ title: 'Pocket' }, { big: '£240' }] }) */
function phone(P, { w = 1.04, h = 2.14, t = 0.11, color = 'dark', screen: S, stand = true, lean = 9 }) {
  const g = P.group('body'), r = 0.165, Z = t / 2; g.rotation.x = stand ? -rad(lean) : -PI / 2; g.position.set(0, stand ? Math.sin(rad(lean)) * Z : Z, stand ? 0 : h / 2);
  const at = (q, x, y, z) => up(q, { pos: [x, y, z] });
  const b = new Build().add(at(prism(rrect(w, h, r), t, { b: 0.030, nb: 4, n: 9 }), 0, h / 2, -Z), 0, 'paint').add(tiny(at(prism(rrect(w - 0.034, h - 0.034, r - 0.017), 0.004, { b: 0, n: 9 }), 0, h / 2, Z - 0.001)), 1, 'paint');
  for (const [y, L] of [[h * 0.66, 0.26], [h * 0.80, 0.13]]) b.add(tiny(rbox(0.022, L, 0.04, 0.010, 2)), 0, 'paint', { pos: [w / 2 + 0.003, y, 0] });
  b.add(tiny(rbox(0.42, 0.44, 0.04, 0.019, 2)), 2, 'paint', { pos: [w / 2 - 0.30, h - 0.54, -Z - 0.006] });
  for (const y of [0, 0.19]) b.add(tiny(put(cyl(0.075, 0.03, { b: 0.01, seg: 24 }), { rot: [-90, 0, 0], pos: [w / 2 - 0.38, h - 0.41 - y, -Z - 0.02] })), 1, 'paint');
  P.mesh(b, { color, tones: c => [c, tone('#0c0d10'), shade(c, 0.10)] }, g);
  const sw = w - 0.088, sh = h - 0.088, W = 600, H = Math.round(W * sh / sw), tex = canvasTex(W, H, (Array.isArray(S) ? ui(S) : S) || ui([])),
    sc = P.mesh(new Build().add(tiny(at(prism(rrect(sw, sh, r - 0.044), 0.002, { b: 0, n: 9 }), 0, h / 2, Z + 0.0035)), new THREE.Color(1, 1, 1), 'screen'), { map: tex }, g);
  P.define('screen', sc);
  P.mesh(new Build().add(tiny(at(prism(rrect(0.24, 0.062, 0.031), 0.002, { b: 0, n: 6 }), 0, h - 0.115, Z + 0.006)), tone('#0c0d10'), 'paint'), {}, g);
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, q]) => new V(a * sw / 2, h / 2 + q * sh / 2, Z + 0.0055));
  P.screen = { obj: g, corners: c, w: 390, h: 390 * sh / sw, r: (r - 0.044) / sw }; screen(P, tex, W, H, S); P.thud = 'knock';
}
/** A laptop. It stands open; open: false starts it shut and open(at) lifts the lid. screen, display and st.mount work as on the phone (1000 px wide). parts: lid, screen.   st.add('laptop', { screen: draw }) */
function laptop(P, { w = 3.04, d = 2.10, color = 'silver', screen: S, open = true, angle = 108 }) {
  const t = 0.085, h = d - 0.06, e = d / 2.10, q = Math.min(w / 3.04, e), b = new Build().add(prism(rrect(w, d, 0.13), t, { b: [0.03, 0.022], n: 7 }), 0, 'paint'), kz = -0.36 * e, cols = 14, pitch = 0.186 * q, slit = 0.032 * q,
    K = (x, z, kw, kd = 0.152 * q) => b.add(tiny(prism(rrect(kw, kd, 0.022, x, -z), 0.017, { y: t + 0.001, b: [0, 0.006], nb: 1, n: 2 })), 2, 'clay');
  b.add(tiny(prism(rrect(cols * pitch + 0.05, 5 * pitch + 0.04, 0.05, 0, -kz), 0.003, { y: t - 0.001, b: 0 })), 3, 'clay');
  for (let r = 0; r < 5; r++) {
    const z = kz + (r - 2) * pitch, L = -cols * pitch / 2;
    if (r === 4) { let x = L; for (const k of [1, 1, 1, 1.3, 5.4, 1.3, 1, 1, 1]) { K(x + k * pitch / 2, z, k * pitch - slit); x += k * pitch; } continue; }
    const lead = [1, 1.5, 1.8, 2.3][r], tail = [1, 1.5, 1.2, 1.7][r], n = Math.round(cols - lead - tail); let x = L;
    for (const k of [lead, ...Array(n).fill((cols - lead - tail) / n), tail]) { K(x + k * pitch / 2, z, k * pitch - slit); x += k * pitch; }
  }
  b.add(tiny(prism(rrect(1.08 * q, 0.64 * e, 0.06 * q, 0, -0.60 * e), 0.002, { y: t - 0.0005, b: 0 })), 1, 'paint');
  P.mesh(b, { color, tones: c => [c, shade(c, 0.22), tone('rubber'), shade(c, -0.30)] });
  const L = P.group('lid', [0, t + 0.012, -d / 2 + 0.05]), at = (q, z) => up(q, { pos: [0, h / 2, z] }), T = 0.05;
  P.mesh(new Build().add(at(prism(rrect(w, h, 0.12), T, { b: [0.022, 0.014], n: 7 }), -T), 0, 'paint').add(tiny(at(prism(rrect(w - 0.03, h - 0.03, 0.105), 0.003, { b: 0, n: 7 }), -0.001)), 1, 'paint').add(tiny(put(cyl(0.035, w * 0.72, { b: 0.004, seg: 14 }), { rot: [0, 0, 90], pos: [w * 0.36, -0.004, -0.028] })), 2, 'paint'), { color, tones: c => [c, tone('#0f1013'), shade(c, -0.45)] }, L);
  const sw = w - 0.15, sh = h - 0.20, W = 1200, H = Math.round(W * sh / sw), cy = h / 2 + 0.02, tex = canvasTex(W, H, (Array.isArray(S) ? ui(S) : S) || ui([])),
    sc = P.mesh(new Build().add(tiny(up(prism(rrect(sw, sh, 0.03), 0.002, { b: 0 }), { pos: [0, cy, 0.0032] })), new THREE.Color(1, 1, 1), 'screen'), { map: tex }, L);
  P.define('screen', sc);
  P.screen = { obj: L, corners: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, q]) => new V(a * sw / 2, cy + q * sh / 2, 0.005)), w: 1000, h: 1000 * sh / sw, r: 0.01 };
  screen(P, tex, W, H, S); P.v.open = open === false ? 0 : 1; P.updates.push(() => { L.rotation.x = rad(90 - angle * P.v.open); }); P.openSound = 'click-soft';
  P.closeSound = 'click'; P.thud = 'knock';
}

// ------------------------------------------------------------------ buildings
/** Walls with real window openings. Slots: 0 wall, 1 trim, 2 and 3 glass. */
function tower(b, { w, d, floors, cols, fh, plain = false, base = 0.12 }) {
  const H = floors * fh + base + 0.06, t = 0.06;
  for (let f = 0; f < 4; f++) { const L = f % 2 ? d : w, D = (f % 2 ? w : d) / 2, k = Math.max(1, Math.round(cols * L / w)), cw = L / k, ww = cw * 0.56, wh = fh * 0.60,
    holes = [], spots = [], a = rad(f * 90), at = (g, x, y, z) => put(g, { rot: [0, f * 90, 0], pos: [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)] });
    for (let i = 0; i < floors; i++) for (let j = 0; j < k; j++) {
      const X = (j - (k - 1) / 2) * cw, Y = base + (i + 0.54) * fh - H / 2; holes.push(rrect(ww, wh, 0, X, Y)); spots.push([X, Y + H / 2]);
      if (!plain && noise(i * 7 + j, f + 3) > 0.62) b.add(tiny(at(up(prism(rrect(ww + 0.01, wh * (noise(j, i) > 0.5 ? 1.02 : 0.55), 0), 0.004, { b: 0, n: 1 })), X, Y + H / 2 + (noise(j, i) > 0.5 ? 0 : wh * 0.23), D - t + 0.004)), 3, 'paint');
    }
    if (plain === 'flat') { for (const [X, Y] of spots) b.add(tiny(at(new THREE.PlaneGeometry(ww, wh), X, Y, D + 0.003)), 2, 'paint'); continue; }
    b.add(tiny(at(up(prism(rrect(L, H, 0), t, { b: 0, n: 1, holes })), 0, H / 2, D - t)), 0, 'paint');
    b.add(tiny(at(up(prism(rrect(L - 2 * t, H - 0.02, 0), 0.004, { b: 0, n: 1 })), 0, H / 2, D - t)), 2, 'paint'); }
  if (plain === 'flat') b.add(new THREE.BoxGeometry(w, H, d).translate(0, H / 2, 0), 0, 'paint'); else b.add(rbox(w - 0.02, H, d - 0.02, 0.001, 1), 2, 'paint', { scale: [0.90, 0.995, 0.90] });
  b.lows[b.lows.length - 1] = new Build().add(new THREE.BoxGeometry(w, H, d).translate(0, H / 2, 0), 0).lows[0];
  b.add(tiny(prism(rrect(w + 0.05, d + 0.05, 0.02), 0.10, { y: H - 0.02, holes: [rrect(w - 0.12, d - 0.12, 0.01)], b: 0.012, nb: 2 })), 1, 'paint').add(tiny(rbox(w - 0.06, 0.03, d - 0.06, 0.002, 1)), 1, 'paint', { pos: [0, H - 0.02, 0] }).add(tiny(rbox(w + 0.07, Math.min(0.10, base * 0.62), d + 0.07, 0.012, 2)), 1, 'paint');
  b.H = H; return b;
}
/** A block of flats or offices. sign: letters on a board over the door. door: its colour.   st.add('block', { floors: 6, sign: 'Riverside 12' }) */
function block(P, { w = 1.5, d = 1.35, floors = 6, cols = 4, fh = 0.36, color = 'white', trim, sign: text, door = 'accent' }) {
  const b = new Build(), tones = c => { const q = houseTones(c); return [q[0], trim ? tone(trim) : shade(c, -0.10), q[2], q[3]]; }, y0 = 0.10;
  tower(b, { w, d, floors, cols, fh, base: y0 + 0.42 }); const H = b.H;
  b.add(tiny(rbox(0.42, 0.20, 0.36, 0.015, 2)), 1, 'paint', { pos: [-w * 0.18, H - 0.01, -d * 0.12] }).add(tiny(cyl(0.10, 0.24, { b: 0.015, seg: 20 })), 1, 'paint', { pos: [w * 0.22, H - 0.01, d * 0.10] }).add(tiny(rbox(0.56, 0.035, 0.15, 0.01, 2)), 1, 'paint', { pos: [0, y0 + 0.41, d / 2 + 0.05] }).add(tiny(rbox(0.50, 0.05, 0.16, 0.01, 2)), 1, 'paint', { pos: [0, 0, d / 2 + 0.10] });
  for (const s of [-1, 1]) b.add(tiny(rbox(w * 0.24, 0.26, 0.012, 0.004, 1)), 2, 'paint', { pos: [s * w * 0.32, y0 + 0.07, d / 2 - 0.004] }).add(tiny(up(prism(rrect(w * 0.24 + 0.05, 0.31, 0.01), 0.022, { b: 0.005, nb: 1, holes: [rrect(w * 0.24, 0.26, 0)] }), { pos: [s * w * 0.32, y0 + 0.20, d / 2 - 0.004] })), 1, 'paint');
  P.mesh(b, { color, tones });
  P.mesh(new Build().add(tiny(rbox(0.36, 0.38, 0.03, 0.006, 1)), 0, 'paint', { pos: [0, y0 + 0.01, d / 2 + 0.004] }).add(tiny(rbox(0.012, 0.36, 0.034, 0.002, 1)), 1, 'paint', { pos: [0, y0 + 0.02, d / 2 + 0.005] }), { color: door, tones: c => [c, shade(c, -0.4)] });
  P.define('door', P.rig.children.at(-1)); P.anchor('roof', [0, H + 0.08, 0]); P.anchor('door', [0, 0.25, d / 2 + 0.03]);
  if (text) {
    const g = P.group('sign', [0, H + 0.10, d / 2 - 0.10]), W = Math.max(w * 0.92, 0.9);
    P.mesh(new Build().add(tiny(rbox(W, 0.30, 0.05, 0.015, 2)), 0, 'paint', { pos: [0, 0.04, 0] }).add(tiny(rbox(0.03, 0.08, 0.03, 0.005, 1)), 0, 'paint', { pos: [-W * 0.35, -0.03, 0] }).add(tiny(rbox(0.03, 0.08, 0.03, 0.005, 1)), 0, 'paint', { pos: [W * 0.35, -0.03, 0] }), { color: door }, g);
    P.decal(W * 0.94, 0.26, (x, a, q) => write(x, text, a / 2, q / 2, q * 0.72, { max: a * 0.96 }), { ink: over(door), parent: g, pos: [0, 0.19, 0.0265], rot: [90, 0, 0] });
  }
  P.thud = 'thump-deep';
}
/** A small house with a pitched roof.   st.add('house', { roof: 'c2' }) */
function house(P, { w = 1.55, d = 1.45, h = 0.88, pitch = 0.62, color = 'white', roof = 'accent', door = 'c1' }) {
  const b = new Build(), a = Math.atan2(pitch, w / 2), L = Math.hypot(pitch, w / 2) + 0.20, T = 0.075,
    frame = (x, y, ww, hh, ry = 0) => {
      const q = rad(ry), z = (ry % 180 ? w : d) / 2,
        at = (g, dz) => put(g, { rot: [0, ry, 0], pos: [x * Math.cos(q) + (z + dz) * Math.sin(q), y, -x * Math.sin(q) + (z + dz) * Math.cos(q)] });
      b.add(tiny(at(up(prism(rrect(ww + 0.09, hh + 0.09, 0.01), 0.030, { b: 0.006, nb: 1, holes: [rrect(ww, hh, 0)] })), 0)), 2, 'paint').add(tiny(at(up(prism(rrect(ww + 0.01, hh + 0.01, 0), 0.008, { b: 0, n: 1 })), 0)), 3, 'paint').add(tiny(at(up(prism(rrect(0.022, hh, 0), 0.020, { b: 0, n: 1 })), 0)), 2, 'paint').add(tiny(at(up(prism(rrect(ww, 0.022, 0), 0.020, { b: 0, n: 1 })), 0)), 2, 'paint');
    };
  b.add(up(prism([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + pitch], [-w / 2, h]], d, { b: 0.02 }), { pos: [0, 0, -d / 2] }), 0, 'paint').add(tiny(rbox(w + 0.08, 0.07, d + 0.08, 0.015, 2)), 1, 'paint');
  frame(-w * 0.27, 0.47, 0.30, 0.34); frame(w * 0.27, 0.47, 0.30, 0.34); frame(0, h + pitch * 0.30, 0.20, 0.22); frame(-d * 0.22, 0.47, 0.28, 0.34, 90);
  frame(d * 0.22, 0.47, 0.28, 0.34, 90); b.add(tiny(rbox(0.42, 0.05, 0.22, 0.012, 2)), 1, 'paint', { pos: [0, 0, d / 2 + 0.12] });
  P.mesh(b, { color, tones: c => [c, shade(c, -0.22), shade(c, 0.35), tone('#4a5666')] });
  const R = new Build();
  for (const s of [-1, 1]) R.add(put(rbox(L, T, d + 0.26, 0.02, 2), { pos: [-L / 2, 0, 0] }), 0, 'paint', { rot: [0, s > 0 ? 180 : 0, 0], pos: [0, 0, 0] }); R.parts = [];
  R.lows = [];
  for (const s of [-1, 1]) {
    const g = put(put(rbox(L, T, d + 0.26, 0.02, 2), { pos: [s * L / 2, 0, 0] }), { rot: [0, 0, -s * a * 57.2958], pos: [0, h + pitch + 0.012, 0] });
    R.add(g, 0, 'paint');
  }
  R.add(put(cyl(0.05, d + 0.27, { b: 0.012, seg: 16 }), { rot: [90, 0, 0], pos: [0, h + pitch + T * 0.86, -(d + 0.27) / 2] }), 0, 'paint');
  P.mesh(R, { color: roof }, P.group('roof'));
  P.mesh(new Build().add(rbox(0.20, 0.52, 0.20, 0.02, 2), 0, 'paint', { pos: [w * 0.25, h + pitch * 0.42, -d * 0.18] }).add(tiny(rbox(0.25, 0.06, 0.25, 0.015, 2)), 0, 'paint', { pos: [w * 0.25, h + pitch * 0.42 + 0.50, -d * 0.18] }), { color: shade(color, -0.35) });
  const D = P.group('door', [-0.15, 0.05, d / 2 + 0.014]);
  P.mesh(new Build().add(tiny(rbox(0.30, 0.60, 0.035, 0.012, 2)), 0, 'paint', { pos: [0.15, 0, 0] }).add(tiny(put(ball(0.018, 10), { pos: [0.255, 0.29, 0.03] })), 1, 'metal'), { color: door, tones: c => [c, tone('brass')] }, D);
  P.updates.push(() => { D.rotation.y = -rad(80) * P.v.open; }); P.openSound = 'latch'; P.closeSound = 'knock'; P.anchor('roof', [0, h + pitch + 0.1, 0]);
}
/** A fluted column; flutes: 0 makes it smooth.   st.add('column', { h: 2.8 }) */
function column(P, { h = 2.7, r = 0.36, color = 'white', flutes = 18 }) {
  const b0 = 0.16, y0 = b0 + 0.15, y1 = h - 0.34, N = 9,
    prof = [
      [0, b0], [r * 1.34, b0],
      ...Array.from({ length: 7 }, (_, i) => { const a = -PI / 2 + PI * i / 6; return [r * 1.22 + 0.062 * Math.cos(a), b0 + 0.062 + 0.062 * Math.sin(a)]; }),
      [r * 1.06, y0 - 0.012], [r, y0 + 0.05],
      ...Array.from({ length: N }, (_, i) => { const q = (i + 1) / N; return [r * (1 - 0.16 * q ** 1.7), lerp(y0 + 0.05, y1, q)]; }), [r * 0.86, y1 + 0.03],
      [r * 0.90, y1 + 0.05], [r * 0.90, y1 + 0.08], [r * 1.18, y1 + 0.18], [r * 1.2, y1 + 0.20], [0, y1 + 0.20]
    ];
  const g = lathe(prof, {
    seg: flutes ? flutes * 6 : 72, n: 3,
    mod: flutes ? (a, x, y) => {
      const e = clamp((y - y0 - 0.04) / 0.09) * clamp((y1 + 0.005 - y) / 0.09);
      return e > 0 ? x * (1 - 0.075 * e * Math.pow(Math.abs(Math.sin(a * flutes / 2)), 0.75)) : x;
    } : undefined
  });
  g.low = () => cyl(r * 0.96, h - 0.3, { seg: 14, b: 0 }).translate(0, 0.15, 0);
  P.mesh(new Build().add(rbox(r * 2.9, b0, r * 2.9, 0.02, 3), 0, 'clay').add(g, 0, 'clay').add(rbox(r * 2.62, 0.15, r * 2.62, 0.02, 3), 0, 'clay', { pos: [0, h - 0.15, 0] }), { color });
  P.anchor('top', [0, h, 0]); P.thud = 'thump-deep';
}

// ------------------------------------------------------------------ mechanisms
/** A balance. weigh(left, right, at): it tips towards the heavier side by how much heavier that is, swings once and settles. put('left', prop) sets something on a pan.
 *  Show it with shot('front'): seen from a corner, a level beam looks as if it tips.
 *  parts: beam, left, right.   const b = st.add('scale'); b.put('left', coin); b.weigh(3, 1, 'the first one is heavier') */
function balance(P, { h = 2.3, arm = 1.12, color = 'dark', trim = 'brass', left = 0, right = 0, max = 15 }) {
  const y = h - 0.18, drop = 1.18, pr = 0.50;
  P.mesh(new Build().add(lathe([[0, 0], [0.70, 0, 0.03], [0.70, 0.09, 0.03], [0.52, 0.10, 0.01], [0.50, 0.17, 0.03], [0.16, 0.20, 0.05], [0.10, 0.34, 0.04], [0, 0.34]], { seg: 56 }), 0, 'paint'), { color });
  P.mesh(new Build().add(lathe([
    [0, 0.3], [0.062, 0.3], [0.05, 0.9], [0.085, 0.94, 0.02], [0.085, 1.0, 0.02], [0.045, 1.04], [0.036, y - 0.12], [0.07, y - 0.08, 0.02], [0.07, y + 0.05, 0.02],
    [0, y + 0.05]
  ], { seg: 28 }), 0, 'metal').add(put(ball(0.075, 24), { pos: [0, y + 0.13, 0] }), 0, 'metal'), { color: trim });
  const B = P.group('beam', [0, y, 0]);
  P.mesh(new Build().add(up(prism([
    [-arm - 0.05, -0.022, 0.02], [-0.16, -0.055, 0.1], [0, -0.075, 0.1], [0.16, -0.055, 0.1], [arm + 0.05, -0.022, 0.02], [arm + 0.05, 0.022, 0.02], [0.16, 0.06, 0.1],
    [0, 0.085, 0.1], [-0.16, 0.06, 0.1], [-arm - 0.05, 0.022, 0.02]
  ], 0.07, { b: 0.015, n: 4 }), { pos: [0, 0, -0.035] }), 0, 'metal').add(put(cyl(0.05, 0.16, { b: 0.012, seg: 24 }), { rot: [90, 0, 0], pos: [0, 0, -0.08] }), 0, 'metal').add(put(cyl(0.028, 0.13, { b: 0.008, seg: 16 }), { rot: [90, 0, 0], pos: [arm, 0, -0.065] }), 0, 'metal').add(put(cyl(0.028, 0.13, { b: 0.008, seg: 16 }), { rot: [90, 0, 0], pos: [-arm, 0, -0.065] }), 0, 'metal'), { color: trim }, B);
  const pan = name => {
    const g = P.group(name, [0, 0, 0]),
      b = new Build().add(lathe([
        [0, 0], [pr * 0.55, 0, 0.05], [pr, 0.07, 0.01], [pr + 0.02, 0.085, 0.008], [pr - 0.02, 0.085, 0.008], [pr * 0.55, 0.022, 0.05], [0, 0.022]
      ], { seg: 48 }), 0, 'metal', { pos: [0, -drop, 0] });
    for (let i = 0; i < 3; i++) {
      const a = -PI / 2 + i * TAU / 3;      // one at the back, two at the front corners: what lies on the pan can be read
      b.add(tube([[0, 0, 0], [Math.cos(a) * pr * 0.97, -drop + 0.08, Math.sin(a) * pr * 0.97]], 0.0095, { bend: 0, radial: 6 }), 0, 'metal');
    }
    P.mesh(b, { color: trim }, g); P.anchor(name + 'Pan', [0, -drop + 0.024, 0], g); return g;
  },
    L = pan('left'), R = pan('right'); P.parts.left.f = P.parts.right.f = 0.94;      // labels point at the pan, not at its strings
  const tilt = (l, r) => max * clamp((r - l) / Math.max(l, r, 1e-9), -1, 1), W = [[-1e9, tilt(left, right)]];
  P.weigh = (l, r, at, { sfx = 'latch' } = {}) => { const t = P.s.at(at); W.push([t, tilt(l, r)]); W.sort((a, b) => a[0] - b[0]); P.hit(sfx, t, -8); return P; };
  P.put = (side, prop, at) => { P.parts[side].hold(prop, [0, -drop + 0.024, 0]); void at; return P; };
  P.updates.push(t => {
    let a = W[0][1];
    for (let i = 1; i < W.length; i++) {
      const u = t - W[i][0]; if (u <= 0) break; a = W[i][1] + (a - W[i][1]) * Math.exp(-2.9 * u) * (Math.cos(5.4 * u) + 0.54 * Math.sin(5.4 * u));
    }
    const q = rad(a); B.rotation.z = -q; L.position.set(-arm * Math.cos(q), y + arm * Math.sin(q), 0); R.position.set(arm * Math.cos(q), y - arm * Math.sin(q), 0);
  });
  P.tipTo = P.weigh;
}
/** A lever on a quadrant. set(v, at): 0 is hard left, 1 is hard right. Move it first, let the result follow 0.3 s later. part: arm, point: knob.   st.add('lever', { value: 0.2 }).set(0.9, 'pull it up') */
function lever(P, { value = 0, color = 'white', knob = 'accent', stops = 5, travel = 38 }) {
  const y = 0.26, v = { a: value }, R = 0.62;
  P.mesh(new Build().add(rbox(1.25, 0.26, 0.72, 0.05, 4), 0, 'paint').add(up(prism([[-R, 0, 0.05], [R, 0, 0.05], ...Array.from({ length: 25 }, (_, i) => [R * Math.cos(PI * i / 24), R * Math.sin(PI * i / 24) + 0.002])], 0.10, { b: 0.018 }), { pos: [0, y - 0.03, -0.24] }), 1, 'paint'), { color, tones: c => [c, shade(c, -0.10), tone('dark')] });
  P.decal(2 * R, R, (x, W, H) => {
    x.translate(W / 2, H); x.lineCap = 'round';
    for (let i = 0; i <= (stops - 1) * 4; i++) {
      const q = i / ((stops - 1) * 4), a = rad(lerp(-travel, travel, q)), big = i % 4 === 0; x.lineWidth = H * (big ? 0.022 : 0.011); x.beginPath();
      x.moveTo(Math.sin(a) * H * 0.90, -Math.cos(a) * H * 0.90); x.lineTo(Math.sin(a) * H * (big ? 0.76 : 0.82), -Math.cos(a) * H * (big ? 0.76 : 0.82)); x.stroke();
    }
  }, { ink: 'dark', pos: [0, y - 0.03 + R / 2, -0.138], rot: [90, 0, 0] });
  const A = P.group('arm', [0, y, -0.02]);
  P.mesh(new Build().add(put(cyl(0.10, 0.16, { b: 0.02, seg: 28 }), { rot: [90, 0, 0], pos: [0, 0, -0.08] }), 1, 'metal').add(lathe([[0, 0], [0.045, 0], [0.030, 0.98], [0, 0.98]], { seg: 20 }), 1, 'metal').add(put(ball(0.135, 32), { pos: [0, 1.04, 0] }), 0, 'paint'), { color: knob, tones: c => [c, tone('steel')] }, A);
  P.anchor('knob', [0, 1.04, 0], A); P.updates.push(() => { A.rotation.z = -rad(lerp(-travel, travel, v.a)); }); P.value = v;
  P.set = (to, at, { dur = 0.45, ease: e = 'move', sfx = 'toggle' } = {}) => {
    P.s.tl.to(v, { a: clamp(to), duration: dur, ease: e }, P.s.at(at)); P.hit(sfx, P.s.at(at) + dur * 0.7); return P;
  };
}
/** A barrier: open(at) lifts the boom, close(at) brings it down. part: boom.   st.add('gate').open('and it lets you through') */
function gate(P, { w = 2.7, color = 'accent', post = 'white', open = false }) {
  const y = 0.90, x0 = -w / 2;
  P.mesh(new Build().add(rbox(0.44, 1.08, 0.44, 0.05, 4), 0, 'paint', { pos: [x0, 0, 0] }).add(rbox(0.52, 0.06, 0.52, 0.02, 2), 1, 'paint', { pos: [x0, 0, 0] }).add(rbox(0.12, y - 0.05, 0.12, 0.02, 2), 0, 'paint', { pos: [w / 2, 0, 0.29] }).add(rbox(0.22, 0.05, 0.22, 0.015, 2), 1, 'paint', { pos: [w / 2, 0, 0.29] }).add(tiny(rbox(0.05, 0.12, 0.05, 0.01, 1)), 1, 'paint', { pos: [w / 2 - 0.035, y - 0.06, 0.255] }).add(tiny(rbox(0.05, 0.12, 0.05, 0.01, 1)), 1, 'paint', { pos: [w / 2 + 0.035, y - 0.06, 0.325] }), { color: post, tones: c => [c, shade(c, -0.55)] });
  const B = P.group('boom', [x0, y, 0.29]), b = new Build(), n = 7, L = w + 0.16, s = L / n;
  b.add(put(cyl(0.10, 0.10, { b: 0.02, seg: 32 }), { rot: [90, 0, 0], pos: [0, 0, -0.075] }), 2, 'paint').add(rbox(0.34, 0.20, 0.12, 0.03, 3), 2, 'paint', { pos: [-0.28, -0.10, 0] });
  for (let i = 0; i < n; i++) b.add(rbox(s + 0.001, 0.13, 0.06, 0.012, 1), i % 2 ? 1 : 0, 'paint', { pos: [s * (i + 0.5) + 0.05, -0.065, 0] });
  P.mesh(b, { color, tones: c => [c, tone('white'), tone('dark')] }, B); P.v.open = open ? 1 : 0; P.updates.push(() => { B.rotation.z = rad(80) * P.v.open; });
  P.openSound = 'latch'; P.closeSound = 'knock';
}
/** A conveyor. run(at, until, { speed }) moves the belt; carry(prop, x) sets a prop on it at x (0 is the middle) and it travels along. ride(x) is where that point is now.
 *  const c = st.add('conveyor', { w: 5 }); c.carry(crate, -2); c.run('it starts', 'and stops') */
function conveyor(P, { w = 4.6, d = 1.0, h = 0.62, color = 'steel', trim = 'accent' }) {
  const r = 0.12, top = h - 0.03, L = w - 2 * r, belt = 2 * L + TAU * r, b = new Build();
  for (const s of [-1, 1]) {
    b.add(rbox(w + 0.10, 0.20, 0.06, 0.025, 3), 1, 'paint', { pos: [0, h - 0.21, s * (d / 2 + 0.01)] }); const n = Math.max(2, Math.round(w / 2));
    for (let i = 0; i < n; i++) b.add(rbox(0.09, h - 0.12, 0.05, 0.012, 2), 0, 'paint', { pos: [lerp(-w / 2 + 0.35, w / 2 - 0.35, i / (n - 1)), 0, s * (d / 2 - 0.03)] }).add(tiny(cyl(0.075, 0.025, { b: 0.008, seg: 18 })), 0, 'paint', { pos: [lerp(-w / 2 + 0.35, w / 2 - 0.35, i / (n - 1)), 0, s * (d / 2 - 0.03)] });
  }
  b.add(tiny(rbox(L, 2 * r - 0.05, d - 0.10, 0.01, 1)), 2, 'clay', { pos: [0, top - 2 * r + 0.025, 0] });
  for (const s of [-1, 1]) b.add(tiny(put(cyl(r - 0.02, d - 0.04, { b: 0.01, seg: 24 }), { rot: [90, 0, 0], pos: [s * L / 2, top - r, -(d - 0.04) / 2] })), 0, 'metal');
  P.mesh(b, { color, tones: c => [c, tone(trim), shade('rubber', -0.4)] });
  const n = Math.round(belt / 0.115), g = new Build().add(rbox(belt / n - 0.012, 0.026, d - 0.10, 0.009, 1), 0, 'clay').geometry();
  g.low = new Build().add(new THREE.BoxGeometry(belt / n, 0.02, d - 0.1), 0).geometry();
  const m = new THREE.InstancedMesh(g, P.st.view.paint({ pal: [tone('rubber')] }), n); m.frustumCulled = false;
  m.box = new THREE.Box3(new V(-w / 2, top - 2 * r, -d / 2), new V(w / 2, h, d / 2)); P.rig.add(m); m.material.tones = null;
  const M = new THREE.Matrix4(), runs = [], rides = []; let last = null;
  const D = t => runs.reduce((a, q) => {
    const T = q.t1 - q.t0, e = Math.min(0.35, T / 2), u = clamp(t - q.t0, 0, T);
    return a + q.v * (u < e ? u * u / (2 * e) : u > T - e ? T - e - (T - u) ** 2 / (2 * e) : u - e / 2);
  }, 0);
  P.ride = (x, t) => x + D(t);
  P.run = (at, until, { speed = 0.8, sfx = 'slide' } = {}) => {
    const t0 = P.s.at(at), t1 = until === undefined ? P.s.dur + 1 : P.s.at(until); runs.push({ t0, t1, v: speed }); P.hit(sfx, t0, -10); return P;
  };
  P.carry = (prop, x = 0, z = 0) => {
    P.rig.add(prop.root); prop.position.set(x, h - 0.018, z); rides.push(prop); prop.updates.push(t => { prop.rig.position.x += D(t); }); return P;
  };
  P.updates.push(t => {
    const q = D(t); if (q === last) return; last = q;
    for (let i = 0; i < n; i++) {
      let u = ((i / n * belt + q) % belt + belt) % belt, x, y, a = 0;
      if (u < L) { x = -L / 2 + u; y = top; } else if (u < L + PI * r) {
        a = (u - L) / r; x = L / 2 + Math.sin(a) * r; y = top - r + Math.cos(a) * r;
      } else if (u < 2 * L + PI * r) { x = L / 2 - (u - L - PI * r); y = top - 2 * r; a = PI; } else {
        a = PI + (u - 2 * L - PI * r) / r; x = -L / 2 + Math.sin(a) * r; y = top - r + Math.cos(a) * r;
      }
      M.makeRotationZ(-a).setPosition(x, y - 0.013, 0); m.setMatrixAt(i, M);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  P.anchor('start', [-w / 2, h, 0]); P.anchor('end', [w / 2, h, 0]);
}
/** A pipe along points, with flanges at its ends. send(prop, at, { dur }) lets something travel through it: it goes in at the first end and comes out at the last.
 *  st.add('pipe', { path: [[-3, 1, 0], [0, 1, 0], [0, 1, -2]], r: 0.3 }) */
function pipe(P, { path = [[-2, 0.5, 0], [2, 0.5, 0]], r = 0.26, bend = 0.6, color = 'steel', trim = 'accent', feet = true }) {
  if (path.length < 2) { P.s.fail('stage3d pipe: the path needs two points or more'); P.send = () => P; return; }
  const b = new Build(), n = path.length, V3 = path.map(p => new V(...p)), wall = 0.05; b.add(tube(path, r, { bend, n: 10, radial: 28, caps: false }), 0, 'paint');
  const inner = tube(path, r - wall, { bend, n: 10, radial: 24, caps: false, low: false }); inner.low = false;
  {
    const N = inner.attributes.normal, I = inner.index.array; for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
    for (let i = 0; i < I.length; i += 3) { const k = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = k; }
  }
  b.add(inner, 2, 'paint');
  for (const [i, j] of [[0, 1], [n - 1, n - 2]]) {
    const q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), V3[j].clone().sub(V3[i]).normalize()), e = new THREE.Euler().setFromQuaternion(q),
      f = lathe([[r - wall, 0], [r + 0.10, 0, 0.02], [r + 0.10, 0.10, 0.02], [r - 0.01, 0.10]], { seg: 40 });
    b.add(f, 1, 'paint', { rot: [e.x, e.y, e.z].map(a => a * 57.2958), pos: path[i] });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, o = new V(Math.cos(a) * (r + 0.05), 0.10, Math.sin(a) * (r + 0.05)).applyQuaternion(q).add(V3[i]);
      b.add(tiny(put(ball(0.022, 8), { pos: o.toArray() })), 1, 'paint');
    }
  }
  if (feet) for (let i = 1; i < n; i++) {      // under every level run, a little in from its ends
    const a = V3[i - 1], c = V3[i], L = a.distanceTo(c); if (Math.abs(a.y - c.y) > 0.01 || a.y <= r + 0.1) continue;
    const q0 = (i > 1 ? bend + 0.1 : 0.4) / L, q1 = 1 - (i < n - 1 ? bend + 0.1 : 0.4) / L;
    for (const q of q0 < q1 ? [q0, q1] : [0.5]) {
      const p = a.clone().lerp(c, q), pos = [p.x, 0, p.z]; b.add(rbox(0.14, a.y - r + 0.02, 0.14, 0.02, 2), 1, 'paint', { pos }).add(rbox(0.34, 0.05, 0.34, 0.015, 2), 1, 'paint', { pos });
    }
  }
  P.mesh(b, { color, tones: c => [c, tone(trim), shade(c, -0.6)] });
  const len = V3.map((p, i) => (i ? p.distanceTo(V3[i - 1]) : 0)), total = len.reduce((a, q) => a + q, 0),
    at = u => {
      let s = u * total; for (let i = 1; i < n; i++) { if (s <= len[i] || i === n - 1) return V3[i - 1].clone().lerp(V3[i], s / len[i]); s -= len[i]; }
      return V3[n - 1].clone();
    };
  P.along = at;
  P.send = (prop, when, { dur = 1.3, out = 0.8, sfx = 'whoosh-soft' } = {}) => {
    const t = P.s.at(when), stood = !prop.shows.length || prop.visibleAt(t - 0.01), hop = stood ? 0.5 : 0, t1 = t + hop + dur, V3a = V3[0], V3b = V3[n - 1], lead = 0.3,
      d0 = V3[1].clone().sub(V3a).normalize(), d1 = V3b.clone().sub(V3[n - 2]).normalize(), mouth = V3a.clone().addScaledVector(d0, -lead); if (!stood) prop.shows.push([t, 1]);
    prop.updates.push(q => {
      if (stood && q <= t) return; const F = prop.foot(), C = F.getCenter(new V()), R = prop.root, k = R.scale.y; P.rig.updateWorldMatrix(true, false);
      R.updateWorldMatrix(true, false);
      const set = v => v.applyMatrix4(P.rig.matrixWorld); let w;
      if (q < t + hop) {
        const p = (q - t) / hop; w = C.clone().applyMatrix4(R.matrixWorld).lerp(set(mouth.clone()), ease('sine.inOut')(p)); w.y += 1.6 * p * (1 - p);
      }      // from where it stands to the mouth
      else if (q < t1) { const u = lerp(-lead, total, ease('sine.in')((q - t - hop) / dur)); w = set(u < 0 ? V3a.clone().addScaledVector(d0, u) : at(u / total)); }
      else {
        const p = clamp((q - t1) / 0.32), y = (C.y - F.min.y) * k; w = set(V3b.clone().addScaledVector(d1, out * p)); w.y = lerp(set(V3b.clone()).y, y, p * p);
      }      // out at the far end and down to the floor
      prop.rig.position.copy(w.applyMatrix4(R.matrixWorld.clone().invert())).sub(C);
    });
    P.hit(sfx, t + hop * 0.8); P.hit(prop.thud, t1 + 0.32, -6); return P;
  };
}

// ------------------------------------------------------------------ people and signs
const BODY = (n = 10) => [
  [0, 0], [0.385, 0, 0.05], ...Array.from({ length: n }, (_, i) => { const q = (i + 1) / n; return [0.405 * (1 - 0.64 * q ** 1.9), 0.06 + q * 1.2]; }), [0, 1.27]
];
/** A peg person, 1.7 tall. head: its own colour, if it should differ. tie: a colour puts a tie on. walk([x, y, z], at) goes there in small hops, walkIn(at, { from: 'right' }) comes from outside the frame, nod(at) says yes.   st.add('person', { color: 'c2' }).walk([2, 0, 1], 'she walks over') */
function person(P, { color = 'c1', head, tie }) {
  const g = P.group('body'), H = P.group('head', [0, 1.24, 0], g); P.mesh(new Build().add(lathe(BODY(12), { seg: 56, n: 5 }), 0, 'paint'), { color }, g);
  P.mesh(new Build().add(put(ball(0.285, 44), { pos: [0, 0.18, 0] }), 0, 'paint'), { color: head || color }, H);
  if (tie) {      // lies on the slope of the body
    const shape = [[-0.046, 0.46], [0.046, 0.46], [0.030, 0.385], [0.074, 0.085], [0, 0], [-0.074, 0.085], [-0.030, 0.385]];
    P.mesh(new Build().add(tiny(up(prism(shape, 0.03, { b: 0.008 }), { rot: [-15.6, 0, 0], pos: [0, 0.62, 0.354] })), 0, 'paint'), { color: tie }, g);
  }
  const W = [], N = [];
  P.walk = (to, at, { dur, sfx = 'tick' } = {}) => {
    const t = P.s.at(at), from = P.goal || P.position, q = new V(...(Array.isArray(to) ? to : [to.x, to.y, to.z])), L = q.distanceTo(from),
      k = Math.max(2, Math.round(L / 0.42)), D = dur ?? k * 0.21;
    P.goal = q; W.push([t, D, k]); P.s.tl.to(P.position, { x: q.x, y: q.y, z: q.z, duration: D, ease: 'none' }, t);
    if (sfx && P.st.sound && !P.quiet) for (let i = 1; i <= k; i++) P.s.sfx(sfx, t + D * i / k, { gain: -14 }); return P;
  };
  P.walkIn = (at, { from = 'right', dur = 1.5, sfx = 'tick' } = {}) => {
    const t = P.s.at(at), k = Math.max(2, Math.round(dur / 0.21)); P.shows.push([t, 1]); P.slides.push({ t, dur, from, ease: 'none' }); W.push([t, dur, k]);
    if (sfx && P.st.sound && !P.quiet) for (let i = 1; i <= k; i++) P.s.sfx(sfx, t + dur * i / k, { gain: -14 }); return P;
  };
  P.nod = (at, { times = 2 } = {}) => { N.push([P.s.at(at), times]); return P; };
  P.updates.push(t => {
    let y = 0, a = 0, n = 0;
    for (const [q, D, k] of W) {
      const p = (t - q) / D * k; if (p > 0 && p < k) { y = 0.10 * Math.abs(Math.sin(PI * p)); a = 4.5 * Math.sin(PI * p) * (Math.floor(p) % 2 ? -1 : 1); }
    }
    for (const [q, k] of N) { const p = (t - q) / 0.34; if (p > 0 && p < k) n = 13 * Math.sin(PI * (p % 1)) ** 2; } g.position.y = y; g.rotation.z = rad(a);
    H.rotation.x = rad(n);
  });
  P.anchor('top', [0, 1.72, 0]); P.thud = 'pop-low';
}
/** An arrow from one point to another. bow: how high it arches; or via: a point, or a list of points, that it passes. r: half its thickness. draw(at) lets it grow; without it the arrow is there from the start.   st.add('arrow', { from: [-2, 0.2, 0], to: [2, 0.2, 0], bow: 0.8 }).draw('money goes there') */
function arrow(P, { from = [-1.5, 0.15, 0], to = [1.5, 0.15, 0], bow = 0.7, via, r = 0.055, color = 'accent' }) {
  const a = new V(...from), c = new V(...to), pts = via ? [a, ...(typeof via[0] === 'number' ? [via] : via).map(p => new V(...p)), c] : [a, a.clone().lerp(c, 0.5).add(new V(0, bow * 1.0, 0)), c],
    curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), len = curve.getLength(), hd = r * 5.2, N = 64, end = 1 - hd * 0.8 / len,
    path = Array.from({ length: N + 1 }, (_, i) => curve.getPointAt(end * i / N).toArray()), radial = 14,
    g = new Build().add(tube(path, r, { bend: 0, radial, caps: false, low: false }), 0, 'paint').geometry();
  g.low = null; const m = P.mesh(g, { color }), head = P.group('head');
  P.mesh(new Build().add(lathe([[0, 0], [r * 2.7, 0, 0.02], [0, hd, 0.03]], { seg: 32 }), 0, 'paint'), { color }, head);
  P.mesh(new Build().add(put(ball(r, 16), { pos: from }), 0, 'paint'), { color });
  const v = { p: 1 }, up1 = new V(0, 1, 0);
  P.draw = (at, { dur = 0.7, ease: e = 'inout', sfx = 'swipe' } = {}) => {
    const t = P.s.at(at); v.p = 0; P.s.tl.to(v, { p: 1, duration: dur, ease: e }, t); P.shows.push([t, 1]); P.hit(sfx, t); return P;
  };
  P.updates.push((t, rest) => {
    const p = rest ? 1 : v.p, k = clamp(p * N, 0.001, N), i = Math.floor(k); m.geometry.setDrawRange(0, Math.max(1, Math.round(k)) * radial * 6);
    const u = Math.round(k) / N * end; void i; head.position.copy(curve.getPointAt(u));
    head.quaternion.setFromUnitVectors(up1, curve.getTangentAt(Math.min(1, u + 0.02))); head.scale.setScalar(clamp(p * 6, 0.001, 1));
  });
}
/** Solid letters, standing. text: one or two words. size: height of a capital in units. Parts are 0, 1, 2 ... one per letter; type(at, { each }) drops them in one after another.   st.add('letters', { text: '1%', size: 1.6 }) */
function letters(P, { text = 'ABC', size = 1.2, depth = 0.34, color = 'accent', weight = 850, font: fam, align = 'center', track = 0.02, b = 0.03 }) {
  const px = 220, F = font(px, weight, fam || '--f-display'), probe = document.createElement('canvas').getContext('2d'); probe.font = F;
  const cap = probe.measureText('H').actualBoundingBoxAscent, k = size / cap, chars = [...String(text)],
    X = chars.map((_, i) => probe.measureText(chars.slice(0, i).join('')).width * k + i * track * size),
    W = probe.measureText(chars.join('')).width * k + (chars.length - 1) * track * size, x0 = align === 'left' ? 0 : -W / 2;
  P.width = W;
  chars.forEach((ch, i) => {
    const w = Math.ceil(probe.measureText(ch).width) + 60; if (ch === ' ') return;
    const g = P.group(String(i), [x0 + X[i], 0, 0]), B = new Build(), T = q => q.map(([x, y]) => [(x - 30) * k, (y - 80) * k]);
    for (const c of contours(w, px + 130, (x, a, H) => {
      x.font = F; x.textBaseline = 'alphabetic'; x.fillText(ch, 30, H - 80);
    }, { tol: 0.30 })) B.add(up(prism(outline(T(c.outer), { crease: 32 }), depth, { holes: c.holes.map(h => outline(T(h), { crease: 32 })), b, nb: 3 }), { pos: [0, 0, -depth / 2] }), 0, 'paint');
    P.mesh(B, { color }, g);
  });
  const D = [];
  P.type = (at, { each = 0.07, dur = 0.34, sfx = 'knock' } = {}) => {
    const t = P.s.at(at); D.push([t, each, dur]); P.shows.push([t, 1]);
    if (sfx && P.st.sound && !P.quiet) chars.forEach((c, i) => c !== ' ' && P.s.sfx(sfx, t + i * each + dur, { gain: -6 - i % 3 })); return P;
  };
  P.updates.push((t, rest) => {
    if (!D.length) return; const [t0, each, dur] = D[0];
    chars.forEach((_, i) => {
      const g = P.parts[i]?.obj; if (!g) return; const p = clamp((t - t0 - i * each) / dur), q = (t - t0 - i * each - dur) / 0.2; g.visible = rest || p > 0;
      g.position.y = rest ? 0 : p < 1 ? size * 1.6 * (1 - p * p) : q < 1 ? 0.12 * size * q * (1 - q) : 0;
    });
  });
}

// ------------------------------------------------------------------ data
/** Bars as painted blocks. data: numbers or { value, label, color }. h: height of the tallest. format: v => text, null for no figures. hot: index of the one that matters, the rest turn pale.
 *  grow(at, { each, only: 0 or [0, 1] }) lets them rise (say all of them before you use `only`), set(values, at) changes them. Bars below zero hang under a raised plate.
 *  Where the figures have no room side by side, only the hot one stays, or the largest, the last and the first. Parts are 0, 1, 2 ...   st.add('bars', { data: [3, 5, 9], format: v => v + '%' }).grow('three years') */
function bars(P, { data = [1, 2, 3], w = 0.66, d = 0.66, gap = 0.36, h = 2.3, max, color = 'c1', hot, format, labels = true, rest = 'ink-3' }) {
  const L = data.map(q => (typeof q === 'number' ? { value: q } : q)), n = L.length, X = i => (i - (n - 1) / 2) * (w + gap), th = 0.09, slot = 0.014, B = [];
  let k = 1, y0 = 0;
  L.forEach((q, i) => {
    const g = P.group(String(i), [X(i), 0, 0]), c = q.color || (hot === undefined ? color : i === hot ? color : mix(rest, 'white', 0.45)),
      m = P.mesh(new Build().add(rbox(w, 1, d, 0.045, 4), 0, 'paint'), { color: c }, g), v = { v: q.value }, G = [m.geometry, m.geometry.low].map(a => [a.attributes.position, a.attributes.position.array.slice()]); let was = null;
    const paint = val => {      // the bevels keep their size: only the upper half of the box moves
      if (val === was) return; was = val;
      const under = val < 0 || (val === 0 && q.value < 0), H = Math.max(under ? 0.001 : slot, Math.abs(val) * k), base = under ? y0 - th - H : y0;
      for (const [A, src] of G) {
        for (let j = 0; j < A.count; j++) { const y = src[j * 3 + 1]; A.setY(j, base + (H < 0.09 ? y * H : y > 0.5 ? y - 1 + H : y)); } A.needsUpdate = true;
      }
      m.geometry.boundingBox = new THREE.Box3(new V(-w / 2, base, -d / 2), new V(w / 2, base + H, d / 2)); m.visible = H > 0.004;
    };
    B.push({ v, q, paint, vals: [q.value], end: P.anchor(i + 'end', [X(i), 0, 0]) });
  });
  P.updates.push((t, r) => {
    for (const o of B) {
      const v = r && t === 0 ? o.q.value : +o.v.v.toFixed(5); o.paint(v);
      o.end.position.set(o.end.position.x, v < 0 ? y0 - th + v * k : y0 + v * k, v < 0 ? d / 2 + 0.16 : 0);
    }
  });
  const feet = labels ? L.map((q, i) => q.label && P.st.label(P.anchor(i + 'foot', [X(i), 0, d / 2 + 0.12]), q.label, 0.01, { side: 'bottom', dist: 20, line: false, dot: false, cls: 's3d-cat', sfx: null, dur: 0.01 })) : [];
  P.grow = (at, { only, each = 0.14, dur = 0.8, ease: e = 'enter', sfx = 'pop-low' } = {}) => {
    const t0 = P.s.at(at), W = only === undefined ? B.map((_, i) => i) : [].concat(only);
    W.forEach((i, j) => {
      const o = B[i], t = t0 + j * each; o.v.v = 0; o.when = t + 0.1; P.s.tl.to(o.v, { v: o.q.value, duration: dur, ease: e }, t); P.hit(sfx, t, -8);
    });
    return P;
  };
  P.set = (values, at, { each = 0, dur = 0.8, ease: e = 'inout', sfx = null } = {}) => {
    const t = P.s.at(at);
    B.forEach((o, i) => { if (values[i] === undefined) return; o.vals.push(values[i]); P.s.tl.to(o.v, { v: values[i], duration: dur, ease: e }, t + i * each); });
    P.hit(sfx, t); return P;
  };
  P.values = at => { const t = P.s.at(at); for (const o of B) o.when = t; return P; };
  /** Everything that depends on all the values that will ever be shown: scale, plate, the figures. */
  P.final = () => {
    const all = B.flatMap(o => o.vals), low = Math.min(0, ...all); k = h / (max ?? Math.max(1e-9, ...all.map(Math.abs)));
    y0 = low < 0 ? -low * k + th + (format === null ? 0.14 : 0.52) : 0;
    if (low < 0) {
      const b = new Build().add(rbox(n * (w + gap) + 0.12, th, d + 0.30, 0.03, 3), 0, 'paint', { pos: [0, y0 - th, 0] });
      for (const s of [-1, 1]) for (const z of [-1, 1]) b.add(rbox(0.07, y0 - th, 0.07, 0.015, 2), 0, 'paint', { pos: [s * (n * (w + gap) / 2 - 0.02), 0, z * (d / 2 + 0.07)] });
      P.mesh(b, { color: 'white' });
    }
    if (format === null) return;
    const dec = Math.min(3, Math.max(0, ...all.map(v => (String(v).split('.')[1] || '').length))),
      f = format || (Math.max(...all.map(Math.abs)) >= 1e6 ? fmt.short : fmt.dec(dec)), show = v => String(f(v)).replace(/^-(?=[^1-9]*$)/, '').replace(/^-/, '\u2212');
    const o3 = { dist: 14, line: false, dot: false, cls: 's3d-val', sfx: null }; B.forEach((o, i) => {
      const t = o.when ?? 0.01, neg = o.vals.some(v => v < 0);
      if (o.vals.some(v => v > 0 || (v === 0 && !neg))) o.lab = P.st.label(P.parts[i], () => (o.v.v < 0 ? '' : show(o.v.v)), t, { side: 'top', ...o3 });
      if (neg) o.low = P.st.label(o.end, () => (o.v.v < 0 ? show(o.v.v) : ''), t, { side: 'bottom', ...o3 });
    }); P.st.tags.push(thin);
  };
  /** Names are wrapped to the width of their bar. Where the figures would run into each other only the hot one stays, or the largest, the last and the first. */
  const thin = () => {
    if (n < 2) return; const st = P.st, a = Math.max(0, ...B.map(o => o.when || 0)) + 0.9, shot = t => {
      st.seek(Math.min(t, P.s.dur - 0.02), true); st.camera.aim(t); st.shapes = new Map();
      return B.map(o => { const q = o.v.v < 0 ? o.low : o.lab; if (!q) return null; q.want(); return q; }).map(q => q && { x: q.at[0], y: q.at[1], w: q.w, h: q.h });
    }, views = [shot(a), shot(P.s.dur)], clash = (i, j) => views.some(V3 => {
      const p = V3[i], q = V3[j]; return p && q && Math.abs(p.x + p.w / 2 - q.x - q.w / 2) < (p.w + q.w) / 2 + 12 && Math.abs(p.y - q.y) < p.h * 0.94;
    });
    if (B.some((_, i) => i && clash(i - 1, i))) {
      const big = B.reduce((m, o, i) => (Math.abs(o.q.value) > Math.abs(B[m].q.value) ? i : m), 0), keep = [];
      for (const i of hot !== undefined ? [hot] : [big, n - 1, 0]) if (!keep.includes(i) && !keep.some(j => clash(i, j))) keep.push(i);
      B.forEach((o, i) => { if (!keep.includes(i)) for (const q of [o.lab, o.low]) if (q) q.off = true; });
    }
    if (!feet.some(Boolean)) return;
    const at = B.map((_, i) => st.project(P.anchors[i + 'end'].getWorldPosition(new V()))[0]), step = Math.min(...at.slice(1).map((x, i) => Math.abs(x - at[i])));
    for (const q of feet) if (q) { q.el.style.maxWidth = Math.max(120, step - 18) + 'px'; q.size(); }
    const F = feet.map(q => (q ? Math.max(q.w, q.el.scrollWidth) : 0)),
      ok = k => {
        let was = -1;
        return F.every((f, i) => {
          if (!f || (n - 1 - i) % k) return true; const fine = was < 0 || Math.abs(at[i] - at[was]) > (f + F[was]) / 2 + 12; was = i; return fine;
        });
      };
    let k = 1; while (k < n && !ok(k)) k++;
    if (k > 1) feet.forEach((q, i) => { if (q && (n - 1 - i) % k) q.off = true; });
  };
  P.thud = 'knock';
}

// ------------------------------------------------------------------ places
const worlds = {}, world = file => worlds[file] ||= fetch(`/studio/assets/${file}.json`).then(r => r.json()),
  small = () => worlds.small ||= fetch(new URL('./small.json', import.meta.url)).then(r => r.json()).then(j => j.features);      // Singapore has nine corners in the atlas; these places have a finer outline of their own
/** A country (or several) cut out of board. id: name as in the atlas ('Singapore', 'United States of America') or a list of names. size: longest side in units. color or colors per country. all: true keeps the pieces on other continents.
 *  at3(lon, lat) is the point on its surface, pin(lon, lat, at) sets a pin there. Parts carry the names as you wrote them: part('Singapore').color('bad', at).   st.add('land', { id: ['Malaysia', 'Singapore'] }) */
function land(P, { id = 'Singapore', size = 3, h = size * 0.04, color = 'c3', colors = {}, all: whole = false, file = 'countries-50m', b = 0.012 }) {
  const home = f => {
    if (whole || f.geometry.type === 'Polygon') return f;
    const Q = f.geometry.coordinates.map(c => {
      const g = { type: 'Polygon', coordinates: c }; return { c, m: d3.geoCentroid(g), a: d3.geoArea(g) };
    }), M = Q.reduce((p, q) => (q.a > p.a ? q : p)),
      r = Math.max(...M.c[0].map(p => d3.geoDistance(M.m, p))), near = q => {
        const D = d3.geoDistance(M.m, q.m); return D < 1.3 * r || (D < 2.6 * r && q.a > M.a * 0.002);
      };
    return { ...f, geometry: { type: 'MultiPolygon', coordinates: Q.filter(near).map(q => q.c) } };
  };
  const names = [].concat(id), parts = names.map(n => P.group(String(n))); P.wait = [];
  P.s.load(Promise.all([world(file), file === 'countries-50m' ? small() : []]).then(([T, fine]) => {
    const all = topojson.feature(T, T.objects.countries).features, same = (q, n) => q.properties.name.toLowerCase() === String(n).toLowerCase(),
      pick = names.map(n => {
        const f = all.find(q => same(q, n) || q.id === String(n));
        if (!f) P.s.fail(`stage3d land: no country "${n}" in ${file}`);
        return f && (fine.find(q => same(q, f.properties.name) && (q.properties.isle || names.length === 1)) || home(f));      // next to a neighbour the shared border has to match
      }).map((f, i) => f && { ...f, g: parts[i] }).filter(Boolean);
    if (!pick.length) return;
    const FC = { type: 'FeatureCollection', features: pick }, c = d3.geoCentroid(FC),
      pr = d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).fitExtent([[-size / 2, -size / 2], [size / 2, size / 2]], FC);
    P.plan = (lon, lat) => { const [x, y] = pr([lon, lat]); return [x, h, y]; };
    for (const f of pick) {
      const B = new Build(), polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates,
        S = polys.map(rings => rings.map(r => simplify(r.slice(0, -1).map(p => { const [x, y] = pr(p); return [x, -y]; }), size * 0.0016))).filter(q => q[0].length > 2).map(q => [q, Math.abs(area(q[0]))]).sort((p, q) => q[1] - p[1]);
      S.filter(([, a], i) => i === 0 || a > size * size * 0.00006).slice(0, 60).forEach(([[o, ...hs], a]) => {
        const bb = Math.min(b, Math.sqrt(a) * 0.05);
        B.add(prism(o, h + (f.properties.isle && pick.length > 1 ? size * 0.0008 : 0), { holes: hs.filter(q => q.length > 2), b: [0, bb], nb: 2, crease: 50, n: 1 }), 0, 'paint');
      });
      P.mesh(B, { color: colors[f.properties.name] || color }, f.g);
    }
    const go = P.wait; P.wait = null; for (const q of go) q();
  })); P.at3 = (lon, lat) => (P.plan ? P.plan(lon, lat) : [0, h, 0]); P.pin = (lon, lat, at, { color: c = 'accent', s = 1, sfx = 'tick' } = {}) => {
    const q = P.st.add('pin', { color: c, size: s, sfx: false }); P.rig.add(q.root); P.late.push(() => q.position.set(...P.at3(lon, lat)));
    if (at !== undefined) q.drop(at, { dur: 0.3, from: 1.2, sfx: null }); if (at !== undefined) P.hit(sfx, at); q.aside = true; return q;
  }; P.thud = 'knock';
}
/** A map pin.   st.add('pin', { pos: [0, 0.2, 0] }) */
function pin(P, { color = 'accent', h = 0.62 }) {
  P.mesh(new Build().add(lathe([[0, 0], [0.012, 0.02], [0.030, h * 0.8 - 0.1], [0, h * 0.8 - 0.1]], { seg: 14 }), 1, 'metal').add(put(ball(0.135, 28), { pos: [0, h * 0.80, 0] }), 0, 'paint'), { color, tones: c => [c, tone('steel')] });
  P.anchor('head', [0, h * 0.8, 0]);
}
/** A matte globe on a stand. face(lon, lat, at) turns a place to the front, pin(lon, lat, at) marks it. color: land, sea: water.   st.add('globe', { r: 1.1 }).face(103.8, 1.3, 'in Singapore') */
function globe(P, { r = 1.05, color = 'c3', sea = 'white', trim = 'brass', base = 'dark', lon = 10, lat = 20, stand = true, tilt = 14, file = 'countries-110m' }) {
  const cy = r + 0.46, K = P.group('cage', [0, stand ? cy : r, 0]), G = P.group('ball', [0, 0, 0], K), v = { lon, lat }, W = 2048, H = 1024,
    place = (a, o, q = r) => { const l = rad(a), f = rad(o); return [q * Math.cos(f) * Math.cos(l), q * Math.sin(f), -q * Math.cos(f) * Math.sin(l)]; };
  K.rotation.z = -rad(tilt);
  if (stand) {
    P.mesh(new Build().add(lathe([[0, 0], [0.56, 0, 0.03], [0.56, 0.08, 0.03], [0.30, 0.13, 0.05], [0.075, 0.20, 0.05], [0.05, 0.36], [0, 0.36]], { seg: 56 }), 0, 'paint'), { color: base });
    const A = Array.from({ length: 29 }, (_, i) => { const a = -PI / 2 + PI * i / 28; return [Math.cos(a) * (r + 0.085), Math.sin(a) * (r + 0.085), 0]; });
    P.mesh(new Build().add(tube(A, 0.034, { bend: 0, radial: 12 }), 0, 'metal').add(cyl(0.05, 0.12, { b: 0.012, seg: 18 }), 0, 'metal', { pos: [0, r + 0.02, 0] }).add(cyl(0.05, 0.12, { b: 0.012, seg: 18 }), 0, 'metal', { pos: [0, -r - 0.14, 0] }), { color: trim }, K);
  }
  const paint = topo => (x, w, h) => {
    const fc = topojson.feature(topo, topo.objects.countries || topo.objects.land), pr = d3.geoEquirectangular().translate([w / 2, h / 2]).scale(w / TAU),
      path = d3.geoPath(pr, x);
    x.beginPath(); path(fc); x.fill();
  };
  P.s.load(world(file).then(T => {
    const p = paint(T), tex = canvasTex(W, H, (x, w, h) => p(x, w, h)), rl = relief(W / 2, H / 2, p, { blur: 1.6 }),
      g = new Build().add(ball(r, 72), 0, 'paint').geometry(), m = P.mesh(g, { color: sea, relief: rl, depth: 1.0, inlay: tone(color) }, G);
    P.landInk = m.material.uniforms.uInlay; void tex; tex.dispose();
  }));
  P.face = (a, o, at, { dur = 1.4, ease: e = 'inout', sfx = 'whoosh-soft' } = {}) => {
    P.s.tl.to(v, { lon: a, lat: o, duration: dur, ease: e }, P.s.at(at)); P.hit(sfx, at, -4); return P;
  };
  P.updates.push(t => {
    const c = P.st.camera.state(t), [q] = P.st.camera.spin(t), az = c.az + q - P.rotation.y * 57.2958; G.rotation.set(0, 0, 0);
    const R = new THREE.Matrix4().makeRotationY(rad(az - 90 - v.lon)), f = new V(Math.sin(rad(az)), 0, Math.cos(rad(az))), ax = new V(f.z, 0, -f.x),
      T = new THREE.Matrix4().makeRotationAxis(ax, rad(v.lat * 0.55));
    G.quaternion.setFromRotationMatrix(T.multiply(R));
  });
  P.at3 = (a, o, up = 0) => place(a, o, r + up);
  P.pin = (a, o, at, { color: c = 'accent', sfx = 'tick', s = 0.55 } = {}) => {
    const g = P.st.add('pin', { color: c, size: s, sfx: false }); G.add(g.root); g.aside = true; g.keepOff = P; g.position.set(...place(a, o));
    g.root.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(...place(a, o, 1)));
    if (at !== undefined) { g.drop(at, { dur: 0.3, from: 1.2, sfx: null }); P.hit(sfx, at); } return g;
  };
  P.thud = 'thump';
}

/** Thousands of pallets as one field: only their outline and their gaps are drawn. Used by trueScale3d(). */
function pallets(P, { cols = 5, rows = 4, up: n = 1, load = 1.04, w = cols * 1.2, d = rows, h = n * (load + 0.14), color = 'good' }) {
  const k = Math.min(48, 4096 / Math.max(cols, rows)),
    side = (N, m) => (x, W, H) => {
      for (let i = 0; i < N; i++) for (let j = 0; j < m; j++) {
        const a = W / N, c = H / m, g = a * 0.09; x.fillStyle = css(mix(color, 'paper', 0.42 + 0.16 * noise(i, j)));
        x.fillRect(i * a + g / 2, j * c, a - g, c * load / (load + 0.14)); x.fillStyle = css('#b08a57');
        x.fillRect(i * a + g / 2, j * c + c * load / (load + 0.14), a - g, c * 0.09);
      }
    },
    top = (x, W, H) => {
      const a = W / cols, c = H / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        x.fillStyle = css(mix(color, 'paper', 0.42 + 0.2 * noise(i, j + 3))); x.fillRect(i * a + a * 0.045, j * c + c * 0.055, a * 0.91, c * 0.89);
      }
    };
  P.mesh(new Build().add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), 0, 'paper'), { color: shade(color, -0.55) });
  const put3 = (a, b, draw, at) => P.mesh(new Build().add(tiny(put(new THREE.PlaneGeometry(a, b), at)), new THREE.Color(1, 1, 1), 'paper'), { map: canvasTex(Math.min(4096, Math.round(cols * k)), Math.min(4096, Math.round((b === h ? n : rows) * k)), draw) });
  const e = 0.004;
  put3(w, h, side(cols, n), { pos: [0, h / 2, d / 2 + e] }); put3(d, h, side(rows, n), { rot: [0, 90, 0], pos: [w / 2 + e, h / 2, 0] });
  put3(w, d, top, { rot: [-90, 0, 0], pos: [0, h + e, 0] }); P.thud = 'thump';
}

land.sized = letters.sized = true;      // their `size` is a measure in units, not a scale

// ------------------------------------------------------------------ pictures from Blender
let SPRITES = null; const sprites = () => (SPRITES ||= fetch('/studio/assets/sprites/index.json').then(r => (r.ok ? r.json() : {})).catch(() => ({})));
/** The part of a cut-out that is more than faint shadow, row by row: for framing, and for labels that point at its edge. */
const seen = (im, w, h, ax, ay) => {
  const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.drawImage(im, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data, pos = [], idx = [];
  for (let j = 0; j < N; j++) {
    let a = -1, b = -1; for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 200) { if (a < 0) a = i; b = i + 1; } if (a < 0) continue;
    const k = pos.length / 3, X = i => w * (i / N - ax), Y = i => h * (ay - i / N); pos.push(X(a), Y(j), 0, X(b), Y(j), 0, X(b), Y(j + 1), 0, X(a), Y(j + 1), 0);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
};
/** A rendered cut-out from studio/assets/sprites, standing on the floor and facing the camera. h: height in units. It carries its own light and shadow, so use it with shot('sprite') or an az near 30 and an el near 28.   st.add('sprite', { name: 'bank', h: 2.4 }) */
function sprite(P, { name, h = 2 }) {
  P.s.load(sprites().then(async I => {
    const e = I[name]; if (!e) { P.s.fail(`stage3d sprite: "${name}" is not in studio/assets/sprites/index.json yet`); return; } const im = new Image();
    im.src = '/studio/assets/sprites/' + (e.file || name + '.png'); await im.decode();
    const k = h / im.height, w = im.width * k, [ax, ay] = e.anchor || [0.5, 0.92], g = new THREE.PlaneGeometry(w, h).translate(w * (0.5 - ax), h * (ay - 0.5), 0),
      n = g.attributes.position.count;
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); const t = new THREE.Texture(im); t.premultiplyAlpha = true;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
    const m = new THREE.Mesh(g, P.st.view.paint({ map: t, decal: true, premul: true, unlit: true })); m.frustumCulled = false; m.layers.set(1); m.renderOrder = 3;
    m.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(-rad(28), rad(30), 0, 'YXZ'))); m.hull = seen(im, w, h, ax, ay); P.rig.add(m);
    P.updates.push((t, rest) => rest || m.quaternion.copy(P.st.view.cam.quaternion));
  }));
}

export const PROPS = {
  coin, token, box, slab, crate, safe, vault, ledger, card, phone, laptop, block, house, column, scale: balance, lever, gate, conveyor, pipe, person, arrow, letters,
  bars, land, pin, globe, pallets, sprite
};
