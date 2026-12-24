// Drawings for the "marker" look. Each function fills a group (see marker.js) with strokes, in the order a hand would make them.
// Units are board units at zoom 1. Origins are chosen for placing: feet for people, the top edge for books, the tip for the pen.
import { clamp, lerp, noise, wobble } from '../core.js';
import { Group, dice, flatten } from './marker.js';

// ------------------------------------------------------------------ the keeper of the register
/** Head and shoulders of the registrar, to stand behind a book. Origin: middle of the edge he looks over.
 *  Returns { head, eyes, brows } so he can look and shake his head: r.look = (T) => [dx, dy]. */
const blinker = (open, shut) => { shut.only(1e9); return (...at) => { const e = [-1e9, ...at.flatMap(t => [t, t + 0.12]), Infinity], pairs = k => e.slice(k).reduce((a, x, i, q) => (i % 2 || i + 1 >= q.length ? a : [...a, [x, q[i + 1]]]), []); open.during(...pairs(0)); shut.only().during(...pairs(1)); }; };
export function registrar(g, { long = 0 } = {}) {
  const body = g.add(), head = g.add(0, -96);
  // shoulders, striped shirt, waistcoat, bow tie
  const chest = 'M-74,-74 C-140,-62 -214,-34 -236,40 L236,40 C214,-34 140,-62 74,-74 C40,-40 -40,-40 -74,-74 Z';
  const hem = long ? s => ` C${s * 250},140 ${s * 252},240 ${s * 252},${long}` : () => '', lap = long ? s => ` C${s * 30},110 ${s * 12},150 0,190` : () => ''; if (long) body.mask(`M-236,36 C-250,140 -252,240 -252,${long} L252,${long} C252,240 250,140 236,36 Z`);
  body.mask(chest).pen('M-74,-74 C-140,-62 -214,-34 -236,40' + hem(-1), 8).pen('M74,-74 C140,-62 214,-34 236,40' + hem(1), 8);
  body.pen('M-96,-66 C-92,-30 -78,6 -52,40' + lap(-1), 6).pen('M96,-66 C92,-30 78,6 52,40' + lap(1), 6); if (long) body.pen(`M0,190 L0,${long}`, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (124 + i * 21), y = -60 + i * 9 + i * i * 1.1; body.pen(long ? `M${s * (118 + i * 20)},${y} C${x},30 ${s * (128 + i * 22)},${long * 0.5} ${s * (128 + i * 22)},${long}` : `M${s * (118 + i * 20)},${y} L${x},38`, 3, { phase: 1 }); }
  body.solid('M-10,-52 C-34,-74 -62,-82 -78,-74 C-84,-54 -84,-26 -76,-8 C-54,-10 -30,-22 -10,-40 Z', 6).solid('M10,-52 C34,-74 62,-82 78,-74 C84,-54 84,-26 76,-8 C54,-10 30,-22 10,-40 Z', 6).solid('M-14,-58 C-4,-64 6,-64 14,-58 C18,-50 18,-40 13,-34 C4,-29 -6,-29 -13,-34 C-18,-42 -18,-50 -14,-58 Z', 6);
  body.felt('M-14,-52 C-34,-74 -62,-80 -76,-72 C-82,-54 -80,-26 -74,-12 C-54,-12 -30,-22 -14,-40 Z', 'blue', { gap: 15 }).felt('M14,-52 C34,-74 62,-80 76,-72 C82,-54 80,-26 74,-12 C54,-12 30,-22 14,-40 Z', 'blue', { gap: 15 });
  // ears
  head.solid('M-126,-148 C-160,-170 -178,-128 -160,-102 C-150,-84 -130,-82 -118,-90', 7).pen('M-150,-132 C-140,-140 -132,-128 -138,-112', 4);
  head.solid('M128,-148 C162,-170 180,-128 162,-102 C152,-84 132,-82 120,-90', 7).pen('M152,-132 C142,-140 134,-128 140,-112', 4);
  // skull and jaw
  head.solid('M-124,-150 C-134,-260 -84,-334 2,-336 C90,-336 138,-258 126,-150 C122,-70 88,0 0,6 C-90,0 -122,-72 -124,-150 Z', 8.5);
  // tufts
  head.solid('M-120,-168 C-152,-158 -172,-186 -150,-200 C-172,-214 -154,-244 -130,-232 C-128,-254 -100,-250 -104,-228', 6).solid('M122,-168 C154,-158 174,-186 152,-200 C174,-214 156,-244 132,-232 C130,-254 102,-250 106,-228', 6);
  const face = head.add(), eyes = face.add();
  eyes.pen('M-84,-152 C-68,-166 -40,-166 -24,-152', 5).pen('M30,-152 C46,-166 76,-166 90,-152', 5);
  const pupils = eyes.add(), lids = eyes.add(); pupils.dot(-52, -142, 8).dot(62, -142, 8); lids.pen('M-86,-146 C-68,-131 -40,-131 -22,-146', 6.5).pen('M28,-146 C46,-131 76,-131 92,-146', 6.5);
  face.oval(-54, -146, 40, 39, 7).oval(60, -146, 40, 39, 7).pen('M-15,-152 C-6,-164 12,-164 21,-152', 7).pen('M-94,-150 L-124,-158', 6).pen('M100,-150 L126,-158', 6);
  // nose over moustache
  face.solid('M4,-62 C-24,-82 -72,-78 -98,-44 C-110,-26 -118,-14 -132,-10 C-98,14 -40,8 -4,-28 L6,-36 L16,-28 C50,8 104,14 138,-10 C124,-14 114,-26 102,-44 C78,-78 30,-82 4,-62 Z', 7);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) face.pen(`M${4 + s * (14 + i * 10)},${-58 + Math.abs(i - 2) * 1.5} C${4 + s * (30 + i * 12)},${-46 + i * 3} ${4 + s * (44 + i * 13)},${-24 + i * 2} ${4 + s * (36 + i * 15)},${-12 + (i > 4 ? (i - 4) * 1 : 0)}`, 5, { phase: 1 });
  face.solid('M-8,-140 C-18,-112 -46,-104 -44,-72 C-42,-40 44,-36 50,-70 C52,-92 34,-98 22,-112', 8).pen('M-30,-60 C-24,-52 -14,-52 -10,-58', 4).pen('M18,-58 C24,-50 36,-54 38,-62', 4).pen('M34,-86 C40,-80 40,-72 36,-66', 3.5, { phase: 1 });
  // green-eyeshade, in the colour of the register
  const cap = head.add(); cap.solid('M-126,-250 C-90,-288 92,-288 128,-250 L126,-224 C84,-256 -82,-256 -124,-224 Z', 7).solid('M-140,-222 C-96,-262 98,-262 142,-222 C160,-190 128,-180 108,-190 C54,-216 -52,-216 -106,-190 C-126,-180 -158,-190 -140,-222 Z', 8);
  cap.felt('M-138,-220 C-96,-258 98,-258 140,-220 C154,-194 128,-184 108,-194 C54,-220 -52,-220 -106,-194 C-126,-184 -152,-194 -138,-220 Z', 'blue', { gap: 17, a: -28 });
  const brows = head.add(); brows.pen('M-98,-192 C-80,-212 -46,-214 -20,-196', 14).pen('M26,-196 C50,-214 86,-212 104,-192', 14);
  return { body, head, face, eyes, pupils, brows, cap, blink: blinker(pupils, lids) };
}
/** Fingers over the edge of a book. Origin: middle of the hand on the edge. side -1 left, 1 right. */
export function grip(g, side = 1) {
  for (const [i, h] of [[0, 58], [1, 68], [2, 66], [3, 54]]) { const x = side * (i * 27 - 40); g.solid(`M${x - 13},4 C${x - 15},-26 ${x + 15},-26 ${x + 13},4 L${x + 12},${h - 14} C${x + 11},${h + 4} ${x - 11},${h + 4} ${x - 12},${h - 14} Z`, 6).pen(`M${x - 6},${h - 14} C${x - 4},${h - 20} ${x + 4},${h - 20} ${x + 6},${h - 14}`, 3); }
  return g;
}

// ------------------------------------------------------------------ the register
export const ROW = 108;
const bend = (x, a) => -a * Math.sin(Math.min(1, Math.abs(x) / 800) * Math.PI * 0.86);   // a page swells between gutter and edge
const across2 = (x0, x1, y, a) => { const n = 12; return Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, y + bend(x, a)]; }); };
/** A big ledger. Origin: top of the gutter. Pages are 800 wide and 1000 high; rowY(i) gives the writing line.
 *  Returns g with .left and .right (pages, each with .lines) and .lid (the front cover). It lies open; shut() closes it and open(at, dur) opens it on camera. */
