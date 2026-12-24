// Three covers for "Can your boss see your AI chats?" (5:2, drawn on 2000 x 800, final size 3000 x 1200). One object each, no words, no numbers.
//   cover-drawer   a steel filing drawer, half open, with a speech bubble filed among the folders            3D (kit/stage3d.js)
//   cover-key      a large old key whose head is a speech bubble, on blue                                    drawn by hand (kit/looks/marker.js)
//   cover-bin      a waste-paper basket with a crumpled bubble, whose shadow is smooth and whole             flat shapes in the swiss colours
import { svg } from 'kit';
import { Delaunay } from 'd3';
import { film, stage, range } from 'kit/film.js';
import { PROPS } from 'kit/stage3d/props.js';
import { Build, prism, rbox, cyl, tube, up, tiny, rrect } from 'kit/stage3d/geo.js';
import { shade, tone } from 'kit/stage3d/colour.js';
import { film as board } from 'kit/looks/marker.js';

// ------------------------------------------------------------------ the drawer
/** A low, wide filing cabinet with its upper drawer pulled out. Three rows of plain folders, and one speech bubble filed with them. z = 0 is the face of the cabinet. */
PROPS.fileDrawer = (P, { steel = '#2c70a8', bubble = '#e2461f', folder = '#e8cc8e', W = 6.4, D = 1.3, pull = 1.55 }) => {
  const top = 3.05, y0 = 1.62, h = 1.28, B = new Build(), I = new Build(), F = new Build(), S = new Build(), wide = W - 0.26, floor = y0 + 0.13;
  // the case, open where the drawer sits, and the closed drawer below
  B.add(up(prism(rrect(W, top, 0.08), D, { holes: [rrect(W - 0.3, h - 0.02, 0.03, 0, y0 + h / 2 - top / 2)], b: [0.03, 0.05], nb: 4 }), { pos: [0, top / 2, -D] }), 0, 'paint');
  B.add(up(prism(rrect(W - 0.2, top - 0.2, 0.05), 0.06, { b: 0 }), { pos: [0, top / 2, -D] }), 2, 'paint').add(up(prism(rrect(wide, 1.26, 0.07), 0.10, { b: [0, 0.04], nb: 4 }), { pos: [0, 0.86, 0] }), 0, 'paint');
  // the drawer: front, sides, floor
  B.add(up(prism(rrect(wide, h, 0.07), 0.14, { b: [0.03, 0.05], nb: 4 }), { pos: [0, y0 + h / 2, pull] }), 0, 'paint').add(rbox(W - 0.62, 0.05, pull + 0.9, 0.01, 1), 1, 'paint', { pos: [0, floor - 0.05, (pull - 0.9) / 2] });
  for (const x of [-1, 1]) B.add(rbox(0.05, 0.98, pull + 0.9, 0.015, 2), 1, 'paint', { pos: [x * (W / 2 - 0.31), y0 + 0.08, (pull - 0.9) / 2] });
  // handle, frame for the label, runners
  for (const [z, y] of [[pull + 0.14, y0], [0.10, 0.23]]) {
    S.add(tube([[-0.72, y + 0.40, z - 0.02], [-0.72, y + 0.40, z + 0.20], [0.72, y + 0.40, z + 0.20], [0.72, y + 0.40, z - 0.02]], 0.052, { bend: 0.12, radial: 18 }), 0, 'metal');
    S.add(tiny(up(prism(rrect(1.36, 0.42, 0.04), 0.045, { holes: [rrect(1.18, 0.27, 0.01)], b: [0, 0.015] }), { pos: [0, y + 0.88, z] })), 0, 'metal').add(tiny(up(prism(rrect(1.20, 0.29, 0.01), 0.018, { b: 0 }), { pos: [0, y + 0.88, z] })), 1, 'paper');
  }
  for (const x of [-1, 1]) S.add(rbox(0.05, 0.11, pull, 0.02, 2), 0, 'metal', { pos: [x * (W / 2 - 0.27), y0 + 0.42, pull / 2] });
  P.mesh(B, { color: steel, tones: c => [c, shade(c, -0.18), shade(c, -0.55)] }); P.mesh(S, { color: 'steel', tones: c => [c, tone('#fbfaf5')] });
  // the folders: three columns, eight deep, tabs in three places. In the middle a gap is held open for the bubble.
  const w = 1.84, tall = 1.0, tab = i => { const a = -w / 2 + 0.16 + i * 0.54; return [[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, tall, 0.05], [a + 0.5, tall, 0.02], [a + 0.44, tall + 0.14, 0.05], [a + 0.05, tall + 0.14, 0.05], [a, tall, 0.02], [-w / 2, tall, 0.05]]; },
    jit = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  for (const c of [-1, 0, 1]) for (const r of range(0, 8)) {
    if (c === 0 && (r === 3 || r === 4)) continue; const id = c * 11 + r, lean = c === 0 ? (r < 3 ? 9.5 - r * 1.2 : -4) + jit(id, 2) : 2 + jit(id, 2) * 3, z = pull - 0.26 - r * 0.2;
    F.add(up(prism(tab(((r + c + 4) * 2 + (r > 4 ? 1 : 0)) % 3), 0.03, { b: 0.008, nb: 2 }), { pos: [c * 1.93 + jit(id, 1) * 0.02, floor + jit(id, 3) * 0.02, z], rot: [lean, jit(id, 4) * 0.8, 0] }), [0, 1, 0, 2][(r + c + 3) % 4], 'paper');
    if ((r + c + 6) % 3 === 0) F.add(up(prism(rrect(w - 0.16, tall + 0.045, 0.01, 0, (tall + 0.045) / 2), 0.03, { b: 0 }), { pos: [c * 1.93, floor, z + 0.036], rot: [lean, 0, 0] }), 3, 'paper');
  }
  P.mesh(F, { color: folder, tones: c => [c, shade(c, -0.07), shade(c, 0.22), tone('#fdfcf7')] });
  // the bubble stands on its tail between two folders
  const by = 2.86, bz = 0.52, at = { pos: [0, by, bz], rot: [-2, 0, -1.5] };
  I.add(up(prism([[-0.98, 0, 0.34], [-0.28, 0, 0.05], [-0.44, -0.52, 0.05], [0.22, 0, 0.05], [0.98, 0, 0.34], [0.98, 1.12, 0.34], [-0.98, 1.12, 0.34]], 0.20, { b: 0.055, nb: 4, n: 9 }), at), 0, 'paint');
  for (const x of [-0.5, 0, 0.5]) I.add(tiny(up(cyl(0.135, 0.05, { b: 0.02 }), { pos: [x + 0.014, by + 0.56 - x * 0.026, bz + 0.175], rot: [-2, 0, 0] })), 1, 'paint');
  P.mesh(I, { color: bubble, tones: c => [c, tone('#fff4e2')] });
  P.anchor('top', [0, by + 1.12, bz + 0.1]);
};

