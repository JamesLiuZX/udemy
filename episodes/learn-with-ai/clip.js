// The kitchen table upright, for the vertical clips that go with the film: plates, captions and a few papers that all of them use. The world itself is world.js.
import { screens } from 'kit';
import { captions } from 'kit/captions.js';
import { kitchen, div, come } from './world.js';

/** The honest plate, in the size that a phone needs. Keep the extra words short while "Computer voice" stands beside it (the first eight and a half seconds). */
export const plate = (s, kind, more, o) => { const e = screens.label(s, kind, more, o); e.style.cssText += ';top:112px;left:40px;height:60px;font-size:32px;border-radius:14px'; return e; };
/** A clip on the kitchen table: 1080 x 1920, captions under the picture, the voice named at the start. Pictures live between y 196 and 1340. */
export const upright = ({ scenes, ...rest }) => kitchen({
  format: '9:16', voiceLabel: { y: 112, at: 0, dur: 8.6 },
  overlay: ep => { const c = captions(ep, { y: 1392, size: 80, max: 4, chars: 19 }); c.el.style.fontFamily = "'Schibsted Grotesk'"; c.el.style.fontWeight = 760; },
  ...rest, scenes });
/** A round paper chip with a sign or a number on it; x, y: its middle. */
export function chip(s, parent, text, x, y, at, { size = 66, color = '#16244a', z = 5, sfx = 'tick', gain = -3, rate = 1 } = {}) {
  const e = div(`position:absolute;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;background:#fdfdfb;box-shadow:1px 2px 2px rgba(10,16,44,.35),3px 5px 8px rgba(10,16,44,.32);display:grid;place-content:center;font:400 ${size * 0.62}px/1 'Young Serif';letter-spacing:-.03em;color:${color};font-feature-settings:'lnum';z-index:${z}`, parent, '', text);
  e._x = x; e._y = y; e._r = 0; if (at !== undefined) { come(s, e, at, { from: 'pop', sfx: null }); if (sfx) s.sfx(sfx, s.at(at), { gain, rate }); } return e;
}
