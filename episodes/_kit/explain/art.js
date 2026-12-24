// Drawings for the test bench only: a bank from the street, and the same bank in section. Same crop, same scale.
import { svg, col, figure } from 'kit';

const m = (a, b, p) => `color-mix(in oklab, ${col(a)} ${p}%, ${col(b)})`;
const kit = g => ({
  r: (x, y, w, h, f, o = {}) => { const e = svg('rect', { x, y, width: w, height: h, ...o }, g); e.style.fill = f; return e; },
  p: (d, f, o = {}) => { const e = svg('path', { d, ...o }, g); e.style.fill = f; if (o.stroke) e.style.stroke = col(o.stroke); return e; },
  l: (d, w = 4, c = 'ink') => { const e = svg('path', { d, fill: 'none', 'stroke-width': w }, g); e.style.stroke = col(c); return e; } });
const sky = m('accent-2', 'bg', 9), stone = m('ink', 'bg', 9), stone2 = m('ink', 'bg', 17), dark = m('ink', 'bg', 88), soil = m('ink', 'bg', 30);

export function facade(s, parent, w, h) {
  const g = svg('svg', { width: w, height: h, viewBox: '0 0 1050 790' }, parent), { r, p, l } = kit(g);
  r(0, 0, 1050, 600, sky); r(0, 600, 1050, 190, soil); r(0, 600, 1050, 16, m('ink', 'bg', 55));
  r(90, 130, 870, 440, stone); p('M56,132L525,18L994,132Z', stone2); l('M56,132L525,18L994,132Z', 5); p('M170,116L525,44L880,116Z', stone);
  r(76, 130, 898, 70, 'var(--bg)'); l('M76,130H974V200H76Z', 5); const t = svg('text', { x: 525, y: 184, 'text-anchor': 'middle', 'font-size': 56, 'font-weight': 800, 'letter-spacing': 14 }, g); t.textContent = 'MERIDIAN BANK'; t.style.fontFamily = 'var(--f-display)';
  for (const x of [186, 322, 652, 788]) { r(x, 262, 76, 230, dark); r(x + 34, 262, 8, 230, stone); r(x, 372, 76, 8, stone); }
  r(452, 292, 146, 278, dark); r(521, 292, 8, 278, stone); r(452, 292, 146, 8, stone); for (const x of [506, 536]) r(x, 420, 8, 46, 'var(--accent)');
  for (const x of [104, 262, 398, 598, 728, 890]) { const c = Math.min(x, 890); r(c, 222, 52, 330, 'var(--bg)'); for (const k of [14, 26, 38]) l(`M${c + k},226V548`, 3, 'line'); l(`M${c},222V552M${c + 52},222V552`, 4); r(c - 8, 200, 68, 24, 'var(--bg)'); l(`M${c - 8},200H${c + 60}V224H${c - 8}Z`, 4); r(c - 8, 548, 68, 22, 'var(--bg)'); l(`M${c - 8},548H${c + 60}V570H${c - 8}Z`, 4); }
  for (const [i, a] of [[0, 60], [1, 40], [2, 20]].entries()) { r(a[1] + 0, 570 + i * 10, 1050 - 2 * a[1], 11, 'var(--bg)'); l(`M${a[1]},${570 + i * 10}H${1050 - a[1]}`, 3); }
  return g;
}

