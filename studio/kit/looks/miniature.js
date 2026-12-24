// The miniature set: the rendered objects in studio/assets/sprites on a coloured table, under a long lens, moved as if by hand.
//
//   import { shot, mini } from 'kit/looks/miniature.js';
//   theme: 'clay'
//
// A film: one table, one camera, from one moment to another
//   const A = await shot(s, 0, 'if you own', { table: '#f8a7ba', wall: '#ee8fa8', focus: 0 });      // a hard cut on both sides
//   const you = A.add('person-red', { x: -420, z: 60, h: 300 }).drop('there are');                  // it falls and lands exactly on the word
//   const [one, four] = A.block('14', { x: -200, z: 300, h: 420, color: '#2a3bd0' });               // letters cut from a solid, one object each
//   const page = A.sheet({ x: 300, y: 500, z: 0, w: 420, art: 'certificate' });                     // a loose sheet that can fly and turn in the air
//   page.fly({ x: 0, y: 2, yaw: 40, pitch: 0 }, 'if you own', 0.5, { arc: 200 });                    // over a hill, and down flat on the table
//   A.add('certificate', { x: 760, z: -900, h: 420 });                                              // close to the lens, so out of focus by itself
//   A.move({ x: 160, zoom: 1.2 }, 'apple shares', 1.4);                                              // near things pass faster than far things
//   A.note('Apple Form 10-K', 1.3);                                                                  // the source line
//
// What a hand can do, in a chain: drop, slide, hop, walk, fall (flat on its back), jolt, show, hide, sound. A.thump('company', 40, { not: [door] }) is
// something heavy landing: everything else hops and the camera shakes. For a pile, give each piece its height y and base = () => that height.
// On add(): tilt; flip (mirrored, so two of a kind do not look like twins); soft (extra px of blur, for a far row of houses); order (who lies on top at
// the same z). Put one into another: door.put('person-suit', 'through', { h: 390 }). Write on one: plate.slot('name', { w: 600 }).textContent = 'Your name'.
// On sheet(): both (printed on both sides), perch (lies on an object, not on the table), rank = t => n (its place in a pile that changes),
// art 'certificate:Some Name' | 'back' | 'blank'. A.when(node, at, till) shows words on a sign for a while. A.ground(draw) draws flat on the table.
// await A.spin('token', { h }) is a turntable: set its frame = t => picture number. A.report(t) prints what is where, how large and how sharp.
//
// The rules of the look
//   1. World units are the pixels of a frame at z = 0 and zoom 1. x runs to the right, y up, z away from us. h is the height of the object.
//      People are 300 high, and everything else is in that scale. Nothing is blown up past 1.3 times the size it was rendered at: A.report(t) says so.
//   2. Objects move on twos: fifteen poses a second, as in stop motion, with a shaky hand while they travel. The camera moves on every frame.
//   3. Nothing fades in. Things drop, slide, hop, tip and fall. A shadow stays on the table, slides away as its object is lifted and closes on contact.
//   4. The lens is long and wide open: whatever is not near z = focus is out of focus, as a disc, not as a smear. Focus can be pulled: A.move({ focus }).
//   5. One strong flat colour a scene. The wall is the same colour, a little deeper. The shadows are the table's own colour in the dark.
//
// A flat picture, without a camera: mini()
//   const p = await mini(s, 'phone-hand', { x: 960, y: 940, h: 820 });          // (x, y): the spot it stands on. h: its height, shadow not counted
//   const app = p.screen({ w: 390 });                                            // a page 390 px wide on the glass; the fingers stay in front of it
//   text(s, 'Your shares', { parent: app, x: 24, y: 64 });
//   const c = await mini(s, 'certificate', { x: 520, y: 900, w: 760 });
//   c.slot('name', { w: 640 }).textContent = 'Mrs A. Holder';                    // written on the paper, in its perspective
//   const b = await mini(s, 'box-open', { x: 1420, y: 900, h: 300 });
//   await b.put('token', 'inside', { h: 150 });                                  // stands in the box, its front wall hides the foot
//   s.tl.from(p.el, { y: 60, opacity: 0, duration: 0.6, ease: 'out' }, s.at('phone'));   // everything moves as one
//
// Every object was shot with the same lens, from the same height and under the same light (key from the upper left), so any of them can share a
// scene. Names, slots and screens are listed in assets/sprites/index.json. New objects: studio/blender/kit.py.
import { gsap } from 'gsap';
import { place, clamp, lerp, noise } from '../core.js';

const SPR = '/studio/assets/sprites/';
let INDEX; const index = () => (INDEX ||= fetch(SPR + 'index.json').then(r => r.json()));

/** The CSS transform that carries a w by h page onto four points: top left, top right, bottom right, bottom left. */
export function onto(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const p = x1 - x2, q = x3 - x2, u = x0 - x1 + x2 - x3, r = y1 - y2, t = y3 - y2, v = y0 - y1 + y2 - y3, D = p * t - q * r, g = (u * t - q * v) / D, k = (p * v - u * r) / D;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n => +n.toFixed(9)).join(',')})`;
}

/** The two places on an object that take DOM: the glass of a screen, and the named places on paper. W and H: the size of the object's picture. */
const pins = (s, name, meta, W, H, el) => {
  const pin = (quad, ratio, { w: cw, el: node = document.createElement('div') }, style) => { const ch = cw / ratio; place(node, { x: 0, y: 0, w: cw, h: ch, z: 1 }); Object.assign(node.style, { transformOrigin: '0 0', transform: onto(cw, ch, quad.map(([a, b]) => [a * W, b * H])) }, style(cw)); el.appendChild(node); (el._pins ||= []).push([node, cw / Math.hypot((quad[1][0] - quad[0][0]) * W, (quad[1][1] - quad[0][1]) * H)]); return node; };
  return {
    /** An interface on the blank screen, w px wide inside. The height follows from the shape of the glass. */
    screen: ({ w: cw = 390, el: node } = {}) => { if (!meta.screen) { s.fail(`mini: "${name}" has no screen`); return document.createElement('div'); } return pin(meta.screen, meta.screenRatio, { w: cw, el: node }, c => ({ overflow: 'hidden', background: '#fff', borderRadius: `${(meta.screenRadius || 0) * c}px` })); },
    /** Something printed or written in a named place: ink, so the paper stays visible under it. */
    slot: (key, { w: cw = 600, el: node } = {}) => { const q = meta.slots?.[key]; if (!q) { s.fail(`mini: "${name}" has no slot "${key}". Slots: ${Object.keys(meta.slots || {}).join(', ') || 'none'}`); return document.createElement('div'); } return pin(q, meta.slotRatios?.[key] || 4, { w: cw, el: node }, () => ({ mixBlendMode: 'multiply', display: 'flex', alignItems: 'center', justifyContent: 'center' })); },
  };
};

/** An object from the library. Give h or w (of the object itself). Returns { el, W, H, meta, at(u, v), screen({ w, el }), slot(name, { w, el }), put(object, slot, { h }) }. */
export async function mini(s, name, { x = 960, y = 860, h, w, z, parent, float = 0, seed = 0 } = {}) {
  const meta = (await s.load(index()))[name]; if (!meta) { s.fail(`mini: "${name}" is not in studio/assets/sprites/index.json`); return; }
  const [ax, ay] = meta.anchor, [x0, y0, x1, y1] = meta.box, k = h ? h / ((y1 - y0) * meta.h) : w ? w / ((x1 - x0) * meta.w) : 1, W = meta.w * k, H = meta.h * k, el = document.createElement('div'), left = x - ax * W, top = y - ay * H;
  el.className = 'mini'; place(el, { x: left, y: top, w: W, h: H, z }); el.style.transformOrigin = `${ax * 100}% ${ay * 100}%`; el.style.isolation = 'isolate'; (parent || s.world).appendChild(el);
  const layer = (file, zi) => { const im = s.img(SPR + file); im.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;z-index:${zi}`; el.appendChild(im); return im; }; layer(meta.file, 0); if (meta.over) layer(meta.over, 2);
  if (float) s.onFrame(t => { el.style.translate = `0 ${(Math.sin(t * 1.15 + seed) * float).toFixed(2)}px`; });
  return {
    el, W, H, meta, at: (u, v) => [left + u * W, top + v * H], ...pins(s, name, meta, W, H, el),
    /** Another object inside this one, standing in the middle of a named place and behind whatever is in front of it: the near walls of an open box, the post of a door. dx and dy shift it, in px. */
    put: (other, key = 'inside', { dx = 0, dy = 0, ...o } = {}) => { const q = meta.slots?.[key]; if (!q) { s.fail(`mini: "${name}" has no slot "${key}"`); return; } const mid = i => q.reduce((a, p) => a + p[i], 0) / 4; return mini(s, other, { x: mid(0) * W + dx, y: mid(1) * H + dy, z: 1, ...o, parent: el }); },
  };
}

