// Three covers for the article, 5 to 2. One drawn thing each, no words.
import { film as board } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';
const box = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, ground = (b, c) => b.add().mask(box(-100, -100, 2200, 1000), { c });

// Two houses on a hill, both 800 by 560: a cottage, and the town house that the lid promises
const W = 800, H = 560;
function cottage(g) {
  g.mask(box(0, 0, W, H), { c: '#cfe3f7' }).mask(`M0,400 C200,330 420,380 560,410 C660,430 740,410 ${W},380 L${W},${H} L0,${H} Z`, { c: '#a9d2a4' });
  g.solid('M250,262 L560,262 L560,456 L250,456 Z', 9, { fill: '#ffffff' }).solid('M214,270 L330,132 L488,132 L600,270 Z', 9, { fill: '#d64a2a' }).solid('M452,150 L452,84 L500,84 L500,176 Z', 8, { fill: '#ffffff' });
  g.solid('M372,456 L372,336 L446,336 L446,456 Z', 8, { fill: '#1d62c9' }).solid(box(282, 316, 62, 62), 7, { fill: '#ffe45c' }).solid(box(474, 316, 62, 62), 7, { fill: '#ffe45c' }).pen('M313,316 L313,378 M282,347 L344,347 M505,316 L505,378 M474,347 L536,347', 5).dot(432, 398, 5);
  g.solid('M120,430 L120,330 L140,330 L140,430 Z', 7, { fill: '#8a5a34' }).solid('M130,190 C60,190 50,262 78,292 C44,336 84,362 130,352 C180,364 214,334 182,292 C212,258 196,190 130,190 Z', 8, { fill: '#5fa75a' }); g.oval(684, 112, 52, 52, 9, { c: 'ink' }).mask('M684,66 C710,66 730,86 730,112 C730,138 710,158 684,158 C658,158 638,138 638,112 C638,86 658,66 684,66 Z', { c: '#ffe45c' }); g.pen('M410,470 C420,500 380,520 400,556 M446,466 C480,500 460,520 500,556', 7);
}
function townhouse(g) {
  g.mask(box(0, 0, W, H), { c: '#fbe0c2' }).mask(box(0, 470, W, 90), { c: '#c9ccd2' }); g.solid('M0,250 L130,250 L130,470 L0,470 Z', 8, { fill: '#e9ecef' }).solid('M670,200 L800,200 L800,470 L670,470 Z', 8, { fill: '#e9ecef' });
  g.solid('M276,96 L524,96 L524,470 L276,470 Z', 9, { fill: '#1d62c9' }).solid('M254,66 L546,66 L546,102 L254,102 Z', 9, { fill: '#ffffff' }); for (const y of [136, 246]) for (const x of [306, 372, 438]) g.solid(box(x, y, 50, 72), 7, { fill: '#ffe45c' }).pen(`M${x},${y + 36} L${x + 50},${y + 36}`, 5); g.solid('M368,470 L368,366 L432,366 L432,470 Z', 8, { fill: '#d64a2a' }).solid('M300,340 L500,340 L520,372 L280,372 Z', 8, { fill: '#ffffff' });
  g.pen('M600,470 L600,230', 11).solid('M578,184 L622,184 L614,232 L586,232 Z', 7, { fill: '#ffe45c' }); g.pen('M0,470 L800,470', 8);
}
const jigsaw = board(b => {
  ground(b, '#ffd451'); const g = b.add(116, 116, { r: -1.2 }); cottage(g); const line = 7, cx = 6, cy = 4, w = W / cx, h = H / cy, n = (i, j) => ((i * 7 + j * 5) % 3 ? 1 : -1);
  for (let i = 1; i < cx; i++) for (let j = 0; j < cy; j++) { const x = i * w, y = j * h, s = n(i, j) * 25; g.pen(`M${x},${y} L${x},${y + h * 0.37} C${x - s * 0.5},${y + h * 0.30} ${x + s * 1.5},${y + h * 0.22} ${x + s * 1.35},${y + h * 0.5} C${x + s * 1.5},${y + h * 0.78} ${x - s * 0.5},${y + h * 0.70} ${x},${y + h * 0.63} L${x},${y + h}`, line); }
  for (let j = 1; j < cy; j++) for (let i = 0; i < cx; i++) { const x = i * w, y = j * h, s = n(i + 2, j) * 25; g.pen(`M${x},${y} L${x + w * 0.37},${y} C${x + w * 0.30},${y - s * 0.5} ${x + w * 0.22},${y + s * 1.5} ${x + w * 0.5},${y + s * 1.35} C${x + w * 0.78},${y + s * 1.5} ${x + w * 0.70},${y - s * 0.5} ${x + w * 0.63},${y} L${x + w},${y}`, line); }
  g.pen(box(0, 0, W, H), 11);
  const lid = b.add(1040, 96, { r: 2.2 }), m = 44; lid.solid(`M${-m},${-m} L${W + m},${-m} L${W + m},${H + m} L${-m},${H + m} Z`, 12, { fill: '#ffffff' }); lid.pen(`M${-m},${-m} L0,0 M${W + m},${-m} L${W},0 M${-m},${H + m} L0,${H} M${W + m},${H + m} L${W},${H}`, 8); townhouse(lid); lid.pen(box(0, 0, W, H), 11);
}, { dots: 0, drift: 0 });

