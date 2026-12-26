// Three thumbnails, three ideas. The title already says "boss" and "AI", so the pictures say what becomes of the sentence, what a secret looks like, and what the boss thinks of silence. Read them at 160 px wide.
//   node studio/tools/stills.mjs episodes/tell-your-boss --scenes thumbs.js --sheet
import { form, ring, INKS } from './world.js';
import { photo, busHole, cutout } from './things.js';
import { person } from './people.js';
import { NOW } from './act1-things.js';

const flat = (s, o) => { const F = form(s, { pitch: 0, ...o }); s.camSet({ x: 960, y: 540, zoom: 1 }); return F; };
export default { theme: 'form', scenes: {
  // The sentence on its way to the director: blue on the white copy, paler on the yellow one, and on the pink one only a dent in the paper
  'thumb-copies'(s) {
    const F = flat(s), T = 'I used AI', mk = (paper, y, h, i) => F.sheet({ x: -70, y, w: 2080, h, paper, seed: i + 1, rot: [-1.3, 0.4, 1.1][i], shadow: 20, edges: { bottom: 'perf' } }), c = mk('pink', 640, 640, 2), b = mk('yellow', 250, 640, 1), a = mk('white', -160, 680, 0), o = { x: 250, size: 424, width: 15, bold: 9, ...NOW };
    a.write(T, { ...o, y: 590 }); b.write(T, { ...o, y: 540, copy: 2 }); c.write(T, { ...o, y: 450, copy: 3, soft: T }); c.pencil(ring(1010, 316, 1830, 330, { seed: 4 }), { ...NOW, width: 30 });
  },
  // A secret: she looks at the corner that looks out from behind her
  'thumb-corner'(s) {
    const F = flat(s), n = F.sheet({ x: 900, y: 60, w: 900, h: 560, rot: 11, seed: 9, shadow: 16 }); n.write('AI', { x: 330, y: 470, size: 470, width: 40, ...NOW });
    const Q = F.sheet({ x: 90, y: -30, w: 960, h: 1220, rot: -2.4, seed: 5, shadow: 26, print: P => { P.wall(0, 0, 960, 1220, 0.17); } }); Q.lay(photo('vera', { x: 480, y: 640, k: 2.02, rot: 0.6, states: { r: { look: 1.1, brow: 0.6 } }, pick: () => 'r', shadow: 9 })); Q.fix('staple', { x: 130, y: 92, rot: -34, k: 2.1 });
    const L = F.sheet({ x: 1090, y: 660, w: 900, h: 330, rot: -1.2, seed: 12, shadow: 12, print: P => { P.g.fillRect(0, 0, 900, 330); P.text('Say nothing?', 50, 218, { size: 116, wide: true, paper: true }); } }); void L;
  },
  // The boss behind the hole in the ticket. He was told nothing, and he thinks: probably AI
  'thumb-hole'(s) {
    const F = flat(s), W = 1500, H = W * 0.62, K = 8.6, B = F.sheet({ x: 0, y: 0, w: 1920, h: 1300, seed: 3, shadow: 0 }); B.lay(cutout((g, t, p) => { p.fillRect(-860, -520, 1720, 1040); for (const c of [g, t]) { c.scale(K, K); c.translate(-200, -262); } person('boss', g, t, { look: -0.9, brow: 0.5 }); }, { box: [-860, -520, 1720, 1040], x: 1010, y: 660 })); void H;
    const T = F.sheet({ x: -60, y: -60, w: 2060, h: 1260, seed: 5, calm: 0.7, shadow: 26, print: P => { P.wall(0, 0, 2060, 1260, 0.2); P.bar(0, 0, 2060, 150, 'Kelderby District Buses', { size: 84 }); }, holes: [{ path: g => busHole(g, 1070, 640, W), depth: 16 }] });
    T.write('probably AI', { x: 560, y: 1140, size: 290, width: 30, hand: 'boss', color: INKS.red, ...NOW });
  },
} };
