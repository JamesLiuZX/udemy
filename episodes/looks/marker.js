// The opener in the "marker" look. One white board, 3840 by 2160 units, laid out as a map of the argument and seen whole in the last shot.
// Follow the red slip: it is your share, and its red line runs through every shot until it ends in a waiting pen.
// Black draws. Blue is Apple's official record. Red is you. Yellow is the one line that matters now.
import { film } from 'kit/looks/marker.js';
import * as A from 'kit/looks/marker-art.js';

const TENK = 'Apple Form 10-K, shares and holders of record as of 23 October 2026';

const board = film(b => {
  const T = b.at, { on } = A, pens = [], ink = (g, from, to, c = 'ink', o) => pens.push({ on: g, from, to, c, ...o });

  // ---------------------------------------------------------------- the way your share travels, under everything else
  const way = b.add(0, 0, { z: -1 }), leg = (d, at, dur) => way.add(0, 0, g => g.pen(d, 9, { c: 'red', kind: 'mk', taper: [0, 0] })).draw(at, dur);

  // ================================================================ 1  fourteen and a half billion shares, and yours
  const tNum = T('app', 'fourteen') + 0.3, tFlip = T('app', 'own one') + 0.12, tFly = T('app', 'your app') - 0.12, tRow = T('app', 'right next');
  const field = b.add(640, 690, { k: 0.39 }), f = A.shareField(field, { w: 2960, wide: 4540 }); f.rows.forEach((r, i) => r.draw(0.36 + i * 0.066, 0.42, { hands: 16 }));
  const number = b.write('14,532,182,000', { x: 640, y: 262, size: 160, align: 'center', w: 20 }).draw(tNum, T('app', 'Apple') - tNum); ink(number);
  const what = b.write('Apple shares', { x: 1204, y: 346, size: 62, align: 'right', w: 6.6 }).draw(T('app', 'Apple'), 0.62); ink(what);

  const slot = b.add(272, 1370, { k: 0.4, r: -3 }), home = on(field, ...f.mine), dock = on(slot, 140, -151);
  const mine = b.over(b.add(...home, { k: 0.39 })), front = mine.add(), back = mine.add(); A.share(front, {}); A.share(back, { fill: 'red', tint: null });
  for (const q of front.leaves()) if (q.kind !== 'felt') q.free = true; front.draw(-0.3, 0.86); ink(front, undefined, undefined, 'blue');
  front.only(-1e9, tFlip); back.only(tFlip); mine.move(tFlip - 0.1, { sx: 0, y: home[1] - 16 }, 0.1, 'power1.in').move(tFlip, { sx: 1 }, 0.2, 'power2.out').move(tFlip + 0.12, { y: home[1] }, 0.2, 'power2.in');
  mine.move(tFly - 0.08, { y: home[1] - 30, r: 8 }, 0.18, 'power2.out').move(tFly + 0.1, { x: dock[0], y: dock[1], k: 0.166 }, 0.62, 'inout').move(tFly + 0.1, { r: -14 }, 0.34, 'sine.inOut').move(tFly + 0.44, { r: -3 }, 0.28, 'sine.inOut');
  leg('M636,694 C590,738 420,716 250,726 C110,736 66,830 92,960 C112,1060 170,1150 246,1226', tFly + 0.12, 0.6);

  // ---- the app: a hand-drawn copy of an interface, labelled as such
  const ph = A.phone(slot), app = ph.screen, lit = app.add(); lit.highlight(-150, -152, 152, { w: 126 }); lit.draw(tRow + 0.12, 0.34);
  app.write('Your shares', { x: -192, y: -296, size: 68, w: 7.4 }); app.pen('M-198,-256 L198,-256', 4); app.pen('M-198,-66 L198,-66', 4); A.you(app.add(-164, -40, { k: 0.38 }), { bust: true }).blink(tRow + 0.62);
  const youRow = app.write('YOU', { x: -108, y: -120, size: 86, pen: 'red', w: 11.5 }); for (const [y, w] of [[6, 150], [44, 96], [134, 170], [172, 120]]) app.pen(`M-52,${y} L${w - 60},${y}`, 5, { c: 'grey' });
  slot.only(tFly - 0.1); slot.draw(tFly, 0.62, { hands: 9 });
  b.note(tRow - 0.2, T('register', 'But') - 0.55, 'Re-created app, made-up data', 'sim');

  // ================================================================ 2  Apple's own list
  const tBut = T('register', 'But'), tList = T('register', 'own list'), tReg = T('register', 'register'), tStamp = T('register', 'legal') + 0.08, tWho = T('register', 'who owns'), tCount = T('register', '21,458'), tOnIt = T('register', 'names'), tYours = T('register', 'Yours'), tNot = T('register', 'not');
  const title = b.write('REGISTER', { x: 1920, y: 300, size: 190, pen: 'blue', align: 'center', w: 22 }).draw(tReg - 0.18, 0.78); ink(title, undefined, undefined, 'blue', { angle: -46 });
  const rule = b.add(0, 0, g => g.pen('M1462,344 C1700,334 2120,334 2384,342', 9, { c: 'blue' }).pen('M1490,366 C1750,357 2100,357 2352,364', 6, { c: 'blue' })).draw(tReg + 0.62, 0.34); ink(rule, undefined, undefined, 'blue', { angle: -46 });
  const reg = b.add(1920, 1262), keeper = A.registrar(reg), look = (at, x, y, d = 0.22) => keeper.pupils.move(at, { x, y }, d); reg.only(tList + 0.4); reg.move(tList + 0.48, { y: 800 }, 0.4, 'snap');
  keeper.blink(tReg + 0.68, tStamp + 0.42, T('token', 'list', { edge: 'end' }) + 0.27, T('token', 'list', { edge: 'end' }) + 1.06);
  look(tReg - 0.35, 2, -12); look(tReg + 0.75, -10, 4); reg.move(tStamp, { y: 772 }, 0.07, 'out').move(tStamp + 0.07, { y: 800 }, 0.26, 'power2.in'); keeper.brows.move(tStamp, { y: -20 }, 0.08).move(tStamp + 0.5, { y: 0 }, 0.25); look(tStamp + 0.55, 12, 12);

  const side = b.add(2500, 1723, { r: 24 }), spy = A.registrar(side, { long: 460 }), tSpy = tYours + 0.98; side.only(tSpy, T('cede', 'The name') + 0.2);
  side.move(tSpy, { x: 2790 }, 0.34, 'snap').move(tSpy + 0.02, { r: 20 }, 0.3).move(T('cede', 'The name') - 0.22, { x: 2480 }, 0.3, 'power2.in');
  const book = b.add(1484, 800), L = A.ledger(book); L.shut(); book.lid.fruit.draw(T('register', 'Apple') - 0.06, 0.5); book.lid.draw(tBut - 0.42, 0.62, { hands: 7 }); book.right.only(tBut + 0.4);
  L.open(tList, 0.6); book.move(tList, { x: 1920 }, 0.56, 'inout'); const page = book.right, prev = book.left, rowY = book.rowY;
  const grips = [-1, 1].map(s => A.grip(b.add(1920 + s * 420, 766), s).pop(tList + 0.76 + s * 0.04, { from: 0.5, dur: 0.24 }));
  for (const [i, w] of [[1, 380], [5, 430], [6, 350]]) A.scrawl(prev.add(), -740, rowY(i), w, { seed: 20 + i }), A.scrawl(prev.add(), -230, rowY(i), 130, { seed: 40 + i, h: 30 });
  const mark = prev.add(-424, 482, { r: -7 }); A.stamped(mark, 'LEGAL RECORD', { w: 610, h: 190, size: 112 }); mark.only(tStamp);
  const st = b.add(1500, 80, { k: 1.62, r: -7, z: 3 }); A.stamper(st); st.only(tStamp - 0.3, tStamp + 0.62); st.move(tStamp - 0.24, { y: 1290 }, 0.24, 'power3.in').move(tStamp + 0.12, { y: 40 }, 0.42, 'power2.in'); b.shake(tStamp, 22, 0.42);
  for (let i = 0; i < 6; i++) { const r = page.add(); A.scrawl(r, 70, rowY(i), [410, 330, 440, 360, 420, 300][i], { seed: i + 3 }); A.scrawl(r, 580, rowY(i), 150, { seed: i + 60, h: 30 }); r.draw(tWho + i * 0.17 - 0.1, 0.42); }

  // ---- 21,458 names: the people who are on the list, waiting beside it
  const line = b.add(908, 794, { k: 0.17 }), folk = A.queue(line, 27); folk.forEach((p, i) => p.draw(tCount - 0.75 + Math.abs(i - 17) * 0.026, 0.34, { hands: 6 })); line.draw(tCount - 0.6, 0.7, { hands: 6 });
  const few = b.write('21,458', { x: 470, y: 868, size: 52, pen: 'blue', w: 7.4 }).draw(tCount + 0.06, tOnIt - tCount - 0.45); ink(few, undefined, undefined, 'blue'); b.write('names', { x: 647, y: 868, size: 52, pen: 'blue', w: 5.8 }).draw(tOnIt - 0.14, 0.42);
  const ring = b.add(0, 0, g => g.oval(640, 853, 222, 46, 6, { from: -160, turn: 402, tilt: -1.5 })).draw(tOnIt + 0.5, 0.36); ink(ring);

  // ---- yours is not one of them
  const you1 = page.add(), tYou = tYours + 0.62; const youName = you1.write('YOU', { x: 78, y: rowY(7) - 4, size: 104, pen: 'red', w: 13.5 }).draw(tYou, 0.42); ink(youName, undefined, undefined, 'red');
  const strike = you1.add(0, 0, g => g.pen(`M52,${rowY(7) - 22} C130,${rowY(7) - 50} 210,${rowY(7) - 34} 304,${rowY(7) - 52}`, 13)).draw(tNot + 0.02, 0.17); ink(strike, undefined, undefined, 'ink', { sound: 4 });
  const tRub = T('register', 'them') + 0.14, z7 = rowY(7) - 36; you1.rub(tRub, 0.5, `M30,${z7 - 26} L330,${z7 - 34} L40,${z7 + 8} L330,${z7} L40,${z7 + 38} L330,${z7 + 30}`, { w: 78, trace: 0.1 }); A.eraserFor(b, you1);
  const thumb = A.grip(b.add(2800, 1716, { r: 90 }), 1); thumb.pop(tSpy + 0.16, { from: 0.5, dur: 0.18 }).only(tSpy + 0.16, T('cede', 'The name') - 0.12);
  spy.pupils.base.x = -17; spy.pupils.base.y = 9; spy.brows.move(tSpy + 0.3, { y: -16 }, 0.18).move(tNot - 0.1, { y: 7 }, 0.16).move(tRub + 0.42, { y: -8 }, 0.2); spy.pupils.move(tRub + 0.4, { x: 0, y: 0 }, 0.12); spy.blink(tSpy + 0.46, tRub + 0.4); reg.move(tYours + 0.2, { y: 1190 }, 0.24, 'power2.in').move(T('paper', '1968'), { y: 800 }, 0.01);
  [[-17, -4], [17, 4], [-15, -3.6], [13, 3], [-6, -1], [0, 0]].forEach(([x, r], i) => spy.head.move(tNot - 0.12 + i * 0.15, { x, r }, 0.16, 'inout'));

  // ================================================================ 3  the name that is there
  const tName = T('cede', 'The name'), tCo = T('cede', 'company'), tNever = T('cede', 'you have') + 0.26, tCede = T('cede', 'Cede'), tPaper = T('cede', 'On paper'), tMost = T('cede', 'most'), tUS = T('cede', 'America');
  const hl6 = page.add(); hl6.highlight(38, rowY(6) - 30, 786, { w: 96 }).draw(tName + 0.12, 0.5); look(tPaper + 0.6, 12, 12, 0.01);
  const cede = page.write('Cede & Co.', { x: 70, y: rowY(6) - 2, size: 95, w: 11.6 }).draw(tCede - 0.02, 0.8); ink(cede); A.scrawl(page.add(), 580, rowY(6), 150, { seed: 77, h: 30 }).draw(tPaper + 0.4, 0.2);
  leg('M396,1322 C640,1252 1000,1262 1560,1316', tBut - 0.5, 0.66); leg('M1100,1290 L2790,1452 C2850,1462 2890,1478 2950,1500', tCo - 0.42, 0.6);
  const suitAt = b.add(3010, 1890, { k: 0.52 }), su = A.suit(suitAt); A.sticker(su.badge, { name: 'Cede & Co.', w: 330, h: 210 }); su.badge.name.only(tPaper + 0.5);
  const slip = suitAt.add(112, -752, { k: 0.2, r: 7 }); A.share(slip, { fill: 'red', detail: 0, tint: null, wt: 26 }); suitAt.draw(tCo - 0.34, 1.15, { hands: 5 });
  const swap = tPaper + 0.6; su.wave.only(-1e9, swap); su.point.only(swap); Object.assign(su.wave.base, A.about(-180, -830, 12)); su.wave.move(tNever - 0.16, A.about(-180, -830, 0), 0.42, 'snap'); su.hat.move(tNever - 0.16, { x: -52, y: -1040, r: -19 }, 0.42, 'snap').move(swap, { x: 0, y: -962, r: 0 }, 0.01);
  const tag = b.write('just a name', { x: 3196, y: 1394, size: 82, face: 'note', w: 6.2, r: -3 }).draw(tNever + 0.02, 0.42), arrow = b.add(0, 0, g => g.pen('M3186,1376 C3140,1348 3096,1362 3062,1418', 5).pen('M3064,1390 L3061,1420 L3090,1412', 5)).draw(tNever - 0.12, 0.24);

  // ---- on paper it owns most of it: every share in the country gets the same name tag
  const up = leg('M2946,1420 C2850,1330 2826,1120 2838,900 C2848,700 2872,560 2960,470', tPaper + 0.06, 0.62);
  const us = b.add(3290, 330, { k: 0.74 }); A.usa(us.add(), { w: 9 }).draw(tPaper + 0.14, 0.72, { hands: 1 });
  const spots = [[-150, -192, -5], [205, 118, 4], [-392, -168, 6], [40, -58, -3], [-262, 92, 5], [72, -200, 5], [-20, 122, -6], [232, -36, 6], [372, -132, -4]], slips = [...spots, [-392, 6, -6]];
  slips.forEach(([x, y, r], i) => { const g = us.add(x, y, { k: 0.5, r: r * 1.6 }); A.share(g, i === 8 ? { fill: 'red', detail: 1, tint: null, wt: 8 } : { detail: 1, wt: 8 }); g.pop(tPaper + 0.74 + i * 0.04, { from: 0.4, dur: 0.24 }); });
  const beat = i => i === 8 ? tUS : tMost - 0.1 + (tUS - tMost - 0.12) * (i / 8) ** 0.74; spots.forEach(([x, y, r], i) => { const g = us.add(x + 4, y + 2, { k: 0.76, r }); A.sticker(g, { name: 'Cede & Co.' }); g.pop(beat(i), { from: 1.75, dur: 0.2, r: r > 0 ? 10 : -10 }); }); b.shake(tUS + 0.02, 9, 0.3);

  // ================================================================ 4  1968
  const tEx = T('paper', 'It exists'), t68 = T('paper', '1968'), tMkt = T('paper', 'the stock'), tDrown = T('paper', 'drowned'), tDebt = T('paper', 'debt'), tIn = T('paper', 'In paper');
  leg('M3560,330 C3632,470 3640,620 3570,760 C3520,860 3500,980 3490,1130', tEx - 0.42, 0.7);
  const pile = b.add(3722, 1306, { k: 0.42 }); A.tower(pile, { h: 1440, w: 330 }); const n = pile.layers.length, tTop = tIn + 0.86; pile.layers.forEach((q, i) => { const at = tMkt + 0.1 + (tTop - tMkt - 0.1) * (i / (n - 1)) ** 1.25, g = q.g, y = g.base.y; g.only(at - 0.16); g.base.y = y - 260; g.move(at - 0.16, { y }, 0.17, 'power2.in'); });
  const ledge = pile.add(pile.topX * 0.7, -pile.height, { k: 1.25 }); A.person(ledge, 9, { hat: 'bowler', prop: '', tone: 'stripe', w: 4.8 }); ledge.pop(tTop - 0.18, { from: 0.4, dur: 0.3 }); A.flutter(b.add(3790, 690, { k: 0.42 }), tDebt, T('token', 'this') + 0.1, { n: 9, w: 1250, fall: 560 });
  const hall = b.add(3230, 1190, { k: 0.4 }); A.exchange(hall); hall.draw(tEx - 0.24, 1.2, { hands: 12 }); hall.move(tMkt + 0.4, { r: -2.6, y: 1204 }, 1.4, 'inout');
  const year = b.write('1968', { x: 3230, y: 742, size: 158, align: 'center', w: 19 }).draw(t68, 0.62); ink(year);
  const shut = hall.add(0, -660), tHang = t68 + 0.78; A.sign(shut.add(0, 232), 'CLOSED\nWEDNESDAYS', { w: 500, h: 236, size: 96, rope: 110 }); shut.only(tHang); shut.live = (t, s) => { const u = t - tHang; s.r = 26 * Math.exp(-u * 2.4) * Math.cos(u * 7.6); };
  const flood = b.add(3230, 1390, { k: 0.4 }), sea = A.paperSea(flood); flood.only(tMkt); flood.move(tMkt, { y: 1108 }, tDrown - tMkt + 0.1, 'power1.inOut');
  const boat = sea.waves[0].add(-520, -22, { k: 0.95 }); A.trayBoat(boat); boat.live = (t, s) => { s.x += (t - tMkt) * 52 - 60; s.x = Math.min(s.x, -330); s.y = sea.waves[0].crest(s.x) - 14; s.r = 5 * Math.sin(t * 1.9); };
  const hand = sea.waves[1].add(596, 330, { k: 0.98 }); A.drowning(hand, { sheet: false }); hand.only(tDrown - 0.2); hand.move(tDrown - 0.12, { y: -6 }, 0.4, 'snap').move(tIn + 0.36, { y: 380 }, 0.34, 'power2.in').move(T('token', 'onto'), { y: -6 }, 0.01);
  const plac = hand.add(26, -292, { r: 5 }), face1 = plac.add(), face2 = plac.add(); A.placard(face1, 'DEBT', { pen: 'red' }); A.placard(face2, 'PAPER', {}); const tTurn = tIn + 0.02; plac.base.sx = 1; face1.only(-1e9, tTurn); face2.only(tTurn); plac.move(tTurn - 0.12, { sx: 0 }, 0.12, 'power1.in').move(tTurn, { sx: 1 }, 0.2, 'power2.out');
  const no = face1.add(0, 0, g => g.pen('M-216,-142 C-80,-196 60,-120 222,-190', 22)).draw(tDebt + 0.12, 0.18); ink(no, undefined, undefined, 'ink', { sound: 4 });

  // ================================================================ 5  October 2026
  const tOct = T('token', 'October'), tWall = T('token', 'Wall'), tMove = T('token', 'moving'), tOnto = T('token', 'onto'), tChain = T('token', 'blockchain'), tSo = T('token', 'So'), tQ = T('token', 'question'), tBuy = T('token', 'When'), tTok = T('token', 'token'), tWhose = T('token', 'whose'), tGoes = T('token', 'goes'), tEnd = T('token', 'list', { edge: 'end' });
  leg('M3772,1300 C3818,1380 3800,1460 3700,1540 C3640,1590 3560,1700 3556,1890', tOct - 0.5, 0.6);
  const cal = b.add(3560, 1560, { k: 0.7, r: 3 }); A.calendar(cal); cal.draw(tOct - 0.26, 0.56, { hands: 3 });
  const vx = b.add(4320, 2070, { k: 0.5, z: 2 }), cart = A.van(vx); vx.move(tWall - 0.42, { x: 3424 }, 0.62, 'power2.out').move(tWall - 0.42, { r: 0 }, 0.2).move(tWall + 0.18, { r: -1.6 }, 0.1, 'out').move(tWall + 0.28, { r: 0 }, 0.2).move(tMove - 0.18, { x: 3262 }, 1.0, 'power1.inOut'); vx.only(tWall - 0.5);
  for (const w of cart.wheels) { const x0 = w.base.x; w.live = (t, s) => { s.x = x0; s.r = (vx.state(t).x - 3262) / 26 * 57.3; }; }

  const chain = b.add(1080, 2070, { k: 0.5 }), W = 'BLOCKCHAIN', P = 390, blocks = [], tIn0 = tMove + 0.24;
  for (let i = 9; i >= 0; i--) { const g = chain.add(i * P, 0), q = blocks[i] = A.block(g), at = tMove - 0.12 + (9 - i) * 0.075; q.g = g; const fly = tIn0 + (9 - i) * 0.108, dur = 0.34 + (9 - i) * 0.032, shutAt = fly + dur * 1.17; q.shutAt = shutAt; q.inside.only(tIn0, shutAt + 0.14);
    const share = q.inside.add(((3190 - 1080) / 0.5 - i * P), -330, { k: 0.62, r: -20 }); A.share(share, i ? { detail: 1, wt: 8 } : { fill: 'red', detail: 1, tint: null, wt: 8 }); share.only(fly); share.move(fly, { x: 34 }, dur, 'power1.out').move(fly, { y: -330 - 60 - (9 - i) * 16, r: 14 }, dur * 0.55, 'power2.out').move(fly + dur * 0.55, { y: -120, r: 0 }, dur * 0.62, 'power2.in');
    q.lid.only(shutAt); q.lid.base.y = -70; q.lid.move(shutAt, { y: 0 }, 0.11, 'power2.in'); q.back.draw(at, 0.3, { hands: 5 }); q.front.draw(at, 0.34, { hands: 6 }); q.lid.done();
    q.face.write(W[i], { x: 0, y: 48, size: 140, align: 'center', w: 19, read: false }).draw(shutAt + 0.04, 0.15); if (i < 9) A.links(chain.add(i * P + 160, -100), 140).draw(shutAt + 0.06, 0.18); }
  leg('M3556,1886 C3562,1950 3530,1996 3440,1996', tMove - 0.1, 0.5); leg('M3300,1892 C2900,1886 1500,1898 1096,1888', tMove, 1.15);

  // ---- you, the question, the token
  const me = b.add(850, 1890, { k: 0.72 }), hope = me.add(), hold = me.add(), tHave = tTok + 0.04; const h1 = A.you(hope, { pose: 'hope' }), h2 = A.you(hold, { pose: 'hold' }); h1.blink(tSo + 0.5, tQ + 0.34, tBuy + 0.16); h2.blink(tHave + 0.3); hope.only(-1e9, tHave); hold.only(tHave); hope.draw(tSo - 0.42, 0.62, { hands: 5 }); me.move(tHave - 0.02, { y: 1902 }, 0.07, 'out').move(tHave + 0.05, { y: 1890 }, 0.2, 'out');
  h1.face.move(tQ - 0.2, { x: -34 }, 0.2).move(tBuy + 0.2, { x: -4, y: -10 }, 0.2);
  const coin = b.add(0, 0, { k: 0.72, z: 6 }); A.token(coin); coin.only(tSo + 0.02); A.hops(coin, [[tSo + 0.02, 1092, 1985, 0], [tSo + 0.44, 962, 1840, 235], [tSo + 0.86, 660, 1840, 330], [tHave, 850, 1549, 120, 0.44]], { spin: 26 });
  const ask = b.add(660, 1764, { z: 5 }); ask.pen('M-66,-118 C-76,-214 76,-226 78,-128 C80,-62 4,-66 0,0', 22, { c: 'red' }).draw(tQ - 0.12, 0.36).only(-1e9, tWhose + 0.16); ink(ask, tQ - 0.12, tQ + 0.24, 'red');

  // ---- and the last line: your thread runs to the empty row and stops at a waiting pen
  const last = b.add(0, 0, { z: 5 }); last.pen('M914,1566 C980,1590 1000,1676 1100,1682 C1400,1694 1740,1680 1994,1682', 10, { c: 'red', kind: 'mk', taper: [0, 0] }).draw(tWhose - 0.36, 0.78);
  const hl7 = page.add(); hl7.highlight(38, rowY(7) - 30, 786, { w: 96 }).draw(tWhose + 0.3, 0.36); ink(last, tWhose - 0.36, tWhose + 0.42, 'red', { wait: [2016, 1682], angle: 70, far: { size: 0.42, angle: 31 }, taps: [tEnd + 0.72, tEnd + 0.94] });
  look(tBuy, 8, 16); look(tEnd + 0.3, 0, 2, 0.16); keeper.brows.move(tEnd + 0.3, { y: -15 }, 0.18);
  A.inHand(b, pens);
  // set dressing: a finished station is cleared away while it is out of shot, so it never peeks into the next one
  book.during([-1e9, tCount - 0.36], [tYours + 0.34, tPaper + 0.4], [tOct + 0.3]); reg.during([-1e9, tCount - 0.36], [tYours + 0.1, tPaper + 0.4], [tOct + 0.3]); tag.during([-1e9, tEx], [tWall]); arrow.during([-1e9, tEx], [tWall]); up.during([-1e9, tEx - 0.1], [tOct + 0.3]);
  for (const r of f.rows) r.wing.only(-1e9, tYours + 0.5); for (const g of [title, rule, ...grips]) g.during([-1e9, tCount - 0.36], [tYours + 0.34]); ring.during([-1e9, tYours + 0.5], [tGoes + 0.5]);
  for (const g of [field, number, what, line]) g.during([-1e9, tBut - 0.28], [tCount - 0.5, tYours + 0.5], [tGoes + 0.5]); slot.during([-1e9, tBut - 0.1], [tGoes + 0.5]);

  // ================================================================ the camera
  b.cam(0, { x: 640, y: 648, z: 11, r: 0 }, 0);
  b.cam(0.34, { x: 640, y: 425, z: 1.54 }, 1.05, { ease: 'camera' });
  b.cam(T('app', 'If') - 0.24, { x: 640, y: 606, z: 4.4 }, 0.72);
  b.cam(tFly + 0.1, { x: 286, y: 1352, z: 3.1 }, 0.62);
  b.cam(tRow - 0.14, { x: 280, y: 1322, z: 4.7 }, 0.6);
  b.cam(tBut - 0.56, { x: 1920, y: 1310, z: 0.86 }, 0.66);
  b.cam(tReg - 0.72, { x: 1920, y: 700, z: 0.92 }, 0.74);
  b.cam(tStamp - 0.42, { x: 1650, y: 958, z: 1.0 }, 0.4);
  b.cam(tWho - 0.16, { x: 2330, y: 1206, z: 1.86 }, 0.62);
  b.cam(tCount - 0.68, { x: 556, y: 811, z: 7.3 }, 0.66);
  b.cam(tOnIt - 0.38, { x: 640, y: 556, z: 1.18 }, 0.86);
  b.cam(tYours + 0.26, { x: 2494, y: 1452, z: 1.4 }, 0.54);
  b.cam(tName - 0.1, { x: 2402, y: 1506, z: 1.62 }, 0.62);
  b.cam(tCo - 0.36, { x: 3010, y: 1574, z: 1.34 }, 0.72);
  b.cam(tNever - 0.42, { x: 3192, y: 1442, z: 2.2 }, 0.72, { rho: 0 });
  b.cam(tCede - 0.44, { x: 2240, y: 1580, z: 2.75 }, 0.46);
  b.cam(tPaper + 0.02, { x: 3290, y: 330, z: 2.02 }, 0.66);
  b.cam(tEx - 0.5, { x: 3256, y: 919, z: 1.62 }, 0.72);
  b.cam(tMkt - 0.1, { x: 3408, y: 934, z: 1.55 }, 0.9);
  b.cam(tDebt - 0.5, { x: 3462, y: 968, z: 4.0 }, 0.46);
  b.cam(tIn + 0.3, { x: 3782, y: 764, z: 2.7 }, 0.84, { rho: 0 });
  b.cam(tOct - 0.46, { x: 3560, y: 1572, z: 2.9 }, 0.58);
  b.cam(tWall - 0.42, { x: 3476, y: 2018, z: 2.7 }, 0.5);
  b.cam(tMove - 0.3, { x: 2930, y: 1986, z: 1.86 }, 0.7);
  b.cam(tMove + 0.5, { x: 2520, y: 1986, z: 1.8 }, 0.75, { rho: 0, ease: 'sine.inOut' });
  b.cam(tOnto - 0.02, { x: 1986, y: 1776, z: 0.965 }, 0.62);
  b.cam(tSo - 0.2, { x: 876, y: 1704, z: 2.5 }, 0.62);
  b.cam(tWhose - 0.34, { x: 2240, y: 1688, z: 2.4 }, 0.78);
  b.cam(tGoes + 0.44, { x: 1920, y: 1080, z: 0.5 }, 1.2);

  // ================================================================ words in the corner
  b.note(T('app', 'Apple') - 0.2, T('app', 'If') + 0.1, TENK); b.note(tOnIt + 0.02, tYours + 0.3, TENK);
  b.note(tHang + 0.05, tDrown - 0.1, 'NYSE closed on Wednesdays, June to December 1968'); b.note(tOct + 0.1, tOnto + 0.2, 'DTCC Tokenization Service, launched 28 October 2026');

  // ================================================================ sound: inHand() gives the pen its voice; here is one accent per beat, each timed to its peak
  const S = (t, name, gain = 0) => b.sfx(t, name, { gain });
  b.music(0, 'curious'); b.tune(tCede - 0.32, 'musicStop', { fade: 0.25 }); b.music(tPaper - 0.15, 'curious', { fade: 0.4 }); b.music(tEx - 0.2, 'archive'); b.music(tOct - 0.5, 'pulse'); b.tune(tWhose - 0.55, 'musicStop', { fade: 0.4 });
  S(0.78, 'whoosh-long', -4); S(tFlip, 'paper-flip', -2); S(tFly + 0.7, 'pop');
  S(tList, 'page'); S(tList + 0.62, 'pop-low', -2); S(tStamp, 'stamp', -5); S(tStamp, 'thump', -9); S(tOnIt, 'whoosh-long', -5); S(tRub + 0.12, 'swipe', -4);
  S(tNever, 'pop-low', -2); for (const i of [0, 2, 4, 6]) S(beat(i), 'knock', -8); S(tUS, 'stamp', -4);
  S(tHang + 0.02, 'knock', -1); S(tMkt + 0.05, 'paper-slide'); S(tTurn, 'paper-flip', -2);
  S(blocks[0].shutAt + 0.1, 'latch', -1); S(tHave, 'coin', -2); S(tGoes + 0.9, 'whoosh-long', -6); S(tEnd + 0.72, 'tick', 8); S(tEnd + 0.94, 'tick', 8);
}, { dots: 64 });

export default { theme: 'marker', transition: 'cut', scenes: { app: board, register: board, cede: board, paper: board, token: board } };