export function rooms(s, parent, w, h) {
  const g = svg('svg', { width: w, height: h, viewBox: '0 0 1050 790' }, parent), { r, p, l } = kit(g);
  r(0, 0, 1050, 600, sky); r(0, 600, 1050, 190, soil); p('M56,132L525,18L994,132Z', dark); p('M150,118L525,40L900,118Z', m('c4', 'bg', 16));
  r(76, 130, 898, 484, dark); r(108, 146, 834, 178, m('c1', 'bg', 12)); r(108, 344, 834, 256, m('c4', 'bg', 14)); r(76, 600, 898, 190, dark); r(108, 620, 834, 150, m('c3', 'bg', 18));
  // upstairs: a cabinet, and somebody who checks
  r(150, 196, 120, 128, m('ink', 'bg', 40)); for (const y of [204, 246, 288]) r(158, y, 104, 34, m('ink', 'bg', 22));
  // basement: shelves of binders and one open book
  for (let i = 0; i < 26; i++) r(130 + i * 19, 652 - (i % 5 === 2 ? 6 : 0), 15, 104 + (i % 5 === 2 ? 6 : 0), i % 7 === 3 ? 'var(--accent)' : m('c3', 'ink', 40 + (i * 17) % 40)); r(122, 756, 510, 10, 'var(--ink)');
  p('M860,700Q900,684 940,700V646Q900,630 860,646Q820,630 780,646V700Q820,684 860,700Z', 'var(--bg)', { stroke: 'ink', 'stroke-width': 5 }); l('M860,646V700', 4); for (const k of [0, 1, 2]) l(`M794,${656 + k * 12}Q820,${648 + k * 12} 848,${656 + k * 12}M872,${656 + k * 12}Q900,${648 + k * 12} 926,${656 + k * 12}`, 3, 'ink-3'); p('M836,770L852,704H868L884,770Z', 'var(--ink)');
  const k = w / 1050, who = (id, x, y, size, o) => figure(s, { id, parent, x: x * k, y: y * k, size: size * k, ...o });      // people are placed in pixels, so they shrink with the room
  who('checker', 560, 324, 0.31, { role: 'worker', color: 'c1', hair: 'bun', skin: 4, body: 'slim', desk: true }); who('client', 330, 600, 0.43, { role: 'person', color: 'c3', hair: 'long', skin: 1, body: 'pear', wear: 'dress' });
  who('teller', 690, 600, 0.44, { role: 'clerk', color: 'c2', hair: 'crop', skin: 2, face: 'left', mood: 'pleased' }); const g2 = svg('svg', { width: w, height: h, viewBox: '0 0 1050 790', style: 'position:absolute;left:0;top:0' }, parent), f = kit(g2); f.r(480, 498, 330, 102, m('c4', 'ink', 62)); f.r(466, 484, 358, 18, 'var(--ink)');
  return g;
}

/** The same eight bars twice: as the tool draws them, and with one message. Bars, scale and crop are identical. */
export function bars(s, parent, w, h, clean) {
  const few = w < 1200 && h > 600 ? 3 : 0, W = few ? 960 : 1600, cut = v => v.slice(few), D = cut([42, 51, 47, 63, 58, 71, 98, 64]), M = cut(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']), C = cut(['#4472c4', '#ed7d31', '#70ad47', '#ffc000', '#5b9bd5', '#c00000', '#7030a0', '#00a3a3']), top = 6 - few;      // a tall frame has room for five months
  const g = svg('svg', { width: w, height: h, viewBox: `0 0 ${W} 740`, style: 'background:var(--bg)' }, parent), { r, l } = kit(g), step = (W - 180) / D.length, Y = v => 590 - v * (few ? 3.9 : 4.3), X = i => 120 + (i + 0.5) * step - 52;
  const tx = (x, y, z, size, a = 'middle', c = 'ink', b = 500) => { const e = svg('text', { x, y, 'text-anchor': a, 'font-size': size, 'font-weight': b }, g); e.style.fill = col(c); e.textContent = z; return e; };
  if (!clean) { r(120, 130, W - 180, 460, '#ececec'); for (let v = 0; v <= 100; v += 20) { l(`M120,${Y(v)}H${W - 60}`, 4, '#a8a8a8'); tx(104, Y(v) + 13, v, 38, 'end'); } for (let i = 0; i <= D.length; i++) l(`M${120 + i * step},130V590`, 3, '#bdbdbd'); tx(120, 78, 'Monthly sales by month (units) v3', 46, 'start', 'ink', 600); }
  else { tx(120, 84, 'July sold the most', 72, 'start', 'ink', 760); l(`M120,590H${W - 60}`, 5); }
  D.forEach((v, i) => { const e = r(X(i), Y(v), 104, 590 - Y(v), clean ? (i === top ? 'var(--accent)' : m('ink', 'bg', 24)) : C[i]); if (!clean) { e.style.stroke = '#333'; e.style.strokeWidth = 4; tx(X(i) + 52, Y(v) - 14, v, 38); } tx(X(i) + 52, 640, M[i], 42, 'middle', clean && i !== top ? 'ink-2' : 'ink', clean && i === top ? 760 : 500); if (!clean) { r(X(i) - 8, 676, 30, 30, C[i]); tx(X(i) + 34, 704, M[i], 38, 'start'); } }); if (clean) tx(X(top) + 52, Y(98) - 18, 98, 66, 'middle', 'ink', 760); return g;
}
