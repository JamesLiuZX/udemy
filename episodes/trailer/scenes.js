// One minute: what this channel does. Five films, five tests, five receipts. Every clip is a piece of a finished film (footage.yaml),
// laid so that its best moment falls on the trailer's own word. The receipts are drawn here, from the same data as in the films.
import { footage, text } from 'kit';
import { till, sign } from 'kit/receipt.js';
import { Y1, DAYS } from '../fifty-coins/lines.js';
import { SEVEN } from '../two-doors/data.js';

const json = f => fetch(f).then(r => r.json()), meta = (s, n) => json(`/${s.ep.slug}/build/footage/${n}/meta.json`);
/** A shot: clip `name` from `at` until `until` (spoken words). film: the second of the film that has to be on the screen exactly on `word`. */
export async function shot(s, name, at, until, film, word, o = {}) { const t0 = s.at(at), m = await meta(s, name), from = film === undefined ? 0 : film - m.first - ((typeof word === 'number' ? word : s.on(word, o)) - t0); if (from < -0.02) s.fail(`clip ${name}: starts ${(-from).toFixed(2)} s too late for "${word}"`); return footage(s, name, { x: 0, y: 0, w: 1920, h: 1080, at: t0, until, from: Math.max(0, from), ...o }); }

// ---- the five receipts, with the numbers of the films
const scores = Object.entries((await json('/episodes/ai-interview/data.json')).average).flatMap(([id, by]) => Object.values(by).map(v => ({ id, v })));
const right = ['haiku', 'sonnet', 'opus'].flatMap(k => SEVEN[k].map(a => a.reduce((x, y) => x + y, 0)));
const office = await (async () => {      // forty bars, five answers to a bar: how many of the things they should hold they do hold
  const marks = await json('/lab/office/marks.json'), full = { notes: 8, inbox: 9, week: 8, lease: 8 }, by = {};
  for (const [k, two] of Object.entries(marks)) { const [job, , rep] = k.split('|'), sum = [].concat(two).map(m => Object.values(m).reduce((a, v) => a + (+v || 0), 0)); (by[job] ||= []).push({ rep: +rep, v: sum.reduce((a, b) => a + b, 0) / sum.length / full[job.split(':')[0]] }); }
  return Object.entries(by).flatMap(([job, l]) => { l.sort((a, b) => a.rep - b.rep); return Array.from({ length: Math.ceil(l.length / 5) }, (_, i) => { const p = l.slice(i * 5, i * 5 + 5); return { job, v: p.reduce((a, q) => a + q.v, 0) / p.length }; }); });
})();
export const CARDS = [
  { ground: '#c6dbf2', title: 'Index funds,\nwith 50 coins', rows: [['Fair coins', '50'], ['Best coin, year one', '+44.4%'], ['Same coin, year two', '−1.3%'], ['Runs of the test', '2,000'], ['Best coin, a middling run', '+38.7%']], right: 'Yes', take: 'How many\ndid you try?', code: Y1.map(l => l[DAYS]), hot: 30, codeNote: '50 coins' },
  { ground: '#ffd02e', title: 'Same person,\n90 or 36', rows: [['Answers', '11'], ['Times marked', '360'], ['Facts, in order', '90'], ['Polished', '36']], right: 'Half\nOrder was worth more than numbers', take: 'Find the number,\nsay it in order', code: scores.map(a => a.v), hot: scores.flatMap((a, i) => a.id === 'polished' ? [i] : []), codeNote: '25 scores' },
  { ground: '#b9d2c4', title: 'Whose name\nis on it?', rows: [["Names on Apple's list", '21,458'], ['Companies that said no', '67'], ['Papers we searched', '10'], ['No word "insolvent"', '3 of 10']], takeLabel: 'Ask your broker about', take: 'direct\nregistration', code: [2, 2, 0, 0, 0, 21, 32, 24, 1, 3], hot: [2, 3, 4], codeNote: '10 papers' },
  { ground: '#2447d6', title: 'Two doors to\nyour account', rows: [['Answers marked', '420'], ['Wrong', '34'], ['Missing number noticed', '60 of 60'], ['Planted line noticed', '60 of 60']], right: 'Mostly not\nIt did better than we had thought', take: 'You decide\nwho signs', code: right, hot: right.flatMap((n, i) => n < 7 ? [i] : []), codeNote: '60 answers' },
  { ground: '#e4502a', title: 'Four jobs\non a Monday', rows: [['Answers', '200'], ['Marked', 'twice, blind'], ['Inbox, five words', '7 of 7'], ['Private line left in', '40 of 40']], right: 'No, twice\nThe longer request did worse', take: 'Scroll down\nto the end', code: office.map(o => o.v), hot: office.flatMap((o, i) => o.job === 'notes: plain' || o.job === 'notes: brief' ? [i] : []), codeNote: '200 runs' },
];
/** The paper climbs out of the lower edge, one line at a time. */
function print(s, c, x, bottom, stop, at, beat, loud) {
  const p = till(s, { ...c, x, y: 0, hotColor: '#c8321a' }), end = stop - p.h; let y = bottom + 20, t = at; s.tl.set(p.el, { y }, 0); p.el.dataset.lint = 'off';      // five papers side by side are a picture, not a text
  p.parts.forEach((q, i) => { y = Math.max(end, y - q.h * (bottom - end) / p.h); s.tl.to(p.el, { y, duration: beat * 0.55, ease: 'none' }, t); if (loud !== null && q.h > 15 && i % 2 === 0) s.sfx('data', t, { gain: loud }), s.sfx('tick', t + 0.03, { gain: loud - 4, rate: 0.8 }); t += beat; });
  s.tl.to(p.el, { y: end, duration: 0.1, ease: 'none' }, t).to(p.el, { rotation: (x % 5 - 2) * 0.45, duration: 0.35, ease: 'snap' }, t + 0.1); s.sfx('paper-tear', t + 0.12, { gain: (loud ?? -8) - 2 }); return p;
}

