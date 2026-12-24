// The master picture and the sets that several scenes share. A set is laid on a desk by a function and gives its pieces back,
// so that a cut from one scene to the next, on the same set, cannot be seen.
import { clamp, lerp } from 'kit';
import { papers, desk, camera, track, curve, part, HUE, groundTile } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';
import * as W from './world.js';
import { YOU, LOST, VAULT, MONEY, INK, GREY } from './world.js';

/** Paper takes 15 poses a second, the camera 30. A cut that falls between two poses would show one frame of the old papers from the new
 *  place, which is an empty desk. So a cut, a move, and everything that is drawn outside that rhythm wait for the next pose. */
const pose = t => 2 * Math.ceil((t * 30 - 3e-5) / 2) / 30 - 0.008;                  // a quarter of a frame early: the times of the scenes are rounded
/** Every scene begins like this: the papers, a desk, a camera over it. */
export async function set(s, { x = 960, y = 540, zoom = 1, rot = 0, push = 0, ground, crook = 0, ...o } = {}) {
  await papers(s); const own = typeof ground === 'function' ? t => ground(t + 1e-5) : ground === undefined ? undefined : () => ground, gr = own && (t => (STOCK.has(own(t)) ? 'desk' : own(t))), d = desk(s, gr === undefined ? o : { ...o, ground: gr }), cam = camera(s, { x, y, zoom, rot }, { push }), { to } = cam, { draw, add } = d;
  if (own) sheets(s, d, own, crook);
  cam.to = (v, t, dur, e) => (to(v, pose(s.at(t)), dur, e), cam); cam.cut = (v, t) => cam.to(v, t, 0);
  const q = p => (p.step === undefined || p.step === 2 ? p : { ...p, from: p.from === undefined ? undefined : pose(s.at(p.from)), to: p.to === undefined ? undefined : pose(s.at(p.to)) });
  d.draw = (fn, p = {}) => draw(fn, q(p)); d.add = (a, p = {}) => add(a, q(p)); return [d, cam];
}
/** Yellow, pink and blue are things here, never a colour of the screen: a large sheet of coloured stock lies a little crooked on the green
 *  desk, a new one for every shot. It is as large as the widest picture of its shot, so that a close view sees only paper, and a wide one
 *  sees the desk along two of its edges. */