export function ledger(g, { rows = 8, first = 150, cover = 'blue' } = {}) {
  const H = 1010, right = g.add(), left = g.add(), lid = g.add(); g.rowY = i => first + i * ROW; g.left = left; g.right = right; g.lid = lid;
  for (const s of [-1, 1]) { const p = s < 0 ? left : right, top = across2(0, s * 812, 26, 52), bot = across2(s * 812, 0, H - 4, 34), shape = 'M' + [...top, ...bot].map(q => q.join(',')).join('L') + 'Z', board = `M0,-14 L${s * 872},-14 C${s * 874},300 ${s * 876},700 ${s * 872},1052 L0,1052 Z`;
    p.add(0, 0, c => c.mask(board).pen(`M0,-14 L${s * 872},-14 C${s * 874},300 ${s * 876},700 ${s * 872},1052 L0,1052`, 9).felt(`M${s * 868},-8 L${s * 868},1048 L${s * 824},1048 L${s * 824},-8 Z`, cover, { gap: 20 }).felt(`M0,1014 L${s * 868},1014 L${s * 868},1048 L0,1048 Z`, cover, { gap: 20 }));
    p.add(0, 0, c => { c.mask('M' + [...top.map(([x, y]) => [x * 1.022, y + 2]), ...bot.map(([x, y]) => [x * 1.022, y + 12])].map(q => q.join(',')).join('L') + 'Z'); for (let i = 3; i > 0; i--) c.pen([[s * (812 + i * 6), 26 + bend(812, 52) + i * 2], [s * (813 + i * 6), 500], [s * (812 + i * 6), H + i * 3 - 30]], 3).pen(across2(s * (812 + i * 6), 6, H + i * 4, 34), 3); c.solid(shape, 7); });
    p.lines = p.add(); for (let i = s < 0 ? 1 : 0; i < rows; i++) p.lines.pen(across2(s * 44, s * 776, g.rowY(i) + 18, 14), 3, { c: 'blue', phase: 1, taper: [0, 0] }); const u = s < 0 ? -262 : 548; for (const d of [0, 8]) p.lines.pen(`M${u + d},${s < 0 ? 170 : 44} L${u + d},962`, 3, { c: 'blue', phase: 1, taper: [0, 0] }); }
  g.gutter = right.add(); for (let i = 0; i < 5; i++) g.gutter.pen(`M${10 + i * 9},${60 + i * 6} C${8 + i * 8},300 ${8 + i * 8},700 ${10 + i * 9},${960 - i * 12}`, 2.6, { phase: 1 });
  // the front cover: cloth boards, a label with an apple
  const L = 'M0,-14 L872,-14 C880,-14 884,-8 884,2 L884,1036 C884,1048 880,1052 872,1052 L0,1052 Z'; lid.add(0, 0, c => c.solid(L, 10).felt('M78,-6 L874,-6 L876,1044 L78,1044 Z', cover, { gap: 34 }).felt('M4,-6 L64,-6 L64,1044 L4,1044 Z', 'ink', { gap: 24, a: 0 }).pen('M70,-12 L70,1048', 7));
  lid.add(0, 0, c => c.solid('M226,176 L728,176 L728,690 L226,690 Z', 9).pen('M248,198 L706,198 L706,668 L248,668 Z', 4)); lid.fruit = apple(lid.add(477, 450), { r: 148, c: 'blue', w: 14 });
  for (const [a, b] of [[872, 2], [872, 1036]]) { const q = b < 500 ? 1 : -1; lid.add(0, 0, c => c.solid(`M${a + 8},${b - 12 * q} L${a - 110},${b - 14 * q} L${a + 8},${b + 110 * q} Z`, 7).felt(`M${a + 4},${b - 8 * q} L${a - 98},${b - 10 * q} L${a + 4},${b + 98 * q} Z`, 'ink', { gap: 17, a: 45 * q })); }
  g.shut = () => { left.base.sx = 0; left.only(1e9); g.gutter.only(1e9); lid.only(); return g; };
  g.open = (at, dur = 0.55) => { lid.move(at, { sx: 0 }, dur * 0.46, 'power1.in'); lid.only(-1e9, at + dur * 0.46); left.only(at + dur * 0.46); left.move(at + dur * 0.46, { sx: 1 }, dur * 0.54, 'power2.out'); g.gutter.only(at + dur * 0.4); return g; }; lid.only(1e9); return g;
}
/** Handwriting nobody can read: names on a list. */
export function scrawl(g, x, y, w, { h = 40, seed = 1, pen = 'ink', wt = 5 } = {}) {
  const r = dice(seed * 31 + 7); let X = x; const words = 2 + (r() > 0.6 ? 1 : 0), W = [0.42, 0.5, 0.36].map(q => q * (0.8 + r() * 0.35)); const sum = W.slice(0, words).reduce((a, b) => a + b, 0) + 0.09 * (words - 1);
  for (let k = 0; k < words; k++) { const L = W[k] / sum * w, n = Math.max(3, Math.round(L / (h * 0.42))), st = L / n; let d = `M${X},${y - h * (0.7 + r() * 0.5)} C${X + st * 0.1},${y - h * 1.5} ${X + st * 0.9},${y - h * 1.3} ${X + st * 0.35},${y}`, cx = X + st * 0.35; // capital
    for (let i = 1; i < n; i++) { const t = r(), nx = X + st * (i + 0.35), up = t < 0.2 ? 1.25 : t < 0.35 ? 0.95 : 0.52, dn = t > 0.86 ? h * 0.62 : 0, bx = nx - st * (0.05 + r() * 0.2); d += ` C${cx + st * 0.45},${y - h * 0.05} ${bx + st * 0.1},${y - h * up * 1.05} ${bx},${y - h * up} C${bx - st * 0.32},${y - h * up * 0.8} ${nx - st * 0.2 + dn * 0.1},${y + dn} ${nx},${y + dn * 0.8}`; cx = nx; if (dn) { d += ` C${nx + st * 0.1},${y + dn * 0.4} ${nx - st * 0.1},${y - h * 0.1} ${nx + st * 0.2},${y - h * 0.1}`; cx = nx + st * 0.2; } }
    g.pen(d, wt, { phase: 1, ...(pen !== 'ink' && { c: pen }) }); X += L + 0.09 / sum * w; } return g;
}

// ------------------------------------------------------------------ Cede & Co.: a suit with nobody in it
const SUIT = 'M-66,-886 C-112,-872 -164,-862 -196,-838 C-190,-760 -176,-690 -164,-620 C-154,-540 -166,-470 -178,-392 L178,-392 C166,-470 154,-540 164,-620 C176,-690 190,-760 196,-838 C164,-862 112,-872 66,-886 Z';
/** A tall, elegant, empty suit. Origin: between the shoes. Returns { hat, badge, wave, down } : wave and down are two poses of his right arm. */
export function suit(g) {
  const legs = g.add(), arm = g.add(), torso = g.add();
  const L = 'M-160,-400 C-156,-280 -146,-150 -138,-44 L-34,-44 C-26,-150 -16,-260 -2,-338 C14,-260 26,-150 32,-44 L138,-44 C146,-150 156,-280 160,-400 Z';
  legs.solid(L, 8).hatch(L, { a: 90, gap: 21, w: 2.6, slop: 3 }).solid('M-140,-46 C-168,-34 -196,-22 -200,-2 L-40,-2 C-34,-16 -34,-32 -34,-46 Z', 7).solid('M34,-46 C34,-32 34,-16 40,-2 L200,-2 C196,-22 168,-34 140,-46 Z', 7).pen('M-196,-8 L-42,-8', 5).pen('M42,-8 L196,-8', 5);
  // his left arm hangs with a briefcase
  const s = 'M176,-850 C222,-836 236,-790 244,-730 C254,-650 262,-560 262,-470 L186,-466 C182,-540 172,-620 158,-690 Z'; arm.solid(s, 8).hatch(s, { a: 84, gap: 21, w: 2.6, slop: 3 }).solid('M190,-468 L260,-472 L260,-448 L190,-444 Z', 6).solid('M192,-444 C184,-414 190,-384 204,-372 C216,-362 240,-364 250,-376 C262,-392 264,-420 258,-446 Z', 7).pen('M214,-374 L212,-398', 4).pen('M232,-372 L232,-398', 4);
  arm.solid('M124,-352 C122,-356 126,-360 132,-360 L330,-360 C336,-360 340,-356 339,-350 L346,-192 C346,-186 342,-182 336,-182 L120,-182 C114,-182 110,-186 111,-192 Z', 8).pen('M196,-360 C196,-386 206,-392 228,-392 C250,-392 258,-386 258,-360', 8).pen('M114,-300 C190,-282 268,-282 342,-300', 6).solid('M214,-304 L242,-304 L242,-270 L214,-270 Z', 5).felt('M116,-298 C190,-280 268,-280 342,-298 L344,-190 L114,-190 Z', 'blue', { gap: 22 });
  // the hole where a neck should be
  torso.solid('M-62,-884 C-60,-912 60,-912 62,-884 C58,-862 -58,-862 -62,-884 Z', 7).hatch('M-58,-886 C-56,-908 56,-908 58,-886 C54,-868 -54,-868 -58,-886 Z', { a: 60, gap: 6, w: 3.4 }).hatch('M-58,-886 C-56,-908 56,-908 58,-886 C54,-868 -54,-868 -58,-886 Z', { a: -50, gap: 7, w: 3 });
  torso.solid(SUIT, 8.5).hatch('M-186,-830 L-100,-866 L-70,-770 L-14,-560 L-16,-396 L-172,-396 C-160,-480 -150,-540 -160,-620 Z', { a: 90, gap: 21, w: 2.6, slop: 3 }).hatch('M186,-830 L100,-866 L72,-770 L16,-560 L-6,-396 L172,-396 C160,-480 150,-540 160,-620 Z', { a: 90, gap: 21, w: 2.6, slop: 3 });
  torso.solid('M-62,-882 L0,-838 L62,-882 L84,-792 L0,-566 L-84,-792 Z', 6);
  torso.solid('M-15,-842 L15,-842 L22,-806 L-20,-806 Z', 6).solid('M-18,-806 L20,-806 L36,-640 L2,-588 L-34,-640 Z', 6).felt('M-18,-838 L18,-838 L36,-644 L2,-596 L-32,-644 Z', 'blue', { gap: 17 });
  torso.solid('M-64,-886 L-8,-842 L-52,-796 L-84,-862 Z', 6).solid('M64,-886 L8,-842 L52,-796 L84,-862 Z', 6);
  torso.solid('M-82,-866 L-128,-788 L-96,-770 L-116,-744 L2,-548 L-16,-590 Z', 7).solid('M82,-866 L128,-788 L96,-770 L116,-744 L-10,-540 L14,-590 Z', 7);
  torso.pen('M-8,-544 C-30,-500 -40,-450 -42,-394', 7).pen('M80,-700 L140,-712', 5).solid('M92,-704 L100,-742 L114,-716 L128,-744 L136,-712 Z', 5); for (const y of [-520, -462]) torso.oval(34, y, 9, 9, 5).oval(-52, y - 4, 9, 9, 5);
  const badge = g.add(58, -642, { r: 5 });
  const hat = g.add(0, -962);
  hat.solid('M-104,-20 C-112,-110 -64,-168 0,-168 C64,-168 112,-110 104,-20 C60,-2 -60,-2 -104,-20 Z', 8).felt('M-100,-22 C-108,-108 -62,-162 0,-162 C62,-162 108,-108 100,-22 C60,-6 -60,-6 -100,-22 Z', 'ink', { gap: 17, a: -32 }).solid('M-104,-46 C-60,-28 60,-28 104,-46 L104,-20 C60,-2 -60,-2 -104,-20 Z', 6).felt('M-100,-42 C-60,-26 60,-26 100,-42 L100,-24 C60,-6 -60,-6 -100,-24 Z', 'blue', { gap: 13, a: 4 });
  hat.solid('M-160,-34 C-150,-10 -80,8 0,8 C80,8 150,-10 160,-34 C168,-22 166,-6 150,2 C110,24 50,30 0,30 C-50,30 -110,24 -150,2 C-166,-6 -168,-22 -160,-34 Z', 8).felt('M-160,-28 C-150,-4 -80,12 0,12 C80,12 150,-4 160,-28 C166,-14 160,-4 150,0 C110,20 50,26 0,26 C-50,26 -110,20 -150,0 C-160,-4 -166,-14 -160,-28 Z', 'ink', { gap: 9, a: 0, w: 13, inset: 6, slop: 2 });
  // his right arm: pointing at the page, or lifting the hat
  const point = g.add(), wave = g.add();
  const p = 'M-172,-850 C-226,-840 -262,-790 -304,-742 C-340,-706 -382,-706 -424,-716 L-436,-640 C-384,-622 -318,-622 -270,-660 C-232,-690 -196,-722 -166,-760 Z'; point.solid(p, 8).hatch(p, { a: 74, gap: 21, w: 2.6, slop: 3 }).solid('M-424,-720 L-448,-724 L-460,-640 L-436,-634 Z', 6).solid('M-450,-716 C-476,-722 -500,-722 -520,-716 L-596,-704 C-612,-700 -612,-680 -596,-680 L-528,-684 C-536,-676 -534,-664 -524,-662 C-528,-652 -520,-642 -508,-644 C-494,-636 -472,-640 -458,-646 Z', 7).pen('M-526,-662 L-496,-666', 4).pen('M-510,-645 L-486,-650', 4);
  const w = 'M-170,-852 C-206,-846 -232,-826 -254,-800 C-262,-830 -254,-864 -236,-896 L-300,-930 C-336,-868 -352,-800 -340,-744 C-334,-706 -306,-694 -272,-704 C-232,-716 -198,-736 -166,-764 Z'; wave.solid(w, 8).hatch(w, { a: 70, gap: 21, w: 2.6, slop: 3 }).solid('M-306,-934 L-296,-954 L-226,-918 L-236,-896 Z', 6).solid('M-294,-954 C-300,-986 -284,-1012 -258,-1022 C-236,-1030 -204,-1030 -192,-1020 C-184,-1012 -190,-1002 -204,-1002 C-190,-998 -190,-984 -206,-982 C-194,-976 -198,-962 -212,-964 C-206,-950 -214,-930 -228,-920 Z', 7).pen('M-206,-1002 L-232,-1000', 4).pen('M-208,-982 L-234,-980', 4);
  return { legs, torso, arm, badge, hat, point, wave };
}
/** HELLO my name is: the sticker. Origin: its centre. 300 by 196. Returns the group whose .name() writes the name in it. */
export function sticker(g, { name, w = 300, h = 196 } = {}) {
  const x = w / 2, y = h / 2, R = 22, d = `M${-x + R},${-y} L${x - R},${-y} C${x - 4},${-y} ${x},${-y + 6} ${x},${-y + R} L${x},${y - R} C${x},${y - 6} ${x - 4},${y} ${x - R},${y} L${-x + R},${y} C${-x + 4},${y} ${-x},${y - 6} ${-x},${y - R} L${-x},${-y + R} C${-x},${-y + 6} ${-x + 4},${-y} ${-x + R},${-y} Z`, by = -y + h * 0.4;
  g.solid(d, 7).felt(`M${-x + 4},${-y + 4} L${x - 4},${-y + 4} L${x - 4},${by} L${-x + 4},${by} Z`, 'blue', { gap: 17, a: -4, slop: 3 }).felt(`M${-x + 4},${y - 16} L${x - 4},${y - 16} L${x - 4},${y - 5} L${-x + 4},${y - 5} Z`, 'blue', { gap: 12, a: 0, slop: 2 });
  g.write('HELLO', { x: 0, y: -y + h * 0.235, size: h * 0.235, align: 'center', pen: 'white', w: h * 0.036, track: 40, read: false }); g.write('my name is', { x: 0, y: -y + h * 0.355, size: h * 0.125, align: 'center', pen: 'white', w: h * 0.017, read: false });
  if (name) { const n = g.write(name, { x: 0, y: y - h * 0.19, size: 100, align: 'center', read: false }), k = Math.min(1, w * 0.86 / n.w); n.base.k = k; g.name = n; } return g;
}

