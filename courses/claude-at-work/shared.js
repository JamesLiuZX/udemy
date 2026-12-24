// Drawings that return in many lectures of "Claude at Work", so that they look the same in every one.
//
//   import * as C from '../../shared.js';        // from courses/claude-at-work/lectures/<lecture>/scenes.js
//
// All of them stand on the board of kit/lesson.js. "Origin" is the point that b.add(x, y) puts on the wall. Sizes are for k 1.
// Lectures 1.1 to 1.3 and the promo were drawn before this file existed and hold their own copies.
import * as O from 'kit/looks/marker-office.js';

/** The two label texts of the course: what is invented, and what ran in our own test. */
export const MADE = 'Tolliver Tents, an invented company', RUN = 'Claude Sonnet, 23 Dec 2026';
export const RED = '#e0674d', BLUE = '#6d9be0', YELLOW = '#ffe45c';
export const rect = (w, h, x = 0, y = 0) => `M${x - w / 2},${y - h / 2} L${x + w / 2 + 2},${y - h / 2 + 2} L${x + w / 2},${y + h / 2} L${x - w / 2 - 2},${y + h / 2 - 1} Z`;
export const safe = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Files of a lecture: const { text, json } = C.files(import.meta.url); const NOTES = await text('notes.txt'); */
export const files = base => { const get = f => fetch(new URL('./assets/' + f, base)).then(r => { if (!r.ok) throw new Error(f + ' is missing'); return r; }); return { text: async f => (await (await get(f)).text()).trimEnd(), json: async f => (await get(f)).json() }; };

// ------------------------------------------------------------------ the brief, the card of this course
export const LINES = [['Who reads it,', 'and what they decide'], ['What it may use,', 'and what stays out'], ['How long,', 'and what must not get lost'], ['Where it says so,', "and what it isn't sure of"]];
/** The brief: 860 by 640, origin in the middle. It comes in parts, so that a lecture can fill it line by line. A part exists from the moment you ask for it.
 *    const card = C.brief(b, 5000, 540, { k: 1.4 }); card.base.draw(T('brief'), 0.6); card.row(0).draw(T('brief', '#one'), 0.6); card.lit(0).draw(T('brief', '#one'), 0.3);
 *  base: paper, title, four numbers and four thin lines. row(i): the words of line i. half(i, 0 or 1): only its first or second half (then do not ask for row(i)).
 *  lit(i): a yellow stroke behind line i, under the words. small: pen strokes instead of words, for a card that stands small in a corner. */
export function brief(b, x, y, { k = 1, r = 0, z = 2, title = 'The brief', small = false } = {}) {
  const at = (dz = 0) => b.add(x, y, { k, r, z: z + dz }), Y = i => -132 + i * 122, base = at(), made = new Map(), once = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
  base.solid(rect(860, 640), 9); if (!small) base.write(title, { x: -384, y: -218, size: 76 }); else base.pen('M-380,-232 L-60,-234', 22);
  for (let i = 0; i < 4; i++) { if (!small) base.write(String(i + 1), { x: -356, y: Y(i) + 32, size: 92, align: 'center', pen: 'red' }); else base.dot(-356, Y(i), 20, 'red'); base.pen(`M-300,${Y(i) + 46} L384,${Y(i) + 45}`, 4, { c: 'grey' }); }
  const words = (g, i, h) => { if (small) return g.pen(h === 1 ? `M40,${Y(i)} L${330 - i * 24},${Y(i) - 1}` : h === 0 ? `M-296,${Y(i)} L-10,${Y(i) - 1}` : `M-296,${Y(i)} L${330 - i * 24},${Y(i) - 1}`, 18); if (h !== 1) g.write(LINES[i][0], { x: -300, y: Y(i) - 12, size: 58 }); if (h !== 0) g.write(LINES[i][1], { x: -300, y: Y(i) + 36, size: 44, face: 'note', pen: 'blue' }); return g; };
  return { base, x, k, y: i => y + Y(i) * k, row: i => once('r' + i, () => words(at(0.2), i)), half: (i, h) => once('h' + i + h, () => words(at(0.2), i, h)), lit: i => once('l' + i, () => at(0.1).highlight(-296, Y(i) + 4, 366, { w: 92 })) };
}

// ------------------------------------------------------------------ an answer, seen as a sheet of paper
const LEN = [330, 300, 350, 310, 340, 280, 350, 320, 240];
/** A sheet with a list: 620 by 820, origin in the middle. rows: how many lines; hole: the index of a line that is missing; at(i): its height. */
export function sheet(g, { rows = 9, hole = -1, w = 620, h = 820, top = -262, step = 62 } = {}) { g.solid(rect(w, h), 9); g.pen(`M${-w / 2 + 70},${top - 78} L${-w / 2 + 350},${top - 80}`, 20); for (let i = 0; i < rows; i++) { if (i === hole) continue; const y = top + i * step; g.dot(-w / 2 + 78, y, 8).pen(`M${-w / 2 + 110},${y} L${-w / 2 + 110 + LEN[i % 9]},${y - 1}`, 10); } return g; }
sheet.at = (i, top = -262, step = 62) => top + i * step;
/** Two quotation marks with space between them. w: half the width between the outer strokes. */
export function quotes(g, w = 84, k = 1, c = 'red') { for (const [s, x] of [[1, -w], [1, -w + 30 * k], [-1, w - 30 * k], [-1, w]]) g.pen(`M${x + s * 9 * k},${-26 * k} C${x - s * 8 * k},${-18 * k} ${x - s * 10 * k},${-4 * k} ${x - s * 2 * k},${8 * k}`, 9 * k, { c }).dot(x - s * k, 6 * k, 9 * k, c); return g; }

