// "Who owns your shares?" in the ledger look: an investigator's desk.
//
// One length of red twine runs through the whole film. It is you. It ties your one share, threads your name tag, leads to
// the register, is pulled off the list, laces the blockchain together, asks the question and ends as the empty line.
// Black is the record, green the shares, blue the token, red you and the verdict. All places lie on the same desk: scenes that
// share a set build it with the same function, so the cut between them cannot be seen.
import { source, sim, clamp } from 'kit';
import { bring, papers, desk, camera, track, stepped, dice, HUE, art, strew, curve, even, twine, part, pulled } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';

const SOURCE_10K = 'Apple Form 10-K, shares and holders of record as of 23 October 2026', RED = '#e2371a';
const thick = (sc, px = 13) => px / sc;                                             // twine keeps its thickness on screen while the camera moves

// ------------------------------------------------------------------ sets that two scenes share
/** The phone at 0, 0 with your share, your name and the twine that leads on to the right. */
const SLOT = { x: -220, y: -72, k: 0.132, r: -2 }, NAME = { x: 128, y: -70, r: -1.6, k: 0.62 };
const LEAD = curve([[-190, -70], [-60, -72], [120, -66], [345, -82], [640, -150], [1000, 70], [1500, 130], [2050, -70], [2480, -70], [2700, 70], [2790, 236]], 7);
const TIE = A.CERT.tie, eye = [NAME.x - 693 * 0.62 / 2 + 62 * 0.62, NAME.y + 1];
function phoneSet(d, { tag = true, share = true, from, to, read = from } = {}) {
  const phone = d.add(A.phone({ k: 2 }), { x: 0, y: 0, z: 0, lift: 10, from, to }), note = d.add(A.exhibit('A', { k: 1.6 }), { x: -292, y: -262, r: -5, k: 0.56, z: 1, from, to });
  phone.says('Portfolio', { x: 66, y: 216, size: 62, face: 'label', from: read }).says('Buy', { x: 400, y: 966, size: 52, align: 'center', face: 'label', from: read });
  const mine = share && d.add(A.certificate({ k: 1.3 }), { ...SLOT, z: 3, from, to }); if (mine) mine.after = A.tied(TIE.x, TIE.y, 46);
  const name = tag && d.add(A.tag('YOUR NAME', { k: 1.6 }), { ...NAME, z: 5, thick: 2, from, to }); if (name) name.says('YOUR NAME', { x: 142, y: 109, size: 92, face: 'typed' });
  return { phone, mine, name, note };
}
/** The last page of the register. Rows 21,453 to 21,458, then the first line that belongs to nobody. */
const LAST = { x: 8000, y: 0, top: 40, bottom: 330 }, HIDDEN = 4;                     // HIDDEN: the row whose name we are after
const row = i => LAST.y - (LAST.top + 7 * A.REG.row + LAST.bottom) / 2 + LAST.top + (i + 1) * A.REG.row;      // the line under row i, on the desk
function lastPage(d, { name = false, next = false, bare = false, z = 0, from, to } = {}) {
  const rows = [3, 4, 5, 6, 7, 8].map((n, i) => ({ no: '21,45' + n, ...(i === HIDDEN ? (name ? { name: 'CEDE & CO.' } : { bars: bare ? [] : [620], sh: 150 }) : A.bars(i, 5)) })); rows.push(next ? { no: '21,459', open: true } : {});
  return d.add(A.registerPage('last' + name + next + bare, { rows, top: LAST.top, bottom: LAST.bottom, k: 1.5 }), { x: LAST.x, y: LAST.y, z, from, to });
}
const TAG10 = { x: LAST.x - 60, y: row(6) - 20, r: -1.5, k: 1.04 };                     // where your name lies when it is not on the list
const BAR = { x: LAST.x - 820 + A.REG.name + 310, y: row(HIDDEN) - A.REG.row * 0.25 - 16 };
/** Every share there is. The middle one is yours. */
const FLOOR = { w: 16000, h: 9200, px: 900, py: 590, seed: 11 };

