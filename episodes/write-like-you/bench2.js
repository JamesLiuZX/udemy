import { album } from './world.js';
export default album({ scenes: {
  t_new: A => { A.view(1920, 1080, .5); A.slip('', { lines: 7, x: 900, y: 600, w: 1300, size: 56 }); A.slip('We apologise for the inconvenience and appreciate your patience.', { x: 2600, y: 600, w: 1400, size: 84, cols: 26, stack: 60 }); A.stamps({ kind: 'back', n: 60, cols: 20, x: 150, y: 1150, w: 120, gap: [20, 20] }); A.flap('Mark Twain', { x: 3300, y: 1500, w: 900, h: 420, z: 5 }); A.slip('', { lines: 6, x: 3300, y: 1330, w: 760, size: 40, z: 3.2, r: 2 }); },
  t_stain: A => { A.view(1700, 1060, .62); A.plant('Elinore Stewart', { x: 1500, y: 1830, L: 1450, unit: 250, label: 'Elinore', near: 1 }); A.glass({ stain: { who: 'letters/best', x: 1500, y: 1830, L: 1450, unit: 250 } }); },
} });