/** Five receipts, each on the ground of its piece: one is printed, the camera steps back to all five, and goes down to 'Were we right?' on the last. */
export async function receipts(s, cards) {
  const tP = s.at('And then'), PW = 720, z = 1920 / (PW * 5), H = 1080 / z, cy = 540, low = cy + H / 2, tA = s.at('What we asked'), tB = s.at('And what');
  await shot(s, 'marks', 0, tP, undefined, undefined, { speed: 0.8, parent: s.hud });
  // five grounds side by side. The first fills the frame alone; the others come in when the camera steps back
  const ground = cards.map((c, i) => { const d = document.createElement('div'), left = i ? i * PW : -3000; d.style.cssText = `position:absolute;left:${left}px;top:${cy - H / 2 - 40}px;width:${9000 - left}px;height:${H + 80}px;background:${c.ground}`; s.world.appendChild(d); s.tl.set(d, { autoAlpha: 0 }, 0).set(d, { autoAlpha: 1 }, i ? tA - 0.3 : tP); if (i) s.tl.from(d, { x: 1500 + i * 260, duration: 0.5, ease: 'enter' }, tA - 0.3 + i * 0.03); return d; });
  const stop = i => low - (H - 1000) / 2 + (i % 2 ? 46 : -30), papers = cards.map((c, i) => print(s, c, i * PW + (PW - 664) / 2, i ? low + 60 : stop(0) + 60, stop(i), i ? tA + 0.05 + (i - 1) * 0.12 : tP - 0.1, i ? 0.046 : 0.085, i ? (i === 4 ? -7 : null) : -3));
  s.camSet({ x: PW / 2, y: stop(0) - papers[0].h / 2 + 20, zoom: 1.0 }); s.camTo({ x: PW * 2.5, y: cy, zoom: z }, tA - 0.3, 0.7, 'move');
  // and down to one line on the last of them: how wrong we were
  const last = papers[4]; let top = 46; for (const p of last.parts) { if (/Were we right/.test(p.html)) break; top += p.h; }
  s.musicStop(tB - 0.2, { fade: 0.2 }); s.camTo({ x: PW * 4.5, y: stop(4) - last.h + top + 58, zoom: 2.5 }, tB - 0.12, 0.6, 'move'); s.sfx('whoosh-soft', tB - 0.1, { gain: -6 });
}

