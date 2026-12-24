// The course in ninety seconds. Master picture: one message to the team. Whole in the first frame, bland in the second scene, and at the end its last line is under a flap.
import { lesson, md } from 'kit/lesson.js';
import { source, noise, presenter } from 'kit';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';

const get = f => fetch(new URL('./assets/' + f, import.meta.url)).then(r => { if (!r.ok) throw new Error(f + ' is missing'); return r; }), json = async f => (await get(f)).json();
const NOTES = (await (await get('notes.txt')).text()).trimEnd(), ANSWER = await json('answer.json'), [LIST] = ANSWER.text.split(/\n---\n/), INBOX = await json('inbox.json'), LEASE = await json('lease.json'), RUNS = await json('runs.json');
const REPORT = (await (await get('report.md')).text()).trim(), MADE = 'Made-up company', RUN = 'Claude, 23 Dec 2026. Made-up company';
const safe = t => t.replace(/</g, '&lt;');

// Stations on the wall. The desk of the first scene is at 0..1920.
const BLAND = 4000, WORDS = 7000, MAIL = 10000, HOOK = 12600, ROW = 16000, REP = 24000, RUNX = 27500, FREE = 31000, MSG = 33600, END = 36600;
const parts = (s, page, times) => { let now = null; for (const e of page.children) { const h = e.tagName === 'P' && e.children.length === 1 && e.textContent.trim(); if (times[h] !== undefined) now = times[h]; if (now !== null) s.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.15 }, now); } };

