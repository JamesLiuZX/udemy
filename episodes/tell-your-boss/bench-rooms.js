// Rough sketches for six scenes of the script: which things of the form say it, and that the parts fit together. They are not composed yet; take them apart.
//   nice -n 5 node studio/tools/stills.mjs episodes/tell-your-boss --scenes bench-rooms.js --sheet --cols 2
import { form, ring, bracket, arrow } from './world.js';
import { photo, imprint, busHole, scales, cutout, must, mini, peep, watch, meeting } from './things.js';
const NOW = { at: 0, dur: 0.01 };
export default { theme: 'form', scenes: {
  // The scales tip, now this way and now that; the slip with the two questions lies there before any form; the old note opens half way
  ask(s) {
    const F = form(s, { pitch: 14 }), Q = F.sheet({ x: 40, y: 30, w: 1000, h: 980, rot: -1, seed: 4, print: P => { P.wall(0, 0, 1000, 980); P.room(60, 60, 880, 860); P.frame(60, 60, 880, 860, 7); } }), T = t => (g, q) => scales(g, q, 0, 0, 1.6, { tilt: t, load: [12, 37] }); s.camSet({ x: 960, y: 540, zoom: 0.98 });
    Q.lay(cutout({ left: T(-1), level: T(0), right: T(1) }, { box: [-440, -540, 880, 560], x: 500, y: 850, pick: t => t < 1 ? 'level' : t < 3 ? 'left' : 'right' }));
    const N = F.sheet({ x: 1090, y: 60, w: 820, h: 470, rot: 1.4, seed: 7, edges: { top: 'perf' }, shadow: 8 }); N.write('Do you use AI?', { x: 60, y: 190, size: 104, ...NOW }); N.write('Shall I tell you?', { x: 60, y: 350, size: 104, seed: 3, ...NOW });
    const M = F.sheet({ x: 1110, y: 610, w: 620, h: 300, rot: -2, seed: 9, shadow: 8 }); M.write('AI helped with this.', { x: 40, y: 240, size: 80, ...NOW }); M.unfold(2, { to: 70 }); F.floor?.fix?.('cup', { x: 1830, y: 900, k: 0.5 });
  },
  // The firm speaks in green. The small stamp shoves a form off the desk; a slip says why, and one word is ringed
  boss(s) {
    const F = form(s, { pitch: 14 }), Q = F.sheet({ x: 30, y: 20, w: 1880, h: 300, seed: 5, rot: -0.4 }); s.camSet({ x: 960, y: 540, zoom: 0.98 }); Q.stamp(imprint.words(['IN THIS OFFICE PEOPLE ARE EXPECTED', 'TO DO THEIR OWN WORK'], { wide: true, size: 58 }), { x: 940, y: 150, rot: -1.2, at: 0.4 }); Q.pencil([[[352, 160, 1], [404, 158, 1]], [[640, 153, 1], [690, 152, 1]], [[962, 146, 1], [1010, 145, 1]]], { at: 1, dur: 0.6, width: 10 });
    const A = Array.from({ length: 8 }, (_, i) => F.sheet({ x: 60 + (i % 4) * 330, y: 370 + Math.floor(i / 4) * 260, w: 300, h: 212, seed: 30 + i, rot: (i * 37 % 7 - 3) * 0.4, print: P => mini(P, 0, 0, 300, { filled: i !== 5 }) })); s.tl.to(A[7].pos, { x: 900, rot: 9, duration: 0.7, ease: 'in' }, 5.42); const p = F.prop('stampstop', { x: 960, y: 740, k: 0.72 }); s.tl.to(p, { x: 1860, duration: 0.7, ease: 'in' }, 5.42);
    const Z = F.sheet({ x: 1420, y: 346, w: 470, h: 270, rot: 1.5, seed: 12, paper: 'pink' }); const m = Z.type('She says openly that an AI helped.', { x: 36, y: 90, size: 52, cols: 13, lead: 1.42, instant: true }), w = m.word('openly'); Z.line(ring(w.x + w.w / 2, w.y - 16, w.w + 50, 78), { at: 3, dur: 0.4, width: 7 });
  },
  // Three holes in a ticket, one bracket of three, the sum; and an eye behind the first hole
  price(s) {
    const F = form(s, { pitch: 14 }), X = v => 160 + (v - 1) / 6 * 1440, H = g => busHole(g, 0, 0, 96), T = F.sheet({ x: 80, y: 60, w: 1760, h: 420, edges: { left: 'perf', right: 'perf' }, seed: 5, shadow: 9, print: P => { P.wall(24, 24, 1712, 372, 0.15); P.scale({ x: 160, y: 300, w: 1440, a: 1, b: 7, step: 0.1, mid: 0.5, big: 1, size: 62, h: 70 }); } }); s.camSet({ x: 960, y: 540, zoom: 1 });
    [4.02, 3.15, 2.49].forEach(v => T.punch({ x: X(v), y: 112, path: H, at: 0, show: 'white' })); peep(T, { x: X(4.02), y: 112, path: H, k: 1.35, at: 1, blink: [2.2] }); const U = F.sheet({ x: 80, y: 500, w: 1760, h: 520, seed: 6, shadow: 5 });
    U.line(bracket(X(3.15), X(4.02), 40, 60), { at: 0, dur: 0.01, width: 9 }); U.write('0.87', { x: X(3.4), y: 200, size: 90, ...NOW }); U.write('0.87 : 1.53 = about 57 in 100', { x: 90, y: 380, size: 84, seed: 4, ...NOW }); U.lay(photo('boss', { x: 1500, y: 260, k: 0.8, rot: 3 })); U.line(arrow(1000, 200, 1240, 260), { ...NOW });
  },
  // Two reports with tags
  both(s) {
    const F = form(s, { pitch: 18 }); s.camSet({ x: 960, y: 540, zoom: 1 }); ['with ChatGPT', 'made without AI'].forEach((t, i) => { const q = F.sheet({ x: 90 + i * 900, y: 60, w: 760, h: 1000, rot: [-1.4, 1][i], seed: 3 + i, shadow: 12, print: P => { P.wall(0, 0, 760, 1000, 0.2); P.room(90, 170, 580, 200); P.frame(90, 170, 580, 200, 8); P.text('Report', 380, 305, { size: 108, wide: true, align: 'center' }); P.greek(90, 470, 580, 5, { lead: 40, l: 11, tint: 0.7 }); } }); q.fix('eyelet', { x: 70, y: 70, k: 0.8 });
      q.pencil([[[560, 80, 1], [600, 40, 1], [640, 90, 1]]], { at: 0.5, dur: 0.3 }); const z = F.sheet({ x: 250 + i * 900, y: 700, w: 560, h: 170, rot: [3, -2][i], seed: 8 + i, shadow: 8, holes: [{ x: 40, y: 85, r: 16 }] }); z.stamp(imprint.words([t], { size: 58, frame: false }), { x: 306, y: 80, rot: -1.5, at: 1 }); });
  },
  // The part of the form with the thick frame
  must(s) {
    const F = form(s, { pitch: 14 }), Q = F.sheet({ x: 20, y: 20, w: 1880, h: 1040, seed: 5, print: P => { P.wall(0, 0, 1880, 1040, 0.17); P.bar(60, 40, 1760, 130, 'Must be filled in'); ['stamp', 'note', 'letter', 'book'].forEach((w, i) => { const x = 60 + i * 446; P.room(x, 220, 420, 560); P.frame(x, 220, 420, 560, 14); P.art((g, t) => must(g, t, w, x + 210, 560, 1.25)); P.tick(x + 160, 640, 96, 8); }); } }); s.camSet({ x: 960, y: 540, zoom: 1 }); Q.tick([0, 1, 2, 3].map(i => [60 + i * 446 + 208, 688]), { at: 0.5, every: 0.5, size: 84 });
  },
  // A watch, a team, forty-three and fifty-one; eight step out
  time(s) {
    const F = form(s, { pitch: 0 }); s.camSet({ x: 960, y: 540, zoom: 1 }); const pl = (x, y) => Array.from({ length: 100 }, (_, i) => [x + (i % 20) * 42 + 17, y + Math.floor(i / 20) * 42 + 17]), Q = F.sheet({ x: -60, y: -60, w: 2040, h: 1200, seed: 5, shadow: 0, print: P => { P.wall(0, 0, 2040, 1200, 0.15); [150, 1080].forEach((x, i) => { P.room(x, 110, 834, 420); P.frame(x, 110, 834, 420, 7); P.art((g, t) => i ? meeting(g, t, x + 417, 490, 1.2) : watch(g, t, x + 417, 490, 1.6)); P.boxes({ x, y: 600, n: 100, cols: 20, size: 34, gap: 8, l: 3.4 }); }); } });
    Q.tick(pl(150, 600).slice(0, 43), { at: 0.2, every: 0.02, size: 32 }); Q.tick(pl(1080, 600).slice(0, 43), { at: 0.2, every: 0.02, size: 32 }); pl(1080, 600).slice(43, 51).forEach(([x, y], i) => { const b = F.sheet({ x: x - 60 - 22, y: y - 60 - 22, w: 44, h: 44, seed: 40 + i, shadow: 4, print: P => P.frame(5, 5, 34, 34, 3.4) }); b.tick([[22, 22]], { at: 1.2 + i * 0.05, size: 32 }); s.tl.to(b.pos, { x: 1840 - x + 60 - 30 - (i % 2) * 60, y: 700 + Math.floor(i / 2) * 56 - y + 60, duration: 0.5, ease: 'move' }, 2 + i * 0.08); });
  },
} };
