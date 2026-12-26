// The three covers of the article, 5 to 2: one drawn object each, no word, no number, and three techniques, so that one can choose by look as well.
//   cover-tag      the photographed paper of the film (episodes/tell-your-boss): a folded note, and on its string a price tag, the blank side up
//   cover-carbon   a flat screen print in three inks: a pad of three thin copies, fanned out on carbon paper; on the pink one the first line is only the print of the pen
//   cover-coin     a line engraving as on a banknote: a blank coin lies on the first of three written lines
import { noise, clamp, lerp } from 'kit';
import { form, flow, canvas, pen2d } from '/episodes/tell-your-boss/world.js';

// The lens of the film paints one pixel a unit: it gets a scene of twice the size to paint on, seen from twice as near.
const sharp = (s, k = 2) => Object.create(s, { W: { value: s.W * k }, H: { value: s.H * k }, cam: { get: () => ({ ...s.cam, zoom: s.cam.zoom * k }) } });
const RAD = Math.PI / 180, NOW = { at: 0, dur: 0.01 }, range = n => Array.from({ length: n }, (_, i) => i);
/** A sheet of W x H for the two printed covers, two pixels a unit. */
const press = s => { const c = canvas(s.W * 2, s.H * 2), g = pen2d(c); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; s.back.appendChild(c); g.scale(2, 2); return g; };
const poly = (g, P) => { P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };

// ------------------------------------------------------------------ handwriting that nobody can read
/** One line in a hurry, w wide from x on the line y; s is the height of a small letter. There are no letters in it, so nobody tries to read it: the pen goes up and down, less and less towards the end of a word, and now and then it shoots up in a loop or dips below the line.
 *  words: how many. few: how many moves a word has at least (some have four more). One stroke a word. */
const scribble = (x, y, w, s, seed, words = 3, few = 4) => { const r = (i, k) => noise(i * 5.17 + k * 1.93, seed), W = []; let u = 0;
  for (const i of range(words)) { const P = [], m = few + Math.floor(r(i, 40) * 4.99), add = (...q) => q.forEach(([a, b, c = .85]) => P.push([u + a, b, c])); let loop = false; add([0, .30 + .3 * r(i, 1), .7], [.34, 1.18 + .5 * r(i, 2), .8], [.30 + .1 * r(i, 3), .06, 1]); u += .34;
    for (let j = 1; j <= m; j++) { const q = i * 9 + j, h = lerp(.98, .34, j / m) * (.74 + .5 * r(q, 5)), d = .40 + .34 * r(q, 6), k = r(q, 7);
      if (k < .19 && !loop && j > 1) { add([.30, .62], [.56, 1.5, .75], [.44, 1.96, .75], [.27, 1.62, .9], [.27, .8, 1], [.36, .07, 1]); u += .40; loop = true; }
      else if (k > .90 && !loop && j < m) { add([.30, h], [.34, -.42, 1], [.14, -.92, .8], [-.02, -.56, .7], [.40, .10, .7]); u += .42; loop = true; }
      else { add([d * .60, h, .75], [d * .74, h * .5, .9], [d, .03 + .10 * r(q, 8), 1]); u += d; loop = false; } }
    add([.30, .17, .7], [.72, .09, .45]); u += 1.22; W.push(P); }
  const k = w / ((u - .50) * s); return W.map(P => flow(P.map(([a, b, c]) => [x + (a * k + b * .30) * s, y - b * s, c]), 7)); };

