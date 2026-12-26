/* The six insects. Drawn once by bake/insects.py, cut into the parts that move, and put together here again for every frame.
   Everything is worked out from the time: where an insect is, how far it has walked, and from that where each of its six feet stands. A foot on the ground does not slide: it stays where it was put down.
   You do not need this file to direct a scene: page.bug() in world.js returns the insect, and world.js says what it can do. */
import { INK, PAPER, RED, BLUE, YEL, clamp, lerp, smooth, TAU, RAD, rnd, Track, R3, curve, cut, cuts, trace, swell, hatch, spare, done, ragged } from './grave.js';
const HERE = new URL('.', import.meta.url).href, cache = {};
const pic = src => cache[src] ||= (async () => { const im = new Image(); im.src = HERE + src; await im.decode(); return createImageBitmap(im); })();
let RIGS = null; const ATLAS = {};
/** Load what the scene needs. kinds: names; levels: 's' up to 330 px long, 'm' above. */
export async function loadBugs(kinds, levels = ['s', 'm']) { RIGS ||= await (cache.rigs ||= fetch(HERE + 'assets/bugs/bugs.json').then(r => r.json())); await Promise.all(kinds.flatMap(k => levels.filter(l => RIGS[k].levels[l]).flatMap(l => ['', '-ink'].map(async v => { ATLAS[`${k}-${l}${v}`] = await pic(`assets/bugs/${k}-${l}${v}.webp`); })))); }

// where the feet stand when nothing happens, and how long a step is (units: 1000 is the length of the body)
const GAIT = {
  total: { rest: [[500, 268], [70, 408], [-392, 330]], knee: [-1, 1, 1], step: 430, on: .56 }, today: { rest: [[560, 214], [330, 250], [-40, 250]], knee: [-1, -1, 1], step: 300, on: .6, side: true },
  yes: { rest: [[250, 236], [330, 236], [120, 236]], knee: [-1, -1, -1], step: 190, on: .6, side: true }, page: { rest: [[60, 190], [-170, 226], [-372, 214]], knee: [-1, 1, 1], step: 250, on: .5 }, chairs: { rest: [[520, 236], [230, 330], [-118, 352]], knee: [-1, 1, 1], step: 330, on: .66 } };
const NUMS = { total: { size: 236, x: -146, w: 560 } };

const T = (x, y, a = 0, sx = 1, sy = sx) => { const c = Math.cos(a), s = Math.sin(a); return [c * sx, s * sx, -s * sy, c * sy, x, y]; };
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
export const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]], inverse = M => { const d = M[0] * M[3] - M[1] * M[2]; return [M[3] / d, -M[1] / d, -M[2] / d, M[0] / d, (M[2] * M[5] - M[3] * M[4]) / d, (M[1] * M[4] - M[0] * M[5]) / d]; };

