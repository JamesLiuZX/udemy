// Type that moves with the voice.
import { SplitText } from 'gsap';
import { place, clamp, fmt, col } from './core.js';

const norm = w => w.toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/[^\p{L}\p{N}%$'.]/gu, '').replace(/^[.']+|[.']+$/g, '');

/** Put text on the frame. cls is a type class ('t-h1'), html may contain markup. Returns the element. */
export function text(s, html, { x, y, w, h, cls = 't-h1', color, align, parent, style = '', z, r, b } = {}) {
  const el = document.createElement('div'); el.className = cls; el.innerHTML = html; if (style) el.style.cssText = style;
  place(el, { x, y, w, h, r, b, z }); if (color) el.style.color = col(color); if (align) el.style.textAlign = align;
  (parent || s.world).appendChild(el); return el;
}

/** Bring something in. mode: rise (masked lines), words, chars, fade, pop, wipe, slide, blur, stretch. Returns the end time. */
export function reveal(s, target, at = 0, { mode = 'rise', stagger, dur, by, from = 'left', dist = 60, sfx, ease: ez } = {}) {
  const t = s.at(at), els = s.$$(target);
  if (!els.length) { s.fail(`reveal("${target}") matches nothing`); return t; }
  if (sfx) s.sfx(sfx, t + 0.02);
  const go = (list, vars, st, d, e) => { s.tl.from(list, { ...vars, duration: dur ?? d, stagger: stagger ?? st, ease: ez ?? e }, t); return t + (dur ?? d) + (stagger ?? st) * (list.length - 1); };
  switch (mode) {
    case 'rise': { const sp = new SplitText(els, { type: 'lines', mask: 'lines', linesClass: 'split-line' }); return go(sp.lines, { yPercent: 135 }, 0.09, 0.8, 'out'); }
    case 'words': { const sp = new SplitText(els, { type: 'words', mask: 'words', wordsClass: 'split-word' }); return go(sp.words, { yPercent: 135 }, 0.045, 0.65, 'out'); }
    case 'chars': { const sp = new SplitText(els, { type: 'words,chars' }); return go(sp.chars, { yPercent: 60, opacity: 0, rotation: 4 }, 0.018, 0.5, 'out'); }
    case 'fade': return go(els, { opacity: 0 }, 0.06, 0.5, 'none');
    case 'pop': return go(els, { scale: 0.72, opacity: 0 }, 0.07, 0.55, 'snap');
    case 'slide': { const v = { left: { x: -dist }, right: { x: dist }, up: { y: -dist }, down: { y: dist } }[from]; return go(els, { ...v, opacity: 0 }, 0.07, 0.7, 'out'); }
    case 'wipe': { const c = { left: 'inset(-10% 100% -10% -2%)', right: 'inset(-10% -2% -10% 100%)', up: 'inset(-2% -10% 100% -10%)', down: 'inset(100% -10% -2% -10%)' }[from];
      s.tl.fromTo(els, { clipPath: c }, { clipPath: 'inset(-10% -10% -10% -10%)', duration: dur ?? 0.8, stagger: stagger ?? 0.08, ease: ez ?? 'std' }, t); return t + 0.8; }
    case 'blur': return go(els, { opacity: 0, filter: 'blur(18px)', scale: 1.04 }, 0.06, 0.7, 'out');
    case 'stretch': s.tl.fromTo(els, { fontStretch: '62%', opacity: 0 }, { fontStretch: '100%', opacity: 1, duration: dur ?? 0.8, stagger: stagger ?? 0.05, ease: ez ?? 'out' }, t); return t + 0.8;
  }
  throw new Error('unknown reveal mode ' + mode);
}

/** Take something out. Faster than it came in. */
export function hide(s, target, at, { mode = 'fade', dur = 0.3, stagger = 0.02, dist = 40, to = 'up' } = {}) {
  const els = s.$$(target), t = s.at(at); if (!els.length) { s.fail(`hide("${target}") matches nothing`); return t; }
  const v = { fade: {}, slide: { up: { y: -dist }, down: { y: dist }, left: { x: -dist }, right: { x: dist } }[to], pop: { scale: 0.86 } }[mode];
  s.tl.to(els, { ...v, opacity: 0, duration: dur, stagger, ease: 'in' }, t); return t + dur;
}

/** Match the words of an element to the narration, starting at a phrase. Returns [[node, time]]. Unmatched words are interpolated. */
export function syncWords(s, nodes, from = 0, until) {
  const t0 = s.on(from) - 0.01, t1 = until === undefined ? s.dur : s.on(until, { edge: 'end' }), spoken = s.words.filter(w => w.s >= t0 && w.s <= t1);
  let k = 0; const times = nodes.map(n => {
    const w = norm(n.textContent); if (!w) return null;
    for (let j = k; j < Math.min(spoken.length, k + 7); j++) { const v = norm(spoken[j].w); if (v === w || (w.length > 3 && (v.startsWith(w) || w.startsWith(v)) && v.length > 3)) { k = j + 1; return spoken[j].s; } }
    return null;
  });
  const known = times.map((t, i) => [t, i]).filter(([t]) => t !== null);
  if (!known.length) { s.fail(`syncWords: none of "${nodes.map(n => n.textContent).join(' ').slice(0, 80)}" is spoken after "${from}"`); return nodes.map((n, i) => [n, t0 + i * 0.2]); }
  return nodes.map((n, i) => {
    if (times[i] !== null) return [n, times[i]];
    const a = known.filter(([, j]) => j < i).at(-1), b = known.find(([, j]) => j > i);
    return [n, a && b ? a[0] + (b[0] - a[0]) * (i - a[1]) / (b[1] - a[1]) : a ? a[0] + (i - a[1]) * 0.16 : b[0] - (b[1] - i) * 0.12];
  });
}

/** Words appear as they are spoken. mode: rise, pop, ink (dim to full, for quotes), type. */
export function speak(s, target, from = 0, { mode = 'rise', lead = 0.1, dim = 0.16, until, sfx } = {}) {
  const els = s.$$(target); if (!els.length) { s.fail(`speak("${target}") matches nothing`); return; }
  const sp = new SplitText(els, mode === 'rise' ? { type: 'words', mask: 'words', wordsClass: 'split-word' } : { type: 'words', wordsClass: 'split-word' });
  const pairs = syncWords(s, sp.words, from, until);
  for (const [n, t] of pairs) {
    const at = Math.max(0, t - lead);
    if (mode === 'rise') s.tl.from(n, { yPercent: 135, duration: 0.5 }, at);
    if (mode === 'pop') s.tl.from(n, { scale: 0.6, opacity: 0, duration: 0.34, ease: 'snap' }, at);
    if (mode === 'ink') s.tl.fromTo(n, { opacity: dim }, { opacity: 1, duration: 0.22, ease: 'none' }, at);
    if (mode === 'type') s.tl.set(n, { opacity: 1 }, at).set(n, { opacity: 0 }, 0);
    if (sfx) s.sfx(sfx, at);
  }
  return pairs;
}

/** A number that runs. to and from are numbers, format is a function. steps: counts up in jumps (reads better than a blur). */
export function counter(s, target, { from = 0, to, at = 0, dur = 1.4, format = fmt.int, ease = 'std', sfx = true } = {}) {
  const el = s.$(target), v = { v: from }, t = s.at(at); el.style.fontVariantNumeric = 'tabular-nums';
  s.tl.fromTo(v, { v: from }, { v: to, duration: dur, ease }, t);
  s.onFrame(() => { const x = format(v.v); if (el.textContent !== x) el.textContent = x; });
  if (sfx) { const n = Math.min(14, Math.round(dur * 12)); for (let i = 0; i < n; i++) s.sfx('data', t + dur * (1 - Math.pow(1 - i / n, 0.55)) * 0.92, { gain: -4 + 4 * (i / n) }); }
  return { v, to: (x, at2, d = 1.2, e = 'std') => s.tl.to(v, { v: x, duration: d, ease: e }, s.at(at2)) };
}

/** Rolling digit reels, for one number that matters. value is the final string, for example "$2,300". */
export function odometer(s, value, { x, y, cls = 't-mega t-num', at = 0, dur = 1.6, color, parent, turns = 1, align = 'left', from } = {}) {
  const el = document.createElement('div'); el.className = cls; el.style.whiteSpace = 'nowrap'; el.style.display = 'flex'; place(el, { x, y }); if (color) el.style.color = col(color);
  (parent || s.world).appendChild(el); const t = s.at(at), start = from !== undefined ? String(from).padStart(String(value).length, ' ') : null; let d = 0; const n = [...String(value)].filter(c => /\d/.test(c)).length;
  for (const [i, c] of [...String(value)].entries()) {
    const cell = document.createElement('span'); cell.style.cssText = 'display:inline-block;height:1em;line-height:1em;overflow:clip;overflow-clip-margin:0px;position:relative';
    if (!/\d/.test(c)) { cell.textContent = c; cell.style.overflow = 'visible'; el.appendChild(cell); s.tl.from(cell, { opacity: 0, duration: 0.3 }, t); continue; }
    const f = start && /\d/.test(start[i]) ? +start[i] : 0, total = turns * 10 + ((+c - f + 10) % 10), reel = document.createElement('span'); reel.style.display = 'block';
    for (let k = 0; k <= total; k++) { const b = document.createElement('span'); b.style.cssText = 'display:block;height:1em;line-height:1em'; b.textContent = (f + k) % 10; reel.appendChild(b); }
    cell.appendChild(reel); el.appendChild(cell);
    s.tl.fromTo(reel, { y: 0 }, { y: () => -reel.offsetHeight / (total + 1) * total, duration: dur * (0.72 + 0.28 * (d + 1) / n), ease: 'std' }, t); d++;
  }
  if (align === 'center') el.style.transform = 'translateX(-50%)';
  return el;
}

/** Cross out a word and put another in its place. */
export function swap(s, target, html, at, { dur = 0.5, sfx = 'swipe' } = {}) {
  const el = s.$(target), t = s.at(at); el.style.position = 'relative'; el.style.display = 'inline-block'; const old = document.createElement('span'); old.innerHTML = el.innerHTML; const nu = document.createElement('span'); nu.innerHTML = html;
  el.innerHTML = ''; old.style.cssText = 'display:inline-block'; nu.style.cssText = 'display:inline-block;position:absolute;left:0;top:0;white-space:nowrap'; el.append(old, nu); el.style.clipPath = 'inset(-6% -300% -6% -2%)';
  s.tl.to(old, { yPercent: -112, duration: dur, ease: 'inout' }, t).fromTo(nu, { yPercent: 112 }, { yPercent: 0, duration: dur, ease: 'inout' }, t + 0.04); if (sfx) s.sfx(sfx, t + dur * 0.5); return nu;
}

/** Small credit line for a number or a picture: every claim on screen says where it came from. */
/** plate: a colour behind the line, for when a drawing or a 3D object passes under it (true: the colour of the scene). */
export function source(s, html, at = 0.4, { until, x = 64, y, r, plate } = {}) {
  const el = document.createElement('div'); el.className = 'src'; el.innerHTML = html; if (r !== undefined) { el.style.left = 'auto'; el.style.right = px2(r); } else el.style.left = px2(x); if (y !== undefined) { el.style.top = px2(y); el.style.bottom = 'auto'; }
  if (plate) { el.style.background = plate === true ? 'var(--bg)' : plate; el.style.padding = '7px 16px 8px'; el.style.marginLeft = el.style.marginRight = '-16px'; }
  s.hud.appendChild(el); s.tl.from(el, { opacity: 0, x: -14, duration: 0.5 }, s.at(at)); if (until !== undefined) s.tl.to(el, { opacity: 0, duration: 0.25 }, s.at(until)); return el;
}
const px2 = v => (typeof v === 'number' ? v + 'px' : v);

// the longest run of words that both versions share
const shared = (a, b) => {
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1)), out = [];
  for (let i = a.length; i--;) for (let j = b.length; j--;) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < a.length && j < b.length;) a[i] === b[j] ? out.push([i++, j++]) : L[i + 1][j] >= L[i][j + 1] ? i++ : j++;
  return out;
};
/**
 * A text that edits itself: the weak words are struck out and vanish, the words worth keeping travel to their new places, the new ones arrive.
 *   const e = editText(s, 'I just wanted to quickly check ...', 'Can you confirm ...', '#edit', { x: 200, y: 300, w: 1500, cls: 't-h2' });
 * Returns { el, end }. A word can carry markup if it has no blank in it: '<b>Friday</b>'. Lines: write a lone \n between two words.
 * If fewer than a fifth of the words survive it fails: words would fly everywhere. Show the two versions side by side then.
 */
