// The moving piece: eighteen silent seconds that show what this world does and no other can.
//   nice -n 5 node studio/engine/render.mjs episodes/tell-your-boss --scenes bench-move.js --timing build/bench-timing.json --sheet --step 0.25 --cols 8 --tile 400 --out sheet-move
// Its timing file is made by hand and not in git: node episodes/tell-your-boss/bake/timing.mjs writes it again.
// A pen thinks twice and writes. White is torn off, yellow is torn off; on pink the first sentence is only a groove.
// The machine types the praise beside it. Then a stamp comes down so hard that the director's photograph slips in its frame: that is why nobody has ever seen more of him.
import { form, copySet, KDB as K, said } from './world.js';
import { photo, strike } from './things.js';
import { filled } from './bench.js';

const B = K.box, L = B.x + B.left;
export default { theme: 'form', scenes: {
  move(s) {
    const F = form(s, { pitch: 14, open: 0.30 }), S = copySet(F, { folds: [{ y: 905, a: 0.5 }] }), t = { white: 7.35, yellow: 9.45, type: 11.0, read: 13.9 };
    s.camSet({ x: 1150, y: 1400, zoom: 0.86 }); s.camTo({ x: 1700, y: 1010, zoom: 0.545 }, 6.2, 1.1);
    // who holds which copy: the writer the white one, the head of the office the yellow one, the director the pink one
    S.yellow.lay(photo('boss', { x: K.photo.x + 222, y: K.photo.y + 280, rot: 1.6 })); S.yellow.fix('clip', { x: K.photo.x + 350, y: K.photo.y + 70, rot: 5, k: 0.62 });
    const D = S.pink.lay({ ...photo('director', { x: K.photo.x + 218, y: K.photo.y + 282, rot: -0.6, states: { on: {}, down: { down: 1, brow: 0.7 }, shut: { blink: 1 } }, pick: q => q < t.read + 2.0 ? 'on' : q < t.read + 2.85 ? 'down' : q < t.read + 2.97 ? 'shut' : 'on' }), clip: [K.photo.x + 3, K.photo.y - 60, K.photo.w - 6, K.photo.h + 57] });
    filled(S);
    // the pen comes, hangs over the first line, goes away; and comes back
    F.hesitate([L + 30, B.rows[1] - 70], { at: 0.55, dur: 0.8, late: 0.5 });
    const one = 'An AI wrote the first draft.', two = 'I checked every departure.', o = { x: L, w: 3000, size: 150, y: B.rows[1] }, A = said(s, one), C = said(s, two);
    const m = [S.write(one, { ...o, soft: 'An AI wrote the first draft', ...(A ? { times: A } : { at: 2.6, dur: 1.7 }) })[0], S.write(two, { ...o, y: B.rows[3] - 20, seed: 3, ...(C ? { times: C } : { at: 4.4, dur: 1.5 }) })[0]]; F.hand(m, { early: 0.5 });
    // two copies go
    S.white.tear(t.white, { dur: 1.15 }); S.yellow.tear(t.yellow, { dur: 0.8, fall: 0.65 });
    S.pink.type('She checked every departure.', { x: L, y: B.rows[4] + 14, size: 104, at: t.type, cps: 13 });
    s.camTo({ x: 1775, y: 1010, zoom: 0.57 }, 10.6, 4.1, 'inout');      // it has to end before the next move begins: of two moves that overlap the longer one wins in the end
    // the smallest of the three machines has read it, and the jolt goes through the whole sheet
    strike(F, S.pink, 1, { x: 2215, y: 1690, at: t.read, rot: -5, hop: false }); S.pink.jolt(t.read, 11);
    s.tl.to(D.pos, { y: 46, rot: 2.6, duration: 0.10, ease: 'in' }, t.read + 0.03).to(D.pos, { y: 58, duration: 0.18, ease: 'none' }, t.read + 0.13).to(D.pos, { y: 268, rot: -4.4, duration: 0.22, ease: 'in' }, t.read + 0.31).to(D.pos, { y: 252, duration: 0.07, ease: 'out' }, t.read + 0.53).to(D.pos, { y: 262, rot: -3.8, duration: 0.07, ease: 'in' }, t.read + 0.60);
    s.camTo({ x: 3010, y: 640, zoom: 1.16 }, t.read + 0.95, 0.9);
  },
} };