// ------------------------------------------------------------------ you
/** The viewer, in red. Origin: between the feet; about 430 high. pose: 'hope' | 'hold' (token over the head) | 'droop'. */
export function you(g, { pose = 'hope', bust = false } = {}) {
  const body = g.add(), head = g.add(0, -268), P = pose;
  if (!bust) { body.pen('M-26,-112 C-28,-70 -30,-40 -30,-10', 9).pen('M26,-112 C28,-70 30,-40 30,-10', 9).solid('M-44,-12 C-20,-20 -8,-12 -8,0 L-50,0 Z', 5).solid('M16,-12 C40,-20 56,-12 60,0 L14,0 Z', 5); }
  const J = 'M-34,-262 C-66,-254 -76,-226 -78,-190 L-70,-104 C-30,-94 30,-94 70,-104 L78,-190 C76,-226 66,-254 34,-262 C14,-250 -14,-250 -34,-262 Z';
  if (P === 'hope') body.pen('M-66,-226 C-92,-196 -98,-160 -84,-128', 9).pen('M66,-226 C98,-206 104,-176 84,-154 C72,-144 58,-146 44,-152', 9);
  if (P === 'droop') body.pen('M-66,-226 C-90,-186 -92,-140 -86,-96', 9).pen('M66,-226 C90,-186 92,-140 86,-96', 9);
  body.solid(J, 7).felt(J, 'red', { gap: 18 }).pen('M-70,-112 C-30,-102 30,-102 70,-112', 4, { phase: 1 }).pen('M-28,-262 C-12,-244 12,-244 28,-262', 5);
  if (P === 'hold') body.pen('M-64,-232 C-104,-262 -96,-330 -64,-392', 9).pen('M64,-232 C104,-262 96,-330 64,-392', 9);
  const H = 'M-66,-60 C-70,-112 -36,-142 4,-142 C46,-142 74,-110 72,-64 C70,-18 38,6 2,6 C-36,6 -62,-18 -66,-60 Z';
  head.solid(H, 7.5); head.pen('M-66,-64 C-84,-66 -88,-40 -74,-34 C-68,-32 -62,-34 -58,-40', 6);
  const hair = 'M-66,-72 C-88,-126 -52,-168 -12,-158 C-10,-182 22,-190 24,-164 C52,-168 78,-140 68,-104 C52,-122 34,-126 14,-126 C2,-112 -22,-108 -40,-110 C-44,-96 -52,-80 -66,-72 Z'; head.solid(hair, 6).felt(hair, 'ink', { gap: 13, a: -24, slop: 3 });
  const face = head.add(); if (P === 'droop') face.pen('M6,-78 L22,-74', 5).pen('M54,-74 L68,-80', 5).pen('M20,-16 C32,-26 46,-26 56,-18', 5.5).dot(16, -60, 5).dot(54, -60, 5);
  else face.pen('M4,-86 C10,-94 20,-94 26,-88', 5).pen('M50,-90 C56,-96 64,-94 68,-88', 5).pen('M12,-22 C28,-6 48,-8 58,-24', 5.5);
  const eyes = face.add(), lids = face.add(); if (P !== 'droop') { eyes.dot(18, -64, 5.5).dot(54, -64, 5.5); lids.pen('M10,-65 C14,-59 22,-59 27,-65', 5).pen('M46,-65 C50,-59 58,-59 63,-65', 5); }
  face.solid('M36,-62 C44,-54 92,-58 90,-40 C88,-24 52,-26 40,-34', 6); return { body, head, face, blink: blinker(eyes, lids) };
}

// ------------------------------------------------------------------ apple, share, token
/** A plain garden apple. Origin: centre; r = radius. */
export function apple(g, { r = 60, c = 'blue', w } = {}) { const k = r / 60, q = w ?? 6 * k, s = d => d.replace(/-?\d+(\.\d+)?/g, n => (+n * k).toFixed(1)), d = s('M0,-34 C-18,-52 -60,-46 -60,-2 C-60,34 -34,60 -14,56 C-6,54 6,54 14,56 C34,60 60,34 60,-2 C60,-46 18,-52 0,-34 Z'); g.solid(d, q); if (c) g.felt(d, c, { gap: 17 * k + 1, inset: 5 * k }); g.pen(s('M0,-34 C-2,-48 2,-62 12,-72'), q).pen(s('M8,-52 C18,-74 40,-76 48,-70 C44,-54 26,-46 8,-52 Z'), q * 0.8); return g; }
/** One share certificate. Origin: centre. detail 0..2 for how close the camera will come. */
export function share(g, { w = 320, h = 214, detail = 2, c = 'ink', fill, wt = 6, tint = 'blue' } = {}) {
  const x = w / 2, y = h / 2, d = `M${-x},${-y} L${x},${-y} L${x},${y} L${-x},${y} Z`; g.solid(d, wt, { c }); if (fill) g.felt(d, fill, { gap: 22 });
  if (detail > 1) { const m = 15; g.pen(`M${-x + m},${-y + m} L${x - m},${-y + m} L${x - m},${y - m} L${-x + m},${y - m} Z`, 3, { c }); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.oval(a * (x - 30), b * (y - 30), 12, 12, 3, { c }).oval(a * (x - 30), b * (y - 30), 5, 5, 2.6, { c }); apple(g.add(0, -y + h * 0.36), { r: h * 0.17, c: tint, w: wt * 0.7 }); g.write('ONE SHARE', { x: 0, y: y - h * 0.2, size: h * 0.17, align: 'center', w: h * 0.024, pen: c, track: 40, read: false }); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) g.pen(`M${q * w * 0.18},${-h * 0.24 + i * h * 0.07} L${q * w * 0.36},${-h * 0.24 + i * h * 0.07}`, 2.6, { c, phase: 1 }); }
  else { apple(g.add(-w * 0.0, -h * 0.08), { r: h * 0.2, c: detail ? tint : null, w: wt * 0.75 }); if (detail) g.pen(`M${-x * 0.55},${y * 0.62} L${x * 0.55},${y * 0.62}`, wt * 0.55, { c }); } return g;
}
/** A token: a thick coin with an apple on it. Origin: centre. */
export function token(g, { r = 70, c = 'red' } = {}) {
  const t = r * 0.17, C = (x, y, q) => `M${x - q},${y} A${q},${q} 0 1 1 ${x + q},${y} A${q},${q} 0 1 1 ${x - q},${y} Z`, u = r * 0.76, v = r * 0.65;
  g.mask(C(t, t, r)).mask(C(0, 0, r)).mask(`M${u},${-v} L${u + t},${-v + t} L${-v + t},${u + t} L${-v},${u} Z`); g.pen(`M${u},${-v} L${u + t},${-v + t} A${r},${r} 0 0 1 ${-v + t},${u + t} L${-v},${u}`, 6); for (let i = 0; i < 9; i++) { const a = (-28 + i * 18) * Math.PI / 180; g.pen(`M${Math.cos(a) * r},${Math.sin(a) * r} l${t * 0.9},${t * 0.9}`, 3.4, { phase: 1 }); }
  g.add(0, 0, q => { q.solid(C(0, 0, r), 1).felt(C(0, 0, r), c, { gap: r * 0.27 }).oval(0, 0, r, r, 7).oval(0, 0, r * 0.79, r * 0.79, 3.5); }); apple(g.add(0, r * 0.03), { r: r * 0.44, c: null, w: r * 0.075 }); return g;
}