export function editText(s, before, after, at, { x, y, w, h, cls = 't-h2', parent, style = '', el, cut = 'bad', fresh = 'good', ink = 'ink', hold = 1, dur = 0.7, sfx = true } = {}) {
  const box = el || text(s, '', { x, y, w, h: h ?? 10, cls, parent, style }), t0 = s.at(at), swap = t0 + hold, words = q => q.trim().split(/[ \t]+/), A = words(before), B = words(after), same = shared(A, B);
  if (same.filter(([i]) => A[i] !== '\n').length < 0.2 * Math.min(A.length, B.length)) s.fail(`editText: only ${same.length} of ${A.length} words survive. Show both versions side by side`);
  const lay = list => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;right:0'; box.append(d); return list.map(q => { if (q === '\n') { const br = document.createElement('br'); d.append(br); return br; } const e = document.createElement('span'); e.style.cssText = 'display:inline-block;white-space:pre'; e.innerHTML = q; d.append(e, ' '); return e; }); };
  const from = new Map(same.map(([i, j]) => [j, i])), stay = new Set(same.map(q => q[0])), a = lay(A), b = lay(B), real = e => e.tagName !== 'BR'; let k = 0, last = swap + dur;
  a.forEach((e, i) => { if (!real(e)) return; if (stay.has(i)) return s.tl.set(e, { autoAlpha: 0 }, swap); const q = t0 + k++ * 0.03; s.tl.to(e, { color: col(cut), textDecorationLine: 'line-through', textDecorationThickness: '0.09em', duration: 0.01 }, q).to(e, { autoAlpha: 0, duration: 0.2, ease: 'none' }, swap - 0.1); }); k = 0;
  b.forEach((e, j) => { if (!real(e)) return;
    if (!from.has(j)) { const q = swap + dur * 0.7 + k++ * 0.03; last = Math.max(last, q + 0.22); return s.tl.fromTo(e, { autoAlpha: 0, color: col(fresh) }, { autoAlpha: 1, duration: 0.22, ease: 'none' }, q).to(e, { color: col(ink), duration: 0.5 }, swap + dur + 1.1); }
    const o = a[from.get(j)]; s.tl.fromTo(e, { x: o.offsetLeft - e.offsetLeft, y: o.offsetTop - e.offsetTop, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, swap).to(e, { x: 0, y: 0, duration: dur, ease: 'power3.inOut' }, swap + 0.02); });
  if (sfx) { s.sfx('pencil', t0, { gain: -4 }); s.sfx('swipe', swap + dur * 0.4, { gain: -6 }); } return { el: box, end: last };
}
