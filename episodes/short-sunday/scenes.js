// A vertical clip, 9:16, in the look of the course: what the word "today" means in a message that was sent on a Sunday.
// The message of the first frame is also the last picture, with its time ringed, so the loop closes on the answer to the riddle.
import { lesson } from 'kit/lesson.js';
import { CLIP, plate, slip, small, come, tiles } from 'kit/clip.js';
import * as A from 'kit/looks/marker-art.js';
import * as O from 'kit/looks/marker-office.js';

const RUN = await (await fetch(new URL('./assets/answer.json', import.meta.url))).json();
// one bullet of the real answer, letter for letter (lab/today, plain question, Sonnet, run 18)
const SAID = /\*\*(Bram, van)\*\* \(13\): (the garage needs a yes today\. Say yes to Tuesday, if nothing else needs the van tomorrow\.)/.exec(RUN.text); if (!SAID) throw new Error('the real answer has changed');
const CAL = 3000, GRID = 6000, LINE = 9000;

/** Bram's message, as in the test. The time stands in it from the first frame on: anybody could have seen it. */
const HEAD = (px = 46, gap = 16) => `<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:${px}px;font-weight:450;letter-spacing:0;margin-bottom:${gap}px"><b style="font-weight:700">Bram</b><span>Sun 19:45</span></div>`;
const mail = (s, x = 50) => slip(s, x, 210, 980, HEAD() + 'They want a yes today or the slot goes.', { size: 74 });

