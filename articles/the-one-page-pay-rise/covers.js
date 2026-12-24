// Three covers for the article, 5 to 2: one object each, no words, no numbers. Three techniques, so that the choice is also one of look.
//   cover-door       a clay set, lit only from the room behind the door        kit/stage3d
//   cover-envelopes  flat paper on paper                                        kit/looks/ledger
//   cover-clip       drawn by hand with the marker                              kit/looks/marker
import { noise } from 'kit';
import { film, stage, range } from 'kit/film.js';
import { PROPS } from 'kit/stage3d/props.js';
import { rrect, prism, up, rbox, sheet, canvasTex, put, tiny, Build } from 'kit/stage3d/geo.js';
import { tone, mix } from 'kit/stage3d/colour.js';
import { papers, desk, camera, art, groundTile } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';
import { film as board } from 'kit/looks/marker.js';

// ------------------------------------------------------------------ cover-door
const DOOR = { w: 3.2, gap: 0.26, top: 0.03, t: 0.16 };                      // the leaf, the gap under it, the top of the floor boards, its thickness
/** The lower end of a closed door in its wall, with floor on both sides. The viewer stands on the dark side. */
PROPS.doorway = function (P) {
  const { w, gap, top, t } = DOOR, B = new Build(), c = tone, y0 = top + gap, H = 3.2;
  // the leaf: a frame with two sunk panels, and a raised field in each. A corner radius below the bevel would fold the corners of prism() over.
  const px = 0.755, pw = 1.03, py = y0 + 0.40;
  B.add(up(prism(rrect(w, H, 0.05, 0, y0 + H / 2), t, { b: [0.01, 0.035], holes: [-px, px].map(x => rrect(pw, H - 0.9, 0.05, x, py + (H - 0.9) / 2)) }), { pos: [0, 0, -t] }), c('#6fb2c6'));
  B.add(put(rbox(w - 0.06, H - 0.1, 0.04, 0.01), { pos: [0, y0 + 0.03, -0.115] }), c('#5fa0b5'));
  for (const x of [-px, px]) B.add(up(prism(rrect(pw - 0.2, H - 1.1, 0.09, x, py + 0.1 + (H - 1.1) / 2), 0.075, { b: [0, 0.07], nb: 4 }), { pos: [0, 0, -0.1] }), c('#6fb2c6'));
  // the wall, the frame round the door, the skirting boards
  for (const q of [-1, 1]) {
    B.add(put(rbox(2.6, H, t, 0.01), { pos: [q * (w / 2 + 1.3), top, -t / 2] }), c('#dfe3e6'));
    B.add(up(prism(rrect(0.34, H, 0.045, q * (w / 2 + 0.14), top + H / 2), 0.09, { b: [0, 0.035] }), { pos: [0, 0, 0] }), c('#f4f3ef'));
    B.add(put(rbox(2.4, 0.36, 0.07, 0.025), { pos: [q * (w / 2 + 0.31 + 1.2), top, 0.03] }), c('#f4f3ef'));
  }
  // this side: boards that run towards the viewer. Under the door: the sill. The other side: a floor in the light.
  range(-7, 7).forEach(i => B.add(tiny(put(rbox(0.548, top, 3.3, 0.01), { pos: [(i + 0.5) * 0.56, 0, 1.65] })), mix('#c08049', '#a96b38', noise(i, 5)), 'woodz'));
  B.add(tiny(put(rbox(w + 0.02, top, t, 0.008), { pos: [0, 0, -t / 2] })), c('#e0a562'), 'woodx');
  B.add(tiny(put(rbox(8, top, 2.6, 0.005), { pos: [0, 0, -t - 1.3] })), c('#ffcd6e'), 'paint');
  P.mesh(B);
};
/** The page: grey lines instead of words, one corner that does not lie flat. */
PROPS.page = function (P, { w = 1.36, d = 1.92 } = {}) {
  const lift = (u, v) => { const q = Math.max(0, v + (1 - u) - 1.52); return 0.62 * q * q + 0.006 * Math.sin(v * 7 + u * 3) * v; };
  const map = canvasTex(1088, 1536, (g, W, H) => {
    const bar = (x, y, l, h, k = '#7c8696') => { g.fillStyle = k; g.fillRect(x * W, y * H, l * W, h * H); };
    bar(0.11, 0.075, 0.5, 0.034, '#4e5868'); range(0, 13).forEach(i => bar(0.11, 0.165 + i * 0.058, [0.78, 0.74, 0.77, 0.42][i % 4], 0.017));
  });
  P.mesh(new Build().add(sheet(w, d, lift, { nu: 40, nv: 56, t: 0.012 }), tone('#fcfaf4'), 'paper'), { map });
};
const doorway = s => {
  const st = stage(s, { quality: 'still', fov: 20, bg: '#2a3442', light: { az: 180, el: 38, key: 1.40, soft: 0.15, fill: 0.04, rim: 0.22, warm: 4 } });
  st.add('doorway'); st.add('page', { pos: [0, DOOR.top + 0.002, -DOOR.t / 2], rot: 4 }); st.camera.set({ az: -10, el: 24, dist: 5.9, x: 0, y: 0.45, z: 0.25, fov: 20 });
};