/** Two bones and a foot from the hip to where the foot stands. */
function leg(L, [cx, cy], foot, knee, side, tuck = 0) {
  let dx = foot[0] - cx, dy = foot[1] - cy; if (tuck) { dx *= lerp(1, .42, tuck); dy *= lerp(1, .30, tuck); } const d = Math.hypot(dx, dy) || 1, st = Math.max(1, d / (L.fem + L.tib) / .985), F = L.fem * st, B = L.tib * st, a = Math.atan2(dy, dx) + knee * Math.acos(clamp((F * F + d * d - B * B) / (2 * F * d), -1, 1)), kx = cx + Math.cos(a) * F, ky = cy + Math.sin(a) * F, b = Math.atan2(cy + dy - ky, cx + dx - kx);
  const ta = side ? lerp(b, 0, .86) : b + knee * .38; return [[L.name + '-tar', T(cx + dx, cy + dy, ta, 1, Math.sin(ta) < 0 ? -1 : 1)], [L.name + '-tib', T(kx, ky, b, st, Math.cos(b) < 0 ? -1 : 1)], [L.name + '-fem', T(cx, cy, a, st, Math.cos(a) < 0 ? -1 : 1)]];
}
/** Where the six feet are, in the coordinates of the body. D: distance walked, in units. at(D): the pose of the body when it had walked that far. */
function feet(kind, D, at) {
  const G = GAIT[kind]; if (!G) return []; const inv = inverse(at(D)), out = []; for (let j = 0; j < 3; j++) for (const s of G.side ? [1, 2] : [1, -1]) { const ph = (j % 2 === 0) === (s === 1) ? 0 : .5, u = D / G.step + ph + (j === 1 ? .06 : 0), n = Math.floor(u), f = u - n, r = [G.rest[j][0] + (s === 2 ? 34 : 0), G.rest[j][1] * (s === -1 ? -1 : 1) - (s === 2 ? 22 : 0)], stand = m => apply(at((m - ph - (j === 1 ? .06 : 0) + G.on / 2) * G.step), r), a = stand(n); let w = a, up = 0; if (f > G.on) { const q = (f - G.on) / (1 - G.on), b = stand(n + 1), e = smooth(0, 1, q); w = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; up = Math.sin(Math.PI * q); } const p = apply(inv, w); if (G.side) p[1] -= up * 70; out.push([j, s, p]); }
  return out;
}
const thread = (x, y, a, len, bend, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), q = a + bend * u; return [x + Math.cos(a) * len * u - Math.sin(a) * bend * len * u * u * .5, y + Math.sin(a) * len * u + Math.cos(a) * bend * len * u * u * .5]; });

