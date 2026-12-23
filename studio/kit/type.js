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