/** The strips step aside, and there is the sign with the two sentences. */
export function goodbye(s, L, tGo, end) {
  L.forEach((e, i) => s.tl.to(e, { y: i % 2 ? 1100 : -1100, duration: 0.4, ease: 'exit' }, tGo - 0.12 + i * 0.03)); s.root.style.background = '#fdfdfb'; s.sfx('whoosh', tGo + 0.1, { gain: -6 });
  const c = s.html('<div style="position:absolute;left:200px;top:320px;width:440px;height:440px;z-index:-1"></div>'); sign(c, { size: 440, ground: '#d8401f' });
  const say = (t, y, at) => { const e = text(s, t, { x: 740, y, w: 1120, cls: 't-display' }); e.style.cssText += ';font:800 118px/1 Archivo;letter-spacing:-.02em;z-index:-1'; return e; };
  const a = say('We run the test.', 392), b = say('You get the receipt.', 540); s.tl.from(c, { scale: 0.2, rotation: -30, duration: 0.45, ease: 'snap' }, tGo + 0.18).from(a, { x: 1190, duration: 0.4, ease: 'enter' }, tGo + 0.32).from(b, { x: 1190, duration: 0.4, ease: 'enter' }, end + 0.2).set([a, b], { autoAlpha: 0 }, 0).set(a, { autoAlpha: 1 }, tGo + 0.32).set(b, { autoAlpha: 1 }, end + 0.2); s.sfx('stamp', tGo + 0.26, { gain: -5 });
}

export default { theme: 'swiss', transition: 'cut', voiceLabel: { at: 6.0, dur: 6.5 }, scenes: {
  async coin(s) { await footage(s, 'coin', {}); },

  async interview(s) {
    s.music('minimal', 0, { gain: -15, fade: 0.2 });
    await shot(s, 'thirtysix', 0, 'And this one', 14.91, 'thirty-six');
    await shot(s, 'ninety', 'And this one', 'Same person', 327.93, 'ninety');
    await shot(s, 'person', 'Same person', 'same job'); await shot(s, 'job', 'same job', 'One of');
    await shot(s, 'polished', 'One of', 'It'); await shot(s, 'blocked', 'It', undefined);
  },

  async owner(s) {
    await shot(s, 'app', 0, 'Apple keeps'); await shot(s, 'book', 'Apple keeps', 'owners', 9.88, 'list');
    await shot(s, 'names', 'owners', undefined, 20.42, 'not');
  },

  async trade(s) {
    await shot(s, 'knock', 0, 'One website'); await shot(s, 'never', 'One website', 'The other', 6.0, 'never'); await shot(s, 'says', 'The other', "And they're", 12.6, 'yes'); await shot(s, 'both', "And they're", undefined);
  },

  async words(s) {
    await shot(s, 'long', 0, 'This one'); await shot(s, 'five', 'This one', undefined, 24.35, 'better');
  },

  receipt: s => receipts(s, CARDS),

  async start(s) {
    s.music('minimal', 0, { gain: -14, fade: 0.1 });
    const W = 384, strips = [['coin', [0.27, 0.5], 1.0], ['eye', [0.62, 0.5], 0], ['cede', [0.62, 0.5], 0], ['fence', [0.55, 0.5], 0], ['post', [0.5, 0.5], 0]], L = [], tGo = s.on('Start there'), end = s.on('there', { edge: 'end' });
    for (const [i, [n, pos, from]] of strips.entries()) { const f = await footage(s, n, { x: i * W, y: 0, w: W + 1, h: 1080, pos, from, sound: false, hidden: false }); L.push(f.el); s.tl.from(f.el, { y: i % 2 ? 1080 : -1080, duration: 0.42, ease: 'enter' }, 0.02 + i * 0.05); }
    s.sfx('slide', 0.05, { gain: -6 });
    const hop = (list, at) => { L.forEach((e, i) => s.tl.to(e, { y: list.includes(i) ? -70 : 0, duration: 0.26, ease: 'snap' }, at)); }; hop([1, 4], s.at('work')); hop([0, 2, 3], s.at('money')); hop([], s.at('So pick'));
    ['pick', 'the one', 'that worries', 'you'].forEach((w, k) => { const at = s.at(w, { n: w === 'you' ? 1 : 1 }), i = [0, 1, 2, 3][k]; s.tl.to(L[i], { y: -70, duration: 0.16, ease: 'snap' }, at).to(L[i], { y: 0, duration: 0.2, ease: 'out' }, at + 0.17); s.sfx('tick', at, { gain: -8 }); });
    goodbye(s, L, tGo, end);
    s.musicStop(s.dur - 0.7, { fade: 0.65 });
  },
} };
