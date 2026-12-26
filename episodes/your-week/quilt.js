// The blanket of one working week: nineteen tasks, the patch of the lift operator, and the needle. Twenty patches in five widths; one of each width makes a row of 1800 pixels.
import { h2, vn, lin, once } from './light.js';
import { label, sign, tape, PILES, NAVY, piece } from './letters.js';
import { corners, pic, tinted, drawPiece, drawStitch, strand, curve, bent, small, shade, ease, word, SX, SY, cl, mix, HERE } from './stage.js';
import { drawNeedle, drawPin, torn, leaf } from './props.js';
import { tool, drawTool } from './tools.js';
export const MG = 8, PH = 225, QW = 1800, QH = 900;
/** Which cloth is which task: [name on the label, number in the official list, what the cloth was]. */
export const TASKS = {
  dots: ['Phone', 1, 'the dress of a switchboard operator'], blouse: ['Visitors', 2, 'a white blouse with a drop of ink'], tatt: ['Records', 3, 'a checked shirt: a table already'], boiler: ['Repairs', 5, 'boiler suit, with oil'], cords: ['Filing', 6, 'corduroy, one rib beside the other'],
  pyjama: ['Email', 7, 'pyjama flannel: it is read in bed'], shirt: ['Appointments', 8, 'a striped shirt with its buttons'], ticking: ['Calendars', 9, 'ticking'], tie: ['Letters', 10, 'three neckties'], pin: ['Forms', 11, 'the pinstripe of somebody who counts'], canvas: ['Attachments', 12, 'tent canvas, an eyelet and the rope that holds'],
  trench: ['Searches', 13, 'a raincoat'], post: ['Post', 14, 'serge with the strip that has to be seen'], tweed: ['Proofreading', 15, 'a tweed jacket with its elbow'], hound: ['Copies', 16, 'houndstooth: one figure again and again'], marl: ['Learning', 17, 'the hooded shirt of the people who bring new machines'],
  knit: ['Helping', 18, 'a cardigan that was mended'], denim: ['Supplies', 19, 'overalls, and where a pocket was'], towel: ['Invitations', 20, 'a glass cloth out of the kitchen'], uniform: ['Lift operator', 0, 'the uniform with two brass buttons'],
};
export const WEEK = [['dots', 'shirt', 'cords', 'boiler', 'blouse'], ['ticking', 'canvas', 'uniform', 'pyjama', 'trench'], ['tie', 'marl', 'denim', 'towel', 'hound'], ['pin', 'tweed', 'tatt', 'knit', 'post']];
/** The same pieces in another pattern: what is done by hand has moved to the upper left, what the machine may do to the lower right. */
export const AFTER = [['boiler', 'dots', 'blouse', 'ticking', 'shirt'], ['marl', 'hound', 'knit', 'uniform', 'canvas'], ['denim', 'post', 'pyjama', 'cords', 'trench'], ['tie', 'tweed', 'pin', 'towel', 'tatt']];
export const WIDE = { boiler: 440, denim: 440, uniform: 440, tweed: 440, shirt: 400, tie: 400, post: 400, canvas: 400, dots: 360, pin: 360, trench: 360, marl: 360, blouse: 320, towel: 320, pyjama: 320, knit: 320, cords: 280, ticking: 280, tatt: 280, hound: 280 };
/** Where every stitch of every patch goes in and comes out again. */
export const SLOT = await fetch(HERE + 'assets/quilt.json').then(r => r.json());
/** Upper left corner of every patch in an arrangement, seen from the corner of the blanket. */
export const spots = rows => { const o = {}; rows.forEach((r, j) => { let x = 0; r.forEach(n => { o[n] = { x, y: j * PH, w: WIDE[n], j }; x += WIDE[n]; }); }); return o; };

