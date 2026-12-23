// Three covers for the article, 5 to 2. One object each, no words that the title already says.
import { text, svg, col, noise, lerp } from 'kit';
import { film, stage, range, G } from 'kit/film.js';
import { R, H } from '../../episodes/fifty-coins/props.js';
import { fan, Y1, DAYS } from '../../episodes/fifty-coins/lines.js';

const POUR = await (await fetch(new URL('../../episodes/fifty-coins/assets/pour.json', import.meta.url))).json(), pour = new Int16Array(Uint8Array.from(atob(POUR.data), c => c.charCodeAt(0)).buffer);
export const lying = (dx = 0, dz = 0) => (i, t, o) => { const A = ((POUR.frames - 1) * 50 + i) * 7, g = n => pour[A + n]; o.p.set(g(0) / 2000 - POUR.jar[0] + dx, g(1) / 2000 - POUR.jar[1], g(2) / 2000 - POUR.jar[2] + dz); const q = [3, 4, 5, 6].map(g), l = Math.hypot(...q); o.q.set(...q.map(v => v / l)); };
export const office = (st, { screen = true } = {}) => {
  const man = st.add('suit', { face: 30, pos: [0, 0, -0.55] }); man.wear(-1); st.add('pillar', { w: 2.9, d: 1.05, h: 0.10, b: 0.02, color: 'white', pos: [0, 0.86, 0.42] }); for (const x of [-1.36, 1.36]) st.add('pillar', { w: 0.12, d: 0.9, h: 0.86, b: 0.02, color: 'white', pos: [x, 0, 0.42] });
  st.add('box', { w: 1.42, h: 0.36, d: 0.10, text: 'Thirty Capital', color: 'dark', pos: [-0.62, 0.97, 0.78] });
  if (screen) st.add('laptop', { size: 0.36, pos: [0.80, 0.97, 0.50], rot: -8, screen: (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); const l = range(0, 85).map(d => Y1[30][d * 3]); x.beginPath(); l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](w * 0.07 + i / 84 * w * 0.86, h * 0.9 - (p + 12) / 60 * h * 0.62)); x.strokeStyle = '#d9612c'; x.lineWidth = w * 0.017; x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#d9612c'; x.font = `800 ${w * 0.19}px "Bricolage Grotesque"`; x.fillText('+44%', w * 0.07, h * 0.32); } });
  return man;
};

export default film({ theme: 'clay', accent: '#b8431a', ground: { 'cover-suit': 'peach', 'cover-jar': 'sky', 'cover-line': 'butter' }, scenes: {
  'cover-suit'(s) { const st = stage(s, { quality: 'still' }); office(st); st.instances('person', 16, i => [2.72 + i * 0.66 + noise(i, 8) * 0.12, 0, 0.75 + noise(i, 9) * 0.24 - i * 0.16], { size: 0.62, color: 'c4', colors: ['c1', 'c4', 'c3', 'ink-3'] }); st.camera.shot('front', 0, { az: 14, el: 11, on: [[-1.55, 0.25, 0.4], [1.55, 2.25, -0.5]], region: { x: 300, y: 40, w: 860, h: 740 } }); },
  'cover-jar'(s) { const st = stage(s, { quality: 'still' }), j = st.add('jar', { pos: [0, 0, 0] }); st.add('coins', { n: 50, box: [[-1.1, 0, -1.1], [1.1, 2.4, 1.1]], pose: lying() }); j.write('everything', 0, { dur: 0.01, size: 168 }); const c = st.add('suit', { face: 30, pos: [-3.1, 0, 0.1] }); c.wear(-1); st.camera.shot('front', 0, { az: 9, el: 9, on: [[-4.0, 0.15, 0], [1.15, 2.65, 0]], region: { x: 330, y: 50, w: 1340, h: 700 } }); },
  'cover-line'(s) { const f = fan(s, { x: -40, y: 40, w: 1610, h: 720, lo: -30, hi: 54, levels: [], width: 4, hotW: 17 }); Object.assign(f.v, { d: DAYS, a: 0.5, hot: 1 }); const g = svg('svg', {}, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }); const [x, y] = f.at(30); svg('circle', { cx: x + 100, cy: y + 24, r: 96, fill: col('brass'), stroke: col('ink'), 'stroke-width': 7 }, g); text(s, '30', { x: x, y: y - 44, w: 200, align: 'center', style: "font:800 128px/1 'Bricolage Grotesque';font-stretch:82%;letter-spacing:-.04em" }); },
} });
