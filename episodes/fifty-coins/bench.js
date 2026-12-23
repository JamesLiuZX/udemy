// Bench for this film's own 3D objects: every scene here is one still.
import { stage3d } from 'kit/stage3d.js';
import './props.js';
const P = await (await fetch(new URL('./assets/pour.json', import.meta.url))).json(), B = Int16Array.from({ length: 0 });
const raw = Uint8Array.from(atob(P.data), c => c.charCodeAt(0)), pour = new Int16Array(raw.buffer);
export default { theme: 'clay', scenes: {
  hero(s) { const st = stage3d(s); st.add('hero', { yaw: 18 }); st.add('hero', { pos: [3, 0, 0], face: 30, yaw: -20 }); st.camera.shot('front', 0, { az: 8, el: 12 }); },
  coins(s) { const st = stage3d(s); st.add('coins', { n: 50, home: i => { const k = (i + 49) % 50; return [(k % 10) - 4.5, 0, Math.floor(k / 10) - 2]; }, plinth: i => 0.3 + ((i * 7) % 11) / 10, paint: i => (i === 30 ? 'accent' : 'white') }); st.camera.shot('hero', 0, { az: 24, el: 40, on: [[-5, 0, -2.5], [5, 1.2, 2.5], [-5, 0, 2.5], [5, 0, -2.5]] }); },
  jar(s) {
    const st = stage3d(s), f = P.frames - 1, j = st.add('jar', { pos: P.jar }); j.write('everything', 0, { dur: 0.01 });
    st.add('coins', { n: 50, box: [[5, 0, -1], [8, 3, 2]], pose: (i, t, o) => { const k = (f * 50 + i) * 7; o.p.set(pour[k] / 2000, pour[k + 1] / 2000, pour[k + 2] / 2000); o.q.set(pour[k + 3] / 32000, pour[k + 4] / 32000, pour[k + 5] / 32000, pour[k + 6] / 32000); } });
    st.camera.shot('front', 0, { az: 10, el: 14, on: [[5.6, 0, 0.35], [8.2, 2.9, 0.35]] });
  },
  field(s) { const st = stage3d(s), f = st.add('field', { n: 100, cols: 20 }); f.fall(Array.from({ length: 93 }, (_, i) => i), 0, { spread: 0.01, dur: 0.01 }); st.camera.shot('hero', 0, { az: 20, el: 30, on: [[-6, 0, -2], [6, 1, 2]] }); },
  desks(s) { const st = stage3d(s); st.instances('station', 50, 'grid', { cols: 10, gap: 0.25 }); st.camera.shot('high', 0, { az: 0, el: 58, on: [[-10, 0, -4.4], [10, 1, 4.4]] }); },
  market(s) { const st = stage3d(s), m = st.add('market', {}); m.mid.forEach(([x, z], i) => st.add('person', { pos: [x * 2.4, 0, z * 2.4], size: 0.6, color: 'c4', tie: 'ink' })); m.take(0); st.camera.shot('hero', 0, { el: 38, on: [[-2.6, 0, -2.6], [2.6, 1, 2.6]] }); },
  plant(s) { const st = stage3d(s); st.add('plant', {}).grow(0.2, 0, { dur: 0.01 }); st.add('plant', { pos: [2, 0, 0] }).grow(1, 0, { dur: 0.01 }); st.instances('chair', 40, 'grid', { cols: 8, pos: [6.5, 0, 0], gap: 0.4 }); st.camera.shot('hero', 0, { on: [[-0.5, 0, 0], [9.5, 2.6, 0]] }); },
} };
