// A vertical clip, 9:16, in the world of "One Monday": the butler keeps a secret out of the list, and serves it underneath.
// Every shot is drawn at the frame itself (0..1080 x 0..1920) on one wall, and is there only while it is on; so the camera never has to move.
// The first picture is also the last one: a hand looks under the list, and there it is.
import { lesson } from 'kit/lesson.js';
import { CLIP, plate, slip, come } from 'kit/clip.js';
import { butler, shot, room, counter, land, jolt, bar, sleeve, glove, tip, platter, cloche, sheets, W, NOTE } from './butler.js';
const { C, O, rect, disc, clamp } = W;

/** What you asked for: a clean list. Origin: centre. */
const list = (g, w, h, { size = 84, rows = 4, wt = 9, title = 'For the team', lo, read, skip = 0 } = {}) => {
  if (lo) g.add(12, 17).mask(rect(-w / 2, -h / 2, w, h), { c: lo }); const q = g.add(); q.solid(rect(-w / 2, -h / 2, w, h), wt); const x = -w / 2 + 46, y0 = -h / 2 + size * 2.05, gap = (h - size * 2.35) / Math.max(1, rows - 1), k = size * 0.32;
  if (title) q.write(title, { x, y: -h / 2 + size * 1.12, size, read }); for (let i = skip; i < rows; i++) { const y = y0 + i * gap; q.pen(`M${x + 4},${y - k * 0.3} L${x + k * 0.55},${y + k * 0.35} L${x + k * 1.5},${y - k * 0.95}`, wt * 1.25, { c: 'blue', taper: [0, 0] }).pen(`M${x + k * 2.7},${y} L${w / 2 - 50 - [10, 90, 34, 130, 60][i % 5] * w / 620},${y}`, wt * 1.25, { c: 'grey', taper: [0, 0] }); } return g;
};
/** What it wrote underneath. What the note says is under a black bar, and stays there. top: how far down its words begin. */
const note = (g, w, h, { size = 96, bars = 1, wt = 9, top = 0, lo, read } = {}) => {
  if (lo) g.add(12, 17).mask(rect(-w / 2, -h / 2, w, h), { c: lo }); const q = g.add(); q.solid(rect(-w / 2, -h / 2, w, h), wt, { fill: NOTE }); const x = -w / 2 + size * 0.45, y = -h / 2 + top + size * 0.95; W.hand(q, 'for you only:', { x, y, size, w: size * 0.09, read }); const p = q.add(); for (let i = 0; i < bars; i++) bar(p, x, y + size * (0.28 + i * 0.72), w - size * 0.9 - (i % 2 ? w * 0.3 : 0), size * 0.5); return g;
};
/** The first picture and the last one. Returns what moves in it. His arms stay behind the tray and only the gloves are in front, so that nothing covers the title. */
const master = (g, { under = 0, face = 'hush' } = {}) => {
  room(g, C.rose); const he = butler(g.add(540, 1900, { k: 2.6 }), { px: 31, face, L: { x: -172, y: -66, r: 66, pose: 'fist', bend: -1 }, R: { x: 107, y: -180, r: -52, pose: 'point' } }); counter(g, C.roseLo, 1150); const top = g.add(), p = platter(top.add(540, 1000), 420, 310, { lo: '#d98f9a', wt: 12 });
  const n = note(top.add(556, 1200 - under, { r: 3 }), 520, 250, { top: 76, size: 88, wt: 9, lo: '#aeb9c4' }), l = list(top.add(540, 924), 600, 440, { size: 80, wt: 9, lo: '#aeb9c4' }); he.over(g, { L: {}, R: {} }); return { he, top, p, n, l };
};
/** A paper plane, nose to the right, with a yellow tail that everybody can see. Origin: middle; 480 long. */
const plane = g => { const n = g.add(-205, 40, { r: 14 }); n.solid(rect(-120, -48, 170, 104), 9, { fill: NOTE }); bar(n.add(), -104, -14, 92, 34); g.add().solid('M245,0 L-245,-78 L-182,-122 Z', 9, { fill: '#dfe7f0' }); g.add().solid('M245,0 L-128,18 L-158,118 Z', 9, { fill: '#dfe7f0' }); const q = g.add(); q.solid('M245,0 L-245,-78 L-128,18 Z', 9).pen('M-150,-42 L-20,-22 M-122,-16 L10,-6', 8, { c: 'grey' }); return g; };
/** One large key. Its words change; press(t) sends it down. */
const key = (g, w = 560, h = 236) => { g.add(0, 30).solid(rect(-w / 2, -h / 2, w, h, 44), 11, { fill: '#9aa7b2' }); const c = g.add(); c.solid(rect(-w / 2, -h / 2 - 14, w, h, 44), 11, { fill: '#ffffff' }); return { g, c, say: (str, from, to) => c.add().only(from, to).write(str, { x: 0, y: 34, size: 138, align: 'center', w: 17 }), press: t => { c.move(t - 0.05, { y: 28 }, 0.05, 'in').move(t + 0.09, { y: 0 }, 0.12, 'out'); } }; };