export default { ...lesson({
  board(b, T) {
    // the calendar on its nail: Monday waits behind Sunday
    const t0 = T('why'), tS = T('why', 'Sunday evening'), tT = T('why', 'today', { n: 2 }), tM = T('why', 'you asked'), end = T('count'), K = 2.05, y = 1000;
    const back = b.add(CAL + 540, y, { k: K }); A.calendar(back, { month: 'MARCH', day: '1', year: 'Monday' }); back.only(tM - 0.04, end);
    const front = b.add(CAL + 540, y, { k: K }); A.calendar(front, { month: 'FEBRUARY', day: '28', year: 'Sunday' }); const n = front.add(180, 130, { k: 0.6, r: 5 }); O.stickyNote(n, 'today', { em: 80 }); n.pop(tT - 0.08, { from: 1.7, dur: 0.16 }); b.sfx(tT, 'pop', { gain: -3 });
    front.only(t0, tM + 0.75); front.move(tM, { x: CAL + 1010, y: y + 1300, r: 62 }, 0.7, 'power2.in'); b.sfx(tM, 'paper-tear', { gain: -1 });
    const mon = b.add(540, 806, { k: 1.2 }), tE = T('after', 'So on a'); A.calendar(mon, { month: 'MARCH', day: '1', year: 'Monday' }); mon.only(tE - 0.05, Infinity); void tS;
  },

  scenes: {
    // the message, whole, in the very first frame; then what the machine made of it
    gone(s, L) {
      s.music('lofi', 0, { gain: -14 }); const tP = s.at('passed'), tA = s.at('the AI'), tT = s.at('until tonight'); L.start(540, 960); plate(L, 'teaching', 'Our own test', { until: tA - 0.1 }); plate(L, 'answer', '', { at: tA - 0.1 });
      const big = slip(s, 50, 250, 980, HEAD(62, 34) + 'They want a&nbsp;yes&nbsp;today or&nbsp;the&nbsp;slot goes.', { size: 156 }); s.tl.set(big, { autoAlpha: 0 }, tA - 0.1);
      L.strike([big, 'today'], tP - 0.02, { w: 20, dur: 0.2, until: tA - 0.1 }); s.sfx('knock', tP, { gain: -2 });
      const m = mail(s); s.tl.set(m, { autoAlpha: 0 }, 0).set(m, { autoAlpha: 1 }, tA - 0.1); L.under([m, 'a yes today'], tA - 0.1, { w: 11, dur: 0.01 });
      const a = slip(s, 50, 690, 980, small(46, 'What the AI says on Monday, 8:40:', 'margin-bottom:14px') + `<b style="font-weight:700">${SAID[1]}:</b> ${SAID[2]}`, { size: 78, fill: '#eef3fb' }); come(s, a, tA - 0.1, { x: 1100 });
      L.hl([a, 'today'], tT - 0.1, { dur: 0.22 }); s.sfx('pop-low', tT, { gain: -2 });
    },

    // Sunday's page, and what is written on it
    why(s, L) {
      const tL = s.at('look at'), tE = s.at('Sunday evening'); L.start(CAL + 540, 960); plate(L, 'teaching', '');
      const m = mail(s, CAL + 50);
      L.under([m, 'a yes today'], 0, { w: 11, dur: 0.01 }); L.ring([m, 'Sun 19:45'], tE - 0.3, { w: 10, pad: 16, dur: 0.36 }); s.sfx('marker', tE - 0.25, { gain: -3 }); void tL;
    },

    // forty questions, forty answers
    count(s, L) {
      const t40 = s.at('forty times'), t36 = s.at('Thirty-six'), tY = s.at('you still have'); L.start(GRID + 540, 960); plate(L, 'teaching', 'Our own test');
      const g = tiles(s, 40, { x: GRID + 60, y: 640, w: 960, per: 8, gap: 18 }); g.in(0.08, t40 - 0.05).paint(0, 36, '#d64a2a', t36 - 0.05, 0.7); s.sfx('count', 0.1, { gain: -6 }); s.sfx('count', t36, { gain: -3 });
      const q = slip(s, GRID + 60, 215, 960, 'What’s urgent, and what can wait?', { size: 72 }); come(s, q, 0.04, { y: -500 }, 'paper-slide'); s.tl.set(q, { autoAlpha: 0 }, t36 - 0.12);
      L.draw(t36 - 0.1, h => h.write('36 of 40', { x: GRID + 540, y: 440, size: 215, align: 'center', pen: 'red' }), { dur: 0.45 }); L.note('“until tonight”', tY - 0.1, { x: GRID + 540, y: 590, size: 96, align: 'center', c: 'ink' });
    },

    // the line, to copy
    line(s, L) {
      const tG = s.at('Give every'), tR = s.at('real date'), tW = s.at('when the message'); L.start(LINE + 540, 960); plate(L, 'teaching', 'Copy this line');
      L.draw(0.06, h => h.write('+ 1 line', { x: LINE + 540, y: 420, size: 250, align: 'center', pen: 'blue' }), { dur: 0.4 });
      const p = slip(s, LINE + 50, 520, 980, 'Give every deadline as a real date and time, worked out from when the message was sent.', { size: 96 }); come(s, p, tG - 0.12, { x: 1100 });
      L.hl([p, 'a real date and time'], tR - 0.1, { dur: 0.5 }); L.hl([p, 'when the message was sent'], tW - 0.1, { dur: 0.5 });
    },

    // thirty-five of forty, and what to do on Monday
    after(s, L) {
      const t35 = s.at('thirty-five'), tN = s.at('Not all'), tS = s.at('So on a'), tR = s.at("ring Sunday's"); L.start(GRID + 540, 960); plate(L, 'teaching', 'Our own test');
      const g = tiles(s, 40, { x: GRID + 60, y: 640, w: 960, per: 8, gap: 18 }); g.paint(0, 35, '#1d62c9', t35 - 0.05, 0.6).paint(35, 40, '#d64a2a', tN - 0.05, 0.25); s.sfx('count', t35, { gain: -4 }); s.sfx('pop-low', tN, { gain: -3 });
      L.draw(t35 - 0.1, h => h.write('35 of 40', { x: GRID + 540, y: 480, size: 215, align: 'center', pen: 'blue' }), { dur: 0.45, until: tS });
      L.cut({ x: 540, y: 960, z: 1 }, tS - 0.05); const m = mail(s); s.tl.set(m, { autoAlpha: 0 }, 0).set(m, { autoAlpha: 1 }, tS - 0.05); L.under([m, 'a yes today'], tS - 0.05, { w: 11, dur: 0.01 });
      L.ring([m, 'Sun 19:45'], tR - 0.15, { w: 10, pad: 16, dur: 0.4 }); s.sfx('marker', tR - 0.1, { gain: -3 });
      L.draw(tR - 0.1, h => { h.write('Ring Sunday’s', { x: 540, y: 1160, size: 140, align: 'center', pen: 'blue' }); h.write('people first.', { x: 540, y: 1310, size: 140, align: 'center', pen: 'blue' }); }, { dur: 0.8 }); s.sfx('notify', tR + 0.75, { gain: -8 });
    }
  }
}), ...CLIP };
