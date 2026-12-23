// The opener in one picture, in the "ledger" look: the man behind the bar, and the name on it.
//   node studio/tools/stills.mjs episodes/looks --scenes ledger-thumb.js --scale 2 --png --out episodes/looks/build     -> build/ledger-thumb.png (3840 x 2160)
import { bring, papers, desk, camera, curve, twine } from 'kit/looks/ledger.js';
import * as A from 'kit/looks/ledger-art.js';

const RED = '#e2371a';
const scenes = {
  async 'ledger-thumb'(s) {
    await papers(s); await bring(s, 'shares-man-1958-cut.png'); camera(s); const d = desk(s, { rules: 108 });
    const man = d.add(A.cutout('shares-man-1958-cut.png', { w: 1330, cell: 13, border: 15, k: 2 }), { x: 1478, y: 700, z: 2, thick: 4 });
    // who holds your shares: the question stands on the left, in wood type
    [['WHO', 'ink'], ['HOLDS', 'ink'], ['YOUR', RED], ['SHARES?', 'ink']].forEach(([w, color], i) => d.add(A.press(w, { size: 268, color, k: 2.2, seed: i + 3, pad: 8 }), { x: 56, y: 206 + i * 222, px: 0, z: 1, blend: 'multiply' }));
    // the answer lies across his eyes
    const strip = d.add(A.slip(1000, 206, { k: 2.4 }), { x: 1404, y: 392, r: -2, z: 9, thick: 5, h: 10 }); A.typed(strip, 'CEDE & CO.', { x: 40, y: 146, size: 158, t: 0, step: 0, k: 2.4, sfx: null });
    // and your red twine leads to the certificate in his hands
    const pin = [1178, 760]; d.draw(g => twine(g, curve([[930, 1130], [990, 960], [1080, 830], pin], 8), { w: 15, h: 8 }), { z: 5 }); d.add(A.pin(), { x: pin[0], y: pin[1], z: 6, k: 1.25 });
  },
};
export default { theme: 'ledger', scenes };