// ------------------------------------------------------------------ counting: one small square for every answer
/** n squares, per row `per`. Origin: middle of the first square. on(i) decides which are filled, with which colour ('blue' right, 'red' wrong, or none).
 *    const q = C.squares(b, 4000, 400, 40, { per: 20, on: i => i < 35 ? 'blue' : null }); q.frames.draw(t, 1); q.blue.draw(t + 1, 0.6); q.red.draw(...)  */
export function squares(b, x, y, n, { per = 10, size = 60, gap = 16, on = () => null, z = 1 } = {}) {
  const p = size + gap, at = i => [(i % per) * p, Math.floor(i / per) * p], sq = (g, i, o) => { const [cx, cy] = at(i); g.solid(rect(size, size, cx, cy), Math.max(4, size / 11), o); };
  const frames = b.add(x, y, { z }), blue = b.add(x, y, { z: z + 0.1 }), red = b.add(x, y, { z: z + 0.1 }); for (let i = 0; i < n; i++) { sq(frames, i); const c = on(i); if (c) sq(c === 'red' ? red : blue, i, { fill: c === 'red' ? RED : BLUE }); }
  return { frames, blue, red, pos: i => [x + at(i)[0], y + at(i)[1]], w: per * p - gap, h: Math.ceil(n / per) * p - gap };
}

// ------------------------------------------------------------------ the end of every lecture
/** "Your turn", in the same hand and size in every lecture. The harder task gets C.harder at the same place. Give both an end with .only(from, to). */
export const yourTurn = (b, x, y, at) => b.write('Your turn', { x, y, size: 170, pen: 'red' }).draw(at, 0.4);
export const harder = (b, x, y, at) => b.write('The harder one', { x, y, size: 170, pen: 'red' }).draw(at, 0.45);
/** A folder of Tolliver Tents with the ten practice files. For a window: the html of the list, and the id of each row (#f-3-week). */
export const FILES = ['0-read-me-first.txt', '1-meeting-notes.txt', '2-inbox.txt', '3-week.csv', '4-warehouse-lease.txt', '5-coffee-machine.txt', '6-project-chat.txt', '7-spring-fair.txt', '8-january-report.txt', '8-january-sources.txt'];
export const fileList = (names = FILES, px = 40) => `<div style="padding-top:14px">${names.map(t => `<div class="frow" id="f-${t.replace(/\..*$/, '')}" style="display:flex;align-items:center;gap:20px;padding:15px 38px;font:500 ${px}px/1.1 'Schibsted Grotesk';white-space:nowrap"><svg width="44" height="44" viewBox="0 0 24 24" fill="#fff" stroke="#17191e" stroke-width="1.6" stroke-linejoin="round" style="flex:none"><path d="M6 3h8l4 4v14H6zM14 3v4h4"/></svg><span>${t}</span></div>`).join('')}</div>`;
/** The inbox as a list in a window: who, what, when. list: rows of lab/office/files, as in assets/inbox.json { n, who, what, when, text }. */
export const inboxList = (list, px = 31) => `<div style="font:500 ${px}px/1.2 'Schibsted Grotesk';padding:${px * 0.2}px 0">${list.map(m => `<div class="row" data-n="${m.n}" style="display:grid;grid-template-columns:36% minmax(0,1fr) ${px * 4.6}px;gap:${px * 0.6}px;padding:${px * 0.13}px ${px}px;white-space:nowrap;overflow:hidden"><b style="font-weight:700;overflow:hidden;text-overflow:ellipsis">${safe(m.who)}</b><span style="overflow:hidden;text-overflow:ellipsis">${safe(m.what)}</span><span style="text-align:right;color:#565d66">${m.when}</span></div>`).join('')}</div>`;
/** A table in a window. widths: one number per column (shares of the width). right: indexes of the columns with amounts. */
export const table = (head, rows, { widths, px = 40, right = [] } = {}) => { const col = (widths || head.map(() => 1)).map(f => `minmax(0,${f}fr)`).join(' '), line = (r, c, st = '') => `<div class="${c}" style="display:grid;grid-template-columns:${col};gap:${px * 0.5}px;padding:${px * 0.34}px ${px}px;white-space:nowrap;${st}">${r.map((v, i) => `<span${right.includes(i) ? ' style="text-align:right"' : ''}>${safe(v)}</span>`).join('')}</div>`; return `<div style="font:500 ${px}px/1.2 'Schibsted Grotesk'">${line(head, 'th', 'font-weight:750;border-bottom:3px solid #17191e')}${rows.map(r => line(r, 'tr')).join('')}</div>`; };
export { O };
