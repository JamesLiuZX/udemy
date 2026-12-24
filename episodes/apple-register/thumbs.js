// Three thumbnails, three different ideas. The title already says "your name isn't on it", so the pictures say something else.
// One big object each, four words at most. Read them at 160 px wide: node studio/tools/stills.mjs episodes/apple-register --scenes thumbs.js --sheet
import { art } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';
import * as W from './world.js';
import * as M from './master.js';
import { portrait } from './act2.js';
import { moth } from './act4.js';

const { VAULT, PAPER } = W;
/** The middle of the share, seen through the window of the box: the apple and the name are as large as the window. */
const framed = () => { const I = W.BOX.in, c = A.certificate({ k: 2.4 }), z = 0.8, w = I.w, h = I.h; return art('thumbframed', w, h, g => { g.save(); g.beginPath(); g.rect(1.5, 1.5, w - 3, h - 3); g.clip(); g.translate(w / 2, 0); g.rotate(-0.045); g.drawImage(c.c, -c.w / 2 * z, 10 * z, c.w * z, c.h * z); g.restore(); const sh = (x0, y0, x1, y1, X, Y, a, b, al) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(20,44,34,${al})`); q.addColorStop(1, 'rgba(20,44,34,0)'); g.fillStyle = q; g.fillRect(X, Y, a, b); }; sh(0, 0, 0, 84, 0, 0, w, 84, 0.5); sh(0, 0, 70, 0, 0, 0, 70, h, 0.44); sh(w, 0, w - 34, 0, w - 34, 0, 34, h, 0.2); }, 2.6); };

export default { theme: 'ledger', transition: 'cut', scenes: {
  /** The share fills the frame. On its line stands a name you have never heard of. */
  async 'thumb-name'(s) {
    const [d] = await M.set(s, { x: 960, y: 540, zoom: 1, ground: 'desk', rules: 0 });
    const c = A.certificate({ k: 2.4 }), quiet = art('thumbcert', c.w, c.h, g => { g.drawImage(c.c, 0, 0, c.w, c.h); g.fillStyle = '#fafdf8'; g.fillRect(c.w / 2 - 230, 503, 460, 40); g.fillRect(c.w / 2 - 230, 690, 460, 110); }, 2.4);      // the small print would only peep out from under the strip
    d.add(quiet, { x: 742, y: 634, r: -4, k: 1.62, z: 1, lift: 26, thick: 6 });
    const w = 1800, h = 384, st = art('thumbname', w, h, g => { g.fillStyle = VAULT; g.fillRect(0, 0, w, h); A.typeOn(g, 'Cede & Co.', 66, 262, 282, { seed: 4, color: PAPER }); }, 1.4); d.add(st, { x: 960, y: 872, r: -4, z: 4, lift: 26, thick: 5 });
    const q = A.strip('WHO?', { size: 430, k: 1.3, color: 'red' }); d.add(q, { x: 1428, y: 268, r: 5, k: 0.95, z: 6, lift: 24, thick: 4 });
  },
  /** A gold frame with nobody in it. */
  async 'thumb-owner'(s) {
    const [d] = await M.set(s, { x: 960, y: 540, zoom: 1, ground: 'desk', rules: 120 });
    d.add(portrait('OWNER'), { x: 470, y: 545, r: -2, k: 1.14, z: 2, lift: 30, thick: 10 });
    d.add(A.strip('NOT', { size: 520, k: 1.3, color: 'ink' }), { x: 1372, y: 268, r: -2.5, z: 4, lift: 20, thick: 4 }); d.add(A.strip('YOU', { size: 520, k: 1.3, color: 'red', seed: 5 }), { x: 1392, y: 734, r: 2, z: 5, lift: 22, thick: 4 });
  },
  /** Two boxes with the same price. One has a share in it. */
  async 'thumb-boxes'(s) {
    const [d] = await M.set(s, { x: 960, y: 540, zoom: 1, ground: 'desk', rules: 120 });
    const c = [W.BOX.w / 2, W.BOX.in.y + W.BOX.in.h / 2 - 12], [a, b] = [486, 1434].map(x => d.add(W.boxBody(0, { k: 2.8 }), { x, y: 452, k: 1.4, z: 2, lift: 18 }));
    a.add(framed(), { x: W.BOX.in.x + W.BOX.in.w / 2, y: W.BOX.in.y + W.BOX.in.h / 2, z: 2 }); b.add(moth(), { x: c[0], y: c[1] - 10, k: 1.7, r: 14, z: 2, flat: false, lift: 14 });
    d.add(W.priceTag('SAME PRICE', { k: 2.8, size: 58 }), { x: 960, y: 896, r: -2, k: 3.3, z: 9, lift: 26, thick: 6 });
  },
} };