// ------------------------------------------------------------------ phone
/** A phone held in a left hand. Origin: centre of the screen. The screen is 440 by 860. Returns { screen } to draw on. */
export function phone(g, { hand = true } = {}) {
  const back = g.add(), body = g.add(), screen = g.add(), front = g.add();
  const rr = (w, h, r) => { const x = w / 2, y = h / 2; return `M${-x + r},${-y} L${x - r},${-y} C${x - r * 0.35},${-y} ${x},${-y + r * 0.35} ${x},${-y + r} L${x},${y - r} C${x},${y - r * 0.35} ${x - r * 0.35},${y} ${x - r},${y} L${-x + r},${y} C${-x + r * 0.35},${y} ${-x},${y - r * 0.35} ${-x},${y - r} L${-x},${-y + r} C${-x},${-y + r * 0.35} ${-x + r * 0.35},${-y} ${-x + r},${-y} Z`; };
  if (hand) { // palm and wrist behind, fingertips in front on the right, thumb on the left
    back.solid('M-150,250 C-250,300 -300,380 -290,480 C-282,560 -250,620 -230,720 L150,720 C170,640 230,560 262,470 C280,410 276,330 262,250 Z', 9).pen('M-236,640 C-120,668 60,668 158,636', 4, { phase: 1 }); back.solid('M-262,704 L178,694 L196,860 L-272,872 Z', 9).felt('M-262,704 L178,694 L196,860 L-272,872 Z', 'red', { gap: 24 });
  }
  body.solid(rr(506, 996, 78), 10).pen(rr(476, 966, 64), 3.5).pen('M256,-270 C266,-268 266,-262 266,-250 L266,-160 C266,-150 264,-146 256,-144', 6).pen('M-256,-300 C-266,-298 -266,-292 -266,-280 L-266,-236 C-266,-226 -264,-222 -256,-220', 6).pen('M-256,-190 C-266,-188 -266,-182 -266,-170 L-266,-116 C-266,-106 -264,-102 -256,-100', 6);
  body.pen(rr(452, 940, 54), 6); body.solid('M-58,-440 C-74,-440 -74,-412 -58,-412 L58,-412 C74,-412 74,-440 58,-440 Z', 5).felt('M-58,-438 C-70,-438 -70,-414 -58,-414 L58,-414 C70,-414 70,-438 58,-438 Z', 'ink', { gap: 9, a: 0, w: 12, inset: 4, slop: 1 });
  if (hand) { // each fingertip wraps round the edge
    for (const [y, l, q] of [[-20, 74, -4], [78, 88, -2], [176, 84, 2], [268, 66, 6]]) { const f = front.add(256, y, { r: q }); f.solid(`M34,-42 C14,-46 ${-l + 24},-44 ${-l},-30 C${-l - 18},-18 ${-l - 18},18 ${-l},30 C${-l + 24},42 14,44 34,40`, 8).pen(`M${-l + 2},-16 C${-l + 22},-18 ${-l + 24},14 ${-l + 4},16`, 4, { phase: 1 }).pen(`M-8,-34 C-14,-14 -14,14 -8,32`, 3, { phase: 1 }); }
    front.mask('M-290,470 C-306,390 -312,290 -286,200 C-272,150 -252,96 -226,70 C-200,46 -166,60 -168,96 C-170,132 -196,170 -204,220 C-214,290 -208,370 -188,430 C-176,470 -150,498 -112,520 L-250,560 Z').pen('M-287,452 C-306,380 -312,290 -286,200 C-272,150 -252,96 -226,70 C-200,46 -166,60 -168,96 C-170,132 -196,170 -204,220 C-214,290 -208,370 -188,430 C-176,470 -150,498 -116,514', 9).pen('M-222,86 C-206,74 -186,80 -188,100 C-190,118 -204,136 -212,146', 4, { phase: 1 }).pen('M-286,250 C-270,262 -252,264 -236,258', 3.5, { phase: 1 });
  }
  return { back, body, screen, front };
}

// ------------------------------------------------------------------ people in a queue
const BODY = {
  coat: 'M-20,-112 C-32,-106 -37,-62 -39,-32 L38,-32 C37,-62 31,-106 20,-112 Z', dress: 'M-13,-112 C-19,-90 -40,-52 -47,-28 L46,-28 C39,-52 19,-90 13,-112 Z',
  slim: 'M-16,-112 C-24,-102 -26,-62 -24,-34 L24,-34 C26,-62 24,-102 16,-112 Z', stout: 'M-20,-111 C-52,-98 -56,-50 -40,-32 L40,-32 C57,-50 54,-98 20,-111 Z', cape: 'M-12,-114 C-40,-96 -44,-56 -52,-40 L52,-40 C44,-56 40,-96 12,-114 Z' };
/** A small person who faces right. Origin: feet; about 175 high. seed picks everything; step 0 or 1 is the leg that is in front. */
export function person(g, seed = 1, { step = 0, tone, hat, prop, w = 4.6 } = {}) {
  const r = dice(seed * 97 + 13), pick = a => a[Math.floor(r() * a.length)], shape = pick(['coat', 'coat', 'slim', 'slim', 'dress', 'stout', 'cape']), d = BODY[shape], tall = r(-8, 14), lean = r(-3, 3);
  const top = g.add(0, 0, { r: lean }), low = g.add(), paint = tone ?? pick(['', '', 'hatch', 'hatch', 'ink', 'stripe', 'check', '', 'blue', 'hoop']), f = step ? 1 : -1;
  low.pen(`M-9,-36 L${-9 - 5 * f},-3`, w + 1).pen(`M9,-36 L${9 + 6 * f},-3`, w + 1).pen(`M${-14 - 5 * f},-1 L${2 - 5 * f},-1`, w + 2.5, { taper: [0, 0] }).pen(`M${4 + 6 * f},-1 L${20 + 6 * f},-1`, w + 2.5, { taper: [0, 0] });
  prop ??= pick(['bag', 'case', 'brolly', 'paper', 'stick', '', '', 'dog', 'balloon', 'child', '', 'arms']); hat ??= pick(['bowler', 'topper', 'beret', 'bobble', 'bun', 'bald', 'pony', 'cap', 'afro', 'crop', 'scarf', 'long', 'quiff']);
  const b = top.add(0, 0); b.solid(d, w + 0.6); if (paint === 'hatch') b.hatch(d, { a: 58, gap: 7.5, w: 2.4, slop: 2 }); if (paint === 'stripe') b.hatch(d, { a: 90, gap: 9, w: 2.4, slop: 1 }); if (paint === 'hoop') b.hatch(d, { a: 2, gap: 10, w: 3.4, slop: 1 }); if (paint === 'check') b.hatch(d, { a: 45, gap: 13, w: 2.2, slop: 1 }).hatch(d, { a: -45, gap: 13, w: 2.2, slop: 1 }); if (paint === 'ink' || paint === 'blue' || paint === 'red') b.felt(d, paint, { gap: 9, slop: 2 });
  const arm = paint === 'ink' ? 'white' : 'ink'; b.pen('M-2,-98 C-10,-84 -8,-70 10,-62', w, { c: arm });
  const h = top.add(0, -132 - tall); if (tall > 5) b.pen(`M-5,-111 L-5,${-114 - tall}`, w).pen(`M6,-111 L6,${-114 - tall}`, w);
  if (hat === 'long') h.solid('M-22,-6 C-26,-34 24,-36 22,-6 L20,-2 C10,-14 -2,-16 -8,-10 C-8,8 -10,26 -16,34 L-30,30 C-26,16 -24,4 -22,-6 Z', w).felt('M-22,-6 C-26,-34 24,-36 22,-6 L20,-2 C10,-14 -2,-16 -8,-10 C-8,8 -10,26 -16,34 L-30,30 C-26,16 -24,4 -22,-6 Z', 'ink', { gap: 7, slop: 1 });
  h.solid(pick(['M-20,-2 C-21,-24 21,-24 20,-1 C20,22 -19,22 -20,-2 Z', 'M-17,-6 C-17,-28 19,-28 18,-4 C18,24 -16,26 -17,-6 Z', 'M-22,2 C-20,-20 18,-22 21,0 C22,22 -22,24 -22,2 Z']), w + 0.4);
  h.pen(pick(['M17,-6 C30,-6 34,4 17,6', 'M17,-8 L38,3 L16,5', 'M17,-8 C38,-10 38,8 17,6', 'M17,-4 C26,-8 30,2 18,4', 'M17,-9 C28,-2 44,2 40,8 C34,12 26,8 17,6']), w); if (r() < 0.3) h.oval(9, -4, 7, 7, 2.8).pen('M2,-5 L-14,-8', 2.6).dot(10, -4, 2); else h.dot(8, -5, 2.6); if (r() < 0.7) h.pen(pick(['M8,12 C12,14 16,13 18,11', 'M8,13 L18,13', 'M8,14 C12,10 16,10 18,13']), 2.8); if (hat !== 'scarf' && hat !== 'afro' && hat !== 'long') h.pen('M-8,-3 C-14,-6 -15,4 -8,4', 2.8); if (r() < 0.22) h.pen('M20,9 C10,4 4,12 6,16', 5);
  const H = { bowler: q => q.solid('M-19,-13 C-22,-38 22,-38 19,-13 Z', w).felt('M-19,-13 C-22,-38 22,-38 19,-13 Z', 'ink', { gap: 6, slop: 1 }).pen('M-28,-13 C-14,-8 14,-8 29,-14', w + 2), topper: q => q.solid('M-17,-14 L-20,-56 L20,-56 L17,-14 Z', w).felt('M-17,-14 L-20,-56 L20,-56 L17,-14 Z', 'ink', { gap: 7, slop: 1 }).pen('M-29,-13 C-14,-9 14,-9 29,-14', w + 2), beret: q => q.solid('M-26,-12 C-34,-32 24,-34 24,-14 C10,-10 -12,-8 -26,-12 Z', w).felt('M-26,-12 C-34,-32 24,-34 24,-14 C10,-10 -12,-8 -26,-12 Z', 'blue', { gap: 7, slop: 1 }).pen('M-4,-29 L-2,-36', w), bobble: q => q.solid('M-20,-10 C-20,-40 20,-40 20,-10 Z', w).pen('M-22,-10 L22,-10', w + 3).oval(0, -39, 6, 6, w).hatch('M-20,-14 C-20,-38 20,-38 20,-14 Z', { a: 90, gap: 6, w: 2 }), bun: q => q.solid('M-20,-6 C-24,-32 22,-32 18,-12 C6,-20 -8,-18 -20,-6 Z', w).felt('M-20,-6 C-24,-32 22,-32 18,-12 C6,-20 -8,-18 -20,-6 Z', 'ink', { gap: 6, slop: 1 }).oval(-14, -31, 9, 8, w).oval(-14, -31, 4, 3, w), bald: q => q.pen('M-19,-6 C-26,-8 -24,2 -20,2', w).pen('M-4,-19 C-2,-28 4,-28 4,-24', 2.4), pony: q => q.solid('M-20,-4 C-24,-32 24,-32 19,-10 C6,-18 -8,-16 -20,-4 Z', w).felt('M-20,-4 C-24,-32 24,-32 19,-10 C6,-18 -8,-16 -20,-4 Z', 'ink', { gap: 6, slop: 1 }).pen('M-19,-16 C-38,-20 -40,4 -32,16', w + 3), cap: q => q.solid('M-21,-10 C-22,-34 20,-34 20,-12 Z', w).pen('M18,-12 L36,-9', w + 2), afro: q => q.solid('M-14,8 C-34,10 -38,-14 -28,-22 C-30,-40 -6,-46 2,-38 C18,-46 34,-30 26,-14 C18,-20 4,-20 -4,-14 C-6,-6 -10,2 -14,8 Z', w).felt('M-14,8 C-34,10 -38,-14 -28,-22 C-30,-40 -6,-46 2,-38 C18,-46 34,-30 26,-14 C18,-20 4,-20 -4,-14 C-6,-6 -10,2 -14,8 Z', 'ink', { gap: 7, slop: 1 }), crop: q => { for (let i = 0; i < 7; i++) q.pen(`M${-16 + i * 5},${-15 - Math.sin(i / 6 * 3.1) * 6} l${-3},-7`, 2.8); }, scarf: q => q.solid('M4,-24 C-26,-30 -28,14 -10,22 C-4,10 0,-6 4,-24 Z', w).hatch('M4,-24 C-26,-30 -28,14 -10,22 C-4,10 0,-6 4,-24 Z', { a: 20, gap: 6, w: 2 }), quiff: q => q.solid('M-19,-8 C-24,-26 -8,-34 4,-30 C18,-42 34,-26 20,-14 C6,-20 -8,-18 -19,-8 Z', w).hatch('M-19,-8 C-24,-26 -8,-34 4,-30 C18,-42 34,-26 20,-14 C6,-20 -8,-18 -19,-8 Z', { a: 60, gap: 5, w: 2 }) }; if (H[hat]) H[hat](h);
  const q = top.add(); if (prop === 'bag') q.solid('M4,-46 L28,-46 L30,-22 L2,-22 Z', w).pen('M8,-46 C8,-62 22,-62 24,-46', w - 1); if (prop === 'case') q.solid('M-6,-58 L30,-58 L30,-32 L-6,-32 Z', w).pen('M6,-58 L6,-65 L18,-65 L18,-58', w - 1).pen('M-6,-46 L30,-46', 2.4); if (prop === 'paper') q.solid('M4,-84 L38,-90 L40,-54 L6,-48 Z', w).pen('M10,-76 L32,-80', 2.2).pen('M10,-68 L32,-72', 2.2).pen('M11,-60 L32,-64', 2.2); if (prop === 'stick') q.pen('M14,-62 C22,-72 30,-62 26,-52 L30,-1', w); if (prop === 'brolly') q.pen('M12,-62 L20,-196', w - 0.6).solid('M-34,-178 C-22,-226 50,-232 68,-186 C58,-194 46,-194 38,-184 C28,-194 12,-192 4,-181 C-6,-190 -24,-188 -34,-178 Z', w).pen('M20,-206 L4,-182', 2.6).pen('M20,-206 L38,-185', 2.6); if (prop === 'balloon') q.pen('M10,-62 C24,-110 14,-150 26,-186', 2.4).solid('M26,-186 C4,-196 4,-238 28,-240 C54,-238 50,-194 26,-186 Z', w); if (prop === 'arms') q.pen('M2,-96 C24,-92 28,-76 6,-74', w, { c: arm }); if (prop === 'dog') low.add(44, 0, { k: 0.9 }, z => { z.pen('M-34,-60 C-20,-44 -6,-34 6,-32', 2.4).solid('M-16,-26 C-6,-32 14,-32 20,-28 L26,-40 C40,-44 48,-34 46,-28 C40,-22 32,-24 30,-20 L26,-12 L-14,-12 C-20,-16 -20,-22 -16,-26 Z', 4.4).pen('M-12,-12 L-12,-1', 4.4).pen('M-4,-12 L-4,-1', 4.4).pen('M16,-12 L16,-1', 4.4).pen('M24,-12 L24,-1', 4.4).pen('M-17,-24 C-28,-28 -26,-38 -20,-40', 4).dot(36, -35, 1.8); }); if (prop === 'child') low.add(-36, 0, { k: 0.52 }, z => person(z, seed + 501, { step: 1 - step, prop: '', w: w * 1.5 })); return { top, low, head: h };
}
/** A rope barrier post. Origin: foot. */
export function post(g, rope) { g.solid('M-16,0 C-16,-10 16,-10 16,0 Z', 4.6).pen('M0,-8 L0,-84', 6).oval(0, -92, 8, 8, 4.6); if (rope) g.pen(`M4,-80 C${rope * 0.3},-44 ${rope * 0.7},-44 ${rope - 4},-80`, 5, { c: 'blue' }); return g; }

