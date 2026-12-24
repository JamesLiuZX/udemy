// What every vertical clip needs (9:16, 1080 by 1920): the plate at the top, a slip of paper with large words, and the way it arrives.
// Zones and sizes: .claude/skills/make-clip. Patterns: episodes/short-eight-mistakes/scenes.js (its own helpers), episodes/short-sunday/scenes.js (these).
//
//   import { lesson } from 'kit/lesson.js'; import { CLIP, plate, slip, small, come, tiles } from 'kit/clip.js';
//   export default { ...lesson({ board, scenes }), ...CLIP };
import { captions } from './captions.js';

const UI = "'Schibsted Grotesk'";
/** The settings of a clip: format, captions, and the place of "Computer voice". Spread it into export default, after lesson(). */
export const CLIP = { format: '9:16', overlay: ep => captions(ep, { y: 1392, size: 84, max: 4 }), voiceLabel: { y: 112 } };

/** The plate that says what is shown, big enough for a phone. kind and more as in L.label; keep more short while "Computer voice" stands beside it (the first 8.5 s). */
export const plate = (L, kind, more, o) => { const e = L.label(kind, more, o); e.style.cssText += ';top:112px;left:50px;height:60px;font-size:34px;border-radius:14px'; return e; };
/** A small line above the large words of a slip: small(52, 'The page:'). */
export const small = (px, t, css = '') => `<div style="font-size:${px}px;font-weight:450;line-height:1.3;letter-spacing:0;${css}">${t}</div>`;
/** A slip of paper with large words. x, y, w in stage pixels; it grows with its text unless h is given. Do not tilt one that carries marks. */
export const slip = (s, x, y, w, html, { size = 84, r = 0, h, fill = '#fff', z = 6, css = '' } = {}) => s.html(`<div class="win" style="position:absolute;z-index:${z};left:${x}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ''}box-sizing:border-box;background:${fill};padding:36px 46px 44px;font:560 ${size}px/1.16 ${UI};letter-spacing:-.012em;color:#17191e;transform:rotate(${r}deg);${css}"><div>${html}</div></div>`);
/** It arrives: hidden before, then slides in from where it came. from as in gsap ({ y: 900 } is from below). */
export const come = (s, e, at, from = { y: 900 }, sfx = 'paper-slide', dur = 0.36) => { s.tl.set(e, { autoAlpha: 0 }, 0).set(e, { autoAlpha: 1 }, at).from(e, { ...from, duration: dur, ease: 'out' }, at); if (sfx) s.sfx(sfx, at + 0.06, { gain: -4 }); return e; };
/** n small things in a grid that is w wide: tiles(s, 40, { x, y, w, per: 8 }) gives { all, in(at), paint(from, to, colour, at, dur), h }. head draws a coloured band on top of each, like a calendar page. */
export const tiles = (s, n, { x = 60, y = 700, w = 960, per = 8, gap = 16, ratio = 1.12, head = true, line = 5 } = {}) => {
  const cw = (w - gap * (per - 1)) / per, ch = cw * ratio, all = Array.from({ length: n }, (_, i) => s.html(`<div style="position:absolute;left:${x + (i % per) * (cw + gap)}px;top:${y + Math.floor(i / per) * (ch + gap)}px;width:${cw}px;height:${ch}px;box-sizing:border-box;border:${line}px solid #17191e;border-radius:9px;background:#fff;overflow:hidden">${head ? `<i style="position:absolute;left:0;right:0;top:0;height:26%;background:#17191e"></i>` : ''}</div>`));
  return { all, h: Math.ceil(n / per) * (ch + gap) - gap,
    in(at, dur = 0.5) { all.forEach((e, i) => { const t = at + dur * i / n; s.tl.set(e, { autoAlpha: 0 }, 0).set(e, { autoAlpha: 1 }, t).from(e, { scale: 0, duration: 0.14, ease: 'out' }, t); }); return this; },
    paint(from, to, c, at, dur = 0.5) { for (let i = from; i < to; i++) s.tl.set(all[i], { background: c }, at + dur * (i - from) / Math.max(1, to - from)); return this; } };
};