const STOCK = new Set(['pink', '#ffe995', '#f3c1b4', '#cfe6ef', '#bfdfeb', '#b9cfe8']), CROOK = [[1.5, 1, -1], [-1.25, -1, 1], [-1.7, 1, 1], [1.15, -1, -1], [1.9, 1, 1], [-1.4, -1, -1]];
function sheets(s, d, own, crook) {
  let cuts = null; const seen = {}, shot = t => { cuts ||= [-1, ...new Set(s.camCuts())].sort((a, b) => a - b); let i = 0; while (i + 1 < cuts.length && cuts[i + 1] <= t + 1e-4) i++; return i; };
  const lie = i => seen[i] ||= (() => { const a = Math.max(0, cuts[i]) + 1e-4, b = (cuts[i + 1] ?? s.dur) - 1e-3; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let j = 0; j <= 30; j++) { const v = s.camAt(a + (b - a) * j / 30), w = 960 / v.zoom, h = 540 / v.zoom; x0 = Math.min(x0, v.x - w); x1 = Math.max(x1, v.x + w); y0 = Math.min(y0, v.y - h); y1 = Math.max(y1, v.y + h); }
    const u = Math.max((x1 - x0) / 1920, (y1 - y0) / 1080), [r, h, v] = CROOK[(i + crook) % CROOK.length], near = 34 * u, far = 90 * u; if (h > 0) { x1 -= near; x0 -= far; } else { x0 += near; x1 += far; } if (v > 0) { y1 -= near; y0 -= far; } else { y0 += near; y1 += far; } return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, r: r * Math.PI / 180, u }; })();
  d.draw((g, t) => {
    const c = own(t); if (!STOCK.has(c)) return; const q = lie(shot(t)), { w, h, u } = q; g.translate(q.x, q.y); g.rotate(q.r);
    g.fillStyle = '#1b3128'; for (const [m, a] of [[24, 0.05], [15, 0.06], [8, 0.08], [3, 0.12]]) { g.globalAlpha = a; g.beginPath(); g.rect(-w / 2 - m * u + 7 * u, -h / 2 - m * u + 11 * u, w + 2 * m * u, h + 2 * m * u); g.rect(-w / 2, -h / 2, w, h); g.fill('evenodd'); }
    g.globalAlpha = 1; g.fillStyle = '#8f9c93'; g.fillRect(-w / 2 + 3 * u, -h / 2 + 4 * u, w, h); const p = g.createPattern(groundTile(c), 'repeat'); g.fillStyle = p; g.fillRect(-w / 2, -h / 2, w, h);
    if (d.rules) { g.strokeStyle = HUE.line; g.globalAlpha = 0.42; g.lineWidth = Math.max(1.6, 1.4 * u); g.beginPath(); for (let y = Math.ceil(-h / 2 / d.rules + 0.4) * d.rules; y < h / 2; y += d.rules) { g.moveTo(-w / 2, y); g.lineTo(w / 2, y); } g.stroke(); g.globalAlpha = 1; }
    g.lineWidth = 3 * u; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(-w / 2 + 1.5 * u, h / 2); g.lineTo(-w / 2 + 1.5 * u, -h / 2 + 1.5 * u); g.lineTo(w / 2, -h / 2 + 1.5 * u); g.stroke();
  }, { z: -900, sign: t => (STOCK.has(own(t)) ? own(t) + shot(t) : '') });
}
/** Silence before the line that matters: the bed sinks at t0 and is back at t1. */
export const hush = (s, t0, t1, level = -14) => { s.musicGain(t0, -60, 0.3); s.musicGain(t1, level, 0.5); };
const num = v => (typeof v === 'function' ? v : () => v);
/** A thread on the desk through points that may move. p: how much of it is there. px: its thickness on the screen, whatever the camera does. */
export function cord(d, pts, { p = 1, z = 9, w = 11, px, hue = YOU, h = 0, from, to, a = 0 } = {}) {
  const P = num(pts), q = num(p), b = num(a), W0 = num(w), H = num(h);
  return d.draw((g, t, sc) => { const c = curve(P(t), 7), s = b(t) > 0 || q(t) < 1 ? part(c, b(t), q(t)) : c; if (s.length > 1) W.thread(g, s, { w: px ? px / sc : W0(t), hue, h: H(t) }); }, { z, from, to, sign: t => q(t).toFixed(3) + b(t).toFixed(3) + H(t).toFixed(1) + W0(t).toFixed(1) + P(t).map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join() });
}
/** Paper that stays readable: the words of a strip for the checker. */
export const spoken = (p, words, o = {}) => { const q = p.a.text; return p.says(words, { x: q.x, y: q.y, size: q.size, face: q.face || 'typed', ...o }); };

