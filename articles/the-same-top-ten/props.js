// A chest of drawers and a chip, for the pictures of this article (clay look, studio/kit/stage3d).
import { PROPS } from 'kit/stage3d/props.js';
import { Build, prism, rrect, rbox, cyl, ball, lathe, up, tiny } from 'kit/stage3d/geo.js';
import { tone, shade } from 'kit/stage3d/colour.js';

const range = n => [...Array(n).keys()];
/** open: { 'row,col': how far it is pulled out }. Row 0 is the highest. blocks: { 'row,col': [across, deep, [first column, first row, columns, rows] of the orange ones, counted from the front left] }; top: [across, deep] orange blocks on the lid. One block is 0.2 wide. */
PROPS.chest = (P, { W = 4.6, D = 2.3, rows = 6, cols = 1, h = 0.56, legs = 0.24, paint = '#2a8f6a', wood = '#f0dcb8', knob = 'brass', open = {}, blocks = {}, top, hot = '#d9612c', pale = '#fbfaf4' }) => {
  const body = rows * h + 0.14, H = legs + body, cw = (W - 0.16) / cols, X = c => -W / 2 + 0.08 + cw * (c + 0.5), Y = r => legs + 0.07 + (rows - 1 - r) * h, B = new Build(), K = new Build(), A = new Build(), Z = new Build(), p = 0.2, q = 0.182;
  const all = range(rows).flatMap(r => range(cols).map(c => [r, c])), pull = (r, c) => open[`${r},${c}`] || 0;
  B.add(up(prism(rrect(W, body, 0.05), D, { holes: all.map(([r, c]) => rrect(cw - 0.08, h - 0.07, 0.02, X(c), Y(r) + h / 2 - legs - body / 2)), b: [0.02, 0.03], nb: 3 }), { pos: [0, legs + body / 2, -D] }), 0, 'paint');
  B.add(up(prism(rrect(W - 0.1, body - 0.1, 0.03), 0.05, { b: 0 }), { pos: [0, legs + body / 2, -D] }), 2, 'paint').add(rbox(W + 0.24, 0.13, D + 0.24, 0.05, 4), 0, 'paint', { pos: [0, H, -D / 2 + 0.03] });
  for (const x of [-1, 1]) for (const z of [-0.2, -D + 0.2]) B.add(cyl(0.10, legs + 0.02, { r2: 0.15, b: 0.02 }), 3, 'paint', { pos: [x * (W / 2 - 0.3), 0, z] });
  for (const [r, c] of all) {
    const o = pull(r, c), y = Y(r); B.add(up(prism(rrect(cw - 0.1, h - 0.09, 0.05), 0.11, { b: [0.01, 0.04], nb: 4 }), { pos: [X(c), y + h / 2, o] }), 0, 'paint');
    for (const k of (cw > 2.6 ? [-0.27, 0.27] : [0])) K.add(lathe([[0, 0], [0.045, 0], [0.045, 0.06], [0.095, 0.10, 0.02], [0.095, 0.15, 0.03], [0, 0.17]], { seg: 28 }), 0, 'metal', { pos: [X(c) + k * cw, y + h / 2, o + 0.10], rot: [90, 0, 0] });
    if (o) { const deep = o + 0.5, z = (o - 0.5) / 2; B.add(rbox(cw - 0.16, 0.04, deep, 0.01, 1), 1, 'paint', { pos: [X(c), y + 0.05, z] }); for (const x of [-1, 1]) B.add(rbox(0.06, h - 0.2, deep, 0.015, 2), 1, 'paint', { pos: [X(c) + x * (cw / 2 - 0.11), y + 0.05, z] }); }
  }
  for (const [k, [n, m, mine]] of Object.entries(blocks)) { const [r, c] = k.split(',').map(Number), o = pull(r, c); for (const j of range(m)) for (const i of range(n)) (i >= mine[0] && i < mine[0] + mine[2] && j >= mine[1] && j < mine[1] + mine[3] ? A : Z).add(tiny(rbox(q, q, q, 0.03, 2)), 0, 'clay', { pos: [X(c) - (n - 1) / 2 * p + i * p, Y(r) + 0.09, o - 0.12 - p * j] }); }
  if (top) for (const j of range(top[1])) for (const i of range(top[0])) A.add(tiny(rbox(q, q, q, 0.03, 2)), 0, 'clay', { pos: [-(top[0] - 1) / 2 * p + i * p, H + 0.13, -0.24 - p * j] });
  P.mesh(B, { color: paint, tones: c => [c, tone(wood), shade(c, -0.5), shade(c, -0.25)] }); P.mesh(K, { color: knob }); if (A.parts.length) P.mesh(A, { color: hot }); if (Z.parts.length) P.mesh(Z, { color: pale });
};
/** The chip that Company N makes: it stands upright and faces you. Origin: middle of its lower edge; 1 wide. */
PROPS.chip = (P, { body = '#3b2f6b', leg = 'brass' }) => {
  const B = new Build(), K = new Build(), s = 0.62;
  B.add(up(prism(rrect(1, 1, 0.09), 0.2, { b: [0.05, 0.06], nb: 5 }), { pos: [0, 0.62, -0.1] }), 0, 'paint').add(up(prism(rrect(0.5, 0.5, 0.05), 0.05, { b: [0, 0.02] }), { pos: [0, 0.62, 0.09] }), 1, 'paint').add(tiny(up(cyl(0.05, 0.02, { b: 0.006 }), { pos: [-0.36, 0.98, 0.095] })), 2, 'paint');
  for (const i of range(5)) { const t = (i - 2) * 0.185; for (const d of [-1, 1]) { K.add(rbox(0.085, 0.17, 0.06, 0.015, 2), 0, 'metal', { pos: [t, d < 0 ? -0.03 : 1.10, 0] }).add(rbox(0.17, 0.085, 0.06, 0.015, 2), 0, 'metal', { pos: [d * 0.565, s + t - 0.042, 0] }); } }
  P.mesh(B, { color: body, tones: c => [c, shade(c, 0.35), tone('#ffd76a')] }); P.mesh(K, { color: leg });
};
/** A round box and a square one, open at the top, with their lids beside them. */
PROPS.roundbox = (P, { R = 1.05, h = 1.15, color = '#2f6fd0', lid = [1.55, 0.2, 0.25], tilt = 66 }) => {
  const B = new Build(), t = 0.07; B.add(lathe([[0, 0], [R, 0, 0.05], [R, h, 0.02], [R - t, h, 0.02], [R - t, 0.08], [0, 0.08]], { seg: 72 }), 0, 'paint').add(lathe([[R + 0.012, h * 0.44], [R + 0.03, h * 0.44, 0.01], [R + 0.03, h * 0.66, 0.01], [R + 0.012, h * 0.66]], { seg: 72 }), 1, 'paper');
  B.add(lathe([[0, 0], [R + 0.06, 0, 0.05], [R + 0.06, 0.3, 0.02], [R, 0.3, 0.01], [R, 0.07], [0, 0.07]], { seg: 72 }), 0, 'paint', { pos: lid, rot: [0, 0, tilt] }); P.mesh(B, { color, tones: c => [c, tone('#fbfaf4')] });
};
PROPS.squarebox = (P, { w = 2.0, h = 1.0, color = '#d9612c', lid = [-1.62, 0.16, 0.2], tilt = -64 }) => {
  const B = new Build(), t = 0.08; B.add(prism(rrect(w, w, 0.07), h, { holes: [rrect(w - 2 * t, w - 2 * t, 0.03)], b: [0.03, 0.03] }), 0, 'paint').add(rbox(w - 0.1, 0.08, w - 0.1, 0.01, 1), 0, 'paint');
  for (const s of [-1, 1]) B.add(rbox(0.26, h, 0.03, 0.01, 1), 1, 'paper', { pos: [0, 0, s * (w / 2 + 0.008)] }).add(rbox(0.03, h, 0.26, 0.01, 1), 1, 'paper', { pos: [s * (w / 2 + 0.008), 0, 0] });
  B.add(rbox(w + 0.14, 0.26, w + 0.14, 0.06, 4), 0, 'paint', { pos: lid, rot: [0, 0, tilt] }); P.mesh(B, { color, tones: c => [c, tone('#fbfaf4')] });
};