// ------------------------------------------------------------------ the film
const scenes = {
  // There are fourteen and a half billion Apple shares in the world. If you own one, your app puts it right next to your name.
  async app(s) {
    await papers(s); await bring(s, 'number-stamp-1911-cut.png');
    const X = -9700, d = desk(s), sheet = A.certificate({ k: 1.6 });
    const cam = camera(s, { x: X - 300, y: -310, zoom: 1.42 });
    d.put(strew(A.certificate(), { ...FLOOR, x: X, y: 0 }));

    // 1. A numbering machine of 1911 counts the shares, faster and faster
    const hits = [0.1, 0.5, 0.84, 1.1, 1.28, 1.42, 1.54, 1.67, 1.813], no = ['1', '2', '3', '1,907', '63,250', '21,380,755', '406,119,302', '3,918,440,268', '14,532,182,000'], r = dice(3), final = hits.length - 1;
    const B = A.CERT.no, box = [X - 372, -233], y = track(-124), h = track(80), tilt = track(1.4); let last = null;
    hits.forEach((t, i) => {
      const c = d.add(sheet, { x: X + r(-6, 6), y: r(-5, 5), r: i === final ? -2 : -2 + r(-1.4, 1.4), z: 2, from: i ? t - 0.066 : undefined }), n = A.press(no[i], { size: 66, color: RED, k: 3.4, wear: 0.06, mottle: 0.16, pad: 6 }); c.add(n, { x: B.n, y: B.y + 47, px: 0, r: r(-0.5, 0.5), blend: 'multiply', from: t });
      if (i && t - hits[i - 1] > 0.24) { c.x.start(X + 520).to(X + r(-6, 6), t - 0.133, 0.1, 'out'); c.t0 = t - 0.134; }
      y.set(0, t).set(-124, t + 0.066); h.set(2, t).set(80, t + 0.066); tilt.set(0, t).set(1.4 + r(-0.8, 0.8), t + 0.066); if (i < 3 || i === final) s.sfx(i === final ? 'stamp' : 'knock', t, { gain: i === final ? 0 : -8 }); last = c;
    });
    s.sfx('count', 1.06, { gain: -7 }); y.to(-1500, 1.98, 0.36, 'in'); last.says('14,532,182,000', { x: B.n + 6, y: B.y + 71, size: 66, from: 1.9, to: 2.5 });
    const machine = A.cutout('number-stamp-1911-cut.png', { w: 250, screen: false, k: 2.4, border: 5 });
    d.add(machine, { x: box[0] + 40, y: t => box[1] + 56 - machine.h / 2 + y(t), r: tilt, h, z: 20, to: 2.4 }); cam.to({ x: box[0] + 14, y: box[1] - 62, zoom: 2.42 }, 0, 1.78, 'sine.inOut');

    // 2. Pull back: the whole floor is covered. The number lies on top of it
    cam.to({ x: X, y: 0, zoom: 0.165 }, 2.08, 1.14);
    const strip = d.hold(A.strip('14,532,182,000', { size: 334, color: 'deep', k: 1 }), { x: 960, y: 500, r: -0.8, thick: 2 }).slap('shares', { dur: 0.17, sfx: 'paper-slide', gain: 0 }); strip.says('14,532,182,000', { x: 60, y: 264, size: 334 });
    const what = d.hold(A.label('APPLE SHARES', { size: 104 }), { x: 432, y: 762, r: -1.6 }).slap('in the world', { sfx: null }); what.says('APPLE SHARES', { x: 30, y: 94, size: 104, face: 'label' });
    strip.to({ y: -420, r: -5 }, 3.98, 0.32, 'in'); what.to({ y: 1300, r: 5 }, 3.98, 0.3, 'in'); source(s, SOURCE_10K, 2.75, { until: 3.95 });

    // 3. If you own one: the twine takes a single sheet off the edge of the pile
    const edge = X + FLOOR.w / 2 - 900, mine = d.add(A.certificate({ k: 1.3 }), { x: edge, y: 120, r: 5, z: 6, from: 3.2 }), pull = s.at('one'), puts = s.at('puts it'), lands = s.on('right');
    cam.to({ x: edge + 420, y: 90, zoom: 0.62 }, 3.96, 0.72);
    mine.x.to(edge + 130, pull, 0.07, 'none').to(-452, pull + 0.1, 0.62, 'pull').to(SLOT.x, puts, lands - puts, 'inout'); mine.y.to(66, pull + 0.1, 0.62, 'pull').to(-190, puts, (lands - puts) * 0.5, 'out').to(SLOT.y, puts + (lands - puts) * 0.5, (lands - puts) * 0.5, 'in');
    mine.r.to(-1, pull, 0.07).to(4, pull + 0.1, 0.6).to(SLOT.r, puts, 0.3); mine.k.to(0.38, pull + 0.1, 0.62, 'pull').to(SLOT.k * 1.25, puts, lands - puts - 0.06, 'inout').set(SLOT.k, lands); mine.h.to(46, pull, 0.1).to(12, pull + 0.6, 0.1).to(130, puts, 0.12).to(0, lands - 0.1, 0.1, 'fall');
    const loop = A.tied(TIE.x, TIE.y, 22, t => (t < 4.28 ? 0 : t < 4.42 ? 0.2 : t < 4.52 ? 0.6 : 1)), small = A.tied(TIE.x, TIE.y, 46); mine.after = (g, t, a) => (mine.k(t) < 0.3 ? small : loop)(g, t, a);
    const taut = track(0).to(1, pull - 0.03, 0.08), reach = track(0).to(1, 4.42, 0.2, 'out');
    d.draw((g, t, sc) => { const p = mine.spot(TIE.x, TIE.y, t), q = taut(t), done = t >= lands, e = done ? null : [[p[0], p[1]], [p[0] + 420, p[1] + 190 * (1 - q)], [p[0] + 900, p[1] - 150 * (1 - q)], [2400, -90]], P = done ? LEAD : curve(e, 14); twine(g, part(P, 0, reach(t)), { w: thick(sc), h: done ? 0 : 6 }); }, { z: 4, from: 4.42 });
    s.sfx('whoosh-soft', pull + 0.08, { gain: -4 }).sfx('tick', lands, { gain: -2 });

    // 4. The app: your share beside your name
    const set = phoneSet(d, { share: false, read: pull + 0.7 }); set.note.slap(s.at('app') + 0.06, { sfx: null }); cam.to({ x: 0, y: -20, zoom: 1.7 }, pull + 0.06, 0.96).to({ zoom: 1.75 }, pull + 1.02, 1.7, 'none');
    set.name.slap(s.on('name') - 0.06, { h: 150, sfx: 'paper-slide', gain: 0 });
    d.draw((g, t, sc) => twine(g, curve([[SLOT.x + 64, -70], [-108, -78], eye], 6), { w: thick(sc), h: 1 }), { z: 7, from: s.on('name') - 0.06, sign: t => 'x' });
    const ui = sim(s, 'Re-created app screen'); s.tl.set(ui, { autoAlpha: 0 }, 0).set(ui, { autoAlpha: 1 }, 5.05);
    s.music('archive', 0, { gain: -20 });
  },

  // But Apple keeps its own list. It's called the register, and it's the legal record of who owns the company.
  // It has 21,458 names on it. Yours is almost certainly not one of them.
  async register(s) {
    await papers(s); await bring(s, 'card-drawer-1904-cut.png', 'map-wall-street-1857.jpg');
    const d = desk(s), cam = camera(s, { x: 0, y: -20, zoom: 1.75 }), DR = { x: 2600, y: 20 };
    phoneSet(d); const ui = sim(s, 'Re-created app screen'); s.tl.set(ui, { autoAlpha: 0 }, 0.55);
    d.draw((g, t, sc) => twine(g, curve([[SLOT.x + 64, -70], [-108, -78], eye], 6), { w: thick(sc), h: 1 }), { z: 7, to: 2, sign: () => 'x' });
    d.draw((g, t, sc) => twine(g, LEAD, { w: thick(sc) }), { z: 4, to: 3, sign: () => 'l' });

    // 5. Along the twine, across Wall Street, to a card drawer of 1904. A is for Apple
    d.add(A.scrap('map-wall-street-1857.jpg', 1000, 750, { crop: [0.372, 0, 0.392, 0.3955] }), { x: 1330, y: 300, r: -5, z: 1, to: 3 }); d.add(A.pin(), { x: 1500, y: 130, z: 6, k: 1.2, to: 3 });
    cam.to({ x: DR.x + 80, y: DR.y + 40, zoom: 1.0 }, 0.3, 1.0, 'glide').to({ x: DR.x + 150, y: DR.y + 170, zoom: 1.5 }, 1.12, 1.1, 'inout');
    const art0 = A.cutout('card-drawer-1904-cut.png', { w: 900, screen: false, k: 1.3 }), S = 900 / 1212, drawer = d.add(art0, { ...DR, z: 2, thick: 3 });
    const front = d.add(art0, { ...DR, z: 8, flat: true, to: 2.62, clip: g => [[500, 1068], [1200, 892], [1204, 1384], [500, 1600]].forEach(([x, y], i) => (i ? g.lineTo(x * S + 12, y * S + 12) : g.moveTo(x * S + 12, y * S + 12))) });
    const ring = A.mark.ring(868 * S + 12, 1138 * S + 12, 138, 92), wax = { w: 17, k: 1.6, blend: 'source-over', wear: 0.1, color: '#dc3f22' }; A.crayon(front, ring, 'own list', 0.4, wax); A.crayon(drawer, ring, 'own list', 0.4, { ...wax, sfx: null });

    // 6. The register comes up out of it
    const P0 = -930, rows = Array.from({ length: 5 }, (_, i) => ({ no: String(i + 1), ...A.bars(i) })), page = d.add(A.registerPage('first', { head: true, top: 560, rows, k: 1.2 }), { x: DR.x + 200, y: 330, r: -13, k: 0.27, h: 4, z: 4, from: 2.12 }), up = s.at('register');
    page.x.to(DR.x + 130, 2.2, 0.36).to(DR.x + 100, 2.56, up - 2.56); page.y.to(-250, 2.2, 0.36, 'inout').to(P0, 2.56, up - 2.56, 'inout'); page.r.to(-9, 2.2, 0.36).to(-0.6, 2.56, up - 2.56); page.k.to(0.32, 2.2, 0.36).to(1.07, 2.56, up - 2.6, 'inout').set(1, up); page.h.to(120, 2.5, 0.2).to(0, up - 0.07, 0.07);
    cam.to({ x: DR.x + 100, y: P0 - 62, zoom: 1.0 }, 2.24, 0.86); s.sfx('thump', up + 0.03, { gain: -3 }); page.says('REGISTER', { x: 58, y: 338, size: 392, from: up, to: 5.05 }).says('SHAREHOLDERS OF RECORD', { x: 1580, y: 424, size: 62, face: 'typed', align: 'right', from: up, to: 5.05 });

    // 7. It is the law
    const legal = page.add(A.rubber(['LEGAL', 'RECORD'], { size: 190, k: 1.3 }), { x: 1090, y: 800, r: -9, blend: 'multiply' }).stamp('legal'); legal.says('LEGAL', { x: 56, y: 178, size: 190, face: 'label', to: 5.05 }); cam.to({ zoom: 1.03 }, 3.15, 1.8, 'none');

    // 8. Down the list, faster than anyone can read
    const H = 12 * A.REG.row + 24, y0 = P0 + page.art(3).h / 2; ['6', '216', '1190', '4633', '9905', '15321', '19872'].forEach((n0, j) => { const rs = Array.from({ length: 12 }, (_, i) => ({ no: (+n0 + i).toLocaleString('en-US'), ...A.bars(i + j * 12, 3) })); d.add(A.registerPage('run' + j, { rows: rs, top: 12, bottom: 12 }), { x: DR.x + 100 + (j % 2 ? 9 : -6), y: y0 + H * (j + 0.5) - 14, r: j % 2 ? 0.25 : -0.2, z: 3, from: 4.6 }); });
    cam.to({ y: y0 + H * 6.2, x: DR.x + 60, zoom: 0.95 }, s.at('who owns') - 0.1, 1.66, 'power2.in'); s.sfx('riser', 5.2, { gain: -14 });

    // 9. The gap. Two numbers in cash columns: eleven digits, then five
    const T = { x: -8000, y: 0 }, cut = 6.6, tally = A.cashSheet('gap', { bands: [{ head: 'APPLE SHARES', digits: '14,532,182,000', color: 'deep' }, { head: 'NAMES ON THE LIST' }] }), gap = d.add(tally, { ...T, z: 1, r: -0.3 });
    cam.cut({ x: T.x, y: 44, zoom: 0.965 }, cut).to({ zoom: 1.02 }, cut, 2.9, 'sine.inOut');
    gap.says('14,532,182,000', { x: 54, y: tally.base(0), size: 334, to: 10.42 }).says('APPLE SHARES', { x: 46, y: 76, size: 70, face: 'label', to: 10.42 }).says('NAMES ON THE LIST', { x: 46, y: tally.top(1) - 30, size: 70, face: 'label', from: cut, to: 10.42 });
    const n0 = s.on('21,458'); [['2', 6, 0], ['1', 7, 0.27], ['4', 8, 1.12], ['5', 9, 1.72], ['8', 10, 2.06]].forEach(([ch, c, dt], i) => { const [x, y] = tally.cell(1, c); gap.add(A.digit(ch, { seed: i + 2 }), { x, y: y - 2, r: [-2.2, 1.4, -1.2, 2, -1.4][i], flat: false }).slap(n0 + dt, { h: 120, k: 1.12, dur: 0.14, sfx: 'thump', gain: -4 + i * 0.6, dy: -30 }); });
    const [cx, cy] = tally.comma(1, 7); gap.add(A.press(',', { size: 346 }), { x: cx, y: cy + 22, z: 9 }).show(n0 + 0.56); gap.says('21,458', { x: tally.left(6), y: tally.base(1), size: 346, from: n0 + 2.1, to: 10.42 });
    A.crayon(gap, A.mark.span(tally.left(0) + 14, tally.left(5) + tally.cellW - 14, tally.cell(1, 0)[1] + 4, 58), s.at('names') + 0.06, 0.5, { w: 26, sfx: 'marker', color: RED }); source(s, SOURCE_10K, 6.9, { until: 10.35 }); const drawn = sim(s, 'Illustration'); s.tl.set(drawn, { autoAlpha: 0 }, 0).set(drawn, { autoAlpha: 1 }, up).set(drawn, { autoAlpha: 0 }, cut).set(drawn, { autoAlpha: 1 }, 10.42);

    // 10. The last page of the list, and you
    const page9 = lastPage(d, { from: 10 }), yours = s.at('Yours'), not = s.on('not'); cam.cut({ x: LAST.x - 20, y: 120, zoom: 1.14 }, 10.42).to({ x: LAST.x - 20, y: 234, zoom: 1.27 }, 10.5, 1.62, 'inout');
    const you = d.add(A.tag('YOUR NAME', { k: 1.6 }), { ...TAG10, z: 6, thick: 2 }).slap(yours + 0.1, { h: 260, k: 1.25, r: -9, sfx: 'paper-slide', gain: 1 }); you.says('YOUR NAME', { x: 142, y: 109, size: 92, face: 'typed' });
    d.draw((g, t, sc) => twine(g, tagLead(you, t), { w: thick(sc) }), { z: 7, from: yours + 0.1 }); page9.add(A.rubber('NOT ON THE LIST', { size: 168, k: 1.6, color: RED }), { x: 808, y: 1052, r: -3, blend: 'multiply' }).stamp('not', { gain: 2, jump: 1.6 }).says('NOT ON THE LIST', { x: 56, y: 162, size: 168, face: 'label' });
    s.musicStop(not - 0.55, { fade: 0.25 });
  },

  // The name that is there belongs to a company you have probably never heard of: Cede & Co.
  // On paper, it owns most of the shares traded in America.
  async cede(s) {
    await papers(s); await bring(s, 'shares-man-1958-cut.png');
    const d = desk(s), cam = camera(s, { x: LAST.x - 20, y: 234, zoom: 1.27 }), man0 = s.at('belongs to') - 0.06;
    const drawn = sim(s, 'Illustration'); s.tl.set(drawn, { autoAlpha: 0 }, man0);
    // 11. The twine is pulled off the list. We go in on one black bar
    const page = lastPage(d, { bare: true, to: 2.6 }), you = d.add(A.tag('YOUR NAME', { k: 1.6 }), { ...TAG10, z: 6, thick: 2, to: 0.8 }); page.add(A.rubber('NOT ON THE LIST', { size: 168, k: 1.6, color: RED }), { x: 808, y: 1052, r: -3, blend: 'multiply' });
    you.x.to(LAST.x - 2400, 0.26, 0.46, 'in'); you.y.to(row(6) + 500, 0.26, 0.46, 'in'); you.r.to(-24, 0.26, 0.36); d.draw((g, t, sc) => twine(g, tagLead(you, t), { w: thick(sc) }), { z: 7, to: 0.8 }); s.sfx('swipe', 0.3, { gain: -4 });
    cam.to({ x: BAR.x, y: BAR.y + 4, zoom: 2.35 }, 0.34, 0.8);
    // the bar lies on its own bit of the page, so that it can stay when the page goes
    const bar = d.add(art('bar', 700, 92, g => A.redact(g, 40, 62, 620, A.REG.size, 5 * 100 + HIDDEN * 7), 2.6), { x: BAR.x, y: BAR.y - 0.5, z: 5, flat: true, to: 'Cede' });
    // 12. The page is pulled away, the bar is still there, and it hides a face
    page.x.to(LAST.x - 3300, man0 - 0.05, 0.42, 'in'); page.r.to(-7, man0 - 0.05, 0.4); s.sfx('paper-slide', man0);
    const W = 1400, face = A.cutout('shares-man-1958-cut.png', { w: W, cell: 11, border: 12, k: 1.3 }), man = d.add(face, { x: BAR.x - 19, y: BAR.y + 419, z: 2 }); man.y.start(BAR.y + 1700).to(BAR.y + 395, man0 + 0.1, 0.42, 'out').to(BAR.y + 419, man0 + 0.52, 0.14, 'inout'); man.t0 = man0 + 0.06; man.boil(0.7, 5);
    cam.to({ x: BAR.x, y: BAR.y + 150, zoom: 1.2 }, man0 - 0.02, 0.9).to({ zoom: 1.24 }, man0 + 0.9, 2.5, 'none');
    d.add(A.exhibit('B', { k: 1.7 }), { x: BAR.x - 545, y: BAR.y - 60, r: -5, z: 1, k: 1.12 }).slap('company', { sfx: null });
    const pinA = [BAR.x - 330, BAR.y + 474], pinB = [BAR.x + 402, BAR.y + 466], line = track(0).to(1, 2.1, 0.34, 'out'); d.draw((g, t, sc) => { const w = thick(sc), L = line(t); twine(g, part(curve([[BAR.x - 900, BAR.y + 330], pinA], 8), 0, L * 2), { w, h: 10 }); if (L > 0.5) twine(g, part(curve([pinB, [BAR.x + 960, BAR.y + 300]], 8), 0, L * 2 - 1), { w, h: 10 }); }, { z: 4, from: 2.1 }); [pinA, pinB].forEach(([x, y], i) => { d.add(A.pin(), { x, y, z: 6, k: 1.1, from: 2.24 + i * 0.1 }); });
    const Q = curve([[-104, -92], [-92, -168], [-8, -206], [76, -170], [92, -88], [40, -18], [4, 40], [2, 96]].map(p => [BAR.x + 560 + p[0], BAR.y - 20 + p[1]]), 12), flatOn = { s, add: (a, o) => d.add(a, o) }, never = s.at('probably never'); A.crayon(flatOn, Q, never, 0.4, { w: 36, z: 1, k: 1.3, color: RED }); A.crayon(flatOn, [[0, 176], [5, 182], [1, 186]].map(p => [BAR.x + 560 + p[0], BAR.y - 20 + p[1]]), never + 0.46, 0.07, { w: 48, z: 1, k: 1.3, sfx: null, color: RED });

    source(s, 'Film still, 1958', man0 + 0.5, { until: s.on('Cede') - 0.24 });

    // 13. The name
    const hit = s.on('Cede') - 0.2, slip = d.add(A.slip(1236, 226, { k: 2 }), { x: BAR.x, y: BAR.y + 6, r: -1.4, z: 9, thick: 3 }).slap(hit, { h: 160, k: 1.1, r: 5, dur: 0.14, sfx: 'thump', gain: 0 }), T = [0, 0.055, 0.11, 0.165, 0, s.on('Co') - s.on('Cede') - 0.15, 0, s.on('Co') - s.on('Cede'), s.on('Co') - s.on('Cede') + 0.09, s.on('Co') - s.on('Cede') + 0.2];
    A.typed(slip, 'CEDE & CO.', { x: 46, y: 162, size: 190, step: i => s.on('Cede') - 0.02 + T[i], k: 2, gain: -1 }); s.sfx('typewriter-bell', s.on('Co') + 0.42, { gain: -8 }); slip.says('CEDE & CO.', { x: 46, y: 162, size: 190, face: 'typed', from: 5, to: 6 });
    cam.cut({ x: BAR.x, y: BAR.y + 62, zoom: 1.44 }, hit).to({ zoom: 1.53 }, hit + 0.02, 1.5, 'out');

    // 14. Your own share, read closely
    const on = s.on('paper'), wide = 6.92; cam.cut({ x: 96, y: 96, zoom: 1.22 }, 5.98).to({ zoom: 1.27 }, 6.0, 0.9, 'none');
    shareFloor(d, s, { on });
    s.sfx('stamp', on, { gain: 1 });
    // 15. and everybody else's
    cam.to({ x: 0, y: 0, zoom: 0.165 }, wide, 1.3); [0, 0.24, 0.52, 0.86].forEach((q, i) => s.sfx('stamp', wide + 0.3 + q, { gain: -8 - i * 2, rate: 0.96 + (i % 3) * 0.04 })); const note = sim(s, 'Illustration, not to scale'); s.tl.set(note, { autoAlpha: 0 }, 0).set(note, { autoAlpha: 1 }, 7.6);
    s.music('tension', 0.9, { gain: -21 });
  },

  // It exists because in 1968, the stock market nearly drowned. Not in debt. In paper.
  async paper(s) {
    await papers(s); await bring(s, 'floor-paper-1958.jpg', 'brokers-1958.jpg', 'phone-clerks-1958.jpg', 'nyse-1903-cut.png', 'share-back-1922.jpg', 'share-1870-ink.png', 'ticker-tape-1922-cut.png');
    const d = desk(s), cam = camera(s, { x: 960, y: 540, zoom: 1.0 }).to({ zoom: 1.05 }, 0, 2.7, 'none'), r = dice(41);
    // 16. The floor of the Exchange, then the year across it
    const photo = art('floor-full', 2060, 1160, g => { g.fillStyle = '#f7faf5'; g.fillRect(0, 0, 2060, 1160); g.drawImage(A.halftone('floor-paper-1958.jpg', 2060, 1160, { crop: [0, 0.1, 1, 0.763], cell: 10, gamma: 1.35, hi: 0.88, max: 0.78, tone: 0.24 }), 0, 0, 2060, 1160); }); d.add(photo, { x: 960, y: 540, z: 0, flat: true, to: 2.68 });
    d.add(A.print('brokers-1958.jpg', 660, 500, { cell: 8, gamma: 1.2, max: 0.84 }), { x: 300, y: 830, r: -7, z: 2, to: 2.68 }).slap(0.55, { sfx: null }); d.add(A.print('phone-clerks-1958.jpg', 620, 470, { cell: 8, gamma: 1.2, max: 0.84 }), { x: 1650, y: 230, r: 6, z: 2, to: 2.68 }).slap(0.85, { sfx: null });
    const year = o => A.press(o, { size: 1010, color: RED, mottle: 0.05, wear: 0.04 }), a19 = year('19'), a68 = year('68'), on = s.on('1968'); const veil = o => A.press(o, { size: 1010, color: 'paper', mottle: 0, wear: 0 }); [['19', 545, on], ['68', 1375, on + 0.5]].forEach(([o, x, t]) => d.add(veil(o), { x, y: 540, z: 4, o: 0.62, flat: true, to: 2.68 }).stamp(t, { sfx: null })); d.add(a19, { x: 545, y: 540, z: 4, blend: 'multiply', to: 2.68 }).stamp(on, { sfx: null }).says('19', { x: 10, y: 710, size: 1000 }); d.add(a68, { x: 1375, y: 540, z: 4, blend: 'multiply', to: 2.68 }).stamp(on + 0.5, { sfx: null }).says('68', { x: 10, y: 710, size: 1000 }); s.sfx('boom', on, { gain: -4 }).sfx('thump-deep', on + 0.5, { gain: -4 });
    [[1700, 900, 0.35, 0], [1080, 1010, 1.05, 7], [180, 180, 1.2, 1], [1500, 1010, 1.62, 6], [900, 80, 1.75, 11], [60, 520, 2.0, 8], [1880, 560, 2.12, 5], [640, 990, 2.25, 3], [1300, 60, 2.35, 4]].forEach(([x, y, t, k], i) => d.add(A.slips(k), { x, y, r: r(-24, 24), k: 0.6, z: t > on ? 6 : 1, to: 2.68 }).slap(t, { h: 300, r: r(-30, 30), dur: 0.26, sfx: null }));
    source(s, 'Film stills: New York Stock Exchange, 1958', 0.5, { until: 2.6 });
    // the floor of certificates tears open first
    const z = 0.165, half = side => A.sheet('torn-floor-' + side, 1040, 1100, { torn: side === 'l' ? { r: 90 } : { l: 90 }, seed: side === 'l' ? 5 : 9, fringe: 16 }, g => { g.fillStyle = '#c3d3c6'; g.fillRect(0, 0, 1040, 1100); g.save(); g.translate((side === 'l' ? 970 : 70), 550); g.scale(z, z); floorAt(g, z, 1040, 1100); g.restore(); });
    for (const side of ['l', 'r']) { const q = side === 'l' ? -1 : 1, p = d.add(half(side), { x: 960 + q * 450, y: 540, z: 30, to: 0.62 }); p.r.start(q * 0.6).to(q * 5, 0, 0.2, 'out').to(q * 13, 0.2, 0.4, 'in'); p.x.to(960 + q * 540, 0, 0.2, 'out').to(960 + q * 1900, 0.18, 0.4, 'in'); p.h.start(16).to(90, 0, 0.4); } s.sfx('paper-tear', 0.0, { gain: 1 });

    // 17. A toy theatre: the Exchange goes down in a sea of paper
    const X = 6000, sea = s.at('the stock market') - 0.03, drown = s.on('drowned'); cam.cut({ x: X, y: 540, zoom: 1.0 }, sea).to({ y: 560, zoom: 1.06 }, sea, 2.1, 'none');
    const temple = d.add(A.cutout('nyse-1903-cut.png', { w: 900, screen: false, k: 1.2, border: 10 }), { x: X + 40, y: 520, r: 1.5, z: 1 }); temple.y.to(560, sea + 0.3, 0.7, 'inout').to(660, s.at('nearly'), 0.3, 'inout').to(1150, drown - 0.12, 0.56, 'inout'); temple.r.to(-2.5, sea + 0.3, 0.7, 'inout').to(4, s.at('nearly'), 0.35, 'inout').to(-11, drown - 0.12, 0.5, 'inout');
    const sign = temple.add(A.slip(620, 236, { k: 1.3, seed: 9 }), { x: 462, y: 540, r: -2, flat: false }); sign.add(A.press(['CLOSED', 'WEDNESDAYS'], { size: 118, align: 'center', lead: 0.82, k: 1.4 }), { x: 310, y: 118 }).says('CLOSED WEDNESDAYS', { x: 10, y: 100, size: 72, from: sea, to: s.at('nearly') }); temple.after = g => { for (const [x, x2] of [[318, 300], [606, 620]]) twine(g, [[x, 352], [x2, 436]], { w: 8, hue: 'grey' }); };
    [[2, 2, 716, 26, 0.62, 0.0], [3, 3, 806, -30, 0.5, 0.35], [0, 5, 902, 34, 0.56, 0.7], [1, 7, 996, -26, 0.47, 0.15]].forEach(([k, zz, y, amp, f, ph], i) => { const w = d.add(A.wave(k), { x: X, y, py: 0, z: zz, step: 3, thick: 2 }), up = track(110).to(0, sea - 0.05, 1.2, 'out').to(-130 - i * 34, drown - 0.3, 0.95, 'inout'); w.x = Object.assign(t => X + amp * 2.4 * Math.sin((t * f + ph) * 2 * Math.PI), w.x); w.y = Object.assign(t => y + up(t) + 12 * Math.cos((t * f * 2 + ph) * 2 * Math.PI), w.y); });
    const you = d.add(A.tag('YOUR NAME', { k: 1.2 }), { k: 0.56, z: 6, thick: 2, step: 3 }); you.x = Object.assign(t => X - 560 + 34 * Math.sin(t * 3.1), you.x); you.y = Object.assign(t => 840 + 16 * Math.cos(t * 4) - track(0).to(60, drown, 0.8)(t), you.y); you.r = Object.assign(t => -8 + 6 * Math.sin(t * 3.1 + 1), you.r); d.draw((g, t, sc) => { const e = you.spot(62, 88, t); twine(g, curve([e, [e[0] - 120, e[1] - 60], [X - 860, 700], [X - 1100, 560]], 8), { w: 11, h: 4 }); }, { z: 6, step: 3, from: sea - 0.2 });
    for (let i = 0; i < 13; i++) { const t0 = sea - 0.5 + i * 0.17, x = X + (i % 2 ? -1 : 1) * r(420, 880), sp = r(620, 900), w = r(-90, 90), a0 = r(-40, 40), p = d.add(A.slips(i * 5 + 1), { k: r(0.34, 0.5), z: 0, h: 60 }); p.t0 = Math.max(sea - 0.1, t0); p.t1 = t0 + 1.9; p.x = Object.assign(t => x + w * Math.sin((t - t0) * 3.4), p.x); p.y = Object.assign(t => -260 + sp * (t - t0), p.y); p.r = Object.assign(t => a0 + 26 * Math.sin((t - t0) * 3.4 + 1), p.r); }
    source(s, 'NYSE closed on Wednesdays, June to December 1968', sea, { until: 4.68 }); s.sfx('paper-stack', sea, { gain: -2 }).sfx('whoosh-long', drown - 0.1, { gain: -4 });

    // 18. Not in debt
    const Y = 12000, no = s.at('Not in debt') - 0.03; cam.cut({ x: Y, y: 540, zoom: 1.02 }, no).to({ zoom: 1.06 }, no, 0.86, 'none');
    const debt = d.add(A.strip('DEBT', { size: 700, stretch: 'condensed', padX: 90, padY: 70, seed: 3 }), { x: Y, y: 520, r: -1.5, z: 2, thick: 3 }); debt.says('DEBT', { x: 90, y: 70 + 495, size: 700, from: no, to: 5.6 }); const m = debt.art(0), on2 = s.on('debt') + 0.02; A.crayon(debt, A.mark.line(40, m.h * 0.7, m.w - 30, m.h * 0.3, 14), on2, 0.13, { w: 44, sfx: 'marker', gain: 1 }); A.crayon(debt, A.mark.line(60, m.h * 0.3, m.w - 50, m.h * 0.74, -12), on2 + 0.17, 0.13, { w: 44, seed: 5, sfx: null });
    [[-780, 180, 0, -12], [800, 860, 1, 14], [-700, 930, 8, 9], [760, 170, 6, -8]].forEach(([x, y, k, a]) => d.add(A.slips(k), { x: Y + x, y, r: a, k: 0.7, z: 1 })); s.sfx('thump-deep', no + 0.04, { gain: 0 });
    // 19. In paper: twice as much with every step, until nothing else is left
    const t0 = s.at('In paper') - 0.05, N = 104, order = Array.from({ length: N }, (_, i) => i).map(i => { const c = (i * 7) % 24; return [(c % 6 + 0.5) * 340 - 1020 + r(-110, 110), (Math.floor(c / 6) + 0.5) * 300 - 60 + r(-90, 90)]; });
    order.forEach(([x, y], i) => { const t = t0 + 0.02 + 0.66 * (Math.log2(1 + i * 0.6) / Math.log2(1 + N * 0.6)) ** 1.0, side = r() < 0.5 ? -1 : 1, p = d.add(i % 17 === 9 ? A.print(['phone-clerks-1958.jpg', 'floor-paper-1958.jpg', 'brokers-1958.jpg'][i % 3], 700, 510, { cell: 8, gamma: 1.2, max: 0.84 }) : A.slips((i * 5 + 3) % 36), { x: Y + x, y, r: r(-32, 32), k: r(0.86, 1.12), z: 5 + i * 0.01 }); p.slap(t, { h: 340, k: 1.3, r: r(-30, 30), dur: 0.14, dx: side * r(100, 520), dy: r(-500, 100), sfx: null }); });
    s.sfx('paper-stack', t0 + 0.08, { gain: 1 }); d.add(blank(), { x: Y, y: 540, z: 90, r: 0 }).slap(6.5, { h: 300, r: -3, k: 1.06, dur: 0.14, sfx: 'thump', gain: -2 }); s.musicStop(no, { fade: 0.12 });
  },

  // And this October, Wall Street began moving those same shares onto a blockchain.
  // So here's the question. When you buy the token, whose name goes on the list?
  async token(s) {
    await papers(s); await bring(s, 'hand-stamp-1858-cut.png', 'pen-on-figures-1945-cut.png');
    const d = desk(s), cam = camera(s, { x: 960, y: 540, zoom: 1 }).to({ zoom: 1.03 }, 0, 1.5, 'none');
    // 20. A clean sheet, and a date on it
    d.add(blank(), { x: 960, y: 540, z: 0, flat: true, to: 2.5 }); const on = s.on('October'), press = d.add(A.cutout('hand-stamp-1858-cut.png', { w: 660, screen: false, k: 1.2, border: 10 }), { x: 370, y: 560, z: 3, to: 2.5 }).slap(0.3, { h: 240, k: 1.1, dur: 0.2, sfx: null }); press.y.set(578, on).set(560, on + 0.09); press.r.set(1.6, on).set(0, on + 0.09);
    d.add(A.rubber('28 OCT 2026', { size: 208, color: RED, k: 1.1 }), { x: 1270, y: 500, r: -4, z: 2, blend: 'multiply', to: 2.5 }).stamp(on, { gain: 1 }).says('28 OCT 2026', { x: 56, y: 194, size: 208, face: 'label', to: 1.82 }); source(s, 'DTCC Tokenization Service, launched 28 October 2026', on + 0.1, { until: 4.85 });

    // 21. The same shares, punched out and laid on the chain
    const ask = s.at("So here's") - 0.18, C = { x: 3300, y: 520 }, go = s.at('Wall Street') + 0.06, punch = s.on('began'), fly = s.at('moving'), onto = s.on('blockchain'), B0 = 4650, gapX = 640; cam.to({ x: C.x + 60, y: C.y + 10, zoom: 1.12 }, go, 0.56);
    const K = 0.9, full = d.add(A.certificate({ k: 1.3 }), { ...C, r: -2, k: K, z: 1, to: punch }), holed = d.add(A.certificate({ k: 1.3, hole: true }), { ...C, r: -2, k: K, z: 1, from: punch }); holed.y.start(C.y + 9).set(C.y, punch + 0.08); full.says('APPLE INC.', { x: 470, y: 516, size: 132, face: 'label' }); s.sfx('latch', punch, { gain: 2 });
    const hash = ['3C1F', '9A07', 'E45B', '71D2', '08BE', 'F613'], tight = track(0).to(1, onto - 0.02, 0.16, 'pull'), cards = hash.map((q, i) => { const jy = [46, -38, 30, -52, 40, -30][i], jr = [5, -4, 3.5, -5, 4, -3][i]; return d.add(A.block(i + 1, q, i ? hash[i - 1] : '0000'), { x: B0 + i * gapX, y: t => 560 + jy * (1 - tight(t)), r: t => jr * (1 - tight(t)), z: 2, thick: 2, from: 1.4, to: ask }); }); cards.forEach((c, i) => c.says('BLOCK ' + (i + 1), { x: 34, y: 100, size: 104, face: 'label' }));
    for (const under of [true, false]) d.draw((g, t, sc) => { const P = [], q0 = 1 - tight(t), a0 = cards[0].spot(A.CARD.eye, A.CARD.h / 2 + 20, t); if (under) return twine(g, curve([[a0[0] - 1500, a0[1] + 60 * q0], [a0[0] - 900, a0[1] + 130 * q0], [a0[0] - 420, a0[1] - 50 * q0], a0], 9), { w: thick(sc, 14) }); cards.forEach((c, i) => { const a = c.spot(A.CARD.eye, A.CARD.h / 2 + 20, t), b = c.spot(A.CARD.w - A.CARD.eye, A.CARD.h / 2 + 20, t), q = 1 - tight(t); P.push(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40 * q], b); if (i < cards.length - 1) P.push([b[0] + 40, b[1] + 60 * q]); else P.push([b[0] + 500, b[1]]); }); twine(g, curve(P, 9), { w: thick(sc, 14) }); }, { z: under ? 0.5 : 3, from: 1.4, to: ask });
    const disc = A.token(1.6), from = [C.x + (A.CERT.disc.x - 750) * K, C.y + (A.CERT.disc.y - 470) * K]; [[fly + 0.03, 0.52], [s.at('those') + 0.08, 0.46], [s.at('same') + 0.1, 0.42], [s.at('shares') + 0.12, 0.4], [s.at('onto') + 0.02, 0.36], [s.at('a blockchain') + 0.02, 0.26]].forEach(([t, dur], i) => { const c = cards[i], x1 = B0 + i * gapX, p = d.add(disc, { x: i ? C.x - 900 : from[0], y: i ? 420 : from[1], z: 6, k: i ? 1 : K, thick: 5, from: i ? t : punch, to: ask }); if (!i) { p.h.to(70, punch, 0.1).to(40, punch + 0.2, 0.1); p.k.to(1.12, punch, 0.12); p.r.to(14, punch, 0.2); } p.x.to(x1, t, dur, 'inout'); p.y.to(250 - (i % 2) * 60, t, dur * 0.5, 'out').to(560 + 20 + [46, -38, 30, -52, 40, -30][i], t + dur * 0.5, dur * 0.5, 'in').to(580, onto - 0.02, 0.16, 'pull'); p.h.to(170, t, dur * 0.5, 'out').to(0, t + dur * 0.5, dur * 0.5, 'in'); p.k.to(1.3, t, dur * 0.5).to(0.97, t + dur * 0.5, dur * 0.5, 'in'); p.r.to(360 + [8, -6, 12, -14, 4, 9][i], t, dur, 'none'); if (i % 2 === 0) s.sfx('coin', t + dur, { gain: -5 - i }); });
    cam.to({ x: B0 + 260, y: 540, zoom: 0.95 }, fly + 0.02, 0.86).to({ x: B0 + gapX * 2.5, y: 566, zoom: 1.2 }, s.at('those') + 0.32, 1.1, 'inout').to({ x: B0 + gapX * 2.58, zoom: 1.25 }, onto, 0.95, 'none'); s.sfx('latch', onto, { gain: 0 });

    // 22. The twine asks
    const Z = { x: 0, y: 4000 }, bend = s.at("here's"), dot = s.on('question'); cam.cut({ x: Z.x, y: Z.y, zoom: 1.0 }, ask).to({ zoom: 1.045 }, ask, 1.6, 'none');
    const flat = even(curve([[-1100, 40], [-400, 30], [300, 44], [1100, 30]], 8), 0, 260), hook = even(curve([[-232, -196], [-226, -300], [-130, -392], [10, -414], [150, -366], [222, -246], [196, -118], [98, -22], [22, 72], [4, 176], [4, 214]], 6), 0, 260), bendy = track(0).to(1, bend - 0.06, dot - bend, 'inout'), fat = track(15).to(46, bend - 0.06, dot - bend);
    d.draw((g, t) => { g.translate(Z.x, Z.y); twine(g, even(pulled(flat, hook, bendy(t), 0.6, 90), 7), { w: fat(t), h: 6 }); }, { z: 2, from: ask - 0.1, to: 6.75 }); d.add(disc, { x: Z.x + 4, y: Z.y + 372, k: 0.62, z: 3, thick: 5 }).slap(dot, { h: 300, k: 1.6, r: 60, dur: 0.2, dy: -90, sfx: 'coin', gain: 0 });

    // 23. Buy
    const buy = s.on('buy'), tok = s.on('token'), P = { x: 0, y: 0 }, back = s.at('When you buy') - 0.12; const ui = sim(s, 'Re-created app screen'); s.tl.set(ui, { autoAlpha: 0 }, 0).set(ui, { autoAlpha: 1 }, back).set(ui, { autoAlpha: 0 }, 7.94);
    const set = phoneSet(d, { share: false, from: back - 0.1, to: 8 }); cam.cut({ x: P.x, y: -4, zoom: 1.7 }, back).to({ zoom: 1.76 }, back, 1.4, 'none');
    const hand = A.cutout('pen-on-figures-1945-cut.png', { w: 860, cell: 9, k: 1.4, border: 8 }), nib = [31 * 860 / 1033, 660 * 860 / 1033], H = d.add(hand, { x: 700, y: 520, px: nib[0] / hand.w, py: nib[1] / hand.h, z: 9, h: 40, r: 32, from: back - 0.1, to: 8 }); H.x.to(118, back, buy - back, 'inout').to(150, buy + 0.14, 0.3); H.y.to(196, back, buy - back, 'inout').to(236, buy + 0.14, 0.3); H.h.to(4, buy - 0.08, 0.08).to(50, buy + 0.12, 0.2); s.sfx('click', buy);
    set.phone.add(art('pressed', 676, 128, g => { g.beginPath(); g.roundRect(0, 0, 676, 128, 26); g.fillStyle = 'rgba(28,92,140,.92)'; g.fill(); g.font = '700 52px "Schibsted Grotesk"'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('Buy', 338, 82); }, 2), { x: 400, y: 948, from: buy });
    d.draw((g, t, sc) => twine(g, LEAD, { w: thick(sc) }), { z: 4, from: back - 0.1, to: 8, sign: () => 'l' }); d.add(disc, { x: SLOT.x, y: SLOT.y, k: 0.57, z: 6, thick: 4, to: 8 }).slap(tok, { h: 260, k: 1.7, r: 80, dur: 0.2, sfx: 'coin', gain: 1 });
    d.draw((g, t, sc) => twine(g, curve([[SLOT.x + 74, -70], [-104, -79], eye], 6), { w: thick(sc), h: 1 }), { z: 7, from: tok, to: 8, sign: () => 'x' });

    // 24. Whose name goes on the list?
    const end = 7.94, L = row(6), page = lastPage(d, { name: true, next: true, from: end - 0.1 }); page.says('CEDE & CO.', { x: A.REG.name, y: LAST.top + (HIDDEN + 1) * A.REG.row - 30, size: 66, face: 'typed', from: end }).says('21,459', { x: A.REG.no, y: LAST.top + 7 * A.REG.row - 30, size: 66, face: 'typed', align: 'right', from: end });
    cam.cut({ x: LAST.x - 60, y: 70, zoom: 1.12 }, end).to({ x: LAST.x - 104, y: 168, zoom: 1.4 }, end + 0.05, 2.9, 'inout');
    const you = d.add(A.tag('YOUR NAME', { k: 1.6 }), { x: LAST.x - 372, y: L + 150, r: -5, k: 0.82, z: 6, thick: 2, from: end - 0.1 }); you.says('YOUR NAME', { x: 142, y: 109, size: 92, face: 'typed' });
    const snap = s.on('list') - 0.05, e0 = you.spot(62, 88), loose = even(curve([e0, [e0[0] - 90, e0[1] - 34], [LAST.x - 786, L + 84], [LAST.x - 704, L + 18], [LAST.x - 380, L + 60], [LAST.x + 60, L - 14], [LAST.x + 500, L + 66], [LAST.x + 1100, L + 20]], 8), 0, 300), tautL = even(curve([e0, [e0[0] - 72, e0[1] - 40], [LAST.x - 800, L + 48], [LAST.x - 768, L + 3, 0], [LAST.x - 400, L, 0], [LAST.x + 1100, L, 0]], 8), 0, 300), pullIt = track(0).to(1, snap - 0.12, 0.14, 'pull'); d.draw((g, t, sc) => twine(g, even(pulled(loose, tautL, pullIt(t), 0.15), 7), { w: thick(sc), h: 5 * (1 - pullIt(t)) + 1 }), { z: 7, from: end - 0.1 }); s.sfx('latch', snap, { gain: -1 }); const drawn = sim(s, 'Illustration'); s.tl.set(drawn, { autoAlpha: 0 }, 0).set(drawn, { autoAlpha: 1 }, end);
    const hold = d.add(hand, { x: LAST.x + 700, y: L + 420, px: nib[0] / hand.w, py: nib[1] / hand.h, z: 9, h: 60, k: 1.06, r: 40, from: end - 0.1 }); hold.x.to(LAST.x - 262, 8.14, 0.86, 'inout'); hold.y.to(L - 20, 8.14, 0.86, 'inout'); hold.h.to(14, 8.7, 0.3); hold.boil(1, 6);
    const ringed = A.mark.ring(A.REG.name + 198, LAST.top + (HIDDEN + 1) * A.REG.row - 50, 262, 62); A.crayon(page, ringed, 'whose', 0.34, { w: 13, k: 1.5, color: RED }); d.draw((g, t) => { const p = clamp((t - 9.75) / 1.2); g.fillStyle = HUE.ink; g.beginPath(); g.ellipse(LAST.x - 264, L - 3, 3 + 9 * p, 2 + 5 * p, 0, 0, 7); g.fill(); }, { z: 8, from: 9.75 });
    s.music('minimal', 4.9, { gain: -21 });
  },
};