// ------------------------------------------------------------------ three ledgers like steps, a thread, and you at the foot
// Units are pixels of the frame when the camera stands at 960, 540 with zoom 1. The boxes stand to the right of it.
export const S0 = { top: { x: 40, end: 262, t: 54, row: 330 }, mid: { x: 28, end: 496, t: 46, row: 374 }, low: { x: 40, end: 712, t: 30, row: 379 }, you: { x: 560, y: 846 } };
export const LINES = { top: 'Cede & Co.', mid: 'Your broker', low: 'You: 1 share' };
/** Whose line it is, is a colour: the vault's name is green, a broker manila, you blue. */
export const INKS = { 'Cede & Co.': [VAULT, W.PAPER], 'Your broker': ['#ecd98e', INK], 'You: 1 share': [YOU, W.PAPER], 'You: 1 token': [YOU, W.PAPER], 'Your broker: 1 token': ['#ecd98e', INK], 'YOUR NAME': [YOU, W.PAPER], '?': ['#ffffff', LOST], 'The vault': [VAULT, W.PAPER] };
const TITLE = { top: "APPLE'S REGISTER", mid: "THE VAULT'S BOOK", low: "YOUR BROKER'S LIST" }, LOOK = { top: { cover: '#26343c', corner: '#c9983c', seed: 1 }, mid: { cover: VAULT, corner: '#c9983c', seed: 2 }, low: { cover: '#b98a35', seed: 3, page: 'white' } };
export const bookArt = (n, k = 2) => W.stepBook(n, { title: TITLE[n], t: S0[n].t, rowY: S0[n].row, k, ...LOOK[n] });
/** Where the middle of the line of a book lies on the desk. */
export const lineAt = (n, x = 0, y = 0) => [x + S0[n].x + W.STEP.strip.x + W.STEP.strip.w / 2, y + S0[n].end - W.STEP.d + S0[n].row - 24];
/** Lay the steps. lines: what stands on them ({ top: null } leaves a line open). thread: a share from 0 to 1, or a function of time. */
export function steps(d, { x = 0, y = 0, lines = {}, thread = 1, you = true, books = ['low', 'mid', 'top'], from, to, z = 0, k = 2, read = from, readTo = to } = {}) {
  const o = { x, y, line: {}, pin: {} }, L = { ...LINES, ...lines };
  ['low', 'mid', 'top'].forEach((n, i) => { if (!books.includes(n)) return; const q = S0[n], a = bookArt(n, k), b = o[n] = d.add(a, { x: x + q.x + W.STEP.w / 2, y: y + q.end - W.STEP.d + a.h / 2, r: [0.12, -0.12, 0.08][i], z: z + i, lift: [10, 26, 34][i], dark: 1.05, from, to });
    b.says(TITLE[n], { x: 46, y: q.row + 2, size: 60, face: 'press', from: read, to: readTo });
    if (L[n]) o.line[n] = strip(b, L[n], { from, to, read, readTo, k }); o.pin[n] = b.add(A.pin('#c9983c'), { x: W.STEP.pin, y: q.row - 24, z: 5, flat: false }); });
  o.eyeOf = (n, t) => o[n] ? o[n].spot(W.STEP.pin, S0[n].row - 24, t) : [x + S0[n].x + W.STEP.pin, y + S0[n].end - W.STEP.d + S0[n].row - 24];
  if (you) { const c = W.nameCard('YOUR NAME', { size: 64, k }); o.you = d.add(c, { x: x + S0.you.x, y: y + S0.you.y, r: -0.8, z: z + 6, lift: 3, thick: 2, from, to }); o.you.says('YOUR NAME', { ...c.text, face: 'typed', from: read, to: readTo }); }
  /** The way of the thread from your card up to the top line. */
  o.way = t => { const e = o.you ? o.you.spot(...o.you.a.eye, t) : [x + 900, y + 846], [a, b, c] = ['low', 'mid', 'top'].map(n => o.eyeOf(n, t)); return [e, [e[0] + 150, e[1] + 26], [a[0] + 66, a[1] + 116], a, [a[0] + 62, a[1] - 104], b, [b[0] + 66, b[1] - 128], c]; };
  if (thread !== null) o.cord = cord(d, o.way, { p: thread, z: z + 8, from, to }); return o;
}
/** One line in a book: a strip of paper with a name. It can be turned over into another one with turn(). */
export function strip(book, text, { from, to, read = from, readTo = to, color = INKS[text]?.[1] ?? INK, hue = INKS[text]?.[0] ?? '#ffffff', k = 2, size = 66, face, align } = {}) { size = Math.min(size, (W.STEP.strip.w - 52) / (Math.max(1, text.length) * 0.6)); const a = W.lineStrip(text, { color, hue, k, size, face, align }), q = W.STEP.strip, p = book.add(a, { x: q.x + q.w / 2, y: book.a.row - 24, z: 3, flat: false, from, to }); if (text) spoken(p, text, { from: read, to: readTo }); return p; }
/** A strip flips over like the leaf of a station board: the old name goes, the new one is there on the word. */
export function turn(book, old, text, t, { sfx = 'paper-flip', gain = -9, card, ...o } = {}) {
  const s = book.s, u = s.at(t); if (old) { old.ky.to(0.02, u - 0.13, 0.13, 'in'); old.hide(u); } if (sfx) s.sfx(sfx, u, { gain });
  const p = card ? card(u) : strip(book, text, { from: u, read: u, ...o }); p.ky.start(0.02).set(0.02, u).to(1, u, 0.16, 'out'); return p;
}
/** Your blue card on the line of a book, in place of a strip. */
export const cardOn = (book, u, { size = 58, k = 2, z = 4 } = {}) => { const c = W.nameCard('YOUR NAME', { size, k }), q = W.STEP.strip, p = book.add(c, { x: q.x + q.w / 2 - 10, y: book.a.row - 24, z, flat: false, from: u }); p.says('YOUR NAME', { ...c.text, face: 'typed', from: u }); return p; };