// ------------------------------------------------------------------ cover-envelopes
/** A plain envelope standing on its short side, with its flap towards us. */
const plain = (i, w = 236, h = 440) => A.sheet(`cover-plain|${i}`, w, h, { stock: ['#fbfdf9', '#f3f7f1', '#f8faf5'][i % 3], seed: 60 + i, k: 2, curl: 0 }, g => {
  const tip = h * 0.35, flap = (dx = 0, dy = 0) => { g.beginPath(); g.moveTo(-6 + dx, -8 + dy); g.lineTo(w * 0.43 + dx, tip - 14 + dy); g.quadraticCurveTo(w * 0.5 + dx, tip + 5 + dy, w * 0.57 + dx, tip - 14 + dy); g.lineTo(w + 6 + dx, -8 + dy); g.closePath(); };
  g.strokeStyle = '#b7c5bc'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.47, tip + 34); g.moveTo(w, h); g.lineTo(w * 0.53, tip + 34); g.stroke();
  flap(4, 9); g.fillStyle = 'rgba(33,58,46,.20)'; g.fill(); flap(); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#c3cfc7'; g.lineWidth = 2.4; g.stroke();
});
/** The fat one: the same envelope, stuffed until its sides bulge and its flap hardly closes. Its foot is in the middle of the lower edge. */
const fat = () => art('cover-fat', 520, 640, g => {
  const X = 260, ink = c => g.createPattern(groundTile(c), 'repeat'), fill = (c, f) => { g.beginPath(); f(); g.closePath(); g.fillStyle = c; g.fill(); };
  const body = () => { g.moveTo(X - 168, 74); g.quadraticCurveTo(X, 42, X + 168, 74); g.bezierCurveTo(X + 250, 210, X + 250, 470, X + 176, 628); g.quadraticCurveTo(X, 640, X - 176, 628); g.bezierCurveTo(X - 250, 470, X - 250, 210, X - 168, 74); };
  const front = () => { g.moveTo(X - 168, 74); g.quadraticCurveTo(X, 42, X + 168, 74); g.bezierCurveTo(X + 184, 230, X + 184, 470, X + 176, 628); g.quadraticCurveTo(X, 640, X - 176, 628); g.bezierCurveTo(X - 184, 470, X - 184, 230, X - 168, 74); };
  fill(ink('#a93115'), body); fill(ink('#de4123'), front);
  g.lineCap = 'round'; g.strokeStyle = '#b5341a'; g.lineWidth = 6; g.beginPath(); g.moveTo(X - 172, 622); g.quadraticCurveTo(X - 92, 470, X - 22, 372); g.moveTo(X + 172, 622); g.quadraticCurveTo(X + 92, 470, X + 22, 372); g.stroke();
  const flap = (dx, dy) => { g.moveTo(X - 170 + dx, 72 + dy); g.quadraticCurveTo(X + dx, 38 + dy, X + 170 + dx, 72 + dy); g.quadraticCurveTo(X + 118 + dx, 214 + dy, X + 26 + dx, 322 + dy); g.quadraticCurveTo(X + dx, 350 + dy, X - 26 + dx, 322 + dy); g.quadraticCurveTo(X - 118 + dx, 214 + dy, X - 170 + dx, 72 + dy); };
  g.save(); g.beginPath(); front(); g.clip(); fill('rgba(92,20,4,.38)', () => flap(9, 24)); g.restore(); fill(ink('#ee5a3a'), () => flap(0, 0));
}, 2);
const envelopes = async s => {
  await papers(s); camera(s); const d = desk(s, { ground: '#93b5a5', rules: 0, lamp: 0 }), floor = 706;
  d.add(A.sheet('cover-shelf', 2120, 220, { stock: '#5e8575', k: 1, curl: 0 }), { x: -60, y: 672, px: 0, py: 0, dark: 0.45 });
  const lean = i => 9 + 4.6 * i;                                              // the nearer to the fat one, the more upright; the outer ones give way most
  range(0, 4).forEach(i => d.add(plain(i), { x: 706 - i * 104, y: floor - 4 * i, r: -lean(i), px: 0, py: 1, z: 10 - i }));
  range(0, 5).forEach(i => d.add(plain(i + 4), { x: 1206 + i * 102, y: floor - 4 * i, r: lean(i), px: 1, py: 1, z: 10 - i }));
  d.add(fat(), { x: 954, y: floor + 14, px: 0.5, py: 0.985, z: 20 });
};