// ------------------------------------------------------------------ time
/** A value over time: const x = track(0).to(100, 1.2, 0.6); x(1.5) is a number. add() lays a passing movement on top: a hop, a tremble. */
export function track(v0) {
  const seg = [], extra = [], f = t => { let v = v0; for (const q of seg) { if (t < q.t - 1e-6) break; const p = q.d > 0 ? clamp((t - q.t) / q.d) : 1; v += (q.v - v) * (p >= 1 ? 1 : q.e(p)); } for (const q of extra) if (t > q.t - 1e-6 && t < q.t + q.d - 1e-6) v += q.f((t - q.t) / q.d); return v; };
  f.to = (v, t, d = 0.6, e = 'std') => { seg.push({ v, t, d, e: typeof e === 'function' ? e : gsap.parseEase(e) }); seg.sort((a, b) => a.t - b.t); return f; };
  f.set = (v, t) => f.to(v, t, 0); f.add = (t, d, fn) => { extra.push({ t, d, f: fn }); return f; }; f.end = () => f(1e6); return f;
}
/** Objects are posed fifteen times a second. beat(t) is the pose nearest to a moment, pose(t) the one that is on the table at that moment. */
export const beat = t => Math.round(t * 15) / 15;
const pose = t => Math.floor((t * 30 + 0.5) / 2) / 15, arch = p => 4 * p * (1 - p);

// ------------------------------------------------------------------ the lens and the lamp
const RAD = Math.PI / 180, SE = Math.sin(28 * RAD), CE = Math.cos(28 * RAD), DIST = 3200;      // the camera looks 28 degrees down, from far away
const LAMP = [-0.51, 0.799, -0.319], CAST = [0.639, 0.399];                                    // towards the lamp; and where a shadow goes for each px of height: right, away
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** What the camera makes of a small step in the world (right, up, away): px to the right, px down. */
const seen = e => [e[0], -(e[1] * CE + e[2] * SE)];

