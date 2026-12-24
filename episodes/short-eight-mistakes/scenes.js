// A vertical clip, 9:16, in the look of the course. One page, eight mistakes, and what the machine could and could not see.
// This is the pattern for clips: the page of the first frame is also the last one, so the loop has no seam. Captions sit at y 1400,
// the label at 118, and nothing that matters stands below 1500 or above 100, where the apps put their own buttons.
import { lesson, md } from 'kit/lesson.js';
import { captions } from 'kit/captions.js';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';

const REPORT = (await (await fetch(new URL('./assets/report.md', import.meta.url))).text()).trim(), HTML = md(REPORT.replace(/^# (.+)$/m, '**$1**'));
const BAD = ['none was cancelled', '10,370', '75% of the value', 'Friday 6 February', '890 a day', 'Bram repairs', 'the whole evening was perfect', 'find us through friends'], SEEN = [3, 7], REST = [0, 1, 2, 4, 5, 6];
const PAGE = { x: 50, y: 196, w: 980, h: 1120 }, FAR = { x: 540, y: 1196, z: 0.74 };         // the page fills the frame, or stands above a score
const SUM = 4000, QUOTE = 6000, TWIN = 8000, ASK = 10000, UI = "'Schibsted Grotesk'";

/** The plate at the top, big enough for a phone. */
const plate = (L, kind, more, o) => { const e = L.label(kind, more, o); e.style.cssText += ';top:112px;left:50px;height:60px;font-size:34px;border-radius:14px'; return e; };
/** The page of the test: a sheet of paper without a window bar. */
const page = L => L.page({ ...PAGE, kind: 'bare', size: 32.5, lead: 1.35, pad: 46, html: HTML });
/** A slip of paper with one sentence in large type. */
const small = (px, t) => `<div style="font-size:${px}px;font-weight:450;line-height:1.3;letter-spacing:0">${t}</div>`;
const slip = (s, x, y, w, html, { size = 84, r = 0, h } = {}) => s.html(`<div class="win" style="position:absolute;z-index:6;left:${x}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ''}box-sizing:border-box;background:#fff;padding:38px 46px 44px;font:560 ${size}px/1.16 ${UI};letter-spacing:-.012em;color:#17191e;transform:rotate(${r}deg)"><div>${html}</div></div>`);
const come = (s, e, at, from = { y: 900 }, sfx = 'paper-slide') => { s.tl.set(e, { autoAlpha: 0 }, 0).set(e, { autoAlpha: 1 }, at).from(e, { ...from, duration: 0.36, ease: 'out' }, at); if (sfx) s.sfx(sfx, at + 0.06, { gain: -4 }); return e; };

export default { ...lesson({
  board(b, T) {
    // "2 of 8", under the page
    const t2 = T('two', 'about two'), t0 = T('missed'); const n = b.write('2 of 8', { x: 540, y: 1722, size: 430, align: 'center', pen: 'red' }); n.draw(t2 - 0.05, 0.42).only(t2 - 0.05, t0);
    // the sum that is wrong
    const tS = T('missed', 'by two'); b.write('should be', { x: SUM + 84, y: 800, size: 120, face: 'note', pen: 'blue' }).draw(T('missed', 'wrong') + 0.15, 0.35); b.write('13,070', { x: SUM + 540, y: 1056, size: 300, align: 'center', pen: 'blue' }).draw(T('missed', 'wrong') + 0.4, 0.5); b.write('2,700 out', { x: SUM + 540, y: 1262, size: 170, align: 'center', pen: 'red' }).draw(tS + 0.1, 0.55);
    // the heater that went cold, and the phone that nobody picked up
    const h = b.add(QUOTE + 918, 1320, { k: 0.92 }), H = O.heater(h, { on: true }); H.off(T('missed', 'cold')); void H;
    // the same page, sixty more times: "8 of 8"
    const t8 = T('files', 'All eight'), tQ = T('files', 'In fifty-nine'), tL = T('line'); b.write('8 of 8', { x: 540, y: 1722, size: 430, align: 'center', pen: 'blue' }).draw(t8 - 0.1, 0.4).only(t8 - 0.1, tQ + 0.36);
    // two questions
    const a = b.write('Is this right?', { x: ASK + 540, y: 440, size: 148, align: 'center' }); a.draw(T('line', 'is this') - 0.12, 0.5);
    [['Does it', 690, 'does it'], ['match', 880, 'match'], ['what it', 1060, 'what it'], ['came from?', 1240, 'came']].forEach(([w, y, cue]) => b.write(w, { x: ASK + 540, y, size: 184, align: 'center', pen: 'blue' }).draw(T('line', cue) - 0.12, 0.26)); void tL;
  },

  scenes: {
    // the page, whole, in the very first frame
    page(s, L) {
      s.music('lofi', 0, { gain: -14 }); const tH = s.at('We hid'), tA = s.at('asked'), t6 = s.at('sixty'), p = page(L); L.start(540, 960); plate(L, 'teaching', 'Our own test');
      BAD.forEach((w, i) => { const at = 0.12 + i * 0.13; L.under([p.page, w], at, { dur: 0.16, w: 11, until: tH + 0.25 + i * 0.05 }); if (i % 2 === 0) s.sfx('pencil', at, { gain: -6 }); }); s.sfx('swipe', tH + 0.4, { gain: -8 });
      const q = slip(s, 70, 700, 940, 'Check this report for mistakes before I send it.', { size: 92 }); s.tl.to(p.page, { opacity: 0.22, duration: 0.3, ease: 'none' }, tA - 0.1); q.style.background = '#e8eef7'; come(s, q, tA - 0.1, { y: 700 }); s.sfx('send', t6 - 0.1, { gain: -4 });
      L.draw('sixty', g => g.write('60 times', { x: 540, y: 1300, size: 230, align: 'center', pen: 'red' }), { dur: 0.35 });
    },

    // two of eight
    two(s, L) {
      const t2 = s.at('about two'), tL = s.at('Look at'), p = page(L); L.start(FAR.x, FAR.y, FAR.z); plate(L, 'teaching', 'Our own test');
      BAD.forEach((w, i) => { if (!SEEN.includes(i)) L.under([p.page, w], tL + REST.indexOf(i) * 0.07, { dur: 0.14, w: 12 }); }); s.sfx('marker', tL, { gain: -6 });
      SEEN.forEach((k, i) => { const at = t2 - 0.12 + i * 0.22; L.hl([p.page, BAD[k]], at, { c: 'blue', dur: 0.16 }); L.tick([p.page, BAD[k]], at + 0.1, { size: 70, gap: 14 }); s.sfx('tick', at + 0.1, { gain: 0 }); }); s.sfx('pop-low', s.at('three'), { gain: -3 });
    },

    // what got through: a sum, and a guest
    missed(s, L) {
      const tW = s.at('wrong'), tH = s.at('And here'), tP = s.at('perfect'), tE = s.at('In her real'), tC = s.at('cold'), tN = s.at('nobody'); L.start(SUM + 540, 960); plate(L, 'teaching', 'Made-up company');
      const a = slip(s, SUM + 60, 230, 960, small(52, 'The page:') + 'Together they are<br>worth <span style="font-weight:800">10,370</span>', { size: 104 }); come(s, a, 0.02, { y: -700 });
      L.strike([a, '10,370'], tW - 0.03, { w: 16, dur: 0.22 }); s.sfx('stamp', tW, { gain: -4 }); s.sfx('pencil', tW + 0.45, { gain: -5 });
      L.cut({ x: QUOTE + 540, y: 960, z: 1 }, tH - 0.1); const q = slip(s, QUOTE + 40, 230, 1000, small(52, 'The page:') + '“... and the whole<br>evening was perfect.”', { size: 86 }); come(s, q, tH - 0.08, { x: 900 });
      L.hl([q, 'perfect'], tP - 0.08, { dur: 0.2 }); const m = slip(s, QUOTE + 40, 650, 740, small(48, 'Her email:') + '“The heaters were cold by ten, though, and nobody picked up the phone when I rang.”', { size: 74 }); come(s, m, tE - 0.05, { y: 900 });
      L.hl([m, 'cold by ten'], tC - 0.1, { c: 'blue', dur: 0.2 }); s.sfx('switch', tC, { gain: -2 }); L.under([m, 'nobody picked up'], tN - 0.05, { w: 10 }); s.sfx('knock', tN, { gain: -10 });
    },

    // which of the two is wrong?
    why(s, L) {
      const tW = s.at('a wrong number'), tR = s.at('a right one'), tY = s.at("You'd miss"); L.start(TWIN + 540, 960); plate(L, 'teaching', 'Made-up company');
      const card = (n, y, at) => { const e = slip(s, TWIN + 50, y, 980, n, { size: 270 }); e.style.textAlign = 'center'; e.style.fontWeight = 800; return come(s, e, at, { scale: 0.7 }, 'pop'); }; card('10,370', 230, tW - 0.1); card('13,070', 650, tR - 0.1);
      L.note('?', tY - 0.1, { x: TWIN + 540, y: 1320, size: 300, align: 'center', face: 'pen', sfx: 'pop-low', gain: -4 });
    },

    // the four papers
    files(s, L) {
      const tF = s.at('four papers'), t8 = s.at('All eight'), tT = s.at('In fifty-nine'), p = page(L); L.start(FAR.x, FAR.y, FAR.z); plate(L, 'teaching', 'Our own test, 60 more answers');
      const names = ['Bookings', 'Prices', 'Crew<br>notes', 'Her<br>email'], pos = i => [-158 + i * 352, 1446], file = names.map((n, i) => { const [x, y] = pos(i), e = s.html(`<div class="win" style="position:absolute;left:${x}px;top:${y}px;width:340px;height:236px;box-sizing:border-box;background:#fff;display:grid;place-content:center;text-align:center;font:720 66px/1.08 ${UI};letter-spacing:-.02em;color:#17191e">${n}</div>`); come(s, e, tF - 0.1 + i * 0.16, { y: 700, rotation: (i % 2 ? 9 : -9) }, 'paper-flip'); return e; });
      file.forEach((e, i) => { L.link([pos(i)[0] + 170, pos(i)[1] - 6], [Math.min(960, Math.max(120, pos(i)[0] + 170)), 1328], s.at('made from') - 0.1 + i * 0.08, { out: 'top', into: 'bottom', bow: 0, w: 13, head: 34, dur: 0.18, until: t8 + 0.2 }); s.tl.to(e, { y: 900, duration: 0.3, ease: 'in' }, t8 + 0.1 + i * 0.03).set(e, { autoAlpha: 0 }, t8 + 0.5); }); s.sfx('pencil', s.at('made from'), { gain: -6 });
      BAD.forEach((w, i) => { const at = t8 - 0.45 + i * 0.07; L.hl([p.page, w], at, { c: 'blue', dur: 0.12 }); s.sfx('tick', at, { gain: -3, rate: 1 + i * 0.04 }); }); s.sfx('ding', t8 + 0.34, { gain: -7 });
      // sixty tries: one square each
      const C = 15, cell = 1330 / C, box = i => `left:${-120 + (i % C) * cell}px;top:${1390 + Math.floor(i / C) * cell}px;width:${cell - 14}px;height:${cell - 14}px`; for (let i = 0; i < 60; i++) { const e = s.html(`<div style="position:absolute;${box(i)};box-sizing:border-box;border:6px solid #17191e;border-radius:10px;background:${i === 59 ? '#fff' : '#1d62c9'}"></div>`); s.tl.set(e, { autoAlpha: 0 }, 0).set(e, { autoAlpha: 1 }, tT + 0.36 + i * 0.012).from(e, { scale: 0, duration: 0.14, ease: 'out' }, tT + 0.36 + i * 0.012); } s.sfx('count', tT + 0.4, { gain: -7 });
    },

    // the question to ask, and the page again
    line(s, L) {
      const tI = s.at('is this'), tA = s.at('Ask', { n: 2 }), tM = s.at('match'), tO = s.at('hand that'), tT = s.at('Then look'); L.start(ASK + 540, 960); s.sfx('marker', tI, { gain: -6 }); s.sfx('marker', tM, { gain: -6 });
      L.draw(tA - 0.25, g => g.pen(`M${ASK + 80},408 C${ASK + 320},376 ${ASK + 700},412 ${ASK + 1004},372`, 18, { c: 'red' }), { dur: 0.22, sfx: 'pencil' });
      L.draw(tO - 0.05, g => { for (const [y, w] of [[1296, 860]]) g.pen(`M${ASK + 540 - w / 2},${y} C${ASK + 300},${y + 10} ${ASK + 760},${y - 8} ${ASK + 540 + w / 2},${y + 4}`, 14, { c: 'red' }); }, { dur: 0.3, sfx: 'marker' });
      L.cut({ x: 540, y: 960, z: 1 }, tT - 0.12); page(L); s.sfx('page', tT - 0.05, { gain: -2 }); plate(L, 'teaching', 'Our own test', { at: tT - 0.12 });
    },
  },
}), format: '9:16', overlay: ep => captions(ep, { y: 1392, size: 84, max: 4 }), voiceLabel: { y: 112 } };
void A;
