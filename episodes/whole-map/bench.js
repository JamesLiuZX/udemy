import { stage, bent, chain, put, K, LIGHT, moved, back } from './wire.js';
import { inspector, sit, HEAD, turn } from './people.js';
import * as P from './props.js';
import { bead } from './things.js';
export default { theme: 'base', scenes: {
  clock(s) { const w = stage(s, 'open'); w.wire().is(0, P.clockEnd(900, 905, 360, 230)); },
  queue(s) { const w = stage(s, 'open'); s.camSet({ x: 980, y: 520, zoom: 0.76 }); w.wire().is(0, chain('-400,860^0', P.clock(60, 860, 440, 92), sit('you', 380, 710, 1), ...Array.from({ length: 20 }, (_, i) => P.envelope(660 + i * 80, 860, 64, 44)), '2600,860^0')); },
  smug(s) { const w = stage(s, 'open'); w.wire().is(0, chain('-60,880^0', sit('you', 380, 700, 1.2), P.AI(720, 880), back(put(P.smug({ talk: 1 }), 1420, 760, 3.1, { flip: true })), '1700,880 1960,880^0')); },
  tent(s) { const w = stage(s, 'open'); w.wire().is(0, P.BIG.tent()); bead(w, 'ask', { x: 960, y: 176, R: 70, p: 0, z: 30 }); },
  beetle(s) { const w = stage(s, 'open'); w.wire().is(0, P.BIG.beetle()); bead(w, 'check', { x: 890, y: 520, R: 86, p: 0, z: 30 }); },
  pen(s) { const w = stage(s, 'open'); w.wire().is(0, P.BIG.pen(1)); bead(w, 'write', { x: 1040, y: 632, R: 56, p: 0, a: -0.8, z: 30 }); },
  key(s) { const w = stage(s, 'open'); w.wire().is(0, P.BIG.key()); bead(w, 'keys', { x: 560, y: 480, R: 150, p: 0, z: 30 }); },
  form(s) { const w = stage(s, 'open'); w.wire().is(0, P.BIG.form()); bead(w, 'tell', { x: 740, y: 600, R: 74, p: 0, z: 30 }); },
  pocket(s) { const w = stage(s, 'open'); w.wire().is(0, P.BIG.pocket()); bead(w, 'home', { x: 960, y: 560, R: 90, p: 0, z: 30 }); },
} };