// ------------------------------------------------------------------ cotton string
function cord(g, P, w) {
  const way = () => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }; g.lineCap = g.lineJoin = 'round';
  way(); g.lineWidth = w; g.strokeStyle = '#8b8672'; g.stroke(); way(); g.lineWidth = w * .84; g.strokeStyle = '#ded8c6'; g.stroke(); g.save(); g.translate(-w * .10, -w * .13); way(); g.lineWidth = w * .52; g.strokeStyle = '#fbf8ee'; g.stroke(); g.restore();
  g.lineWidth = w * .13; g.strokeStyle = 'rgba(112,102,78,.62)'; let L = 0, next = w * .3;                    // the two threads of which it is twisted
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b) || 1e-6, ux = (c - a) / l, uy = (d - b) / l; while (next < L + l) { const q = next - L, x = a + ux * q, y = b + uy * q, h = w * .43, v = w * .34; g.beginPath(); g.moveTo(x - uy * h - ux * v, y + ux * h - uy * v); g.quadraticCurveTo(x, y, x + uy * h + ux * v, y - ux * h + uy * v); g.stroke(); next += w * .70; } L += l; }
}

// ------------------------------------------------------------------ the coin: a relief as heights, and what a ruling machine makes of it
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const R = 275, LEAVES = [-1, 1].flatMap(side => range(8).flatMap(i => { const a = (14 + i * 19) * RAD, r = R * .60, at = [side * Math.sin(a) * r, Math.cos(a) * r], dir = Math.atan2(-Math.sin(a), side * Math.cos(a)); return [-1, 1].map(o => { const t = dir + side * o * .62, c = [at[0] + Math.sin(a) * side * o * 19 + Math.cos(t) * 20, at[1] + Math.cos(a) * o * 19 + Math.sin(t) * 20]; return { x: c[0], y: c[1], c: Math.cos(t), s: Math.sin(t) }; }); }));
/** How high the face of the coin stands at a, b: rim, beads, two branches of laurel, and an empty field where the value would be. */
const relief = (a, b) => { const r = Math.hypot(a, b); if (r > R) return 0; let h = 10 * smooth(.895 * R, .925 * R, r) * (1 - .8 * smooth(.985 * R, R, r));
  if (r > .78 * R && r < .89 * R) { const n = 48, i = Math.round(Math.atan2(b, a) / (2 * Math.PI) * n) / n * 2 * Math.PI, d = Math.hypot(a - Math.cos(i) * .838 * R, b - Math.sin(i) * .838 * R) / 11.5; if (d < 1) h = Math.max(h, 9 * Math.sqrt(1 - d * d)); }
  if (r > .36 * R && r < .80 * R) for (const l of LEAVES) { const p = (a - l.x) * l.c + (b - l.y) * l.s, q = -(a - l.x) * l.s + (b - l.y) * l.c, u = p / 32; if (Math.abs(u) >= 1) continue; const w = 13.5 * (1 - u * u) * (1 - .22 * u), v = Math.abs(q) / w; if (v < 1) h = Math.max(h, 10 * Math.sqrt(1 - v * v) * (.72 + .28 * smooth(0, .22, v))); }
  return h; };
/** One line of an engraving: it swells and shrinks. */
const swell = (g, P, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y - w[i] / 2) : g.moveTo(x, y - w[i] / 2)); for (let i = P.length - 1; i >= 0; i--) g.lineTo(P[i][0], P[i][1] + w[i] / 2); g.closePath(); g.fill(); };

