// Colours of the set. Everything painted takes a theme token, so every look restyles it. Stuff that has its own colour (brass, wood, paper)
// keeps it, unless a theme sets --brass, --wood and so on.
import * as THREE from 'three';
import { col, rgb } from '../core.js';

const STUFF = {
  brass: '#c9a13b', steel: '#b7bbc1', wood: '#cf9f63', paper: '#f4f1ea', white: '#f0ede6', dark: '#24272d', sand: '#d9cbb0', silver: '#d0d0cc', rubber: '#33363c'
},
  seen = new Map();
/** Token, stuff or literal to a new THREE.Color. */
export function tone(c) {
  if (c?.isColor) return c.clone();
  const st = document.getElementById('stage'), css = STUFF[c] ? getComputedStyle(st).getPropertyValue('--' + c).trim() || STUFF[c] : col(c),
    key = css + (st.dataset.theme || '');
  if (!seen.has(key)) seen.set(key, new THREE.Color(rgb(css))); return seen.get(key).clone();
}
/** Darker (k below 0) or lighter (k above 0), 0 to 1. */
export const shade = (c, k) => tone(c).lerp(new THREE.Color(k < 0 ? 0 : 1, k < 0 ? 0 : 1, k < 0 ? 0 : 1), Math.abs(k));
export const mix = (a, b, k) => tone(a).lerp(tone(b), k);
/** Black or white, whichever reads better on this colour. */
export const over = c => { const q = tone(c); return q.r * 0.2126 + q.g * 0.7152 + q.b * 0.0722 > 0.22 ? '#17191d' : '#ffffff'; };
export const css = c => '#' + tone(c).getHexString();
/** The same colour for HTML and SVG: tokens stay tokens. */
export const hue = c => (STUFF[c] ? css(c) : col(c));
/** Contrast of two colours, 1 to 21. */
export const contrast = (a, b) => {
  const l = c => { const q = tone(c); return q.r * 0.2126 + q.g * 0.7152 + q.b * 0.0722 + 0.05; }, x = l(a), y = l(b); return x > y ? x / y : y / x;
};