/** The twine from the eye of a tag that lies on the last page, off to the left. */
function tagLead(you, t) { const e = you.spot(62, 88, t); return curve([e, [e[0] - 60, e[1] + 14], [e[0] - 260, e[1] + 110], [e[0] - 620, e[1] + 60], [e[0] - 1500, e[1] + 260]], 8); }
/** A blank sheet as large as the frame. */
const blank = () => A.sheet('blank', 2140, 1240, { stock: '#fbfdf9', seed: 2, curl: 0.6 });

// The floor of shares with Cede & Co. stamped on most of them: once in motion, once as the picture that is torn in two
const stampOf = (k = 1) => A.rubber('CEDE & CO.', { size: 190, k, solid: true, padX: 38, padY: 16, wear: 0.1, color: RED }), OWNER = { x: 700, y: 622, r: -3 }, NEVER = 0.13;
const floorOf = when => strew(A.certificate(), { ...FLOOR, mark: stampOf(), when, skip: undefined });
function shareFloor(d, s, { on }) {
  d.put(floorOf(({ d: far, r }) => (r() < NEVER ? undefined : 7.12 + far / 6400 * 1.25 + r(0, 0.42))), { from: 5.9 });
  const mine = d.add(A.certificate({ k: 1.6 }), { x: 0, y: 0, r: -1.5, z: 3, from: 5.9 }); mine.after = A.tied(TIE.x, TIE.y, 15); mine.add(stampOf(1.6), { ...OWNER, blend: 'multiply' }).stamp(on, { sfx: null, jump: 1.4 }).says('CEDE & CO.', { x: 48, y: 159, size: 190, face: 'label', to: 7.1 });
  const you = d.add(A.tag('YOUR NAME', { k: 1.4 }), { x: 560, y: -196, r: 6, k: 0.66, z: 5, thick: 2, from: 5.9 }); you.says('YOUR NAME', { x: 142, y: 109, size: 92, face: 'typed', to: 7.1 }); d.draw((g, t) => { const a = mine.spot(TIE.x, 250, t), b = you.spot(62, 88, t); twine(g, curve([a, [a[0] - 60, a[1] - 40], b], 7), { w: 11, h: 3 }); }, { z: 6, from: 5.9 });
}
function floorAt(g, z, W, H) { const f = floorOf(({ r }) => (r() < NEVER ? undefined : (r(), 0))); f.paint(g, 1, z, W, H); const m = A.certificate({ k: 1.6 }), k = stampOf(); g.save(); g.rotate(-1.5 * Math.PI / 180); g.drawImage(m.c, -750, -470, 1500, 940); g.translate(OWNER.x - 750, OWNER.y - 470); g.rotate(OWNER.r * Math.PI / 180); g.globalCompositeOperation = 'multiply'; g.drawImage(k.c, -k.w / 2, -k.h / 2, k.w, k.h); g.restore(); }

export default { theme: 'ledger', scenes };