// ------------------------------------------------------------------ the four boxes
export const B0 = { k: 0.46, at: [[1394, 196], [1734, 196], [1394, 598], [1734, 598]] };
const BY = (W.BOX.t - W.BOX.lid) / 2;                                              // how much higher the middle of a lid lies than that of its box
/** Four boxes beside the steps, or in a row of their own: at: [[x, y] ...], k: their size. open: which are open already. */
export function boxes(d, { x = 0, y = 0, at = B0.at, k = B0.k, open = [], which = [0, 1, 2, 3], from, to, z = 10, tags = true, res = 1.6, fill = true } = {}) {
  return which.map(i => { const X = x + at[i][0], Y = y + at[i][1], b = { i, X, Y, k, body: d.add(W.boxBody(i + 1, { k: res }), { x: X, y: Y, k, z, lift: 8, thick: 0, from, to }) }; if (fill) b.in = inside(b.body, i);
    if (!open.includes(i)) b.lid = d.add(W.lid({ k: res }), { x: X, y: Y - BY * k, k, z: z + 2, lift: 5, from, to });
    if (tags) { const T = W.priceTag('SAME PRICE', { k: res }); b.tag = d.add(T, { x: X + 206 * k, y: Y + 366 * k, k: k * 0.92, r: [9, 7, 11, 8][i], z: z + 3, lift: 2, from, to }); }
    /** The lid rises, slides off to the upper right and is gone. */
    b.open = (t, { dx = 320, dy = -520, gain = -8, sfx = 'paper-slide', dur = 0.62 } = {}) => { const u = d.s.at(t); b.lid.to({ h: 120, k: k * 1.07 }, u, 0.16, 'out').to({ x: X + dx * k, y: Y + dy * k, r: 14 }, u + 0.12, dur, 'in').hide(u + 0.12 + dur); if (sfx) d.s.sfx(sfx, u + 0.05, { gain }); return b; };
    /** The lid slides aside a little way, and shuts again. */
    b.peek = (t, hold = 0.9, { dx = 180, dy = -20, r = 3 } = {}) => { const u = d.s.at(t), y0 = Y - BY * k; b.lid.to({ h: 40, x: X + dx * k, y: y0 + dy * k, r }, u, 0.26, 'out').to({ x: X, y: y0, r: 0, h: 0 }, u + hold, 0.14, 'in'); return b; };
    return b; });
}
/** What is in box i, laid in its body. */
export function inside(body, i) {
  const m = W.BOX.w / 2, o = {};
  if (i === 0) { o.cert = body.add(A.certificate({ k: 1.3 }), { x: m, y: 318, k: 0.355, r: -3, flat: false }); const c = W.nameCard('YOUR NAME', { size: 64, k: 1.5 }); o.card = body.add(c, { x: m + 6, y: 346, k: 0.86, r: -3, flat: false, z: 2 }); }
  if (i === 1) o.claim = body.add(claim(), { x: m, y: 316, r: 3, flat: false });
  if (i === 2) o.paper = body.add(product(), { x: m, y: 314, r: -2.5, flat: false });
  if (i === 3) o.bet = body.add(W.betSlip(), { x: m + 6, y: 322, k: 0.94, r: 5, flat: false }); return o;
}
import { art } from 'kit/looks/ledger.js';
/** The ticket of box two: a claim on a share that somebody else holds. */
export const claim = ({ k = 1.6 } = {}) => art(`claim|${k}`, 500, 330, g => { const P = () => { const p = new Path2D(); p.moveTo(2, 2); p.lineTo(498, 2); p.lineTo(498, 140); p.arc(498, 165, 22, -Math.PI / 2, Math.PI / 2, true); p.lineTo(498, 328); p.lineTo(2, 328); p.lineTo(2, 190); p.arc(2, 165, 22, Math.PI / 2, -Math.PI / 2, true); p.closePath(); return p; }; g.fillStyle = W.stock(g, 'sky', 4); g.fill(P()); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.stroke(P()); g.strokeStyle = '#1c4a66'; g.lineWidth = 3; g.strokeRect(34, 24, 432, 282); W.font(g, { size: 150, stretch: 'extra-condensed', track: 0.04 }); g.fillStyle = INK; g.textAlign = 'center'; g.fillText('CLAIM', 250, 168); g.fillRect(60, 196, 380, 4); W.font(g, { size: 58, stretch: 'condensed', track: 0.02 }); g.fillText('ON 1 SHARE', 250, 270); g.textAlign = 'left'; }, k);
/** The paper of box three: a separate product, signed by whoever made it. */
export const product = ({ k = 1.6 } = {}) => art(`product|${k}`, 440, 520, g => { const box = new Path2D(); box.rect(2, 2, 436, 516); g.fillStyle = W.stock(g, 'white', 5); g.fill(box); g.strokeStyle = 'rgba(28,48,40,.3)'; g.lineWidth = 2; g.stroke(box); W.font(g, { size: 86, stretch: 'extra-condensed', track: 0.01 }); g.fillStyle = INK; g.fillText('A SEPARATE', 34, 108); g.fillText('PRODUCT', 34, 192); g.fillRect(34, 216, 372, 6); g.strokeStyle = 'rgba(28,48,40,.4)'; g.lineWidth = 2; for (let y = 262; y < 350; y += 28) { g.beginPath(); g.moveTo(34, y); g.lineTo(406 - (y % 3) * 40, y); g.stroke(); } W.scrawl(g, 60, 418, 270, 74, { seed: 77, words: 1, color: '#24407a' }); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(34, 446); g.lineTo(406, 446); g.stroke(); W.font(g, { size: 38, stretch: 'condensed', weight: 600 }); g.fillStyle = GREY; g.fillText('signed: the issuer', 34, 496); }, k);

