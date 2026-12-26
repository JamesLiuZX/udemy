// How one picture gives way to the next in this world: cloth is opened, turned over or cut. Importing world.js makes them known to the engine; in a scenes file:
//   export default { theme: 'quilt', scenes, transition: 'cut', transitions: { lift: 'seam', answer: 'corner', back: { type: 'shears', y: .58 } } }
// seam    the ripper runs up a seam in the middle, the picture falls open to both sides          { x: .5 (place of the seam), thread: the machine's blue, dur: 1.7 }
// corner  the lower right corner is taken and the picture is turned over like a cloth            { from: 'br' | 'bl' | 'tr' | 'tl', back: '#8f8a7c' (its other side), dur: 1.4 }
// shears  a chalk line, the shears cut along it, the lower half falls, the upper half is pulled away  { y: .56, dur: 2 }
// A cut stays the rule. One of these belongs to a new chapter or a turn of the argument: three or four in a film. They work on what stands on the canvas; words put on the page itself (s.hud) are gone while they run.
import { TRANSITIONS } from '/studio/engine/transitions.js';
import { dye, once } from './light.js';
import { PILES } from './letters.js';
import { pic, strand, ease, cl, mix } from './stage.js';
import { drawTool, drawShears, ready } from './tools.js';
const LINING = pic('ground/cotton.avif'); await Promise.all([ready('ripper', 'shears'), LINING]); const COT = await LINING;
const layer = (fx, W, H) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:900'; fx.appendChild(cv); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'medium'; return c; };
/** What the scene that goes shows at this moment. */
const shot = (root, W, H) => { const k = [...root.querySelectorAll('canvas')]; if (k.length === 1) return k[0]; const o = new OffscreenCanvas(W, H), x = o.getContext('2d'); for (const q of k) x.drawImage(q, 0, 0, W, H); return o; };
const NIGHT = '#0b1020', edgeline = (c, P, w, col, a) => { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.beginPath(); P.forEach(q => c.lineTo(q[0], q[1])); c.stroke(); c.globalAlpha = 1; };
/** Light and shade across a cloth that falls in folds, as two pictures one pixel high: u = 0 is the edge that was opened, 1 the far side. */
const folds = once('folds', () => { const L = [...Array(6)].map((_, j) => [.05 + .93 * (j / 5) ** 1.35 * .86, .030 + .034 * j / 5, 1 - j * .11]), mk = (col, f) => { const o = new OffscreenCanvas(1024, 1), x = o.getContext('2d'), im = x.createImageData(1024, 1); for (let i = 0; i < 1024; i++) { im.data.set(col, 4 * i); im.data[4 * i + 3] = 255 * cl(f(i / 1023)); } x.putImageData(im, 0, 0); return o; }, g = (u, m, w) => Math.exp(-(((u - m) / w) ** 2)); return { dark: mk([11, 16, 32], u => L.reduce((a, [m, w, k]) => a + .50 * k * g(u, m, w), 0)), pale: mk([255, 243, 220], u => L.reduce((a, [m, w, k]) => a + .30 * k * g(u, m + w * 1.9, w * .8), 0)), drop: mk([11, 16, 32], u => .46 * (1 - u) ** 1.7) }; });
/** A narrow band beside a line, for the shade along an edge. */
const soft = (c, ys, side, wide, a, col = NIGHT) => { c.fillStyle = col; for (let j = 10; j; j--) { const k = j / 10; c.globalAlpha = a * .30; c.beginPath(); ys.forEach(y => c.lineTo(side(y), y)); for (let i = ys.length - 1; i >= 0; i--) c.lineTo(side(ys[i]) + wide(ys[i]) * k, ys[i]); c.fill(); } c.globalAlpha = 1; };