// ------------------------------------------------------------------ the key
const at = (cx, cy, rx, ry, deg) => `${(cx + rx * Math.cos(deg * Math.PI / 180)).toFixed(1)},${(cy + ry * Math.sin(deg * Math.PI / 180)).toFixed(1)}`,
  round = (x0, y0, x1, y1, r) => `M${x0 + r},${y0} L${x1 - r},${y0} Q${x1},${y0} ${x1},${y0 + r} L${x1},${y1 - r} Q${x1},${y1} ${x1 - r},${y1} L${x0 + r},${y1} Q${x0},${y1} ${x0},${y1 - r} L${x0},${y0 + r} Q${x0},${y0} ${x0 + r},${y0} Z`,
  ellipse = (x, y, rx, ry) => `M${x - rx},${y} A${rx},${ry} 0 1 1 ${x + rx},${y} A${rx},${ry} 0 1 1 ${x - rx},${y} Z`;
const keyBoard = board(b => {
  b.cam(0, { x: 1000, y: 400, z: 1, r: 0 }, 0); b.add().mask('M-90,-90 L2090,-90 L2090,890 L-90,890 Z', { c: '#4683bd' }).felt('M-90,-90 L2090,-90 L2090,890 L-90,890 Z', '#2b70b2', { gap: 130, w: 141, a: -31, slop: 8 });      // it lies on the company's blue
  const g = b.add(1000, 372, { r: -4 }), W = 16, GOLD = '#f2b52b', UNDER = { c: '#f7cb6b' }, cy = -30;
  const bubble = d => { const [rx, ry] = [296 - d, 226 - d]; return `M${at(-440, cy, rx, ry, 100)} A${rx},${ry} 0 1 0 ${at(-440, cy, rx, ry, 135)} Q-648,214 ${-690 + d * 1.6},${276 - d} Q-572,262 ${at(-440, cy, rx, ry, 100)} Z`; }, head = bubble(0),
    shank = `M-70,${cy - 36} L700,${cy - 36} Q742,${cy - 36} 742,${cy} Q742,${cy + 36} 700,${cy + 36} L-70,${cy + 36} Z`, bit = 'M438,6 L438,222 L508,222 L508,156 L546,156 L546,222 L640,222 L640,122 L602,122 L602,78 L640,78 L640,6 Z',
    rings = [round(-160, cy - 88, -108, cy + 88, 20), round(-98, cy - 62, -64, cy + 62, 15), round(662, cy - 56, 698, cy + 56, 15)];
  g.add(24, 34).mask([head, shank, bit, ...rings].join(' '), { c: 'ink', alpha: 0.3 });
  g.add().mask(bit, UNDER).felt(bit, GOLD, { a: 90, gap: 27, slop: 4 }).pen(bit, W);
  g.add().mask(shank, UNDER).felt(shank, GOLD, { a: 0, gap: 25, slop: 4 }).pen(shank, W).pen(`M-40,${cy + 15} L400,${cy + 14}`, 7).pen(`M450,${cy + 14} L560,${cy + 15}`, 7).pen(`M-36,${cy - 18} L330,${cy - 19}`, 9, { c: 'white' });
  for (const r of rings) g.add().mask(r, UNDER).felt(r, GOLD, { a: 90, gap: 22, slop: 3 }).pen(r, W - 2);
  g.add().mask(head, { c: '#e4795f' }).felt(bubble(9), 'red', { a: -38, gap: 34, inset: 19, slop: 3 }).pen(head, W + 2).pen('M-668,-86 C-646,-156 -590,-204 -512,-222', 15, { c: 'white' }).pen('M-684,-22 C-685,-34 -684,-44 -682,-52', 15, { c: 'white' });
  for (const x of [-568, -440, -312]) g.add().mask(ellipse(x, cy, 38, 38), { c: 'white' }).pen(ellipse(x, cy, 38, 38), 12);
}, { dots: 0, drift: 0 });

