// how long each sheet takes (temporary)
import { Theatre, W, H, tick } from './stage.js';
import move from './bench-move.js';
import more from './bench-more.js';
import { paperhouse } from './world.js';
const ORIG = Theatre.prototype.frame; const deep = i => i.space === 'frame' ? -1e3 : i.sort ?? null;
const prof = (sc, name, times) => s => {
  let T; const was = ORIG; Object.defineProperty(s, 'dur', { value: name === 'files' ? 10.7 : name === 'post' ? 4.5 : 3, configurable: true });
  const REAL = Theatre.prototype.add; Theatre.prototype.add = function (o) { o._w = (new Error().stack.split('\n').slice(2, 4).map(l => l.trim().replace(/^at (\S+).*\/(\w+\.js):(\d+):\d+\)?$/, '$1@$3')).join('<')); T = this; return REAL.call(this, o); }; sc(s); Theatre.prototype.add = REAL; s.onFrame(() => { if (s._did) return; s._did = 1; const out = [];
    for (const t of times) { const g = T.under.g, add = [], order = []; for (const i of T.items) { i._d ??= i.draw; i.draw = function (gg, q, tt, TT, a) { let best = 1e9; for (let n = 0; n < 4; n++) { gg.save(); const t0 = performance.now(); i._d.call(i, gg, q, tt, TT, a); gg.getImageData(0, 0, 1, 1); best = Math.min(best, performance.now() - t0); gg.restore(); } add.push([best, i]); }; }
      T.last = null; was.call(T, t); const sum = add.reduce((a, b) => a + b[0], 0); out.push(`${name} ${t}s [${T.items.length} items, sig ${String(T.last).length}] ${add.length} sheets  ${sum.toFixed(0)} ms: ` + add.sort((a, b) => b[0] - a[0]).slice(0, 14).map(([ms, i]) => `${ms.toFixed(0)} (${i._w} ${i.depth})`).join(', ')); }
    s.fail(out.join('\n')); });
};
const m = move.scenes;
export default paperhouse({ scenes: { night: prof(m.night, 'night', [1]), post: prof(m.post, 'post', [1, 2.9]), files: prof(m.files, 'files', [2, 5.9]) } });