/** The parts of an insect in one moment, from the back to the front: [part, matrix], or {pts, w} for a hair. st: feet, open, wing, under, feel, tuck, slide, alive, swim(offset along the path) */
function parts(kind, st) {
  const R = RIGS[kind].rig, out = [], f = st.feel || 0, tw = st.twitch || 0, hair = (P, w) => out.push({ P, w }), legs = (side, dx = 0) => { for (const [j, s, p] of st.feet) if (side === undefined || s === side) out.push(...leg(R.legs[j], [R.coxa[j][0] + dx + (s === 2 ? 26 : 0), R.coxa[j][1] * (s === -1 ? -1 : 1) - (s === 2 ? 20 : 0)], p, GAIT[kind].knee[j] * (s === -1 ? -1 : 1), GAIT[kind].side, st.tuck || 0)); };
  const grow = st.legs ?? 1;
  if (kind === 'total') {
    if (grow > .02) { const n0 = out.length; legs(); for (const o of out.slice(n0)) if (grow < 1) o[1] = mul(T(100, 0, 0, grow), mul(T(-100, 0), o[1])); }
    for (const s of [-1, 1]) { const P = thread(536, s * 62, s * (.58 + f * .5) + tw * .5, 330 * grow, s * (.5 - f)); hair(P, [11, 13, 15, 17, 19, 16, 6]); }
    if (st.body !== 0) { const o = st.open || 0, b = st.body ?? 1, Q = m => b === 1 ? m : mul(T(-60, 0, 0, b), mul(T(60, 0), m)); if (o > .01) { out.push(['back', Q(T(0, 0))]); if (st.fly) for (const s of [-1, 1]) for (const q of [0, 1]) out.push(['wing', Q(mul(T(150, s * 60, s * (-.95 + .55 * Math.sin(st.fly * 2.1 + q * 1.7)) * 1, 1.25 * (q ? .96 : 1), s * 1.25), T(0, 0)))]); }
      for (const s of [1, -1]) { const rot = s * o * -.98 * -1; out.push([s < 0 ? 'case-up' : 'case-low', Q(T(188 + o * 8, s * (40 + o * 34), -rot * -1 * 1, 1, 1)), s]); } out.push(['scutellum', Q(T(0, 0))], ['shield', Q(T(188, 0))], ['head', Q(T(388, 0, tw * .12))]); }
  } else if (kind === 'today') {
    const w = st.wing ?? 1, n0 = out.length; for (let i = 0; i < 3; i++) hair(thread(-566, -226, Math.PI + .30 + (i - 1) * .16 + f * .3 + tw * .15, 1180 * (st.tail ?? 1), -.42 + (i - 1) * .16 - f * .4), [9, 6, 4, 2]);
    if (grow > .02) legs(2); const beat = st.fly ? Math.sin(st.fly * TAU) : 0, wa = (st.fly ? -.25 + beat * .85 : 0) + (st.lean || 0) + tw * .05; if (st.fly) out.push(['wing', T(116, -178, wa - .22, w * .97, .92)]); out.push(['hindwing', T(70, -160, wa * .7, w)]); out.push(['body', T(0, 0)]); if (grow > .02) legs(1); out.push(['wing', T(128, -176, wa, w, st.fly ? 1 - .25 * Math.abs(beat) : 1)]);
    for (const q of [-.5, -.22]) hair(thread(396, -92, q + f * .3, 105, -.3), [7, 4, 1.5]);
  } else if (kind === 'promise') {
    const w = st.wing ?? 1, u = st.under ? '-under' : '', H = w; for (const s of [-1, 1]) { const P = thread(s * 8, -84, -Math.PI / 2 + s * (.34 + f * .3), 236, s * .28 - s * f * .2); hair(P, [6, 5.5, 5, 5, 6]); const e = P[P.length - 1], d = P[P.length - 3]; hair([d, [lerp(d[0], e[0], .5), lerp(d[1], e[1], .5)], e, [e[0] + (e[0] - d[0]) * .55, e[1] + (e[1] - d[1]) * .55]], [5, 13, 20, 7]); }
    for (const s of [1, -1]) out.push(['hind' + u, T(s * -8 * H, 34, s * (-.05 + (st.spread || 0) * .16), s * w, 1)]); for (const s of [1, -1]) out.push(['fore' + u, T(s * -10 * H, 16, s * (st.spread || 0) * .14, s * w, 1)]); out.push(['body', T(0, 0)]);
  } else if (kind === 'yes') {
    const sl = (1 - (st.out ?? 1)) * -330; out.push(['mouth', T(0, 0)]); for (const [j, s, p] of st.feet) if (s === 2 && (st.out ?? 1) > .35) out.push(...leg(R.legs[j], [R.coxa[j][0] + sl + 26, R.coxa[j][1] - 20], [p[0] + sl * .8, p[1]], -1, true)); out.push(['larva', T(sl, 0, tw * .06)]); for (const [j, s, p] of st.feet) if (s === 1 && (st.out ?? 1) > .35) out.push(...leg(R.legs[j], [R.coxa[j][0] + sl, R.coxa[j][1]], [p[0] + sl * .8, p[1]], -1, true)); if (st.body !== 0) out.push(['case', T(st.drag || 0, 0, 0, st.body ?? 1)]);
  } else if (kind === 'page') {
    const at = st.along || (d => T(-d, 0)); const n0 = out.length; for (let i = 0; i < 3; i++) { const M = at(-R.tails[0][0]), P = thread(0, 0, Math.PI + (i - 1) * (.42 + f * .2) + tw * .2, 430 * (i === 1 ? 1.1 : .9), (i - 1) * .22 + (st.sway || 0)).map(p => apply(M, p)); hair(P, [14, 9, 6, 2]); }
    if (grow > .02) for (const [j, s, p] of st.feet) { const M = at(-R.coxa[j][0]), I = inverse(M), q = apply(I, p); out.push(...leg(R.legs[j], [0, R.coxa[j][1] * s], [q[0] , q[1]], GAIT.page.knee[j] * s, false, st.tuck || 0).map(([n, m]) => [n, mul(M, m)])); }
    for (let i = R.spine.length - 1; i >= 0; i--) out.push([R.spine[i][1], at(-R.spine[i][0])]); const M = at(0); for (const s of [-1, 1]) hair(thread(52, s * 44, s * (.42 + f * .6) + tw * .3, 520 * (st.feelers ?? 1), s * (.5 - f * .8)).map(p => apply(M, p)), [10, 7, 5, 2]); out.push(['head', M]);
  } else if (kind === 'chairs') { if (grow > .02) legs(); out.push(['body', T(0, 0)]); }
  return out;
}

