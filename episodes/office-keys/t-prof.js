// how long a frame takes, and whether the kept picture gives the same bytes (temporary)
import { Theatre, W, H, board, got, sprite } from './stage.js';
import move from './bench-move.js';
import { paperhouse } from './world.js';
const FR = Theatre.prototype.frame;
const hash = c => { const d = c.g.getImageData(0, 0, W, H).data; let h = 7; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7 + d[i + 3] * 13) | 0; return h; };
const prof = (sc, name, dur, from, to) => s => {
  let T; Object.defineProperty(s, 'dur', { value: dur, configurable: true }); const REAL = Theatre.prototype.add; Theatre.prototype.add = function (o) { T = this; return REAL.call(this, o); }; sc(s); Theatre.prototype.add = REAL; T.frame = () => {};
  s.onFrame(() => { if (s._did) return; s._did = 1; const out = [], h1 = []; T.last = null; let sum = 0, n = 0, worst = 0;
    for (let f = Math.round(from * 30); f <= to * 30; f++) { const t0 = performance.now(), l = T.last; FR.call(T, f / 30); T.under.g.getImageData(0, 0, 1, 1); const d = performance.now() - t0; if (T.last !== l) { sum += d; n++; worst = Math.max(worst, d); } h1.push(hash(T.under)); }
    let bad = 0, k = 0; for (let f = Math.round(from * 30); f <= to * 30; f++, k++) if (k % 3 === 0) { T.last = null; T.base = null; T.was = null; FR.call(T, f / 30); if (hash(T.under) !== h1[k]) bad++; }
    const g = T.under.g, tm = (what, fn) => { let b = 1e9; for (let i = 0; i < 5; i++) { const t0 = performance.now(); fn(); g.getImageData(0, 0, 1, 1); b = Math.min(b, performance.now() - t0); } return what + ' ' + b.toFixed(1); };
    const sky = got('cut-sky-dark'); g.setTransform(1, 0, 0, 1, 0, 0); if (sky) { for (const q of ['high', 'medium', 'low']) { g.imageSmoothingQuality = q; out.push(tm('sky ' + q, () => g.drawImage(sky, -300, -100, W * 1.35, H * 1.35))); } out.push(tm('sky 1:1', () => g.drawImage(sky, 0, 0))); g.imageSmoothingQuality = 'high'; }
    s.fail(`${name}: ${n} different frames, ${(sum / n).toFixed(0)} ms each, the slowest ${worst.toFixed(0)}; ${bad} of ${Math.ceil(k / 3)} not the same bytes. ${out.join(', ')}`); });
};
const m = move.scenes;
export default paperhouse({ scenes: { night: prof(m.night, 'night', 3, .5, 1.5), post: prof(m.post, 'post', 4.5, .8, 1.8), files: prof(m.files, 'files', 10.7, 1.6, 2.6), out: prof(m.files, 'out', 10.7, 6, 7) } });
