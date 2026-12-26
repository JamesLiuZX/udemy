// The bus, from outside and from inside, and the stop where it waits. Explained in the head of wire.js.
import { lerp } from 'kit';
import { K, put, chain, back } from './wire.js';
import { turn } from './people.js';
const { sin, cos, PI, max, min, abs, round } = Math;
const at = (x, y, f = '') => `${x.toFixed(1)},${y.toFixed(1)}${f}`;
/** A wheel is a loop in the road: x its middle, r its size, a how far it has turned (radians). The line comes and goes along the ground. */
export const wheel = (x, r = 40, a = 0) => { const o = [at(x - 6, 0)]; for (let i = 0; i <= 14; i++) { const q = PI / 2 - i / 14 * 2 * PI; o.push(at(x + r * cos(q), -r + r * sin(q), i > 9 ? '^12' : '')); } o.push(at(x + 10, -1, '^10')); return o.join(' '); };
/** The bus on its road, driving to the right. Origin: the ground under its middle; about 520 long and 300 high at k 1. heads: how many people sit in it (0 to 8). rock: degrees. door: 0 shut to 1 open. */
export function bus(x, y, k = 1, { heads = 0, rock = 0, bounce = 0, turnW = 0, door = 0, road = true, flip } = {}) {
  const wins = 5, x0 = -222, ww = 62, gap = 14, top = -232, low = -148; let m = [], seat = 0; const order = [3, 1, 4, 0, 2, 3, 1, 4];
  const inWin = Array.from({ length: wins }, () => 0); for (let i = 0; i < heads; i++) inWin[order[i]]++;
  // the row of windows, from the front to the back: one line that goes up and down; heads are loops in its lower edge
  for (let i = wins - 1; i >= 0; i--) { const a = x0 + i * (ww + gap), b = a + ww, n = inWin[i]; m.push(at(b, low, '!7'), at(b, top, '!9'), at(a, top, '!9'), at(a, low, '!7')); if (n) { m.pop(); m.push(at(a, low - 2, '!5')); } }
  const headsLine = []; for (let i = 0; i < wins; i++) { const a = x0 + i * (ww + gap); headsLine.push(at(a - 8, low + 14)); for (let j = 0; j < inWin[i]; j++) { const hx = a + (inWin[i] === 1 ? 32 : 17 + j * 30); headsLine.push(at(hx - 7, low + 12), at(hx - 13, low - 16), at(hx, low - 32), at(hx + 12, low - 18), at(hx + 7, low + 12)); } }
  const body = chain('196,-64!10 -236,-60!18', '-262,-90 -258,-130!12', headsLine.join(' '), at(x0 + wins * (ww + gap) + 6, low + 10, '!7'), m.join(' '), `-250,-150 -254,-226 -226,-262!26`, `-40,-270 -26,-270@8 10,-270 150,-262!30 178,-206 190,-160!16`, '268,-146!18 284,-104 288,-84@13 292,-60!8');
  const b = turn(body, rock, 0, -60).map(p => ({ ...p, y: p.y + bounce })); return put(chain(road ? '-420,0' : '', wheel(-150, 42, turnW), wheel(196, 42, turnW), '236,-8 214,-52!8', b, '300,-30 306,-4!8', road ? '420,0' : ''), x, y, k, { flip });
}
/** The stop: a pole with a clock on its arm, and a flag to hang things on. Comes from the ground at the left, leaves along the ground at the right. time: [hour, minute]. */
export const hands = (h, m) => [(h % 12 + m / 60) / 12 * 2 * PI - PI / 2, m / 60 * 2 * PI - PI / 2];
const rr = (x, y, w, h, r = 46) => { const o = []; for (const [cx, cy, a] of [[x + w - r, y + r, -PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, PI / 2], [x + r, y + r, PI]]) for (let i = 0; i <= 6; i++) o.push([cx + r * cos(a + i / 6 * PI / 2), cy + r * sin(a + i / 6 * PI / 2)]); return o; };
/** The windows of the bus from inside, as outlines: n of them, each w x h, `gap` apart. */
export const panes = ({ x = 60, y = 176, w = 540, h = 420, gap = 90, n = 3 } = {}) => Array.from({ length: n }, (_, i) => rr(x + i * (w + gap), y, w, h));
/** The line that goes round them: it comes in from the left along the wall and leaves to the right. */
export const frames = ({ x = 60, y = 176, w = 540, h = 420, gap = 90, n = 3 } = {}, from = -40, to = 1960) => chain(`${from},${y + h - 60}`, ...Array.from({ length: n }, (_, i) => { const a = x + i * (w + gap); return `${a},${y + h - 60}^4 ${a},${y}!46 ${a + w},${y}!46 ${a + w},${y + h}!46 ${a + 8},${y + h}!46 ${a - 2},${y + h - 90}!20^16 ${a + 20},${y + h - 62}!16^20 ${a + w},${y + h - 62}^20`; }), `${to},${y + h - 60}`);
/** The rail under the roof with its straps. swing: degrees. */
export const rail = (y = 96, xs = [330, 960, 1590], swing = 0, from = -40, to = 1960) => chain(`${from},${y}`, ...xs.map((x, i) => put(put('-12,0!6 -4,58!5 -30,74!10 -22,120!12 22,120!12 30,74!10 4,58!5 12,-2!6', 0, 0, 1, { rot: typeof swing === 'number' ? swing : swing[i] ?? 0, z: 34 }), x, y)), `${to},${y}`);
/** What goes by outside: a street of small things on one line, as long as you like. kind: 'town', 'tents', 'sea'. */
export const THINGS = { house: '0,0 0,-120!8 70,-190!8 140,-120!8 140,0!6 90,0!6 90,-60!6 60,-60!6 60,0!6', tree: '0,0 0,-60 -50,-90 -46,-150 0,-180 50,-150 52,-92 10,-62 10,0!6', lamp: '0,0 0,-190 20,-216 44,-200 40,-180!5 60,-180!5 56,-200 20,-226 -10,-190 -8,0!6', tent: '0,0 30,-10 130,-150!7 124,-182 160,-172 130,-156 236,-10 170,0!7 130,-90!7 96,0!7', bush: '0,0 10,-40 50,-52 80,-30 120,-50 140,0!6', post: '0,0 0,-90 -20,-92@8 0,-94 8,-90 8,0!5', church: '0,0 0,-150!6 40,-250!5 80,-150!6 80,-110!6 190,-110!6 190,0!6',
  museum: '0,0 0,-14!4 24,-14!4 24,-28!4 48,-28!4 48,-150!5 24,-150!5 24,-164!5 190,-236!8 356,-164!5 356,-150!5 332,-150!5 332,-28!4 300,-28!4 300,-150!4 268,-150!4 268,-28!4 206,-28!4 206,-150!4 174,-150!4 174,-28!4 112,-28!4 112,-150!4 80,-150!4 80,-28!4 356,-24!4 356,-12!4 380,-12!4 380,0!5',
  shop: '0,0 0,-150!5 -16,-120!4 16,-120!4 24,-140!4 34,-120!4 62,-120!4 70,-140!4 80,-120!4 108,-120!4 116,-140!4 126,-120!4 158,-120!4 142,-150!4 142,-210!5 0,-210!5 0,-156!5 142,-154!5 142,0!6 104,0!6 104,-86!6 72,-86!6 72,0!6',
  school: '0,0 0,-110!6 90,-150!6 90,-210!5 116,-250!5 142,-210!5 142,-176@9 90,-176!4 142,-160!4 232,-110!6 232,0!6 134,0!6 134,-64!6 98,-64!6 98,0!6',
  hotel: '0,0 0,-280!6 150,-280!6 150,-240!5 22,-240!5 22,-214!5 128,-214!5 128,-180!5 22,-180!5 22,-154!5 128,-154!5 128,-120!5 22,-120!5 22,-96!5 150,-96!5 150,0!5 96,0!5 96,-66!5 54,-66!5 54,0!5',
  depot: '0,0 0,-170!8 60,-226 170,-250 280,-226 340,-170!8 340,0!5 300,0!5 300,-140!10 40,-140!10 40,-6!5 300,-6!5',
  boat: '0,0 -20,-46!6 60,-40!5 60,-210!4 130,-70!5 60,-64!5 60,-40!5 150,-46!6 124,0!8' };
export const street = (list, y = 0, gap = 90) => { let x = 0; const o = [`-900,${y}`]; for (const n of list) { const k = put(THINGS[n], x, y); o.push(k); x += max(...K(THINGS[n]).map(p => p.x)) + gap + ((n.length * 37) % 60); } o.push(`${x + 1600},${y}`); return { line: chain(...o), length: x }; };