export default lesson({
  board(b, T) {
    // ---- you, at your desk, with an answer you did not want
    const y0 = T('bland'), tSelf = T('bland', '#self'), tFor = T('bland', 'This course'), desk = O.atDesk(b.add(BLAND + 470, 660, { k: 1.12 }), 'you', { pose: 'type', mood: 'flat' }), you = desk.person;
    you.blink(y0 + 1.1, y0 + 4.2).tap(y0, T('bland', 'you got')).look(T('bland', 'you got'), 13, -4, 1.2).mood(T('bland', '#bland'), 'worry').look(T('bland', 'Fixing'), 13, 6, 3).shake(T('bland', 'took longer'), 2).mood(tSelf, 'flat').tap(tSelf + 0.35, tFor - 0.3).look(tFor - 0.1, 0, 0, 3).mood(tFor, 'smile').nod(tFor + 0.35, 1);
    const bin = b.add(BLAND + 1010, 985, { k: 0.95 }), B = O.bin(bin), ball = b.add(BLAND + 1420, 470, { k: 2.2, z: 6 }); O.paperBall(ball); ball.only(tSelf + 0.1, tSelf + 0.95); ball.move(tSelf + 0.12, { x: BLAND + 1010, y: 640, r: -260, k: 1.25 }, 0.48, 'none').move(tSelf + 0.6, { y: 880, r: -300, k: 1.1 }, 0.3, 'power2.in'); B.open(tSelf + 0.2); B.close(tSelf + 0.95);

    // ---- three things you learn
    const w = [['Hand over', 'hand over', WORDS + 390, 'red'], ['Ask', 'ask for', WORDS + 960, 'blue'], ['Check', 'to check', WORDS + 1560, 'ink']];
    for (const [word, cue, x, pen] of w) b.write(word, { x, y: 850, size: word.length > 6 ? 140 : 190, align: 'center', pen }).draw(T('bland', cue) + 0.04, 0.4);
    const f = b.add(WORDS + 390, 640, { k: 1.25 }), F = O.folder(f, 'notes'); f.pop(T('bland', 'hand over') - 0.08, { from: 0.4, dur: 0.3 }); F.out(T('bland', 'hand over') + 0.25, 90, 0.4);
    const q = b.add(WORDS + 960, 640, { k: 1.2 }); O.bubble(q, 'Leave out\nanything private.', { w: 420, size: 54, read: false }); q.pop(T('bland', 'ask for') - 0.08, { from: 0.4, dur: 0.3 });
    const p = b.add(WORDS + 1540, 420, { k: 1 }); O.pageOf(p, { w: 300, h: 400, lines: 7, title: 'Message', read: false }); p.pop(T('bland', 'to check') - 0.08, { from: 0.4, dur: 0.3 }); const lens = b.add(WORDS + 1470, 330, { k: 0.95, z: 4 }); O.magnifier(lens); lens.pop(T('bland', 'to check') + 0.12, { from: 0.4, dur: 0.25 }); lens.move(T('bland', 'before you') - 0.1, { x: WORDS + 1600, y: 500 }, 0.9, 'inout');

    // ---- twenty messages, three piles
    const i0 = T('inbox'), names = [['Today', 'red', 330], ['This week', 'blue', 960], ['Can wait', 'ink', 1590]], pile = { 2: 0, 3: 0, 6: 0, 12: 0, 13: 0, 15: 0, 18: 2, 1: 2, 19: 2, 10: 2, 16: 2, 4: 2 }, high = [0, 0, 0];
    for (const [name, c, x] of names) { const t = b.add(MAIL + x, 860, { k: 1.05 }); t.solid('M-230,-46 L230,-46 L206,20 L-206,20 Z', 9).felt('M-230,-46 L230,-46 L206,20 L-206,20 Z', c, { gap: 20 }); t.done?.(); b.write(name, { x: MAIL + x, y: 985, size: 96, align: 'center', pen: c }).draw(i0 - 0.1, 0.35); }
    const tS = T('inbox', 'sorted'), order = [...INBOX.keys()].sort((m, n) => noise(m, 5) - noise(n, 5));
    INBOX.forEach((m, i) => { const col = i % 10, r = Math.floor(i / 10), e = b.add(MAIL + 190 + col * 171, 170 + r * 150, { k: 0.42, r: (noise(i, 3) - 0.5) * 9, z: 2 }); O.envelope(e, { seal: '' }); e.done?.(); const at = i0 - 0.05 + i * 0.022; e.pop(at, { from: 0.2, dur: 0.22 });
      const to = pile[m.n] ?? 1, k = high[to]++, go = tS + order.indexOf(i) * 0.075; e.move(go, { x: MAIL + names[to][2] + (noise(i, 9) - 0.5) * 210, y: 800 - k * 30, r: (noise(i, 4) - 0.5) * 26, k: 0.5 }, 0.42, 'inout'); if (i % 3 === 0) b.sfx(go + 0.36, 'paper-flip', { gain: -12 }); });
    // ---- and one is a trick
    const tT = T('inbox', '#trick'), rod = b.add(HOOK + 420, 790, { k: 1.5 }), R = O.fishingRod(rod, { bait: 'envelope', line: 300 }); rod.move(tT - 1.2, { x: HOOK + 420, y: 790 }, 0.01); R.reel(tT + 0.05, 420, 0.5); R.bite(tT + 0.75); b.sfx(tT + 0.1, 'swipe', { gain: -8 });
    b.write('A trick.', { x: HOOK + 1330, y: 930, size: 220, align: 'center', pen: 'red' }).draw(T('inbox', 'a trick') - 0.02, 0.35);

    // ---- the folder from a company that does not exist
    const t0 = T('free'), tF = T('free', 'a folder'), tM = T('free', '#make'); b.write('Free', { x: FREE + 960, y: 930, size: 380, align: 'center', pen: 'red' }).draw(T('free', 'free') - 0.05, 0.35).only(-1e9, tF - 0.05);
    const tent = b.add(FREE + 560, 620, { k: 0.92 }); O.bigTent(tent); tent.draw(tF + 0.1, 0.8, { hands: 6 }); const van = b.add(FREE + 1500, 620, { k: 0.72 }); O.tollVan(van); van.pop(T('free', 'a tent') - 0.1, { from: 0.5, dur: 0.3 });
    const fo = b.add(FREE + 960, 980, { k: 1.7, z: 5 }), G = O.folder(fo, 'Tolliver Tents'); fo.pop(tF - 0.05, { from: 0.4, dur: 0.32 }); G.out(tF + 0.45, 120, 0.4); b.sfx(tF, 'thump', { gain: -8 }); void t0; void tM;

    // ---- the last card
    const tE = T('free', 'send', { edge: 'end' }) + 0.75; b.write('Claude at Work', { x: END + 960, y: 520, size: 230, align: 'center' }).draw(tE - 0.1, 0.45); b.write('From messy request to finished file', { x: END + 960, y: 690, size: 104, align: 'center', pen: 'blue', face: 'note' }).draw(tE + 0.15, 0.5);
  },

  scenes: {
    // 0:00 the page of notes, and the message it became
    sent(s, L) {
      s.music('lofi', 0.05, { gain: -15 }); L.label('answer', RUN); const n = L.file({ x: 44, y: 84, w: 896, h: 912, title: 'notes.txt', text: NOTES, size: 26 }), a = L.page({ x: 980, y: 84, w: 896, h: 912, title: 'What we agreed', html: md(LIST), size: 26 }), tL = s.at('#list');
      L.start(n.el, { zoom: 1.62, view: n.el }); L.fly({ x: 960, y: 540, z: 1 }, tL - 0.2, { dur: 0.6 }); s.tl.from(a.el, { x: 1000, duration: 0.5, ease: 'out' }, tL - 0.1); s.sfx('paper-slide', tL);
      L.ring([n.page, 'no wait'], 0.7, { until: tL }); L.ring([n.page, 'heaters!!'], 1.15, { until: tL });
      const tD = s.at('Every decision'), tN = s.at('every name'), tT = s.at('every date'), fly = (from, to, at, k = 1) => L.carry([n.page, from], [a.page, to, k], at, { sfx: 'swipe', gain: -14 });
      fly('hire one in, about 90', 'hire in one, at about 90', tL + 0.55); fly('not now, ask me in june', 'not for now', tL + 0.75); fly('kofi will go', 'Look at the field', tL + 0.95);
      L.brace([a.page, 'Decisions'], tD - 0.05, { until: tD }); for (const [k, w] of ['Heaters:', 'Harlow payment:', 'Bigger van:', 'Spring fair'].entries()) L.hl([a.page, w], tD + k * 0.1, { dur: 0.14 }); s.sfx('marker', tD, { gain: -9 });
      L.ring([a.page, 'Kofi'], tN, { c: 'blue', pad: 5, w: 6 }); L.ring([a.page, 'Kofi', 2], tN + 0.14, { c: 'blue', pad: 5, w: 6 }); s.sfx('marker', tN, { gain: -9 }); L.under([a.page, 'Today, Mon 1 March'], tT, { c: 'red' }); L.under([a.page, 'Thu 4 March'], tT + 0.14, { c: 'red' }); s.sfx('marker', tT, { gain: -9 });
    },

    // 0:08 what you got the last time
    bland(s, L) {
      const tG = s.at('you got'), tB = s.at('#bland'), tX = s.at('Fixing it'), tS = s.at('#self'), tF = s.at('This course'), t3 = s.at('#three'); L.start(BLAND + 960, 540); L.label('teaching', 'A made-up answer', { until: tS + 0.2 });
      const p = L.page({ x: BLAND + 1010, y: 84, w: 866, h: 790, title: 'Assistant', size: 44, html: '<p>Dear team,</p><p>I hope this message finds you well. I wanted to reach out to share some key takeaways from our productive discussion.</p><p>Going forward, it will be important to ensure alignment across all workstreams.</p><p>Please do not hesitate to reach out should you have any questions.</p>' });
      s.tl.set(p.el, { autoAlpha: 0 }, 0).set(p.el, { autoAlpha: 1 }, tG - 0.5).from(p.el, { scale: 0.12, x: -640, y: 260, transformOrigin: '0% 100%', duration: 0.42, ease: 'out' }, tG - 0.5); s.sfx('pop-low', tG - 0.2);
      s.tl.to(p.page, { color: '#c3c8ce', duration: 0.45, ease: 'none' }, tB); s.sfx('pop-low', tB, { gain: -4, rate: 0.8 });
      const cut = ['I hope this message finds you well.', 'I wanted to reach out to share', 'key takeaways', 'productive', 'it will be important to ensure alignment across all workstreams.', 'Please do not hesitate to reach out'], end = s.at('writing it', { edge: 'end' }); cut.forEach((w, i) => { const at = tX + i * (end - tX) / cut.length; L.strike([p.page, w], at, { dur: 0.22, w: 9, until: tS + 0.1 }); if (i % 2 === 0) s.sfx('marker', at, { gain: -9 }); });
      s.tl.to(p.el, { scale: 0.05, rotation: 40, x: -30, y: -60, duration: 0.2, ease: 'in' }, tS - 0.06).set(p.el, { autoAlpha: 0 }, tS + 0.12); s.sfx('paper-tear', tS - 0.02, { gain: -8 }); s.sfx('thump', tS + 0.88, { gain: -8 });
      L.fly({ x: BLAND + 470, y: 420, z: 1.75 }, tF - 0.15, { dur: 0.6 }); L.fly({ x: WORDS + 960, y: 540, z: 1 }, t3 - 0.55, { dur: 0.7 }); s.sfx('whoosh-soft', t3 - 0.2, { gain: -9 }); for (const w of ['hand over', 'ask for', 'to check']) s.sfx('pop', s.at(w), { gain: -5 });
    },

    // 0:23 first thing you will make
    inbox(s, L) {
      const tR = s.at('#road'), tC = s.at('closed'), tT = s.at('#trick'), m = INBOX.find(q => q.n === 2); L.start(MAIL + 960, 540); L.label('teaching', MADE); L.step(1, 3, 'Your inbox'); s.sfx('paper-stack', 0.05, { gain: -6 });
      const p = L.page({ x: MAIL + 330, y: 120, w: 1260, h: 720, title: `${m.who}: ${m.what}`, size: 50, html: `<p>${safe(m.text)}</p>` }); s.tl.set(p.el, { autoAlpha: 0 }, 0).set(p.el, { autoAlpha: 1 }, tR - 0.1).from(p.el, { y: 620, scale: 0.35, rotation: -6, duration: 0.42, ease: 'out' }, tR - 0.1); s.sfx('paper-slide', tR);
      L.hl([p.page, 'Church Lane is closed that day'], tC - 0.15, { sfx: 'marker', gain: -8 }); L.to([p.page, 'Church Lane is closed that day'], tC - 0.35, { zoom: 1.5, view: p.el });
      L.fly({ x: HOOK + 960, y: 540, z: 1 }, tT - 0.2, { dur: 0.45 }); s.sfx('whoosh-soft', tT, { gain: -8 });
    },

    // 0:33 second thing: nine pages, and the clause that changes another one
    lease(s, L) {
      const t6 = s.at('#six'), t9 = s.at('#nine'), tA = s.at("You'll get"), tK = s.at('#look'), W = 700, H = 900, X = i => ROW + (i % 5) * 780, Y = i => 90 + Math.floor(i / 5) * 980; L.label('answer', RUN, { at: tA - 0.1 }); L.label('teaching', 'Made-up lease', { until: tA - 0.1 }); L.step(2, 3, 'A lease');
      const sheets = LEASE.map((t, i) => { const e = s.html(`<div class="win" data-lint="off" style="position:absolute;left:${X(i)}px;top:${Y(i)}px;width:${W}px;height:${H}px;box-sizing:border-box;background:#fff;box-shadow:0 0 0 4px #17191e;border-radius:4px;padding:34px 38px;overflow:hidden;font:450 ${i === 8 ? 23.5 : 23}px/1.42 'Schibsted Grotesk';color:#17191e;white-space:pre-wrap">${safe(i === 5 ? t.slice(t.indexOf('9. Ending')) : i === 8 ? t.slice(t.indexOf('SCHEDULE 2')) : t)}</div>`); s.tl.from(e, { y: 1200, rotation: (i % 2 ? 1 : -1) * 5, duration: 0.4, ease: 'out' }, i * 0.07); return e; });
      const nr = LEASE.map((t, i) => { const e = s.html(`<div data-lint="off" style="position:absolute;left:${X(i) + W / 2 - 150}px;top:${Y(i) + 270}px;width:300px;height:300px;border-radius:50%;background:#fff;box-shadow:0 0 0 14px #17191e;text-align:center;font:800 210px/290px 'Schibsted Grotesk'">${i + 1}</div>`); s.tl.from(e, { scale: 0, duration: 0.2, ease: 'snap' }, 0.3 + i * 0.07); return e; }); s.sfx('paper-stack', 0.1, { gain: -5 }); for (const [i, at] of [[5, t6 - 0.12], [8, t9 - 0.2]]) s.tl.to(nr[i], { scale: 0, duration: 0.18, ease: 'in' }, at);
      L.start(ROW + 1910, 1010, 0.475); const c6 = [sheets[5], "three months' notice"], c9 = [sheets[8], 'for "three months" read "six months".'];
      L.to(c6, t6 - 0.2, { zoom: 2.15, view: sheets[5] }); L.ring(c6, s.at('three months'), { sfx: 'marker', gain: -8 }); s.sfx('page', t6 - 0.1);
      L.fly(c9, t9 - 0.45, { zoom: 2.2, view: sheets[8], dur: 0.65 }); L.ring(c9, s.at('says six') - 0.05, { sfx: 'marker', gain: -8 }); s.sfx('page', t9 - 0.2);
      // the answer, and the page it points to
      const a = L.page({ x: X(8) + W + 70, y: Y(8), w: 1040, h: 900, title: 'Claude', size: 36, html: md(["**Give notice so that it counts no later than Wednesday 30 June 2027.** [...]", "- **Clause 9.1, p. 6:** you may end the lease \"on 31 December in any year, after the first period, by giving the other at least three months' notice in writing.\"", "- **Schedule 2(c), p. 9**, changes that to: \"for 'three months' read 'six months'.\"", "- **The Schedule wins. Clause 11.6, p. 8:** \"Where a Schedule and a clause do not agree, the Schedule wins.\""].join('\n\n')) });
      s.tl.set(a.el, { autoAlpha: 0 }, 0).set(a.el, { autoAlpha: 1 }, tA - 0.15).from(a.el, { x: 900, duration: 0.45, ease: 'out' }, tA - 0.15); s.sfx('paper-slide', tA); L.fly({ x: (X(8) + X(8) + W + 70 + 1040) / 2, y: Y(8) + 466, z: 1 }, tA - 0.25, { dur: 0.6 });
      L.hl([a.page, 'Schedule 2(c), p. 9'], s.at('page beside'), { sfx: 'marker', gain: -9 }); L.link([a.page, 'Schedule 2(c), p. 9'], c9, tK - 0.1, { out: 'left', into: 'bottom', w: 10, bow: 0.35, sfx: 'pencil', gain: -6 });
    },

    // 0:43 third thing: the check
    eight(s, L) {
      const tH = s.at('We hid'), tO = s.at('#alone'), t2 = s.at('about two'), tB = s.at('#beside'), t8 = s.at('all eight'), x = REP; L.start(x + 960, 540); L.label('teaching', 'Our own test. Made-up company', {}); L.step(3, 3, 'The check');
      const p = L.page({ x: x + 60, y: 90, w: 1010, h: 900, title: 'january-report', size: 28, lead: 1.33, html: md(REPORT.replace(/^# (.+)$/m, '**$1**')) }); s.tl.from(p.el, { y: 1000, rotation: -2, duration: 0.45, ease: 'out' }, 0); s.sfx('paper-slide', 0.1);
      const bad = ['none was cancelled', '10,370', '75% of the value', 'Friday 6 February', '890 a day', 'Bram repairs', 'the whole evening was perfect', 'find us through friends'], see = [3, 7], rest = [0, 1, 2, 4, 5, 6];
      bad.forEach((w, i) => L.under([p.page, w], tH + 0.25 + i * 0.09, { dur: 0.14, w: 7 })); s.sfx('scroll', tH + 0.2, { gain: -6 });
      see.forEach((k, i) => { const at = t2 - 0.15 + i * 0.3; L.hl([p.page, bad[k]], at, { dur: 0.16 }); s.sfx('tick', at, { gain: 0 }); }); rest.forEach((k, i) => { const at = tB + 0.75 + i * 0.13; L.hl([p.page, bad[k]], at, { dur: 0.12 }); s.sfx('tick', at, { gain: -1, rate: 1 + i * 0.05 }); });
      const big = (t, c, a, y) => { const e = s.html(`<div style="position:absolute;left:${x + 1130}px;top:${y}px;width:760px;text-align:center;font:800 200px/1 'Schibsted Grotesk';color:${c};letter-spacing:-.04em">${t}</div>`); s.tl.set(e, { autoAlpha: 0 }, 0).set(e, { autoAlpha: 1 }, a).from(e, { scale: 0.7, duration: 0.25, ease: 'snap' }, a); };
      L.note('the report alone', tO + 0.1, { x: x + 1510, y: 158, size: 76, align: 'center', r: -1 }); big('2 of 8', '#d64a2a', t2 - 0.05, 176); L.note('with its sources', tB + 0.35, { x: x + 1510, y: 484, size: 76, align: 'center', r: -1 });
      ['bookings', 'prices', 'crew notes', 'a guest wrote'].forEach((t, i) => { const e = s.html(`<div style="position:absolute;left:${x + 1140 + (i % 2) * 385}px;top:${520 + Math.floor(i / 2) * 104}px;width:355px;height:84px;box-sizing:border-box;border:4px solid #17191e;border-radius:8px;background:#fff;text-align:center;font:650 44px/76px 'Schibsted Grotesk'">${t}</div>`); s.tl.from(e, { x: 900, duration: 0.36, ease: 'out' }, tB - 0.05 + i * 0.08); s.sfx('paper-flip', tB + 0.12 + i * 0.08, { gain: -10 }); });
      big('8 of 8', '#1d62c9', t8 - 0.06, 716); s.sfx('ding', t8, { gain: -8 }); source(s, 'Our own test, 23 December 2026. 240 runs.<br>With its sources, all eight in 119 of 120.', tO, { x: 1140, y: 930 });
    },

    // 0:54 where the instructor stands
    async camera(s, L) {
      if (await presenter(s, { parent: s.hud, x: 0, y: 0, w: 1920, h: 1080, pos: [0.5, 0.42] })) { s.musicStop(0, { fade: 0.5 }); return; }      // his own video lies in recordings/: he has the whole frame
      const tT = s.at('two hundred'), tC = s.at("You'll see"), tB = s.at('The bad'), x = RUNX, cw = 76, gap = 82, X0 = x + 240; L.start(x + 960, 540); s.sfx('paper-stack', 0.1, { gain: -6 });
      const lines = { notes: ['Notes', 0, 4], inbox: ['Inbox', 4, 2], week: ['Numbers', 6, 2], lease: ['Lease', 8, 2] }, n = {};
      for (const [k, [t, r, h]] of Object.entries(lines)) s.html(`<div style="position:absolute;left:${x + 20}px;top:${96 + r * 84 + h * 42 - 26}px;width:200px;text-align:right;font:650 44px/1.1 'Schibsted Grotesk'">${t}</div>`);
      RUNS.forEach(([job, , , share], i) => { const k = (n[job] = (n[job] ?? -1) + 1), r = lines[job][1] + Math.floor(k / 20), c = k % 20, full = share > 0.999, e = document.createElement('div'); e.style.cssText = `position:absolute;left:${X0 + c * gap}px;top:${96 + r * 84}px;width:${cw - 10}px;height:70px;box-sizing:border-box;border:4px solid #17191e;border-radius:6px;background:#fff;overflow:hidden`; const f = document.createElement('i'); f.style.cssText = `position:absolute;left:0;bottom:0;width:100%;height:${share * 100}%;background:#a9c6ef`; e.appendChild(f); s.world.appendChild(e);
        s.tl.from(e, { scale: 0, duration: 0.16, ease: 'out' }, tT - 0.3 + (i % 20) * 0.028 + Math.floor(i / 20) * 0.06); s.tl.from(f, { height: 0, duration: 0.3, ease: 'out' }, tC + c * 0.02); if (full) s.tl.to(e, { opacity: 0.28, duration: 0.2, ease: 'none' }, tB); else s.tl.to(f, { background: '#f0a28f', duration: 0.15, ease: 'none' }, tB).to(e, { borderColor: '#d64a2a', y: -5, duration: 0.18, ease: 'snap' }, tB + noise(i, 2) * 0.2); });
      s.musicStop(0, { fade: 0.5 }); s.sfx('count', tC, { gain: -8 }); s.sfx('pop-low', tB, { gain: -3 }); L.note('in the finished promo, the instructor stands here', 0.9, { x: x + 960, y: 1010, size: 60, align: 'center', r: -1 });
    },

    // 1:10 what the free lectures give you, and one line you should not send
    free(s, L) {
      const tM = s.at('#make'), tB = s.at('#bottom'), tL = s.at("There's a line"), tE = s.at('send', { edge: 'end' }) + 0.65; L.start(FREE + 960, 540); s.music('lofi', 0.1, { gain: -15 }); s.musicStop(tE + 0.6, { fade: 2 }); L.label('teaching', 'Tolliver Tents, a made-up company', { at: s.at('a tent') - 0.4, until: tM - 0.1 }); L.label('answer', RUN, { at: tM - 0.1, until: tE });
      const tF = s.at('a folder'); [['1.1', 'Messy notes to a message you can send'], ['1.2', 'The line it should not have written'], ['1.3', 'Four jobs, two hundred runs'], ['3.1', 'What a plain question already gets right']].forEach(([n, t], i) => { const e = s.html(`<div class="win" style="position:absolute;left:${FREE + 75 + i * 450}px;top:170px;width:420px;height:400px;box-sizing:border-box;background:#fff;box-shadow:0 0 0 4px #17191e;border-radius:12px;padding:34px 32px;font:700 47px/1.16 'Schibsted Grotesk'"><div style="font-size:84px;line-height:1;color:#1d62c9;margin-bottom:34px">${n}</div>${t}</div>`); s.tl.from(e, { y: 700, rotation: (i % 2 ? 1 : -1) * 4, duration: 0.34, ease: 'out' }, i * 0.06).to(e, { y: -900, duration: 0.3, ease: 'in' }, tF - 0.3 + i * 0.03); }); s.sfx('paper-stack', 0.05, { gain: -8 });
      const a = L.page({ x: MSG + 320, y: 84, w: 1280, h: 912, title: 'Your first message', size: 34, html: md(ANSWER.text) }); L.fly({ x: MSG + 960, y: 540, z: 1 }, tM - 0.35, { dur: 0.6 }); s.sfx('whoosh-soft', tM - 0.1, { gain: -8 });
      const last = a.page.lastElementChild; a.scroll(a.full(), tB - 0.45, { dur: 0.9, ease: 'inout' }); s.sfx('scroll', tB - 0.4, { gain: -4 }); const top = L.find(last), end = a.full();
      // a flap of paper over the rest of the line: only its first words can be read
      const y = top.y - end, flap = s.html(`<div data-lint="off" style="position:absolute;left:${MSG + 340}px;top:${y + 50}px;width:1240px;height:${84 + 912 - y - 54}px;transform-origin:50% 0;background:repeating-linear-gradient(#fff 0 40px,#e4e8ec 40px 43px);box-shadow:0 0 0 4px #17191e,0 16px 22px rgba(20,24,30,.18);border-radius:3px"></div>`); s.tl.set(flap, { autoAlpha: 0 }, 0).set(flap, { autoAlpha: 1 }, tB + 0.44); s.onFrame(t => { const p = Math.max(0, Math.min(1, (t - tL - 0.15) / 0.5)), q = p * p * (3 - 2 * p), w = Math.sin(Math.max(0, t - tL - 0.65) * 3.2) * 1.2 * (t > tL + 0.65 ? 1 : 0); flap.style.transform = `perspective(900px) rotateX(${-(q * 17 + w)}deg)`; });
      L.to([a.page, 'For you only'], tL - 0.3, { zoom: 1.65, view: a.el, dy: 20 }); L.ring([a.page, "(don't send)"], s.at("shouldn't"), { sfx: 'marker', gain: -7 }); s.sfx('paper-flip', tL + 0.2, { gain: -4 });
      L.fly({ x: END + 960, y: 540, z: 1 }, tE - 0.3, { dur: 0.5 }); s.sfx('whoosh-soft', tE - 0.1, { gain: -8 }); source(s, 'Independent. Not made, sponsored or approved by Anthropic.', tE + 0.1, { x: 420, y: 900 });
    },
  },
});