const scale = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };
/** The thread of the great stitch in another colour: only what is yellow in the photograph changes. */
const dyeThread = (im, color) => { const o = new OffscreenCanvas(im.width, im.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); if (color === '#e9a92c') return piece(o, im.width / 1920); const D = x.getImageData(0, 0, o.width, o.height), d = D.data, c = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)); for (let i = 0; i < d.length; i += 4) { const m = cl((Math.min(d[i], d[i + 1] * 1.25) - d[i + 2] - 14) / 40); if (!m) continue; const l = (d[i] * .55 + d[i + 1] * .45) / 196, h = Math.max(0, l - 1) * 90; for (let k = 0; k < 3; k++) d[i + k] += (Math.min(255, c[k] * Math.min(1.12, l) + h) - d[i + k]) * m; } x.putImageData(D, 0, 0); return piece(o, im.width / 1920); };
/** The same picture with a border that melts away: from the first frame of the way out nobody sees where it ends. */
const feather = p => { const w = p.bmp.width, h = p.bmp.height, o = new OffscreenCanvas(w, h), x = o.getContext('2d'); x.drawImage(p.bmp, 0, 0); x.globalCompositeOperation = 'destination-in'; for (const [a, b, d, e] of [[0, 0, 1, 0], [0, 0, 0, 1]]) { const g = x.createLinearGradient(0, 0, d * w, e * h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.10, 'rgba(0,0,0,.28)'); g.addColorStop(.24, '#000'); g.addColorStop(.76, '#000'); g.addColorStop(.90, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } return piece(o, p.res); };
/** Its surroundings lose their sharpness, as in front of a lens that is very near. */
const focus = (p, [a, b] = [.82, .28]) => { const w = p.bmp.width, h = p.bmp.height, o = new OffscreenCanvas(w, h), x = o.getContext('2d'), g = x.createRadialGradient(0, 0, .52, 0, 0, 1); x.drawImage(p.bmp, 0, 0); g.addColorStop(0, '#000'); g.addColorStop(.35, `rgba(0,0,0,${a})`); g.addColorStop(.72, `rgba(0,0,0,${b})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.translate(w / 2, h * .53); x.scale(w / 2, h * .47); x.fillStyle = g; x.fillRect(-2, -2, 4, 4); return piece(o, p.res); };

/** Lay the blanket on the table.
 *  rows: the arrangement. show: names (or a number: the first n in reading order) that are there from the start. piles: { dots: 'look', ... } sewn from the start. labels: true, or a list of names, or { dots: 'other words' }. tags: false leaves the care signs away.
 *  close: names whose cloth is needed at full size, because the camera goes in. x, y: upper left corner. dyed: { hound: ['multiply', '#d9b48f'] } makes another cloth out of one of the twenty: for a patch that is new. needle: false, or the colour of its thread. */
export function quilt(st, { rows = WEEK, show = null, piles = {}, labels = true, tags = true, close = [], x = 60, y = 30, wadding = true, res = 1.35, only = null, needle = true, plain = true, dyed = {} } = {}) {
  const s = st.s, pos = spots(rows), names = only || rows.flat(), vis = show === null ? new Set(names) : new Set(typeof show === 'number' ? names.slice(0, show) : show), P = {}, acts = [], q = { P, acts, x, y, names, rows, W: QW, H: QH };
  const slot = SLOT; let under = null, back = null;
  if (wadding) s.load(pic('ground/wadding.avif').then(b => { under = b; }));
  names.forEach((n, i) => {
    const big = close.includes(n), w = WIDE[n], g = P[n] = { n, i, w, big, x: pos[n].x, y: pos[n].y, tilt: (h2(i, 1, 9) - .5) * 1.25, ox: (h2(i, 2, 9) - .5) * 3, oy: (h2(i, 3, 9) - .5) * 3, pile: piles[n] || null, bmp: null, p: null }, word_ = labels === true || (Array.isArray(labels) && labels.includes(n)) ? TASKS[n][0] : labels && labels[n];
    s.load(pic(`patch/${n}.avif`, big ? 0 : Math.round((w + 2 * MG) * res)).then(b => { if (dyed[n]) b = tinted(n, b, dyed[n]); g.p = piece(b, b.width / (w + 2 * MG)); g.p.h = PH + 2 * MG; }));
    if (word_) { g.label = label(word_, { size: 29, res: big ? 4.8 : Math.max(2, res * 1.5), seed: i }); g.lx = 38; g.ly = 122 + (h2(i, 4, 9) - .5) * 6; g.lr = (h2(i, 5, 9) - .5) * 2.4; }
  });
  const sg = (g, pile) => sign(pile, { size: 54, res: g.big ? 4.8 : Math.max(2, res * 1.5) });
  /** The state of a patch at a time: where it lies, how high, which thread, how much of it. */
  q.state = (n, t) => {
    const g = P[n], o = { x: g.x, y: g.y, rot: 0, lift: 0, there: vis.has(n), pile: g.pile, sewn: g.pile ? 1 : 0, tag: g.pile ? 1 : 0, wave: 1, bits: 0, loose: 0, dir: 0 };
    for (const a of acts) {
      if (a.n !== n || t < a.at) continue; const p = cl((t - a.at) / a.dur);
      if (a.do === 'lay') { o.there = true; const e = ease.out(cl(p / .62)); o.x += (a.from[0]) * (1 - e); o.y += a.from[1] * (1 - e); o.rot += a.from[2] * (1 - e); o.lift = 170 * (1 - ease.io(cl((p - .22) / .5))); o.wave = cl((p - .45) / .55); o.dir = a.from[0] < 0 ? 0 : 1; }
      else if (a.do === 'sew') { o.ripped = o.ripped && p < 1; o.pile = a.pile; o.sewn = p; o.tag = cl((t - a.at - a.dur * .82) / .32); o.bits = 0; }
      else if (a.do === 'rip') { o.sewn = 1 - p; o.tag = 1 - cl((t - a.at - a.dur * .2) / .25); o.bits = p; if (p >= 1) { o.pile = null; } o.ripped = true; o.loose = p; }
      else if (a.do === 'go') { const e = ease.io(p); o.x = mix(o.x, a.to[0], e); o.y = mix(o.y, a.to[1], e); o.rot = mix(o.rot, a.to[2], e); o.lift = 120 * Math.sin(Math.PI * cl(p * 1.06)) ; o.wave = cl((p - .62) / .38); o.loose = 1; o.dir = a.to[0] < o.x ? 1 : 0; if (a.gone && p >= 1) o.there = false; }
      else if (a.do === 'raise') { const e = ease.io(p) * (1 - ease.io(cl((t - a.until) / a.dur))); o.lift = Math.max(o.lift, a.by * e); o.y -= a.by * .28 * e; o.rot -= .8 * e; if (e > 0) o.loose = 1; }
      else if (a.do === 'off') { o.there = p < 1; o.lift = 90 * ease.out(p); o.x += a.to[0] * ease.in(p); o.y += a.to[1] * ease.in(p); o.rot += a.to[2] * p; o.loose = 1; }
    }
    return o;
  };
  const act = o => { acts.push(o); return o; };
  /** A task of which only one half is paper has two threads: ['alone', 'hand'] is machine on the left, hand on the right. */
  const half = (pile, l, g) => Array.isArray(pile) ? pile[l[0] < g.w / 2 ? 0 : 1] : pile;
  /** A patch arrives: it is laid down from the side and flattens. */
  q.lay = (n, at, { from = null, dur = .8 } = {}) => { const k = P[n].i; act({ n, do: 'lay', at, dur, from: from || [(h2(k, 7, 9) < .5 ? -1 : 1) * 620, 380 * (h2(k, 8, 9) - .3), (h2(k, 9, 9) - .5) * 60] }); s.sfx?.('towel', at + dur * .42, { gain: -8 }); return at + dur; };
  /** Its frame is sewn in the thread of a pile, and the care sign is folded out of the seam. by: 'machine' (even, quick) or 'hand'. */
  q.sew = (n, pile, at, { dur = null, by = pile === 'hand' ? 'hand' : 'machine' } = {}) => { if (by === 'machine') tool(s, 'foot', 500); dur ??= by === 'hand' ? 3.2 : 1.3; act({ n, do: 'sew', at, dur, pile, by }); return at + dur; };
  /** The thread is taken out again, stitch by stitch, with the seam ripper. */
  q.rip = (n, at, { dur = 1.1 } = {}) => { tool(s, 'ripper', 700); act({ n, do: 'rip', at, dur }); return at + dur; };
  /** Another thread for a patch that has one: the ripper takes the old one out, the new one is sewn. */
  q.change = (n, pile, at, { rip = .8, dur = null, by } = {}) => { q.rip(n, at, { dur: rip }); return q.sew(n, pile, at + rip + .12, { dur, ...(by ? { by } : {}) }); };
  /** A finger's width off the table, to say its name; until: when it is put back. */
  q.raise = (n, at, { by = 34, dur = .45, until = 1e9 } = {}) => { act({ n, do: 'raise', at, dur, by, until }); return at + dur; };
  /** A strip of name tape on a patch, for its number: q.score('tatt', '59', 2.4). dx, dy move it. */
  q.score = (n, text, at = -1, { dx = 0, dy = 0, size = 34 } = {}) => { scores.push({ n, at, p: tape(text, { size, res: P[n].big ? 4.8 : Math.max(2, res * 1.5) }), dx, dy, r: (h2(P[n].i, 41, 9) - .5) * .09 }); return q; }; const scores = [];
  /** The patch is lifted and laid somewhere else: to = [x, y, degrees] on the table. */
  q.go = (n, at, to, { dur = 1, gone = false } = {}) => { act({ n, do: 'go', at, dur, to: [to[0] - x, to[1] - y, to[2] || 0], gone }); s.sfx?.('towel', at + .1, { gain: -9 }); return at + dur; };
  /** It is pulled off the table. */
  q.off = (n, at, to = [900, -500, 40], { dur = .7 } = {}) => { act({ n, do: 'off', at, dur, to }); return at + dur; };
  /** Everything is laid out in another pattern: patches that have to move are lifted one after the other. */
  q.arrange = (rows2, at, { step = .09, dur = 1.1 } = {}) => { const to = spots(rows2); let k = 0, t = at; names.forEach(n => { if (!to[n]) return; const g = P[n]; if (to[n].x === g.x && to[n].y === g.y) return; act({ n, do: 'go', at: t = at + step * k++, dur, to: [to[n].x, to[n].y, 0], gone: false, stay: true }); }); return t + dur; };
  /** The middle of a patch on the table, and the zoom at which it fills the frame. */
  q.at = n => ({ x: x + P[n].x + P[n].w / 2, y: y + P[n].y + PH / 2, zoom: Math.max(1920 / (P[n].w + 34), 1080 / (PH + 6)) });
  /** The camera goes into a patch, or out to the whole blanket. */
  q.into = (n, at, dur = 1.4, o = {}) => { const a = q.at(n); s.camTo({ x: a.x, y: a.y + 0, zoom: a.zoom, ...o }, at, dur, 'inout'); return at + dur; };
  q.out = (at, dur = 1.6, o = {}) => { s.camTo({ x: 960, y: 540, zoom: 1, ...o }, at, dur, 'inout'); return at + dur; };

  const patch = (c, g, o, t) => {
    if (!g.p) return; { const [X, Y, z] = st.view(), far = 90 + (o.lift > 1 ? 260 : 0); if (Math.abs(x + o.x + g.w / 2 - X) > 960 / z + g.w / 2 + far || Math.abs(y + o.y + PH / 2 - Y) > 540 / z + PH / 2 + far) return; } c.save(); c.translate(g.w / 2 + o.x + g.ox, PH / 2 + o.y + g.oy); const rot = (o.rot + g.tilt) * Math.PI / 180; c.rotate(rot); const f = o.wave < 1 && o.lift < 90 ? { f: u => { const a = o.dir ? 1 - u : u, d = (a - o.wave * 1.25) * 3.2; return (o.dir ? -1 : 1) * .62 * Math.sin(cl(d + 1, -1, 1) * Math.PI) * (1 - o.wave) * (d > -2 ? 1 : 0); }, n: 26, shadow: 0 } : null;
    c.translate(-g.w / 2, -PH / 2); c.save(); c.translate(-MG, -MG); drawPiece(c, g.p, { lift: o.lift, _rot: rot, bend: f, shadow: o.lift > 1 || o.loose ? 1 : .55 }); c.restore();
    { const L = slot[g.n]?.s || [], n = o.pile ? o.sewn * L.length : 0, bare = plain && !o.ripped && g.n !== 'uniform'; for (let i = 0; i < (bare ? L.length : n); i++) { const [a, b, d, e] = L[i], dir = Math.abs(d - a) > Math.abs(e - b) ? (d > a ? 0 : 2) : e > b ? 1 : 3; if (i < n) { const pl = PILES[half(o.pile, L[i], g)]; drawStitch(c, pl.stitch, pl.color, a, b, dir, i % 4); } else drawStitch(c, 'run', '#d3d5d3', a, b, dir, i % 4, { r: 1.25 }); } }
    if (g.label) { c.save(); c.translate(g.lx, g.ly); c.rotate(g.lr * Math.PI / 180); drawPiece(c, g.label, { lift: 1 }); corners(c, g.label); c.restore(); }
    papers(c, g, o, t); for (const k of scores) if (k.n === g.n && t >= k.at) { const e = k.at < 0 ? 1 : ease.out(cl((t - k.at) / .30)); c.save(); c.translate(g.w - k.p.w - 26 + k.dx, 34 + k.dy - 90 * (1 - e)); c.rotate(k.r + .35 * (1 - e)); drawPiece(c, k.p, { lift: 1.6 + 44 * (1 - e) }); c.restore(); }
    if (tags && o.pile && o.tag > 0) for (const [j, one] of [].concat(o.pile).entries()) { const p = sg(g, one), e = ease.back(cl(o.tag)); c.save(); c.translate(30 + j * 62, -6); c.beginPath(); c.rect(-20, 1, p.w + 60, p.h + 60); c.clip(); c.translate(0, -(1 - e) * p.h * .9); c.rotate((h2(g.i, 6, 9) - .5) * .05); drawPiece(c, p, { lift: 2.5 }); c.restore(); }
    if (o.bits > 0 && o.bits <= 1) { const L = slot[g.n]?.s || [], col = PILES[[].concat(g.last || 'alone')[0]].color; L.forEach((l, i) => { if (h2(i, 3, 5) > .42) return; const u = (L.length - i) / L.length, p = cl((o.bits - u) / .18); if (p <= 0) return; const a = h2(i, 4, 5) * 6.28, r = 12 + 26 * h2(i, 5, 5), X = l[0] + Math.cos(a) * r * ease.out(p), Y = l[1] + Math.sin(a) * r * ease.out(p) - 22 * Math.sin(Math.PI * p), b = a * 3 + p * 4; strand(c, [[X - 6 * Math.cos(b), Y - 6 * Math.sin(b)], [X + 2 * Math.sin(b), Y - 2 * Math.cos(b)], [X + 6 * Math.cos(b + .7), Y + 6 * Math.sin(b + .7)]], 1.5, col, { ply: false, shadow: .3 }); }); }
    hands(c, g, o, t); c.restore();
  };
  /** The papers of a task, pinned to its patch. at: when they arrive (-1: they hang there from the start); tear: when somebody pulls one off. What stays is the corner under the pin. */
  const leaves = []; q.paper = (n, at = -1, { tear = 1e9, dx = 0, dy = 0, color } = {}) => { leaves.push({ n, at, tear, dx, dy, color }); if (at >= 0) s.sfx?.('cork', at + .3, { gain: -10 }); if (tear < 1e8) s.sfx?.('paper-tear', tear, { gain: -8 }); return q; };
  const papers = (c, g, o, t) => { for (const l of leaves) { if (l.n !== g.n || t < l.at) continue; const P = torn(leaf(g.i, g.big ? 3.2 : 1.6, l.color), { size: 68, seed: g.i }), a = l.at < 0 ? 1 : ease.out(cl((t - l.at) / .34)), b = cl((t - l.tear) / .62), r = (h2(g.i, 31, 9) - .5) * .20, X = g.w - 132 + l.dx, Y = 34 + l.dy; c.save(); c.translate(X, Y - (1 - a) * 150); c.rotate(r + (1 - a) * .5); if (b < 1) { c.save(); c.translate(430 * ease.in(b), -300 * ease.in(b) + 30 * Math.sin(Math.PI * b)); c.rotate(1.1 * b); drawPiece(c, P.rest, { lift: 1.5 + 30 * (1 - a) + 90 * b, bend: b > 0 ? { f: u => .5 * Math.sin(u * 3 + b * 9) * Math.sin(Math.PI * Math.min(1, b * 1.6)), n: 10, shadow: 0 } : null }); c.restore(); } drawPiece(c, P.scrap, { lift: 1.5 + 30 * (1 - a) }); c.restore(); if (a >= 1) { c.save(); c.translate(X + 25, Y + 23); c.scale(.5, .5); drawPin(c, 0, 0, .8); c.restore(); } } };
  /** The greatest move of the camera: one stitch fills the screen, and it is a stitch of this blanket. near() gives the place for the camera at the sixth stitch of the denim patch and shows it thread by thread, in three pictures of growing nearness, as long as the camera is that close. (Another patch or stitch: near('tweed', 9); there the way in between is soft.)
   *    st.look(q.near()); st.dolly({ x: 960, y: 540, zoom: 1 }, .8, 3.4);     and the other way round for going in */
  let macro = null; q.near = (n = 'denim', i = 5, { thread = '#d9d6cb' } = {}) => { const g = P[n], [a, b, d, e] = SLOT[n].s[i], an = Math.atan2(e - b, d - a), px = a + Math.cos(an) * 6.6 - g.w / 2, py = b + Math.sin(an) * 6.6 - PH / 2, r = g.tilt * Math.PI / 180, X = g.w / 2 + g.x + g.ox + px * Math.cos(r) - py * Math.sin(r), Y = PH / 2 + g.y + g.oy + px * Math.sin(r) + py * Math.cos(r), k = 13.2 / 1330; macro = { X, Y, r: an + r, k, sharp: null, soft: null, mid: null }; const m = macro; if (n === 'denim' && i === 5) s.load(pic('ground/near.avif').then(im => { m.mid = piece(im, 1); m.midsoft = once('near:soft', () => focus(m.mid, [.96, .62])); })); s.load(pic('ground/stitch.avif').then(im => { m.sharp = once('macro:' + thread, () => dyeThread(im, thread)); m.edge = once('macroedge:' + thread, () => feather(m.sharp)); m.soft = once('macrosoft:' + thread, () => focus(m.sharp)); })); return { x: x + X, y: y + Y - 31 * k, zoom: 1 / k }; };
  /** Whoever does the work on a patch at this moment: the foot of the machine, the needle of a hand, the ripper. */
  const hands = (c, g, o, t) => {
    const L = slot[g.n]?.s; if (!L) return;
    for (const a of acts) {
      if (a.n !== g.n || t < a.at - .25 || t > a.at + a.dur + .30) continue; const p = cl((t - a.at) / a.dur), come = ease.out(cl((t - a.at + .25) / .25)), leave = ease.in(cl((t - a.at - a.dur) / .30)), away = (1 - come + leave) * 260;
      if (a.do === 'sew' && a.by === 'machine') { const f = Math.min(L.length - 1e-3, p * L.length), i = Math.floor(f), u = f - i, m = L[i], n = L[Math.min(L.length - 1, i + 1)], x = mix(m[0], n[0], u), y = mix(m[1], n[1], u), ang = Math.atan2(m[3] - m[1], m[2] - m[0]); drawTool(c, 'foot', x + away * .5, y - away, ang, { k: .84, lift: 6 + away * .2 }); }
      if (a.do === 'sew' && a.by === 'hand') { const f = Math.min(L.length - 1e-3, p * L.length), i = Math.floor(f), u = f - i, m = L[i], ang = Math.atan2(m[3] - m[1], m[2] - m[0]), n = ang + Math.PI / 2, dip = Math.sin(Math.PI * cl(u / .55)), X = mix(m[0], m[2], cl(u / .55)) + Math.cos(ang) * 26 * ease.out(cl((u - .5) / .5)), Y = mix(m[1], m[3], cl(u / .55)) + Math.sin(ang) * 26 * ease.out(cl((u - .5) / .5)), q = i % 2 ? -1 : 1, e = drawNeedle(c, X - Math.cos(n) * away * .3, Y - away * .7, ang + .35 * dip, 96, { lift: 10 + away * .2, thick: 3.6 }), k = L[Math.max(0, i - 1)]; void q; if (p < 1) { const P = []; for (let j = 0; j <= 22; j++) { const w = j / 22, b = Math.sin(Math.PI * w); P.push([mix(e[0], k[2], w) + Math.cos(n) * b * (30 + 22 * Math.sin(t * 5)) - Math.cos(ang) * b * 46, mix(e[1], k[3], w) + Math.sin(n) * b * (30 + 22 * Math.sin(t * 5)) - Math.sin(ang) * b * 46]); } strand(c, P, 2, PILES[[].concat(a.pile).pop()].color, { lift: w => 9 * Math.sin(Math.PI * w) }); } }
      if (a.do === 'rip') { const f = Math.min(L.length - 1e-3, (1 - p) * L.length), i = Math.floor(f), u = 1 - (f - i), m = L[i], ang = Math.atan2(m[1] - m[3], m[0] - m[2]); drawTool(c, 'ripper', mix(m[2], m[0], u) + away * .6, mix(m[3], m[1], u) + away * .4, ang + .22 * Math.sin(u * Math.PI) - .12, { k: .46, lift: 7 + away * .15 }); }
    }
  };
  const draw = (c, n, t) => {
    const S = names.map(k => [P[k], q.state(k, t)]); for (const [g, o] of S) if (o.pile) g.last = o.pile;
    if (turned && back && t >= turned.at) { const p = t < turned.undo ? cl((t - turned.at) / turned.dur) : 1 - cl((t - turned.undo) / turned.dur); if (p > 0) { if (p >= 1) { c.save(); c.translate(-FR, -FT); drawPiece(c, both(S, t).back, { lift: 3 }); c.restore(); } else over(c, S, t, ease.io(p)); return; } }
    const hole = S.some(([g, o]) => !o.there || o.lift > .5 || Math.abs(o.x - g.x) > 9 || Math.abs(o.y - g.y) > 9); if (under && (hole || q.edge !== false)) { const h = QW * 1.036 * under.height / under.width; c.save(); c.globalAlpha = .5; const sh = shade(q.up ||= piece(under, under.width / (QW * 1.036)), 14); c.drawImage(sh.bmp, -QW * .018 - sh.m + 9, -(h - QH) / 2 - sh.m + 5, QW * 1.036 + 2 * sh.m, h + 2 * sh.m); c.restore(); c.drawImage(small(q.up, Math.hypot(c.getTransform().a, c.getTransform().b)), -QW * .018, -(h - QH) / 2, QW * 1.036, h); }
    S.sort((a, b) => (a[1].lift > .5) - (b[1].lift > .5) || a[0].i - b[0].i); for (const [g, o] of S) if (o.there) patch(c, g, o, t); if (needle && S.length > 9) thread4(c);
    if (macro && macro.sharp) { const lz = Math.log(st.view()[2]), up = (a, b) => cl((lz - Math.log(a)) / Math.log(b / a)), a = macro.mid ? up(30, 48) : up(9, 15), f = up(44, 66), w = up(88, .995 / macro.k), m = up(6.5, 11), h = up(19, 24); c.imageSmoothingQuality = 'medium'; if (macro.mid && m > 0 && w < 1) { c.save(); c.translate(macro.X, macro.Y); c.rotate(macro.r); c.scale(1 / 24, 1 / 24); c.translate(-960, -540); c.globalAlpha = m; c.drawImage(small(macro.midsoft, scale(c)), 0, 0, 1920, 1080); if (h > 0) { c.globalAlpha = h; c.drawImage(macro.mid.bmp, 0, 0, 1920, 1080); } c.restore(); } if (a > 0) { c.save(); c.translate(macro.X, macro.Y); c.rotate(macro.r); c.scale(macro.k, macro.k); c.translate(-960, -571); c.globalAlpha = a; c.drawImage(small(macro.soft, scale(c)), 0, 0, 1920, 1080); if (f > 0) { c.globalAlpha = f; c.drawImage(macro.edge.bmp, 0, 0, 1920, 1080); if (w > 0) { c.globalAlpha = w; c.drawImage(macro.sharp.bmp, 0, 0, 1920, 1080); } } c.restore(); } }
  };
  /** Task 4, "use computers", is no patch: it is the needle. It sticks in the last patch, with its red thread. */
  const thread4 = c => { const e = drawNeedle(c, 1640, 872, 2.62, 176, { lift: 9, thick: 6.5, sunk: 16 }); strand(c, [e, [1812, 800], [1838, 836], [1822, 884], [1846, 930], [1880, 952], [1902, 986], [1890, 1040]], 2.5, typeof needle === 'string' ? needle : NAVY, { lift: 2 }); };
  let turned = null; const backs = {}; const FR = 32, FT = 25, BW = 1864, BH = 950;
  /** The blanket is pulled over itself and lies there with its back up: every stitch, every knot. undo: the time at which it is turned back. */
  q.turn = (at, { dur = 2.2, undo = 1e9 } = {}) => { turned = { at, dur, undo }; q.edge = true; s.load(pic('ground/back.avif', Math.round(BW * res)).then(b => { back = b; })); s.sfx?.('towel', at + .1, { gain: -3 }); s.sfx?.('towel', at + dur * .62, { gain: -5, rate: .85 }); return at + dur; };
  const side = (c, S, t) => {                                                          // the back: the same stitches from the other side, crooked, with their knots and tails
    c.drawImage(back, 0, 0, BW, BH); for (const [g, o] of S) { if (!o.there || !o.pile || !slot[g.n]) continue; const L = slot[g.n].s, pl = PILES[[].concat(o.pile)[0]], n = Math.floor(o.sewn * L.length), X = BW - FR - o.x - g.w, Y = FT + o.y, F = ([x, y]) => [X + g.w - x, Y + y];
      for (let i = 0; i < n; i++) { const pl = PILES[half(o.pile, L[i], g)], a = L[i], b = L[(i + 1) % L.length], j = k => (h2(i, k, g.i + 40) - .5) * 6, A = F([a[2], a[3]]), B = F([b[0], b[1]]); strand(c, curve([[A[0] - (B[0] - A[0]) * .5 + j(1), A[1] - (B[1] - A[1]) * .5 + j(2)], [(A[0] + B[0]) / 2 + j(3), (A[1] + B[1]) / 2 + j(4)], [B[0] + (B[0] - A[0]) * .5 + j(5), B[1] + (B[1] - A[1]) * .5 + j(6)]], 4), 2.1, pl.color, { shadow: .34 }); if (h2(i, 9, g.i) < .17) tail(c, F([a[0], a[1]]), h2(i, 7, g.i) * 6.28, 26 + 44 * h2(i, 8, g.i), pl.color, i + g.i); }
      const e = F([L[0][0], L[0][1]]), z = h2(g.i, 11, 3) * 6.28; tail(c, e, z, 74, pl.color, 3 + g.i); tail(c, e, z + 1.5, 92, pl.color, 9 + g.i); knot(c, e[0], e[1], pl.color); }
  };
  /** An end of thread that was left hanging and has curled. */
  const tail = (c, [x, y], a, r, col, i) => { const w = h2(i, 21, 5) < .5 ? -1 : 1, P = [[x, y]]; for (let k = 1; k <= 7; k++) { const u = k / 7; a += w * (.16 + .75 * u * u * h2(i, 22, 5)); P.push([P[k - 1][0] + Math.cos(a) * r / 6.2, P[k - 1][1] + Math.sin(a) * r / 6.2]); } strand(c, curve(P, 3), 1.9, col, { lift: u => 7 * Math.sin(Math.PI * u) }); };
  const knot = (c, x, y, col) => { for (const [a, b, k] of [[1.6, 1, 0], [-1.6, -.8, 1], [.6, -2, 2]]) strand(c, [[x + a - 5, y + b - 2 + k], [x + a, y + b + 3 - k * 2], [x + a + 5, y + b - 1]], 2.4, col, { shadow: k ? 0 : .5 }); };
  /** The whole blanket as two pieces, front and back, for moves that bend it. */
  const both = (S, t) => {
    const z = Math.min(2, Math.max(1, st.view()[2])) * 1, key = z.toFixed(2) + S.map(([g, o]) => o.there ? `${g.n}${o.x | 0},${o.y | 0},${o.pile},${o.sewn.toFixed(2)},${o.lift | 0}` : '-').join(); if (backs.key === key) return backs; const mk = f => { const b = new OffscreenCanvas(BW * z, BH * z), x = b.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(z, z); f(x); return piece(b, z); };
    backs.front = mk(x => { x.save(); x.translate(FR, FT); if (under) x.drawImage(under, -FR, -FT, BW, BH); for (const [g, o] of S) if (o.there) patch(x, g, o, t); x.restore(); }); backs.back = Object.assign(mk(x => side(x, S, t)), { mirror: true }); backs.key = key; return backs;
  };
  /** Drawn while it turns: pulled round a rod at the right edge, u is the way that has been pulled. */
  const over = (c, S, t, p) => { const B = both(S, t), R = 34, L = BW, f = L - p * (L + Math.PI * R), n = 88, sway = Math.sin(Math.PI * p); c.save(); c.translate(-FR, -FT); bent(c, B.front, { f: u => { const s_ = u * L, th = cl((s_ - f) / R, 0, Math.PI), far = Math.max(0, s_ - f - Math.PI * R); return th + (th >= Math.PI ? .10 * sway * Math.sin(far / 95 + p * 9) * cl(far / 120) : .05 * sway * Math.sin(s_ / 130 - p * 7)); }, n, back: B.back, from: Math.min(L, L - Math.max(0, f)), z0: f < 0 ? 2 * R * cl(-f / (Math.PI * R)) * -1 : 0 }); c.restore(); };
  q.node = st.add({ kind: 'quilt', draw, key: t => (macro ? (macro.sharp ? 'm' : '-') + (macro.mid ? 'n' : '-') : '') + leaves.map(l => (t < l.at ? '-' : cl((t - l.at) / .34).toFixed(2)) + cl((t - l.tear) / .62).toFixed(3)).join() + scores.map(k => t < k.at ? '-' : cl((t - k.at) / .3).toFixed(2)).join() + (turned && t >= turned.at ? (t < turned.undo ? cl((t - turned.at) / turned.dur) : 2 - cl((t - turned.undo) / turned.dur)).toFixed(4) : '') + acts.map(a => /sew|rip/.test(a.do) && t > a.at - .25 && t < a.at + a.dur + .3 ? (t - a.at).toFixed(3) : '').join('') + names.map(k => { const o = q.state(k, t); return o.there ? `${o.x.toFixed(1)},${o.y.toFixed(1)},${o.rot.toFixed(1)},${o.lift.toFixed(1)},${o.pile},${o.sewn.toFixed(3)},${o.tag.toFixed(2)},${o.wave.toFixed(2)},${o.bits.toFixed(2)}` : '-'; }).join('|') }, { x, y });
  for (const n of names) if (P[n].label) word(st, P[n].label, t => { const o = q.state(n, t), z = st.view()[2]; return o.there && z > .97 && { x: x + o.x + P[n].lx + 6, y: y + o.y + P[n].ly + 6 }; }, { cls: 'src', fg: '#f2eee3', bg: '#1a1f2b' });
  return q;
}
