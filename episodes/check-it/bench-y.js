/* scratch: movements in time */
import { sheet, SAID, PLATE, HUNDRED, RED } from './world.js';
export default { theme: 'plate', transition: 'cut', scenes: {
  async leave(s) { const p = await sheet(s, { bugs: PLATE.cols }), m = p.master(PLATE); m.all(0); m.leave(.2, 3.0); },
  async claps(s) { const p = await sheet(s, { bugs: ['today'] }), a = p.print('Bram needs a yes today. If the van is\nfree tomorrow (Tuesday), book it.', { x: 120, y: 566, w: 1760, size: 104, lead: 1.44 }), b = p.bug('today', { as: a.letter('today', 4) }); b.wake(0, 272).paint(0, { dur: .01 }); const at = b.spot(.4, [0, -110]), n = p.net('sure', { x: 2350, y: -300, r: 292, dir: 24, len: 5, face: .4 }); n.to(.1, [at[0] + 270, at[1] - 150], .4, { ease: 'out' }).claps(.6, at, 9, { dir: 24 }); },
  async burr(s) { const p = await sheet(s, { props: ['burr'] }), a = p.print(SAID.both.text, { x: 160, y: 110, w: 1620, size: 62 }), h = p.burr({ as: a.find("the council's usual portal") }); h.twitch(.2).wake(.7, 300).fly(1.5, [[900, 200], [1500, 420]], .6); },
  async drop(s) { const p = await sheet(s, {}), a = p.print('Re: The tent,\nthe rain and\nthe salmon', { x: 60, y: 26, w: 2600, size: 268, lead: 1.10 }), w = a.find('salmon'); p.drop(.3, [w.cx + 84, w.cy - 22], { r: 432, flat: .50 }); },
  async dusk(s) { const p = await sheet(s, { ground: 'meadow', props: ['woman'] }); p.dusk(.1, { dur: 2.2 }); p.person('woman', { x: 1236, y: 690, h: 428, shadow: 1, grass: 1 }); },
  async plates(s) { const p = await sheet(s, { bugs: PLATE.cols }); p.plates(PLATE.cols, { t: .2 }).paint(1.5, 0); },
  async open(s) { const p = await sheet(s, { props: ['roll'], bugs: ['today'] }); p.roll('Tue 4 May', { x: 960, y: 420, w: 820 }).stir(.1).open(.7, 'Tue 4 May | Mei | sew the\nnew windows', { size: 60 }); },
  async shed(s) { const p = await sheet(s, { bugs: ['today'] }), a = p.print('a yes today.', { x: 190, y: 420, w: 1500, size: 180 }), b = p.bug('today', { as: a.letter('today.', 4) }); b.wake(0, 420).paint(0, { dur: .01 }).shed(.4).sleep(1.9); },
  async seeds(s) { const p = await sheet(s, {}), n = p.net('number', { x: 960, y: 480, r: 330, dir: 90, len: 1.2, face: .96, down: 1 }); p.seeds(.2, HUNDRED, { on: n, dur: 1.6 }); },
} };