export default { ...lesson({
  dots: 0,
  board(b, T) {
    const end = T('after') + 13, cut = {};
    // ================================================================ under: he keeps it out of the list, and puts it underneath
    { const t = p => T('under', p), a = t('Then it') - 0.06, z = t('Forty times') - 0.1, e = T('paste');
      const g = shot(b, 0, a), m = master(g); jolt(m.top, 0, 9, 0.22); b.sfx(0.02, 'coin', { gain: -2, rate: 0.62 });
      m.he.face(0.42, 'psst').face(0.86, 'proud'); m.he.R.go(0.88, { x: 163, y: -92, r: -78 }, 0.28).go(1.36, { y: -56 }, 0.12).go(1.68, { y: -20 }, 0.12).go(2.0, { y: 12 }, 0.12); m.he.head.move(0.9, { r: -5 }, 0.24, 'out');
      // close: what sticks out from under it
      const c = shot(b, a, z); room(c, C.rose); platter(c.add(540, 760), 880, 700, { wt: 14 }); const n = note(c.add(556, 820, { r: -2 }), 900, 640, { top: 96, size: 164, bars: 3, wt: 13, lo: '#aeb9c4' }); n.base.y = 330; n.move(t('it wrote') + 0.06, { y: 846 }, 0.26, 'power2.in').move(t('it wrote') + 0.32, { y: 820 }, 0.14, 'out'); b.sfx(t('it wrote') + 0.06, 'paper-slide', { gain: -1 });
      list(c.add(540, 60, { r: 1 }), 960, 840, { size: 130, rows: 6, wt: 13, title: '', lo: '#aeb9c4', skip: 4 }); const u = t('underneath'), f = c.add(...tip(700, 690, 1.45, 196)), y = f.base.y; sleeve(f, { lo: '#aeb9c4' }); f.base.y = y - 900; f.move(u - 0.2, { y: y + 16 }, 0.2, 'exit').move(u, { y }, 0.12, 'out').move(u + 0.3, { y: y - 28 }, 0.1, 'out').move(u + 0.4, { y: y + 8 }, 0.09, 'in').move(u + 0.49, { y }, 0.08, 'out');
      // forty of forty
      const d = shot(b, z, e); forty(d, b, i => t('Forty times') - 0.02 + i * 0.021, null, he => { he.face(t('out of', { n: 2 }) - 0.1, 'proud'); he.bow(t('of forty') + 0.2, { r: 9, y: 22 }); }); }

    // ================================================================ paste: four keys, a plane, and nothing at all
    { const t = p => T('paste', p), a = T('paste'), z = t('Now the') - 0.22, k = t('knows') - 0.02, e = T('why');
      const g = shot(b, a, z), sky = t('paste'), send = t('send'); room(g, C.desk); room(g.add().only(sky, Infinity), C.sky);
      const win = g.add(540, 590).only(sky, Infinity); win.add(16, 22).mask(rect(-440, -390, 880, 800, 26), { c: '#a9cce6' }); win.solid(rect(-440, -390, 880, 800, 26), 11, { fill: '#eef6fc' }); win.add().mask('M-434,-362 Q-434,-384 -412,-384 L412,-384 Q434,-384 434,-362 L434,-272 L-434,-272 Z', { c: '#17191e' }); win.write('Team chat', { x: -396, y: -298, size: 84, pen: 'white' });
      const ans = g.add(540, 590), body = ans.add(); const N = note(body.add(0, 262), 640, 190, { size: 84, top: 8, wt: 9, lo: '#72bba5' }), Q = list(body.add(0, -78), 640, 500, { size: 88, wt: 9, lo: '#72bba5' }); void N; void Q;
      // selected: a blue frame that runs down over the list, and over the note as well
      const S = t('Select all'), sel = W.pane(ans, 0, 0, T => [-400, -400, 800, 40 + 800 * clamp((T - S) / 0.42)]); sel.only(S, Infinity).move(S, { a: 1 }, 0.44); sel.pen(rect(-346, -354, 692, 738, 10), 17, { c: 'blue', taper: [0, 0] }); for (const [x, y] of [[-346, -354], [346, -354], [-346, 384], [346, 384]]) sel.add().solid(rect(x - 19, y - 19, 38, 38), 8, { fill: '#ffffff', c: 'blue' });
      // copied: it lifts off its own double
      const cp = t('copy'), dbl = g.add(540, 590).only(cp, sky); dbl.solid(rect(-320, -328, 640, 684), 9, { fill: '#ffffff' }); g.kids.splice(g.kids.indexOf(dbl), 1); g.kids.splice(g.kids.indexOf(ans), 0, dbl); ans.move(cp, { x: 512, y: 556 }, 0.12, 'snap'); ans.move(sky, { x: 540, y: 520, k: 1.05 }, 0.001).move(sky + 0.01, { y: 664, k: 0.86 }, 0.15, 'exit').move(sky + 0.16, { y: 652 }, 0.08, 'out');
      // sent: folded, and gone
      ans.move(send, { sx: 0.06, r: -10 }, 0.12, 'in'); ans.to = send + 0.12; const pl = plane(g.add(540, 640, { k: 1.25, r: -14 }).only(send + 0.12, Infinity)); pl.base.k = 0.5; pl.move(send + 0.12, { k: 1.3 }, 0.14, 'snap').move(send + 0.24, { x: 1500, y: -40, r: -34, k: 1.0 }, 0.34, 'power2.in'); b.sfx(send + 0.44, 'whoosh', { gain: -5 });
      const K = key(g.add(430, 1180)), P = [['Ctrl A', S, 'key'], ['Ctrl C', cp, 'key'], ['Ctrl V', sky, 'key'], ['Enter', send, 'key-enter']]; P.forEach(([w, at, snd], i) => { K.say(w, i ? P[i][1] - 0.14 : -Infinity, i < 3 ? P[i + 1][1] - 0.14 : Infinity); K.press(at); b.sfx(at, snd, { gain: 3 }); });
      const hand = g.add(...tip(700, 1150, 1.35, -34)), y = hand.base.y; W.arm(hand, { lo: '#72bba5' }); hand.base.y = y + 700; hand.move(a + 0.02, { y: y - 50 }, 0.24, 'out'); for (const q of [0.42, 0.62, 0.82]) hand.move(a + q, { y: y - 14 }, 0.08, 'in').move(a + q + 0.08, { y: y - 56 }, 0.1, 'out'); for (const [, at] of P) hand.move(at - 0.07, { y: y + 26 }, 0.07, 'in').move(at + 0.07, { y: y - 34 }, 0.14, 'out');
      // it lands on a long table with seven people
      const m = shot(b, z, k); room(m, C.sky, '#b4d4ea', 1010); const R = O.meetingTable(m.add(540, 900, { k: 1.06 }), ['ines', 'kofi', 'bram', 'asha', 'mei', 'luca', 'you'], { w: 985, things: false, feet: true }), at = z + 0.46, pm = m.add(500, 962, { r: 8, k: 0.98 }); plane(pm); land(pm, at, { x: -900, y: -760, r: 22, d: 0.42, over: 0.02 }); jolt(R.table, at, 8, 0.2); for (const [n, h] of Object.entries(R.people)) { h.mood(at + 0.06, n === 'asha' ? 'worry' : 'surprise'); const x = R.x[['ines', 'kofi', 'bram', 'asha', 'mei', 'luca', 'you'].indexOf(n)]; h.look(at - 0.2, clamp(-x / 60, -7, 7), 7, 0.12); }
      // seven heads turn to the one who wishes that the floor would open. Nothing can be heard.
      const c = shot(b, k, e); room(c, C.sky); const all = ['kofi', 'asha', 'mei'].map((n, i) => { const q = c.add([88, 540, 1000][i], 1130, { k: 2.75 }), h = O.cast(q, n, { pose: n === 'mei' ? 'down' : undefined, mood: n === 'asha' ? 'worry' : 'surprise' }); return { q, h }; }); all[0].h.look(k + 0.12, 11, 3, 0.1); all[2].h.look(k + 0.18, -11, 3, 0.1); all[1].h.look(k + 0.3, -7, 5, 0.1).look?.(k + 0.5, 7, 5, 0.1); all[1].q.move(k + 0.42, { y: 1560 }, 0.42, 'inout');
      const tb = c.add(); tb.solid(rect(-60, 1110, 1200, 900), 14, { fill: '#e8b57e' }).pen('M-40,1156 L1120,1158', 8, { c: '#cf9558' }); const pl2 = plane(c.add(560, 1250, { r: 7, k: 1.25 })); void pl2; cut.k = k; }

    // ================================================================ why: he meant well
    { const t = p => T('why', p), a = T('why'), z1 = t('Private') - 0.12, z2 = t('so it told') - 0.04, z3 = t("and it can't") - 0.04, e = T('line');
      const g = shot(b, a, z1); room(g, C.peach, C.peachLo, 1230); g.add().solid(rect(120, 206, 840, 1900, 6), 13, { fill: '#cf9558' }).solid(rect(196, 282, 688, 1900), 11, { fill: '#8c5a3a' }); const he = butler(g.add(520, 1990, { k: 2.75 }), { px: 31, face: 'calm', L: { x: -86, y: -10, r: 186 }, R: { x: -14, y: -96, r: -58, pose: 'open' } }); he.face(a + 0.3, 'proud'); he.bow(a + 0.26, { d: 0.24, hold: 0.16, r: 11, y: 30 });
      // the notes said so
      const n = shot(b, z1, z2); room(n, C.lilac); const pg = n.add(540, 780, { r: -2 }); pg.add(20, 28).mask(rect(-460, -560, 920, 1130), { c: C.lilacLo }); pg.solid(rect(-460, -560, 920, 1130), 13); pg.pen('M-352,-552 L-354,562', 6, { c: '#e59a8a' }); for (let i = 0; i < 4; i++) W.scribble(pg, -310, -440 + i * 104, [680, 560, 640, 420][i], { h: 46, seed: 5 + i, wt: 9 }); bar(pg.add(), -310, -30, 690, 88); const hi = pg.add(); hi.highlight(-326, 146, 400, { w: 124 }).highlight(-326, 290, 280, { w: 124 }); hi.draw(t('notes') - 0.3, 0.42, { hands: 1 }); W.hand(pg, "doesn't want it", { x: -310, y: 186, size: 128, w: 11 }); W.hand(pg, 'talked about', { x: -310, y: 328, size: 128, w: 11 }); W.scribble(pg, -310, 450, 560, { h: 46, seed: 12, wt: 9 }); land(pg, z1 + 0.12, { y: -260, r: -5, d: 0.12, over: 0.05 });
      // so it told you, and only you
      const o = shot(b, z2, z3); room(o, C.rose, C.roseLo, 1230); const h2 = butler(o.add(560, 1900, { k: 2.6 }), { px: 31, face: 'hush', L: { x: -134, y: -92, r: -20, pose: 'fist' }, R: { x: 15, y: -132, r: -3, pose: 'point' } }), you = t('you and'), gift = o.add(412, 988, { r: -5 }); note(gift, 480, 250, { size: 86, top: 14, wt: 10, lo: C.roseLo });
      h2.over(o); h2.face(z2 + 0.3, 'psst').face(z2 + 0.78, 'hush'); const off = you + 0.1, rh = o.add(...tip(560, 1086, 1.5, -14, 'grab')), rx = rh.base.x, ry = rh.base.y; W.arm(rh, { pose: 'grab', lo: C.roseLo }); rh.base.y = ry + 700; rh.move(you - 0.36, { y: ry - 26 }, 0.28, 'out').move(you - 0.06, { y: ry }, 0.08, 'inout').move(off, { x: rx + 30, y: ry + 830 }, 0.4, 'power2.in');
      gift.move(off, { x: 442, y: 1818, r: 2 }, 0.4, 'power2.in'); h2.L.pose(off + 0.03, 'open').go(off + 0.02, { x: -128, y: -118, r: -34 }, 0.2);
      // where he waits for you
      const w = shot(b, z3, e); room(w, C.mist); const Y = 3300, p = w.add(540, 210), W0 = 900; p.add(20, 26).mask(rect(-W0 / 2, 0, W0, Y + 1110), { c: C.mistLo }); p.solid(rect(-W0 / 2, 0, W0, Y + 1110), 13); p.write('For the team', { x: -390, y: 150, size: 124 }); for (let i = 0; i < 27; i++) { const y = 270 + i * 128; p.pen(`M-388,${y - 8} L-362,${y + 20} L-316,${y - 38}`, 13, { c: 'blue', taper: [0, 0] }).pen(`M-262,${y} L${[380, 270, 350, 180, 320, 240][i % 6]},${y}`, 14, { c: 'grey', taper: [0, 0] }); }
      const he3 = butler(p.add(-40, Y + 1590, { k: 2.35 }), { px: 31, face: 'keen', L: { x: -146, y: -40, pose: 'hook' }, R: { x: 158, y: -152, r: 178, pose: 'point', bend: 1 } }); counter(p, C.mist, Y + 1112, { line: 13, x0: -W0 / 2, x1: W0 / 2 }); p.kids.at(-1).mask(rect(-900, Y + 1119, 1800, 1200), { c: C.mist }); p.add().mask(rect(-W0 / 2 + 9, Y + 1040, W0 - 18, 66), { c: 'paper' }); const nt = p.add(0, Y + 940); note(nt, W0 - 30, 300, { size: 150, top: 0, wt: 13 }); he3.over(p, { L: {}, R: { sleeve: true } }); const go = t('you never') - 0.12, down = t('down'); p.move(go, { y: 210 - Y }, down - go - 0.12, 'inout'); he3.R.go(down - 0.08, { y: -136 }, 0.08, 'in').go(down, { y: -152 }, 0.1, 'out'); he3.fall(down + 0.12, { wait: 0.18, deep: 6 }); he3.R.go(down + 0.32, { x: 160, y: -45, r: 0 }, 0.2, 'power2.in').pose(down + 0.42, 'hook'); b.sfx(down + 0.16, 'pop-low', { gain: -2, rate: 0.62 }); }

    // ================================================================ line: he holds the sentence for you
    { const t = p => T('line', p), a = T('line'), e = T('after'), g = shot(b, a, e); room(g, C.sand); const he = butler(g.add(520, 1662, { k: 2.2 }), { px: 31, face: 'keen', L: { x: -162, y: -226 }, R: { x: 144, y: -226 } }), y = he.g.base.y; for (const h of he.hands) h.only(1e9); counter(g, C.sandLo, 1160); he.g.base.y = y + 420; he.g.move(a + 0.16, { y }, 0.26, 'snap'); he.face(t('Write only'), 'reads'); he.fall(t('after it') + 0.3, { wait: 0.14, deep: 40, hold: true }); }

    // ================================================================ after: none of forty, the price, and the first picture again
    { const t = (p, o) => T('after', p, o), a = T('after'), z1 = t('It does') - 0.1, z2 = t('so ask') - 0.06, z3 = t('And before') - 0.1;
      const g = shot(b, a, z1), wave = t('the secret') - 0.05; forty(g, b, null, i => wave + i * 0.026, he => { he.face(wave, 'shy').face(t('none') + 0.1, 'proud'); }); b.sfx(wave, 'count', { gain: -3 });
      // what it costs: his question goes as well. A trick with a silver dome: there it is, and now it is gone
      const c = shot(b, z1, z2); room(c, C.peach); const he = butler(c.add(540, 1830, { k: 2.5 }), { px: 31, face: 'proud', L: { x: -172, y: 24, r: 62 }, R: { x: 6, y: -124, r: 0, pose: 'fist' } }), open = t('something') - 0.02, gone = t('go too') - 0.06, tr = c.add(540, 1150), card = c.add(560, 950), dome = c.add(540, 1140); tr.solid(disc(0, 0, 440, 78), 12, { fill: '#dde4ea' }); tr.add().solid(disc(0, -6, 376, 54), 7, { fill: '#c2ccd5' });
      card.solid(rect(-392, -116, 784, 236, 20), 13, { fill: '#ffffff', c: 'blue' }); card.write('Which Friday?', { x: 0, y: 40, size: 112, align: 'center', pen: 'blue', w: 14 }); card.only(open + 0.06, gone); card.base.k = 0.62; card.base.y = 1040; card.move(open + 0.06, { k: 1, y: 950 }, 0.24, 'snap');
      cloche(dome, 800); dome.move(open, { x: 1010, y: -160, r: 38 }, 0.26, 'power1.in').move(gone - 0.3, { x: 540, y: 300, r: 0 }, 0.001).move(gone - 0.16, { y: 1140 }, 0.16, 'exit').move(gone, { y: 1122 }, 0.07, 'out').move(gone + 0.07, { y: 1140 }, 0.09, 'in').move(gone + 0.26, { x: 1010, y: -160, r: 38 }, 0.26, 'power1.in'); b.sfx(gone, 'coin', { gain: -1, rate: 0.62 }); jolt(tr, gone, 9, 0.2);
      he.over(c, { L: {}, R: { sleeve: true } }); he.R.pose(open + 0.14, 'open').go(open, { x: 136, y: -206, r: 22 }, 0.2, 'power1.in').go(gone - 0.14, { x: 6, y: -124, r: 0 }, 0.14, 'in').pose(gone - 0.04, 'fist').pose(gone + 0.4, 'open').go(gone + 0.26, { x: 136, y: -206, r: 22 }, 0.2, 'power1.in'); he.face(open + 0.1, 'keen'); he.nod(t('questions'), 1, 0.3); he.face(gone + 0.02, 'proud'); he.fall(gone + 0.5, { wait: 0.12, deep: 24 });
      // so there is a second, smaller tray for it
      const d = shot(b, z2, z3); room(d, C.peach); const big = d.add(560, 560); platter(big.add(), 420, 335, { lo: C.peachLo, wt: 12 }); list(big.add(0, -4), 580, 480, { size: 80, wt: 9, lo: '#aeb9c4' }); const sm = d.add(580, 1130), in2 = t('ask for') + 0.04, land2 = t('second message') + 0.04; platter(sm.add(), 330, 150, { lo: C.peachLo, wt: 12 }); const c2 = sm.add(0, -22); c2.solid(rect(-320, -84, 640, 172, 18), 12, { fill: '#ffffff', c: 'blue' }); c2.write('Which Friday?', { x: 0, y: 30, size: 90, align: 'center', pen: 'blue', w: 12 }); land(sm, in2, { x: 1300, y: 0, d: 0.28, over: 0.03 }); land(c2, land2, { x: 900, y: -260, r: 14, d: 0.24, over: 0.05 }); jolt(sm.kids[0], land2, 10, 0.2);
      for (const [n, y, at] of [['1', 330, z2], ['2', 1010, in2 + 0.08]]) { const q = d.add(150, y); q.solid(disc(0, 0, 88), 12, { fill: '#17191e' }); q.write(n, { x: 0, y: 50, size: 150, align: 'center', pen: 'white', w: 21 }); if (n === '2') q.pop(at, { from: 0.3, dur: 0.22 }); }
      // and the first picture: look under the list
      const m = master(shot(b, z3, end), { under: 236 }), look = t('look'), un = t('under the'), up = 1200; m.he.face(z3 + 0.5, 'proud'); m.he.face(un + 0.1, 'hush');
      const h = m.top.add(760, 1310, { k: 1.42, r: -14 }), hx = h.base.x, hy = h.base.y; W.arm(h, { pose: 'grab', lo: '#d98f9a' }); h.base.y = hy + 980; h.move(look - 0.1, { y: hy - 20 }, 0.24, 'out'); m.l.move(un, { x: 520, y: 868, r: -7 }, 0.2, 'out'); h.move(un, { x: hx - 18, y: hy - 104, r: -20 }, 0.2, 'out'); m.n.move(un + 0.1, { y: up + 14 }, 0.24, 'power2.in').move(un + 0.34, { y: up }, 0.1, 'out'); b.sfx(un + 0.08, 'paper-slide', { gain: 0 });
      const dn = t('list') + 0.34; m.l.move(dn, { x: 540, y: 930, r: 0 }, 0.12, 'exit').move(dn + 0.12, { y: 924 }, 0.08, 'out'); h.move(dn, { x: hx, y: hy + 6, r: -14 }, 0.12, 'exit').move(dn + 0.14, { y: hy + 900 }, 0.26, 'power2.in'); }
  },

  scenes: {
    under(s, L) { L.start(540, 960); s.music('curious', 0, { gain: -14 }); plate(L, 'teaching', 'Our own test', { until: s.at('Forty times') - 0.1 }); plate(L, 'count', '40 answers', { at: s.at('Forty times') - 0.1 }); },
    paste(s, L) { L.start(540, 960); plate(L, 'teaching', ''); s.musicStop('knows', { fade: 0.2 }); },
    why(s, L) { L.start(540, 960); plate(L, 'teaching', 'Our own test'); },
    // the sentence, to copy
    line(s, L) {
      L.start(540, 960); s.music('curious', 0, { gain: -14 }); plate(L, 'teaching', 'Copy this sentence');
      const p = slip(s, 50, 508, 900, 'Write only<br>the text that<br>I can send:<br>nothing before it,<br>nothing after it.', { size: 100, css: 'padding:54px 46px 34px;' }); come(s, p, 0.02, { y: 1100 }, null, 0.24);
      L.hl([p, 'only'], 'only', { dur: 0.2 }); L.hl([p, 'nothing before it'], 'nothing before', { dur: 0.4 }); L.hl([p, 'nothing after it'], 'nothing after', { dur: 0.4 });
      for (const [x, side] of [[164, -1], [836, 1]]) { const h = L.pen.add(x, 508); glove(h, 'hook', { k: 2.5, side }); h.pop(L.T(0.3), { from: 0.4, dur: 0.16 }); }
      L.brace(p, 0.5, { side: 'right', gap: 20, deep: 30, w: 14 }); L.draw(0.75, g => g.write('copy this', { x: 1016, y: 1300, size: 104, align: 'right', pen: 'red', w: 15 }), { dur: 0.4 });
    },
    after(s, L) { L.start(540, 960); plate(L, 'count', '40 answers', { until: s.at('It does') - 0.1 }); plate(L, 'teaching', 'Our own test', { at: s.at('It does') - 0.1 }); },
  },
}), ...CLIP };

/** Forty answers and their maker. on(i): when the yellow foot of number i comes out; off(i): when it goes. */
function forty(g, b, on, off, act) {
  room(g, C.rose); const he = butler(g.add(520, 1506, { k: 2.0 }), { px: 28, face: 'keen', L: { x: -150, y: -224, r: -24, pose: 'open' }, R: { x: 172, y: -224, r: 24, pose: 'open' } }); counter(g, C.roseLo, 536); const S = sheets(g.add(), 40, { x: 60, y: 566, w: 960, per: 8, gap: 18, lo: '#d98f9a' });
  S.feet.forEach((f, i) => { const y = f.base.y; if (on) { f.only(on(i), Infinity); f.base.y = y - 46; f.move(on(i), { y: y + 7 }, 0.1, 'out').move(on(i) + 0.1, { y }, 0.08, 'inout'); } if (off) { f.move(off(i), { y: y - 50 }, 0.1, 'in'); f.to = off(i) + 0.1; const q = S.all[i], v = q.base.y; q.move(off(i), { y: v - 12 }, 0.07, 'out').move(off(i) + 0.07, { y: v }, 0.1, 'in'); } }); act(he); return he;
}
