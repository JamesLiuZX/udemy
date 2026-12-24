// The stage in every look and on pages of other colours. Same clock as the bench: --scenes looks.js --frames 9,16,...  (add --theme swiss or --theme marker)
import { stage3d } from 'kit/stage3d.js';
const set = (bg, o = {}) => s => {
  const st = stage3d(s, { bg, ...o }); st.add('safe', { open: true, pos: [-1.9, 0, -0.2] }); const c = st.add('coin', { text: '1', stand: true, pos: [0.3, 0, 1.4], rot: 16 }), b = st.add('box', { text: 'Rent', size: 0.8, pos: [1.7, 0, 0.6], color: 'c2' }), p = st.add('person', { pos: [3.1, 0, 0.2], size: 0.95 });
  st.camera.shot('hero').orbit(6); st.label(c, 'One coin', 0.5, { side: 'bottom' }); st.label(p, 'A person', 0.8); st.label(b, 'What it costs', 1.1, { side: 'top' });
};
// what fades: everything but one thing, a part that goes for good, a thing that leaves, one that comes back
const fades = s => {
  const st = stage3d(s), a = st.add('safe', { open: true, pos: [-2.3, 0, 0] }), b = st.add('slab', { layers: 4, size: 0.62, pos: [0.4, 0, 0.3] }), c = st.add('person', { color: 'c3', tie: 'white', pos: [2.6, 0, 0.6] });
  st.camera.shot('hero').orbit(5); st.focus(b, 0.6); st.label(b, 'Only this', 0.9, { side: 'top', until: 2.6 }); b.part('3').dim(1, 1.8); st.focus(null, 2.9); a.part('door').dim(0.8, 3.4); c.hide(4).show(5); b.color('hl', 4.6);
};
export default { transition: 'cut', scenes: {
  flats: set('bg'), layers: set('surface', { quality: 'draft' }), safe: set('ink'), ledger: set('accent'), phone: set('c3'), weigh: set('#f3dfc4'), bars: set('#20242c'), rates: fades, line: set('bg', { quality: 'still' }),
  world: set('transparent'), crowd: set('bg', { light: { az: 35, el: 62, key: 0.7, soft: 0.2 } }), billion: set('bg', { fov: 40, light: { soft: 0.5, key: 0.5 } }),
} };
