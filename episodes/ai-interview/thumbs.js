// Three thumbnails, three ideas. The title already says "90 or 36", so the pictures say something else. Read them at 160 px wide.
import { film } from 'kit/looks/riso.js';
import * as W from './world.js'; import * as P from './props.js';
const { A, fit, range } = W;

export default film({ bleed: 8, voiceLabel: false, scenes: {
  // 1 the strip that comes out of his mouth, and what it is worth
  'thumb-strip'(s, p) {
    p.shot(0, null, 'b', g => {
      const mouth = 1530 - 262 * 1.46, y = 430 + 160 * 1.46, q = W.piece(g.add(-90, y), "I'm passionate", { size: 126, h: 262, len: mouth + 90 + 130, torn: '', pad: 150 }); void q;
      const me = W.speaker(g, 1530, 430, 1.46, null); me.say(-9, 1, 0.01).lift(-9, -12);
      const m = g.add(392, 268, { r: -7 }); m.disc(20, 26, 300, 'k').disc(0, 0, 300, 'y'); m.text('36', { x: 0, y: 128, size: 366, align: 'center' });
    });
  },
  // 2 the eye peeps over the only thing it reads: his words. A question, because the film answers it for one maker only
  'thumb-eye'(s, p) {
    p.shot(0, null, 'y', g => {
      A.lens(g.add(1440, 500), { r: 580, light: false }).look(-9, -30, 26, 0.01);
      const c = g.add(1452, 800, { r: -8 }), d = 'M-700,-170 L-668,-100 L-700,-30 L-664,40 L-700,112 L-674,178 L900,170 L900,-184 Z'; c.add(14, 34).shape(d, 'k'); c.shape(d, 'w').line(d, 18, 'k', { join: 'miter' });
      c.inside(d, h => { h.text(W.DATA.answers.ordered.slice(0, 11), { x: -604, y: 52, size: 156, face: 'type' }); });
      const z = fit('Can it', 760); g.text('Can it\nsee\nyou?', { x: 56, y: 312, size: z, line: 0.98 });
    });
  },
  // 3 before you press it
  'thumb-start'(s, p) {
    p.shot(0, null, 'b', g => {
      P.button(g.add(1420, 640), { r: 400 }); P.hand(g.add(1420, 330, { k: 1.4, r: 9 }), { arm: 1400, sleeve: 'y' });
      g.text('Not\nyet.', { x: 64, y: 470, size: fit('Not', 800), ink: 'w', line: 0.9 });
    });
  },
} });
