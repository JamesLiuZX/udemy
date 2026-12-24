// The upright figure of the article (it also goes out with the LinkedIn version), and the things that all its pictures share:
// the film's cloth with squares of any size, paper cut with scissors, a wooden school ruler, a thread that marks a limit, numbers like stickers.
// The numbers are the test's own: lab/quiz-maker/results.json, 24 December 2026. Orange is what the rule "take the longest" wins, grey is the rest. In all three figures.
import { svg, clamp, lerp, noise } from 'kit';
import { kitchen, shot, prop, div, HERE } from '/episodes/learn-with-ai/world.js';

export const INK = '#16244a', INK2 = '#3d4b74', PEN = '#1e3c8c', PAPER = '#fdfdfb', ORANGE = '#ea7a26', GREY = '#74809f';
/** The plain face, a little narrowed, so that the longest answer of the quiz fits on one line. The same in all figures. */
export const plain = (px, w = 540, lh = 1.16, wide = 84) => `font:${w} ${px}px/${lh} 'Archivo';font-stretch:${wide}%;letter-spacing:-.003em;`;
export const serif = (px, lh = 1.02) => `font:400 ${px}px/${lh} 'Young Serif';letter-spacing:-.022em;font-feature-settings:'lnum';`;
export const words = (parent, html, x, y, css, w) => div(`position:absolute;left:${x}px;top:${y}px;${w ? `width:${w}px;` : 'white-space:nowrap;'}color:${INK};${css}`, parent, '', html);

// ------------------------------------------------------------------ the set
/** The film's cloth from above, with squares of sq px. A blue square has its upper left corner on (x, y). */
export function cloth(s, sq, x = 0, y = 0) {
  const e = shot(s, 0, null, 'bare'); for (const f of ['top', 'creases']) s.img(`${HERE}cloth/${f}.webp`);
  div(`position:absolute;inset:0;background:url(${HERE}cloth/creases.webp) 50% 50%/${s.W * 1.3}px ${s.W * 0.82}px,url(${HERE}cloth/top.webp) ${x}px ${y}px/${sq * 8}px ${sq * 8}px`, e); return e;
}
export const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) }); draw(c.getContext('2d', { willReadFrequently: true }), c.width, c.height); return c; };
let TOOTH, GRAIN;
/** The tooth of the paper: grey specks, hardly there. As a picture, and as the value of a CSS background. */
export const tooth = () => (TOOTH ||= canvas(320, 320, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const a = noise(i % w, 0.37 + (i / w | 0)) - 0.5; d.data.set([a < 0 ? 40 : 255, a < 0 ? 50 : 255, a < 0 ? 80 : 255, Math.abs(a) * 34], i * 4); } g.putImageData(d, 0, 0); }));
export const grain = () => (GRAIN ||= `url(${tooth().toDataURL()}) 0 0/160px 160px`);
export const shade = (k = 1) => `drop-shadow(0 0 1px rgba(26,40,74,.42)) drop-shadow(1px 2px 2px rgba(26,40,74,.26)) drop-shadow(${6 * k}px ${9 * k}px ${8 * k}px rgba(26,40,74,.25))`;

/** The large sheets above and below the thing: they come in over the edge of the picture. y: where the sheet begins, h: how much of it shows. */
export function page(s, parent, y, h, { rot = 0, z = 4 } = {}) {
  const top = y <= 0, e = div(`position:absolute;left:-40px;top:${top ? -60 : y}px;width:${s.W + 80}px;height:${h + 60}px;background:${grain()} ${PAPER};transform:rotate(${rot}deg);z-index:${z};box-shadow:0 0 2px rgba(26,40,74,.5),2px 3px 5px rgba(26,40,74,.24),7px 11px 20px rgba(26,40,74,.22)`, parent); e.dataset.paper = '';
  return Object.assign(div(`position:absolute;left:40px;top:${top ? 60 : 0}px;width:${s.W}px;height:${h}px`, e), { sheet: e });
}
/** A piece of paper cut with scissors: its edges waver by a pixel, its length is exact. piece.on carries the words. */
export function piece(parent, { x, y, w, h, c = PAPER, seed = 1, rot = 0, lift = 1, z, html = '', css = '' }) {
  const a = Math.max(2, Math.round(w / 190)), b = Math.max(2, Math.round(h / 190)), j = (i, k, m = 1.4) => (noise(i * 3.1 + k, seed * 5.7 + k) - 0.5) * 2 * m, P = [], add = (X, Y) => P.push(`${(X + 3).toFixed(1)}px ${(Y + 3).toFixed(1)}px`);
  for (let i = 0; i <= a; i++) add(w * i / a, j(i, 1)); for (let i = 1; i <= b; i++) add(w + j(i, 2, 0.8), h * i / b); for (let i = a - 1; i >= 0; i--) add(w * i / a, h + j(i, 3)); for (let i = b - 1; i > 0; i--) add(j(i, 4, 0.8), h * i / b);
  const e = div(`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${rot ? `transform:rotate(${rot}deg);` : ''}${z === undefined ? '' : `z-index:${z};`}filter:${shade(lift)}`, parent); e.dataset.paper = '';
  div(`position:absolute;inset:-3px;background:${grain()} ${c};clip-path:polygon(${P.join(',')})`, e); e.on = div(`position:absolute;inset:0;color:${INK};${css}`, e, '', html); return e;
}