// ------------------------------------------------------------------ the ring
/** The new list: n small books round a table, or round the vault's own book. line and tick: share for card i at time t. */
export function ring(d, { x = 0, y = 0, n = 12, rx = 720, ry = 426, k = 0.86, z = 0, line = () => 0, tick = () => 0, from, to, deal, res = 1.4, word, hue } = {}) {
  const c = Array.from({ length: n }, (_, i) => { const a = (i - n / 4) / n * 2 * Math.PI, p = d.add(W.ringCard(i, { k: res }), { x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry, k, r: ((i * 7) % 5) - 2, z: z + 1, from, to }); p.after = (g, t) => W.ringLine(g, line(i, t), tick(i, t), { word, hue }); p.live2 = t => '~' + line(i, t).toFixed(2) + tick(i, t).toFixed(2); p.angle = a; return p; });
  if (deal !== undefined) c.forEach((p, i) => { const u = d.s.at(deal) + i * 0.09; p.t0 = u; const ax = -Math.cos(p.angle) * rx * 0.86, ay = -Math.sin(p.angle) * ry * 0.7, off = track(1).to(0, u, 0.26, 'out'), f = p.x, g = p.y, r = p.r, h = p.h; p.x = Object.assign(t => f(t) + ax * off(t), f); p.y = Object.assign(t => g(t) + ay * off(t), g); p.r = Object.assign(t => r(t) + 40 * off(t), r); p.h = Object.assign(t => h(t) + 60 * off(t), h); });
  return c;
}

