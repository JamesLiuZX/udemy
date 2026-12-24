// The upright figure of the article, for LinkedIn: two chests of drawers, one for each index, with the same ten names on them in the same order.
// Names and totals only, from the MSCI World and MSCI USA index fact sheets of 30 November 2026. Never print a weight beside a name: MSCI has to be asked first (notes.md).
import { text, svg, col } from 'kit';
import { film, stage, NUM, G } from 'kit/film.js';
import { PROPS, write } from 'kit/stage3d/props.js';
import { Build, prism, rrect, rbox, cyl, lathe, up } from 'kit/stage3d/geo.js';
import { tone, shade } from 'kit/stage3d/colour.js';

const NAMES = ['Apple', 'Nvidia', 'Microsoft', 'Amazon', 'Alphabet A', 'Broadcom', 'Meta', 'Alphabet C', 'Tesla', 'Eli Lilly'];
const W = 4.2, D = 2.0, ROW = 0.62, LEGS = 0.2, BODY = NAMES.length * ROW + 0.14, TALL = LEGS + BODY + 0.13;

/** The chest of props.js, one drawer wide, all drawers shut, with a white name plate on each. Origin: middle of the lower front edge. One name is 0.43 high (the em). */
PROPS.namechest = (P, { names, paint }) => {
  const cw = W - 0.16, Y = r => LEGS + 0.07 + (names.length - 0.5 - r) * ROW, B = new Build(), K = new Build(), N = new Build(), pw = 3.02, ph = 0.46;
  B.add(up(prism(rrect(W, BODY, 0.05), D, { holes: names.map((_, r) => rrect(cw - 0.08, ROW - 0.07, 0.02, 0, Y(r) - LEGS - BODY / 2)), b: [0.02, 0.03], nb: 3 }), { pos: [0, LEGS + BODY / 2, -D] }), 0, 'paint');
  B.add(up(prism(rrect(W - 0.1, BODY - 0.1, 0.03), 0.05, { b: 0 }), { pos: [0, LEGS + BODY / 2, -D] }), 2, 'paint').add(rbox(W + 0.24, 0.13, D + 0.24, 0.05, 4), 0, 'paint', { pos: [0, LEGS + BODY, -D / 2 + 0.03] });
  for (const x of [-1, 1]) for (const z of [-0.2, -D + 0.2]) B.add(cyl(0.10, LEGS + 0.02, { r2: 0.15, b: 0.02 }), 3, 'paint', { pos: [x * (W / 2 - 0.3), 0, z] });
  names.forEach((name, r) => {
    B.add(up(prism(rrect(cw - 0.1, ROW - 0.09, 0.05), 0.11, { b: [0.01, 0.04], nb: 4 }), { pos: [0, Y(r), 0] }), 0, 'paint');
    for (const k of [-0.44, 0.44]) K.add(lathe([[0, 0], [0.045, 0], [0.045, 0.06], [0.095, 0.10, 0.02], [0.095, 0.15, 0.03], [0, 0.17]], { seg: 28 }), 0, 'metal', { pos: [k * cw, Y(r), 0.10], rot: [90, 0, 0] });
    N.add(up(prism(rrect(pw, ph, 0.04), 0.035, { b: [0, 0.012] }), { pos: [0, Y(r), 0.105] }), 0, 'paper');
    P.decal(pw * 0.97, ph * 0.98, (x, w, h) => write(x, name, w / 2, h * 0.455, 0.43 * 420, { weight: 700, fam: '--f-body' }), { ink: '#1b2421', pos: [0, Y(r), 0.143], rot: [90, 0, 0], res: 420 });
  });
  P.mesh(B, { color: paint, tones: c => [c, tone('#f0dcb8'), shade(c, -0.5), shade(c, -0.25)] }); P.mesh(K, { color: 'brass' }); P.mesh(N, { color: '#fbfaf4' });
};

const face = (w, wide, px, lh = 1.14, ls = -0.004) => `font:${w} ${px}px/${lh} var(--f-num);font-stretch:${wide}%;letter-spacing:${ls}em;white-space:nowrap;`;
const put = (s, t, x, y, style, o = {}) => text(s, t, { x, y, cls: '', style, ...o });
const word = (s, t, x, mid, px, o = {}) => text(s, t, { x, y: mid - px * 0.55, cls: 't-body', style: `font-size:${px}px;line-height:1.1;white-space:nowrap;${o.css || ''}`, ...o });      // its capitals stand in the middle of a line

export default film({ theme: 'clay', ground: { 'fig-post': 'paper' }, scenes: {
  'fig-post'(s) {
    const g = svg('svg', {}, s.world), L = 60, TOP = 222, END = 1150, FLOOR = 1050, X = [270, 810]; Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' });
    [G.mint, G.lilac].forEach((fill, i) => svg('rect', { x: i * 540, y: TOP, width: 540, height: END - TOP, fill }, g));      // two rooms

    const st = stage(s, { quality: 'still', bg: 'transparent' }), x = 2.65, half = x + W / 2 + 0.12; st.el.style.clipPath = `inset(0 0 ${s.H - END}px 0)`;      // no shadow on the white below the rooms
    st.add('namechest', { names: NAMES, paint: '#2f6fd0', pos: [-x, 0, 0] }); st.add('namechest', { names: NAMES, paint: '#d9612c', pos: [x, 0, 0] });
    st.camera.shot('front', 0, { az: 0, el: 13, pad: 0, on: [[-half, 0, 0.1], [half, 0, 0.1], [-half, TALL, 0.1], [half, TALL, 0.1]], region: { x: 40, y: FLOOR - 654, w: s.W - 80, h: 654 } });      // about 100 px a unit

    put(s, 'Two indexes hold the same ten<br>biggest names, in the same order', L - 3, 48, face(780, 88, 78, 0.98, -0.028));
    [['MSCI World', '1,249 stocks', '26.4%'], ['MSCI USA', '513 stocks', '36.25%']].forEach(([name, n, share], i) => {
      const at = X[i] - 216; word(s, name, at, 263, 56, { css: 'font-weight:750' }); word(s, n, at, 313, 42, { color: 'ink-2' });
      const q = put(s, share, at - 2, 1112 - 74 * 0.46, NUM(74, 'white-space:nowrap')); word(s, 'of its money', at + q.offsetWidth + 12, 1112, 42);
    });

    put(s, 'Own a fund of each, and you hold these ten twice', L - 2, 1166, face(780, 88, 50, 1, -0.024));
    put(s, 'MSCI World and MSCI USA index fact sheets, 30 November 2026. An index is not<br>a fund, and we checked no single fund. Alphabet is one company, listed twice.', L, 1231, face(500, 84, 31, 1.18), { color: 'ink-2' });
  },
} });