/** Put the parts on a canvas whose units are already those of the insect. mode: 'ink' the print, 'col' coloured, 'solid' one black form. */
function put(g, kind, list, level, mode, num) {
  const A = RIGS[kind].levels[level], im = ATLAS[`${kind}-${level}${mode === 'col' ? '' : '-ink'}`], k = 1 / A.k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const o of list) {
    if (o.P) { cut(g, o.P, o.w, { smooth: false }); continue; }
    const r = A.parts[o[0]], m = o[1]; if (!r) continue; g.save(); g.transform(...m); g.drawImage(im, r[0], r[1], r[2], r[3], -r[4] * k, -r[5] * k, r[2] * k, r[3] * k);
    if (num && (o[0] === 'case-up' || o[0] === 'case-low')) { const s = o[2]; g.beginPath(); g.rect(-900, s < 0 ? -340 - 40 * s : -40 * s, 1200, 340); g.clip(); digits(g, num, -188, -s * 40); }
    if (num?.under && o[0] === 'back') digits(g, { ...num, text: num.under, colour: '#1f5f9e' }, 0, 0);
    g.restore();
  }
}
/** The number on the wing cases: printed letters, along the body, half on each case. */
function digits(g, num, dx, dy) { const N = NUMS.total; g.save(); g.translate(N.x + dx, dy + 4); if (num.flip) g.scale(-1, -1); let size = num.size || N.size; g.font = `${num.font || "400 {}px 'Plate Fat'"}`.replace('{}', size); const w = g.measureText(num.text).width; if (w > N.w) { size *= N.w / w; g.font = `${num.font || "400 {}px 'Plate Fat'"}`.replace('{}', size); } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (!num.plain) { g.fillStyle = PAPER; g.strokeStyle = PAPER; g.lineWidth = size * .052; g.lineJoin = 'round'; g.strokeText(num.text, 0, size * .335); } g.fillStyle = num.colour || INK; g.fillText(num.text, 0, size * .335); g.restore(); }

/** Work on a spare canvas that lies exactly over a part of g. box: [x0, y0, x1, y1] in g's units. Returns null when nothing of it can be seen. */
export function layer(g, box, draw) {
  const M = g.getTransform(), c = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]), W = g.canvas.width, H = g.canvas.height, x0 = Math.max(0, Math.floor(Math.min(...c.map(p => p[0]))) - 2), y0 = Math.max(0, Math.floor(Math.min(...c.map(p => p[1]))) - 2), x1 = Math.min(W, Math.ceil(Math.max(...c.map(p => p[0]))) + 2), y1 = Math.min(H, Math.ceil(Math.max(...c.map(p => p[1]))) + 2); if (x1 <= x0 || y1 <= y0) return null;
  const q = spare(x1 - x0, y1 - y0); q.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0); draw(q); return { g: q, x: x0, y: y0, w: x1 - x0, h: y1 - y0, M };
}
export const lay = (g, L, dx = 0, dy = 0) => { g.save(); g.resetTransform(); g.drawImage(L.g.canvas, 0, 0, L.w, L.h, L.x + dx, L.y + dy, L.w, L.h); g.restore(); };
/** Turn what is on the layer into one flat colour or pattern. */
export const tint = (L, fill) => { const q = L.g; q.save(); q.resetTransform(); q.globalCompositeOperation = 'source-in'; q.fillStyle = fill; q.fillRect(0, 0, L.w, L.h); q.restore(); };

