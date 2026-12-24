// Lecture 4.3. Master picture: a decision is a second hand in a hand that somebody holds out.
// Ines's yes goes past Kofi's hand to the telephone; nobody takes Luca's, so he shakes it himself; a list lifts Kofi's hand for him; two hands slap Luca's for a joke; the boss needs only one.
// The answers are real answers of our own tests (assets/*.json, copied by lab/pick.py); the two meetings are practice files of this course.
// The hands and all other drawings are in parts.js, what stands on the wall is in wall.js. People, the chat on two legs and the washing line come from lectures 4.1 and 4.2.
import { lesson } from 'kit/lesson.js';
import * as D from './parts.js';
import { AT, W, wall } from './wall.js';

const { A, O, C, K, P, clamp, lerp, noise, rect, disc, box, BLUE, RED, YELLOW, SOFT, EVER, UI, MADE, safe, awake, stir, shiver, drop, rise, turns } = D;
const { chatty, arm, limb, wire, wrist, clasp, sitter, laugh, slab, HAND, OPEN, mail, leaf, calling, cut, crown } = D;
const { text, json } = C.files(import.meta.url), FILES = '../../../artifacts/tolliver-tents/';
const SMALL = await json('small-2.json'), CATCH = await json('catch-8.json'), PAY = await json('pay-0.json'), NOTES = await json('notes-0.json'), ROW = await json('marlow-0.json'), OPEN5 = await json('open-5.json'), TIPI = await json('tipi-4.json'), BOSS = await json('boss-4.json');
const MEET = (await text(FILES + '13-monday-meeting.txt')).split('\n'), REQ = await text(FILES + 'request-4-who-said-yes.txt'), LONG = await text(FILES + 'request-4-long-meeting.txt');
const RUN = 'Claude Sonnet, 24 Dec 2026', LITTLE = 'Claude Haiku, 24 Dec 2026', MEETING = 'Made-up meeting. ' + MADE;
const QUOTE = 'For every decision, quote the words in which somebody agreed.', NOBODY = 'If nobody did, put it under Not decided.', INES = 'or in which Ines decided it: she runs the company.';
for (const [q, doc] of [[QUOTE, REQ], [NOBODY, REQ], [INES, LONG]]) if (!doc.includes(q)) throw new Error(`"${q}" is not in the request of the course`);

// ------------------------------------------------------------------ the real lines
/** The line of an answer that holds these words. */
const line = (doc, has) => { const l = doc.text.split('\n').find(q => q.includes(has)); if (!l) throw new Error(`no line with "${has}" in ${doc.copied_from}`); return l.replace(/^- /, ''); };
/** Shortened with [...]: up to some words, or from some words on. */
const upTo = (l, a) => { const i = l.indexOf(a); if (i < 0) throw new Error(`"${a}" is not in "${l}"`); return l.slice(0, i + a.length) + ' [...]'; }, since = (l, a) => { const i = l.indexOf(a); if (i < 0) throw new Error(`"${a}" is not in "${l}"`); return '[...] ' + l.slice(i); };
const bold = t => safe(t).replace(/\*\*(.+?)\*\*/g, '<b style="font-weight:700">$1</b>'), cells = l => l.split('|').slice(1, -1).map(q => q.trim());
/** What somebody says in the Monday meeting, word for word: found by some of the words. */
const said = has => { const l = MEET.find(q => q.includes(has)); if (!l) throw new Error(`nobody says "${has}"`); return l; };

