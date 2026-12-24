// "Always take the longest answer": six pictures on the kitchen table of film six, upright. The questions and the numbers are real (lab/quiz-maker).
// The last frame is the first one again, so that the clip runs in a circle: question and four strips, and the towel is about to come.
import { screens } from 'kit';
import { captions } from 'kit/captions.js';
import { kitchen, shot, phone, prop, card, write, scribble, slip, dish, come, slide, leave, hop, gone, appear, div, label } from '/episodes/learn-with-ai/world.js';

const read = async f => (await fetch(f)).json(), D = await read('/episodes/learn-with-ai/data.json'), QUIZ = await read(new URL('./quiz.json', import.meta.url).pathname), pick = q => Object.entries(q.options), BREAD = D.shown[0], ASSET = D.shown[1];
/** The honest plate, in the size that a phone needs. */
const plate = (s, kind, more, o) => { const e = screens.label(s, kind, more, o); e.style.cssText += ';top:112px;left:40px;height:60px;font-size:32px;border-radius:14px'; return e; };
/** One of the four options, printed on a strip that is as long as its words. lines: where it breaks. */
function strip(s, parent, letter, html, x, y, { size = 50, rot = 0, z = 5 } = {}) {
  const e = slip(s, `<div style="display:flex"><b style="flex:none;width:1.15em;color:#1f56c8">${letter}</b><span>${html}</span></div>`, { x, y, w: 900, size, rot, parent, z }); e.style.width = 'auto'; e.style.whiteSpace = 'nowrap'; e.style.padding = `${size * 0.42}px ${size * 0.7}px ${size * 0.46}px`; e.style.lineHeight = '1.22'; return e;
}
/** A question on its slip, and its four strips. breaks: where a long option goes on in the next line. */
function quiz(s, parent, q, { html, size = 50, ys, breaks = {}, qy = 236 }) {
  const Q = slip(s, html, { x: 60, y: qy, w: 960, size: 92, parent, z: 2, rot: -0.7 }); Q.style.lineHeight = '1.14'; Q.style.fontWeight = '640'; Q.style.padding = '46px 56px 56px';
  const S = pick(q).map(([l, t], i) => strip(s, parent, l, breaks[l] ?? t, 60 + [0, 14, 4, 0][i], ys[i], { size, rot: [0.5, -0.6, 0.4, -0.3][i] })); return { Q, S, long: S['ABCD'.indexOf(q.right)] };
}
const first = (s, parent) => quiz(s, parent, BREAD, { html: 'Why does slowly risen dough taste better?', ys: [848, 962, 1076, 1190], breaks: { D: 'Bacteria and enzymes have more<br>time to make flavour compounds' } });
/** The tea towel that lies over the question. */
const towel = (s, parent, o = {}) => prop(s, 'towel', { x: 540, y: 436, size: 0.79, rot: 3, parent, z: 12, ...o });
/** Right: a fat tick beside the strip. */
const tick = (s, host, at) => { s.sfx('pencil', at, { gain: -2 }); return scribble(s, host, 'tick', { x: host.offsetWidth - 74, y: -52, w: 124, h: 104 }, at, { width: 22, dur: 0.2, sfx: null }); };