// ------------------------------------------------------------------ America
const USA = 'M-414,-311L-370,-299L-324,-287L-261,-275L-214,-267L-166,-261L-118,-256L-64,-252L-9,-250L24,-250L28,-259L33,-247L49,-241L82,-231L95,-235L115,-230L134,-239L150,-231L181,-217L195,-211L201,-202L210,-197L221,-192L219,-187L238,-179L245,-157L252,-137L249,-122L242,-108L240,-97L248,-90L272,-107L289,-113L310,-129L307,-139L310,-148L327,-151L343,-154L348,-167L362,-188L368,-194L394,-200L424,-208L435,-222L438,-254L445,-275L462,-277L471,-273L480,-241L500,-225L486,-208L471,-195L456,-183L451,-165L452,-148L463,-138L471,-141L470,-134L453,-127L434,-117L418,-106L435,-111L419,-97L408,-93L409,-71L400,-50L390,-58L398,-46L398,-28L389,-5L389,-22L378,-32L374,-46L374,-26L383,-16L387,2L395,11L403,34L394,54L376,65L366,82L348,96L347,104L328,124L311,153L310,170L327,206L339,221L340,231L355,257L358,282L355,298L338,301L323,287L309,268L292,242L294,226L286,214L267,196L259,193L239,207L224,196L210,191L187,196L168,195L146,200L149,218L142,223L119,229L103,217L84,220L69,215L38,223L19,241L-2,252L-16,266L-18,302L-23,311L-55,297L-65,269L-84,240L-93,223L-125,212L-139,230L-167,213L-176,186L-187,175L-204,156L-239,152L-240,162L-297,154L-340,129L-368,112L-391,105L-414,102L-424,73L-432,60L-448,48L-469,36L-480,-6L-486,-43L-498,-82L-500,-117L-490,-135L-485,-175L-471,-195L-455,-236L-448,-267L-448,-301L-425,-290L-420,-268L-414,-290Z';
/** The lower 48, from public domain map data (Natural Earth). Origin: centre; 1000 wide at k 1. */
export function usa(g, { w = 7 } = {}) { const p = flatten(USA, 6)[0], q = p.map((a, i) => { const b = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length]; return [(b[0] + 2 * a[0] + c[0]) / 4, (b[1] + 2 * a[1] + c[1]) / 4]; }); q.closed = true; g.mask([q]); g.pen([q], w, { rough: 0.8 }); g.shape = USA; return g; }

// ------------------------------------------------------------------ paper
/** A sheet of paperwork, w by h, origin at its centre. curl lifts one corner. */
export function sheet(g, { w = 120, h = 90, seed = 1, wt = 5, c = 'ink', lines = 3, curl = 1, red } = {}) {
  const r = dice(seed * 17 + 5), x = w / 2, y = h / 2, j = () => r(-3, 3), q = curl * r(4, 13), d = `M${-x + j()},${-y + j()} C${-x * 0.3},${-y - q} ${x * 0.3},${-y + q * 0.6} ${x + j()},${-y + j()} L${x + j()},${y + j()} C${x * 0.3},${y + q * 0.6} ${-x * 0.3},${y - q} ${-x + j()},${y + j()} Z`; g.solid(d, wt, { c }); if (red) g.felt(d, 'red', { gap: 15 });
  const n = Math.max(1, lines); for (let i = 0; i < n; i++) { const yy = -y + h * (i + 1) / (n + 1); g.pen(`M${-x * 0.72},${yy} C${-x * 0.2},${yy - q * 0.5} ${x * 0.2},${yy + q * 0.4} ${x * (0.72 - (i === n - 1 ? 0.5 * r() : 0))},${yy}`, Math.max(2.4, wt * 0.5), { c: red ? 'white' : c, phase: 1 }); } return g;
}
/** A tall pile of paper. Origin: middle of the floor. h is the height; returns { top, at(y) } with the height reached. */
export function tower(g, { h = 1400, w = 300, seed = 4 } = {}) {
  const r = dice(seed * 53 + 1); let y = 0, x = 0, i = 0; g.layers = []; while (y < h) {
    const kind = i === 0 ? 'book' : ['sheets', 'sheets', 'bundle', 'folder', 'box', 'sheets', 'book', 'loose'][Math.floor(r() * 8)], H = { sheets: r(34, 70), bundle: r(56, 82), folder: r(16, 24), box: r(84, 104), book: r(38, 54), loose: 10 }[kind], W = w * (kind === 'box' ? 0.94 : kind === 'loose' ? r(1, 1.15) : r(0.82, 1.08)); x = x * 0.7 + r(-26, 26); const q = g.add(x, -y, { r: r(-1.6, 1.6) }), a = -W / 2, b = W / 2; g.layers.push({ y, g: q });
    if (kind === 'loose') { q.solid(`M${a},0 L${b},-4 L${b + 26},8 L${a + 30},6 Z`, 4.6); y += 5; i++; continue; }
    q.solid(`M${a},0 L${a + r(-3, 3)},${-H} L${b + r(-3, 3)},${-H} L${b},0 Z`, 6);
    if (kind === 'sheets' || kind === 'bundle') { const n = Math.floor(H / 9); for (let k = 1; k < n; k++) { const yy = -H * k / n, c = r() * W * 0.3; q.pen(`M${a + 4 + (r() < 0.4 ? c : 0)},${yy + r(-1.5, 1.5)} L${b - 4 - (r() < 0.4 ? r() * W * 0.4 : 0)},${yy + r(-1.5, 1.5)}`, 2.6, { phase: 1 }); } }
    if (kind === 'bundle') { const s = r(-20, 20); q.pen(`M${s - 5},0 L${s - 5},${-H} M${s + 5},0 L${s + 5},${-H}`, 4).pen(`M${s},${-H} C${s - 34},${-H - 26} ${s - 40},${-H - 2} ${s},${-H} C${s + 34},${-H - 26} ${s + 40},${-H - 2} ${s},${-H}`, 4); }
    if (kind === 'folder') q.pen(`M${a + 30},${-H} L${a + 40},${-H - 14} L${a + 104},${-H - 14} L${a + 114},${-H}`, 5);
    if (kind === 'box') q.pen(`M${a - 8},${-H + 24} L${b + 8},${-H + 24}`, 5).pen(`M-26,${-H + 46} C-26,${-H + 40} 26,${-H + 40} 26,${-H + 46} C26,${-H + 56} -26,${-H + 56} -26,${-H + 46}`, 5).hatch(`M${a},${-H + 24} L${a + 36},${-H + 24} L${a + 36},0 L${a},0 Z`, { a: 58, gap: 10, w: 2.6 });
    if (kind === 'book') q.pen(`M${a + 34},0 L${a + 34},${-H}`, 4).pen(`M${a + 44},0 L${a + 44},${-H}`, 3).hatch(`M${b - 60},${-H} L${b},${-H} L${b},0 L${b - 60},0 Z`, { a: 60, gap: 9, w: 2.6 }).pen(`M${a + 70},${-H * 0.5} L${b - 90},${-H * 0.5}`, 4);
    y += H; i++; } g.height = y; g.topX = x; return g;
}

