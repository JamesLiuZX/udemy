// Software on screen that is honest and readable: what is this, where are we, what is being pressed, how long did it really take.
// The numbers come from docs/research-2026-12/10 (recorders measured from their own code, and our own test frames).
//
//   import { screens, win, recording } from 'kit';
//   const app = await recording(s, '/episodes/x/assets/rec/n8n', { ...screens.WINDOW });
//   screens.label(s, 'real', 'n8n 3.7.5, December 2026. Made-up data');     // every scene with a screen carries one label
//   screens.cam(s, app, app.rect('total'), 'the total', { zoom: 1.8 });      // never shows the empty space beside the window
//   screens.out(s, 'and that');                                              // back to the whole window
//   screens.lift(s, app, 'total', 'look', { until: 'so' });                  // the screen dims, a sharp enlarged copy floats forward
//   screens.keys(s, 'Ctrl Enter', 'press', { label: 'run it' });   screens.wait(s, 'press', 16);   screens.step(s, 2, 4, 'Paste');
//   const t = screens.terminal(s, frames, 'it starts', { cuts: [[1.3, 7, 0.5]] });     // a real session, replayed
//
// Rules: the camera stands still while something is typed or streams, moves at most twice in a shot, leaves 1.1 s before a click and rests
// at least 2.5 s. Text that must be read is 42 px after the zoom, 28 px at the very least. A wait that is cut is named on the label.
import { box, clamp } from './core.js';
import { win } from './ui.js';

