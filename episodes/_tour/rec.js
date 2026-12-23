import { recording } from 'kit';
export default { theme: 'base', scenes: { async a(s) { const app = await recording(s, '/episodes/_tour/assets/rec/todo', { x: 200, y: 80, w: 1520, title: 'invoice-desk.local' }); s.drift(); app.play('write', 1, { dur: 1.6 }); app.zoom('write', 0.9, { zoom: 1.7 }); app.play('add', 3.2); app.zoom('new', 3.6, { zoom: 1.9 }); app.wide(5); app.play('down', 5.6); } } };