// ------------------------------------------------------------------ the exchange
/** A stock exchange with six columns. Origin: middle of the pavement; about 1180 wide, 900 high. */
export function exchange(g, { name = 'NEW YORK STOCK EXCHANGE' } = {}) {
  const base = g.add(), hall = g.add(), top = g.add(), flag = g.add(0, -900);
  base.solid('M-590,0 L-590,-30 L590,-30 L590,0 Z', 7).solid('M-560,-30 L-560,-60 L560,-60 L560,-30 Z', 6).solid('M-530,-60 L-530,-90 L530,-90 L530,-60 Z', 6);
  base.solid('M-512,-90 L-512,-262 L512,-262 L512,-90 Z', 8).solid('M-536,-262 L-528,-292 L528,-292 L536,-262 Z', 7);
  for (let i = 0; i < 5; i++) { const x = -384 + i * 192, d = `M${x - 42},-92 L${x - 42},-204 C${x - 40},-240 ${x + 40},-240 ${x + 42},-204 L${x + 42},-92 Z`; base.solid(d, 6).hatch(d, { a: 58, gap: 9, w: 3 }).pen(`M${x},-94 L${x},-228`, 4); } for (let i = 0; i < 6; i++) base.pen(`M${-480 + i * 192 - 18},-240 L${-480 + i * 192 + 18},-240 M${-480 + i * 192 - 18},-190 L${-480 + i * 192 + 18},-190 M${-480 + i * 192 - 18},-140 L${-480 + i * 192 + 18},-140`, 3, { phase: 1 });
  hall.solid('M-500,-292 L-500,-640 L500,-640 L500,-292 Z', 7); for (let i = 0; i < 5; i++) { const x = -350 + i * 175 - 0, a = x - 48, b = x + 48; hall.hatch(`M${a},-630 L${b},-630 L${b},-300 L${a},-300 Z`, { a: 90, gap: 24, w: 3 }); for (const y of [-548, -466, -384]) hall.pen(`M${a},${y} L${b},${y}`, 3, { phase: 1 }); }
  for (let i = 0; i < 6; i++) { const x = -437 + i * 175, c = hall.add(x, 0); c.solid('M-40,-292 L-40,-310 L40,-310 L40,-292 Z', 5).solid('M-31,-310 C-29,-420 -27,-500 -26,-596 L26,-596 C27,-500 29,-420 31,-310 Z', 7); for (const f of [-14, -2, 10, 20]) c.pen(`M${f},-316 L${f * 0.88},-590`, f > 8 ? 4 : 2.8, { phase: 1 }); c.solid('M-28,-596 C-44,-606 -46,-622 -40,-634 L40,-634 C46,-622 44,-606 28,-596 Z', 6).pen('M-34,-618 C-26,-606 -18,-610 -20,-620 M34,-618 C26,-606 18,-610 20,-620 M0,-600 L0,-630', 3.4, { phase: 1 }); }
  top.solid('M-524,-634 L-524,-742 L524,-742 L524,-634 Z', 8).pen('M-520,-650 L520,-650', 3.5); const t = top.write(name, { x: 0, y: -672, size: 66, align: 'center', w: 7.5, track: 34, read: false }); t.base.k = Math.min(1, 940 / t.w);
  top.solid('M-556,-742 L-548,-768 L548,-768 L556,-742 Z', 7).solid('M-548,-768 L0,-902 L548,-768 Z', 8.5).pen('M-452,-782 L0,-886 L452,-782 Z', 4.5);
  for (const [x, k, s] of [[0, 0.52, 3], [-88, 0.42, 8], [88, 0.42, 20], [-176, 0.33, 12], [176, 0.33, 15], [-258, 0.24, 30], [258, 0.24, 33]]) { const q = top.add(x, -783, { k }); q.pen('M-24,0 C-30,-50 -28,-92 0,-112 C28,-92 30,-50 24,0', 7).oval(0, -132, 18, 19, 7).pen(s % 2 ? 'M-20,-84 L-58,-60 M20,-84 L58,-104' : 'M-20,-84 L-60,-40 M20,-84 L60,-40', 7).pen('M-8,-90 L-10,-4 M8,-90 L10,-4', 5); }
  flag.pen('M0,-2 L0,-176', 6).dot(0, -180, 6); const f = 'M4,-170 C40,-186 74,-150 116,-168 L116,-96 C74,-80 40,-114 4,-98 Z'; flag.solid(f, 5.5).felt('M6,-168 C24,-176 40,-170 54,-162 L54,-126 C38,-134 22,-138 6,-132 Z', 'blue', { gap: 10, slop: 1 }).pen('M58,-148 C78,-140 96,-140 114,-146 M58,-134 C78,-126 96,-126 114,-132 M6,-122 C40,-134 74,-98 114,-114', 3.4, { phase: 1 });
  return { base, hall, top, flag };
}
/** A board that hangs on two ropes. Origin: middle of the board. */
export function sign(g, lines, { w = 420, h = 220, size = 84, rope = 120, pen = 'ink', fill } = {}) { const x = w / 2, y = h / 2; if (rope) g.pen(`M${-x + 40},${-y} L0,${-y - rope} L${x - 40},${-y}`, 5).dot(0, -y - rope, 9); g.solid(`M${-x},${-y} L${x},${-y} L${x},${y} L${-x},${y} Z`, 8); if (fill) g.felt(`M${-x},${-y} L${x},${-y} L${x},${y} L${-x},${y} Z`, fill, { gap: 24 }); const L = String(lines).split('\n'); L.forEach((t, i) => { const q = g.write(t, { x: 0, y: (i - (L.length - 1) / 2) * size * 1.06 + size * 0.34, size, align: 'center', w: size * 0.12, pen, read: false }); q.base.k = Math.min(1, (w - 50) / q.w); }); return g; }

// ------------------------------------------------------------------ at sea in paper
/** A clerk rowing an in-tray. Origin: waterline. Faces right. */
export function trayBoat(g) {
  const c = g.add(-10, -34, { k: 1.5 }), oar = g.add(), tray = g.add();
  person(c, 6, { hat: 'bowler', prop: '', tone: 'stripe', w: 3.6 });
  tray.solid('M-190,-88 L170,-88 L206,-128 L226,-120 L188,24 L-168,24 L-206,-104 L-186,-116 Z', 8).pen('M-176,-62 L184,-62', 4).pen('M-160,-4 L176,-4', 4); const lab = tray.add(); lab.solid('M-62,-56 L74,-56 L74,14 L-62,14 Z', 6).write('IN', { x: 8, y: 4, size: 72, align: 'center', w: 10, read: false });
  oar.pen('M44,-140 L150,60', 10).solid('M138,44 C126,70 146,120 172,128 C190,112 182,66 160,34 Z', 6).pen('M8,-130 C24,-120 40,-130 52,-122', 7); return { clerk: c, oar, tray };
}
/** A hand going under, still holding a form. Origin: waterline. */
export function drowning(g, { sheet: form = true } = {}) {
  g.solid('M-44,70 L-40,-96 L42,-100 L50,70 Z', 8).hatch('M-44,70 L-40,-96 L42,-100 L50,70 Z', { a: 90, gap: 15, w: 3 }).solid('M-50,-96 L-46,-134 L50,-138 L52,-100 Z', 7).oval(36, -118, 5, 5, 4); if (form) sheet(g.add(56, -300, { r: 14 }), { w: 150, h: 190, seed: 4, wt: 6, lines: 6 });
  g.solid('M-38,-136 C-52,-168 -66,-190 -72,-216 C-76,-234 -54,-240 -46,-224 L-28,-190 C-34,-226 -34,-262 -26,-290 C-20,-306 2,-302 2,-284 L4,-232 C10,-262 18,-284 28,-298 C40,-310 56,-298 50,-280 C44,-262 38,-246 36,-226 C46,-244 56,-256 66,-260 C82,-264 90,-248 80,-236 C64,-214 58,-190 52,-168 C50,-154 46,-144 42,-138 Z', 8).pen('M-28,-190 C-22,-180 -16,-176 -8,-174 M4,-232 C6,-218 8,-210 14,-204 M36,-226 C36,-214 38,-206 42,-200', 4, { phase: 1 }); return g;
}

