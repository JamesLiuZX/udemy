// A short silent film with the drawings of marker-office.js in use: drawn, acted, entered late. It checks what stills cannot show.
//   nice -n 2 node studio/engine/render.mjs episodes/_kit/office --scenes film.js --timing timing.json --sheet --step 1.5
//   nice -n 2 node studio/engine/lint.mjs episodes/_kit/office --scenes film.js --timing timing.json
import { film } from 'kit/looks/marker.js';
import * as O from 'kit/looks/marker-office.js';

const F = film(b => {
  const t = b.at('monday'), d = b.at('desk');
  // ---- Monday morning: the table is drawn, Bram asks, Asha is late
  b.cam(0, { x: 960, y: 560, z: 1, r: 0 }, 0);
  const m = O.meetingTable(b.add(960, 690), ['kofi', 'mei', 'bram', 'ines', 'luca', 'you', 'asha']), P = m.people; m.draw(t + 0.3, 5.4, { skip: ['asha'] });
  const ask = O.bubble(m.bubbles[2], 'Who has the pegs?').draw(t + 6, 0.8), late = O.bubble(m.bubbles[6], 'Sorry, sorry!', { side: -1 }).draw(t + 9.5, 0.6); O.handFor(b, [...m.groups, ask, late].map(on => ({ on })));
  P.bram.talk(t + 6, t + 7.4); for (const n in P) P[n].idle(t + 5.8, d + 1); P.kofi.look(t + 6.8, 14, 0).mood(t + 7, 'worry').shake(t + 7.6); P.mei.look(t + 6.9, 12, -2); P.ines.look(t + 6.9, -14, 0).mood(t + 8, 'flat'); P.luca.look(t + 7, -14, 0).mood(t + 7.6, 'flat'); P.you.look(t + 7.1, -14, 0);
  P.asha.enter(t + 8.7).mood(t, 'worry').talk(t + 9.4, t + 10.4).mood(t + 10.5, 'smile'); for (const n of ['kofi', 'mei', 'bram', 'ines', 'luca', 'you']) P[n].look(t + 9, 14, 0); P.bram.nod(t + 10.6); P.ines.shake(t + 10.7);
  // ---- the same person at a desk of their own, with post
  const D = O.atDesk(b.add(3300, 700), 'you'), h = D.person; O.mug(D.top.add(-240, 24, { k: 0.8 }), { text: 'TEA' }); O.inTray(D.top.add(268, 22, { k: 0.42 }), { n: 2 }).grow(d + 3, 34, 3.4);
  b.cam(d - 0.2, { x: 3300, y: 600, z: 1.25, r: 0 }, 1.3); h.tap(d + 1, d + 5).look(d + 1, 0, 12).look(d + 4, 14, 2).mood(d + 5, 'surprise').idle(d + 1, d + 9); D.desk.drawers[1].open(d + 6);
  const e = b.add(2830, 420, { k: 0.9 }), E = O.envelope(e.add()); e.draw(d + 1.4, 1); E.open(d + 5.2).slide(d + 5.7, 128); O.handFor(b, [{ on: e }]); const c = O.wallClock(b.add(3820, 330)); c.run(d + 2.5, d + 6.5, '5:30');
}, { drift: 1 });
export default { theme: 'marker', transition: 'cut', scenes: { monday: F, desk: F } };
