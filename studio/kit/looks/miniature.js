// The miniature set: the rendered objects in studio/assets/sprites, standing where you say, with real interfaces on their screens.
//
//   import { mini } from 'kit/looks/miniature.js';
//   const p = await mini(s, 'phone-hand', { x: 960, y: 940, h: 820 });          // (x, y): the spot it stands on. h: its height, shadow not counted
//   const app = p.screen({ w: 390 });                                            // a page 390 px wide on the glass; the fingers stay in front of it
//   text(s, 'Your shares', { parent: app, x: 24, y: 64 });
//   const c = await mini(s, 'certificate', { x: 520, y: 900, w: 760 });
//   c.slot('name', { w: 640 }).textContent = 'Mrs A. Holder';                    // written on the paper, in its perspective
//   const b = await mini(s, 'box-open', { x: 1420, y: 900, h: 300 });
//   await b.put('token', 'inside', { h: 150 });                                  // stands in the box, its front wall hides the foot
//   s.tl.from(p.el, { y: 60, opacity: 0, duration: 0.6, ease: 'out' }, s.at('phone'));   // everything moves as one
//
// Every object was shot with the same lens, from the same height and under the same light (key from the upper left), so any of them can share a
// scene: give them sizes in one scale and add the ones at the back first. Names, slots and screens are listed in assets/sprites/index.json.
// New objects: studio/blender/kit.py.
import { place } from '../core.js';

let INDEX; const index = () => (INDEX ||= fetch('/studio/assets/sprites/index.json').then(r => r.json()));

/** The CSS transform that carries a w by h page onto four points: top left, top right, bottom right, bottom left. */
export function onto(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const p = x1 - x2, q = x3 - x2, u = x0 - x1 + x2 - x3, r = y1 - y2, t = y3 - y2, v = y0 - y1 + y2 - y3, D = p * t - q * r, g = (u * t - q * v) / D, k = (p * v - u * r) / D;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n => +n.toFixed(9)).join(',')})`;
}

/** An object from the library. Give h or w (of the object itself). Returns { el, W, H, meta, at(u, v), screen({ w, el }), slot(name, { w, el }), put(object, slot, { h }) }. */
export async function mini(s, name, { x = 960, y = 860, h, w, z, parent, float = 0, seed = 0 } = {}) {
  const meta = (await s.load(index()))[name]; if (!meta) { s.fail(`mini: "${name}" is not in studio/assets/sprites/index.json`); return; }
  const [ax, ay] = meta.anchor, [x0, y0, x1, y1] = meta.box, k = h ? h / ((y1 - y0) * meta.h) : w ? w / ((x1 - x0) * meta.w) : 1, W = meta.w * k, H = meta.h * k, el = document.createElement('div'), left = x - ax * W, top = y - ay * H;
  el.className = 'mini'; place(el, { x: left, y: top, w: W, h: H, z }); el.style.transformOrigin = `${ax * 100}% ${ay * 100}%`; el.style.isolation = 'isolate'; (parent || s.world).appendChild(el);
  const layer = (file, zi) => { const im = s.img('/studio/assets/sprites/' + file); im.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;z-index:${zi}`; el.appendChild(im); return im; }; layer(meta.file, 0); if (meta.over) layer(meta.over, 2);
  if (float) s.onFrame(t => { el.style.translate = `0 ${(Math.sin(t * 1.15 + seed) * float).toFixed(2)}px`; });
  const pin = (quad, ratio, { w: cw, el: node = document.createElement('div') }, style) => { const ch = cw / ratio; place(node, { x: 0, y: 0, w: cw, h: ch, z: 1 }); Object.assign(node.style, { transformOrigin: '0 0', transform: onto(cw, ch, quad.map(([a, b]) => [a * W, b * H])) }, style(cw)); el.appendChild(node); return node; };
  return {
    el, W, H, meta, at: (u, v) => [left + u * W, top + v * H],
    /** An interface on the blank screen, w px wide inside. The height follows from the shape of the glass. */
    screen: ({ w: cw = 390, el: node } = {}) => { if (!meta.screen) { s.fail(`mini: "${name}" has no screen`); return document.createElement('div'); } return pin(meta.screen, meta.screenRatio, { w: cw, el: node }, c => ({ overflow: 'hidden', background: '#fff', borderRadius: `${(meta.screenRadius || 0) * c}px` })); },
    /** Something printed or written in a named place: ink, so the paper stays visible under it. */
    slot: (key, { w: cw = 600, el: node } = {}) => { const q = meta.slots?.[key]; if (!q) { s.fail(`mini: "${name}" has no slot "${key}". Slots: ${Object.keys(meta.slots || {}).join(', ') || 'none'}`); return document.createElement('div'); } return pin(q, meta.slotRatios?.[key] || 4, { w: cw, el: node }, () => ({ mixBlendMode: 'multiply', display: 'flex', alignItems: 'center', justifyContent: 'center' })); },
    /** Another object inside this one, standing in the middle of a named place and behind whatever is in front of it: the near walls of an open box, the post of a door. dx and dy shift it, in px. */
    put: (other, key = 'inside', { dx = 0, dy = 0, ...o } = {}) => { const q = meta.slots?.[key]; if (!q) { s.fail(`mini: "${name}" has no slot "${key}"`); return; } const mid = i => q.reduce((a, p) => a + p[i], 0) / 4; return mini(s, other, { x: mid(0) * W + dx, y: mid(1) * H + dy, z: 1, ...o, parent: el }); },
  };
}