// ------------------------------------------------------------------ pictures: an object is taken apart into itself and its shadow
const paper = (w, h) => new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).getContext('2d', { willReadFrequently: true });
const Q = 4;                                                                                  // shadows are soft: a quarter of the size is plenty
const sample = (v, W, H, x, y) => { x = clamp(x, 0, W - 1); y = clamp(y, 0, H - 1); const i = Math.min(W - 2, x | 0), j = Math.min(H - 2, y | 0), a = Math.max(0, i), b = Math.max(0, j), p = x - a, q = y - b, r = Math.min(W - 1, a + 1), s = Math.min(H - 1, b + 1); return (v[b * W + a] * (1 - p) + v[b * W + r] * p) * (1 - q) + (v[s * W + a] * (1 - p) + v[s * W + r] * p) * q; };
/** Fill the holes in a picture of numbers from ever coarser pictures of what is known around them. */
function heal(S, N, W, H) {
  const L = [{ v: S.map((v, i) => (N[i] ? v / N[i] : 0)), n: N.map(n => (n ? 1 : 0)), W, H }];
  while (L.at(-1).W > 1 || L.at(-1).H > 1) { const { v, n, W: w, H: h } = L.at(-1), w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), a = new Float32Array(w2 * h2), b = new Float32Array(w2 * h2); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = (y >> 1) * w2 + (x >> 1), i = y * w + x; a[c] += v[i] * n[i]; b[c] += n[i]; } for (let c = 0; c < a.length; c++) if (b[c]) { a[c] /= b[c]; b[c] = 1; } L.push({ v: a, n: b, W: w2, H: h2 }); }
  for (let l = L.length - 2; l >= 0; l--) { const { v, n, W: w, H: h } = L[l], up = L[l + 1]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!n[y * w + x]) v[y * w + x] = sample(up.v, up.W, up.H, (x - 0.5) / 2, (y - 0.5) / 2); }
  return L[0].v;
}
const RAW = new Map();                                                                        // the last few objects at full size; everything else is kept small
const recent = (key, make) => { let p = RAW.get(key); if (p) RAW.delete(key); else p = make(); RAW.set(key, p); if (RAW.size > 7) RAW.delete(RAW.keys().next().value); return p; };
const pixels = async file => { const b = await createImageBitmap(await (await fetch(SPR + file)).blob()), g = paper(b.width, b.height); g.drawImage(b, 0, 0); b.close(); return g; };
/** The render holds the object and its soft shadow in one picture. The shadow has one colour, so the two can be told apart, and the table under the object can be guessed. */
const takeApart = file => recent(file, async () => {
  const g = await pixels(file), { width: w, height: h } = g.canvas, im = g.getImageData(0, 0, w, h), d = im.data, W = Math.ceil(w / Q), H = Math.ceil(h / Q), S = new Float32Array(W * H), N = new Float32Array(W * H), own = new Uint8Array(w * h);
  for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { const i = p * 4, a = d[i + 3], c = (y >> 2) * W + (x >> 2); if (a > 205 || (Math.abs(d[i] - 43) + Math.abs(d[i + 1] - 34) + Math.abs(d[i + 2] - 32)) * a > 14 * 255) own[p] = 1; else { S[c] += a / 255; N[c]++; } }
  const F = heal(S, N, W, H), dark = [43, 34, 32];
  for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { const i = p * 4, a = d[i + 3]; if (!own[p]) d[i + 3] = 0; else if (a < 250) { const sh = Math.min(0.9, sample(F, W, H, (x - 1.5) / Q, (y - 1.5) / Q)), A = a / 255, m = (A - sh) / (1 - sh); if (m < 0.03) d[i + 3] = 0; else { for (let j = 0; j < 3; j++) d[i + j] = clamp((A * d[i + j] - (1 - m) * sh * dark[j]) / m, 0, 255); d[i + 3] = m * 255; } } }
  g.putImageData(im, 0, 0); const q = paper(W, H), o = q.createImageData(W, H); for (let i = 0; i < W * H; i++) o.data[i * 4 + 3] = F[i] * 255; q.putImageData(o, 0, 0);
  return { body: g.canvas, shade: q.canvas };
});
const shrink = (src, w, h) => { let c = src; while (c.width > w * 2.2) { const g = paper(c.width / 2, c.height / 2); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, g.canvas.width, g.canvas.height); c = g.canvas; } const g = paper(w, h); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, g.canvas.width, g.canvas.height); return g.canvas; };
/** What a wide open lens does to a point: a disc of even light. r in px, about 6 is enough. The sums are made in light, not in screen values. */
function disc(src, r) {
  const p = Math.ceil(r) + 1, w = src.width + 2 * p, h = src.height + 2 * p, g = paper(w, h); g.drawImage(src, p, p); const im = g.getImageData(0, 0, w, h), d = im.data, R = Math.floor(r), wide = [], n = w + 1, P = new Float32Array(n * h * 4); let area = 0;
  for (let y = -R; y <= R; y++) { const x = Math.round(Math.sqrt(r * r - y * y)); wide.push(x); area += 2 * x + 1; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = (y * n + x) * 4, a = d[i + 3] / 255; for (let j = 0; j < 3; j++) P[o + 4 + j] = P[o + j] + a * (d[i + j] / 255) ** 2; P[o + 7] = P[o + 3] + a; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0, b = 0, c = 0, e = 0; for (let k = -R; k <= R; k++) { const yy = y + k; if (yy < 0 || yy >= h) continue; const q = wide[k + R], l = (yy * n + Math.max(0, x - q)) * 4, m = (yy * n + Math.min(w, x + q + 1)) * 4; a += P[m] - P[l]; b += P[m + 1] - P[l + 1]; c += P[m + 2] - P[l + 2]; e += P[m + 3] - P[l + 3]; } const i = (y * w + x) * 4; if (e > 1e-3) { d[i] = 255 * Math.sqrt(a / e); d[i + 1] = 255 * Math.sqrt(b / e); d[i + 2] = 255 * Math.sqrt(c / e); } d[i + 3] = 255 * e / area; }
  g.putImageData(im, 0, 0); return { c: g.canvas, p };
}
const MADE = new Map();
/** One finished picture of a part: at the size it is needed, as sharp as it has to be. blur: diameter in px of the full-size picture. Returns { src, pad, size } in full-size px. */
const print = (key, part, k, blur, tint) => { k = Math.min(1, 1.22 ** Math.ceil(Math.log(k) / Math.log(1.22))); blur = blur ? 1.2 ** Math.round(Math.log(blur) / Math.log(1.2)) : 0; const id = [key, k.toFixed(4), blur.toFixed(2), tint || ''].join('|'); if (!MADE.has(id)) MADE.set(id, (async () => {
  const src = await part(), full = src.full || 1, q = Math.min(1, full * Math.min(k, blur ? 12 / blur : 9)); let c = src, z = 1, pad = 0;       // full: a part may be stored smaller than life. q: the print against the part as stored
  if (q < 0.93) { c = shrink(src, src.width * q, src.height * q); z = c.width / src.width; }
  if (blur) { const r = blur / 2 / full * z; if (r > 0.6) { const b = disc(c, r); c = b.c; pad = b.p; } }
  if (tint) { const g = paper(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); c = g.canvas; }
  return { src: URL.createObjectURL(await c.convertToBlob()), pad: pad / z * full, w: c.width / z * full, h: c.height / z * full };
})()); return MADE.get(id); };
/** hex times a number, and hex towards white: the only two things that light does to a flat colour here. */
const rgbOf = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), darker = (c, f) => `rgb(${rgbOf(c).map(v => Math.round(v * f)).join(',')})`;

// ------------------------------------------------------------------ loose sheets: the face of the certificate, laid flat
const UNIT = q => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, p = x1 - x2, r = x3 - x2, u = x0 - x1 + x2 - x3, a = y1 - y2, t = y3 - y2, v = y0 - y1 + y2 - y3, D = p * t - r * a, g = (u * t - r * v) / D, k = (p * v - u * a) / D; return (s, w) => { const n = g * s + k * w + 1; return [((x1 - x0 + g * x1) * s + (x3 - x0 + k * x3) * w + x0) / n, ((y1 - y0 + g * y1) * s + (y3 - y0 + k * y3) * w + y0) / n]; }; };
const AW = 760, AH = 544, ART = new Map();
/** Sheets by name: 'certificate', 'certificate:Some Name' (written on its name line), 'back', 'blank'. With a | at the end: the same, printed on the other side. */
const art = name => { if (!ART.has(name)) ART.set(name, (async () => {
  const g = paper(AW, AH), [kind, who] = name.split(':'); if (name.endsWith('|')) { g.setTransform(-1, 0, 0, 1, AW, 0); g.drawImage(await art(name.slice(0, -1)), 0, 0); return g.canvas; }
  if (kind === 'certificate') {
    const meta = (await index()).certificate, src = await pixels(meta.file), { width: w, height: h } = src.canvas, s = src.getImageData(0, 0, w, h).data, im = g.createImageData(AW, AH), f = UNIT(meta.slots.face);
    for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { const [a, b] = f(0.012 + 0.976 * (x + 0.5) / AW, 0.014 + 0.972 * (y + 0.5) / AH), X = clamp(a * w - 0.5, 0, w - 2), Y = clamp(b * h - 0.5, 0, h - 2), i = X | 0, j = Y | 0, p = X - i, q = Y - j, o = (y * AW + x) * 4; for (let c = 0; c < 3; c++) { const v = n => s[((j + (n >> 1)) * w + i + (n & 1)) * 4 + c]; im.data[o + c] = Math.min(255, ((v(0) * (1 - p) + v(1) * p) * (1 - q) + (v(2) * (1 - p) + v(3) * p) * q) * 1.07); } im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0);
    if (who) { g.fillStyle = '#17202b'; g.font = `700 ${who.length > 12 ? 74 : 88}px Caveat`; g.textAlign = 'center'; g.fillText(who, AW * 0.5, AH * 0.575); }
  } else { g.fillStyle = kind === 'back' ? '#f6f3ea' : '#fbfaf6'; g.fillRect(0, 0, AW, AH); if (kind === 'back') { g.strokeStyle = '#2f43c9'; g.lineWidth = 7; g.strokeRect(26, 26, AW - 52, AH - 52); } }
  return g.canvas;
})()); return ART.get(name); };
/** The address of such a sheet as a picture, for a page on a screen. */
export const printed = async name => (await print(name, () => art(name), 0.6, 0)).src;
const softBox = r => async () => { const g = paper(256, 200); g.filter = `blur(${r}px)`; g.fillStyle = '#000'; g.fillRect(48, 40, 160, 120); return g.canvas; };