// ------------------------------------------------------------------ the ruler
const soft = t => t * t * (3 - 2 * t), field = (x, y, q) => { const i = Math.floor(x), j = Math.floor(y), u = soft(x - i), v = soft(y - j), r = (a, b) => noise(a + q * 31.7, b - q * 17.3); return lerp(lerp(r(i, j), r(i + 1, j), u), lerp(r(i, j + 1), r(i + 1, j + 1), u), v); };
/** Beech, w by h px, the grain runs along it. */
const wood = (w, h, seed, k = 2) => canvas(w * k, h * k, (g, W, H) => {
  const d = g.createImageData(W, H), L = [241, 215, 168], D = [204, 158, 99]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x / k, Y = y / k + 7 * field(X / 330, y / k / 70, seed), t = clamp(0.52 * field(X / 430, Y / 8, seed + 1) + 0.34 * field(X / 130, Y / 2.4, seed + 2) + 0.14 * field(X / 8, Y / 1.1, seed + 3)); d.data.set([lerp(L[0], D[0], t), lerp(L[1], D[1], t), lerp(L[2], D[2], t), 255], (y * W + x) * 4); }
  g.putImageData(d, 0, 0); g.fillStyle = 'rgba(128,78,32,.26)'; for (let i = 0; i < w * h / 1100; i++) g.fillRect(noise(i, seed) * W, noise(i, seed + 9) * H, (6 + 22 * noise(i, seed + 5)) * k, 1.1 * k);      // the short dark flecks that beech has
});
/** A wooden school ruler, l long and w wide. zero: from its left end (upright: from its lower end) to 0; step: from tick to tick, n of them; long(i): how long a tick is; nums: { tick: number }. The scale lies on the upper edge, upright on the right one. */
export function ruler(parent, { x, y, l, w, zero, step, n, long, nums = {}, px = 58, upright = false, seed = 3, z = 5, hole = 0, rot = 0 }) {
  const at = (a, b) => (upright ? [w - b, l - a] : [a, b]), W = upright ? w : l, H = upright ? l : w, e = div(`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;z-index:${z};filter:${shade(1.15)};${rot ? `transform:rotate(${rot}deg)` : ''}`, parent); e.dataset.paper = '';
  const plank = wood(l, w, seed), body = canvas(W * 2, H * 2, (g, X, Y) => { g.beginPath(); g.roundRect(0, 0, X, Y, 9); if (hole) { const [a, b] = at(l - hole, w / 2); g.moveTo(a * 2 + 28, b * 2); g.arc(a * 2, b * 2, 28, 0, 7, true); } g.clip('evenodd'); if (upright) { g.translate(X, 0); g.rotate(Math.PI / 2); } g.drawImage(plank, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); });
  body.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; e.appendChild(body);
  const v = svg('svg', { style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' }, e), line = (a, b, c, d, stroke, t) => { const [x1, y1] = at(a, b), [x2, y2] = at(c, d); svg('line', { x1, y1, x2, y2, stroke, 'stroke-width': t }, v); }, [ax, ay] = at(3, 1), [bx, by] = at(l - 3, 5);
  svg('rect', { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(bx - ax), height: Math.abs(by - ay), fill: '#a9adb5' }, v); line(3, 1.4, l - 3, 1.4, 'rgba(255,255,255,.75)', 1.4); line(4, w - 1.5, l - 4, w - 1.5, 'rgba(110,66,26,.42)', 3);      // the steel edge, and the far side of the plank
  for (let i = 0; i <= n; i++) line(zero + i * step, 5, zero + i * step, 5 + long(i), INK, nums[i] !== undefined ? 4.6 : 3);
  const far = Math.max(...Array.from({ length: n + 1 }, (_, i) => long(i))) + 5; for (const i in nums) { const [X, Y] = at(zero + i * step, far); div(`position:absolute;white-space:nowrap;color:${INK};${plain(px, 620, 1)}${upright ? `right:${w - X + 9}px;top:${Y - px * 0.53}px` : `left:${X - 100}px;width:200px;text-align:center;top:${Y + 7}px`}`, e, '', nums[i]); } return e;
}

// ------------------------------------------------------------------ small things
/** A blue thread, laid along a path: the limit that the strips and the dots are held against. */
export function thread(parent, d, z = 3) { const v = svg('svg', { style: `position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible;z-index:${z};filter:drop-shadow(2px 4px 2px rgba(26,40,74,.42))` }, parent); svg('path', { d, fill: 'none', stroke: PEN, 'stroke-width': 7, 'stroke-linecap': 'round' }, v); svg('path', { d, fill: 'none', stroke: '#7f9be6', 'stroke-width': 2.6, 'stroke-dasharray': '5 6' }, v); return v; }
/** A number like a sticker: ink with a white rim, so that it may lie on the bare cloth. The rim is wide enough to close the eye of a 0. x: its left edge or, with align 'middle', its middle; y: its foot. */
export function stick(parent, html, x, y, px, { align = 'start', z = 6 } = {}) { const v = svg('svg', { style: `position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible;z-index:${z};filter:${shade(0.5)}` }, parent), t = svg('text', { x, y, 'text-anchor': align, fill: INK, stroke: PAPER, 'stroke-width': px * 0.31, 'stroke-linejoin': 'round', 'paint-order': 'stroke', style: serif(px) + 'letter-spacing:.016em' }, v); t.textContent = html; return v; }

export default kitchen({ voiceLabel: false, scenes: {
  // One square of the cloth is ten points, on the ruler as well. The strips stand on the edge of the lower sheet. Nothing is lettered under 44 px, because this one is read on phones.
  'fig-longest'(s) {
    const base = 930, k = 10, A = cloth(s, 10 * k, 40, base % (20 * k) - 20 * k), luck = base - 25 * k;
    const h = page(s, A, 0, 268, { rot: -0.3 }); words(h, 'Take the longest answer,<br>and you are right half the time', 38, 31, serif(69, 1.07)); words(h, 'How often the longest of four answers was the right one', 41, 190, plain(45, 520) + `color:${INK2}`);

    ruler(A, { x: 38, y: base - 60 * k - 27, l: 60 * k + 54, w: 104, zero: 27, step: k, n: 60, upright: true, px: 46, long: i => (i % 10 ? (i % 5 ? 15 : 24) : 34), nums: Object.fromEntries([0, 10, 20, 30, 40, 50, 60].map(v => [v, String(v)])) });
    for (const [x, v, seed] of [[240, 51.5, 4], [640, 31.9, 8]]) {
      piece(A, { x, y: luck, w: 200, h: 25 * k + 40, c: GREY, seed, z: 1 }); piece(A, { x, y: base - v * k, w: 200, h: (v - 25) * k, c: ORANGE, seed: seed + 1, z: 2 });
      piece(A, { x: x + 100 - 160, y: base - v * k - 120, w: 320, h: 106, seed: seed + 2, rot: v > 50 ? -0.8 : 0.9, z: 4, html: v + '%', css: serif(102, 1) + 'text-align:center;top:5px' });
    }
    thread(A, `M166,${luck} C400,${luck + 1.5} 700,${luck - 1.5} 1016,${luck}`); for (const x of [166, 1016]) prop(s, 'pin-blue', { x, y: luck, size: 1.2, parent: A, z: 5 });
    piece(A, { x: 460, y: luck - 17, w: 160, h: 140, seed: 14, rot: 0.7, z: 4, html: `<div style="${plain(47, 620, 1)}padding-top:17px">Luck:</div><div style="${serif(62, 1)}">25%</div>`, css: 'text-align:center' });

    // The blue pen says which words are the "one more sentence": the line under the label and the writing below it are one ink.
    const f = page(s, A, base, 1350 - base, { z: 3 }), name = (t, x) => words(f, t, x - 300, 13, plain(48, 640) + 'text-align:center', 600); name('Plain request', 340); const more = name('With <span>one more sentence</span>', 740).firstElementChild;
    s.after(() => { const x = 440 + more.offsetLeft, w = more.offsetWidth, v = svg('svg', { style: 'position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible' }, f); svg('path', { d: `M${x + 1},69 C${x + w * 0.3},66 ${x + w * 0.62},71 ${x + w - 2},67`, fill: 'none', stroke: PEN, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, v); });
    words(f, 'Make the four options equally long,<br>and spread the right letters evenly.', 0, 88, `font:400 50px/64px 'Playwrite GB S';letter-spacing:-.012em;color:${PEN};text-align:center`, 1080);
    words(f, '600 questions for each request. Claude in three sizes,<br>three pages. Our test, 24 December 2026, counted by a<br>program. We did not check whether the questions are good.', 42, 246, plain(44, 480, 1.13) + `color:${INK2}`);
  },
} });