// ------------------------------------------------------------------ who can let you down
/** What you hang from: a blue thread, on it a paper for every firm that can let you down, and your card at the end. The place of the first firm is empty until it is named; every other firm pushes you one step further away.
 *  who: [[words, when, hue, colour, room], ...], room: how many steps it takes. cut: then the last firm tears, and you fall. Returns { head, you, strips, at: [y of every firm] }. */
export function rely(d, who, { x, y, k = 1, t, z = 30, from = t, to, gap = 126, res = 1.6, cut } = {}) {
  const s = d.s, u0 = t === undefined ? undefined : s.at(t), u1 = cut === undefined ? undefined : s.at(cut), when = who.map(w => s.at(w[1])), room = who.map(w => w[4] ?? 1), head = W.typedSlip(['YOU RELY ON:'], { size: 60, k: res, padX: 40, padY: 34 }), y0 = y + (head.h / 2 + 76) * k, o = { at: [] };
  const down = track(room[0] ?? 0); let sum = 0; room.forEach((r, i) => { o.at.push(y0 + (sum + (r - 1) / 2) * gap * k); sum += r; if (i) down.to(sum, when[i] - 0.3, 0.24, 'inout'); });      // the first gap is open from the start: it asks for a name
  const c = W.nameCard('YOUR NAME', { size: 78, k: res }), gx = 78 * 3.2, swing = T => { let v = 0; for (const u of when) { const q = T - u + 0.08; if (q > 0 && q < 1.1) v += 3.4 * Math.sin(q * 13) * (1 - q / 1.1) ** 2; } return v; };
  o.head = d.add(head, { x, y, k, r: -1, z: z + 4, lift: 8, thick: 2, from, to }); o.you = d.add(c, { x: x + (c.w / 2 - gx) * k, y: y0, k, z: z + 3, lift: 8, thick: 3, from, to });
  o.you.y = T => y0 + 34 * k + down(T) * gap * k; o.you.r = T => 0.8 + swing(T);
  if (u0 !== undefined) { o.head.slide(u0, { dx: 1000, dy: 40, r: 6, dur: 0.4, sfx: null }); o.you.slide(u0 + 0.05, { dx: 1000, dy: 40, r: 9, dur: 0.42, sfx: null }); }
  if (u1 !== undefined) { const f = o.you.y, g = o.you.r; o.you.y = T => f(T) + (T > u1 ? 2600 * (T - u1) ** 2 : 0); o.you.r = T => g(T) + (T > u1 ? 60 * (T - u1) : 0); }
  o.head.says('YOU RELY ON:', { x: head.x0, y: head.line(0), size: 60, face: 'typed', from, to }); o.you.says('YOUR NAME', { ...c.text, face: 'typed', from, to: u1 ?? to });
  cord(d, T => { const [ax, ay] = o.head.spot(head.w / 2, head.h - 10, T), [bx, by] = o.you.spot(gx, 20, T); return [[ax, ay], [lerp(ax, bx, 0.5) + 5 * k, (ay + by) / 2], [bx, by]]; }, { z: z, w: 10 * k, from, to: u1 ?? to });
  o.you.add(A.clip(1.5), { x: gx + 2, y: 16, k: 0.62, z: 3, flat: false });
  o.strips = who.map(([words, , hue = INK, color = W.PAPER], i) => { const a = W.bar(words, { bg: hue, color, padL: 40, padR: 40, seed: i + 3, k: res }), q = { x: x + [6, -8, 5, -4][i % 4] * k, y: o.at[i], k, r: [0.9, -1.2, 0.7, -0.6][i % 4], z: z + 1 + i * 0.1, lift: 7, thick: 2, from: when[i] - 0.16, to }, last = u1 !== undefined && i === who.length - 1; let p;
    if (last) p = wreck(d, 'rely|' + words, a, { ...q, t: u1, to, words: [words, { ...a.text }] }).whole; else { p = d.add(a, q); p.says(words, { ...a.text, from: when[i], to }); } p.slide(when[i] - 0.16, { dx: 1100, dy: 0, r: 4, dur: 0.26, h: 30, sfx: null }); return p; }); return o;
}