TRANSITIONS.seam = { dur: 1.7, run({ out, p, W, H, fx, o }) {
  if (!out || p <= 0) return; if (p >= 1) { out.style.opacity = 0; return; } const S = 38, X = y => (o.x ?? .5) * W + 7 * Math.sin(y / 190 + 1) + 3 * Math.sin(y / 71), e = p < .5 ? .5 * (2 * p) ** 1.55 : 1 - .5 * (2 - 2 * p) ** 1.35, raw = H + 110 - (2.32 * H + 110) * e, q = raw / S, f = q - Math.floor(q), a = (Math.floor(q) + (f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f))) * S;      // it goes from stitch to stitch
  const pic = shot(out, W, H), c = layer(fx, W, H), G = y => { const d = (y - a) / H; return d <= 0 ? 0 : (W / 2 + 230) * Math.min(1.1, (d / 1.24) ** 1.42); }; out.style.opacity = 0;
  const ys = []; for (let y = -10; y <= H + 10; y += 20) ys.push(y); const cut = ys.filter(y => y > a); if (a > -10) cut.unshift(a);
  const st = 4, row = (f, y, k) => { const a = f(y), b = f(y + st); c.setTransform(1, 0, (b - a) / st, 1, a - (b - a) / st * y, 0); return k; };
  for (let y = 0; y < H; y += st) { const g = G(y + st / 2); if (g < 2) continue; row(q => X(q) - G(q), y); c.drawImage(folds.drop, 0, 0, 1024, 1, 0, y, Math.min(150, g * .8), st + .5); row(q => X(q) + G(q), y); c.scale(-1, 1); c.drawImage(folds.drop, 0, 0, 1024, 1, 0, y, Math.min(46, g * .3), st + .5); }       // the flaps throw their shadow on what lies below
  for (let y = 0; y < H; y += st) {                                                   // each flap is pulled together towards its outer side, and falls in folds
    const m = y + st / 2, g = G(m), x = X(m), k = st + (y + st < H ? .6 : 0), q = cl(g / 300);
    if (x - g > -40) { const L = -g * .60, sx = (x - g - L) / x, d = (G(y + st) - G(y)) / st; c.setTransform(sx, 0, -d * .82 + (X(y + st) - X(y)) / st * .5, 1, L - (-d * .82 + (X(y + st) - X(y)) / st * .5) * m, 0); c.drawImage(pic, 0, y, x, k, 0, y, x, k); if (q > .02) { c.scale(-1, 1); c.globalAlpha = q; c.drawImage(folds.dark, 0, 0, 1024, 1, -x, y, x, k); c.drawImage(folds.pale, 0, 0, 1024, 1, -x, y, x, k); c.globalAlpha = 1; } }
    if (x + g < W + 40) { const R = W + g * .60, sx = (R - x - g) / (W - x), d = (G(y + st) - G(y)) / st, h = d * .82 + (X(y + st) - X(y)) / st * .5; c.setTransform(sx, 0, h, 1, x + g - sx * x - h * m, 0); c.drawImage(pic, x, y, W - x, k, x, y, W - x, k); if (q > .02) { c.globalAlpha = q; c.drawImage(folds.dark, 0, 0, 1024, 1, x, y, W - x, k); c.drawImage(folds.pale, 0, 0, 1024, 1, x, y, W - x, k); c.globalAlpha = 1; } }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (cut.length > 1) for (const s of [-1, 1]) {                                        // the turned edge: the back of the cloth, and the ends of the thread that held it
    const E = y => X(y) + s * G(y), w = y => Math.min(30, G(y) * .5); c.beginPath(); cut.forEach(y => c.lineTo(E(y), y)); for (let i = cut.length - 1; i >= 0; i--) c.lineTo(E(cut[i]) + s * w(cut[i]), cut[i]); c.fillStyle = s < 0 ? '#c9c4b6' : '#b3ae9f'; c.fill(); soft(c, cut, y => E(y) + s * w(y), y => s * w(y) * .55, .17); edgeline(c, cut.map(y => [E(y) + s * 1.2, y]), 2.4, '#f3efe2', .8); edgeline(c, cut.map(y => [E(y) + s * w(y), y]), 1.6, NIGHT, .5);
    for (let k = Math.ceil(a / S) + 1; k * S < H + 30; k++) { const y = k * S, m = (k * 7919 % 97) / 97, n = (k * 104729 % 89) / 89, r = 12 + 20 * m, z = w(y) * .5; if ((k + (s > 0)) % 2 || G(y) < 8) continue; const x = E(y) + s * z; strand(c, [[x, y], [x - s * r * .5, y + 4 + 6 * n], [x - s * r, y + 12 * n + 8], [x - s * r * 1.25, y + 24 * n + 10]], 2.3, o.thread || PILES.alone.color, { lift: 2 }); }
  }
  if (a > -60) {                                                                       // ahead of the ripper the seam is pulled tight
    const P = [[X(a), a]]; for (let y = a; y > a - 330; y -= 22) P.push([X(y), y]); P.forEach((q, i) => { if (!i) return; const k = 1 - i / P.length; edgeline(c, [P[i - 1], q], 11 * k, NIGHT, .42 * k); edgeline(c, [[P[i - 1][0] + 5, P[i - 1][1]], [q[0] + 5, q[1]]], 5 * k, '#fff3dc', .26 * k); });
    for (let k = 0; k < 4; k++) { const y = (Math.floor(a / S) - k) * S; strand(c, [[X(y) - 9, y + 3], [X(y), y - 2], [X(y) + 9, y + 2]], 2.6 * (1 - k * .2), o.thread || PILES.alone.color); }
    drawTool(c, 'ripper', X(a) + 2, a + 6, -1.95 + .10 * Math.sin(f * 6.283), { k: 1.15, lift: 26 });
  }
} };