const clip = board(b => {
  ground(b, '#bfe0cf'); const at = (x, y, r, seed, c) => O.pageOf(b.add(x, y, { r }), { w: 560, h: 720, lines: 9, seed, wt: 10, c });
  at(600, 520, -19, 2, 'blue'); at(1400, 520, 18, 3, 'blue'); at(790, 486, -8.5, 4, 'blue'); at(1212, 486, 8, 5, 'blue'); const p = O.pageOf(b.add(1000, 484, { r: 0.6 }), { w: 580, h: 760, lines: 9, seed: 7, wt: 12 });
  const rings = [[-150, -190, 92], [96, -112, 74], [-60, -36, 84], [140, 44, 70], [-170, 122, 80], [40, 122, 66], [-40, 212, 96], [150, 212, 60]]; rings.forEach(([x, y, w]) => p.add(x, y).oval(0, 0, w, 36, 12, { c: 'red' }));
  const c = b.add(1000, 112); c.solid('M-150,-22 L150,-22 L122,74 L-122,74 Z', 12, { fill: '#17191e' }).pen('M-92,-20 C-120,-110 -30,-130 -44,-20', 13).pen('M92,-20 C120,-110 30,-130 44,-20', 13).pen('M-104,52 L104,52', 6, { c: 'white' });
}, { dots: 0, drift: 0 });

const rings = board(b => {
  const y = i => 96 + i * 122; for (let i = 0; i < 7; i++) { let x = -40 - (i % 3) * 60; for (let k = 0; x < 2000; k++) { const w = 300 + ((i * 5 + k * 7) % 4) * 60; A.scrawl(b.add(), x, y(i), w, { h: 38, seed: i * 9 + k + 3, wt: 9 }); x += w + 74; } }
  const R = [[430, 0, 200, 1], [1330, 1, 230, 0], [610, 2, 190, 0], [1620, 3, 210, 1], [330, 4, 215, 0], [1090, 4, 200, 0], [1500, 5, 220, 0], [780, 6, 215, 0]];
  for (const [x, i, w, found] of R) { const g = b.add(x, y(i) - 14); if (found) g.oval(0, 0, w, 66, 20, { c: 'red' }); else for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2; g.dot(Math.cos(a) * w, Math.sin(a) * 66, 9, 'red'); } }
}, { dots: 0, drift: 0 });

export default { theme: 'marker', scenes: { 'cover-jigsaw': jigsaw, 'cover-clip': clip, 'cover-rings': rings } };