const UI = "'Schibsted Grotesk'";
const el = (css, html = '', parent, cls = '') => { const e = document.createElement('div'); if (css) e.style.cssText = css; if (cls) e.className = cls; e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const show = (e, on) => { const v = on ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; };

/** A move that starts fast, settles slowly and never overshoots. t90: seconds until nine tenths are done. */
export const settle = (t90 = 0.45) => { const w = 3.89 / t90, d = 7.6 / w, f = u => 1 - (1 + u) * Math.exp(-u); return { dur: d, ease: p => f(w * p * d) / f(w * d), at: t => (t <= 0 ? 0 : f(w * t)) }; };

export const KINDS = { real: ['Real screen', '#1f7a4d'], answer: ['Real answer, recreated window', '#b06f00'], teaching: ['Recreated for teaching', '#5b5f66'], money: ['Made-up account', '#a02c2c'], count: ['Our own count', '#1d62c9'] };

/** The styles of the plates, once per scene. Asked of the page and not of a memory: a scene that is drawn again starts with an empty root. */
export function plates(s) {
  if (s.root.querySelector('style[data-plates]')) return;
  s.css(`.llabel{position:absolute;left:56px;top:14px;height:46px;display:flex;align-items:center;gap:14px;padding:0 20px 0 16px;border-radius:12px;background:#fff;color:#16171a;box-shadow:0 0 0 2px rgba(20,22,26,.16);font:500 28px/1 ${UI};font-variation-settings:normal;letter-spacing:0;z-index:75;white-space:nowrap}
.llabel i{width:16px;height:16px;border-radius:50%}.llabel b{font-weight:700}
.llabel.lstep{left:auto;right:56px}
.lkeys{position:absolute;display:flex;gap:16px;align-items:center;transform:translateX(-50%);z-index:62;font-variation-settings:normal}
.lkeys .cap{min-width:104px;height:104px;padding:0 30px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:20px;background:#fff;color:#16171a;font:650 50px/1 ${UI};box-shadow:0 0 0 3px #17191e,0 8px 0 #17191e}
.lkeys .say{font:600 42px/1 ${UI};color:#fff;background:#17191e;border-radius:16px;padding:22px 28px;margin-left:12px}
.lwait{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:26px;background:#fff;color:#17191e;border-radius:22px;padding:20px 38px 20px 24px;box-shadow:0 0 0 3px #17191e;z-index:61;font-variation-settings:normal}
.lwait svg{width:110px;height:110px}.lwait circle{fill:none;stroke:#17191e;stroke-width:7}.lwait path{fill:var(--wait,#1d62c9)}.lwait b{font:700 84px/1 ${UI};min-width:190px;font-variant-numeric:tabular-nums}`).dataset.plates = '';
}

/** What this screen is: 'real' | 'answer' | 'teaching' | 'money', or 'count' for bars and boxes that show our own results, plus product, plan, date. On the fixed layer, so that no zoom can hide it. */
export function label(s, kind, more = '', { at = 0, until } = {}) {
  plates(s); if (!KINDS[kind]) s.fail(`label: no kind "${kind}"`); const [word, c] = KINDS[kind] ?? KINDS.teaching, a = s.at(at), b = until === undefined ? Infinity : s.at(until);
  const e = el('', `<i style="background:${c}"></i><b>${word}</b>${more ? `<span>${more}</span>` : ''}`, s.hud, 'llabel'); s.onFrame(t => show(e, t >= a && t < b)); return e;
}

/** Where are we: "Step 2 of 4 Paste". Top right, changes on the cut. */
export function step(s, k, of, name, { at = 0, until } = {}) {
  plates(s); const a = s.at(at), b = until === undefined ? Infinity : s.at(until), e = el('', `<b>Step ${k} of ${of}</b><span>${name}</span>`, s.hud, 'llabel lstep'); s.onFrame(t => show(e, t >= a && t < b)); return e;
}

/** A shortcut, pressed at `at`. The caps go down together. Never Mac and Windows keys at once. */
export function keys(s, combo, at, { x = s.W / 2, y = 800, hold = 1.3, label: say = '', sfx = 'key-enter' } = {}) {
  plates(s); const t = s.at(at), row = el(`left:${x}px;top:${y}px`, '', s.hud, 'lkeys'), caps = combo.split(' ').map(c => el('', c, row, 'cap')); if (say) el('', say, row, 'say');
  const first = t - 0.28 - 0.065 * (caps.length - 1), out = t + hold; if (sfx) s.sfx(sfx, t);
  s.onFrame(u => { show(row, u >= first && u < out + 0.15); row.style.opacity = 1 - clamp((u - out) / 0.15);
    caps.forEach((e, i) => { const up = 1 - (1 - clamp((u - first - i * 0.065) / 0.18)) ** 3, d = u - t, down = d < -0.08 || d > 0.3 ? 0 : d < 0 ? 1 + d / 0.08 : d < 0.08 ? 1 : 1 - (d - 0.08) / 0.22; e.style.opacity = up; e.style.transform = `translateY(${(1 - up) * 26 + down * 8}px)`; }); }); return row;
}

/** Waiting, honestly: the clock runs to the real number in 0.6 s. Returns the time at which the result may appear. */
export function wait(s, at, real, { unit = 's', x = s.W / 2, y = 470, hold = 0.9, dur = 0.6 } = {}) {
  plates(s); const t = s.at(at), e = el(`left:${x}px;top:${y}px`, `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><path/></svg><b></b>`, s.hud, 'lwait'), p = e.querySelector('path'), b = e.querySelector('b'); s.sfx('tick', t + dur, { gain: -6 });
  s.onFrame(u => { const on = u >= t - 0.15 && u < t + dur + hold; show(e, on); if (!on) return; const q = clamp((u - t) / dur), a = q * 2 * Math.PI * 0.9999; b.textContent = `${Math.round(q * real)} ${unit}`; p.setAttribute('d', `M50,50 L50,8 A42,42 0 ${a > Math.PI ? 1 : 0} 1 ${50 + 42 * Math.sin(a)},${50 - 42 * Math.cos(a)} Z`); }); return t + dur;
}

/** Camera on a part of a window, but never past the window's edge. frame: what win(), chat() or recording() returned, or a box. */
export function cam(s, frame, target, at, { zoom, t90 = 0.45, textPx, max = 3 } = {}) {
  const v = frame.el || frame.frame ? box(s, frame.el || frame.frame.el) : frame, r = target.w !== undefined && !(target instanceof Element) ? { ...target, cx: target.x + target.w / 2, cy: target.y + target.h / 2 } : box(s, target);
  const z = zoom ?? (textPx ? clamp(42 / textPx, 1.5, max) : 1.8), hw = s.W / 2 / z, hh = s.H / 2 / z, fit = (q, lo, hi) => (lo > hi ? (lo + hi) / 2 : clamp(q, lo, hi)), c = settle(t90);
  const to = { x: fit(r.cx, v.x + hw, v.x + v.w - hw), y: fit(r.cy, v.y + hh, v.y + v.h - hh), zoom: z }; s.camTo(to, at, c.dur, c.ease); return to;
}
/** Back to the whole frame. */
export const out = (s, at, { t90 = 0.45 } = {}) => { const c = settle(t90); s.camTo({ x: s.W / 2, y: s.H / 2, zoom: 1, rot: 0 }, at, c.dur, c.ease); };

/** Lift a part out of a recording: the whole screen stays, dimmed, and a sharp enlarged copy floats forward. name: a step with a rectangle. */
export function lift(s, app, name, at, { scale = 2.2, until, pad = 14, dim = 0.5, sfx = 'whoosh-soft' } = {}) {
  const t0 = s.at(at), t1 = until === undefined ? Infinity : s.at(until), r = app.rect(name), c = settle(0.45), fr = app.frame.el, k = parseFloat(fr.style.width) / app.meta.w, b = { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 }, left = parseFloat(fr.style.left), top = parseFloat(fr.style.top) + (app.frame.bar ? 66 : 0);
  const veil = el('position:absolute;inset:0;background:#101114;opacity:0;z-index:40', '', s.hud), card = el(`position:absolute;left:0;top:0;width:${b.w}px;height:${b.h}px;z-index:41;transform-origin:0 0;overflow:hidden;border-radius:${24 / scale}px;box-shadow:0 24px 70px rgba(16,17,20,.38),0 0 0 1px rgba(16,17,20,.12);visibility:hidden`, '', s.hud);
  const states = [...fr.querySelectorAll('img')], pic = card.appendChild(new Image()); pic.style.cssText = `position:absolute;left:${left - b.x}px;top:${top - b.y}px;width:${app.meta.w * k}px;height:${app.meta.h * k}px`;
  const to = { x: (s.W - b.w * scale) / 2, y: (s.H - 150 - b.h * scale) / 2 + 40 }; if (sfx) s.sfx(sfx, t0 + 0.15, { gain: -8 });
  s.onFrame(t => { const p = c.at(t - t0) * (1 - c.at(t - t1)), now = states.find(i => i.style.visibility === 'visible'); if (now && pic.src !== now.src) pic.src = now.src;
    veil.style.opacity = dim * p; show(card, p > 0.01); card.style.boxShadow = `0 24px 70px rgba(16,17,20,${0.38 * p}),0 0 0 1px rgba(16,17,20,${0.12 * p})`; card.style.transform = `translate(${b.x + (to.x - b.x) * p}px,${b.y + (to.y - b.y) * p}px) scale(${1 + (scale - 1) * p})`; });
  return card;
}

/** Replay a real terminal session. frames: [{ t, html }] from studio/tools/terminal.py and snap.mjs. cuts: [[from, to, seconds in the film]] shorten long waits. */
export function terminal(s, frames, at, { x = 160, y = 72, w = 1600, h = 858, size = 40, title = 'Terminal', cuts = [] } = {}) {
  const f = win(s, { x, y, w, h, title, cls: 'term' }), t0 = s.at(at), film = real => real - cuts.reduce((a, [p, q, len]) => a + (real >= q ? q - p - len : real > p ? (real - p) * (1 - len / (q - p)) : 0), 0);
  const pages = frames.map(q => { const e = el('position:absolute;left:34px;top:26px;visibility:hidden', q.html.slice(q.html.indexOf('<pre>'), q.html.lastIndexOf('</pre>') + 6), f.body); e.querySelectorAll('pre,pre>div').forEach(n => Object.assign(n.style, { margin: 0, background: 'none', color: '#e6e7e4', font: `500 ${size}px/1.32 'IBM Plex Mono'` })); return e; });
  const ts = frames.map(q => t0 + film(q.t)); let on = -1;
  s.onFrame(t => { let n = -1; while (n + 1 < ts.length && ts[n + 1] <= t) n++; if (n === on) return; if (pages[on]) pages[on].style.visibility = 'hidden'; if (pages[n]) pages[n].style.visibility = 'visible'; on = n; });
  return { ...f, film: real => t0 + film(real), end: ts.at(-1) };
}

export const screens = {
  WINDOW: { x: 195, y: 72, w: 1530 }, zoom: { base: 1.8, small: 2.2, panel: 1.5, max: 3 }, lead: 1.1, rest: 2.5,
  type: n => Math.min(2.2, Math.max(0.6, n / 18)), read: (words, stream = 0) => Math.max(1.5, 0.35 * words + 0.5 - stream),
  label, step, keys, wait, cam, out, lift, terminal,
};