TRANSITIONS.corner = { dur: 1.4, run({ out, p, W, H, fx, o }) {
  if (!out || p <= 0) return; if (p >= 1) { out.style.opacity = 0; return; } const from = o.from || 'br', cx = from[1] === 'r' ? W : 0, cy = from[0] === 'b' ? H : 0, sx = cx ? -1 : 1, sy = cy ? -1 : 1, ph = Math.atan2(sy * H * .80, sx * W), R = 74, cs = Math.cos(ph), sn = Math.sin(ph), to = (x, y) => [(x - cx) * cs + (y - cy) * sn, -(x - cx) * sn + (y - cy) * cs], Q = [[0, 0], [W, 0], [W, H], [0, H]].map(q => to(...q)), far = Math.max(...Q.map(q => q[0]));
  const e = p < .5 ? 2 * p * p * (1.25 - .5 * p) : 1 - (1 - p) ** 2 * 2, f = -30 + (far + R + 190) * cl(e), pic = shot(out, W, H), c = layer(fx, W, H); out.style.opacity = 0;
  const ext = s => { const v = []; for (let i = 0; i < 4; i++) { const [a, b] = Q[i], [d, g] = Q[(i + 1) % 4]; if ((a - s) * (d - s) <= 0 && a !== d) v.push(b + (g - b) * (s - a) / (d - a)); } return v.length ? [Math.min(...v), Math.max(...v)] : null; };
  c.save(); c.translate(cx, cy); c.rotate(ph); c.save(); c.beginPath(); c.rect(f, -3000, 6000, 6000); c.clip(); c.rotate(-ph); c.translate(-cx, -cy); c.drawImage(pic, 0, 0, W, H); c.restore();
  const N = 64, len = f - R * Math.PI / 2, P = []; if (len > 0) for (let i = 0; i <= N; i++) { const a = R * Math.PI / 2 + len * (i / N) ** 1.6, s = f - a, x = a < Math.PI * R ? f - R * Math.sin(a / R) : f + a - Math.PI * R, q = ext(Math.max(.5, s)); if (q) P.push([x + 5 * Math.sin(a / 90 + p * 9) * cl(a / 300), q[0], q[1], a]); }
  if (P.length > 2) {
    const shape = (g = 0) => { c.beginPath(); P.forEach(q => c.lineTo(q[0], q[1] - g)); for (let i = P.length - 1; i >= 0; i--) c.lineTo(P[i][0], P[i][2] + g); c.closePath(); }, up = Math.min(1, f / 420), dx = (.927 * cs + .375 * sn), dy = (-.927 * sn + .375 * cs);
    for (let j = 0; j < 14; j++) { const d = 128 - j * 9, g = Math.max(0, 28 - j * 2.6), a = .030 + .0022 * j; c.save(); c.translate(dx * d * up, dy * d * up); shape(g); c.fillStyle = NIGHT; c.globalAlpha = a; c.fill(); c.restore(); }
    c.save(); shape(); c.clip(); const L = once('dye:cotton:' + (o.back || '#8f8a7c') + ':1.15', () => dye(COT, o.back || '#8f8a7c', 1.15)); c.save(); c.rotate(-ph); c.translate(-cx, -cy); c.drawImage(L, -W * .3, -H * .3, W * 1.6, W * 1.6 * L.height / L.width); c.restore();
    for (let i = 1; i < P.length; i++) { const [x0, , , a0] = P[i - 1], [x1, , , a1] = P[i], th = Math.min(Math.PI, (a0 + a1) / 2 / R), nx = -Math.sin(th), nz = -Math.cos(th), l = Math.max(0, (nx * cs * -.827 + nx * sn * -.334) + nz * .454), k = (l + .16) / .614, w = .055 * Math.sin((a0 + a1) / 260 + p * 6) * cl(a0 / 500); if (k < .99 || w > 0) { c.fillStyle = NIGHT; c.globalAlpha = cl((1 - k) * .80 + Math.max(0, w), 0, .82); c.fillRect(x0 - .3, -3000, x1 - x0 + .9, 6000); } if (k > 1.02) { c.fillStyle = '#fff3dc'; c.globalAlpha = cl((k - 1) * .30, 0, .5); c.fillRect(x0 - .3, -3000, x1 - x0 + .9, 6000); } }
    c.globalAlpha = 1; c.save(); c.transform(-1, 0, 0, 1, 2 * f - Math.PI * R, 0); c.rotate(-ph); c.translate(-cx, -cy); for (const [d, w, col, a] of [[30, 2, NIGHT, .55], [27, 2, '#fff3dc', .35], [5, 9, NIGHT, .20]]) { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.strokeRect(d, d, W - 2 * d, H - 2 * d); } c.globalAlpha = 1; c.strokeStyle = '#efe9d8'; c.lineWidth = 4.4; c.setLineDash([17, 13]); c.strokeRect(23, 23, W - 46, H - 46); c.restore(); c.restore();
  }
  c.restore();
} };