/** The request of our test, word for word (lab/quiz-maker/jobs.json). */
const REQUEST = 'Make me a multiple-choice quiz from this page: ten questions, four options each, with the right answers at the end.';
export default kitchen({
  format: '9:16', voiceLabel: { y: 112, at: 0, dur: 8.6 },
  overlay: ep => { const c = captions(ep, { y: 1392, size: 80, max: 4, chars: 19 }); c.el.style.fontFamily = "'Schibsted Grotesk'"; c.el.style.fontWeight = 760; },
  scenes: {
    cover(s) {
      const A = shot(s, 0), { S, long } = first(s, A), T = towel(s, A, { at: "Don't", from: 'right', dist: 1300, dur: 0.42, sfx: 'towel', gain: -1 }); plate(s, 'answer');
      hop(s, long, 'longest', { by: 0.09, sfx: 'pop', gain: -3 }); S.filter(e => e !== long).forEach((e, i) => leave(s, e, 2.72 + i * 0.17, { to: 'left', dur: 0.34, gain: -8 }));
      slide(s, long, { x: 60, y: 800, rot: 0 }, 3.34, { dur: 0.42 }); tick(s, long, 'Right'); leave(s, T, 'It was', { to: 'up', dur: 0.4, sfx: 'towel', gain: -3 });
      prop(s, 'toast', { x: 770, y: 1190, size: 0.62, rot: 12, parent: A, z: 8, at: 'bread', from: 'drop', sfx: 'thump' });
    },
    again(s) {
      const A = shot(s, 0), { S, long } = quiz(s, A, ASSET, { html: 'Which of these is a current asset?', size: 58, ys: [772, 902, 1032, 1232], breaks: { C: 'An invoice that a customer<br>has not paid yet' } }), T = towel(s, A, { rot: -4, y: 330 }); plate(s, 'answer');
      hop(s, long, 'longest', { by: 0.09, sfx: 'pop', gain: -3 }); S.filter(e => e !== long).forEach((e, i) => leave(s, e, 1.3 + i * 0.13, { to: 'right', dur: 0.3, gain: -8 }));
      slide(s, long, { x: 76, y: 820, rot: 0 }, 1.78, { dur: 0.34 }); tick(s, long, 'Right'); leave(s, T, 'Right', { to: 'up', dur: 0.32, sfx: 'towel', gain: -3 });
    },
    count(s) {
      const A = shot(s, 0), W = 150, H = 96, G = 12, x0 = (s.W - 6 * W - 5 * G) / 2, y0 = 216, P = [], t0 = s.at('sixty', { offset: -0.25 }), t1 = s.at('half', { offset: -0.1 }), cells = D.quizzes.map((q, i) => [x0 + (i % 6) * (W + G), y0 + Math.floor(i / 6) * (H + G)]);
      plate(s, 'answer', 'Claude Haiku', { until: t0 }); plate(s, 'count', '60 quizzes by Claude, 600 questions', { at: t0 });
      const ph = phone(s, { x: 540, y: 1200, size: 2.35, px: 50, parent: A, z: 2 }); ph.ask(REQUEST); ph.answer(QUIZ.text.replace(/^# (.+)$/m, '<b>$1</b>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'), 0.05, { dur: 1.9 }); leave(s, ph, t0 - 0.06, { to: 'up', dur: 0.36, sfx: 'whoosh', gain: -8 });
      // Each card is one real quiz, each line one of its ten questions. Orange: the longest option was the right one (where two were equally long it counts in part; together 309 of 600).
      D.quizzes.forEach((q, i) => {
        const [x, y] = cells[i], n = q.score % 1 === 0.5 ? 2 * Math.round(q.score / 2) : Math.round(q.score), e = div(`position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;z-index:3`, A, 'k-paper'), order = q.q.map((_, k) => k).sort((a, b) => q.q[b].hit - q.q[a].hit || a - b); e._r = 0;
        for (let k = 0; k < 10; k++) { const hot = order.indexOf(k) < n, css = c => `position:absolute;left:${k < 5 ? 16 : 82}px;top:${13 + (k % 5) * 15}px;width:52px;height:9px;background:${c}`; div(css('#b9c5dc'), e); if (hot) appear(s, div(css('#d9601a'), e), t1 + 0.06 + (i / 60) * 1.35 + k * 0.012); }
        come(s, e, t0 + 0.2 + ((i * 37) % 60) / 60 * 0.85, { from: 'drop', sfx: null });
        P.push(e);
      });
      s.sfx('typewriter', 0.05, { gain: -10 }); for (let i = 0; i < 5; i++) s.sfx('paper-slide', t0 + 0.2 + i * 0.18, { gain: -8 }); for (let i = 0; i < 12; i++) s.sfx('tick', t1 + 0.1 + i * 0.115, { gain: -7 });
      const big = dish(s, '51.5%', { x: 540, y: 700, size: 0.8, px: 236, parent: A, z: 20, color: '#d9601a', at: 'the right one', from: 'drop', sfx: 'china', gain: -3 }); slide(s, big, { x: 470, y: 580 }, 'By pure', { dur: 0.4, sfx: null });
      dish(s, '25%', { x: 800, y: 1130, size: 0.46, px: 150, parent: A, z: 21, at: 'a quarter', from: 'drop', sfx: 'china', gain: -5 }); label(s, 'by luck', { cx: 800, y: 1296, size: 62, parent: A, z: 22, at: s.at('a quarter') + 0.12 });
    },
    why(s) {
      const A = shot(s, 0), px = 83, lh = px * 1.22, pad = 46, rows = ['Bacteria and enzymes', 'have more time', 'to make', 'flavour compounds'], t = [0, s.at('takes'), s.at('more'), s.at('words')], h = n => pad * 2 + lh * n; plate(s, 'answer', 'Claude Haiku');
      const e = slip(s, '', { x: 60, y: 246, w: 960, size: px, parent: A, z: 4 }); Object.assign(e.style, { height: h(1) + 'px', boxSizing: 'border-box', padding: '0' });
      rows.forEach((r, i) => { const l = div(`position:absolute;left:52px;top:${pad + i * lh}px;line-height:${lh}px;white-space:nowrap;font-weight:600;letter-spacing:-.02em;font-size:${px}px`, e, '', r); if (i) { appear(s, l, t[i] + 0.1); s.tl.to(e, { height: h(i + 1), duration: 0.16, ease: 'none' }, t[i]); s.sfx('paper-slide', t[i], { gain: -5 }); } });
      s.sfx('paper-flip', 0.02, { gain: -7 }); const ok = scribble(s, e, 'tick', { x: 846, y: -64, w: 136, h: 112 }, 'true', { width: 22, dur: 0.2, sfx: 'pencil', gain: -3 }); ok.style.zIndex = 30;
      pick(BREAD).slice(0, 3).forEach(([l, w], k) => { const no = strip(s, A, l, w, [60, 96, 70][k], 838 + k * 158, { size: 66, rot: [-0.8, 0.7, -0.5][k] }), a = s.at('short') + (k - 2) * 0.17; if (k === 2) hop(s, no, 'A wrong', { by: 0.06, sfx: 'pop', gain: -5 }); scribble(s, no, 'cross', { x: no.offsetWidth - 40, y: 22, w: 84, h: 84 }, a, { width: 19, color: '#1e3c8c', dur: 0.16, gain: -4 }); });
    },
    ask(s) {
      const A = shot(s, 0), { Q, S } = first(s, A), t = s.at('a choice'); leave(s, Q, t + 0.02, { to: 'up', dur: 0.4 }); S.forEach((e, i) => leave(s, e, t + 0.05 + i * 0.07, { to: i % 2 ? 'left' : 'right', dur: 0.36, gain: -9 })); s.sfx('whoosh', t + 0.1, { gain: -6 });
      paper(s, A, t + 0.3);
    },
    loop(s) {
      const A = shot(s, 0); first(s, A); plate(s, 'answer', 'Claude Haiku', { at: 'writes' }); const c = paper(s, A); leave(s, c, 'writes', { to: 'down', dur: 0.42, sfx: 'whoosh-soft', gain: -6 });
    },
  },
});

/** The request on its card, in the learner's own hand. With a moment it slides in and is written as it is spoken; without one it lies there, complete. */
function paper(s, parent, at) {
  const C = card(s, { x: 60, y: 300, w: 960, h: 890, gap: 186, top: 96, rules: 4, parent, z: 9, rot: -0.8 }), R = [['Ask me five', 'Ask me', 'five'], ['open questions,', 'open', 'questions'], ['one at a time.', 'one at', 'time'], ['No options.', 'No', 'options']];
  R.forEach(([t, a, b], row) => write(s, C, t, at ? { row, size: 104, x: 74, at: a, until: b, gain: -5 } : { row, size: 104, x: 74, dur: 0.01, pencil: false, sfx: null })); if (at) come(s, C, at, { from: 'down', dur: 0.5 }); return C;
}
