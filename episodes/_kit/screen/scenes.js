// Bench for kit/screen.js: a recording made from screenshots taken by hand, a chat window that is nobody's product, a real terminal session.
import { screens, recording, chat, cursor, editText } from 'kit';
export default { transition: 'cut', scenes: {
  async hand(s) {
    const app = await recording(s, '/episodes/_kit/screen/assets/rec/hand', { start: 'start' });
    screens.label(s, 'real', 'Made-up app, 24 December 2026'); screens.step(s, 2, 4, 'Connect');
    screens.cam(s, app, app.rect('connectors'), 1.2, { zoom: 2.1 }); app.play('connectors', 2.4); screens.out(s, 4.2);
    app.play('result', 5.2); screens.lift(s, app, 'result', 5.6, { until: 7.6, scale: 2 }); screens.keys(s, 'Ctrl Enter', 8.6, { label: 'run it', y: 760 });
  },
  chat(s) {
    screens.label(s, 'answer', 'Claude, 23 December 2026', {}); const c = chat(s, { ...screens.WINDOW, h: 858, at: 0 }), cur = cursor(s, { x: 1500, y: 800 });
    const u = c.type('What did I decide in these notes?', 1, {}); screens.wait(s, u.sent + 0.3, 16); c.say('<p><b>Three things were decided.</b> Hire one heater. Load nothing until the Harlows have paid. No bigger van before June.</p>', u.sent + 1.7);
    cur.press(c.send, u.sent);
  },
  async term(s) {
    const q = await s.load(fetch('/episodes/_kit/screen/assets/term.json').then(r => r.json())); screens.terminal(s, q, 0.4, { cuts: [[4, 6, 0.8]] }); screens.label(s, 'real', 'Our own count. Waiting time cut');
  },
  edit(s) {
    editText(s, 'Hi team, I just wanted to quickly check in about the lanterns. It would be great if somebody could maybe look into the missing fifty by Friday.', 'Hi team, the lanterns: \n fifty are missing. Luca, can you find fifty by Friday 5 March?', 1.2, { x: 200, y: 260, w: 1500, cls: 't-h2' });
  },
} };