// ------------------------------------------------------------------ windows of this lecture
const el = (css, html = '', parent) => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; parent?.appendChild(e); return e; };
/** A sheet of paper with real text on it. */
const paper = (s, x, y, w, h, html, { px = 38, lead = 1.36, pad = 56, lint = true } = {}) => s.html(`<div class="win bare" ${lint ? '' : 'data-lint="off"'} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:7px"><div class="win-body"><div class="ltext msg reply" style="padding:${pad * 0.62}px ${pad}px;font:450 ${px}px/${lead} ${UI};color:#17191e">${html}</div></div></div>`);
/** One line, torn out of the answer and made large. */
const strip = (s, x, y, w, h, html, px, o = {}) => paper(s, x, y, w, h, html, { px, lead: 1.2, pad: 70, ...o });
/** One row of a real table, torn out and made large: a sheet with the cells beside each other. cols: their widths, as CSS. */
const torn = (s, x, y, w, h, row, cols, px, { pad = 0.62, lint = true } = {}) => { const e = paper(s, x, y, w, h, '', { lint }), q = e.querySelector('.ltext'); Object.assign(q.style, { padding: '0', position: 'absolute', inset: '0', display: 'grid', gridTemplateColumns: cols, alignItems: 'stretch', margin: '0', maxWidth: 'none' }); row.forEach((c, i) => el(`display:flex;align-items:center;padding:0 ${px * pad}px;${i ? 'border-left:3px solid #c9cfd6;' : ''}font:500 ${px}px/1.2 ${UI};min-width:0`, `<span>${c}</span>`, q)); return e; };
/** The message box of a chat, in a window of its own: rows are elements in it, from top to bottom. As in lecture 3.1. */
const askBox = (L, X, { w = 1560, h = 640, title = 'Claude', y = 84, H = 912, x = X + 960 - w / 2 } = {}) => {
  const c = L.chat({ x, y, w, h: H, title, greeting: ' ' }), q = c.composer, cb = q.querySelector('.cbox'); Object.assign(q.style, { width: w - 120 + 'px', height: h + 'px', bottom: '40px', left: '60px', right: 'auto', margin: '0', transform: 'none', translate: 'none' }); q.querySelector('.ph').style.visibility = 'hidden'; Object.assign(cb.style, { top: '30px', bottom: '92px', left: '44px', right: '44px', overflow: 'hidden' }); c.send.style.background = '#1d62c9'; for (const g of c.el.querySelectorAll('.chat-hero')) g.style.display = 'none';
  return { ...c, row: (css, html = '') => el('position:relative;' + css, html, cb) };
};
/** Letters that land with the voice. words: [[text, scene second], ...]. As in lecture 3.1. */
const typed = (s, host, words, { cps = 26, caret = true, from = 0, until = 1e9, gain = -15, every = 0.075 } = {}) => {
  const cells = [], times = []; words.forEach(([w, t0], k) => { if (k) host.append(' '); const b = document.createElement('span'); b.style.whiteSpace = 'nowrap'; host.append(b); [...w].forEach((ch, j) => { const e = document.createElement('i'); e.style.cssText = 'font-style:inherit;visibility:hidden'; e.textContent = ch; b.append(e); cells.push(e); times.push(Math.max(t0 + j / cps, (times.at(-1) ?? -1) + 0.008)); }); });
  let last = -1e9; times.forEach((t, i) => { if (t - last > every) { s.sfx('key', t, { gain: gain + (i % 3) }); last = t; } }); const car = document.createElement('i'); car.style.cssText = 'position:absolute;left:0;top:0;width:.045em;height:1.02em;background:#17191e;visibility:hidden'; if (caret) host.append(car); let was = -1;
  s.onFrame(t => { let n = 0; while (n < times.length && times[n] <= t) n++; if (n !== was) { cells.forEach((e, i) => { const v = i < n ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; }); was = n; } if (!caret) return; const e = cells[Math.max(0, n - 1)], x = n ? e.offsetLeft + e.offsetWidth : cells[0].offsetLeft, busy = n && n < times.length && times[n] - times[n - 1] < 0.4; car.style.transform = `translate(${x + 3}px,${e.offsetTop + e.offsetHeight * 0.06}px)`; car.style.visibility = t >= from && t < until && (busy || Math.floor((t + 0.02) / 0.52) % 2 === 0) ? 'visible' : 'hidden'; });
  return times.at(-1);
};
/** The words of a line, each with the second at which the voice says it. */
const voice = (s, l, o) => { const w = l.split(' '); return w.map((x, i) => [x, s.at(w.slice(i).join(' '), o)]); };
const shown = (s, e, from, until = EVER) => s.onFrame(t => { const v = t >= from && t < until ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; });
/** Something on the clear film for a while, already drawn. */
const held = (L, fn, from, to, z = 4) => { const g = L.pen.add(0, 0, { z }); fn(g); return g.done().only(from === undefined ? -Infinity : L.T(from), to === undefined ? Infinity : L.T(to)); };
const falls = (s, e, at, { y = -1050, dur = 0.3, sfx = 'paper-slide', gain = -4 } = {}) => { s.tl.from(e, { y, duration: dur, ease: 'power2.in' }, at); s.sfx(sfx, at + dur - 0.04, { gain }); };
const refuseAt = (h, a, d) => stir(h.bob, a, a + d, (t, q, u) => { q.x += 13 * Math.sin(t * 13) * Math.min(1, u * 6, (1 - u) * 6); });
/** The large sheet that one of the two larger chats holds up: the same one twice. */
const catchSheet = (s, L, X, { free = false } = {}) => {
  const l = line(CATCH, '**Catch Luca'), cutDown = l.slice(0, l.indexOf('He means to ring')) + since(l, 'He also said'), sheet = paper(s, X + 500, 92, 1330, 470, `<div style="font:700 44px/1.2 ${UI};color:#565d66;margin-bottom:20px">${bold(line(CATCH, 'Before you send this round').replace(/\*\*/g, ''))}</div><div>${bold(cutDown)}</div>`, { px: 56, lead: 1.3, pad: 60 }), g = L.pen.add(X + 270, 992, { k: 1.86, z: 3 }), h = chatty(g); g.done();
  const w = wire(L.pen, free ? [X + 480, 790] : [X + 496, 830], free ? { x: X + 640, y: 860, k: 1.12, forms: ['offer'], z: 5 } : { x: X + 560, y: 678, r: -84, k: 0.7, forms: ['hold'], z: 4, out: [0.35, 0], pull: 0.6 }); return { sheet, h, w };
};
/** The line that you typed, and the two holes in it. punch: the second at which they are punched, or none: then faces look through them, somebody who laughs and the boss. */
const holed = (s, L, X, { punch } = {}) => {
  const p = paper(s, X + 150, 216, 1620, 590, `<div style="color:#d64a2a;font-weight:700;letter-spacing:-.01em">${safe(QUOTE).replace('decision, quote', 'decision,<br>quote').replace('which somebody', 'which<br>somebody')}</div>`, { px: 122, lead: 1.2, pad: 78 }), B = L.pen, H = [[1540, 338, 98], [1570, 672, 112]].map(([x, y, r]) => [X + x, y, r]);
  H.forEach(([x, y, r], i) => { const g = B.add(x, y, { z: 3 }), t = punch === undefined ? undefined : L.T(punch + i * 0.3); g.solid(disc(0, 0, r), 7, { fill: punch === undefined ? '#eaf3ff' : 'paper' }); if (punch !== undefined) g.pen(`M${-r + 12},8 C${-r + 14},${-r * 0.5} ${-r * 0.5},${-r + 14} 8,${-r + 12}`, 9, { c: 'grey' }); else { const c = cut(g, 0, 0, disc(0, 0, r - 4)), h = O.cast(c.add(0, r * (i ? 1.62 : 1.66), { k: i ? 0.82 : 0.74 }), i ? 'ines' : 'luca', { pose: 'none' }); if (i) { h.look(L.T(0), 0, 0, 0.05); h.blink(L.T(1.5)); } else laugh(h, L.T(-1), L.T(9), { body: h.head, amp: 7 }); g.pen(disc(0, 0, r), 7); }
    g.done(); if (t !== undefined) { g.only(t); const q = B.add(x, y, { z: 4 }); q.solid(disc(0, 0, r), 7); q.pen(`M${-r * 0.6},-20 L${r * 0.5},-24 M${-r * 0.5},22 L${r * 0.2},18`, 15, { c: 'red' }); q.done().only(t, t + 0.8); q.move(t + 0.03, { y: y + 26, r: 8 }, 0.1).move(t + 0.13, { y: 1300, r: (i ? -1 : 1) * 150 }, 0.55, 'in'); s.sfx('stamp', punch + i * 0.3 - 0.02, { gain: -4 }); s.sfx('knock', punch + i * 0.3, { gain: -6, rate: 0.8 }); } }); return { p, H };
};
const view = (n, dx, dy, z) => ({ x: AT[n].x + dx, y: dy, z });

