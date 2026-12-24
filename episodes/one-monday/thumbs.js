// Three thumbnails, three ideas: too much mail and five words; a button that you should not press yet; a butler who guards a secret with a sign that gives it away.
// The third keeps its old file name, thumb-right.jpg, because the gallery asks for it.
// The title says "4 office jobs, 200 tests", so the pictures say something else. Read them at 160 px wide.
import { lesson } from 'kit/lesson.js';
import * as W from './world.js';
const { C, O } = W, X = [0, 3000, 6000], place = (b, i, c) => { b.add(X[i] + 960, 540, { z: -50 }).mask(W.rect(-1400, -1000, 2800, 2000), { c }); return b.add(X[i], 0); };

export default lesson({ dots: 0, voiceLabel: false, board(b) {
  // ---- 1: you, up to the chin in mail, and the five words that you need
  const a = place(b, 0, C.desk), lo = C.deskLo;
  for (const [x, y, r, k] of [[1080, 190, -24, 1.05], [1800, 640, 20, 1.0]]) W.env(a, x, y, { r, k, lo });
  O.cast(a.add(1530, 1128, { k: 3.55 }), 'you', { mood: 'worry' }).look(-1, -9, 10, 0.01);
  for (const [x, y, r] of [[1790, 850, 14], [1360, 860, -11], [1580, 834, 3], [1900, 980, -9], [1330, 1030, 6], [1640, 1010, -5], [1840, 1110, 7]]) W.env(a, x, y, { r, k: 1.75, lo });
  a.write('5', { x: 80, y: 690, size: 860, w: 124, read: false }); a.write('WORDS', { x: 62, y: 1010, size: 262, w: 48, read: false });

  // ---- 2: the button is the last word of the sentence
  const s = place(b, 1, '#ffb9ae'), bt = s.add(800, 700); bt.add(0, 100).mask(W.rect(-700, -200, 1400, 460, 130), { c: '#d98b80' }); bt.solid(W.rect(-700, -190, 1400, 440, 130), 20, { fill: '#154a99' }); bt.add().solid(W.rect(-700, -270, 1400, 420, 130), 20, { fill: '#2f78e6' }); bt.write('Send', { x: -600, y: 60, size: 400, w: 64, pen: 'white', read: false });
  s.write("DON'T PRESS", { x: 78, y: 320, size: 282, w: 52, read: false });
  W.arm(s.add(1735, 985, { k: 2.35, r: -52 }), { lo: '#d98b80', len: 900 });

  // ---- 3: he guards the secret, and is very proud of the sign
  const l = place(b, 2, C.rose), dr = l.add(1270, 540); dr.add(34, 0).mask(W.rect(-560, -470, 1120, 1300), { c: C.roseLo }); dr.solid(W.rect(-560, -470, 1120, 1300, 10), 20, { fill: '#c98d55' }).pen('M-470,470 L-470,340 L470,340 L470,470', 10, { c: '#9c6737' });
  const sg = dr.add(-6, -40, { r: -4 }); sg.pen('M-330,-250 L0,-400 L330,-250', 14).dot(0, -404, 22); sg.add(18, 26).mask(W.rect(-560, -258, 1120, 540, 16), { c: '#9c6737' }); sg.solid(W.rect(-560, -258, 1120, 540, 16), 20, { fill: '#fffdf6' }); sg.write('SECRET', { x: 0, y: 14, size: 262, align: 'center', w: 52, read: false }); sg.write('IN HERE', { x: 0, y: 236, size: 214, align: 'center', w: 42, pen: 'red', read: false });
  const he = W.butler(l.add(338, 1960, { k: 2.8 })), fill = (g, d) => { g.add().mask(d, { c: '#e6effc' }); g.kids.unshift(g.kids.pop()); }; he.top.kids.pop(); he.arm.only(1e9); he.top.add().pen('M44,-186 C78,-132 104,-150 128,-196', 17, { c: 'blue', taper: [0, 0] }).solid(W.disc(134, -210, 19), 11, { c: 'blue', fill: '#ffffff' }); fill(he.top, 'M-52,0 C-64,-90 -66,-170 -34,-206 C-10,-222 22,-222 42,-206 C70,-170 66,-90 54,0 C70,50 84,84 96,120 L40,60 L0,20 L-40,60 L-94,120 C-82,84 -66,50 -52,0 Z'); fill(he.head, 'M-46,-70 C-50,-130 50,-130 48,-70 C50,-10 28,6 0,6 C-28,6 -46,-10 -46,-70 Z');
}, scenes: { 'thumb-words': (s, L) => { L.start(960, 540, 1); }, 'thumb-send': (s, L) => { L.start(3960, 540, 1); }, 'thumb-right': (s, L) => { L.start(6960, 540, 1); } } });
