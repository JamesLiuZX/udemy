// The first seventy seconds: your share in the app, Apple's list without you, 1968, the new list, four boxes.
import { screens, clamp, lerp } from 'kit';
import { track, stepped, dice, strew, art, curve, part, HUE } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';
import * as W from './world.js';
import * as M from './master.js';
import { INK, YOU, LOST, VAULT, DEEP, PAPER, GREY, MONEY } from './world.js';

export const PLATE = 'Recreated for teaching. Not a result, not advice.', TENK = 'Apple, Form 10-K, 3 November 2026';

// ------------------------------------------------------------------ what register and cede share: the last page of Apple's list
export const LAST = { x: 0, y: 0, top: 44, n: 6, bottom: 420, hidden: 3 }, HL = LAST.top + LAST.n * W.REG.row + LAST.bottom, rowY = i => LAST.y - HL / 2 + LAST.top + (i + 0.5) * W.REG.row;
/** The hand on line i of the last page. The names are the same in every shot that shows these lines. */
const SEED = i => 31 + i * 3;
export const lastPage = (d, o = {}) => d.add(W.regPage('last', { rows: [3, 4, 5, 6, 7, 8].map((n, i) => ({ no: '21,45' + n, ...(i === LAST.hidden ? {} : { seed: SEED(i) }) })), top: LAST.top, bottom: LAST.bottom, k: 1.7 }), { x: LAST.x, y: LAST.y, lift: 6, thick: 5, ...o });
export const NAMEX = -W.REG.w / 2 + W.REG.name + 330, REST = { x: 330, y: rowY(6) + 150, r: -5 };
export const bigCard = () => W.nameCard('YOUR NAME', { size: 84, k: 2 });
/** The strip that lies over one name of the page, and over nothing else. */
export const slipOver = (d, o) => d.add(W.lineStrip('', { w: 760, h: 112, k: 2, hue: VAULT }), { x: NAMEX + 40, y: rowY(LAST.hidden) - 2, z: 4, r: -0.5, lift: 3, thick: 2, ...o });

