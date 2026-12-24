// Lecture 1.1. Master picture: a messy page on the left, a clean list on the right, and the same words crossing the gap.
import { lesson, md } from 'kit/lesson.js';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';

const get = f => fetch(new URL('./assets/' + f, import.meta.url)).then(r => { if (!r.ok) throw new Error(f + ' is missing'); return r; });
const NOTES = (await (await get('notes.txt')).text()).trimEnd(), REQUEST = (await (await get('request.txt')).text()).trim(), ANSWER = await (await get('answer.json')).json();
const [LIST, PRIVATE] = ANSWER.text.split(/\n---\n/);
const MADE = 'Tolliver Tents, an invented company', RUN = 'Claude Sonnet, 23 Dec 2026';

// Stations on the wall: the desk is at 0..1920. The others are far enough away that nobody peeks in.
const ROOM = { x: 4300, y: 540 }, FIELD = { x: 7300, y: 540 }, OFFICE = { x: 9700, y: 540 }, ASK = { x: 12200, y: 540 }, TURN = { x: 14900, y: 540 }, OWN = { x: 17600, y: 540 };

/** Give every part of the answer the moment it appears. */
const parts = (s, page, times) => { let now = null; for (const e of page.children) { const h = e.tagName === 'P' && e.children.length === 1 && e.textContent.trim(); if (times[h] !== undefined) now = times[h]; if (now !== null) s.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.18 }, now); } };