export default { theme: 'form', scenes: {
  'cover-tag'(s) {
    const F = form(sharp(s), { light: .7 }), N = { x: 250, y: 150, w: 700, h: 500, rot: -6 }, T = { x: 1120, y: 275, w: 620, h: 330, rot: 10 }, CUT = 80;
    const out = (S, x, y) => { const c = Math.cos(S.rot * RAD), n = Math.sin(S.rot * RAD), u = x - S.w / 2, v = y - S.h / 2; return [S.x + S.w / 2 + u * c - v * n, S.y + S.h / 2 + u * n + v * c]; };
    F.floor.wear = .7; const note = F.sheet({ ...N, seed: 4, shadow: 7, folds: [{ x: 352, a: .85 }, { y: 252, a: .85 }], holes: [{ x: 648, y: 62, r: 13, depth: 3 }] });
    [[56, 124, 520, 13, 3], [54, 250, 578, 18, 4], [58, 376, 330, 15, 2]].forEach(([x, y, w, seed, n]) => note.line(scribble(x, y, w, 42, seed, n), { width: 7.4, ...NOW }));
    const tag = F.sheet({ ...T, paper: [247, 244, 235], seed: 9, shadow: 15, calm: .5, holes: [{ path: g => poly(g, [[-40, CUT + 40], [CUT + 40, -40], [-40, -40]]), depth: 0 }, { path: g => poly(g, [[-40, T.h - CUT - 40], [CUT + 40, T.h + 40], [-40, T.h + 40]]), depth: 0 }] }); tag.fix('eyelet', { x: 76, y: T.h / 2, k: .60 });
    const h = out(N, 648, 62), e = out(T, 76, T.h / 2), K = [978, 126], P = q => flow([K, ...q], 16), over = [P([[938, 134], [900, 156], h]), P([[1046, 112], [1112, 158], [1128, 250], [1096, 330], [1118, 394], e])], under = [P([[958, 172], [918, 196], h]), P([[1004, 186], [1034, 280], [1036, 372], [1074, 444], [1136, 454], e])], ends = [P([[994, 92], [1030, 70]]), P([[1012, 106], [1062, 104]])];
    const knot = flow(range(37).map(i => { const t = i / 36 * 2 * Math.PI + .5; return [K[0] + 7.5 * (Math.sin(t) + 2 * Math.sin(2 * t)), K[1] + 6.5 * (Math.cos(t) - 2 * Math.cos(2 * t))]; }), 3), outside = [[[0, 0], [N.w, 0], [N.w, N.h], [0, N.h]].map(p => out(N, ...p)), [[CUT, 0], [T.w, 0], [T.w, T.h], [CUT, T.h], [0, T.h - CUT], [0, CUT]].map(p => out(T, ...p))];
    F.own({ y: 1e6, key: () => 0, paint(g, t, lens, cam) { const [ox, oy, z] = lens.project(0, 0, 0, cam); g.save(); g.setTransform(z, 0, 0, z, ox, oy); const W = 12, hide = f => { g.save(); g.beginPath(); g.rect(0, 0, 2000, 800); outside.forEach(q => poly(g, q)); g.clip('evenodd'); f(); g.restore(); }, shade = q => { g.save(); g.filter = `blur(${2.4 * z}px)`; g.translate(6, 5); g.strokeStyle = 'rgba(6,26,20,.46)'; g.lineWidth = W; g.lineCap = g.lineJoin = 'round'; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
      hide(() => { under.forEach(shade); under.forEach(q => cord(g, q, W)); }); [...over, ...ends, knot].forEach(shade); [...over, ...ends, knot].forEach(q => cord(g, q, W));
      for (const [[x, y], r] of [[h, 12.5], [e, 17]]) { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); const m = g.createRadialGradient(x + 5, y + 4, 1, x, y, r); m.addColorStop(0, 'rgba(8,20,16,.86)'); m.addColorStop(.7, 'rgba(8,20,16,.5)'); m.addColorStop(1, 'rgba(8,20,16,.1)'); g.fillStyle = m; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); } g.restore(); } });      // the string goes down into its holes
  },

  'cover-carbon'(s) {
    const g = press(s), BLUE = '#18349e', w = 640, h = 840, SHEETS = [['#f5f6f2', 572, 508, -9, 0, 0], ['#fae892', 1000, 502, .5, 5, -4], ['#f8cbd1', 1430, 508, 10, -5, -4]];
    g.fillStyle = BLUE; g.fillRect(0, 0, 2000, 800); const on = ([, x, y, r], f, dx = 0, dy = 0) => { g.save(); g.translate(x + dx, y + dy); g.rotate(r * RAD); g.translate(-w / 2, -h / 2); f(); g.restore(); };
    const ROWS = [[88, 238, 470, 35, 2], [84, 402, 480, 41, 2], [90, 566, 300, 45, 1]].map(([x, y, w, seed, n]) => [x, y, scribble(0, 0, w, 60, seed, n, 3)]);
    const pen = (L, x, y, color, W = 13.5) => { g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; g.lineWidth = W; g.strokeStyle = color; for (const P of L) { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); } g.restore(); };
    // from the bottom of the pad to the top: the shadow is a screen of dots, the white is the paper itself, and the coloured inks do not quite meet their places
    [2, 1, 0].forEach(k => { const q = SHEETS[k]; g.save(); g.beginPath(); on(q, () => g.rect(0, 0, w, h), 24, 17); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a63bd'; for (let j = 0; j < 118; j++) for (let i = 0; i < 292; i++) { g.beginPath(); g.arc((i + (j % 2) / 2) * 7, j * 7, 2.7, 0, 7); g.fill(); } g.restore();
      on(q, () => { g.fillStyle = '#f5f6f2'; g.fillRect(0, 0, w, h); }); if (k) { g.globalCompositeOperation = 'multiply'; on(q, () => { g.fillStyle = q[0]; g.fillRect(0, 0, w, h); }, q[4], q[5]); g.globalCompositeOperation = 'source-over'; }
      on(q, () => ROWS.forEach(([x, y, L], i) => { if (k === 2 && !i) { pen(L, x + 2.4, y + 3, '#fff4f4', 14); pen(L, x, y, '#eaa6b5', 12); return; } g.globalCompositeOperation = 'multiply'; pen(L, x, y, BLUE); g.globalCompositeOperation = 'source-over'; })); });      // on the last copy the first line is only the print of the pen
    for (let i = 0; i < 620; i++) { g.fillStyle = i % 3 ? 'rgba(245,246,242,.55)' : 'rgba(15,36,116,.35)'; g.beginPath(); g.arc(noise(i, 71) * 2000, noise(i, 72) * 800, .5 + noise(i, 73) ** 3 * 1.7, 0, 7); g.fill(); }                  // dust on the screen
  },

  'cover-coin'(s) {
    const g = press(s), GREEN = '#0a5f38', PAPER = '#f6f7f3', K = .56, Q = .83, TH = 46, C = Math.cos(-9 * RAD), S = Math.sin(-9 * RAD), CX = 1000, CY = 400, at = (u, v, z = 0) => [CX + u * C - v * S, CY + (u * S + v * C) * K - z * Q], sheet = [[-722, -530], [722, -530], [722, 900], [-722, 900]].map(p => at(...p));
    g.fillStyle = PAPER; g.fillRect(0, 0, 2000, 800); g.fillStyle = GREEN;
    // the table: lines that swell towards the corners, and more so in the shadow of the sheet
    const inShade = (x, y) => { const X = x - 26, Y = y - 20, u = ((X - CX) * C + (Y - CY) / K * S), v = (-(X - CX) * S + (Y - CY) / K * C); return Math.abs(u) < 722 && v > -530; };
    for (let y = -4; y < 810; y += 7.4) { const P = [], W = []; for (let x = -10; x <= 2010; x += 6) { P.push([x, y + (noise(x / 90, 3 + y) - .5) * .7]); W.push((inShade(x, y) ? 5.3 : 2.5 + 1.5 * clamp(Math.hypot((x - 1000) / 1000, (y - 400) / 560) - .55)) + (noise(x / 40, y) - .5) * .5); } swell(g, P, W); }
    g.beginPath(); poly(g, sheet); g.fillStyle = PAPER; g.fill(); g.strokeStyle = GREEN; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
    // the words, written on the sheet as it lies there
    g.save(); g.transform(C, S * K, -S, C * K, CX, CY); g.strokeStyle = '#18349e'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 13; for (const [y, w, seed, n] of [[-195, 1210, 61, 4], [160, 1230, 63, 5], [515, 760, 65, 3]]) for (const P of scribble(-610, y, w, 64, seed, n)) { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); } g.restore();
    const [X0, Y0] = at(-150, -240), oval = (dx, dy) => g.ellipse(X0 + dx, Y0 + dy, R, R * K, 0, 0, 7);
    const hatch = (a, pitch, w, x0, y0, r) => { g.save(); g.translate(x0, y0); g.rotate(a * RAD); for (let v = -r; v < r; v += pitch) g.fillRect(-r, v, 2 * r, w); g.restore(); };
    g.fillStyle = GREEN; g.save(); g.beginPath(); for (let i = 0; i <= 12; i++) { g.moveTo(X0 + i / 12 * 62 + R, Y0 + i / 12 * 32); oval(i / 12 * 62, i / 12 * 32); } g.clip(); hatch(-32, 6.2, 3.1, X0, Y0, 460); g.restore(); g.save(); g.beginPath(); for (let i = 0; i <= 8; i++) { g.moveTo(X0 + i / 8 * 34 + R, Y0 + i / 8 * 18); oval(i / 8 * 34, i / 8 * 18); } g.clip(); hatch(24, 6.2, 2.7, X0, Y0, 460); g.restore();
    // the coin: first its body in paper white, then its face line by line from the back to the front, then the milled edge
    const top = Y0 - TH * Q; g.fillStyle = PAPER; g.beginPath(); oval(0, 0); g.fill(); g.fillRect(X0 - R, top, 2 * R, TH * Q); g.beginPath(); oval(0, -TH * Q); g.fill();
    const step = 4.5 / K, L = [-.52, -.50, .69]; for (let b = -R + 2; b < R; b += step) { const half = Math.sqrt(R * R - b * b), n = Math.max(4, Math.ceil(half)), P = [], W = []; for (let i = 0; i <= n; i++) { const a = lerp(-half, half, i / n), z = relief(a, b), nx = (relief(a - 2, b) - relief(a + 2, b)) / 4, ny = (relief(a, b - 2) - relief(a, b + 2)) / 4, l = (nx * L[0] + ny * L[1] + L[2]) / Math.hypot(nx, ny, 1); P.push([X0 + a, top + b * K - z * Q * 1.15]); W.push(4.5 * clamp(.26 + (L[2] - l) * 1.15 + .16 * smooth(-.5, 1.1, (a * .8 + b) / R) - .10 * Math.exp(-(((a + b * .5) / R + .42) ** 2) * 14), .13, .86)); }
      g.fillStyle = PAPER; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(P.at(-1)[0], P.at(-1)[1] + 13); g.lineTo(P[0][0], P[0][1] + 13); g.fill(); g.fillStyle = GREEN; swell(g, P, W); }
    g.fillStyle = PAPER; g.beginPath(); g.ellipse(X0, top, R, R * K, 0, 0, Math.PI); g.lineTo(X0 - R, Y0); g.ellipse(X0, Y0, R, R * K, 0, Math.PI, 0, true); g.closePath(); g.fill(); g.fillStyle = GREEN;
    for (let i = 1; i < 104; i++) { const a = i / 104 * Math.PI, x = X0 + Math.cos(a) * R, y = top + Math.sin(a) * R * K, w = Math.max(1.3, Math.sin(a) * 8.3 * (.26 + .52 * smooth(-.7, .8, Math.cos(a)))); g.fillRect(x - w / 2, y, w, TH * Q); }
    g.strokeStyle = GREEN; g.lineWidth = 2.6; g.beginPath(); oval(0, -TH * Q); g.stroke(); g.beginPath(); g.moveTo(X0 - R, top); g.lineTo(X0 - R, Y0); g.ellipse(X0, Y0, R, R * K, 0, Math.PI, 0, true); g.lineTo(X0 + R, top); g.stroke();
  },
} };
