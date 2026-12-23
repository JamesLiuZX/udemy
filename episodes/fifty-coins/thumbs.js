// Three thumbnails for the film. The title already says "index funds" and "50 coins", so the picture says something else. Read them at 168 px wide.
import { text, svg, col, noise } from 'kit';
import { film, stage, range, NUM } from 'kit/film.js';
import { fan, Y1, DAYS } from './lines.js';
import { office, lying } from '../../articles/fifty-coins/covers.js';

const big = (s, t, x, y, px, o = {}) => text(s, t, { x, y, style: NUM(px, 'letter-spacing:-.045em;line-height:.86;'), ...o });
const ring = (s, d, w = 20) => { const g = svg('svg', {}, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }); svg('path', { d, fill: 'none', stroke: col('bad'), 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); };

export default film({ theme: 'clay', accent: '#b8431a', ground: { 'thumb-suit': 'butter', 'thumb-jar': 'sky', 'thumb-line': 'paper' }, scenes: {
  'thumb-suit'(s) {
    const st = stage(s, { quality: 'still' }), man = st.add('suit', { face: 30, pos: [0, 0, 0] }); man.wear(-1);
    st.camera.shot('front', 0, { az: 13, el: 5, on: [[-0.72, 0.62, 0], [0.72, 2.28, 0]], region: { x: 60, y: 40, w: 880, h: 1090 } });
    big(s, '+44%', 930, 170, 470, { color: 'ink' }); big(s, 'in a year', 960, 580, 210, { color: 'ink' }); text(s, 'It’s a coin.', { x: 966, y: 800, color: 'bad', style: "font:700 200px/1 'Caveat'" });
  },
  'thumb-jar'(s) {
    const st = stage(s, { quality: 'still' }), j = st.add('jar', { pos: [0, 0, 0] }); st.add('coins', { n: 50, box: [[-1.1, 0, -1.1], [1.1, 2.4, 1.1]], pose: lying() }); j.write('everything', 0, { dur: 0.01, size: 168 });
    st.camera.shot('front', 0, { az: -6, el: 11, on: [[-1.05, 0.1, 0], [1.05, 2.62, 0]], region: { x: 1010, y: 30, w: 880, h: 1030 } });
    big(s, '93%', 70, 130, 520, { color: 'ink' }); big(s, 'lost to this', 88, 610, 190, { color: 'ink' }); ring(s, 'M150 880 C420 990 740 960 990 760 M880 742 L1000 748 L968 868', 26);
  },
  'thumb-line'(s) {
    const f = fan(s, { x: -30, y: 60, w: 1560, h: 980, lo: -30, hi: 54, levels: [], width: 5, hotW: 30 }); Object.assign(f.v, { d: DAYS, a: 0.5, hot: 1 }); const [x, y] = f.at(30), g = svg('svg', {}, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' });
    svg('circle', { cx: x + 160, cy: y + 60, r: 190, fill: col('brass'), stroke: col('ink'), 'stroke-width': 14 }, g); text(s, '30', { x: x - 40, y: y - 66, w: 400, align: 'center', style: "font:800 250px/1 'Bricolage Grotesque';font-stretch:82%;letter-spacing:-.04em" });
    big(s, 'Genius?', 70, 90, 330, { color: 'ink' });
  },
} });
