// Three thumbnails, three ideas: an orange in half light and three words you can say to an AI; two plates that tell the whole story of the exam; four answers of which only one is long.
// The title says "How to learn anything with AI: 3 lines and an orange", so the pictures say something else. Read them at 160 px wide.
import { kitchen, shot, prop, card, scribble, dish, label, sheet, light, stand } from './world.js';
document.head.append(Object.assign(document.createElement('style'), { textContent: "#stage[data-theme=kitchen] .k-label,#stage[data-theme=kitchen] .k-dish{font-feature-settings:'lnum'}" }));      // figures on one line, as in the film
const big = (s, parent, html, x, y, px, css = '') => s.html(`<div style="position:absolute;left:${x}px;top:${y}px;font:400 ${px}px/.92 'Young Serif';letter-spacing:-.045em;white-space:nowrap;color:#16244a;${css}">${html}</div>`, parent);

export default kitchen({ voiceLabel: false, scenes: {
  'thumb-tell'(s) {
    const A = shot(s, 0, null, 'side dusk', { edge: 300 }); light(s, A, { x: 2060, y: 1130, h: 640, r: 2100 });
    stand(s, 'june', { x: 1250, y: 1190, size: 2.25, parent: A, z: 3 }); const c = sheet(s, { x: 70, y: 150, w: 900, h: 700, rot: -3, parent: A, z: 5 }); big(s, c, "Don't<br>tell me", 62, 92, 262);
  },
  'thumb-plates'(s) {
    const A = shot(s, 0, null); dish(s, '+48%', { x: 505, y: 500, size: 1.02, px: 268, parent: A }); dish(s, '−17%', { x: 1440, y: 580, size: 1.02, px: 268, color: '#d9601a', parent: A });
    const l = (html, cx, cy, rot) => label(s, html, { cx, cy, size: 104, rot, parent: A }); l('with AI', 505, 930, -2); l('the exam', 1440, 160, 2);
  },
  'thumb-longest'(s) {
    const A = shot(s, 0, null), rows = [[720, 'A'], [540, 'B'], [1500, 'C'], [640, 'D']];
    rows.forEach(([w, n], i) => { const y = 78 + i * 240, e = sheet(s, { x: 330, y, w, h: 190, rot: [-0.8, 0.7, -0.5, 0.9][i], parent: A }); s.html(`<div style="position:absolute;left:60px;top:78px;width:${w - 120}px;height:34px;border-radius:17px;background:${i === 2 ? '#d9601a' : '#b9c6de'}"></div>`, e); big(s, A, n, 110, y + 6, 190, 'color:#fff;-webkit-text-stroke:14px #16244a;paint-order:stroke fill'); if (i === 2) scribble(s, e, 'tick', { x: w - 280, y: -70, w: 230, h: 210 }, 0, { width: 34, color: '#1f56c8' }); });
  },
} });