/** The smallest box round all parts, on the sheet. M: from the insect to the sheet. A layer is only as large as it has to be. */
function reach(kind, list, lv, M) { const A = RIGS[kind].levels[lv], k = 1 / A.k, B = [1e9, 1e9, -1e9, -1e9], add = p => { const [x, y] = apply(M, p); if (x < B[0]) B[0] = x; if (y < B[1]) B[1] = y; if (x > B[2]) B[2] = x; if (y > B[3]) B[3] = y; }; for (const o of list) { if (o.P) { o.P.forEach(add); continue; } const r = A.parts[o[0]]; if (r) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) add(apply(o[1], [(u * r[2] - r[4]) * k, (v * r[3] - r[5]) * k])); } return [B[0] - 14, B[1] - 14, B[2] + 14, B[3] + 14]; }
/** One insect on the page in one moment. x, y, a: where it is and which way it looks; k: pixels a unit; flip: mirrored, so that the light keeps coming from above. */
export function drawBug(g, kind, st, { x, y, a = 0, k, flip = 1, colour = 0, from = [0, 0], solid = 0, shadow = 1, alt = 0, num = null, level, clear = 0 } = {}) {
  const z = Math.hypot(...((m) => [m.a, m.b])(g.getTransform())), len = 1000 * k * z, lv = level || (len > 360 && ATLAS[`${kind}-m`] ? 'm' : 's'), list = st.only || parts(kind, st), r = (kind === 'today' ? 1900 : kind === 'yes' ? 1250 : 1150) * k, box = reach(kind, list, lv, kind === 'yes' ? mul(poseM(x, y, a, k, flip), T(420, 0)) : poseM(x, y, a, k, flip)), into = q => { q.translate(x, y); q.rotate(a); q.scale(k, k * flip); if (kind === 'yes') q.translate(420, 0); };
  if (solid >= 1) { const L = layer(g, box, q => { into(q); put(q, kind, list, lv, 'ink', num); }); if (L) { tint(L, INK); lay(g, L); done(L.g); } return; }
  if (clear > 0) { const L = layer(g, box, q => { into(q); put(q, kind, list.filter(o => !o.P), lv, 'ink'); }); if (L) { tint(L, PAPER); const d = clear * z * .62, q = spare(L.w, L.h), M = L.g.canvas; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.drawImage(M, 0, 0, L.w, L.h, i * d * .8, j * d * .8, L.w, L.h); g.save(); g.resetTransform(); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) g.drawImage(q.canvas, 0, 0, L.w, L.h, L.x + i * d, L.y + j * d, L.w, L.h); g.restore(); done(q); done(L.g); } }
  if (shadow > 0) { const L = layer(g, box, q => { into(q); put(q, kind, list, lv, 'ink'); }); if (L) { const d = (11 + alt * 90) * Math.min(1.5, k * 1.8 + .35), dx = d * z * .9, dy = d * z, p = hatch(L.g, { pitch: 5.6, weight: lerp(.40, .20, clamp(alt)) }), m = L.M; p.setTransform(new DOMMatrix([m.a, m.b, m.c, m.d, m.e - L.x - dx, m.f - L.y - dy]).rotate(-14).scale(.25)); tint(L, p); lay(g, L, dx, dy); done(L.g); } }
  if (colour < 1) { g.save(); into(g); put(g, kind, list, lv, 'ink', num); g.restore(); } else { g.save(); into(g); put(g, kind, list, lv, 'col', num); g.restore(); return; }
  if (colour > .001) {                                                          // the wash runs out from where the brush touched it
    const c0 = [x + from[0] * k, y + from[1] * k], R = r * 1.35 * colour, P = curve(Array.from({ length: 26 }, (_, i) => { const q = i / 26 * TAU, n = Math.sin(q * 3 + 1) * .10 + Math.sin(q * 5 + 2.2) * .07 + Math.sin(q * 9) * .035; return [c0[0] + Math.cos(q) * R * (1 + n), c0[1] + Math.sin(q) * R * (.82 + n)]; }), true, 4), path = new Path2D(); trace(path, P); path.closePath();
    const L = layer(g, box, q => { q.save(); into(q); put(q, kind, list, lv, 'col', num); q.restore(); q.globalCompositeOperation = 'destination-in'; q.fill(path); }); if (L) { lay(g, L); L.g.globalCompositeOperation = 'destination-in'; L.g.lineWidth = 16; L.g.stroke(path); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55; lay(g, L); g.restore(); done(L.g); }
  }
}
export const poseM = (x, y, a, k, flip = 1) => { const c = Math.cos(a), s = Math.sin(a); return [c * k, s * k, -s * k * flip, c * k * flip, x, y]; };
export { feet, GAIT, T, mul };