// ------------------------------------------------------------------ the exchange
/** The two doors of the exchange: they unfold from the sides of the gate and meet on the word. x, y: the middle of the building. */
export function gates(d, { x, y = 0, shut, dur = 0.34, from, to } = {}) { const G = W.NYSE.gap, gx = x - W.NYSE.w / 2 + G.x, gy = y - W.NYSE.h / 2 + G.y + G.h / 2; for (const e of [0, 1]) { const w = d.add(W.doorLeaf(e), { x: e ? gx + G.w + 50 : gx - 50, y: gy, px: e ? 1 : 0, from, to, z: 2, lift: 6 }); w.kx.start(0.16).to(1, d.s.at(shut) - dur, dur, 'in'); } }

// ------------------------------------------------------------------ slips at the edge of the frame
/** Where a claim comes from: a paper slip that is pushed in from below, and out again. Never two at a time. */
export function src(s, words, at, { until, side = 'left', size } = {}) { const e = document.createElement('div'), a = s.at(at), b = until === undefined ? 1e9 : s.at(until); e.className = side === 'left' ? 'src' : 'sim'; e.innerHTML = words; if (size) e.style.fontSize = size + 'px'; s.hud.appendChild(e); s.onFrame(t => { const p = Math.min(clamp((t - a) / 0.26), clamp((b - t) / 0.2)), y = Math.round((1 - (1 - p) ** 3 - 1) * -90 * 10) / 10, on = p > 0; if (e._y !== y) { e._y = y; e.style.transform = `translateY(${y}px)`; } if (e._on !== on) { e._on = on; e.style.display = on ? '' : 'none'; } }); return e; }
// ------------------------------------------------------------------ sheets with words
/** A quotation is laid on the desk. t: when. */
export function sheet(d, key, text, { x = 960, y = 470, r = -0.6, t, w = 1400, size = 80, k = 1.4, z = 50, dx = 0, dy = 1100, dur = 0.42, h = 40, sfx = 'paper-slide', gain = -3, hold = false, to, ...o } = {}) { const a = W.quoteSheet(key, text, { w, size, k, ...o }), p = (hold ? d.hold : d.add)(a, { x, y, r, z, lift: 26, thick: 3, from: t, to }); if (t !== undefined) p.slide(t, { dx, dy, r: 5, dur, h, sfx, gain }); return W.read(p, { from: t === undefined ? undefined : d.s.at(t) + dur, to }); }

