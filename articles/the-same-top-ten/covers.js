// Three covers for the article, 5 to 2. One object each, no words.
import { svg } from 'kit';
import { film, stage } from 'kit/film.js';
import './props.js';
export default film({ theme: 'clay', ground: { 'cover-drawers': 'butter', 'cover-twins': 'mint', 'cover-iceberg': 'peach' }, scenes: {
  'cover-drawers'(s) {
    const st = stage(s, { quality: 'still' }); st.add('chest', { W: 8.4, D: 2.4, rows: 3, cols: 3, h: 1.05, paint: '#2f6fd0', open: { '0,0': 1.5, '1,2': 1.5 } });
    st.add('chip', { pos: [-2.75, 2.86, 0.86], rot: 9, size: 1.06 }); st.add('chip', { pos: [2.75, 1.80, 0.92], rot: 9, size: 1.06 });
    st.camera.shot('front', 0, { az: 7, el: 20, on: [[-4.3, 0.5, 0.4], [4.3, 3.9, 0.4]], region: { x: 200, y: 50, w: 1600, h: 740 } });
  },
  'cover-twins'(s) {
    const st = stage(s, { quality: 'still' }); st.add('roundbox', { pos: [-1.95, 0, 0], lid: [-1.35, 0.95, 0.35], tilt: 68 }); st.add('squarebox', { pos: [1.95, 0, 0], lid: [1.42, 1.0, 0.25], tilt: 64 });
    for (const x of [-1.95, 1.95]) st.add('chip', { pos: [x, 0.62, 0], rot: 8, size: 1.22 });
    st.camera.shot('front', 0, { az: 6, el: 17, on: [[-3.5, 0.05, 0], [3.5, 2.05, 0]], region: { x: 190, y: 70, w: 1620, h: 660 } });
  },
  'cover-iceberg'(s) {
    const g = svg('svg', { width: 2000, height: 800 }, s.world); Object.assign(g.style, { position: 'absolute', left: 0, top: 0 }); const put = (d, fill, o = {}) => svg('path', { d, fill, ...o }, g), L = 236;
    put(`M0,${L} H2000 V800 H0 Z`, '#2f6fd0');
    put(`M1010,96 L1096,150 L1150,${L} L884,${L} L936,158 Z`, '#ffffff'); put(`M1010,96 L1096,150 L1150,${L} L1030,${L} Z`, '#dfe9f6');
    put(`M884,${L} L1150,${L} L1420,318 L1560,470 L1470,640 L1240,800 L780,800 L560,660 L470,480 L640,320 Z`, '#8db4ee'); put(`M1030,${L} L1150,${L} L1420,318 L1560,470 L1470,640 L1240,800 L1090,800 L1180,520 Z`, '#6f9fe4'); put(`M884,${L} L1030,${L} L1180,520 L820,470 Z`, '#a9c8f5'); put('M820,470 L1180,520 L1090,800 L780,800 L700,640 Z', '#7eaaea');
    for (const [x, w] of [[90, 260], [430, 150], [1290, 210], [1640, 240]]) put(`M${x},${L + 34} h${w}`, 'none', { stroke: '#8db4ee', 'stroke-width': 9, 'stroke-linecap': 'round' });
    // someone on the tip, busy with a phone
    put('M996,98 L1000,58 L1022,58 L1028,98', 'none', { stroke: '#1b2421', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); put('M988,62 C984,22 994,4 1012,4 C1032,4 1040,24 1036,62 Z', '#d9612c'); svg('circle', { cx: 1014, cy: -18, r: 21, fill: '#f0b48c' }, g); put('M992,-20 C990,-46 1012,-52 1026,-42 C1038,-36 1036,-24 1034,-20 C1022,-32 1004,-30 992,-20 Z', '#1b2421'); put('M1022,22 L1052,34 L1066,12', 'none', { stroke: '#d9612c', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); svg('rect', { x: 1058, y: -14, width: 16, height: 28, rx: 3, fill: '#1b2421', transform: 'rotate(14 1066 0)' }, g);
    g.setAttribute('viewBox', '0 -60 2000 800');
  },
} });
