import { album } from './world.js';
export default album({ scenes: {
  t_sketch: A => { A.view(1920, 1080, .5); A.draw('socks', { x: 300, y: 300, w: 1300, line: 13 }); A.draw('toothbrush', { x: 2200, y: 420, w: 1300, line: 12, r: 10 }); A.draw('fork', { x: 2200, y: 800, w: 1400, line: 12 }); A.draw('saw', { x: 2150, y: 1200, w: 1500, line: 13 }); A.write('socks (2)', { x: 500, y: 1450, size: 150 }); },
} });