// ------------------------------------------------------------------ the basket
const SWISS = { red: '#e4502a', blue: '#2447d6', yellow: '#ffc72e', ink: '#14161a' };

export default film({ theme: 'ledger', ground: { 'cover-drawer': '#dfe9df', 'cover-bin': SWISS.yellow }, scenes: {
  // 3D. The drawer is the company's, so it is blue. The bubble is yours, so it is red.
  'cover-drawer'(s) {
    const st = stage(s, { quality: 'still', light: { az: -34, el: 52, key: 0.62, soft: 0.3 } }); st.add('fileDrawer');
    st.camera.shot('front', 0, { az: -13, el: 20, fov: 20, pad: 0, on: [[-3.2, 3.05, -1.3], [3.2, 3.05, -1.3], [-3.2, 3.05, 0], [3.07, 2.9, 1.69], [-3.07, 1.28, 1.69], [0, 3.99, 0.6]], region: { x: 170, y: 48, w: 1660, h: 752 } });
  },

  // Drawn by hand. The key lies flat, its head is a speech bubble.
  'cover-key': s => keyBoard(s, { W: s.W, H: s.H, scenes: [], duration: 1e9 }),

  // Flat shapes. Light from the left: the crumpled bubble in the wire basket throws the shadow of a whole one.
  'cover-bin'(s) {
    const g = svg('svg', { width: s.W, height: s.H }, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible' });
    const X = 600, yb = 652, yr = 300, H = yb - yr, base = [142, 36], rim = [228, 58], mix = (a, b, t) => a + (b - a) * t, kx = 1.45, ky = -0.38, N = 20;
    const line = (a, b, w, c) => svg('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g), ring = (x, y, rx, ry, w, c, d) => svg('path', { d: d === 'back' ? `M${x - rx},${y} A${rx},${ry} 0 0 1 ${x + rx},${y}` : d === 'front' ? `M${x - rx},${y} A${rx},${ry} 0 0 0 ${x + rx},${y}` : `M${x - rx},${y} A${rx},${ry} 0 0 1 ${x + rx},${y} A${rx},${ry} 0 0 1 ${x - rx},${y} Z`, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    const wire = a => [[X + base[0] * Math.cos(a), yb + base[1] * Math.sin(a)], [X + rim[0] * Math.cos(a), yr + rim[1] * Math.sin(a)]], ribs = range(0, N).map(i => 2 * Math.PI * (i + 0.5) / N), hoops = [0.34, 0.68];
    // the shadow: the wires laid down on the floor, and a bubble without a crease
    for (const a of ribs) { const [p, q] = wire(a); line(p, [q[0] + kx * H, q[1] + H + ky * H], 8, SWISS.ink); }
    for (const t of [0, ...hoops, 1]) ring(X + kx * H * t, yb + ky * H * t, mix(base[0], rim[0], t), mix(base[1], rim[1], t), t === 1 ? 18 : 9, SWISS.ink);
    const whole = svg('g', { transform: 'matrix(1,-0.075,-0.34,0.82,1400,398)' }, g), w = 640, h = 356, r = 128, dot = x => `M${x - 36},0 A36,36 0 1 0 ${x + 36},0 A36,36 0 1 0 ${x - 36},0 Z`;
    svg('path', { fill: SWISS.ink, 'fill-rule': 'evenodd', d: `M${-w / 2 + r},${-h / 2} L${w / 2 - r},${-h / 2} A${r},${r} 0 0 1 ${w / 2},${-h / 2 + r} L${w / 2},${h / 2 - r} A${r},${r} 0 0 1 ${w / 2 - r},${h / 2} L-60,${h / 2} L-214,${h / 2 + 116} L-186,${h / 2} A${r},${r} 0 0 1 ${-w / 2},${h / 2 - r} L${-w / 2},${-h / 2 + r} A${r},${r} 0 0 1 ${-w / 2 + r},${-h / 2} Z ${[-142, 0, 142].map(dot).join(' ')}` }, whole);
    // the basket: back wires, then the paper, then the front wires
    for (const a of ribs) if (Math.sin(a) < 0) line(...wire(a), 6, SWISS.blue); for (const t of hoops) ring(X, mix(yb, yr, t), mix(base[0], rim[0], t), mix(base[1], rim[1], t), 6, SWISS.blue, 'back'); ring(X, yr, ...rim, 20, SWISS.blue, 'back');
    const tail = crumpled(g, X + 2, 226);
    for (const a of ribs) if (Math.sin(a) > 0) line(...wire(a), 10, SWISS.blue); for (const t of hoops) ring(X, mix(yb, yr, t), mix(base[0], rim[0], t), mix(base[1], rim[1], t), 10, SWISS.blue, 'front'); ring(X, yb, ...base, 16, SWISS.blue); ring(X, yr, ...rim, 20, SWISS.blue, 'front'); tail();
  },
} });

/** A speech bubble after somebody closed a fist around it. Every corner has a height, so the light from the upper left decides how bright a facet is: five tones of one red.
 *  The three dots are printed on the flat paper, and every facet carries its piece of the print along, so a dot bends where the paper folds.
 *  The tail hangs over the rim: call what comes back to draw it on top. */
function crumpled(g, cx, cy) {
  const edge = [[-158, -112, 10], [-70, -142, 45], [16, -124, 0], [104, -146, 40], [176, -100, 5], [204, -16, 45], [182, 60, 0], [150, 122, 35], [58, 116, 0], [-28, 138, 40], [-112, 116, 5], [-184, 80, 40], [-176, -8, 0], [-206, -62, 30]],
    inner = [[-108, -58, 90], [-22, -62, 25], [58, -66, 95], [130, -40, 30], [-92, 30, 30], [-30, 22, 100], [42, 14, 35], [112, 40, 100], [-26, 84, 30], [60, 70, 85]], P = [...edge, ...inner], T = Delaunay.from(P).triangles;
  const reds = ['#ff9473', '#f26c46', '#e4502a', '#bf3c1a', '#8f2911'], creams = ['#fffaf0', '#fff3e4', '#fae6d3', '#e3c1a9', '#b98a74'], light = [-0.5, -0.62, 0.6], jit = i => { const v = Math.sin(i * 91.7 + 4.1) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }, flat = P.map(([x, y], n) => [x + jit(n) * 17, y + jit(n + 50) * 17]);
  const inside = ([x, y]) => { let on = false; for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) { const [a, b] = edge[i], [c, d] = edge[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; }, middle = q => [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k]) / 3);
  const at = q => q.map(p => `${p[0]},${p[1]}`).join(' '), box = svg('g', { transform: `translate(${cx},${cy})` }, g);
  /** which of the five tones a facet has */
  const tone = q => { const [u, v] = [1, 2].map(k => [0, 1, 2].map(m => (q[k][m] - q[0][m]) * (m === 2 ? 0.45 : 1))); let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (m[2] < 0) m = m.map(x => -x); const lit = m.reduce((a, x, k) => a + x * light[k], 0) / Math.hypot(...m) / Math.hypot(...light); return [0.88, 0.7, 0.43, 0.22].filter(x => lit < x).length; };
  const facet = (q, to) => svg('polygon', { points: at(q), fill: reds[tone(q)], stroke: reds[tone(q)], 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, to);
  /** the matrix that takes three corners of the flat paper to where they are now */
  const moved = ([[a, b], [c, d], [e, f]], q) => { const D = (a - e) * (d - f) - (b - f) * (c - e), [[m, n, x], [o, r, y]] = [0, 1].map(k => { const s = q[0][k] - q[2][k], t = q[1][k] - q[2][k], i = (s * (d - f) - t * (b - f)) / D, j = (t * (a - e) - s * (c - e)) / D; return [i, j, q[2][k] - i * e - j * f]; }); return `matrix(${[m, o, n, r, x, y].join()})`; };
  for (let i = 0; i < T.length; i += 3) {
    const n = [T[i], T[i + 1], T[i + 2]], q = n.map(k => P[k]), c = middle(q); if (!inside(c)) continue; facet(q, box);
    svg('polygon', { points: at(q.map(p => { const L = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (p[0] - c[0]) / L, p[1] + (p[1] - c[1]) / L]; })) }, svg('clipPath', { id: 'fold' + i }, box));
    const print = svg('g', { transform: moved(n.map(k => flat[k]), q) }, svg('g', { 'clip-path': `url(#fold${i})` }, box)); for (const x of [-90, 0, 90]) svg('circle', { cx: x, cy: -12 - x * 0.12, r: 27, fill: creams[tone(q)] }, print);
  }
  return () => { const [a, b, c, d, e, f, tip] = [[-186, 78, 0], [-130, 84, 55], [-74, 118, 0], [-214, 146, 0], [-184, 152, 45], [-148, 172, 0], [-278, 214, 6]], top = svg('g', { transform: `translate(${cx},${cy})` }, g); [[a, b, d], [b, e, d], [b, c, e], [c, f, e], [d, e, tip], [e, f, tip]].forEach(q => facet(q, top)); };
}