// ------------------------------------------------------------------ letters cut from a solid
/** One letter as an object: front, sides and shadow, seen by the same lens under the same lamp. Sizes in world px, res: pixels of the picture per world px. */
function carve(ch, { h, depth, color, yaw, res, weight, stretch }) {
  const face = paper(8, 8), type = (g, px) => { g.font = `${weight} ${px}px "Bricolage Grotesque"`; g.fontStretch = stretch; }; type(face, 1000);
  const cap = face.measureText('H').actualBoundingBoxAscent / 1000, m = face.measureText(ch), px = h / cap * res, left = m.actualBoundingBoxLeft * px / 1000, right = m.actualBoundingBoxRight * px / 1000, up = m.actualBoundingBoxAscent * px / 1000, down = m.actualBoundingBoxDescent * px / 1000, adv = m.width * px / 1000;
  const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD), U = [c, s * SE], B = [s, -c * SE], P = 10, fw = Math.ceil(left + right) + 2 * P, fh = Math.ceil(up + down) + 2 * P, dep = depth * res, H = h * res;
  const reach = up * CAST[0] + dep * B[0] + H * 0.16, ox = 24 + H * 0.1, oy = up * CE + dep * c * SE + 24, W = ox + (right + left) * c + reach + 30, T = oy + (left + right) * U[1] + down * CE + H * 0.12 + 30;
  const make = async () => {
    const f = paper(fw, fh); type(f, px); f.fillText(ch, P + left, P + up); const mask = f.getImageData(0, 0, fw, fh).data, soft = paper(fw, fh); soft.filter = `blur(${Math.max(1.6, H * 0.012)}px)`; soft.drawImage(f.canvas, 0, 0); const b = soft.getImageData(0, 0, fw, fh).data;
    const front = f.createImageData(fw, fh), side = f.createImageData(fw, fh), [r0, g0, b0] = rgbOf(color), amb = 0.62, dif = 0.48, base = amb + dif * dot(LAMP, [-s, 0, -c]), tone = (o, i, l) => { const k = l / base, up2 = Math.max(0, k - 1) * 0.75, dn = Math.min(1, k); [r0, g0, b0].forEach((v, j) => { o.data[i + j] = lerp(v * dn, 255, up2); }); };
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const i = (y * fw + x) * 4, a = mask[i + 3]; if (!a) continue;
      const at = (p, q) => b[(clamp(q, 0, fh - 1) * fw + clamp(p, 0, fw - 1)) * 4 + 3] / 255; let nx = at(x - 1, y) - at(x + 1, y), ny = at(x, y + 1) - at(x, y - 1); const g = Math.hypot(nx, ny) || 1, edge = clamp(g * H * 0.022 - 0.12); nx /= g; ny /= g;            // outward normal in the face: right, up
      const l = nx * (LAMP[0] * c - LAMP[2] * s) + ny * LAMP[1]; tone(side, i, amb + dif * Math.max(0, l)); side.data[i + 3] = a; tone(front, i, base + edge * dif * (l * 0.62 - 0.04)); front.data[i + 3] = a; }
    const F = paper(fw, fh), S = paper(fw, fh); F.putImageData(front, 0, 0); S.putImageData(side, 0, 0); const o = paper(W, T), lay = (g, img, k) => { g.setTransform(U[0], U[1], 0, CE, ox + k * dep * B[0], oy + k * dep * B[1]); g.drawImage(img, -P, -P - up); };
    const n = Math.ceil(dep / 0.8); for (let i = n; i > 0; i--) lay(o, S.canvas, i / n); lay(o, F.canvas, 0);
    // the shadow: the letter laid down on the table, away from the lamp, softer with height; and a dark line where it touches
    const g = paper(W / Q, T / Q), cast = (tall, blur, alpha) => { const t = paper(W / Q, T / Q); for (let i = 0; i <= 10; i++) { const k = i / 10 * dep; t.setTransform(U[0] / Q, U[1] / Q, -CAST[0] * tall / Q, CAST[1] * SE * tall / Q, (ox + k * B[0]) / Q, (oy + k * B[1]) / Q); t.drawImage(f.canvas, -P, -P - up); } g.filter = `blur(${blur / Q}px)`; g.globalAlpha = alpha; g.drawImage(t.canvas, 0, 0); };
    cast(1, H * 0.045 + 6, 0.5); cast(0.34, H * 0.02 + 4, 0.34); cast(0.06, 5, 0.5); return { body: o.canvas, shade: g.canvas };
  };
  return { adv: adv / res, left: left / res, meta: { w: W, h: T, anchor: [ox / W, oy / T], box: [ox / W, (oy - up * CE - dep * c * SE) / T, (ox + (left + right) * c + dep * s) / W, (oy + (left + right) * U[1]) / T] }, K: 1 / res, make, key: [ch, h, depth, color, yaw, res, weight, stretch].join('/') };
}