// ------------------------------------------------------------------ cover-clip
const HAND = { seed: 5, taper: [0.4, 1.2], rough: 0.5 };
/** A line of loops, as a quick hand makes them. x0 to x1 along the base line y, tall: the height of every loop. */
const loops = (x0, x1, y, tall) => tall.flatMap((h, i) => range(0, 26).map(j => {
  const step = (x1 - x0) / tall.length, a = j / 26 * 2 * Math.PI, up = h * (1 - Math.cos(a)) / 2;
  return [x0 + step * (i + j / 26 + 0.62 * Math.sin(a)) + 0.26 * up, y - up];
}));
const clipped = board(b => {
  b.cam(0, { x: 1000, y: 400, z: 1, r: 0 }, 0);
  const page = b.add(1000, 122, { r: -3 }), leaf = 'M-626,0 L626,0 L626,900 L-626,900 Z';
  page.add(0, 0, g => g.solid(leaf, 12, { fill: '#e0e4e8' }).felt(leaf, '#cbd2d8', { a: -34, gap: 58, w: 60, inset: 42, slop: 3 }).pen(leaf, 12));
  // the page is typed: straight grey lines, a short one at the end of each paragraph
  page.add(0, 0, g => range(0, 9).forEach(i => { const y = 104 + i * 84, x1 = [536, 508, 544, 150][i % 4]; g.pen(`M-546,${y} L${x1},${y}`, 19, { c: '#98a2ab', taper: [0, 0], flow: 0, rough: 0.8, seed: 200 + i }); }));
  const slip = page.add(12, 74, { r: 5.5 }), note = 'M-350,0 L350,0 L350,388 L-350,388 Z';
  slip.add(16, 20, g => g.mask(note, { c: '#a9b2b9' }));
  slip.add(0, 0, g => g.solid(note, 13, { fill: '#e8694c' }).felt(note, 'red', { a: -36, gap: 31, inset: 31, slop: 3 }).pen(note, 13));
  // the slip is written by hand: two lines of loops, spaced like words, nothing that could be read as one
  slip.add(0, 0, g => {
    for (const [x0, x1, y, tall] of [[-292, -172, 256, [50, 36, 40]], [-134, 26, 256, [40, 84, 38, 42]], [64, 264, 256, [38, 42, 86, 40, 74]], [-292, -172, 348, [72, 38, 42]]]) g.pen(loops(x0, x1, y, tall), 13.5, HAND);
    g.pen([...loops(-134, 26, 348, [40, 74, 38, 42]), ...range(1, 20).map(i => [26 + i * 12, 348 - 15 * Math.sin(i / 19 * Math.PI * 1.6)])], 13.5, HAND);
  });
  // the clip: two loops of one wire, drawn as a dark line with a pale one inside it
  const wire = 'M16,112 L16,262 A59,59 0 0 0 134,262 L134,62 A45,45 0 0 0 44,62 L44,240 A31,31 0 0 0 106,240 L106,112', o = { seed: 77, flow: 0, taper: [0, 0], rough: 0.5 };
  const clip = page.add(-250, -84, { r: 4, k: 0.97 }); clip.add(9, 12, g => g.pen(wire, 22, { ...o, c: '#7a838b', alpha: 0.55 })); clip.add(0, 0, g => g.pen(wire, 23, o)); clip.add(0, 0, g => g.pen(wire, 9.5, { ...o, c: '#eef2f4' }));
}, { dots: 64, drift: 0 });

export default film({ theme: 'clay', scenes: {
  'cover-door': s => doorway(s),
  'cover-envelopes': s => envelopes(s),
  'cover-clip': s => clipped(s, s.ep),
} });
