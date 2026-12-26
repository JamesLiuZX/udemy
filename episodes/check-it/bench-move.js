/* One silent moving piece, 18.8 seconds: how this world arrives, changes and leaves.
   node studio/engine/render.mjs episodes/check-it --scenes bench-move.js --timing build/bench-timing.json --sheet --step 0.25 --out bench-move --workers 1 --audio none
   (build/ is not in git. The timing file is made by hand, in the form of any film's build/timing.json: fps 30, duration 18.8, voice silent, no words; wake 0 to 6.3, plate to 10.9, pond to 14.6, glass to 18.8.)
   1  a letter of a printed answer is an insect. The prettiest net claps over it, and it walks out through a hole and rides away on the rim        2  the page is turned; the net takes its row in the master plate and shows what it did catch
   3  the lens stops over half a caddis, and grows until the pond is the whole picture: somebody is at home there                                 4  a butterfly carries that sheet away, settles on a word, and a glass comes down over it */
import { sheet, PLATE, turnsReady } from './world.js';
const LENS = { x: 1262, y: 314, r: 190 };                                                     // over the crossing where "Are you sure?" found Kofi's job once in twenty: half a caddis. Under the glass is where it lives
export default {
  theme: 'plate', transition: 'cut', transitions: { plate: 'leaf', pond: { type: 'lens', ...LENS, hand: 1 }, glass: { type: 'fly', kind: 'promise', size: 600 } },
  scenes: {
    async wake(s) {
      const p = await sheet(s, { bugs: ['today'] }), a = p.print('Bram needs a yes today. If the van is\nfree tomorrow (Tuesday), book it.', { x: 120, y: 566, w: 1760, size: 104, lead: 1.44 }), y = a.letter('today', 4), b = p.bug('today', { as: y });
      b.twitch(.55).twitch(1.0).wake(1.3, 272).paint(1.8, { dur: .55 }); const at = b.spot(1.8, [0, -110]), n = p.net('sure', { x: 2350, y: -300, r: 292, dir: 24, len: 5, face: .4 });
      n.to(2.1, [at[0] + 270, at[1] - 150], .42, { ease: 'out' }).clap(2.62, at, { dir: 24, back: 60, dur: .22 });
      const deg = 204, rim = n.seat(4.6, deg), sit = [rim[0] - 26, rim[1] - 44]; b.twitch(3.35, 1).above(3.62).fly(3.62, [[at[0] - 10, at[1] - 90], sit], { dur: .5, look: -6, bob: 12 }); const o = [sit[0] - rim[0], sit[1] - rim[1]];
      n.lift(5.05, [2450, -560], .95, 34); b.carried(5.05, t => { const q = n.seat(t, deg); return [q[0] + o[0], q[1] + o[1], -6 - 18 * Math.min(1, (t - 5.05) / .4)]; });
    },
    async plate(s) {
      await turnsReady(['promise']); const p = await sheet(s, { bugs: PLATE.cols, props: ['grip'] }), m = p.master(PLATE); m.found(0, 'total', 0); m.found(.7, 'today').net(1.15, 'sure').row(1.6, 'sure', { each: .16 });
      p.lens({ x: 1900, y: 1330, r: LENS.r, mag: 3.5, hand: 1 }).to(3.15, [LENS.x, LENS.y], .72).becomes();
    },
    async pond(s) { const p = await sheet(s, { ground: 'pond', bugs: ['yes', 'promise'] }); p.bug('yes', { x: 1370, y: 742, look: -8, size: 470, colour: 1 }).hideIn(1.0).comeOut(2.1, .5).walk(2.75, [1462, 730], { speed: .55, dash: .1, rest: .22 }); },
    async glass(s) {
      const p = await sheet(s, { bugs: ['promise'] }); p.print('by Wednesday', { x: 48, y: 34, w: 2400, size: 288 }); p.bug('promise', { x: 2300, y: -200, size: 560, look: 200, colour: 1 }).fly(.42, [[1700, 240], [1330, 520], [1400, 590]], { dur: 1.3, look: 0 }).fold(1.9, .35, .16).fold(2.07, 1, .2);
      const g = p.tumbler({ r: 372, h: 470, text: 'Nobody\nsaid so.', size: 236, w: 1700, dh: 640 }); g.over(2.45, [1400, 770]).card(20); g.slide(3.05, .6);
    },
  },
};
/* MEASURED on 26 December 2026, 1920 x 1080, one worker, on a machine that was shared with thirty to forty-five other jobs on four cores.
   Nothing moves: 3 ms, the frame before is used again (13 of the first 15 frames).
   Something moves, processor time for one frame, the drawing, the browser's own part and the photograph together: an insect or a net on a plate, or a row that fills, 130 to 160 ms; the lens or a transition 180 to 230 ms;
   an insect in a painted place 210 to 240 ms, two thirds of it for the photograph. That is the time by the clock when the machine is free. On the busy one 48 frames of the first scene took 167 seconds, the start of the browser included. */