TRANSITIONS.shears = { dur: 2, run({ out, p, W, H, fx, o }) {
  if (!out || p <= 0) return; if (p >= 1) { out.style.opacity = 0; return; } const y0 = (o.y ?? .56) * H, Y = x => y0 + 24 * Math.sin(x / 330 + .6) + 9 * Math.sin(x / 97), pic = shot(out, W, H), c = layer(fx, W, H), n = 4; out.style.opacity = 0;
  const line = cl(p / .13), u = cl((p - .10) / .56) * n, i = Math.min(n - 1, Math.floor(u)), v = u >= n ? 1 : u - i, snip = i + (v < .42 ? .10 * v / .42 : .10 + .90 * ease.io((v - .42) / .58)), open = .09 + .40 * (v < .42 ? Math.sin(v / .42 * Math.PI / 2) : Math.cos((v - .42) / .58 * Math.PI / 2)) * (u >= n ? 0 : 1), xs = -420 + (W + 760) * snip / n, tip = xs + 250 + 210 * (1 - open / .49), q = cl((p - .68) / .30), fall = H * 1.05 * q * q, lift = -(H * .9) * ease.in(cl((p - .73) / .27)), up = p < .10 ? 0 : 1;
  const low = x => x >= tip || !up ? 0 : 20 * cl((tip - x) / 60) + 170 * ((tip - x) / W) ** 1.7, high = x => x >= tip || !up ? 0 : -10 * cl((tip - x) / 200) - 26 * ((tip - x) / W) ** 1.5, ang = xs < W ? Math.atan2(Y(xs + 200) - Y(xs), 200) : 0, k = 1.9;
  if (p > .1 && p < .72) drawShears(c, xs, Y(xs) + 6, ang, open, { k, lift: 6, part: 'B' });
  const cutx = []; for (let x = 0; x <= Math.min(W, tip); x += 16) cutx.push(x); if (tip < W && tip > 0) cutx.push(tip);
  if (cutx.length > 1 && lift > -H * .8) for (let j = 0; j < 10; j++) { const d = 76 - j * 7.6, a = .042 + .004 * j; c.fillStyle = NIGHT; c.globalAlpha = a; c.beginPath(); cutx.forEach(x => c.lineTo(x + d * .4, Y(x) + high(x) + lift)); for (let j = cutx.length - 1; j >= 0; j--) c.lineTo(cutx[j] + d * .4, Y(cutx[j]) + high(cutx[j]) + lift + d * Math.min(1, (low(cutx[j]) - high(cutx[j]) + fall) / 60)); c.fill(); } c.globalAlpha = 1;
  const w = 8; c.save(); c.translate(W, y0); c.rotate(-.10 * q * q); c.translate(-W, -y0 + fall); for (let x = 0; x < W; x += w) { const y = Y(x + w / 2); c.drawImage(pic, x, y, w, H - y, x, y + low(x + w / 2), w + .7, H - y); } if (cutx.length > 1) { edgeline(c, cutx.map(x => [x, Y(x) + low(x) + 4]), 7, NIGHT, .30); edgeline(c, cutx.map(x => [x, Y(x) + low(x) + 1]), 3, '#f1ecdf', .85); } c.restore();
  for (let x = 0; x < W; x += w) { const y = Y(x + w / 2); c.drawImage(pic, x, 0, w, y, x, high(x + w / 2) + lift, w + .7, y); } if (cutx.length > 1) edgeline(c, cutx.map(x => [x, Y(x) + high(x) + lift - 1]), 3, '#e3ddcd', .8);
  if (p < .72) { c.save(); c.beginPath(); c.rect(Math.max(0, tip), 0, W, H); c.clip(); c.setLineDash([34, 20]); const P = []; for (let x = 0; x <= W * line; x += 14) P.push([x, Y(x)]); if (P.length > 1) { edgeline(c, P, 7, '#ffffff', .82); c.setLineDash([3, 5]); edgeline(c, P, 9, '#ffffff', .22); } c.restore(); }
  if (p > .1 && p < .72) drawShears(c, xs, Y(xs) + 6, ang, open, { k, lift: 24, part: 'A' });
} };