export default lesson({
  board(b, T) {
    // ---- half past nine, seven people
    const room = O.meetingTable(b.add(ROOM.x, ROOM.y + 210), ['ines', 'kofi', 'bram', 'mei', 'luca', 'you', 'asha']), P = room.people; for (const q of room.groups) q.done?.();
    // What they say is in the notes: nobody has to read it, but whoever does will find it on the page a moment later. One bubble a place, never two neighbours at once.
    const chat = [['ines', 'Now then', 0.2, 1.5], ['bram', 'The ground is soft', 0.75, 2.3, 1], ['luca', 'She wants 200', 1.35, 3.05], ['kofi', '60 pegs', 2.45, 4.0], ['mei', 'They still owe us', 3.1, 4.62], ['asha', 'Sorry! The website...', 1.9, 3.6, -1], ['you', 'Slower!', 3.75, 4.62]];
    for (const [who, words, a, z, side = 0] of chat) { P[who].talk(a, Math.min(z, a + 1.2)); if (who !== 'you') P.you.look(a, who === 'asha' ? 12 : -12, 0); const q = room.bubbles[Object.keys(P).indexOf(who)].add(); O.bubble(q, words, { w: 330, size: 50, side, read: false }); q.draw(a, 0.4, { hands: 0 }); q.only(a, z); }
    for (const who of ['ines', 'kofi', 'bram', 'mei', 'luca', 'asha']) P[who].idle(0, 4.6);
    const clock = b.add(ROOM.x - 790, 210, { k: 0.95 }); O.wallClock(clock, { at: '09:30' }); clock.done();
    b.sfx(0.05, 'amb-room', { gain: -22 });

    // ---- the company
    const f = FIELD, t0 = T('open', 'Tolliver Tents'), tent = b.add(f.x - 230, f.y + 300, { k: 1.05 }), van = b.add(f.x + 560, f.y + 330, { k: 0.8 });
    O.bigTent(tent); tent.draw(T('open', 'The notes') - 0.24, 1.2, { hands: 6 }); O.tollVan(van); van.draw(T('open', 'They rent'), 0.9, { hands: 6 });
    b.write('Tolliver Tents', { x: f.x - 40, y: f.y - 300, size: 150, align: 'center', pen: 'blue' }).draw(t0 - 0.12, 0.8);
    b.write('weddings', { x: f.x - 230, y: f.y + 420, size: 84, face: 'note', align: 'center' }).draw(T('open', 'weddings'), 0.4); b.write('and fairs', { x: f.x + 560, y: f.y + 420, size: 84, face: 'note', align: 'center' }).draw(T('open', 'and fairs'), 0.4);

    // ---- you run the office
    const o = OFFICE, me = b.add(o.x, o.y + 250, { k: 1.45 }), tY = T('open', 'You run'); const you = O.cast(me, 'you', { pose: 'type' }); me.draw(tY - 0.35, 0.8, { hands: 6 }); const lap = b.add(o.x, o.y + 330, { k: 1.3, z: 2 }); O.laptopBack(lap); lap.draw(tY + 0.1, 0.5, { hands: 5 });
    b.write('You run the office', { x: o.x, y: o.y - 330, size: 130, align: 'center', pen: 'red' }).draw(tY + 0.1, 0.8); you.blink(tY + 0.9).tap(tY + 0.8, T('open', 'For now'));

    // ---- it asked
    const k = ASK, tD = T('read', "didn't guess"), tA = T('read', 'It asked'), tR = T('read', "And you'd rather");
    const day = (d, x, at) => { const q = b.add(x, k.y - 215, { k: 0.95, r: d === '5' ? -3 : 3 }); A.calendar(q, { month: 'FRI', day: d, year: 'MARCH' }); q.draw(at, 0.45, { hands: 6 }).only(-1e9, tR - 0.1); b.sfx(at, 'paper-flip', { gain: -8 }); }; day('5', k.x - 430, T('read', 'this Friday') - 0.3); day('12', k.x + 430, T('read', 'the one after') - 0.1); b.write('?', { x: k.x, y: k.y - 95, size: 320, align: 'center', pen: 'red' }).draw(T('read', 'the one after') + 0.4, 0.3).only(-1e9, tR - 0.1);
    b.write("It didn't guess.", { x: k.x, y: k.y + 150, size: 130, align: 'center' }).draw(tD - 0.1, 0.6).only(-1e9, tR - 0.1); b.write('It asked.', { x: k.x, y: k.y + 370, size: 210, align: 'center', pen: 'blue' }).draw(tA - 0.05, 0.5).only(-1e9, tR - 0.1);
    const wed = b.add(k.x - 150, k.y + 330, { k: 1.15 }); O.bigTent(wed); wed.draw(tR - 0.1, 1.2, { hands: 7 }).only(tR - 0.1); const mum = b.add(k.x + 610, k.y + 420, { k: 1.25 }), H = O.cast(mum, 'harlow'); mum.draw(tR + 0.9, 0.9, { hands: 6 }).only(tR + 0.9); H.mood(T('read', 'day of'), 'surprise');
    b.write('150 lanterns', { x: k.x - 330, y: k.y - 330, size: 92, face: 'note' }).draw(T('read', 'on Monday') + 0.2, 0.45).only(tR); b.write('she was promised 200', { x: k.x + 470, y: k.y - 330, size: 72, face: 'note', pen: 'red', align: 'center' }).draw(T('read', 'than on') - 0.1, 0.5).only(tR);

    // ---- your turn
    const u = TURN, x = u.x - 760, row = i => u.y - 110 + i * 170, tT = T('turn', 'Your turn'); 
    const sheet = (x, y, name, at, { until, seed = 3, c, w = 250, h = 320, k = 1 } = {}) => { const g = b.add(x, y, { k }); g.solid(`M${-w / 2},${-h / 2} L${w / 2 + 3},${-h / 2 + 2} L${w / 2},${h / 2} L${-w / 2 - 2},${h / 2 - 2} Z`, 8); for (let i = 0; i < 6; i++) g.pen(`M${-w / 2 + 34},${-h / 2 + 52 + i * 42} L${-w / 2 + 34 + (w - 68) * (0.55 + ((i * seed * 37) % 45) / 100)},${-h / 2 + 50 + i * 42}`, 7, { c }); if (name) g.write(name, { x: 0, y: h / 2 + 70, size: 62, face: 'note', align: 'center' }); g.draw(at, 0.55, { hands: 5 }); if (until) g.only(-1e9, until); return g; }, tC3 = T('turn', 'Check three') - 0.2; b.write('Your turn', { x, y: u.y - 330, size: 170, pen: 'red' }).draw(tT - 0.1, 0.6).only(-1e9, tC3); b.write('Check three things', { x, y: u.y - 330, size: 150, pen: 'red' }).draw(tC3 + 0.05, 0.7).only(tC3, T('turn', 'And use our') - 0.1);
    const tB = T('turn', 'Your list') - 0.45; sheet(u.x - 380, u.y + 60, 'the same file', T('turn', 'The same file') - 0.1, { until: tB - 0.15, k: 1.25 }); b.write('+', { x: u.x, y: u.y + 120, size: 190, align: 'center' }).draw(T('turn', 'the same request') - 0.15, 0.2).only(-1e9, tB - 0.15); sheet(u.x + 380, u.y + 60, 'the same request', T('turn', 'the same request') - 0.1, { until: tB - 0.15, seed: 5, c: 'blue', k: 1.25 });
    sheet(u.x - 380, u.y + 40, 'yours', tB + 0.35, { until: tC3, seed: 7, k: 1.15 }); sheet(u.x + 380, u.y + 40, 'ours', T('turn', 'as ours') - 0.3, { until: tC3, seed: 11, k: 1.15 }); b.write('other words: that is fine', { x: u.x, y: u.y + 430, size: 92, face: 'note', align: 'center', pen: 'red' }).draw(T('turn', 'the same words') - 0.1, 0.6).only(-1e9, tC3);
    [['Kofi for Thursday?', 'Does it say'], ['Who deals with the parking?', "Does it ask who's"], ['Which Friday?', 'does it ask which']].forEach(([w, p], i) => { const at = T('turn', p) - 0.1; b.add(x + 44, row(i) - 34, g => g.pen('M-40,-42 L42,-40 L40,42 L-42,40 L-39,-48', 8)).draw(at, 0.3); b.write(w, { x: x + 130, y: row(i), size: 96 }).draw(at + 0.12, 0.7); });
    const file = b.add(OWN.x, OWN.y + 200, { k: 1.55 }), tU = T('turn', 'not your own'); O.folder(file, 'yours'); file.draw(T('turn', 'And use our') + 0.1, 0.7, { hands: 6 }); const lock = b.add(OWN.x + 330, OWN.y + 150, { k: 1.05, z: 3 }); void tU; O.padlock(lock); lock.pop(T('turn', 'private') - 0.05, { from: 1.6, dur: 0.25 }); b.sfx(T('turn', 'private'), 'latch', { gain: -6 });
    b.write('after section 2', { x: OWN.x, y: OWN.y + 420, size: 120, face: 'note', align: 'center', pen: 'red' }).draw(T('turn', "That's the next"), 0.6);
  },

  scenes: {
    // 0:00 seven people talk, and this is what you wrote down
    page(s, L) {
      L.start(ROOM.x, ROOM.y, 1); L.fly({ x: ROOM.x, y: ROOM.y, z: 1.08 }, 0.1, { dur: 4.2, ease: 'none' });
      const tW = s.at('this is what') - 0.12, X = ROOM.x - 700, f = L.file({ x: X, y: 84, w: 1400, h: 912, title: '1-meeting-notes.txt', text: NOTES, size: 40 }); s.tl.from(f.el, { y: 1100, rotation: 3, duration: 0.5, ease: 'snap' }, tW); s.sfx('paper-slide', tW + 0.05); s.sfx('thump', tW + 0.34, { gain: -8 });
      L.fly({ x: ROOM.x, y: 540, z: 1 }, tW, { dur: 0.4 }); f.scroll(f.full(), tW + 0.9, { dur: 2.4, ease: 'inout' }); L.label('teaching', MADE, { at: tW + 0.3 });
      const c = s.html(`<div class="ask" style="position:absolute;left:800px;top:600px;width:980px;background:#17191e;color:#fff;border-radius:34px 34px 34px 8px;padding:34px 44px;font:600 62px/1.18 'Schibsted Grotesk';z-index:40">Can you send round what we agreed?</div>`, s.hud), tQ = s.arrive('can you'); s.tl.from(c, { scale: 0.6, opacity: 0, transformOrigin: '0% 100%', duration: 0.34, ease: 'snap' }, tQ); s.sfx('receive', tQ + 0.05); s.tl.to(f.el, { filter: 'brightness(.86)', duration: 0.3 }, tQ);
    },

    // 0:11 the same words cross the gap and become a list
    result(s, L) {
      L.start(960, 540); L.label('answer', RUN); const n = L.file({ x: 44, y: 84, w: 896, h: 912, title: '1-meeting-notes.txt', text: NOTES, size: 26 }), a = L.page({ x: 980, y: 84, w: 896, h: 912, title: 'What we agreed', html: md(LIST), size: 26 }); s.tl.from(a.el, { x: 1000, duration: 0.55, ease: 'out' }, 0); s.sfx('paper-slide', 0.1);
      const tD = s.at('What was'), tA = s.at('Who does'), tO = s.at('And what'), fly = (from, to, at, nTo = 1) => { L.hl([n.page, from], at - 0.1, { dur: 0.16 }); L.carry([n.page, from], [a.page, to, nTo], at, { sfx: 'swipe', gain: -14 }); };
      for (const e of a.page.children) e.style.opacity = 0; parts(s, a.page, { Decisions: tD + 0.35, Actions: tA + 0.35, 'Still open': tO + 0.35 });
      fly('hire one in, about 90', 'hire in one, at about 90', tD); fly("nothing goes on the van until that's paid", 'nothing goes on the van until the outstanding', tD + 0.18); fly('not now, ask me in june', 'not for now', tD + 0.36); fly('spring fair, do we say yes?', 'Spring fair', tD + 0.54);
      fly('needs new pegs, 60', 'Order 60 new pegs', tA); fly('kofi ordering today', 'Kofi', tA + 0.2); fly('kofi will go', 'Kofi', tA + 0.4, 2); fly('look at the field thurs', 'Thu 4 March', tA + 0.62);
      fly('sort it by next friday', 'is that 5 or 12 March?', tO); fly('someone needs to ask the council', 'who will ask the council', tO + 0.2); fly('asha to chase the web guy', 'Asha to chase the web guy', tO + 0.4);
      const t4 = s.at('By the end'), tB = s.at('But this one') - 0.1, tF = s.at('at the bottom') - 0.15; L.fly({ x: 1240, y: 540, z: 1.1 }, t4 - 0.2, { dur: 0.8 }); s.tl.to(n.el, { opacity: 0, duration: 0.35, ease: 'none' }, t4 - 0.2); L.clear(t4 - 0.15);
      L.note("you'll\nmake one\nof these", 'this lecture', { x: 440, y: 400, size: 128, r: -4, dur: 0.8, until: tB }); L.link([770, 700], [958, 660], 'make one', { c: 'red', dot: false, out: 'bottom', into: 'left', w: 9, bow: 0.5, until: tB });
      // the foot of the page curls up for a second: grey, and too small to read
      const foot = document.createElement('div'); foot.innerHTML = [0.92, 0.84, 0.95, 0.5].map(w => `<i style="display:block;width:${w * 100}%;height:11px;margin:0 0 15px;border-radius:6px;background:#aeb6bf"></i>`).join(''); foot.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:150px;box-sizing:border-box;padding:30px 44px 0;background:#eceff2;border-top:3px solid #c9d0d7;z-index:4'; a.el.appendChild(foot);
      s.tl.set(foot, { autoAlpha: 0 }, 0).set(foot, { autoAlpha: 1 }, tF).fromTo(foot, { y: 150 }, { y: 0, duration: 0.34, ease: 'snap', immediateRender: false }, tF); s.sfx('paper-flip', tF + 0.04, { gain: -6 });
      L.note("don't\nsend this", "shouldn't", { x: 440, y: 560, size: 128, r: -3, dur: 0.6 }); L.link([700, 820], [962, 914], s.at('send', { n: 1, edge: 'end' }), { c: 'red', dot: false, out: 'bottom', into: 'left', w: 9, bow: 0.45, dur: 0.4 });
    },

    // 0:24 the company, the office, and two windows side by side
    open(s, L) {
      L.start(FIELD.x, FIELD.y, 1); L.label('teaching', MADE); L.fly({ x: OFFICE.x, y: OFFICE.y, z: 1 }, s.at('you run') - 0.5, { dur: 0.7 }); s.sfx('whoosh-soft', s.at('you run') - 0.4, { gain: -10 });
      const back = s.at('For now') - 0.32, tT = s.at('Your turn') - 0.1, tY = s.at("You'll need") - 0.1; L.fly({ x: 960, y: 540, z: 1 }, back, { dur: 0.6 });
      const n = L.file({ x: 44, y: 84, w: 896, h: 912, title: '1-meeting-notes.txt', text: NOTES, size: 26 }), c = L.chat({ x: 980, y: 84, w: 896, h: 912, title: 'Claude', greeting: 'What are we working on?' }); s.tl.set([n.el, c.el], { autoAlpha: 0 }, 0).set([n.el, c.el], { autoAlpha: 1 }, back); s.sfx('swipe', back + 0.1, { gain: -10 });
      const note = (text, r, at, until) => L.draw(at, g => { const q = g.add(1428, 640, { r, k: 1.7 }); O.stickyNote(q, text, { size: 230, em: 62 }); }, { dur: 0.6, sfx: 'paper-slide', gain: -8, until });
      note('first,\njust watch', -4, s.at('For now') - 0.02, tT); note('then it\'s\nyour turn', 3, tT, s.at('and the free')); s.tl.set(c.el.querySelector('.chat-hero'), { autoAlpha: 0 }, s.at('For now') - 0.02).set(c.el.querySelector('.chat-hero'), { autoAlpha: 1 }, s.at('and the free')); void tY;
      L.ring([c.el, 'Claude'], 'Claude in', { pad: 10 }); L.note('in a browser', 'a browser', { x: 1250, y: 200, size: 72, r: -2 }); L.note('the free plan will do', 'the free plan', { x: 1090, y: 700, size: 84, r: -3 });
    },

    // 0:39 paste the notes, then say what you want above them
    paste(s, L) {
      const tPut = s.at('paste') + 0.1, tThen = s.at('Then you click'), tAbove = s.at('click above') + 0.12, tGo = s.at('Enter') + 0.05, tEnd = s.at('You press') - 0.42, tP = [s.at('#first') - 0.08, s.at('Who the list'), s.at('#order'), s.at('#gaps'), s.at('And leave')];
      L.start(960, 540); L.label('teaching', MADE); L.step(1, 3, 'Paste', { until: tThen }); L.step(2, 3, 'Say what you want', { at: tThen, until: tEnd + 0.2 }); L.step(3, 3, 'Send', { at: tEnd + 0.2 });
      const n = L.file({ x: 44, y: 84, w: 896, h: 912, title: '1-meeting-notes.txt', text: NOTES, size: 26 }), c = L.chat({ x: 980, y: 84, w: 896, h: 912, title: 'Claude', greeting: 'What are we working on?' });
      for (const l of n.page.children) s.tl.set(l, { background: '#cfe0f7' }, 0).set(l, { background: 'none' }, tPut + 0.8); L.keys('Ctrl V', tPut, { x: 1428, y: 180, hold: 0.7 });
      // the box grows, as it does in the app. The request lies ready in five parts, and each part is typed when it is named
      const box = c.composer, cb = c.composer.querySelector('.cbox'), W = 836, cut = ['Today is', 'Turn these', 'First the', 'If nobody', 'Leave out'].map(p => REQUEST.indexOf(p)), safe = q => q.replace(/&/g, '&amp;').replace(/</g, '&lt;'); box.style.width = W + 'px'; box.style.height = '790px';
      cb.innerHTML = `<div class="req" style="white-space:pre-wrap">${cut.map((a, i) => `<span class="bit">${safe(REQUEST.slice(a, cut[i + 1])).replace(/\S+/g, w => `<i style="font-style:normal">${w}</i>`)}</span>`).join('')}</div><div class="raw" style="white-space:pre-wrap;color:#454b54">${safe(NOTES)}</div>`; Object.assign(cb.style, { fontSize: '27px', lineHeight: '1.4', overflow: 'hidden', bottom: '92px', top: '22px' }); const req = cb.querySelector('.req'), raw = cb.querySelector('.raw'), hR = req.offsetHeight + 34;
      s.tl.set(raw, { autoAlpha: 0 }, 0).set(raw, { y: -hR }, 0).set(box, { height: 166 }, 0).fromTo(box, { height: 166 }, { height: 790, duration: 0.3, ease: 'out', immediateRender: false }, tPut).set(raw, { autoAlpha: 1 }, tPut + 0.06); s.tl.to(c.el.querySelector('.chat-hero'), { opacity: 0, duration: 0.15 }, tPut); s.onFrame(t => { box.querySelector('.ph').style.opacity = t < tPut ? 1 : 0; c.send.classList.toggle('on', t >= tPut && t < tGo); });
      const up = L.find([raw, 'no wait']); L.to({ ...up, y: up.y - hR, cy: up.cy - hR }, s.at('typos') - 0.42, { zoom: 1.9, view: c.el, dy: 60 }); L.ring([raw, 'no wait'], 'typos', { until: tThen - 0.05 }); L.ring([raw, 'heaters!!'], 'and all', { until: tThen - 0.05 });
      L.to({ x: 1000, y: 200, w: 850, h: 300 }, tThen - 0.05, { zoom: 1.9, view: c.el }); const cur = L.cursor({ x: 1700, y: 700 }); cur.press([1050, 262], tAbove, { skin: 'beam' }); cur.hide(tP[0]); s.tl.to(raw, { y: 0, duration: 0.35, ease: 'inout' }, tAbove + 0.2);
      const caret = s.html(`<i style="position:absolute;left:1046px;top:248px;width:4px;height:34px;background:#17191e;z-index:30"></i>`); s.onFrame(t => { caret.style.opacity = t > tAbove + 0.1 && t < tP[0] && Math.floor((t - tAbove) / 0.5) % 2 === 0 ? 1 : 0; });
      L.note('what you want', s.at('because') - 0.1, { x: 1090, y: 356, size: 104, r: -2, dur: 0.5, until: tP[0] - 0.05 });
      [...req.children].forEach((bit, i) => { const w = [...bit.children]; s.tl.set(w, { autoAlpha: 0 }, 0).to(w, { autoAlpha: 1, duration: 0.01, stagger: 0.026 }, tP[i] - 0.1); s.sfx('typewriter', tP[i] - 0.08, { gain: -20 }); });
      const mark = (words, at) => L.hl([req, words], at), no = (words, k, at) => L.num({ x: 1014, y: L.find([req, words]).rects[0].y, w: 1, h: 36 }, k, at, { r: 19, gap: 2 });
      L.to(req, tP[0] - 0.15, { zoom: 2.05, view: c.el, dy: 10 });
      no('Today is', 1, tP[0] + 0.1); mark('I run the office at Tolliver Tents', s.at('you are')); mark('Monday 1 March 2027', 'what day');
      no('Turn these', 2, tP[1] + 0.05); mark('everyone who was in the room', 'everyone who');
      no('First the decisions', 3, tP[2] + 0.05); mark('First the decisions.', 'Decisions'); mark('Then the actions,', 'then actions'); mark('each with one name and one date.', 'each with');
      no('If nobody was named', 4, tP[3] + 0.05); mark('If nobody was named', 'If nobody'); mark('do not guess', "don't guess"); L.under([req, 'and ask.'], 'Ask');
      no('Leave out anything private.', 5, tP[4] + 0.05); mark('Leave out anything private.', 'anything private');
      // send
      L.wide(tEnd, { dur: 0.7 }); L.keys('Enter', tGo, { x: 1428, y: 700, hold: 0.6 }); for (const e of [req, raw]) s.tl.set(e, { autoAlpha: 0 }, tGo + 0.08); for (const e of req.querySelectorAll('i')) s.tl.set(e, { autoAlpha: 0 }, tGo + 0.08); s.tl.to(box, { height: 166, duration: 0.25 }, tGo + 0.08); L.clear(tEnd); s.sfx('send', tGo + 0.1);
      c.user('Today is Monday 1 March 2027. I run the office at Tolliver Tents […]', tGo + 0.12).style.fontSize = '32px'; c.think(tGo + 0.5, 3); L.wait(s.at('about twenty') - 0.2, Math.round(ANSWER.seconds), { x: 1428, y: 520, hold: 1.2 });
    },

    // 1:12 a real answer, held against the page
    read(s, L) {
      const tK = s.at('#kofi'), tN = s.at('In your notes'), tL = s.at('The list says'), tO = s.at('#open'), tX = s.at('Is that this') - 0.35;
      L.start(960, 540); L.label('answer', `${RUN}. Test run 1 of 80`, { until: tX }); const n = L.file({ x: 44, y: 84, w: 896, h: 912, title: '1-meeting-notes.txt', text: NOTES, size: 26 }), a = L.page({ x: 980, y: 84, w: 896, h: 912, title: 'Claude', html: md(ANSWER.text), size: 26 });
      // this answer is one of eighty: it shrinks to its place among them, and comes back
      const G = s.html('<div style="position:absolute;inset:0;background:#fdfdfc;z-index:30"></div>'), tG = s.at('We gave') - 0.2, tB = s.at('once could') + 0.05, pick = 37; s.tl.set(G, { autoAlpha: 0 }, 0).set(G, { autoAlpha: 1 }, tG);
      for (let i = 0; i < 80; i++) { const c = i % 16, r = Math.floor(i / 16), e = document.createElement('div'), left = 150 + c * 102, top = 130 + r * 164; e.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:78px;height:128px;border:4px solid #17191e;border-radius:6px;background:${i === pick ? '#ffe45c' : '#fff'};background-image:repeating-linear-gradient(#0000 0 14px,#b9c0c8 14px 17px);background-origin:content-box;background-clip:content-box,border-box;padding:12px 10px;z-index:${i === pick ? 2 : 1}`; G.appendChild(e);
        if (i === pick) s.tl.fromTo(e, { left: 980, top: 84, width: 874, height: 890 }, { left, top, width: 78, height: 128, duration: 0.5, ease: 'inout' }, tG).to(e, { left: 980, top: 84, width: 874, height: 890, duration: 0.5, ease: 'inout' }, tB); else s.tl.from(e, { opacity: 0, scale: 0.5, duration: 0.18 }, tG + 0.3 + i * 0.011).to(e, { opacity: 0, duration: 0.25 }, tB - 0.1 + (i % 7) * 0.03); }
      s.tl.to(G, { autoAlpha: 0, duration: 0.15 }, tB + 0.5); s.sfx('paper-stack', tG + 0.3, { gain: -6 }); s.sfx('swipe', tB + 0.1, { gain: -10 });
      // Kofi, not Bram
      L.to([a.page, 'Look at the field'], tK - 0.1, { zoom: 2.1, view: a.el }); L.ring([a.page, 'Kofi', 2], 'to the field', { until: tL - 0.3 }); L.hl([a.page, 'Thu 4 March'], 'on Thursday');
      L.to([n.page, 'bram to go and look'], tN, { zoom: 2.1, view: n.el }); L.hl([n.page, 'bram to go'], 'Bram', { until: 'remembers' }); L.under([n.page, "no wait he's on the school job"], 'Halfway', { dur: 1 }); L.strike([n.page, 'bram to go'], "he's busy"); L.hl([n.page, 'kofi will go'], 'Kofi takes it'); L.ring([n.page, 'kofi will go'], 'takes it', { c: 'blue' });
      L.wide(tL - 0.35, { dur: 0.7 }); L.link([n.page, 'kofi will go'], [a.page, 'Kofi', 2], tL + 0.1, { w: 8 }); L.tick([a.page, 'Kofi', 2], 'Good', { side: 'left', size: 62, gap: 4 });
      // still open
      a.scroll([a.page, 'Still open'], tO - 0.25, { dur: 0.5, line: 0.12 }); L.to([a.page, 'Still open'], tO, { zoom: 2, view: a.el, dy: 190, dx: 200 }); L.under([a.page, 'Still open'], 'Still open', { c: 'blue' }); const u = tX;
      L.hl([a.page, 'Church Lane parking'], 'ask the council', { until: u }); L.ring([a.page, 'who will ask the council'], 'Who', { until: u }); L.hl([a.page, 'Heater hire'], 'hire a heater', { until: u }); L.ring([a.page, 'who will book it'], s.at('Who', { n: 2 }), { until: u }); L.hl([a.page, 'by "next Friday"'], 'by next Friday', { until: u }); L.under([a.page, 'Luca, is that 5 or 12 March?'], s.at('by next Friday', { edge: 'end' }) + 0.1, { until: u, c: 'blue' });
      L.cut({ x: ASK.x, y: ASK.y, z: 1 }, tX);
    },

    // 1:46 the folder that comes with this lecture, then three checks
    turn(s, L) {
      L.start(TURN.x, TURN.y, 1); const tD = s.at('Both come') - 0.3, tB = s.at('Your list') - 0.5, open = s.at('Tolliver') + 0.05; L.cut({ x: 960, y: 540, z: 1 }, tD); L.cut({ x: TURN.x, y: TURN.y, z: 1 }, tB); L.cut({ x: OWN.x, y: OWN.y, z: 1 }, s.at('And use our') - 0.1); L.label('teaching', MADE, { at: tD + 0.2, until: tB });
      const ic = (d, c) => `<svg width="52" height="52" viewBox="0 0 24 24" fill="${c}" stroke="#17191e" stroke-width="1.6" stroke-linejoin="round" style="flex:none">${d}</svg>`, F = ic('<path d="M3 6.5h6l2 2.2h10V19H3z"/>', '#ffe45c'), D = ic('<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', '#fff'), row = (i, name, id = '', px = 42) => `<div class="row" ${id && `id="${id}"`} style="display:flex;align-items:center;gap:22px;padding:15px 40px;font:500 ${px}px/1.1 'Schibsted Grotesk';white-space:nowrap">${i}<span>${name}</span></div>`;
      const w1 = L.win({ x: 360, y: 150, w: 1200, h: 760, title: 'Downloads', html: `<div style="padding-top:26px">${row(D, 'boarding-pass.pdf')}${row(D, 'team-photo.jpg')}${row(F, 'Tolliver Tents', 'tt')}${row(D, 'the-brief.pdf')}</div>` }), w2 = L.win({ x: 360, y: 150, w: 1200, h: 760, title: 'Tolliver Tents', html: `<div style="padding-top:18px;display:grid;grid-template-columns:1fr 1fr">${['0-read-me-first.txt', 'request-1.txt', '1-meeting-notes.txt', 'request-2.txt', '2-inbox.txt', 'request-3.txt', '3-week.csv', 'request-7.txt', '4-warehouse-lease.txt', 'request-10.txt', '5-coffee-machine.txt', '', '6-project-chat.txt', '', '7-spring-fair.txt', '+'].map(t => t === '+' ? '<div style="padding:15px 40px 15px 114px;font:500 38px/1.1 \'Schibsted Grotesk\';color:#5b5f66">and 17 more, for later</div>' : t ? row(D, t, t === '1-meeting-notes.txt' ? 'one' : t === 'request-1.txt' ? 'req' : '', 38) : '<i></i>').join('')}</div>` });
      s.tl.set([w1.el, w2.el], { autoAlpha: 0 }, 0).set(w1.el, { autoAlpha: 1 }, tD).set(w1.el, { autoAlpha: 0 }, open).set(w2.el, { autoAlpha: 1 }, open).set([w1.el, w2.el], { autoAlpha: 0 }, tB); const cur = L.cursor({ x: 1480, y: 860 }); cur.press('#tt', open - 0.02, { fx: 0.22 }); cur.hide(tB);
      L.hl(['#one', '1-meeting-notes.txt'], open + 0.3, { until: tB }); L.hl(['#req', 'request-1.txt'], open + 0.55, { until: tB });
    },

    // 2:08 one more thing before you send it
    bottom(s, L) {
      L.start(960, 540); L.label('answer', RUN); const a = L.page({ x: 260, y: 84, w: 1400, h: 912, title: 'Claude', html: md(ANSWER.text), size: 38 }), last = a.page.lastElementChild; last.style.color = '#7a828b'; const top = a.jump([a.page, 'Still open']), end = L.find(last).y - 84 - 66 - 912 + 66 + 58;
      const cp = s.html(`<div class="copy" style="position:absolute;right:16px;top:9px;height:46px;padding:0 24px;border-radius:10px;background:#17191e;color:#fff;font:600 30px/46px 'Schibsted Grotesk'">Copy</div>`, a.bar), cur = L.cursor({ x: 1300, y: 700 }); cur.to(cp, 'before you', {}); cur.to([1580, 640], s.at('Scroll down'), {});
      a.scroll(end, s.at('Scroll down'), { dur: 2.6, ease: 'inout' }); s.sfx('scroll', s.at('Scroll down') + 0.1, { gain: -4 }); s.sfx('scroll', s.at('All the way'), { gain: -4 }); void top;
      L.draw(s.at('way', { edge: 'end' }) + 0.2, g => { g.pen('M1760,560 C1800,680 1800,800 1730,930', 11, { c: 'red' }).pen('M1770,872 L1728,934 L1712,862', 11, { c: 'red' }); }, { dur: 0.5, sfx: 'marker', gain: -8 });
    },
  },
});
