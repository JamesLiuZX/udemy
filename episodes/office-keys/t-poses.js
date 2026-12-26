import { paperhouse, theatre, room, caretaker, envelope, ring, lightOn } from './world.js';
const row = (s, list) => { const T = theatre(s, 'house'); T.need('cut-post-dark', 'cut-post-lit'); T.add({ depth: 3, sig: () => '', draw(g) { g.fillStyle = '#9aa58f'; g.fillRect(-100, -100, 2200, 1400); g.fillStyle = '#6d8580'; g.fillRect(-100, 850, 2200, 400); } }); list.forEach((f, i) => { const he = caretaker(T, { x: 190 + i * 310, y: 900, size: 760, depth: 0, light: .85 }); f(he); }); };
export default paperhouse({ scenes: {
  a(s) { row(s, [he => he.takesKeys(0), he => he.does('salute', 0), he => he.does('read', 0).holds((g, l) => { g.fillStyle = '#efe8d2'; g.fillRect(-30, -150, 120, 160); }, 0), he => he.does('carry', 0).holds((g, l) => envelope(g, 70, -40, { k: .5, light: 1 }), 0), he => he.does('reach', 0).takesKeys(0).picks('till', 0), he => he.does('show', 0).takesKeys(0)]); },
  b(s) { row(s, [he => he.shows('front', 0), he => he.shows('front', 0).does('salute', 0), he => he.shows('front', 0).does('shrug', 0).looks('left', 0), he => he.shows('back', 0), he => he.shows('back', 0).looks('over', 0), he => he.runsDown(0, .3)]); },
  c(s) { row(s, [0, 1, 2, 3, 4, 5].map(i => he => he.walk(190 + i * 310 + 600, 6 - 1.05 - i / 12))); },
} });