// ------------------------------------------------------------------ the set
const keep = (el, k, v) => { const c = el._kept ??= {}; if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
const mat = (a, b, c, d, e, f) => `matrix(${a.toFixed(5)},${b.toFixed(5)},${c.toFixed(5)},${d.toFixed(5)},${e.toFixed(2)},${f.toFixed(2)})`;
const box = (tag, parent, css = '') => { const e = document.createElement(tag); e.style.cssText = 'position:absolute;left:0;top:0;' + css; parent.appendChild(e); return e; };

/** One table and one camera, from one moment to another. a: 0 or a phrase or seconds. b: the same, or nothing for the end of the scene.
 *  table, wall: flat colours. back: how far away the table ends. x, z, up: what the camera looks at. zoom, focus. lens: how wide it is open, 0 is sharp everywhere. */
export async function shot(s, a, b, { table = '#f8a7ba', wall, back = 1500, lens = 120, x = 0, z = 0, up = 260, zoom = 1, focus = 0, shade = 0.2 } = {}) {
  const lib = await s.load(index()), t0 = a === 0 ? -1 : s.at(a), t1 = b == null ? 1e9 : s.at(b), A0 = Math.max(0, t0), A1 = Math.min(s.dur, t1), all = [], later = [], dark = darker(table, shade);
  const el = box('div', s.world, `width:${s.W}px;height:${s.H}px;overflow:hidden;visibility:hidden;isolation:isolate;background-color:${table}`), cam = { x: track(x), z: track(z), up: track(up), zoom: track(zoom), focus: track(focus) };
  const view = t => ({ x: cam.x(t), z: cam.z(t), up: cam.up(t), zoom: cam.zoom(t), focus: cam.focus(t) });
  /** A point of the world on the screen: [x, y, px per world px]. */
  const proj = (V, X, Y, Z) => { const k = DIST * V.zoom / (DIST - (Y - V.up) * SE + (Z - V.z) * CE); return [s.W / 2 + k * (X - V.x), s.H / 2 - k * ((Y - V.up) * CE + (Z - V.z) * SE), k]; };
  const loose = (V, Z, K) => lens * CE * Math.abs(Z - V.focus) / (DIST * K);                    // diameter of the disc, in px of the object's own picture
  const depth = Z => 3000 - Math.round(Z / 4), pan = (V, X) => clamp((proj(V, X, 0, 0)[0] - s.W / 2) / 1500, -0.6, 0.6);

  // One picture for every degree of blur that a part goes through while the shot lasts; between two of them one lies over the other.
  const stack = (parent, zi) => { const h = { at: [], put: null }; h.set = async (key, part, k, lo, hi, tint) => {
      const eye = 1.7 / k, L = hi < eye ? [0] : hi / Math.max(lo, eye) < 1.5 && lo >= eye ? [Math.sqrt(lo * hi)] : []; if (!L.length) { if (lo < eye) L.push(0); for (let v = Math.max(lo, eye * 1.5); ; v *= 1.7) { L.push(v); if (v >= hi) break; } }
      h.at = await Promise.all(L.map(async v => { const p = await print(key, part, k, v, tint), im = box('img', parent, `z-index:${zi};visibility:hidden;left:${-p.pad}px;top:${-p.pad}px;width:${p.w}px;height:${p.h}px`); im.decoding = 'sync'; im.src = p.src; await im.decode(); return { v, im }; })); };
    h.show = (v, share = 1) => { const n = h.at.length; if (!n) return; let i = 0; while (i < n - 1 && h.at[i + 1].v <= v) i++; const p = i < n - 1 ? clamp((v - h.at[i].v) / (h.at[i + 1].v - h.at[i].v)) : 0; h.at.forEach((q, j) => { const o = (j === i ? 1 : j === i + 1 ? p : 0) * share; keep(q.im, 'visibility', o > 0.004 ? '' : 'hidden'); keep(q.im, 'opacity', o >= 0.996 ? '1' : o.toFixed(3)); }); }; return h; };
  // While a part is on the table and in the picture: the largest it gets, the least and the most it is out of focus.
  const demand = look => { let k = 0, lo = 1e9, hi = 0; for (let t = Math.ceil(A0 * 15) / 15 - 1 / 15; t < A1 + 0.01; t += 1 / 15) { const q = look(pose(Math.max(A0, t)), view(Math.max(A0, t))); if (q) { k = Math.max(k, q.k); lo = Math.min(lo, q.c); hi = Math.max(hi, q.c); } } return k ? { k, lo, hi } : null; };

  // -------------------------------------------- an object that stands
  const stand = (name, meta, K, key, part, { x: X = 0, y: Y = 0, z: Z = 0, tilt = 0, order = 0, shadow = 1, yaw = 17, lean = 74, soft = 0, flip = false, reel } = {}) => {
    const { w, h } = meta, ax = meta.anchor[0] * w, ay = meta.anchor[1] * h, e = box('div', el, `width:${w}px;height:${h}px;transform-origin:0 0;isolation:isolate;visibility:hidden`), g = box('div', el, `width:${w}px;height:${h}px;transform-origin:0 0;visibility:hidden`), body = stack(e, 0), over = meta.over && stack(e, 2), ground = stack(g, 0), air = stack(g, 0), id = all.length, kids = [], mirror = flip ? -1 : 1;
    const c = { name, el: e, shadow: g, meta, K, kids, x: track(X), y: track(Y), z: track(Z), tilt: track(tilt), lay: track(0), sq: track(1), size: track(1), base: track(0), on: track(1), frame: track(0), ...pins(s, name, meta, w, h, e) };
    const strip = reel && box('div', e, `width:${w}px;height:${h}px;background:url(${reel.src}) 0 0/${reel.cols * 100}% ${reel.rows * 100}%`); if (reel) s.img(reel.src);
    const where = (t, V) => { if (c.on(t) < 0.5) return null; const px = c.x(t), py = c.y(t), pz = c.z(t), [sx, sy, k] = proj(V, px, py, pz); return { px, py, pz, sx, sy, a: k * K * c.size(t) }; };
    const inFrame = q => { const [l, u, r, d] = meta.box, m = 60; return q.sx + (l * w - ax) * q.a < s.W + m && q.sx + (r * w - ax) * q.a > -m && q.sy + (u * h - ay) * q.a < s.H + m && q.sy + (h - ay) * q.a > -m; };
    c.rect = (t, V = view(t)) => { const q = where(t, V); if (!q) return null; const [l, u, r, d] = meta.box; return { x0: q.sx + (l * w - ax) * q.a, y0: q.sy + (u * h - ay) * q.a, x1: q.sx + (r * w - ax) * q.a, y1: q.sy + (d * h - ay) * q.a, scale: q.a, blur: loose(V, q.pz, K) * q.a, foot: [q.sx, q.sy] }; };
    c.point = (u, v, t = A1) => { const q = c.size(t) * K; return [c.x(t) + (u * w - ax) * q, c.y(t) + (ay - v * h) * q / CE, c.z(t)]; };      // where a spot of the picture is in the world, if the object is flat
    const P0 = [Math.cos(yaw * RAD), 0, -Math.sin(yaw * RAD)], back3 = [Math.sin(yaw * RAD), 0, Math.cos(yaw * RAD)], rise = th => seen([Math.cos(th) * back3[0], Math.sin(th), Math.cos(th) * back3[2]]);
    c.draw = (t, V) => { const q = where(t, V), show = q && inFrame(q); keep(e, 'visibility', show ? '' : 'hidden'); keep(g, 'visibility', q && shadow ? '' : 'hidden'); if (!q) return; const o = loose(V, q.pz, K) + soft / K;
      if (shadow) { const lift = Math.max(0, q.py - c.base(t)), [gx, gy, gk] = proj(V, q.px + CAST[0] * lift, c.base(t), q.pz + CAST[1] * lift), k = gk * K * c.size(t) * (1 + lift / 2600), f = 1 - 0.5 * clamp(c.lay(t) / 90); keep(g, 'transform', mat(k, 0, 0, k * f, gx - ax * k, gy - ay * k * f)); keep(g, 'opacity', (shadow * clamp(1 - lift / 1300, 0.2)).toFixed(3)); keep(g, 'zIndex', String(2000 - Math.round(q.pz / 8))); const up = clamp((lift - 6) / 90); ground.show(o, 1 - up); air.show(o, up); }
      if (!show) return; const p = t - 1 / 15, going = c.on(p) > 0.5 && Math.abs(c.x(p) - q.px) + Math.abs(c.z(p) - q.pz) + Math.abs(c.y(p) - q.py) > 1.5, r = (c.tilt(t) + (going ? (noise(id, Math.round(t * 15)) - 0.5) * 1.3 : 0)) * RAD, sq = c.sq(t), C = Math.cos(r) * q.a, S = Math.sin(r) * q.a, l = c.lay(t) / 90, wide = 1 / Math.sqrt(sq);
      let m = [wide * mirror, 0, 0, sq]; if (l) { const U = seen(P0), V0 = rise(lean * RAD), V1 = rise(lean * RAD * (1 - l)), D = U[0] * V0[1] - V0[0] * U[1]; m = [(U[0] * V0[1] - V1[0] * U[1]) / D, (U[1] * V0[1] - V1[1] * U[1]) / D, (-U[0] * V0[0] + V1[0] * U[0]) / D, (-U[1] * V0[0] + V1[1] * U[0]) / D]; }
      const M = [C * m[0] - S * m[1], S * m[0] + C * m[1], C * m[2] - S * m[3], S * m[2] + C * m[3]]; keep(e, 'transform', mat(...M, q.sx - M[0] * ax - M[2] * ay, q.sy - M[1] * ax - M[3] * ay)); keep(e, 'zIndex', String(depth(q.pz) + order)); body.show(o); over && over.show(o); for (const [n, k] of e._pins || []) keep(n, 'filter', o * q.a > 1.7 ? `blur(${(o * k * 0.27).toFixed(1)}px)` : ''); if (reel) { const i = ((Math.round(c.frame(t)) % reel.n) + reel.n) % reel.n; keep(strip, 'backgroundPosition', `${(i % reel.cols) / (reel.cols - 1) * 100}% ${Math.floor(i / reel.cols) / (reel.rows - 1) * 100}%`); } for (const k of kids) k.draw(t, o); };
    c.dress = async () => { let up = false; const n = demand((t, V) => { const q = where(t, V); if (q && q.py - c.base(t) > 6) up = true; return q && inFrame(q) ? { k: q.a, c: loose(V, q.pz, K) + soft / K } : null; }); if (!n) return; n.up = up; const jobs = reel ? [] : [body.set(key, async () => (await part()).body, n.k, n.lo, n.hi)]; const cast = async () => { const q = (await part()).shade; q.full = Q; return q; }; if (shadow) jobs.push(ground.set(key + '~', cast, n.k, n.lo, n.hi, dark)); if (shadow && n.up) jobs.push(air.set(key + '~', cast, n.k, Math.max(n.lo, 34 / K), Math.max(n.hi, 34 / K), dark)); if (over) jobs.push(over.set(meta.over, async () => (await pixels(meta.over)).canvas, n.k, n.lo, n.hi)); for (const k of kids) jobs.push(k.dress(n)); await Promise.all(jobs); };
    all.push(c); return moves(c);
  };

  // -------------------------------------------- everything a hand can do with it. Each returns the object, so moves can be chained
  const moves = c => Object.assign(c, {
    show: t => { c.on = track(0).set(1, beat(s.at(t))); return c; }, hide: t => { c.on.set(0, beat(s.at(t))); return c; },
    /** Falls and touches the table exactly at `at`. from: how high (default: from above the frame). bounce: share of the height. */
    drop: (at, { from, dur, tilt = 0, bounce = 0.05, sfx = 'thump', gain = 0, rate = 1, jolt = 0, late = 0 } = {}) => {
      const t = beat(s.at(at) + late), V = view(t), [sx, sy, k] = proj(V, c.x(t), c.y(t), c.z(t)); from ??= Math.max(160, (sy + 80) / (k * CE)); dur ??= 0.32 * Math.sqrt(from / 1000) * Math.sqrt(V.zoom); const d = Math.max(2 / 15, beat(dur)), was = t - d;
      c.on = track(0).set(1, was); c.y.add(was, d, p => from * (1 - p * p)); if (bounce) c.y.add(t, 0.2, p => Math.min(34, from * bounce) * arch(p)); if (tilt) { c.tilt.add(was, d, p => tilt * (1 - p * 0.5)); c.tilt.add(t, 0.27, p => tilt * 0.5 * Math.cos(p * Math.PI * 1.5) * (1 - p)); } if (sfx) s.sfx(sfx, t, { gain, rate, pan: clamp((sx - 960) / 1500, -0.6, 0.6) }); if (jolt) T.thump(t, jolt, { not: [c] }); return c; },
    /** Slides, or is carried if y changes too. */
    slide: (to, at, dur = 0.5, ease = 'std') => { const t = beat(s.at(at)); for (const k of ['x', 'y', 'z', 'tilt', 'lay', 'size']) if (to[k] !== undefined) c[k].to(to[k], t, dur, ease); return c; },
    /** A little jump, on the spot or to somewhere. */
    hop: (at, { h = 60, dur = 0.2667, x: X, z: Z, tilt = 0 } = {}) => { const t = beat(s.at(at)); c.y.add(t, dur, p => h * arch(p)); if (X !== undefined) c.x.to(X, t, dur, 'none'); if (Z !== undefined) c.z.to(Z, t, dur, 'none'); if (tilt) c.tilt.add(t, dur, p => tilt * Math.sin(p * Math.PI)); return c; },
    /** Walks as a pawn is walked over a board: tilted to one side, then to the other. */
    walk: (to, at, dur, { steps = Math.max(2, Math.round(dur / 0.2)), h = 22, tilt = 5 } = {}) => { const t = beat(s.at(at)), d = dur / steps, X = c.x(t), Z = c.z(t); for (let i = 0; i < steps; i++) c.hop(t + i * d, { h, dur: d, x: lerp(X, to.x ?? X, (i + 1) / steps), z: lerp(Z, to.z ?? Z, (i + 1) / steps), tilt: i % 2 ? tilt : -tilt }); return c; },
    /** Falls flat on its back. For flat things: a certificate, a nameplate. */
    fall: (at, dur = 0.4, { to = 90, sfx = 'knock', gain = 0 } = {}) => { const t = beat(s.at(at)); c.lay.to(to, t, dur, p => p * p); c.lay.add(t + dur, 0.2, p => -7 * arch(p)); if (sfx) s.sfx(sfx, t + dur, { gain, pan: pan(view(t), c.x(t)) }); return c; },
    jolt: (at, h = 24, late = 0) => { const t = beat(s.at(at) + late); if (c.on(t) < 0.5) return c; c.y.add(t, 0.2667, p => h * arch(p)); const r = (noise(all.indexOf(c), Math.round(t * 15)) - 0.5) * h / 4; c.tilt.add(t, 0.4, p => r * Math.sin(p * Math.PI * 2) * (1 - p)); return c; },
    /** A sound at the place where it stands. */
    sound: (name, at, o = {}) => { const t = s.at(at); s.sfx(name, t, { pan: pan(view(t), c.x(t)), ...o }); return c; },
  });

  // -------------------------------------------- a loose sheet of paper
  const flat = ({ x: X = 0, y: Y = 0, z: Z = 0, w = 420, yaw = 15.6, pitch = 0, roll = 0, art: face = 'certificate', order = 0, perch = false, both = false } = {}) => {
    const e = box('div', el, `width:${AW}px;height:${AH}px;transform-origin:0 0;visibility:hidden`), g = box('div', el, 'width:256px;height:200px;transform-origin:0 0;visibility:hidden'), front = stack(e, 0), rear = stack(e, 0), night = box('div', e, `width:${AW}px;height:${AH}px;z-index:1;background:${darker(table, 0.12)};opacity:0`), near = stack(g, 0), far = stack(g, 0), K = w / AW, id = all.length;
    const c = { name: 'sheet', el: e, shadow: g, K, x: track(X), y: track(Y), z: track(Z), yaw: track(yaw), pitch: track(pitch), roll: track(roll), size: track(1), on: track(1), base: track(0), lay: track(0), tilt: track(0), face };
    const axes = t => { const q = c.yaw(t) * RAD, p = c.pitch(t) * RAD, r = c.roll(t) * RAD, u = [Math.cos(q), 0, -Math.sin(q)], b = [Math.sin(q), 0, Math.cos(q)], v = [Math.cos(p) * b[0], Math.sin(p), Math.cos(p) * b[2]], C = Math.cos(r), S = Math.sin(r); return { u: u.map((n, i) => C * n + S * v[i]), v: v.map((n, i) => C * n - S * u[i]), n: [-Math.sin(p) * b[0], Math.cos(p), -Math.sin(p) * b[2]] }; };
    const where = (t, V) => { if (c.on(t) < 0.5) return null; const px = c.x(t), py = c.y(t), pz = c.z(t), [sx, sy, k] = proj(V, px, py, pz); return { px, py, pz, sx, sy, k: k * K * c.size(t) }; }, inFrame = q => { const r = AW * 0.62 * q.k + 30; return q.sx > -r && q.sx < s.W + r && q.sy > -r && q.sy < s.H + r; };
    c.rect = (t, V = view(t)) => { const q = where(t, V); if (!q) return null; const { u, v } = axes(t), U = seen(u), W = seen(v), a = AW / 2 * q.k, b = AH / 2 * q.k, dx = Math.abs(U[0]) * a + Math.abs(W[0]) * b, dy = Math.abs(U[1]) * a + Math.abs(W[1]) * b; return { x0: q.sx - dx, x1: q.sx + dx, y0: q.sy - dy, y1: q.sy + dy, scale: q.k, blur: loose(V, q.pz, K) * q.k, foot: [q.sx, q.sy] }; };
    c.draw = (t, V) => { const q = where(t, V), show = q && inFrame(q); keep(e, 'visibility', show ? '' : 'hidden'); if (!q) { keep(g, 'visibility', 'hidden'); return; } const { u, v, n } = axes(t), o = loose(V, q.pz, K), lift = Math.max(0, q.py - c.base(t)), rank = c.rank ? c.rank(t) : order, still = Math.abs(c.pitch(t)) < 14 && lift < 3;
      const U = seen(u), W = seen(v), up = n[1] * SE - n[2] * CE > 0, facing = n.map(m => (up ? m : -m)), light = clamp(1 - (0.6 + 0.5 * Math.max(0, dot(facing, LAMP))) / 1);
      if (show) { keep(e, 'transform', mat(U[0] * q.k, U[1] * q.k, -W[0] * q.k, -W[1] * q.k, q.sx - U[0] * q.k * AW / 2 + W[0] * q.k * AH / 2, q.sy - U[1] * q.k * AW / 2 + W[1] * q.k * AH / 2)); keep(e, 'zIndex', String(still && !perch ? 1000 + 2 * rank : depth(q.pz) + 1)); front.at.forEach(f => keep(f.im, 'display', up ? '' : 'none')); rear.at.forEach(f => keep(f.im, 'display', up ? 'none' : '')); (up ? front : rear).show(o); keep(night, 'opacity', light.toFixed(3)); }
      const [gx, gy, gk] = proj(V, q.px + CAST[0] * lift, c.base(t), q.pz + CAST[1] * lift), k = gk * K * c.size(t), ug = seen([u[0] + CAST[0] * u[1], 0, u[2] + CAST[1] * u[1]]), vg = seen([v[0] + CAST[0] * v[1], 0, v[2] + CAST[1] * v[1]]), sx = AW / 160 * k, sy = AH / 120 * k, drop = still ? 5 * k / K : 0;
      keep(g, 'visibility', ''); keep(g, 'transform', mat(ug[0] * sx, ug[1] * sx, -vg[0] * sy, -vg[1] * sy, gx + drop - ug[0] * sx * 128 + vg[0] * sy * 100, gy + drop * 0.6 - ug[1] * sx * 128 + vg[1] * sy * 100)); keep(g, 'zIndex', String(still ? 999 + 2 * rank : 1990)); const p = clamp(lift / 90); near.at.forEach(f => keep(f.im, 'opacity', (0.62 * (1 - p)).toFixed(3))); far.at.forEach(f => keep(f.im, 'opacity', (0.5 * p * clamp(1 - lift / 1500, 0.25)).toFixed(3))); };
    c.dress = async () => { const n = demand((t, V) => { const q = where(t, V); return q && inFrame(q) ? { k: q.k, c: loose(V, q.pz, K) } : null; }); if (!n) return; await Promise.all([front.set(face, () => art(face), n.k, n.lo, n.hi), rear.set(both ? face + '|' : 'back', () => art(both ? face + '|' : 'back'), n.k, n.lo, n.hi), near.set('near', softBox(3.5), 1, 0, 0, dark), far.set('far', softBox(15), 1, 0, 0, dark)]); [near, far].forEach(f => { f.at.forEach(q => { keep(q.im, 'visibility', ''); }); }); };
    all.push(c); moves(c);
    /** Through the air to a new place and a new position. arc: how high it is thrown. */
    c.fly = (to, at, dur = 0.6, { arc = 0, ease = 'inout' } = {}) => { const t = beat(s.at(at)); for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'size']) if (to[k] !== undefined) c[k].to(to[k], t, dur, ease); if (arc) c.y.add(t, dur, p => arc * arch(p)); return c; };
    return c;
  };

  const T = {
    el, cam, s, all, view, proj, t0: A0, t1: A1, dark, timed: [],
    /** An object from the library, standing on (x, z). h or w: its size. yaw and lean: how its front stands, for fall(). */
    add: (name, { h, w, ...o } = {}) => { const m = lib[name]; if (!m) { s.fail(`shot.add: "${name}" is not in studio/assets/sprites/index.json`); return null; } const [l, u, r, d] = m.box, K = h ? h / ((d - u) * m.h) : w ? w / ((r - l) * m.w) : 1; const c = stand(name, m, K, m.file, () => takeApart(m.file), o);
      /** Another object in a named place of this one, behind whatever is in front of it. h in world px, dx and dy too. at: when it is there. */
      c.put = (other, key = 'inside', { h: h2 = 200, dx = 0, dy = 0, at } = {}) => { const n = lib[other], q = m.slots[key], k = h2 / ((n.box[3] - n.box[1]) * n.h) / K, mx = (q[2][0] + q[3][0]) / 2 * m.w + dx / K, my = (q[2][1] + q[3][1]) / 2 * m.h - dy / K, e = box('div', c.el, `width:${n.w}px;height:${n.h}px;transform-origin:0 0;z-index:1;transform:${mat(k, 0, 0, k, mx - n.anchor[0] * n.w * k, my - n.anchor[1] * n.h * k)}`), body = stack(e, 1), ground = stack(e, 0), on = at === undefined ? 0 : beat(s.at(at));
        c.kids.push({ draw: (t, v) => { keep(e, 'visibility', t >= on - 1e-6 ? '' : 'hidden'); body.show(v / k); ground.show(v / k); }, dress: N => Promise.all([body.set(n.file, async () => (await takeApart(n.file)).body, N.k * k, N.lo / k, N.hi / k), ground.set(n.file + '~', async () => { const z = (await takeApart(n.file)).shade; z.full = Q; return z; }, N.k * k, N.lo / k, N.hi / k, dark)]) }); return c; };
      return c; },
    /** Solid letters in a row, each an object of its own. h: height of a capital. x, z: the foot of the first letter. gap: extra space, in shares of h. */
    block: (str, { x: X = 0, z: Z = 0, h = 300, depth: dp = h * 0.34, color = '#f3f0e8', yaw = 17, res = 1.1, gap = 0.02, weight = 800, stretch = 'semi-condensed', ...o } = {}) => { let along = 0; return [...str].map(ch => { const l = carve(ch, { h, depth: dp, color, yaw, res, weight, stretch }), at = along - l.left; along += l.adv + gap * h; return stand(ch, l.meta, l.K, l.key, () => recent(l.key, l.make), { x: X + at * Math.cos(yaw * RAD), z: Z - at * Math.sin(yaw * RAD), yaw, ...o }); }); },
    sheet: flat,
    /** The token or the coin upright and turning: its frame track counts the pictures of the turntable (36 to half a turn). Picture 2 stands like the still object, so the two can change places. h is the height of the still object. */
    spin: async (name, { h = 300, ...o } = {}) => { const reel = await s.load(fetch(`${SPR}${name}-turn.json`).then(r => r.json())), m = lib[name], [l, u, r, d] = m.box, k = (d - u) * m.h / 332, ax = 240 + (m.anchor[0] - (l + r) / 2) * m.w / k, ay = 240 + (m.anchor[1] - (u + d) / 2) * m.h / k;
      return stand(name + '-turn', { w: 480, h: 480, anchor: [ax / 480, ay / 480], box: [0.12, 0.12, 0.88, 0.88] }, h / 332, name + '-turn', async () => { const g = paper(120, 120); g.filter = 'blur(5px)'; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(ax / 4 + 12, ay / 4 + 1, 27, 9, -0.12, 0, 7); g.fill(); return { shade: g.canvas }; }, { reel, ...o }); },
    /** Show something in DOM (a word on a sign, a picture on a screen) from one moment to another. It comes and goes between two poses. */
    when: (node, at, till) => { const p = at == null ? -1 : beat(s.at(at)), q = till == null ? 1e9 : beat(s.at(till)); T.timed.push(t => keep(node, 'visibility', t >= p - 1e-4 && t < q - 1e-4 ? '' : 'hidden')); return node; },
    /** Move the camera: x, z, up (what it looks at), zoom, focus. z is a walk into the set, zoom only turns the lens. */
    move: (to, at, dur = 1.2, ease = 'camera') => { for (const k in to) cam[k].to(to[k], s.at(at), dur, ease); return T; },
    /** Something heavy lands: the camera shakes and whatever stands on the table hops. h: how high the nearest things hop. */
    thump: (at, h = 26, { not = [], shake = h * 0.3, x: X } = {}) => { const t = beat(s.at(at)); later.push(() => { for (const c of all) if (!not.includes(c) && c.sq && c.on(t) > 0.5 && c.y(t) < 1) c.jolt(t, h * (X === undefined ? 1 : clamp(1.2 - Math.abs(c.x(t) - X) / 1600, 0.25)) * (0.75 + 0.5 * noise(all.indexOf(c), 3)), 1 / 15); }); if (shake) cam.up.add(t, 0.42, p => shake * Math.sin(p * Math.PI * 5) * (1 - p) ** 2); return T; },
    /** Flat drawing on the table, under everything: draw(svg, P) with P(x, z) the point on the screen. Called again whenever the camera moves. */
    ground: draw => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.setAttribute('width', s.W); g.setAttribute('height', s.H); g.style.cssText = 'position:absolute;left:0;top:0;z-index:500'; el.appendChild(g); T.floor = { g, draw, last: '' }; return g; },
    /** Words on the frame, not on the table: the source line, a label. They appear and go with a cut. */
    note: (html, at, till, { x: X = 64, y: Y = 1008, cls = 'src', style = '' } = {}) => { const e = box('div', el, `z-index:9000;visibility:hidden;left:${X}px;top:${Y}px;bottom:auto;white-space:nowrap;color:#1b2421;${style}`); e.className = cls; e.innerHTML = html; return T.when(e, at, till); },
    /** What is where at a moment: name, box on the screen, size against its render, blur in px. Read this instead of looking at frames. */
    report: t => all.map(c => ({ c, r: c.rect(pose(t), view(t)) })).filter(q => q.r && q.r.x1 > 0 && q.r.x0 < s.W && q.r.y1 > 0 && q.r.y0 < s.H).map(({ c, r }) => `${c.name.padEnd(18)} x ${Math.round(r.x0)}..${Math.round(r.x1)}  y ${Math.round(r.y0)}..${Math.round(r.y1)}  size ${r.scale.toFixed(2)}  blur ${r.blur.toFixed(1)}`),
  };

  let on = null, was = '';
  s.onFrame(t => {
    const q = t >= t0 - 1e-4 && t < t1 - 1e-4; if (q !== on) { on = q; keep(el, 'visibility', q ? '' : 'hidden'); } if (!q) return; const V = view(t), tau = Math.max(pose(A0 + 1 / 30), pose(t)), now = Object.values(V).map(v => v.toFixed(3)).join();
    if (now !== was) { was = now; const [, hy, hk] = proj(V, 0, 0, back), c = Math.max(1, lens * CE * Math.abs(back - V.focus) / DIST * hk / 2); keep(el, 'backgroundImage', hy + c > 0 ? `linear-gradient(${wall || darker(table, 0.94)} ${(hy - c).toFixed(1)}px,${table} ${(hy + c).toFixed(1)}px)` : 'none'); if (T.floor) T.floor.draw(T.floor.g, (X, Z, Y = 0) => proj(V, X, Y, Z), V); }
    for (const c of all) c.draw(tau, V); for (const w of T.timed) w(tau);
  });
  s.after(async () => {
    later.forEach(f => f()); const queue = [...all]; await Promise.all([1, 2, 3].map(async () => { for (let c; (c = queue.shift());) await c.dress(); }));
    // Motion blur for the camera: only while something in focus crosses more than 12 px a frame.
    let from = -1; for (let t = A0; t < A1; t += 1 / 30) { const p = view(t), q = view(t + 1 / 30); let v = 0; for (const X of [-500, 500]) for (const Z of [p.focus - 300, p.focus + 300]) { const m = proj(p, X + p.x, 0, Z), n = proj(q, X + p.x, 0, Z); v = Math.max(v, Math.hypot(m[0] - n[0], m[1] - n[1])); } if (v > 12 && from < 0) from = t; if ((v <= 12 || t + 1 / 30 >= A1) && from >= 0) { s.blur(Math.max(A0 + 1 / 30, from), Math.min(t, A1 - 1 / 30) - from); from = -1; } }
  });
  (s.shots ||= []).push(T); return T;
}
