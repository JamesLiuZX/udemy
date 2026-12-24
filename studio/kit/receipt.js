// The end card of every film: a till receipt prints what we tested, whether we were right, and the one thing to take with you.
// It is the same object in every film, on that film's own colours. Beside it stands a frame for YouTube's "next video" and a
// round place for its subscribe button, so that nothing of the film's last picture is ever covered.
// foot: the label that this film owes to its numbers, for example "Our own test, run on a computer".
//
//   script.md     ## receipt {dur: 13}            a silent scene at the very end
//                 > source: L1                    every number on the paper needs one, like everywhere else
//   scenes.js     receipt(s) { endCard(s, { title: 'Index funds,\nwith fifty coins', rows: [['Coins', '50'], …], right: 'Yes.', take: 'How many\ndid you try?',
//                                           code: [values], hot: 30, codeNote: 'our fifty coins', ground: '#cfe3ee', field: 'accent-2', bed: 'lofi' }); }
//
// The bars at the foot are not decoration: one bar for each value in `code`, as wide as the value is large. hot: the number, or the numbers, of the bars in colour.
// On YouTube: end screen, last 8 seconds. One video on the frame (FRAME below), the subscribe button on the circle (ROUND).
import { col, svg } from './core.js';

export const FRAME = { x: 890, y: 132, w: 880, h: 495 }, ROUND = { cx: 1002, cy: 812, r: 112 };
const W = 664, PAD = 46, ROW = 47, BIG = 66, INK = '#22252a', PAPER = '#fffefa', MONO = "'IBM Plex Mono'";
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** A torn edge, as a list of points for clip-path: teeth of 22 px. */
const teeth = (w, h) => { const p = ['0 0', `${w}px 0`], n = Math.round(w / 22), d = w / n; for (let i = n; i >= 0; i--) p.push(`${(i * d).toFixed(1)}px ${h - (i % 2 ? 0 : 13)}px`); return `polygon(${p.join(',')})`; };

