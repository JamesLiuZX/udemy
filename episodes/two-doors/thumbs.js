// Three thumbnails for "What you sign". The title names the broker and says "what you sign", so the pictures ask the question behind it.
// One object or face each, four words at most. Read them at 160 px wide: node studio/tools/stills.mjs episodes/two-doors --scenes thumbs.js --sheet
import { svg } from 'kit';
import { HUE, block, elastic } from 'kit/looks/swiss.js';
import { ai, paper } from './world.js';

const type = (s, str, x, y, w, h, o = {}) => elastic(s, str, { x, y, w, h, z: 20, lint: false, ...o });
const eye = (root, cx, cy, r, look = [0, 0]) => { const p = r * 0.52, go = (r - p) * 0.92; svg('circle', { cx, cy, r, fill: HUE.paper }, root); svg('circle', { cx: cx + look[0] * go, cy: cy + look[1] * go, r: p, fill: HUE.ink }, root); };
/** The pen of the last scene: the point at (x, y), `k` times as large. */
const pen = (root, x, y, k, turn) => { const g = svg('g', { transform: `translate(${x} ${y}) rotate(${turn}) scale(${k})` }, root), box = (a, w, f) => svg('rect', { x: a, y: -46, width: w, height: 92, fill: f, stroke: HUE.ink, 'stroke-width': 11 }, g); svg('path', { d: 'M0 0L120 -46V46Z', fill: HUE.paper, stroke: HUE.ink, 'stroke-width': 11 }, g); svg('path', { d: 'M10 0H84', stroke: HUE.ink, 'stroke-width': 9 }, g); box(120, 96, HUE.ink); box(216, 430, HUE.yellow); box(646, 44, HUE.ink); };

export default { theme: 'swiss', transition: 'cut', scenes: {
  /** Your room, a red door that stands open, and who is waiting behind it. */
  'thumb-door'(s) {
    s.css(`background:${HUE.yellow};`); const r = paper(s.world, 4), X = 960, W = 860, Y = 64, F = 1000; svg('rect', { x: X, y: Y, width: W, height: F - Y, fill: HUE.blue }, r); eye(r, X + 330, 520, 330, [-0.72, 0.1]);
    const f = paper(s.world, 6); svg('path', { d: `M${X} ${F}V${Y}H${X + W}V${F}`, fill: 'none', stroke: HUE.ink, 'stroke-width': 44 }, f); svg('rect', { x: 0, y: F, width: 1920, height: 26, fill: HUE.ink }, f);
    svg('path', { d: `M${X + W} ${Y}L${X + 500} ${Y - 120}V${F + 74}L${X + W} ${F}Z`, fill: HUE.red, stroke: HUE.ink, 'stroke-width': 22, 'stroke-linejoin': 'miter' }, f); svg('rect', { x: X + 536, y: 500, width: 30, height: 130, fill: HUE.ink }, f);
    type(s, 'Let', 70, 130, 640, 330); type(s, 'it in?', 70, 566, 800, 330);
  },
  /** The form. Somebody already sits on your line. */
  'thumb-sign'(s) {
    s.css(`background:${HUE.red};`); type(s, 'Who signs?', 70, 84, 1780, 330, { ref: 'cap', color: 'paper' });
    block(s, { x: 372, y: 972, w: 1548, h: 30, color: 'ink', z: 3 }); type(s, 'x', 70, 782, 236, 220, { ref: 'x' }); ai(s, { x: 430, y: 482, size: 490, look: [0.85, -0.15], z: 5, eye: 0.36 }); pen(paper(s.world, 6), 1030, 858, 1.24, -14);
  },
  /** Two doors, two official answers to the same question. */
  'thumb-doors'(s) {
    s.css(`background:${HUE.yellow};`); for (const [x, c] of [[44, 'blue'], [982, 'red']]) block(s, { x, y: 44, w: 894, h: 1100, color: c, z: 2, html: `<i style="position:absolute;inset:0;border:26px solid ${HUE.ink}"></i><i style="position:absolute;right:72px;top:548px;width:34px;height:120px;background:${HUE.ink}"></i>` });
    type(s, 'Never', 120, 160, 740, 270, { color: 'paper' }); type(s, 'Without', 1058, 160, 740, 176); type(s, 'asking', 1058, 398, 640, 176); ai(s, { x: 760, y: 730, size: 400, look: [0.62, -0.78], z: 9 }).rim('paper');
  },
} };