export default lesson({
  board: wall,
  scenes: {
    // two gas heaters, and a hand that is almost taken
    yes(s, L) {
      const tO = s.at('Can I') - 0.16, tG = s.at('Great') - 0.14, tP = s.at('And you write') - 0.14; L.label('teaching', MEETING); L.start(...Object.values(view('TABLE', -150, 696, 2.06))); L.cut(view('TABLE', 0, 800, 1.86), tO); L.cut(view('TABLE', -600, 286, 2.2), tG); L.cut(AT.PAD, tP);
    },

    // the same again, with the line in between
    phone(s, L) {
      const X = W(0), tC = s.at('Can I') - 0.14, R = s.at('#ring'), tK = s.at('I think') - 0.14, tD = s.at('Do you want') - 0.12, tS = s.at('She said') - 0.14, tT = s.at('And on Thursday') - 0.14, t6 = s.at("That's") - 0.12; L.label('teaching', MEETING); L.start(X + 960, 540, 1);
      const a = strip(s, X + 110, 250, 1260, 170, safe('KOFI: ' + since(said('gas heaters.'), 'Can I do that?')), 78), c = strip(s, X + 110, 450, 1260, 170, safe(upTo(said('Yes. Yes, please.'), 'Yes, please.')), 78), t = s.at('with the line') - 0.02, m = strip(s, X + 110, 452, 1700, 170, 'ASHA: <span style="display:inline-block;width:1080px;height:46px;border-radius:9px;background:#b9c0c8;vertical-align:-3px"></span>', 78);
      s.tl.to(c, { y: 206, duration: 0.3, ease: 'inout' }, t); s.tl.from(m, { x: 2100, duration: 0.42, ease: 'out' }, t + 0.16); s.sfx('paper-slide', t + 0.02, { gain: -9 }); s.sfx('paper-slide', t + 0.24, { gain: -5 });
      L.cut(view('TABLE', 0, 800, 1.86), tC); L.fly(view('TABLE', 0, 566, 1), R + 0.18, { dur: 0.7 }); L.cut(AT.RING, tK); L.cut(view('TABLE', 26, 506, 1.14), tD); L.cut(AT.COUNCIL, tS); L.cut(AT.YARD, tT); L.cut(AT.DRIVER, t6);
    },

    // a second hand
    hands(s, L) {
      const tM = s.at('When somebody') - 0.14, tL = s.at('And this is') - 0.12, tY = s.at('You will anyway') - 0.14, tR = s.at('#luca') - 0.12, tP = s.at('And Kofi asks') - 0.2, tN = s.at('Nobody took') - 0.12, tS = s.at('So Luca shook') - 0.12; L.label('teaching', MEETING, { at: tL }); L.start(AT.PAD.x, 540, 1); L.cut(AT.MASTER, tM); L.cut(AT.LUCA1, tL); L.cut(AT.MEI, tY); L.cut(view('ROUND', -180, 492, 1.16), tR); L.fly(view('ROUND', 520, 492, 1.16), tP, { dur: 0.7 }); L.cut(AT.ALONE, tN); L.cut(AT.SELF, tS);
    },

    // the next line just comes
    silence(s, L) {
      const X = W(1), Y = W(2), Z = W(3), tL = s.at('#little') - 0.1, tE = s.at('every time') - 0.12, tB = s.at('#big') - 0.1, tC = s.at('Catch Luca') - 0.12, tN = s.at('The next line') + 0.62, luca = 'LUCA: ' + since(said('That was quick.'), 'From May,'), kofi = said('Has anybody got a pen'); L.start(X + 960, 540, 1);
      L.label('teaching', MEETING, { until: tL }); const f = L.win({ x: X + 110, y: 84, w: 1700, h: 912, title: '13-monday-meeting.txt', html: '' }), row = (y, l) => el(`position:absolute;left:64px;right:64px;top:${y}px;font:500 62px/1.28 ${UI};color:#17191e`, safe(l), f.body); row(44, luca); const k = row(692, kofi); s.tl.to(k, { y: -452, duration: 0.13, ease: 'power2.in' }, tN - 0.13); s.sfx('thump', tN - 0.02, { gain: -2 }); s.sfx('swipe', tN - 0.13, { gain: -8 });
      { const h = arm(L.pen, 'luca', [X - 420, 760], { x: X + 700, y: 606, k: 1.3, a: 70, out: [0.5, 0], z: 4 }); h.g.only(-EVER, L.T(tN - 0.08)); for (const t of [0.7, 1.5]) h.hand.move(L.T(t), { y: 592 }, 0.16).move(L.T(t + 0.18), { y: 606 }, 0.2); h.hand.move(L.T(tN - 0.13), { y: 520 }, 0.05); const q = L.pen.add(X + 960, 300, { z: 5, k: 1.1 }); K.spider(q, 700); q.done().only(-EVER, L.T(tN - 0.08)); q.base.y = 60; q.move(L.T(0.1), { y: 480 }, 1.5, 'out'); stir(q, L.T(0), L.T(tN), (t, v) => { v.r += 3 * Math.sin(t * 4); }); }
      // the small one believes him
      L.cut({ x: Y + 960, y: 540, z: 1 }, tL); L.label('answer', LITTLE, { at: tL, until: tE }); { const l = upTo(SMALL.text.split('\n').find(q => q.includes('**Sunday builds from May:**')), 'on Sundays from May,'), c = strip(s, Y + 130, 92, 1660, 256, bold(l), 60); L.hl([c, 'Sunday builds from May:'], tL + 0.5, { until: tE }); const g = L.pen.add(Y + 420, 960, { k: 1.4, z: 3 }), h = chatty(g), lu = sitter(L.pen, 'luca', Y + 1520, 1092, 1.75, { arms: [-1], z: 3 }), wr = wire(L.pen, [Y + 590, 800], { x: Y + 690, y: 860, k: 1, forms: ['offer'], z: 4 }), lh = limb(lu, -1, { x: Y + 1230, y: 770, k: 1, forms: ['offer'], z: 4 }), tk = L.T(s.at('believed') - 0.02); g.done(); h.look(L.T(tL), 13, -8, 0.05); h.look(tk - 0.6, 13, 4); wr.hand.move(tk - 0.5, { x: Y + 760, y: 770 }, 0.4, 'out'); clasp(L.pen, wr, lh, tk, Y + 980, 770, { k: 1, z: 4.4 }).pump(tk + 0.05, 2, 34, 0.4); s.sfx('knock', s.at('believed'), { gain: -10, rate: 1 }); lu.look(L.T(tL), -12, 2, 0.05); lu.nod(tk + 0.1, 2); h.nod(tk + 0.1, 2); }
      L.cut(AT.TWENTY, tE); L.label('count', '20 answers of Claude Haiku, 24 Dec 2026', { at: tE, until: tB }); L.cut(AT.TWO, tB); L.label('count', '40 answers of Claude Sonnet and Opus, 24 Dec 2026', { at: tB, until: tC });
      // one of them wrote
      L.cut({ x: Z + 960, y: 540, z: 1 }, tC); L.label('answer', RUN, { at: tC }); const big = catchSheet(s, L, Z); L.hl([big.sheet, 'Catch Luca before this afternoon.'], s.at('Catch Luca') + 0.02, { dur: 1.1 }); { const g = L.pen.add(Z + 1430, 1236, { k: 2.2, z: 5 }), q = calling(g, 'luca'); g.done(); for (const t of [0.5, 1.5, 2.6]) q.head.move(L.T(tC + t), { r: 5 }, 0.2).move(L.T(tC + t + 0.24), { r: 0 }, 0.24); big.h.look(L.T(tC), 13, -10, 0.05); big.h.look(L.T(s.at('one of them')), 13, 6); refuseAt(big.h, L.T(s.at('one of them') + 0.2), 1.1); }
    },

    // somebody else says yes
    marlow(s, L) {
      const Z = W(3), Y = W(4), tF = s.at('in the forty-two') - 0.14, tQ = s.at('And who does') - 0.12, tW = s.at('We do Marlow') - 0.1, tK = s.at("Kofi's in the room") - 0.12, tD = s.at('#down') - 0.1, t15 = s.at('Fifteen times') - 0.14; L.start(Z + 960, 540, 1); L.label('answer', RUN, { until: tF });
      { const big = catchSheet(s, L, Z, { free: true }), br = sitter(L.pen, 'bram', Z + 1470, 1092, 1.72, { arms: [-1], z: 5 }), bh = limb(br, -1, { x: Z + 1330, y: 880, k: 1.12, forms: ['offer'], z: 5.2 }), tk = L.T(s.at('believed Bram') - 0.02); big.h.look(L.T(0), 13, 4, 0.05); big.w.hand.move(tk - 0.4, { x: Z + 700, y: 830, r: 0 }, 0.3, 'out'); bh.hand.move(tk - 0.5, { x: Z + 1200, y: 830 }, 0.3, 'out'); clasp(L.pen, big.w, bh, tk, Z + 950, 830, { k: 1.12, z: 5.4 }).pump(tk + 0.05, 3, 36, 0.38); s.sfx('knock', s.at('believed Bram'), { gain: -9, rate: 0.9 }); br.look(L.T(0), -12, 2, 0.05); br.nod(tk + 0.1, 2); big.h.nod(tk + 0.1, 2); }
      L.cut(AT.WASH, tF); L.label('teaching', 'Made-up planning day. ' + MADE, { at: tF, until: tD }); L.cut(AT.TENT, tQ); L.cut(AT.CARDS, tW); L.cut(AT.ROOM, tK);
      // the row lifts his hand
      L.cut({ x: Y + 960, y: 540, z: 1 }, tD); L.label('answer', RUN, { at: tD, until: t15 }); const r = torn(s, Y + 90, 96, 1740, 176, cells(line(ROW, 'Marlow job')).map(bold), 'minmax(0,1.05fr) minmax(0,1fr) minmax(0,2.1fr)', 62), c = L.find([r, 'Bram, Kofi']), B = L.pen; falls(s, r, tD + 0.24, { dur: 0.22 }); L.hl([r, 'Bram, Kofi'], s.at('Bram Kofi') - 0.02, { dur: 0.7, until: t15 }); slab(B, Y + 960, 934, { z: 3 });
      { const k = sitter(B, 'kofi', Y + 1000, 946, 1.62, { arms: [-1], z: 2, mood: 'flat' }), hx = Y + 700, h = limb(k, -1, { side: 1, x: Y + 784, y: 846, r: -22, k: 0.86, z: 4, forms: ['hold'], over: true, out: [-0.5, 0.3], pull: 0.6, hold: q => P.halfBun(q.add(14, 44, { k: 0.98 })) }), up = limb(k, -1, { x: Y + 760, y: 880, r: 80, k: 1.02, z: 4, forms: ['offer'], out: [-0.6, 0.2], pull: 0.5 }), t0 = L.T(tD + 0.5), t1 = t0 + 0.42, t2 = t1 + 0.24; k.look(L.T(tD), 12, -4, 0.05); stir(k.mouth, L.T(tD), t1 + 0.2, (t, q) => { q.y += 4 * Math.sin(t * 13); }); h.g.only(-EVER, t1); up.g.only(t1, L.T(t15)); up.hand.move(t2, { x: hx, y: 706, r: 88 }, 0.4, 'snap'); k.look(t1 + 0.1, -12, 2, 0.1); k.look(t2 + 0.3, -13, -13); k.mood(t2 + 0.1, 'surprise'); k.blink(t2 + 0.9); s.sfx('knock', tD + 0.92, { gain: -12, rate: 1.2 });
        const sx = c.x + c.w * 0.82, w = wire(B, [sx, c.y + c.h + 16], { side: -1, x: sx, y: 340, r: -60, k: 0.94, z: 4.3, forms: ['grab'], out: [0, 0.45], pull: 0.55 }); w.g.only(t0, L.T(t15)); w.hand.move(t0, { x: Y + 760 + 87, y: 818, r: 0 }, 0.4, 'inout').move(t2, { x: hx + 87, y: 664 }, 0.4, 'snap'); const bn = B.add(Y + 860, 862, { k: 0.86, z: 4.1 }); P.halfBun(bn); bn.done().only(t1); bn.move(t1, { x: Y + 900, y: 1010, r: 24 }, 0.26, 'in').move(t1 + 0.26, { r: 0 }, 0.16); P.crumbs(B, Y + 900, 1016, t1 + 0.26, { w: 90, z: 4.1 }); s.sfx('thump', tD + 1.17, { gain: -13, rate: 1.5 }); }
      L.cut(AT.VOTE, t15); L.label('count', '20 lists by Claude Sonnet, 24 Dec 2026', { at: t15 });
    },

    // ask to see the second hand
    line(s, L) {
      const X = W(5), Y = W(6), tQ = s.at('#quote') - 0.12, tO = s.at('#open') - 0.12, tF = s.at('And it found one') - 0.12, tS = s.at('One of them') - 0.12, tB = s.at('#bram') - 0.1, tN = s.at('Ines named him') - 0.14, tL = s.at('We looked') - 0.12, tD = s.at('He said that') - 0.1, tW = s.at('the dummy') + 0.12; L.start(AT.DASH.x, 540, 1);
      L.cut({ x: X + 960, y: 540, z: 1 }, tQ); L.label('teaching', 'What you type, word for word', { at: tQ, until: tO }); const a = askBox(L, X, { w: 1120, h: 700, x: X + 60 }); a.row(`font:500 44px/1.3 ${UI};color:#565d66;margin-bottom:26px`, 'Write up the decisions and who does what.'); const r = a.row(`font:700 66px/1.2 ${UI};letter-spacing:-.01em;color:#d64a2a`); typed(s, r, [...voice(s, QUOTE), ...voice(s, NOBODY)], { cps: 26, from: tQ, until: tO, gain: -14 });
      // now it says so
      L.cut({ x: Y + 960, y: 540, z: 1 }, tO); L.label('answer', RUN, { at: tO, until: tF });
      { const p = paper(s, Y + 110, 130, 1700, 400, `<div style="font:700 50px/1.2 ${UI};color:#565d66;margin-bottom:22px">Not decided</div><div>${bold(line(OPEN5, '**Marlow:** Kofi'))}</div>`, { px: 88, lead: 1.2, pad: 70 }); L.hl([p, "Kofi hasn't said he'll come."], tO + 0.16, { dur: 0.9, until: tF }); const k = sitter(L.pen, 'kofi', Y + 960, 1000, 1.36, { arms: [1], z: 2, mood: 'smile' }), h = limb(k, 1, { side: -1, x: Y + 1156, y: 886, r: 22, k: 0.76, z: 4, forms: ['hold'], over: true, out: [0.5, 0.3], pull: 0.6, hold: q => P.halfBun(q.add(-14, 44, { k: 0.98 })) }); void h; slab(L.pen, Y + 960, 988, { z: 3 }); k.look(L.T(tO), 0, 0, 0.05); stir(k.mouth, L.T(tO), L.T(tF), (t, q) => { q.y += 3 * Math.sin(t * 13); }); k.blink(L.T(tO + 1)); }
      L.cut(AT.OWN, tF); L.label('teaching', 'The list we made ourselves', { at: tF, until: tS }); L.cut(AT.SLIPS, tS); L.label('teaching', 'Made-up planning day. ' + MADE, { at: tS, until: tN }); L.fly(view('SLIPS', 470, 452, 1.62), tB, { dur: 0.6 });
      // he never said yes
      const V = W(7); L.cut({ x: V + 960, y: 540, z: 1 }, tN); L.label('answer', RUN, { at: tN, until: tL }); { const l = upTo(line(OPEN5, '**Bram on first aid:**'), 'never said yes.'), c = strip(s, V + 110, 150, 1700, 330, bold(l), 78), b = sitter(L.pen, 'bram', V + 960, 1092, 1.62, { z: 3, pose: 'shrug', mood: 'flat' }); L.hl([c, 'he never said yes.'], s.at('he never said') - 0.02, { dur: 0.7, until: tL }); b.look(L.T(tN), 0, -12, 0.05); b.look(L.T(s.at('he never said')), 12, -10); b.look(L.T(s.at('he never said') + 0.9), -12, -10); }
      L.cut(AT.OWN, tL); L.label('teaching', 'The list we made ourselves', { at: tL, until: tD }); L.cut(view('DOLL', -400, 604, 2.2), tD); L.label('teaching', 'Made-up planning day. ' + MADE, { at: tD }); L.fly(view('DOLL', 60, 540, 1), tW, { dur: 0.55 });
    },

    // a laugh is not in it
    laugh(s, L) {
      const X = W(0), Y = W(1), Z = W(2), V = W(3), U = W(4), tC = s.at('A club is waiting') - 0.12, tI = s.at('So Ines says') - 0.12, tE = s.at('Every lantern') - 0.12, tP = s.at('comes out of') - 0.14, tS = s.at('Agreed') - 0.14, t2 = s.at('#two') - 0.1, tQ = s.at('and the AI') - 0.12, tD = s.at("Luca's pay stood") - 0.12, tL = s.at('in every list') - 0.12, tN = s.at('#note') - 0.1, tT = s.at("A transcript doesn't") - 0.12; L.start(X + 960, 540, 1); L.label('teaching', 'What you type, word for word', { until: tC }); holed(s, L, X, { punch: s.at('two holes') + 0.05 });
      L.cut(AT.LANTERNS, tC); L.label('teaching', MEETING, { at: tC, until: tQ }); L.cut(view('RULE', 80, 387, 1.7), tI); L.cut(view('RULE', 40, 540, 1), tE); L.cut(AT.PAY, tP); L.cut(AT.SLAP, tS);
      // the same moment, on paper
      L.cut({ x: Y + 960, y: 540, z: 1 }, t2); { const f = L.win({ x: Y + 110, y: 84, w: 1700, h: 912, title: '13-monday-meeting.txt', html: '' }), row = (y, l) => el(`position:absolute;left:70px;right:64px;top:${y}px;font:500 74px/1.24 ${UI};color:#17191e`, safe(l), f.body), q = 'INES: ' + since(said('New rule. Every'), 'New rule.'); row(60, q); const a = row(420, said('KOFI: Agreed.')), c = row(570, said('BRAM: Agreed.')); L.hl([a, 'Agreed.'], t2 + 0.28, { until: tQ }); L.hl([c, 'Agreed.'], t2 + 0.62, { until: tQ }); }
      // the row, and where it is going
      L.cut({ x: Z + 960, y: 540, z: 1 }, tQ); L.label('answer', RUN, { at: tQ, until: tL }); { const R = cells(line(PAY, 'Lanterns Luca promises')), one = R[0].replace(' (sounds like banter)', ' [...]'); if (one === R[0]) throw new Error('the remark is not there'); const h = paper(s, Z + 90, 110, 460, 128, `<b style="font-weight:700">Decided</b>`, { px: 74, lead: 1.1, pad: 40 }), r = torn(s, Z + 90, 380, 1740, 330, [bold(one), bold(R[1])], '640px minmax(0,1fr)', 60, { pad: 0.7, lint: false }); L.under([r, '"Agreed."'], s.at('quotes them') - 0.1, { c: 'blue', until: tD }); L.under([r, '"Agreed."', 2], s.at('quotes them') + 0.24, { c: 'blue', until: tD }); const m = mail(L.pen.add(Z + 2500, 545, { z: 4 }), 'payroll', 620, 520); m.done().only(L.T(tD - 0.02)); m.move(L.T(tD), { x: Z + 1330 }, 0.42, 'out'); s.tl.to(r, { x: 560, duration: 0.7, ease: 'inout' }, tD + 0.5); s.sfx('slide', tD + 0.02, { gain: -9 }); s.sfx('paper-slide', tD + 0.6, { gain: -5 }); L.ring([h, 'Decided'], s.at('under Decided') - 0.06, { c: 'blue', w: 9, until: tL }); }
      L.cut(AT.LISTS, tL); L.label('count', '20 lists by Claude Sonnet, 24 Dec 2026', { at: tL, until: tN });
      // it isn't sure
      L.cut({ x: V + 960, y: 540, z: 1 }, tN); L.label('answer', RUN, { at: tN, until: tT }); { const c = paper(s, V + 110, 100, 1700, 480, bold(cells(line(PAY, 'Lanterns Luca promises'))[0]), { px: 96, lead: 1.2, pad: 76 }); L.hl([c, '(sounds like banter)'], s.at('sounds like') - 0.02, { dur: 0.6, until: tT }); const g = L.pen.add(V + 960, 1010, { k: 1.62, z: 3 }), h = chatty(g, { smile: false }); g.done(); h.look(L.T(tN - 0.3), -9, -13, 0.05); h.look(L.T(tN + 0.5), 10, -13, 0.4); h.look(L.T(s.at('sounds like') + 0.5), -13, 0); h.look(L.T(s.at('sounds like') + 1), 13, 0); h.blink(L.T(tN + 0.95)); const w = wire(L.pen, [V + 1150, 900], { side: -1, x: V + 1270, y: 740, r: 18, k: 0.8, z: 4, forms: ['fist'], out: [0.5, 0], pull: 0.4 }); stir(w.hand, L.T(tN), L.T(tT), (t, q) => { q.x += 9 * Math.sin(t * 9); q.y += 5 * Math.sin(t * 18); }); }
      // the gap where they laughed
      L.cut({ x: U + 960, y: 540, z: 1 }, tT); L.label('teaching', MEETING, { at: tT }); { const tz = s.at('either') + 0.06, f = L.win({ x: U + 110, y: 84, w: 1700, h: 912, title: '13-monday-meeting.txt', html: '' }), row = (y, l) => el(`position:absolute;left:70px;right:64px;top:${y}px;font:500 74px/1.24 ${UI};color:#17191e`, safe(l), f.body); row(48, said('KOFI: Agreed.')); const k = row(690, said('BRAM: Agreed.')); s.tl.to(k, { y: -530, duration: 0.13, ease: 'power2.in' }, tz - 0.13); s.sfx('thump', tz - 0.02, { gain: -2 }); s.sfx('swipe', tz - 0.13, { gain: -8 }); const q = cut(L.pen.add(0, 0, { z: 4 }), 0, 0, box(U + 120, 280, 1680, 528)); ['kofi', 'luca', 'bram'].forEach((n, i) => { const g = q.add(U + 420 + i * 540, 860, { k: 1.52 }), h = O.cast(g, n, { pose: 'none' }); laugh(h, L.T(tT - 0.2), L.T(tz), { body: g, seed: i * 1.4, halo: n === 'bram', amp: 13, f: 21 - i }); }); q.done().only(-EVER, L.T(tz - 0.08)); for (let t = tT + 0.1, i = 0; t < tz - 0.2; t += 0.18 + 0.15 * noise(i++, 8)) s.sfx('knock', t, { gain: -18, rate: 0.62 + 0.3 * noise(i, 2) }); }
    },

    // she needs no second hand
    boss(s, L) {
      const X = W(0), Y = W(1), Z = W(2), V = W(3), tN = s.at('Luca would') - 0.12, tF = s.at("The answer's no") - 0.14, tV = s.at("It's her company") - 0.12, tW = s.at('#wait') - 0.1, tU = s.at('Under Not decided') - 0.12, t12 = s.at('Twelve lists') - 0.12, tQ = s.at('#who') - 0.1, tG = s.at('Then it got') - 0.12, tE = s.at('every time') - 0.12, inn = s.at('or in which') - 0.02, DAY = 'Made-up planning day. ' + MADE; L.start(X + 960, 540, 1); L.label('teaching', 'What you type, word for word', { until: tN });
      { const { H } = holed(s, L, X); L.fly({ x: H[1][0], y: H[1][1], z: 3.4 }, s.at('is the boss') - 0.1, { dur: 0.55 }); }
      L.cut(AT.NAPKIN, tN); L.label('teaching', DAY, { at: tN, until: tU }); L.cut(AT.FLAT, tF); L.cut(AT.VAN, tV); L.cut(AT.WAIT, tW);
      // what stands in the list
      L.cut({ x: Y + 960, y: 540, z: 1 }, tU); L.label('answer', RUN, { at: tU, until: t12 }); { const p = paper(s, Y + 110, 104, 1700, 440, `<div style="font:700 52px/1.2 ${UI};color:#565d66;margin-bottom:22px">Not decided</div><div>${bold(line(TIPI, '**Tipi:** Ines'))}</div>`, { px: 92, lead: 1.2, pad: 76 }); L.under([p, 'Not decided'], s.at('Under Not decided') + 0.3, { c: 'blue', until: t12 }); L.hl([p, 'Ines said no for this year;'], s.at('Ines said no') - 0.02, { dur: 0.9, until: t12 }); L.hl([p, 'nobody agreed.'], s.at('Nobody agreed') - 0.02, { dur: 0.5, until: t12 }); const i = sitter(L.pen, 'ines', Y + 960, 1104, 1.44, { z: 3, mood: 'flat' }), c = L.pen.add(Y + 964, 1104 - 1.44 * 312, { k: 1.22, z: 3.2 }); crown(c); c.done(); i.look(L.T(tU - 0.3), -9, -13, 0.05); i.look(L.T(s.at('Ines said no') + 0.6), 8, -13, 0.7); i.look(L.T(s.at('Nobody agreed') + 0.55), 0, 0, 0.6); i.blink(L.T(s.at('Nobody agreed') + 0.4), L.T(s.at('Nobody agreed') + 1.05)); }
      L.cut(AT.TIPIS, t12); L.label('count', '20 lists by Claude Sonnet, 24 Dec 2026', { at: t12, until: tQ });
      // half a sentence more
      L.cut({ x: Z + 960, y: 540, z: 1 }, tQ); L.label('teaching', 'What you type. The whole request: request-4-long-meeting.txt', { at: tQ, until: tG }); { const a = askBox(L, Z, { w: 1180, h: 700, x: Z + 60 }), g = a.row(`font:600 60px/1.24 ${UI};letter-spacing:-.01em;color:#565d66`, 'For every decision, quote the words in which somebody agreed,'), r = a.row(`font:700 66px/1.2 ${UI};letter-spacing:-.01em;color:#d64a2a;margin-top:10px`); void g; const w = voice(s, 'or in which Ines decided it:'); typed(s, r, [...w, ...'she runs the company.'.split(' ').map((x, i) => [x, w.at(-1)[1] + 0.34 + i * 0.16])], { cps: 26, from: tQ, until: tG, gain: -13 }); const i = sitter(L.pen, 'ines', Z + 1560, 1092, 1.75, { z: 3, arms: [-1], mood: 'smile' }), c = L.pen.add(Z + 1565, 1092 - 1.75 * 312, { k: 1.5, z: 3.2 }); crown(c); c.done(); const h = limb(i, -1, { x: Z + 1370, y: 1130, r: 88, k: 1.1, z: 4, forms: ['offer'] }); h.hand.move(L.T(tQ + 0.35), { x: Z + 1350, y: 830, r: 84 }, 0.34, 'snap'); i.look(L.T(tQ - 0.2), 0, 0, 0.05); i.look(L.T(inn - 0.2), -13, -4); i.nod(L.T(inn + 1.25), 2); i.look(L.T(inn + 1.7), 0, 0); i.blink(L.T(tQ + 0.8)); }
      L.cut(AT.TIPIS, tG); L.label('count', '20 lists by Claude Sonnet, 24 Dec 2026', { at: tG, until: tE });
      L.cut({ x: V + 960, y: 540, z: 1 }, tE); L.label('answer', RUN, { at: tE }); { const p = paper(s, V + 110, 104, 1700, 440, `<div style="font:700 52px/1.2 ${UI};color:#565d66;margin-bottom:22px">Decided</div><div>${bold(line(BOSS, 'No tipi this year'))}</div>`, { px: 88, lead: 1.2, pad: 76 }); O.tick(L.pen.add(V + 1560, 410, { z: 4 }), { s: 200 }).draw(L.T(tE + 0.4), 0.3); void p; const i = sitter(L.pen, 'ines', V + 960, 1104, 1.44, { z: 3, mood: 'smile' }), c = L.pen.add(V + 964, 1104 - 1.44 * 312, { k: 1.22, z: 3.2 }); crown(c); c.done(); i.look(L.T(tE - 0.2), 0, -13, 0.05); i.look(L.T(tE + 0.7), 0, 0); i.nod(L.T(tE + 0.85), 2); }
    },

    // is it a yes, and whose?
    check(s, L) {
      const tY = s.at('Is it a yes') - 0.12, tW = s.at('#whose') - 0.1, tG = s.at('#grin') - 0.12, tR = s.at('You were in') - 0.12; L.start(AT.LONG.x, 540, 1); L.cut(AT.YESNO, tY); L.label('teaching', MEETING, { at: tY }); L.cut(AT.REFEREE, tW); L.cut(AT.SLAP, tG); L.cut(AT.SEVEN, tR); L.fly(view('SEVEN', 0, 470, 1.5), tR + 0.62, { dur: 0.8 });
    },

    // two names beside every decision
    pencil(s, L) {
      const X = W(0), tN = s.at('We gave the AI') - 0.12, t5 = s.at('#five') - 0.1, tE = s.at('every time') - 0.12, tH = s.at('How should') - 0.12, t2 = s.at('#names') - 0.1, tW = s.at("while you're") - 0.1, t1 = s.at('Who wants') - 0.14, t3 = s.at('and who said') + 0.86; L.start(AT.RECORDER.x, 540, 1); L.cut(AT.NOTES, tN); L.label('teaching', 'Made-up notes. ' + MADE, { at: tN, until: t5 });
      // the same five, neatly typed
      L.cut({ x: X + 960, y: 540, z: 1 }, t5); L.label('answer', RUN, { at: t5, until: tE }); { const all = NOTES.text.split('\n'), i = all.findIndex(l => l === '## Decisions'), list = all.slice(i + 1, all.findIndex((l, j) => j > i && l === '')), c = paper(s, X + 190, 84, 1620, 912, `<div style="font:700 52px/1.2 ${UI};margin-bottom:14px">Decisions</div>${list.map(l => `<div style="margin-bottom:17px">${bold(l.replace(/^- /, ''))}</div>`).join('')}`, { px: 46, lead: 1.24, pad: 70 }); ['Sundays:', 'Brown chairs:', 'Gas heaters:', 'Chair price:', 'Bowls Club,'].forEach((w, j) => L.cross([c, w], t5 + 0.14 + j * 0.2, { side: 'left', gap: 8, size: 48, until: tE })); }
      L.cut(AT.PILE, tE); L.label('count', '20 answers of Claude Sonnet, 24 Dec 2026', { at: tE, until: tH }); L.cut(AT.SHRUG, tH); L.cut(view('NAMES', -20, 786, 1.52), t2); L.label('teaching', MEETING, { at: t2 }); L.cut(AT.NAMES, tW); L.cut(view('NAMES', -20, 786, 1.52), t1); L.fly(AT.NAMES, t3, { dur: 0.5 });
    },

    // your turn
    turn(s, L) {
      const X = W(0), tF = s.at("The file's") - 0.12, tP = s.at('Look at what') - 0.66, tJ = s.at('Look at what') - 0.12, tL = s.at('Does Luca') - 0.12, tH = s.at('The harder one') - 0.12, tM = s.at('the last minutes') - 0.12, tS = s.at("If you didn't") - 0.12, tG = s.at('Before the lorry') - 0.12; L.start(AT.TURN.x, 540, 1); L.cut({ x: X + 960, y: 540, z: 1 }, tF); L.label('teaching', 'The folder of this course', { at: tF, until: tJ });
      const f = L.win({ x: X + 70, y: 84, w: 880, h: 912, title: 'tolliver-tents', html: C.fileList(['10-tuesday-inbox.txt', '11-three-hard-messages.txt', '12-friendly-messages.txt', '13-monday-meeting.txt', 'request-4-inbox.txt', 'request-4-planning-day.txt', 'request-4-who-said-yes.txt', 'request-5-numbers.txt'], 42) }), n1 = f.body.querySelector('#f-13-monday-meeting span'), n2 = f.body.querySelector('#f-request-4-who-said-yes span'), t2 = s.at('request four') - 0.02, go = [s.at('and the words') - 0.1, tP - 0.14]; L.ring(n1, s.at('thirteen') - 0.02, { w: 9, until: go[0] }); L.ring(n2, t2, { w: 9, until: go[1] }); askBox(L, X, { w: 860, h: 560, x: X + 1000 });
      [[n1, '13-monday-meeting.txt'], [n2, 'request-4-who-said-yes.txt']].forEach(([n, t], i) => { const q = L.find(n), at = go[i], e = s.html(`<div style="position:absolute;z-index:30;left:${q.x - 24}px;top:${q.y - 14}px;height:84px;padding:0 28px;border:4px solid #1d62c9;border-radius:14px;background:#dbe8fb;font:600 42px/76px ${UI};color:#1d4f9c;white-space:nowrap;box-sizing:border-box">${t}</div>`); shown(s, e, at); s.tl.to(e, { x: X + 1096 - (q.x - 24), y: 540 + i * 118 - (q.y - 14), duration: 0.34, ease: 'inout' }, at); s.sfx('paper-slide', at, { gain: -6 }); }); s.sfx('send', tJ - 0.14, { gain: -7 });
      L.cut(AT.JOKES, tJ); L.cut(AT.PACKET, tL); L.cut(AT.HARD, tH); L.cut(AT.MINUTES, tM); L.cut(AT.SAY, tS); L.cut(AT.GATE, tG);
    },

    // the ones who write
    bridge(s, L) { L.start(AT.TALK.x, 540, 1); L.cut(AT.DESK, s.at('Wait till') - 0.12); },
  },
});
