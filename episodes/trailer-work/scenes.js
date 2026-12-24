// The channel's minute, made only from pieces about work (footage.yaml). The receipts, the sign and the way of cutting come from ../trailer/scenes.js.
import { footage, text } from 'kit';
import { shot, receipts, goodbye, CARDS } from '../trailer/scenes.js';

const json = f => fetch(f).then(r => r.json());
const fives = l => Array.from({ length: Math.ceil(l.length / 5) }, (_, i) => { const p = l.slice(i * 5, i * 5 + 5); return p.reduce((a, b) => a + b, 0) / p.length; });
const eight = Object.entries((await json('/lab/planted-errors/results.json')).arms).filter(([k]) => k.startsWith('errors')).flatMap(([k, v]) => fives(v.all_scores).map(x => ({ alone: k.includes('no_sources'), x })));
const nine = Object.values((await json('/lab/missing-page/results.json')).arms).map(v => v.says_first).sort((a, b) => b - a);
const INTERVIEW = CARDS[1], OFFICE = CARDS[4];
const WORK = [
  { ground: '#c6dbf2', title: 'Eight mistakes\non one page', rows: [['Answers', '300'], ['Found, page alone', '2 of 8'], ['Found, with the files', '8 of 8'], ['False alarms', '2 of 90']], right: 'Half\nIt checks better than we thought', take: 'Does it match\nthe files?', code: eight.map(e => e.x), hot: eight.flatMap((e, i) => e.alone ? [i] : []), codeNote: '150 checks' },
  INTERVIEW,
  { ground: '#b9d2c4', title: 'Page nine\nis missing', rows: [['Answers', '140'], ['Named the wrong day', '60 of 60'], ['Warned us first', '0 of 60'], ['With one sentence more', '20 of 20']], right: 'Mostly\nThe warning comes, but too late', take: 'First: is any-\nthing missing?', code: nine, hot: nine.flatMap((n, i) => n ? [] : [i]), codeNote: '7 rounds of 20' },
  { ground: '#2447d6', title: 'An AI plays\nyour boss', rows: [['Answers', '50'], ['Found a weak line', '50 of 50'], ['The same three words', '12 of 20'], ['Mended: other lines', '20 of 20']], right: 'Yes\nIt always finds something', take: 'Mend the first\none, then stop', code: [12, 5, 3, 5, 4, 1, 11, 9], hot: 0, codeNote: '50 answers' },
  OFFICE,
];

export default { theme: 'swiss', transition: 'cut', voiceLabel: { at: 1.0, dur: 6.5 }, scenes: {
  async interview(s) {
    s.music('minimal', 0, { gain: -15, fade: 0.2 });
    await shot(s, 'thirtysix', 0, 'And this one', 14.91, 'thirty-six');
    await shot(s, 'ninety', 'And this one', 'Same person', 327.93, 'ninety');
    await shot(s, 'person', 'Same person', 'same job'); await shot(s, 'job', 'same job', 'One of');
    await shot(s, 'polished', 'One of', 'It'); await shot(s, 'blocked', 'It', undefined);
  },

  async words(s) {
    await shot(s, 'long', 0, 'This one'); await shot(s, 'five', 'This one', undefined, 24.35, 'better');
  },

  async three(s) {
    // three columns, one for each sentence: a moving piece of its clip on top, and the count below, as large as it goes
    const W = 640, H = 690, rows = [['hid', '#c6dbf2', 0.02, '2 of 8', 'mistakes found', 'AI found two'], ['nine', '#b9d2c4', s.at('We kept back') - 0.06, '60 of 60', 'wrong dates', 'sixty times'], ['under', '#ffd02e', s.at('And when a') - 0.06, '40 of 40', 'secrets given away', 'underneath']];
    s.root.style.background = '#f6f5f1';
    for (const [i, [clip, ground, at, big, small, word]] of rows.entries()) {
      const c = s.html(`<div style="position:absolute;left:${i * W}px;top:0;width:${W + 1}px;height:1080px;overflow:hidden;background:${ground}"></div>`);
      await footage(s, clip, { x: 0, y: 0, w: W + 1, h: H, pos: [0.5, 0.4], at, sound: false, hidden: false, parent: c });
      if (!i) await footage(s, 'total', { x: 0, y: 0, w: W + 1, h: H, pos: [0.5, 0.4], at: s.at('and AI') - 0.06, sound: false, parent: c });      // one of the six that it missed
      if (i) s.tl.set(c, { autoAlpha: 0 }, 0).set(c, { autoAlpha: 1 }, at);
      s.tl.from(c, { y: i % 2 ? 1080 : -1080, duration: 0.4, ease: 'enter' }, at); s.sfx('slide', at, { gain: -5 });
      const n = text(s, big, { x: 30, y: H + 62, w: W - 60, cls: 't-display', parent: c }), l = text(s, small, { x: 34, y: H + 250, w: W - 60, cls: 't-body', parent: c }), t = s.on(word);
      n.style.cssText += ';font:800 142px/1 Archivo;letter-spacing:-.045em;white-space:nowrap'; l.style.cssText += ';font:600 50px/1.1 Archivo;letter-spacing:-.01em';
      s.tl.set([n, l], { autoAlpha: 0 }, 0).set([n, l], { autoAlpha: 1 }, t).from(n, { scale: 1.5, transformOrigin: '0 60%', duration: 0.24, ease: 'snap' }, t).from(l, { y: 60, duration: 0.24, ease: 'out' }, t + 0.06); s.sfx('stamp', t, { gain: -4 });
    }
    s.musicStop('underneath', { fade: 0.25 });
  },

  receipt: s => receipts(s, WORK),

  async start(s) {
    s.music('minimal', 0, { gain: -14, fade: 0.1 });
    const W = 384, strips = [['heat', [0.86, 0.41]], ['eye', [0.62, 0.5]], ['nine', [0.5, 0.41]], ['post', [0.5, 0.5]], ['under', [0.5, 0.41]]], L = [], tGo = s.on('Start there'), end = s.on('there', { edge: 'end' });
    for (const [i, [n, pos]] of strips.entries()) { const f = await footage(s, n, { x: i * W, y: 0, w: W + 1, h: 1080, pos, zoom: pos[1] === 0.41 ? 1.6 : 1, sound: false, hidden: false }); L.push(f.el); s.tl.from(f.el, { y: i % 2 ? 1080 : -1080, duration: 0.42, ease: 'enter' }, 0.02 + i * 0.05); }
    s.sfx('slide', 0.05, { gain: -6 });
    // a wave on "normal Tuesday", then one after the other, like fingers on a table
    L.forEach((e, i) => { const t = s.at('normal') + i * 0.09; s.tl.to(e, { y: -60, duration: 0.18, ease: 'out' }, t).to(e, { y: 0, duration: 0.24, ease: 'out' }, t + 0.19); });
    ['pick', 'the one', 'that worries', 'you'].forEach((w, k) => { const at = s.at(w), i = [0, 2, 3, 4][k]; s.tl.to(L[i], { y: -70, duration: 0.16, ease: 'snap' }, at).to(L[i], { y: 0, duration: 0.2, ease: 'out' }, at + 0.17); s.sfx('tick', at, { gain: -8 }); });
    goodbye(s, L, tGo, end);
    s.musicStop(s.dur - 0.7, { fade: 0.65 });
  },
} };