export default {
  // Say you own one Apple share. Open the app, and there it is, right next to your own name.
  async app(s) {
    const [d, cam] = await M.set(s, { x: 960, y: 540, zoom: 1, ground: 'desk' }), open = s.at('Open the app'), there = s.at('there it is'), next = s.at('right next');
    screens.label(s, 'money', PLATE);
    // Everything lies on a shut book. Its label is under the phone: the next scene takes the phone away
    const book = W.cover({ k: 1.6 }), under = (x, y, k, o) => d.add(book, { x: x - 860 * k, y, px: 0, k, z: -5, lift: 10, thick: 12, ...o }); under(598, 540, 1.1, { to: open });
    // 1. The phone, your name, and one share of paper
    const K = 1.16, P = { x: 610, y: 92 + W.PHONE.h * K / 2 }, ph = d.add(W.phone({ k: 2 }), { ...P, k: K, r: -1.6, lift: 14, thick: 5, to: open });
    ph.says('Apple', { x: W.PHONE.row.x + 246, y: W.PHONE.row.y + 122, size: 100, face: 'label' }).says('1 share', { x: W.PHONE.row.x + 248, y: W.PHONE.row.y + 200, size: 64, face: 'label' });
    const c = W.nameCard('YOUR NAME', { size: 124, k: 2.4 }), mine = d.add(c, { x: 1400, y: 690, r: -3.2, z: 4, lift: 10, thick: 4, to: open }); mine.says('YOUR NAME', { ...c.text, face: 'typed' });
    const cert = d.add(A.certificate({ k: 1.6 }), { x: 1450, y: 300, r: 4, k: 0.52, z: 2, lift: 4, to: open }).slap('one Apple share', { dx: 260, dy: -120, r: 16, gain: -2 }); void cert;
    // 2. The app opens: one line, and beside it your card
    const X = 6000, two = { x: X, y: 0 }, ph2 = d.add(W.phone({ k: 2, empty: true }), { x: two.x, y: two.y + W.PHONE.h / 2 - 40, lift: 14, thick: 5, from: open }), R = W.PHONE.row; under(X, 300, 0.95, { from: open }); cam.cut({ x: X + 70, y: 250, zoom: 1.62 }, open).to({ x: X + 100, y: 233, zoom: 1.72 }, open, 1.7, 'none');
    ph2.says('Your shares', { x: 66, y: 190, size: 70, face: 'label', from: open }); s.sfx('click-soft', open, { gain: -2 });
    const line = ph2.add(W.phoneRow(), { x: R.x + R.w / 2, y: R.y + R.h / 2, flat: false, lift: 1, from: there }); line.ky.start(0.03).to(1, there, 0.2, 'out'); line.says('Apple', { x: 246, y: 122, size: 100, face: 'label', from: there + 0.2 }).says('1 share', { x: 248, y: 200, size: 64, face: 'label', from: there + 0.2 }); 
    const c2 = d.add(c, { x: X + 690, y: 354, r: -1.4, z: 5, lift: 5, thick: 3, k: 0.9 }).slide(next, { dx: 900, dy: 60, r: 7, dur: 0.36, sfx: null }); c2.says('YOUR NAME', { ...c.text, face: 'typed', from: next + 0.3 });
    cam.to({ x: X + 380, y: 274, zoom: 1.5 }, next, 0.5).to({ x: X + 690, y: 354, zoom: 2.42 }, next + 0.62, s.dur - next - 0.62, 'inout');
    s.music('minimal', 0, { gain: -14, fade: 0.2 });
  },

  // But Apple keeps its own list. It's called the register, and it's the legal record of who owns the company.
  // There are fourteen and a half billion shares, and 21,458 names on the list. Yours is almost certainly not one of them.
  async register(s) {
    const page = s.on('legal record'), all = s.at('There are fourteen'), run = s.at('21,458'), stop = run + 2.15, yours = s.at('Yours'), not = s.on('not'), FAR = 9000, RUN = -9000, C = 26000, off = s.at('But') - 0.14, open = s.at("and it's the") - 0.42;
    const [d, cam] = await M.set(s, { x: C + 60, y: 0, zoom: 1.02, ground: 'desk' });
    // 1. Under the phone lies a book. It is called the register, and it opens on a page with an empty head: that is where the stamp goes
    const k = 1.2, left = C - W.COVER.w * k / 2, top = 590, first = W.regPage('first', { rows: Array.from({ length: 8 }, (_, i) => ({ seed: 60 + i })), top, bottom: 40, k: 1.3 });
    screens.label(s, 'money', PLATE, { until: off + 0.62 }); const ph = d.add(W.phone({ k: 2 }), { x: left + 860 * k + 8, y: 540, r: -1.6, k: 1.2, z: 8, lift: 14, thick: 5, to: off + 0.7 }), nm = W.nameCard('YOUR NAME', { size: 124, k: 2.4 }), mine = d.add(nm, { x: C + 610, y: 190, r: -3.2, z: 9, lift: 10, thick: 4, to: off + 0.7 });
    ph.y.to(2050, off, 0.6, 'in'); ph.x.to(C - 330, off, 0.6, 'in'); ph.r.to(-11, off, 0.6, 'in'); mine.x.to(C + 1900, off + 0.06, 0.5, 'in'); mine.y.to(420, off + 0.06, 0.5, 'in'); mine.r.to(9, off + 0.06, 0.5, 'in'); s.sfx('paper-slide', off + 0.12, { gain: -2 });
    const pg = d.add(first, { x: left + 14 + first.w * 1.07 / 2, y: -604 + first.h * 1.07 / 2, k: 1.07, z: 1, lift: 6, thick: 14, from: open - 0.1, to: all }), lid = d.add(W.cover({ k: 1.6 }), { x: left, y: 0, px: 0, k, z: 5, lift: 12, thick: 12, to: open + 0.3 });
    lid.kx.to(0.02, open, 0.3, 'in'); lid.says('REGISTER', { x: 520, y: 606, size: 230, from: off + 0.45, to: open }); s.sfx('page', open, { gain: -4 });
    const board = art('endpaper', W.COVER.w, W.COVER.h, g => { g.fillStyle = W.stock(g, '#a9c8d6', 2); g.fillRect(0, 0, W.COVER.w, W.COVER.h); W.hatch(g, (() => { const p = new Path2D(); p.rect(0, 0, 1500, 1040); return p; })(), [0, 0, 1500, 1040], { gap: 22, a: 45, lw: 2, color: '#1c5c8c', alpha: 0.3 }); W.hatch(g, (() => { const p = new Path2D(); p.rect(0, 0, 1500, 1040); return p; })(), [0, 0, 1500, 1040], { gap: 22, a: -45, lw: 2, color: '#1c5c8c', alpha: 0.3 }); g.strokeStyle = '#26343c'; g.lineWidth = 30; g.strokeRect(10, 10, 1480, 1020); }, 0.8);
    const back = d.add(board, { x: left, y: 0, px: 1, k, z: 5, lift: 12, from: open + 0.3, to: all }); back.kx.start(0.02).to(1, open + 0.3, 0.26, 'out');
    cam.to({ x: C + 118, y: 0, zoom: 1.12 }, off + 0.3, open - off - 0.3, 'none').to({ x: C - 40, y: -130, zoom: 0.98 }, open, 0.6).to({ x: C - 40, y: 210, zoom: 0.98 }, s.at('who owns') - 0.12, 0.75).to({ x: C - 40, y: 250, zoom: 0.98 }, s.at('who owns') + 0.63, 1, 'none');
    pg.add(A.rubber(['LEGAL', 'RECORD'], { size: 236, color: DEEP, k: 1.6, seed: 5 }), { x: 800, y: 306, r: -6, blend: 'multiply', z: 6 }).stamp(page, { gain: -5 }); pg.says('LEGAL RECORD', { x: 380, y: 350, size: 170, from: page });

    // 2. Every share there is, and how many
    d.put(strew(A.certificate(), { w: 16000, h: 9200, px: 900, py: 590, seed: 11, x: FAR, y: 0 }), { from: all, to: run - 0.2 }); cam.cut({ x: FAR - 260, y: 40, zoom: 1.15 }, all).to({ x: FAR, y: 0, zoom: 0.165 }, all + 0.12, 1.5, 'inout').to({ zoom: 0.158 }, all + 1.62, 1.1, 'none');
    const big = d.hold(A.strip('14,532,182,000', { size: 334, color: 'deep', k: 1 }), { x: 960, y: 520, r: -0.8, thick: 3, z: 9, to: run - 0.2 }).slap('a half', { dur: 0.17, sfx: null, dy: -80 }); big.says('14,532,182,000', { x: 60, y: 264, size: 334, from: s.at('a half') });
    M.src(s, TENK, 'a half', { until: yours - 0.1 });

    // 3. The names run down the page, and the counter with them
    const t1 = run - 0.2; cam.cut({ x: RUN, y: 0, zoom: 1 }, t1); const q = v => { const u = clamp((v - run) / (stop - run)); return u <= 0 ? 0 : 1 + 21457 * (u < 0.5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2); };
    d.draw((g, t) => { const n = q(t), dn = Math.min(3, Math.abs(q(t + 1 / 60) - q(t - 1 / 60))), R = W.REG, m = dn > 1.2 ? 9 : 1, top = -560, X = RUN - R.w / 2 + 60;
      g.fillStyle = W.stock(g, 'cool', 1); g.fillRect(X, -700, R.w, 1400); g.strokeStyle = '#cf5b45'; g.lineWidth = 2; for (const x of [R.no + 36, R.no + 44, R.right, R.right + 8]) { g.beginPath(); g.moveTo(X + x, -700); g.lineTo(X + x, 700); g.stroke(); }
      const rows = (nn, al) => { const f = nn - Math.floor(nn), base = Math.floor(nn); g.globalAlpha = al; g.strokeStyle = W.LINE; g.lineWidth = 2; for (let j = -1; j < 11; j++) { const y = 330 - (j - 2 + f) * R.row, id = base - j + 2, Y = y; if (id > 21458.5) continue; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + R.w, Y); g.stroke(); if (id < 1) continue; const li = id - 21453; if (li === LAST.hidden) { const st = W.lineStrip('', { w: 760, h: 112, k: 2, hue: VAULT }); g.save(); g.translate(X + NAMEX + 40 - LAST.x + R.w / 2, Y - R.row / 2 - 2); g.rotate(-0.0087); g.drawImage(st.c, -380, -56, 760, 112); g.restore(); } else g.drawImage((li >= 0 ? W.rowOf(SEED(li), 1) : W.regRow(((id * 7) % 12 + 12) % 12, 1)).c, X + R.name - 20, Y - R.row, R.w - R.name + 20, R.row); if (dn < 1.2) A.typeOn(g, id.toLocaleString('en-US'), X + R.no, Y - R.row * 0.27, R.size, { seed: id % 9, align: 'right' }); } };
      for (let i = 0; i < m; i++) rows(n - (i / m) * Math.min(dn, 2.4), m === 1 ? 1 : 0.2); g.globalAlpha = 1; void top; }, { z: 1, step: 0, from: t1, to: yours - 0.1, sign: t => q(t).toFixed(2) });
    const face = W.typedSlip('21,458', { size: 250, padX: 60, padY: 50, k: 1 }), cnt = d.add(face, { x: RUN + 330, y: 40, z: 5, r: -1.4, lift: 16, thick: 4, from: t1, to: yours - 0.1 }); cnt.a = art('counter-blank', face.w, face.h, g => { g.fillStyle = W.stock(g, 'white', 2); g.fillRect(2, 2, face.w - 4, face.h - 4); g.strokeStyle = 'rgba(28,48,40,.35)'; g.lineWidth = 3; g.strokeRect(2, 2, face.w - 4, face.h - 4); }, 1);
    cnt.after = (g, t) => { const v = Math.max(1, Math.round(q(t))).toLocaleString('en-US'); A.typeOn(g, v, face.w - 60, face.line(0), 250, { seed: 2, align: 'right' }); }; cnt.live2 = t => '#' + Math.round(q(t)); cnt.says('21,458', { x: face.x0, y: face.line(0), size: 250, face: 'typed', from: stop });

    // 4. Yours is not one of them
    const p = lastPage(d, { from: yours - 0.1 }); void p; slipOver(d, { from: yours - 0.1 }); cam.cut({ x: 220, y: -60, zoom: 1 }, yours - 0.1); const card = d.add(bigCard(), { x: 990, y: rowY(0), r: 3, z: 6, lift: 6, thick: 3, k: 0.8, from: yours - 0.1 });
    const stops = [0, 1, 2, 4, 5], u0 = yours + 0.08, st = (not - 0.22 - u0) / stops.length; stops.forEach((r, i) => { const u = u0 + i * st; if (i) card.y.to(rowY(r), u, st * 0.42, 'inout'); card.x.to(866, u + st * 0.4, st * 0.24, 'out').to(960, u + st * 0.66, st * 0.2, 'out'); card.r.to(i % 2 ? 1.6 : -1, u + st * 0.4, 0.1); });
    card.to({ x: REST.x, y: REST.y, r: REST.r, k: 1 }, not - 0.2, 0.2, 'fall'); card.h.to(40, not - 0.2, 0.06).to(0, not - 0.07, 0.07); s.sfx('hit', not, { gain: -5 }); s.musicStop(not - 0.15, { fade: 0.25 }); cam.to({ x: 200, y: 60, zoom: 1.02 }, not - 0.4, 0.5);
    card.says('YOUR NAME', { ...card.a.text, face: 'typed', from: not });
  },

  // Your share is there, under a name you've probably never heard of. Cede & Co. On paper, that name owns most of the shares traded in America.
  async cede(s) {
    const [d, cam] = await M.set(s, { x: 200, y: 60, zoom: 1.02 }), name = s.on('Cede'), grow = s.at('On paper'), most = s.at('owns most'), y0 = rowY(LAST.hidden);
    lastPage(d, { to: grow }); const slip = slipOver(d, { to: name }), card = d.add(bigCard(), { ...REST, z: 6, lift: 6, thick: 3, to: grow }), eye = () => card.spot(...card.a.eye, 0);
    M.cord(d, () => { const e = eye(); return [e, [e[0] + 210, e[1] - 40], [e[0] + 200, y0 + 190], [NAMEX + 470, y0 + 20], [NAMEX + 390, y0 - 2]]; }, { p: track(0).to(1, 'Your share is', 0.62, 'inout'), z: 7, w: 13, to: grow });
    cam.to({ x: NAMEX + 90, y: y0 + 20, zoom: 1.9 }, 'under a name', 1.5).to({ zoom: 1.96 }, s.at('under a name') + 1.5, 1, 'none');
    slip.ky.to(0.02, name - 0.12, 0.12, 'in'); const said = W.lineStrip('Cede & Co.', { w: 760, h: 112, size: 96, k: 2.6, hue: VAULT, color: PAPER }), now = d.add(said, { x: NAMEX + 40, y: y0 - 2, z: 4, r: -0.5, lift: 3, thick: 2, from: name, to: grow }); now.ky.start(0.02).set(0.02, name).to(1, name, 0.13, 'out'); now.says('Cede & Co.', { ...said.text, face: 'typed', from: name + 0.1 }); s.sfx('hit', name, { gain: 0 });
    // The line grows until it takes most of the page
    const X = 9000; cam.cut({ x: X, y: 0, zoom: 1 }, grow); const h = track(126).to(842, most, 1.5, 'inout');
    d.draw((g, t) => { const H = h(t), n = 7, at = 3, rest = (1080 - H) / (n - 1), R = W.REG, L = X - 960; g.fillStyle = W.stock(g, 'cool', 1); g.fillRect(L, -540, 1920, 1080); let y = -540; g.lineWidth = 2; for (let i = 0; i < n; i++) { const hh = i === at ? H : rest; if (i === at) { g.fillStyle = W.stock(g, VAULT, 2); g.fillRect(L, y, 1920, hh); const z = clamp(hh * 0.62, 78, 292), w = 10 * z * 0.6; g.font = `700 ${z}px "Courier Prime"`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; g.fillStyle = PAPER; g.fillText('Cede & Co.', L + lerp(430, (1920 - w) / 2, clamp((hh - 126) / 500)), y + hh / 2 + z * 0.225); } else { g.save(); g.beginPath(); g.rect(L, y, 1920, hh); g.clip(); if (i < 6) { const im = W.rowOf(SEED(i), 1), f = Math.max(0.12, hh / R.row); g.drawImage(im.c, L + 410, y, im.w, hh); g.font = `700 ${66 * Math.min(1, f)}px "Courier Prime"`; g.fillStyle = INK; g.fillText('21,45' + (i + 3), L + 110, y + hh * 0.73); } g.restore(); } y += hh; g.strokeStyle = W.LINE; g.beginPath(); g.moveTo(L, y); g.lineTo(L + 1920, y); g.stroke(); } g.strokeStyle = '#cf5b45'; for (const x of [372, 380]) for (const [a, b] of [[-540, -540 + at * rest], [-540 + at * rest + H, 540]]) { g.beginPath(); g.moveTo(L + x, a); g.lineTo(L + x, b); g.stroke(); } }, { z: 1, from: grow, step: 0, sign: t => h(t).toFixed(1) });
    const twin = d.add(art('none', 1920, 1080, () => {}, 0.1), { x: X, y: 0, flat: true, from: grow }); twin.says('Cede & Co.', { x: 960 - 5 * 292 * 0.6, y: 540 + 292 * 0.225, size: 292, face: 'typed', from: most + 1.4 });
    M.src(s, 'SEC, 31 December 2015. Mayer Brown, 5 December 2024', grow + 0.3);
  },

  // It's there because of 1968, when the New York Stock Exchange had to shut on Wednesdays.
  async paper(s) {
    const year = s.at('1968'), nyse = s.at('when the'), shut = s.on('shut'), wed = s.at('Wednesdays'), X = 9000; const [d, cam] = await M.set(s, { x: 960, y: 540, zoom: 1, ground: t => (t < nyse ? 'pink' : '#ffe995'), rules: 0 });
    // The year is buried
    '1968'.split('').forEach((c, i) => { const a = A.digit(c, { size: 860, w: 452, h: 780, color: 'ink', k: 1.1, seed: i }); d.add(a, { x: 236 + i * 482, y: 474, r: [-1.4, 1, -0.6, 1.6][i], z: 30, lift: 6, thick: 5, to: nyse }).slap(year + 0.02 + i * 0.12, { sfx: null, h: 160, dy: -60 }); });
    const r = dice(12), rain = (n, from, len, z, y0, y1) => { for (let i = 0; i < n; i++) { const u = i / n, p = d.add(W.paper68(i + z, 0.9), { x: r(-60, 1980), y: lerp(y0, y1, u) + r(-120, 90), r: r(-26, 26), k: r(0.62, 0.86), z: z + i, lift: 5, to: nyse }); p.slap(from + len * u ** 0.8, { h: 260, k: 1.3, r: r(-30, 30), dx: r(-90, 90), dy: -190, dur: 0.18, sfx: null }); } }; rain(20, 0.12, year - 0.35, 1, 1100, 620); rain(26, year + 0.6, nyse - year - 0.72, 40, 1180, 560); s.sfx('paper-stack', year + 0.62, { gain: -5 });
    // The Exchange, drawn, and its doors
    cam.cut({ x: X, y: 0, zoom: 1.06 }, nyse).to({ x: X - 90, y: 20, zoom: 1.13 }, nyse, shut - nyse, 'none'); const o = { from: nyse, z: 1 }; d.add(W.exchangeBack(), { x: X, y: 0, flat: true, ...o });
    M.gates(d, { x: X, shut, from: nyse }); d.add(W.exchange({ k: 1.5 }), { x: X, y: 0, from: nyse, z: 3, lift: 26 }).says('NEW YORK STOCK EXCHANGE', { x: 230, y: 427, size: 74, face: 'label', from: nyse });
    s.sfx('latch', shut, { gain: 0 }).sfx('thump', shut, { gain: -6 });
    // The Wednesdays fall out of June
    const m = W.month('JUNE', 6, 30, { holes: [12, 19, 26], hue: LOST, k: 1.4 }), cal = d.hold(m, { x: 1360, y: 470, r: 2.4, k: 0.94, z: 20, lift: 30, thick: 5 }).slap(wed, { dx: 420, dy: 60, r: 12, sfx: null }); cal.says('JUNE 1968', { x: 34, y: 140, size: 142, from: wed });
    [12, 19, 26].forEach((n, i) => { const [cx, cy] = m.cell(n), u = wed + 0.24 + i * 0.17, q = cal.add(W.day(n), { x: cx, y: cy, flat: false, z: 3 }); q.y.to(cy + 1100, u, 0.52, 'power2.in'); q.x.to(cx + [-60, 40, 90][i], u, 0.52, 'none'); q.r.to([38, -26, 50][i], u, 0.52, 'none'); q.h.to(60, u, 0.2); });
    s.music('archive', 0.05, { gain: -13, fade: 0.1 });
  },

  // And in October, Wall Street started a new kind of list, for some of those same shares. I'll show you how it works. It isn't advice about
  // your money. The new list is called a blockchain, and many computers share the job of keeping it. A line on it is a token. And a share that
  // gets one is called tokenised. So when you buy the token, whose name goes on Apple's list?
  async token(s) {
    const ring = s.at('started a new'), talk = s.at("I'll show you"), back = s.at('The new list'), chain = s.at('blockchain'), many = s.at('and many'), job = s.at('the job'), line = s.at('A line on it'), tok = s.at('a token'), share = s.at('And a share'), gets = s.at('gets one'), named = s.on('tokenised'), buy = s.at('So when you buy'), whose = s.at('whose name'), list = s.at('list', { n: 3 });
    const R = 9000, Q = 18000, C = 27000, L = 36000, [d, cam] = await M.set(s, { x: 960, y: 540, zoom: 1, ground: t => (t >= share && t < buy ? 'pink' : t >= buy && t < whose ? '#ffe995' : t >= ring && t < share ? '#cfe6ef' : 'desk') });
    // 1. A day in October
    d.add(W.cover({ k: 1.6 }), { x: 470, y: 560, r: -3, lift: 12, thick: 14, to: ring }); const lf = d.add(W.leaf('OCTOBER 2026', '28', 'WEDNESDAY', { k: 1.5 }), { x: 1290, y: 500, r: 3, z: 3, k: 1.12, lift: 14, thick: 6, to: ring }).slap('October', { sfx: null, dx: 120, r: 14 }); lf.says('OCTOBER 2026', { x: 60, y: 126, size: 100, face: 'label', from: s.at('October') }).says('28', { x: 190, y: 570, size: 430, from: s.at('October') });
    cam.to({ x: 1040, y: 530, zoom: 1.06 }, 0, 2.4, 'none');
    // 2. A second kind of list is dealt on the desk, and some of the same shares go into it
    cam.cut({ x: R, y: 20, zoom: 1.16 }, ring).to({ x: R, y: 0, zoom: 1 }, ring, 1.3, 'out'); const wrote = t => clamp((t - job) / 0.62), cards = M.ring(d, { x: R, y: 0, deal: ring + 0.12, line: (i, t) => wrote(t), tick: (i, t) => clamp((t - job - 0.75 - ((i * 5) % 12) * 0.035) / 0.2), from: ring, to: line, res: 2.6 }); void cards;
    [[-190, 40, -9], [180, 30, 7], [0, -10, -1]].forEach(([x, y, r], i) => { const p = d.add(A.certificate({ k: 1.3 }), { x: R + x, y, r, k: 0.36, z: 2 + i, lift: 4, to: chain + 0.12 }); p.slap(s.at('some of those') + i * 0.2, { sfx: null }); });
    // 3. What this film is not. Room for two lines about the presenter's own interests
    const edu = W.typedSlip(['Education only.', 'Not advice.'], { size: 92, padX: 70, padY: 56, k: 1.4 }), e = d.hold(edu, { x: 960, y: 370, r: -1, z: 40, lift: 30, thick: 4, to: back }).slide(talk, { dx: 1500, dy: 0, r: 5, dur: 0.42, sfx: null }); e.says('Education only.', { x: 70, y: edu.line(0), size: 92, face: 'typed', from: talk + 0.4 }).says('Not advice.', { x: 70, y: edu.line(1), size: 92, face: 'typed', from: talk + 0.4 });
    const own = W.typedSlip(['interests: to be filled in', 'by the presenter'], { size: 44, padX: 44, padY: 34, k: 1.6, color: GREY, tint: 'manila' }), f = d.hold(own, { x: 980, y: 660, r: 0.8, z: 39, lift: 26, thick: 3, to: back }).slide(talk + 0.5, { dx: 1500, dy: 0, r: 5, dur: 0.42, sfx: null }); f.says('interests: to be filled in', { x: 44, y: own.line(0), size: 44, face: 'typed', from: talk + 0.9 }).says('by the presenter', { x: 44, y: own.line(1), size: 44, face: 'typed', from: talk + 0.9 });
    e.x.to(-1100, back - 0.3, 0.3, 'in'); f.x.to(-1100, back - 0.24, 0.24, 'in');
    // 4. The new list has a name, and many keepers who write the same line at the same moment
    d.add(W.table(290, { k: 2 }), { x: R, y: 0, z: 9, lift: 8, thick: 5, from: chain - 0.2, to: line }).slap(chain + 0.02, { sfx: null, h: 120 }); const w = W.slipLabel('BLOCKCHAIN', { size: 122, padX: 34, padY: 26, k: 1.6, bg: '#1c4a66' }), wd = d.add(w, { x: R, y: 0, z: 10, r: -2, lift: 6, thick: 3, from: chain, to: line }); wd.says('BLOCKCHAIN', { x: 34, y: w.base, size: 122, face: 'label', from: chain });
    cam.to({ x: R + 180, y: 366, zoom: 2.05 }, many, 1.2); 
    // 5. One line of it, and what is punched out there
    const one = W.ringCard(3, { k: 5 }), H = [246, 119], card = d.add(one, { x: Q, y: 0, r: -1, lift: 6, from: line, to: share }), pop = tok + 0.02; card.after = (g, t) => { W.ringLine(g, 1, 0); if (t >= pop) { g.save(); g.beginPath(); g.arc(H[0], H[1], 41, 0, 7); g.fillStyle = '#8fa79b'; g.fill(); g.clip(); g.strokeStyle = 'rgba(16,34,26,.5)'; g.lineWidth = 13; g.beginPath(); g.arc(H[0] + 5, H[1] + 7, 47, 0, 7); g.stroke(); g.restore(); } }; card.live2 = t => (t >= pop ? 'h' : ''); cam.cut({ x: Q + 14, y: -2, zoom: 4.6 }, line).to({ zoom: 4.9 }, line, pop - line, 'none').to({ x: Q + 92, y: 0, zoom: 4.5 }, pop, 0.5);
    const tk = d.add(W.token({ k: 3 }), { x: Q - 165 + H[0], y: -115 + H[1], k: 0.32, z: 3, from: pop, to: share }); tk.to({ k: 0.52, h: 60, x: Q + 196, y: -34 }, pop, 0.26, 'out').to({ h: 16, k: 0.48 }, pop + 0.26, 0.16, 'in');
    // 6. A share that gets one
    const ce = d.add(A.certificate({ k: 1.8 }), { x: C, y: -10, r: -2, k: 1.02, lift: 14, thick: 4, from: share, to: buy }), tk2 = ce.add(W.token({ k: 2.6 }), { x: 1180, y: 250, r: 8, k: 1.35, z: 4, flat: false, lift: 5 }).slap(gets, { sfx: null }); void tk2; ce.add(A.clip(2.4), { x: 1290, y: 80, r: 14, k: 1.5, z: 5, flat: false, from: gets + 0.22 }); cam.cut({ x: C, y: 0, zoom: 1.05 }, share).to({ zoom: 1.09 }, share, buy - share, 'none');
    ce.add(A.rubber('TOKENISED', { size: 236, color: YOU, k: 1.8, seed: 4, wear: 0.1 }), { x: 700, y: 640, r: -7, blend: 'multiply', z: 6 }).stamp(named, { gain: -6 }); ce.says('TOKENISED', { x: 280, y: 720, size: 236, from: named });
    // 7. You buy it. And Apple's list?
    const nc = W.nameCard('YOUR NAME', { size: 150, k: 1.8 }), mine = d.add(nc, { x: L - 180, y: 40, r: -2, lift: 10, thick: 5, from: buy, to: whose }); mine.says('YOUR NAME', { ...nc.text, face: 'typed', from: buy }); const tk3 = d.add(W.token({ k: 2.6 }), { x: L + 620, y: -30, r: 6, k: 1.7, z: 3, lift: 8, thick: 4, from: buy, to: whose }); tk3.slide(s.at('the token') - 0.1, { dx: 900, dy: 420, r: 50, dur: 0.4, sfx: null }); [[492, 34], [636, -66], [668, 104]].forEach(([x, y], i) => { const u = s.at('you buy') + 0.06 + i * 0.05, c = d.add(W.coin({ R: 92, k: 2 }), { x: L + x, y, r: [-12, 20, 6][i], k: 1.15, z: 4 + i, lift: 5, thick: 6, from: buy, to: whose }); c.x.to(L + x + 1100, u, 0.42, 'in'); c.y.to(y - 560, u, 0.42, 'in'); c.r.to(140, u, 0.42, 'in'); }); cam.cut({ x: L, y: 0, zoom: 1.02 }, buy).to({ zoom: 1.06 }, buy, whose - buy, 'none');
    const T = 46000, book = M.steps(d, { x: T, y: 0, books: ['top'], you: false, thread: null, lines: { top: null }, from: whose, k: 3 }).top, [lx, ly] = M.lineAt('top', T); cam.cut({ x: lx - 262, y: ly - 18, zoom: 1.84 }, whose);
    const flips = [['Cede & Co.', whose], ['YOUR NAME', whose + 0.36], ['Cede & Co.', whose + 0.7], ['YOUR NAME', whose + 1.02], ['?', list]]; let old = null; flips.forEach(([n, u], i) => { old = i ? M.turn(book, old, n, u, { sfx: n === '?' ? 'paper-flip' : null, gain: -4, k: 3, read: n === '?' ? u : 1e4, ...(n === '?' ? { size: 104, align: 'center' } : {}) }) : M.strip(book, n, { from: u, k: 3 }); });
    s.music('minimal', 0.1, { gain: -14 }); s.musicStop(whose + 0.1, { fade: 0.4 });
  },

  // Four different things get sold as a stock token. Picture four boxes, with the same famous name on the lid, and the same price on the tag.
  // Only one of them puts your name on that list.
  async promise(s) {
    const box = s.at('Picture four'), lids = s.at('with the same'), tags = s.at('and the same price'), only = s.at('Only one'), X = [-705, -235, 235, 705], K = 0.66; const [d, cam] = await M.set(s, { x: 0, y: 0, zoom: 1.06, ground: '#ffe995', rules: 0 });
    // Four tokens. Nothing tells them apart
    X.forEach((x, i) => { const t = d.add(W.token({ k: 2.4 }), { x, y: [-96, -60, -92, -66][i], r: [-5, 4, -2, 6][i], k: 1.76, lift: 6, thick: 5, to: 'four boxes' }).slap(s.at('Four different') + i * 0.2, { sfx: 'coin', gain: -8 - i, r: 30 }); void t; });
    const lb = W.slipLabel('STOCK TOKEN', { size: 190, padX: 50, padY: 36, k: 1.4, bg: INK }), sl = d.add(lb, { x: 0, y: 300, r: -1.4, z: 5, lift: 8, thick: 4 }).slap('a stock token', { sfx: null }); sl.says('STOCK TOKEN', { x: 50, y: lb.base, size: 190, face: 'label', from: 'a stock token' }); sl.y.to(900, box + 0.1, 0.3, 'in'); cam.to({ zoom: 1 }, 0, 3, 'none');
    // Four boxes come down on them
    const b = M.boxes(d, { at: X.map(x => [x, -20]), k: K, z: 10, tags: false, from: 0, res: 2 }); b.forEach((q, i) => { const u = s.at('four boxes') - 0.1 + i * 0.13; for (const p of [q.body, q.lid]) p.slap(u, { sfx: null, h: 300, k: 1.2, r: i % 2 ? 4 : -4, dy: -160 }); });
    cam.to({ x: X[0] + 170, y: -42, zoom: 2.05 }, lids, 0.5).to({ x: X[3] - 170, y: -42, zoom: 2.05 }, lids + 0.62, tags - lids - 0.72, 'inout').to({ x: 0, y: 0, zoom: 1 }, tags - 0.06, 0.55);
    // The same tag on each
    b.forEach((q, i) => { const T = W.priceTag('SAME PRICE', { k: 2.4, size: 58 }), p = d.add(T, { x: q.X + 26, y: q.Y + 372 * K + 40, r: [4, 3, 5, 3][i], z: 20, k: 1.0, lift: 3, thick: 2 }), u = s.at('same price') + i * 0.16; p.slap(u, { sfx: null, dy: -70, h: 90 }); p.says('SAME PRICE', { x: 72, y: 66, size: 58, face: 'label', from: u }); });
    // Only one of them. The lid lifts by a finger, and there is something blue in it
    b[0].peek(s.at('puts your'), 1.2, { dx: 236, dy: -26, r: 4 }); cam.to({ x: X[0] + 150, y: 30, zoom: 1.85 }, only, 0.8).to({ x: 0, y: 0, zoom: 1 }, s.dur - 0.42, 0.42); s.sfx('knock', s.at('puts your') + 1.25, { gain: -5 });
    s.music('curious', 0, { gain: -13, fade: 0.3 });
  },
};