/** The sign of the channel: a strip of till paper with a tick on it. Also used for the avatar. */
export function sign(parent, { size = 224, ground = 'accent', paper = PAPER, ink = INK } = {}) {
  const g = svg('svg', { viewBox: '0 0 100 100', width: size, height: size }, parent); svg('circle', { cx: 50, cy: 50, r: 50, fill: col(ground) }, g);
  svg('path', { d: 'M31 18h38v60l-4.75 5-4.75-5-4.75 5-4.75-5-4.75 5-4.75-5-4.75 5L31 78z', fill: paper }, g);
  for (const [y, w] of [[29, 25], [37, 17]]) svg('rect', { x: 37.5, y, width: w, height: 3.6, fill: ink }, g);
  svg('path', { d: 'M38 56.5l8.2 8.6L62.6 47', fill: 'none', stroke: ink, 'stroke-width': 6.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  return g;
}

/** The receipt alone: the paper, ready to be printed. -> { el, parts: [{ h }] (its lines), h (its height), w }. x, y: the upper left corner. */
export function till(s, { title, rows = [], right, take, takeLabel = 'To take with you', code = [], hot = [], codeNote = '', files = 'Files and sources: below', hotColor = 'accent', x: left = 142, y: from = 0, parent } = {}) {
  const v = s.ep?.timing?.voice, own = v?.engine === 'recorded' && !v.mixed, all = [...rows, ['Drawn and counted with', 'Claude'], ...(own ? [] : [['Read by', 'a computer voice']])], parts = [];
  const line = (html, h, style = '') => parts.push({ h, html: `<div style="height:${h}px;${style}">${html}</div>` });
  const big = (t, extra = '') => t.split('\n').forEach(l => line(`<span style="display:inline-block;transform:scaleY(1.5);transform-origin:0 58%;font:700 40px/${BIG}px ${MONO};letter-spacing:-.02em;${extra}">${esc(l)}</span>`, BIG));
  const rule = () => line(`<i style="display:block;border-top:4px dashed ${INK};opacity:.55;margin-top:16px"></i>`, 34), pair = ([a, b]) => line(`<span>${esc(a)}</span><b style="font-weight:600">${esc(b)}</b>`, ROW, 'display:flex;justify-content:space-between;white-space:pre');
  big(title); line('', 14); all.forEach(pair); rule();
  if (right) { const [a, ...more] = right.split('\n'); pair(['Were we right?', a]); more.forEach(m => line(esc(m), 42, 'font-size:28px')); rule(); }
  line(esc(takeLabel), 44); big(take); line('', 12);
  if (code.length) {
    const H = i => [].concat(hot).includes(i), lo = Math.min(...code), hi = Math.max(...code), wide = code.map(v => 2 + 7 * (v - lo) / (hi - lo || 1)), gap = 4, sum = wide.reduce((a, b) => a + b, 0) + gap * (code.length - 1), k = (W - 2 * PAD) / sum; let x = 0;
    line(`<svg width="${W - 2 * PAD}" height="84" viewBox="0 0 ${W - 2 * PAD} 84">${wide.map((w, i) => { const r = `<rect x="${(x * k).toFixed(2)}" y="0" width="${(w * k).toFixed(2)}" height="${H(i) ? 84 : 74}" fill="${H(i) ? col(hotColor) : INK}"/>`; x += w + gap; return r; }).join('')}</svg>`, 90);
  }
  line(`<span>${esc(codeNote)}</span><span>${esc(files)}</span>`, 40, 'display:flex;justify-content:space-between;font-size:28px;white-space:pre');

  const full = parts.reduce((a, p) => a + p.h, 0) + PAD + 44;
  const el = s.html(`<div class="till ui" style="position:absolute;left:${left}px;top:${from}px;width:${W}px;height:${full}px;transform-origin:50% 100%"><div style="position:absolute;left:12px;top:14px;width:${W}px;height:${full}px;background:rgba(20,22,26,.17);clip-path:${teeth(W, full)}"></div>
    <div style="position:absolute;inset:0;background:${PAPER};clip-path:${teeth(W, full)};padding:${PAD}px ${PAD}px 0;box-sizing:border-box;color:${INK};font:500 31px/${ROW}px ${MONO};letter-spacing:-.02em">${parts.map(p => p.html).join('')}</div></div>`, parent);
  return { el, parts, h: full, w: W };
}

export function endCard(s, { foot = '', ground, field = 'accent-2', hotColor = 'accent', bed = 'lofi', gain = -15, at = 0.25, ...paper } = {}) {
  if (ground) s.root.style.background = col(ground);
  const { el: cast, parts, h: full } = till(s, { ...paper, hotColor }), top = Math.round((s.H - full) / 2), hold = s.H - full + 16;
  if (full > s.H - 40) s.fail(`the receipt is ${full} px long and the frame is ${s.H}: leave out a row`);
  // it prints: the paper climbs out of the lower edge of the frame, one line at a time, then it is torn off
  const t0 = s.at(at), beat = 0.135; let y = s.H + 20, t = t0; s.tl.set(cast, { y, rotation: 0 }, 0);
  parts.forEach((p, i) => { y = Math.max(hold, y - p.h - (i ? 0 : PAD)); s.tl.to(cast, { y, duration: 0.075, ease: 'none' }, t); if (p.h > 15) s.sfx('data', t, { gain: -1 }), s.sfx('tick', t + 0.03, { gain: -5, rate: 0.8 }); t += beat; });
  s.tl.to(cast, { y: hold, duration: 0.1, ease: 'none' }, t); const cut = t + 0.32; s.sfx('paper-tear', cut + 0.1, { gain: -3 }); s.tl.to(cast, { y: top, rotation: -1.1, duration: 0.42, ease: 'snap' }, cut);

  // the free places: they only appear when the paper is there to look at
  const f = s.html(`<div style="position:absolute;left:${FRAME.x}px;top:${FRAME.y}px;width:${FRAME.w}px;height:${FRAME.h}px;background:${col(field)};box-shadow:12px 14px 0 rgba(20,22,26,.17)"><div class="t-h2" style="position:absolute;left:56px;right:56px;bottom:52px;color:#fff">The next test<br>is on the channel</div></div>`);
  const c = s.html(`<div style="position:absolute;left:${ROUND.cx - ROUND.r}px;top:${ROUND.cy - ROUND.r}px;width:${ROUND.r * 2}px;height:${ROUND.r * 2}px"></div>`); sign(c, { size: ROUND.r * 2, ground: hotColor });
  const w = s.html(`<div class="t-h3" style="position:absolute;left:${ROUND.cx + ROUND.r + 44}px;top:${ROUND.cy - 66}px;width:600px">Tests with the<br>mistakes left in</div>`);
  if (foot) s.html(`<div class="src" style="left:${FRAME.x}px;right:auto;bottom:auto;top:1000px">${esc(foot)}</div>`);
  const go = t0 + 0.5; s.tl.set([f, c, w], { autoAlpha: 0 }, 0).set([f, c, w], { autoAlpha: 1 }, go).from(f, { y: -s.H, duration: 0.5, ease: 'enter' }, go).from(c, { scale: 0, duration: 0.4, ease: 'snap' }, go + 0.5).from(w, { x: 900, duration: 0.45, ease: 'enter' }, go + 0.62);
  s.sfx('paper-slide', go, { gain: -4 }); s.sfx('pop-low', go + 0.5, { gain: -4 });
  if (bed) { s.music(bed, 0, { gain, fade: 0.2 }); s.musicStop(s.dur - 0.9, { fade: 0.85 }); }
  return { done: cut + 0.42 };
}