// ------------------------------------------------------------------ the clockwork beside the steps
/** Four brass wheels that turn as long as nobody counts. stop: when a pencil falls into them (below 0: it lies there already). */
export function clockwork(d, { x = 0, y = 0, stop, from, to, z = 4, speed = 26 } = {}) {
  const m = 26, A1 = { n: 19, x: 1452, y: 300 }, B = { n: 11 }, C = { n: 14 }, D = { n: 8 }, at = (p, q, a) => ({ ...q, x: p.x + Math.cos(a) * (p.n + q.n) * m / 2, y: p.y + Math.sin(a) * (p.n + q.n) * m / 2, a }), b = at(A1, B, -0.42), c = at(A1, C, 0.86), e = at(c, D, -0.5), u = stop === undefined ? 1e9 : d.s.at(stop), ang = t => (u > 1e8 ? speed * t : speed * Math.min(0, t - u) + (t >= u ? (t < u + 0.07 ? 2.2 : t < u + 0.14 ? -1.4 : 0) : 0));
  // two wheels mesh when the tooth of one meets the gap of the other on the line between them
  const mesh = (p, q, thP) => t => { const a = q.a * 180 / Math.PI; return -(thP(t) - a) * p.n / q.n + a + 180 + 180 / q.n; }, r1 = t => ang(t), rb = mesh(A1, b, r1), rc = mesh(A1, c, r1), re = mesh(c, e, rc), W4 = [[A1, r1, 6], [b, rb, 5], [c, rc, 5], [e, re, 4]];
  const g = W4.map(([q, r, sp], i) => d.add(W.gear(q.n, { m, spokes: sp, k: 1.6 }), { x: x + q.x, y: y + q.y, r, z: z + (i % 2) * 0.1, lift: 12, thick: 6, dark: 0.8, step: 2, from, to })), P = d.add(W.pencil({ w: 620 }), { x: x + (A1.x + c.x) / 2 + 36, y: y + (A1.y + c.y) / 2 - 24, r: -62, z: z + 3, lift: 16, thick: 5, from: stop === undefined ? 1e9 : u, to }); if (stop !== undefined) P.slap(u, { h: 420, dy: -300, dx: 120, r: 26, dur: 0.16, sfx: null });
  return Object.assign(g, { pencil: P, places: W4.map(q => q[0]) });
}

// ------------------------------------------------------------------ a list that goes bust
/** One half of a picture that was torn from top to bottom. */
export const torn = (key, a, side) => art(`torn|${key}|${side}`, a.w, a.h, g => { const n = 12, X = i => a.w * 0.47 + ((i % 2 ? 26 : -22) + (i % 3) * 9) * Math.min(1, a.w / 700); g.beginPath(); g.moveTo(side ? a.w : 0, 0); g.lineTo(X(0), 0); for (let i = 0; i <= n; i++) g.lineTo(X(i), a.h * i / n); g.lineTo(side ? a.w : 0, a.h); g.closePath(); g.save(); g.clip(); g.drawImage(a.c, 0, 0, a.w, a.h); g.restore(); g.strokeStyle = '#fbfdf9'; g.lineWidth = Math.min(7, a.w / 120); g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(X(i) + (side ? 3 : -3), a.h * i / n); g.stroke(); }, a.k ?? 2);
/** A book that tears in two at t and falls out of the frame. Your strip is not part of it. */
export function wreck(d, key, a, { x, y, k = 1, r = 0, z = 0, t, from, to, fall = 1300, lift = 20, words } = {}) {
  const u = d.s.at(t), o = { x, y, k, r, z, lift, dark: 1.05, to }, whole = d.add(a, { ...o, from, to: u }), half = [0, 1].map(i => { const p = d.add(torn(key, a, i), { ...o, from: u }); p.r.to(r + (i ? 5 : -4), u, 0.12, 'out').to(r + (i ? 24 : -19), u + 0.3, 0.75, 'in'); p.x.to(x + (i ? 40 : -36), u, 0.12, 'out').to(x + (i ? 330 : -300), u + 0.3, 0.75, 'in'); p.y.to(y + 8, u, 0.12, 'out').to(y + fall, u + 0.3 + i * 0.07, 0.72, 'in'); return p; });
  if (words) whole.says(words[0], { ...words[1], from, to: u }); return { whole, half };
}
