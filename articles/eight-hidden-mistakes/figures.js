// The two figures of the article. Every number comes from lab/planted-errors/marks.json: 180 runs on 23 December 2026, three models, one made-up page.
import { film as board } from 'kit/looks/marker.js';
import { INK } from 'kit/looks/marker.js';

const box = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
const put = (b, str, x, y, size, o = {}) => b.write(str, { x, y, size, face: 'pen', ...o });

// ---- eight rows, two columns: what the page alone gave away, and what the papers did
const eight = board(b => {
  put(b, 'Eight mistakes. The page alone', 76, 104, 92); put(b, 'never showed five of them', 76, 204, 92);
  put(b, 'page alone,', 992, 292, 54, { pen: 'grey' }); put(b, 'of 60 runs', 992, 346, 54, { pen: 'grey' }); put(b, 'with the papers,', 1492, 292, 54, { pen: 'grey' }); put(b, 'of 120 runs', 1492, 346, 54, { pen: 'grey' });
  const rows = [['The weekday', 60, 119], ['The claim with no source', 54, 120], ['The wedding share', 59, 120, 'saw a gap only'], ['The total', 0, 120], ['The cancelled booking', 0, 120], ['Last year\u2019s price', 0, 120], ['The wrong name', 0, 120], ['The customer\u2019s quote', 0, 120]];
  rows.forEach(([name, a, z, half], i) => {
    const y = 380 + i * 77, h = 50; put(b, name, 76, y + 44, 60);
    put(b, String(a), 962, y + 46, 66, { align: 'right', pen: a ? 'ink' : 'red' }); const w = 330 * a / 60; if (half) { b.add().pen(box(992, y, w, h), 6, { c: 'blue' }); put(b, half, 1010, y + 37, 39, { pen: 'blue' }); } else if (a) b.add().pen(box(992, y, w, h), 6, { c: 'blue' }).felt(box(992, y, w, h), 'blue', { gap: 17, slop: 2 }); else b.add().pen(`M992,${y} L992,${y + h}`, 9, { c: 'red' });
    put(b, String(z), 1462, y + 46, 66, { align: 'right' }); const v = 330 * z / 120; b.add().pen(box(1492, y, v, h), 6, { c: 'blue' }).felt(box(1492, y, v, h), 'blue', { gap: 17, slop: 2 });
  });
  b.add().pen('M1052,622 C1084,622 1088,640 1088,668 L1088,772 C1088,794 1096,804 1122,806 C1096,808 1088,818 1088,840 L1088,944 C1088,972 1084,988 1052,988', 8, { c: 'red' }); put(b, 'never', 1140, 826, 62, { pen: 'red' });
  b.note(-1, 1e9, 'Our own test, 23 December 2026. 180 runs, three AI models, one made-up page.', 'src');
}, { dots: 0, drift: 0 });

// ---- a page and its papers. Eight threads end somewhere else
const threads = board(b => {
  put(b, 'What the page says, and what the papers say', 76, 100, 78);
  const Y = i => 226 + i * 98, L = ['Twelve bookings', 'worth 10,370', 'weddings are 75%', 'Friday 6 February', 'the tent costs 890', 'Bram repairs it', 'a perfect evening', 'friends send friends'], R = ['one was cancelled', '13,070', '64%', 'it\u2019s a Saturday', '950 this year', 'Kofi does', 'cold heaters'];
  b.add().solid('M52,146 L690,146 L742,198 L742,1000 L52,1000 Z', 10).pen('M690,146 L692,196 L742,198', 7);
  const sheets = [[0, 3, 'bookings'], [3, 1, 'calendar'], [4, 1, 'price list'], [5, 1, 'crew notes'], [6, 1, 'her email']];
  for (const [i, n, name] of sheets) { const y = Y(i) - 66, h = n * 98 - 10; b.add().solid(`M1168,${y} L1862,${y + 1} L1861,${y + h} L1169,${y + h - 1} Z`, 8, { fill: '#ffffff' }); put(b, name, 1840, Y(i + n - 1), 44, { align: 'right', pen: 'grey' }); }
  L.forEach((t, i) => put(b, t, 88, Y(i), 62)); R.forEach((t, i) => put(b, t, 1204, Y(i), 62, { pen: 'red' }));
  const dy = -18; for (let i = 0; i < 7; i++) b.add().pen(`M${742},${Y(i) + dy} C860,${Y(i) + dy + 26} 1040,${Y(i) + dy + 26} 1168,${Y(i) + dy}`, 8, { c: 'red' }).dot(742, Y(i) + dy, 12, 'red').dot(1168, Y(i) + dy, 12, 'red');
  b.add().pen(`M742,${Y(7) + dy} C880,${Y(7) + dy + 40} 960,${Y(7) + dy - 26} 1080,${Y(7) + dy + 16} C1130,${Y(7) + dy + 34} 1150,${Y(7) + dy + 10} 1196,${Y(7) + dy + 22}`, 8, { c: 'red' }).dot(742, Y(7) + dy, 12, 'red').pen(`M1196,${Y(7) + dy + 22} L1236,${Y(7) + dy - 6} M1196,${Y(7) + dy + 22} L1246,${Y(7) + dy + 22} M1196,${Y(7) + dy + 22} L1232,${Y(7) + dy + 48}`, 5, { c: 'red' }); put(b, 'nothing', 1290, Y(7) + 6, 62, { pen: 'red' });
  b.note(-1, 1e9, 'A made-up company. Our own test, 23 December 2026.', 'src');
}, { dots: 0, drift: 0 });

export default { theme: 'marker', scenes: { 'fig-eight': eight, 'fig-threads': threads } };