// ------------------------------------------------------------------ moving day
/** A removal van seen from the side, driving left. Origin: road, middle. Returns { body, load, wheels } ; turn the wheels with wheels.forEach(w => w.base.r = ...) or a live function. */
export function van(g, { text = 'WALL ST', sub = 'MOVERS' } = {}) {
  const load = g.add(80, -362), body = g.add(), wheels = [];
  body.solid('M-96,-362 L330,-362 L330,-66 L-96,-66 Z', 9); body.solid('M-96,-276 L-190,-276 C-222,-276 -236,-262 -248,-226 L-268,-168 L-322,-154 C-342,-148 -348,-138 -348,-118 L-348,-66 L-96,-66 Z', 9);
  body.solid('M-112,-250 L-186,-250 C-206,-250 -214,-242 -222,-220 L-238,-172 L-112,-172 Z', 6).hatch('M-112,-250 L-186,-250 C-206,-250 -214,-242 -222,-220 L-238,-172 L-112,-172 Z', { a: 58, gap: 22, w: 3 }).pen('M-108,-160 L-108,-72', 4).pen('M-146,-142 L-122,-142', 6).pen('M-262,-166 L-108,-166', 4).solid('M-346,-128 C-330,-134 -318,-126 -318,-114 C-318,-102 -332,-98 -346,-100 Z', 5).solid('M-364,-72 L-300,-72 L-300,-52 L-364,-52 Z', 6).solid('M314,-72 L346,-72 L346,-52 L314,-52 Z', 6).pen('M-78,-344 L312,-344 L312,-86 L-78,-86 Z', 3.4);
  body.solid('M-168,-206 C-160,-222 -140,-222 -134,-206 C-130,-194 -138,-182 -150,-182 C-164,-182 -172,-194 -168,-206 Z', 4.5).pen('M-168,-208 C-164,-226 -138,-228 -132,-208 L-176,-206', 5).pen('M-168,-198 L-182,-192 L-167,-189', 4.5);
  const t = body.write(text, { x: 116, y: -242, size: 112, align: 'center', w: 16, read: false }), u = body.write(sub, { x: 116, y: -160, size: 74, align: 'center', w: 9, track: 60, read: false }); t.base.k = Math.min(1, 370 / t.w); u.base.k = Math.min(1, 310 / u.w);
  for (const x of [-222, 214]) { const a = g.add(); a.mask(`M${x - 66},-60 C${x - 66},-136 ${x + 66},-136 ${x + 66},-60 Z`).pen(`M${x - 66},-64 C${x - 66},-134 ${x + 66},-134 ${x + 66},-64`, 7); const w = g.add(x, -52); w.solid('M-52,0 A52,52 0 1 1 52,0 A52,52 0 1 1 -52,0 Z', 1).felt('M-52,0 A52,52 0 1 1 52,0 A52,52 0 1 1 -52,0 Z', 'ink', { gap: 14 }).oval(0, 0, 52, 52, 8); const h = w.add(); h.solid('M-26,0 A26,26 0 1 1 26,0 A26,26 0 1 1 -26,0 Z', 5); for (let i = 0; i < 5; i++) { const q = i * 1.2566; h.pen(`M${Math.cos(q) * 5},${Math.sin(q) * 5} L${Math.cos(q) * 21},${Math.sin(q) * 21}`, 5); } wheels.push(w); }
  return { body, load, wheels };
}
/** One block of the chain: a crate seen from a little above. Origin: middle of the floor of its front face; 250 wide. Returns { lid, face }. */
export function block(g, { label, wt = 8 } = {}) {
  const w = 125, h = 210, dx = 74, dy = -62, back = g.add(), inside = g.add(), front = g.add(), lid = g.add();
  back.solid(`M${-w},${-h} L${-w + dx},${-h + dy} L${w + dx},${-h + dy} L${w},${-h} Z`, wt - 1).hatch(`M${-w + 6},${-h} L${-w + dx},${-h + dy + 4} L${w + dx - 4},${-h + dy + 4} L${w - 4},${-h} Z`, { a: 0, gap: 11, w: 3.2 });
  front.solid(`M${w},0 L${w + dx},${dy} L${w + dx},${-h + dy} L${w},${-h} Z`, wt).hatch(`M${w},0 L${w + dx},${dy} L${w + dx},${-h + dy} L${w},${-h} Z`, { a: 62, gap: 13, w: 3.2 }); front.solid(`M${-w},0 L${w},0 L${w},${-h} L${-w},${-h} Z`, wt + 1); front.pen(`M${-w + 16},-16 L${w - 16},-16 L${w - 16},${-h + 16} L${-w + 16},${-h + 16} Z`, 3.6); for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) front.dot(a * (w - 30), b ? -h + 30 : -30, 4.5);
  const face = front.add(0, -h / 2); if (label) face.write(label, { x: 0, y: 30, size: 84, align: 'center', read: false });
  lid.solid(`M${-w},${-h} L${-w + dx},${-h + dy} L${w + dx},${-h + dy} L${w},${-h} Z`, wt).pen(`M${-w + 34},${-h - 12} L${-w + dx + 14},${-h + dy + 12} L${w + dx - 34},${-h + dy + 12} L${w - 14},${-h - 12} Z`, 3.4); return { back, inside, front, face, lid };
}
/** Three chain links between two blocks. Origin: left end; spans `len`. */
export function links(g, len = 120) { const a = len / 2.45; const ring = (x, flat) => { const L = a * 0.62, H = flat ? 9 : 25; if (flat) g.add(x, 0, q => q.solid(`M${-L},${-H} L${L},${-H} C${L + 12},${-H} ${L + 12},${H} ${L},${H} L${-L},${H} C${-L - 12},${H} ${-L - 12},${-H} ${-L},${-H} Z`, 6)); else g.add(x, 0, q => { q.solid(`M${-L + 6},${-H} L${L - 6},${-H} C${L + 22},${-H} ${L + 22},${H} ${L - 6},${H} L${-L + 6},${H} C${-L - 22},${H} ${-L - 22},${-H} ${-L + 6},${-H} Z`, 7).pen(`M${-L + 12},${-H + 14} L${L - 12},${-H + 14} C${L + 2},${-H + 14} ${L + 2},${H - 14} ${L - 12},${H - 14} L${-L + 12},${H - 14} C${-L - 2},${H - 14} ${-L - 2},${-H + 14} ${-L + 12},${-H + 14} Z`, 5); }); }; ring(len * 0.1, false); ring(len * 0.9, false); ring(len * 0.5, true); return g; }
/** A tear-off calendar leaf. Origin: centre. */
export function calendar(g, { month = 'OCTOBER', day = '28', year = '2026' } = {}) { g.solid('M-150,-150 L150,-150 L150,160 L-150,160 Z', 8).felt('M-150,-150 L150,-150 L150,-74 L-150,-74 Z', 'red', { gap: 18, a: -8 }).pen('M-150,-72 L150,-72', 6).pen('M-140,168 L156,168 L156,-140', 4).pen('M-132,176 L163,176 L163,-132', 3); for (const x of [-84, 84]) g.pen(`M${x},-126 C${x - 18},-140 ${x - 18},-182 ${x},-184 C${x + 16},-182 ${x + 14},-150 ${x + 4},-140`, 7); const t = g.write(month, { x: 0, y: -90, size: 62, align: 'center', pen: 'white', w: 8, read: false }); t.base.k = Math.min(1, 250 / t.w); g.write(day, { x: 0, y: 74, size: 190, align: 'center', w: 21 }); g.write(year, { x: 0, y: 136, size: 58, align: 'center', w: 6.5, track: 60, read: false }); return g; }
/** A street name on a post. Origin: foot. */
export function streetSign(g, text = 'WALL ST', { h = 520, w = 330 } = {}) { g.solid(`M-9,0 L-9,${-h} L9,${-h} L9,0 Z`, 5).oval(0, -h - 12, 13, 13, 5); const s = g.add(0, -h + 60); const d = `M${-w * 0.22},-48 L${w * 0.78},-48 L${w * 0.78},48 L${-w * 0.22},48 Z`; s.solid(d, 8).felt(d, 'ink', { gap: 20, a: -10, slop: 3 }); const t = s.write(text, { x: w * 0.28, y: 26, size: 78, align: 'center', pen: 'white', w: 10, read: false }); t.base.k = Math.min(1, w * 0.84 / t.w); return g; }

// ------------------------------------------------------------------ tools of the trade
/** The marker itself. Origin: the tip. It lies along +x before you turn it: r: -48 holds it like a right hand. c = ink colour. */
export function marker(g, { c = 'ink', len = 560, text = 'BOARD MARKER' } = {}) {
  g.solid('M2,-5 L30,-15 L44,-15 L44,15 L30,15 L4,7 C-1,4 -1,-2 2,-5 Z', 6, {}).felt('M2,-5 L30,-15 L44,-15 L44,15 L30,15 L4,7 Z', c, { gap: 8, a: 0, w: 11, inset: 3, slop: 1 });
  g.solid('M44,-21 L96,-33 L112,-33 L112,33 L96,33 L44,21 Z', 7).pen('M62,-24 L62,24 M78,-28 L78,28', 3.4); g.solid(`M112,-41 L${len},-41 L${len},41 L112,41 Z`, 8.5).solid(`M${len},-36 C${len + 30},-36 ${len + 34},36 ${len},36 Z`, 7).felt(`M112,-37 L170,-37 L170,37 L112,37 Z`, c, { gap: 18, a: 84 }).felt(`M${len - 66},-37 L${len - 4},-37 L${len - 4},37 L${len - 66},37 Z`, c, { gap: 18, a: 84 }).pen('M172,-41 L172,41', 5).pen(`M${len - 68},-41 L${len - 68},41`, 5).pen(`M186,-26 L${len - 86},-26`, 3.4, { phase: 1 });
  const t = g.write(text, { x: (172 + len - 68) / 2, y: 17, size: 40, align: 'center', w: 4.6, track: 50, read: false }); t.base.k = Math.min(1, (len - 290) / t.w); return g;
}
/** A rubber stamp with a turned handle. Origin: middle of the rubber face. */
export function stamper(g) { g.solid('M-190,-4 L190,-4 L190,-44 L-190,-44 Z', 8).felt('M-190,-6 L190,-6 L190,-20 L-190,-20 Z', 'blue', { gap: 12, a: 0, slop: 2 }).solid('M-168,-44 C-150,-84 -66,-84 -40,-108 L40,-108 C66,-84 150,-84 168,-44 Z', 8).solid('M-30,-108 C-22,-150 -46,-176 -54,-214 C-60,-268 60,-268 54,-214 C46,-176 22,-150 30,-108 Z', 8).hatch('M4,-112 C10,-150 30,-176 38,-214 C40,-244 20,-252 4,-252 C40,-262 58,-246 52,-214 C46,-176 22,-150 28,-112 Z', { a: 60, gap: 9, w: 3 }); return g; }
/** The mark it leaves. Origin: centre. */
export function stamped(g, text, { c = 'blue', w = 560, h = 170, size = 104 } = {}) { const x = w / 2, y = h / 2; g.pen(`M${-x},${-y} L${x},${-y} L${x},${y} L${-x},${y} Z`, 11, { c, kind: 'mk' }).pen(`M${-x + 18},${-y + 18} L${x - 18},${-y + 18} L${x - 18},${y - 18} L${-x + 18},${y - 18} Z`, 4.5, { c, kind: 'mk' }); const t = g.write(text, { x: 0, y: size * 0.35, size, align: 'center', pen: c, w: size * 0.135, kind: 'mk' }); t.base.k = Math.min(1, (w - 76) / t.w); return g; }
/** A felt eraser, seen from above. Origin: centre. */
export function eraser(g) { g.solid('M-104,-46 L96,-46 C108,-46 112,-40 112,-30 L112,34 C112,44 106,50 96,50 L-104,50 C-114,50 -118,44 -118,34 L-118,-30 C-118,-40 -114,-46 -104,-46 Z', 8).felt('M-112,-42 L106,-42 L106,16 L-112,16 Z', 'blue', { gap: 20 }).pen('M-118,20 L112,20', 5).hatch('M-116,22 L110,22 L110,48 L-116,48 Z', { a: 90, gap: 9, w: 3 }); return g; }

// ------------------------------------------------------------------ a field of shares
/** Share certificates planted in rows to the horizon. Origin: middle of the front row, on the ground; the front row is 320 wide slips.
 *  Returns { rows: [group near..far], mine: the place of the middle one in front, horizon }. The middle slip of the front row is left out.
 *  With wide > w every row has a .wing with the slips beyond w, so the field can run out of frame in close shots and fold away in the map. */
export function shareField(g, { w = 3200, wide = w, depth = 800, near = 15, q = 0.795 } = {}) {
  const rows = [], r = dice(23), horizon = -depth; for (let i = near - 1; i >= 0; i--) rows[i] = g.add(0, 0);
  for (let i = 0; i < near; i++) { const s = q ** i, y = horizon + depth * s, pitch = 356 * s, row = rows[i], wing = row.wing = row.add(), off = i % 2 ? 0.5 : 0; row.base.y = 0;
    if (i > 7) { // far away a row is one line of battlements
      const X = Math.floor(w / 2 / pitch), Z = Math.floor(wide / 2 / pitch), wall = (to, a, b, back) => { const P = []; for (let j = a; j < b; j++) { const x = (j + off) * pitch, h = 214 * s; P.push([x + pitch * 0.05, y], [x + pitch * 0.05, y - h], [x + pitch * 0.93, y - h], [x + pitch * 0.93, y]); } to.mask([[...P, [b * pitch, y + 8], [a * pitch, y + 8]]]).pen([back ? P.reverse() : P], Math.max(1.4, 6.5 * s), { rough: 0.3, flow: 0 }); };
      wall(row, 0, X); wall(row, -X, 0, true); if (Z > X) { wall(wing, X, Z); wall(wing, -Z, -X, true); } continue; }
    const n = Math.ceil(wide / 2 / pitch) + 1, order = Array.from({ length: 2 * n + 1 }, (_, j) => j - n).sort((a, b) => Math.abs(a) - Math.abs(b));
    for (const j of order) { const x = (j + off) * pitch; if (Math.abs(x) > wide / 2 || (i === 0 && j === 0)) continue; const c = (Math.abs(x) > w / 2 ? wing : row).add(x + r(-8, 8) * s, y - 107 * s + r(-7, 7) * s, { k: s, r: r(-4, 4) }); if (i < 4) share(c, { detail: i < 2 ? 1 : 0, wt: 6.5 + i * 1.4, tint: 'blue' }); else { c.solid('M-160,-107 L160,-107 L160,107 L-160,107 Z', 7 + i * 1.6); if (i < 6) c.pen('M0,-34 C-60,-64 -70,30 0,34 C70,30 60,-64 0,-34 L10,-62', 6 + i * 1.6); else c.dot(0, 0, 38); } } }
  return { rows, horizon, mine: [0, horizon + depth - 107] };
}

