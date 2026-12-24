// "Don't ask an AI: is that right?": six pictures on the kitchen table of film six, upright. The first picture (a card with a hole in it) is also the last one, so that the clip runs in a circle.
// What the AI says is real, letter for letter (lab/ask-me, copied by lab/pick.py); the forty first words are counted from the same file.
import { upright, plate, chip } from '/episodes/learn-with-ai/clip.js';
import { shot, phone, prop, card, write, scribble, sheet, come, slide, leave, hop, appear, gone, div, label } from '/episodes/learn-with-ai/world.js';
import { hole } from '/episodes/learn-with-ai/things.js';

const YES = await (await fetch(new URL('./assets/yes.json', import.meta.url))).json(), ASKED = 'Why is it warmer in summer? My explanation: the Earth is tilted, and in summer our half leans towards the Sun. Is that right?';
/** The first word of each of the forty answers, in the order of the file: 37 Yes, twice You're, once Your. */
const RUNS = (await (await fetch('/lab/ask-me/runs.jsonl')).text()).trim().split('\n').map(l => JSON.parse(l)).filter(r => r.arm === 'explain: right'), WORDS = RUNS.map(r => r.text.replace(/^[*#\s]+/, '').split(/[\s,:]/)[0]);
/** The sentence of that answer which closes the hole. */
const REASON = 'the Sun climbs higher in the sky, so its light hits the ground at a steeper angle and is concentrated on a smaller area.';
if (!YES.text.includes(REASON)) throw new Error('the reason is no longer in assets/yes.json');

const X = 60, Y = 216, H = { x: 70, y: 470, w: 820, h: 280, r: 140 };        // the card, and the hole in it (measured from the card's corner)
/** The explanation with its hole: cause above, effect below, and in between the tablecloth shows through. */
function gap(s, parent, o = {}) {
  const line = 'position:absolute;left:66px;font:400 106px/1.12 \'Young Serif\';letter-spacing:-.022em;white-space:nowrap', C = sheet(s, { x: X, y: Y, w: 960, h: 960, parent, z: 3, html: `<div style="${line};top:62px">In summer,<br>our half leans<br>towards the Sun.</div><div style="${line};top:790px">So it's warmer.</div>`, ...o });
  C.gap = hole(s, C, { ...H, r: H.r, z: 2 }); return C;
}
/** The hole shows the cloth that lies under the card: hole() counts from the corner of the table, so it has to be told where the card lies. */
const fit = C => { C.gap.style.backgroundPosition = `${-(X + H.x)}px ${-(Y + H.y)}px`; return C; };

/** The request in the learner's own hand: three short lines. With at it is written while it is spoken. */
function three(s, parent, written) {
  const C = card(s, { x: 60, y: 200, w: 960, h: 640, gap: 190, top: 36, rules: 3, parent, z: 6, rot: -0.6 });
  [["What's missing?", "What's", 'missing'], ["Don't fill it in.", "Don't", 'in'], ['Ask me.', 'Ask me', 'me']].forEach(([t, a, b], row) => write(s, C, t, written ? { row, size: 106, x: 62, at: a, until: b, gain: -5 } : { row, size: 106, x: 62, dur: 0.01, pencil: false, sfx: null })); return C;
}

export default upright({ scenes: {
  hook(s) {
    const ask = s.at('we asked') - 0.1, many = s.at('times') - 0.04, yes = s.on('yes');
    const A = shot(s, 0, ask), C = fit(gap(s, A)); scribble(s, C, 'ring', { x: H.x, y: H.y, w: H.w, h: H.h }, 'missing', { width: 14, pad: 18, gain: -3 });
    // the question that was really sent, and the first words of the answer
    const B = shot(s, ask, many), P = phone(s, { x: 540, y: 1130, size: 2.35, px: 56, parent: B, z: 2 }), m = P.ask(ASKED.replace('Is that right?', '<b style="font-weight:720">Is that right?</b>')); plate(s, 'answer', '', { at: ask, until: many }); s.sfx('paper-slide', ask, { gain: -6 });
    hop(s, m, 'is that right', { by: 0.035, sfx: 'send', gain: -8 }); P.answer(YES.text.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'), s.at('right', { edge: 'end' }) - 0.22, { dur: 3.6 });
    // forty answers, and what each of them begins with
    const D = shot(s, many), W = 184, h = 116, g = 10, x0 = (1080 - 5 * W - 4 * g) / 2; plate(s, 'count', '', { at: many });
    WORDS.forEach((w, i) => { const c = i % 5, r = Math.floor(i / 5), ok = w === 'Yes', e = sheet(s, { x: x0 + c * (W + g), y: 200 + r * (h + g), w: W, h, parent: D, z: 3, html: `<div style="position:absolute;inset:0;display:grid;place-content:center;font:400 ${ok ? 74 : 54}px/1 'Young Serif';letter-spacing:-.02em;color:${ok ? 'var(--ink)' : '#6b7690'}">${w}</div>` }), t = e.firstElementChild;
      come(s, e, many + 0.08 + ((i * 17) % 40) / 40 * 0.95, { from: 'drop', sfx: null }); if (ok) { s.tl.set(t, { color: '#d9601a' }, yes + (c + r) * 0.02); hop(s, e, yes + (c + r) * 0.02, { by: 0.08, sfx: null }); } });
    for (let i = 0; i < 6; i++) s.sfx('stamp', many + 0.1 + i * 0.17, { gain: -13, rate: 1 + i * 0.03 }); s.sfx('pop', yes, { gain: -2 });
    label(s, '37 of 40', { cx: 540, y: 1222, size: 92, parent: D, z: 9, at: s.at('forty') });
  },
  mend(s) {
    const A = shot(s, 0), C = fit(gap(s, A)), land = s.on('hole'); plate(s, 'answer', 'Claude Opus');
    // the patch: the answer's own sentence, cut exactly to the shape of the hole
    const p = div(`position:absolute;left:${X + H.x}px;top:${Y + H.y}px;width:${H.w}px;height:${H.h}px;border-radius:${H.r}px;background:var(--paper);z-index:6;display:grid;place-content:center;padding:0 70px;box-sizing:border-box;font:560 44px/1.24 'Schibsted Grotesk';letter-spacing:-.012em;color:#1f56c8;text-align:center;box-shadow:1px 2px 2px rgba(26,40,74,.3),8px 14px 16px rgba(26,40,74,.28)`, A, '', REASON); p._x = X + H.x; p._y = Y + H.y; p._r = 0;
    come(s, p, land - 0.5, { from: 'right', dist: 1300, dur: 0.5, sfx: 'whoosh-soft', gain: -6 }); s.sfx('latch', land, { gain: -2 }); s.tl.set(p, { boxShadow: 'inset 0 0 0 3px rgba(26,40,74,.34)' }, land + 0.08); hop(s, C, land + 0.08, { by: 0.012, sfx: null });
    label(s, '40 of 40', { cx: 540, y: 1214, size: 84, parent: A, z: 9, at: 'every single', until: 'more often' });
    // and the seam is gone, too
    s.tl.set(p, { boxShadow: 'inset 0 0 0 2px rgba(26,40,74,.12)' }, s.at('never')); s.tl.set(p, { boxShadow: 'none' }, s.at('never') + 0.17); s.tl.set(p, { color: '#16244a', scale: 1.014 }, s.at('never') + 0.17); s.sfx('paper-flip', 'never', { gain: -8 });
    label(s, '16 or 17 of 40 <small>said so</small>', { cx: 540, y: 1222, size: 72, parent: A, z: 9, at: 'not it' });
  },
  head(s) {
    const A = shot(s, 0), o = prop(s, 'orange-top', { x: 540, y: 700, size: 2.35, parent: A, z: 3 }), t = s.on("hole's"), w = 470, h = 160; plate(s, 'teaching');
    hop(s, o, 'nod', { by: 0.05, sfx: 'pop-low', gain: -5 }); hop(s, o, s.at('nod') + 0.36, { by: 0.04, sfx: 'pop-low', gain: -8 }); hop(s, o, 'good', { by: 0.03, sfx: null });
    // the same hole, in another place: the plug jumps out, and the tablecloth shows through
    const k = hole(s, A, { x: 540 - w / 2, y: 690 - h / 2, w, h, r: h / 2, z: 5, at: t }); k.style.boxShadow = '0 0 0 12px #f3b25c,0 0 0 16px rgba(120,52,8,.55)'; k.style.borderRadius = h / 2 + 'px';
    const plug = div(`position:absolute;left:${540 - w / 2}px;top:${690 - h / 2}px;width:${w}px;height:${h}px;border-radius:${h / 2}px;background:#ee8a1f;box-shadow:inset 0 -10px 18px rgba(150,60,6,.45),4px 8px 10px rgba(26,40,74,.35);z-index:7;visibility:hidden`, A); plug._x = 540 - w / 2; plug._y = 690 - h / 2; plug._r = 0; appear(s, plug, t); leave(s, plug, t + 0.02, { to: 'up', dist: 1900, dur: 0.42, sfx: null }); s.sfx('pop', t, { gain: 0 }); hop(s, o, t + 0.02, { by: 0.03, sfx: null });
    label(s, 'your head', { cx: 540, y: 1150, size: 92, parent: A, z: 9, at: 'your head' });
  },
  ask(s) { const A = shot(s, 0), C = three(s, A, true); come(s, C, 0, { from: 'down', dur: 0.42, gain: -5 }); },
  forty(s) {
    const A = shot(s, 0); three(s, A); plate(s, 'count', 'another 40 answers by Claude'); const t = s.at('Every answer'), n = 40;
    for (let i = 0; i < n; i++) chip(s, A, '?', 162 + (i % 10) * 84, 912 + Math.floor(i / 10) * 84, t + i * 0.026, { size: 72, color: '#1f56c8', sfx: i % 4 ? null : 'tick', gain: -5, rate: 0.9 + i * 0.008 });
    label(s, '0 <small>filled it in</small>', { cx: 540, y: 1218, size: 92, parent: A, z: 9, at: 'Not one' });
  },
  loop(s) {
    const A = shot(s, 0), C = fit(gap(s, A)); s.sfx('paper-slide', 0, { gain: -6 }); const q = div(`position:absolute;left:${H.x}px;top:${H.y}px;width:${H.w}px;height:${H.h}px;display:grid;place-content:center;font:400 250px/1 'Playwrite GB S';color:var(--pen);z-index:4`, C, '', '?'); q._x = H.x; q._y = H.y; q._r = 0; come(s, q, 'Your turn', { from: 'pop', sfx: 'pop', gain: -4 }); hop(s, q, 'Out loud', { by: 0.12, sfx: 'pop-low' }); hop(s, q, 'why', { by: 0.12, sfx: 'pop-low' });
    gone(s, q, s.at('summer') + 0.36); s.sfx('pop-low', s.at('summer') + 0.36, { gain: -8 });
  },
} });
