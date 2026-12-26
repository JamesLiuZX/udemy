import { stage, bent, chain, put, K, LIGHT, moved } from './wire.js';
import { inspector, sit, HEAD, turn } from './people.js';
import { bus } from './bus.js';
const road = '-40,800^0 400,806 900,798 1400,804 1960,800^0';
const head = chain('-40,800^0 300,804 620,800', put(HEAD.ruth({ lid: 1 }), 900, 760, 3), '1300,800 1960,800^0');
const env = '-40,800^0 400,804 560,800!14 560,360!16 1300,340!16 1310,790!16 600,800!16^20 574,372!12^30 930,620!20^40 1290,356!12^30 1330,700 1420,790 1960,800^0';
export default { theme: 'base', scenes: {
  a(s) { const w = stage(s, 'open'); const r = w.wire(); r.is(0, road); r.to(0.5, head, 1); r.to(2, env, 1); r.to(3.5, road, 0.6); },
  b(s) { const w = stage(s, 'open'); const r = w.wire(); r.push(0, env, 1.4); r.pull(2, 0.6); w.wire({ color: 'blue' }).push(3, chain('2000,940', inspector(1000, 940, 1.2, { flip: true }).reverse(), '-40,940'), 1.6); },
} };