// ------------------------------------------------------------------ a sea of paper
/** Waves made of paperwork. Origin: middle of the still water line. Each wave is a group in .waves (far to near) that rocks by itself. */
export function paperSea(g, { w = 1700, waves = 3, deep = 330, seed = 3 } = {}) {
  const r = dice(seed * 71); g.waves = []; for (let k = 0; k < waves; k++) { const v = g.add(0, k * 62 - 40), lam = 210 + k * 26, ph = k * 2.1, prof = x => Math.sin(x / lam * Math.PI + ph) * (26 + k * 6), n = Math.ceil(w / 112); v.crest = prof; const poly = []; for (let i = 0; i <= 40; i++) { const x = -w / 2 + w * i / 40; poly.push([x, prof(x) + 30]); } poly.push([w / 2, deep], [-w / 2, deep]); v.mask([poly]);
    for (let j = 0; j < (k === waves - 1 ? 3 : 2); j++) for (let i = 0; i <= n; i++) { const x = -w / 2 + (i + (j % 2) * 0.5) * (w / n), sl = Math.atan(Math.cos(x / lam * Math.PI + ph) * (26 + k * 6) * Math.PI / lam) * 180 / Math.PI; if (Math.abs(x) > w / 2 - 40) continue; sheet(v.add(x + r(-14, 14), prof(x) + j * 66 + r(-8, 8), { r: sl + r(-15, 15) }), { w: r(118, 156), h: r(84, 104), seed: k * 90 + j * 40 + i, wt: 5.4, lines: 2 + Math.floor(r() * 2) }); }
    v.live = (T, s) => { s.x += Math.sin(T * 1.25 + k * 1.9) * (16 + k * 8); s.y += Math.sin(T * 1.9 + k * 1.3) * (7 + k * 2); }; g.waves.push(v); } return g;
}

/** People queueing to the right. Origin: feet of the first in line. They shuffle. Returns the people. */
export function queue(g, n = 28, { pitch = 118, seed = 40, rope = 4 } = {}) {
  const P = []; for (let i = n - 1; i >= 0; i--) { const p = g.add(-i * pitch, 0); person(p, seed + i, { step: i % 2, prop: i === 0 ? '' : undefined }); p.live = (T, s) => { const u = Math.max(0, Math.sin((T * 0.62 + i * 0.043) * Math.PI * 2)) ** 6; s.y -= 11 * u; s.r += 2.2 * u; }; P[i] = p; }
  for (let i = Math.floor(n / rope); i >= 0; i--) post(g.add(-i * rope * pitch - pitch * 0.5, 14), i ? rope * pitch : 0); return P;
}

// ------------------------------------------------------------------ time helpers
/** Board position of a point of a group that sits directly on the board, before anything moves. */
export const on = (g, x = 0, y = 0) => { const { x: X, y: Y, k, r } = g.base, a = r * Math.PI / 180; return [X + k * (x * Math.cos(a) - y * Math.sin(a)), Y + k * (x * Math.sin(a) + y * Math.cos(a))]; };
/** Turn a group about a point that is not its origin: limb.move(t, about(px, py, 12), 0.3). */
export const about = (px, py, r) => { const a = r * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return { x: px - (px * c - py * n), y: py - (px * n + py * c), r }; };
/** A thing that jumps: stops = [[time it lands, x, y, height of the jump that ends here], ...]. It is squashed a little on landing. */
export function hops(g, stops, { spin = 0 } = {}) { g.live = (T, s) => { let i = 0; while (i < stops.length - 1 && T >= stops[i + 1][0]) i++; const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)]; if (a === b || T < a[0]) { s.x = a[1]; s.y = a[2]; } else { const w = Math.min(b[0] - a[0], b[4] || 9), u = clamp((T - (b[0] - w)) / w); s.x = lerp(a[1], b[1], u); s.y = lerp(a[2], b[2], u) - 4 * b[3] * u * (1 - u); s.r += spin * Math.sin(u * Math.PI); } const q = T - a[0]; if (i && q < 0.16) s.sx *= 1 + 0.16 * Math.sin(q / 0.16 * Math.PI); }; return g; }
/** The marker in your hand: comes in, follows the writing, leaves. jobs: [{ on: group, from, to, c: 'ink', angle, wait: [x, y], taps: [times], far: { size, angle }, sound }].
 *  Its size on screen stays the same whatever the camera does. With wait it stays to the end, hovering over that board point.
 *  Where the pen is seen it is also heard, softly, for as long as it writes: sound is its level in dB (per job too), false for none. */
export function inHand(b, jobs, { size = 0.92, angle = 40, sound = 0 } = {}) {
  const by = {}; for (const j of jobs) { j.from ??= j.on.t0; j.to ??= j.on.t1; (by[j.c || 'ink'] ||= []).push(j); const db = j.sound ?? sound, t0 = Math.max(0, j.from), n = Math.max(1, Math.round((j.to - t0) / 0.44)); if (db !== false) for (let i = 0; i < n; i++) b.sfx(t0 + i * (j.to - t0) / n, 'marker', { gain: db - 2 * noise(i, t0), rate: 0.94 + 0.12 * noise(t0, i) }); }
  for (const [c, L] of Object.entries(by)) { L.sort((p, q) => p.from - q.from); const g = b.over(new Group(b)), S = 'M2,-5 L44,-20 L96,-33 L112,-42 L560,-42 C594,-36 594,36 560,42 L112,42 L96,33 L44,20 L4,7 Z'; g.add(20, 26).mask(S, { c: 'ink', alpha: 0.09 }); marker(g.add(), { c });
    const tip = (j, T) => { const q = j.on.tip(clamp(T, j.from, j.to)); return q ? [q.p[0], q.p[1], q.lift] : [0, 0, 0]; }, IN = 0.26, OUT = 0.24, GLIDE = 0.75, soft = u => u * u * (3 - 2 * u);
    g.live = (T, s) => { const cam = b.camera(T), z = cam.z; let i = -1; for (let k = 0; k < L.length; k++) if (T >= L[k].from) i = k; const j = L[i], n = L[i + 1]; let p = null, off = 0;
      if (j && T <= j.to) p = tip(j, T); else if (j && j.wait) { const a = tip(j, j.to), u = soft(clamp((T - j.to) / 0.4)); let tap = 0; for (const t of j.taps || []) tap = Math.max(tap, 1 - Math.abs(T - t) / 0.075); p = [lerp(a[0], j.wait[0], u), lerp(a[1], j.wait[1], u) + (-10 + 4 * Math.sin(T * 2.1)) / z * u * (1 - tap), 0]; }
      else if (j && n && n.from - j.to < GLIDE) { const a = tip(j, j.to), e = tip(n, n.from), u = soft(clamp((T - j.to) / (n.from - j.to))); p = [lerp(a[0], e[0], u), lerp(a[1], e[1], u), Math.sin(u * Math.PI)]; }
      else if (j && T < j.to + OUT) { p = tip(j, j.to); off = ((T - j.to) / OUT) ** 2; } else if (n && T > n.from - IN) { p = tip(n, n.from); off = (1 - (T - n.from + IN) / IN) ** 2; }
      if (!p) { s.a = 0; return; } s.x = p[0] + (700 * off + 5 * p[2]) / z; s.y = p[1] + (760 * off - 16 * p[2]) / z; const F = j && j.far && T > j.to ? 1 - soft(clamp((z - 0.5) / 1.5)) : 0; s.k = size * lerp(1, j?.far?.size ?? 1, F) / z; const A = q => lerp(q.angle ?? angle, q.far?.angle ?? 0, q.far ? F : 0), turn = j && n && T > j.to && n.from - j.to < GLIDE ? lerp(A(j), A(n), clamp((T - j.to) / (n.from - j.to))) : A(j && T < j.to + OUT || !n ? j : j && j.wait ? j : n), up = Math.sin(turn * Math.PI / 180); if (off) s.y = p[1] + (Math.sign(up) * 760 * off - 16 * p[2]) / z; s.r = turn - cam.r + wobble(T * 1.3, 5) * 2.4; }; }
}
/** The eraser, following the rub() of a group. */
export function eraserFor(b, g, { size = 0.9 } = {}) { const e = b.over(new Group(b)); eraser(e.add()); const E = g.eraser; e.live = (T, s) => { const z = b.camera(T).z, u = Math.min(clamp((T - E.t0 + 0.2) / 0.2), clamp((E.t1 + 0.22 - T) / 0.22)); if (u <= 0) { s.a = 0; return; } const [x, y] = g.world(T, ...E.s.tip(T)), off = (1 - u) ** 2; s.x = x + 60 / z + 620 * off / z; s.y = y + 26 / z + 560 * off / z; s.k = size / z; s.r = 8; }; return e; }
/** A board on a stick, to be held up. Origin: where the hand grips the stick; the board is 440 by 210 above it. */
export function placard(g, text, { pen = 'ink', w = 440, h = 210 } = {}) { const y = -h / 2 - 66; g.solid('M-9,70 L-8,-80 L8,-80 L9,70 Z', 5); const c = g.add(0, y); c.solid(`M${-w / 2},${-h / 2} L${w / 2},${-h / 2} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`, 9); const t = c.write(text, { x: 0, y: h * 0.24, size: h * 0.72, align: 'center', pen, w: h * 0.1 }); t.base.k = Math.min(1, (w - 60) / t.w); return g; }
/** Loose sheets drifting down. Origin: where they start; they are in the air between two times. */
export function flutter(g, from, to, { n = 7, w = 700, fall = 520, seed = 5 } = {}) { const r = dice(seed * 37); for (let i = 0; i < n; i++) { const q = g.add(), x = r(-w / 2, w / 2), t0 = from + r(-0.5, 0.5) * (to - from) * 0.5, v = r(0.75, 1.25), ph = r(0, 6), tilt = r(-30, 30); sheet(q, { seed: seed * 10 + i, w: r(110, 150), h: r(80, 104), wt: 5 }); q.only(from, to); q.live = (T, s) => { const u = T - t0; s.x = x + Math.sin(u * 3.1 + ph) * 46; s.y = u * fall * v - 160; s.r = tilt + Math.sin(u * 3.1 + ph + 0.9) * 24; }; } return g; }
