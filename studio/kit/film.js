// The small tools that every film needs: hard cuts inside a scene, colour chapters, quiet labels, big numbers, a source line.
//
//   import { G, film, stage, set, layer, say, NUM, span, range } from 'kit/film.js';
//   const GROUND = { open: 'sky', sum: 'paper' };                         // one flat colour a chapter
//   export default film({ theme: 'clay', ground: GROUND, scenes: {
//     open(s) {
//       const st = set(s, 0, 'and then');                                 // a 3D stage from the start of the scene until the words "and then"
//       const L  = layer(s, 'and then', null, 'paper');                   // a flat layer from there to the end, on its own colour
//       say(s, '44%', 120, 200, 't-num', 'forty-four', { parent: L, style: NUM(230), mode: 'pop' });
//     } } });
//
// A scene of twenty seconds should not be one picture. It is four or five pictures, and each of them is a set() or a layer().
import { text, reveal, source, col } from './index.js';
import { stage3d } from './stage3d.js';

export const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);

/** Flat set colours. Never a gradient. Ink on any of them is at least 9 to 1. */
export const G = { sky: '#c6dbf2', butter: '#ffd863', peach: '#f9d5be', mint: '#c4e2d1', sand: '#f5e3bd', lilac: '#ddd3f1', paper: '#f7f8f4', white: '#ffffff' };
const hex = c => G[c] || c, PALE = new Set(['paper', 'white', G.paper, G.white]);
/** What the smaller inks become on a colour, so that they stay readable. accent is for words: 3D objects keep the theme's own accent. */
const INKS = { '--ink-2': '#33413b', '--ink-3': '#51605a', '--line': 'rgba(27,36,33,.24)' };

/** Wrap the scenes of a film: ground says which colour each scene stands on. accent: a darker version of the accent, for words on colour. */
export const film = ({ theme, ground = {}, accent, scenes, transition = 'cut', ...rest }) => ({ theme, transition, ...rest, scenes: Object.fromEntries(Object.entries(scenes).map(([id, fn]) => [id, (s, ep) => {
  const g = ground[id]; if (g) { s.ground = hex(g); s.root.style.background = s.ground; Object.entries({ '--bg': s.ground, ...(!PALE.has(g) && { ...INKS, ...(accent && { '--accent': accent }) }) }).forEach(([k, v]) => s.root.style.setProperty(k, v)); }
  return fn(s, ep);
}])) });

/** From one moment to another, in scene seconds. a: 0 for the start, or a spoken phrase. b: a phrase, or nothing for the end. */
export const span = (s, a, b) => [a === 0 ? -1 : s.at(a), b == null ? 1e9 : s.at(b)];

/** A 3D stage that stands on the colour of the scene. Its labels are silent: the sound belongs to the things. bg: 'transparent' shows a drawing behind it. */
export const stage = (s, o = {}) => { const st = stage3d(s, { bg: s.ground || 'bg', ...o, ...(o.bg && { bg: hex(o.bg) }) }), label = st.label.bind(st); st.label = (p, w, at, q = {}) => label(p, w, at, { sfx: null, ...q }); return st; };
/** A 3D stage that exists only between two moments: a hard cut inside one scene. */
export const set = (s, a, b, o) => { const st = stage(s, o), f = st.frame.bind(st), [t0, t1] = span(s, a, b); let on = null; st.frame = t => { const q = t >= t0 - 1e-4 && t < t1 - 1e-4; if (q !== on) { on = q; st.el.style.visibility = q ? 'visible' : 'hidden'; } if (q) f(t); }; return st; };
/** The same for flat drawings. ground: give it a colour of its own. Add things to it with { parent: layer }. */
export const layer = (s, a, b, ground) => {
  const el = document.createElement('div'); el.style.cssText = 'position:absolute;inset:0'; if (ground) { const c = hex(ground); el.style.background = c; el.style.setProperty('--bg', c); if (PALE.has(ground)) ['--ink-2', '--ink-3', '--line', '--accent'].forEach(k => el.style.setProperty(k, getComputedStyle(document.getElementById('stage')).getPropertyValue(k))); else Object.entries(INKS).forEach(([k, v]) => el.style.setProperty(k, v)); }
  s.world.appendChild(el); const [t0, t1] = span(s, a, b); let on = null; s.onFrame(t => { const q = t >= t0 - 1e-4 && t < t1 - 1e-4; if (q !== on) { on = q; el.style.visibility = q ? 'visible' : 'hidden'; } }); return el;
};
/** Put words on the screen and bring them in, in one line. */
export const say = (s, html, x, y, cls, at, { mode = 'rise', sfx, dur, ...o } = {}) => { const el = text(s, html, { x, y, cls, ...o }); reveal(s, el, at, { mode, sfx, dur }); return el; };
/** A very large number in the theme's number face. */
export const NUM = (px, more = '') => `font:800 ${px}px/.92 var(--f-num);font-stretch:82%;letter-spacing:-.036em;${more}`;
/** The line under every chart of returns. */
export const PAST = 'Past results. They do not predict the future.';
export const past = (s, at = 0.4, also = '', o) => source(s, (also ? also + ' &nbsp;·&nbsp; ' : '') + PAST, at, o);
export { col };
