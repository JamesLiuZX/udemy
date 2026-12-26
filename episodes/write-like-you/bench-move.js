// bench-move.js: one silent moving piece, to see whether things have weight here.
//   nice -n 5 node studio/engine/render.mjs episodes/write-like-you --scenes bench-move.js --timing build/bench-timing.json --sheet --step 0.25
// Something arrives (a passage, into its corners); the master picture changes (the AI gets another coat, a sentence is written); the page is turned and the glassine follows;
// it falls back with the stain that the copy has left in it; and the present won't be pressed: it hums, and creeps, and somebody's pencil goes over the edge.
import { album } from './world.js';

export default album({ scenes: {
  move: A => {
    A.view(1920, 1080, .5);
    const P = A.mypage({ have: ['title', 'portrait', 'corners', 'rules', 'notes', 'ask', 'how', 0, 1], under: 'typed' });
    P.write(2, .35).wear(1.75, 'ink').write('manner', 2.95, 1.05);
    A.turn(4.55, { dur: 1.25, glass: { stain: { who: 'letters/best', x: 1420, y: 1840, L: 1400, unit: 236, words: ['i'], size: 200 } } });
    A.plant('Elinore Stewart', { x: 1420, y: 1840, L: 1400, unit: 236, near: .8 }); A.write('Elinore', { x: 560, y: 300, size: 190 });
    const tel = A.phone({ x: 2900, y: 1220, w: 760, r: 7, near: .7, dark: true, screen: { from: 'Automatic reply', body: 'Are you thinking your message is lost, like the Babes in the Wood? Well, it is not, but it will have to sit a spell.', size: 72, small: 46 } });
    A.pages.at(-1).glass.fall(7.1, .95);
    const ring = A.mark('ring', 1425, 1075, 560, 610, { z: 92, near: .6, w: 13 }), stub = A.stub({ x: 2300, y: 700, r: 52, z: 95, color: 'yellow' });
    stub.put(8.25, [1500, -500], .5).along(ring, 9.0, 1.0).go(10.15, { x: 2380, y: 640, r: 66, lift: .5 }, .55, 'go').go(10.62, { lift: 0 }, .16, 'drop');      // the ring is drawn, the pencil is put down: on the glassine, and under it lies the telephone
    const hum = (t, d, dx, dy) => { tel.wake(t); tel.buzz(t, dx, dy, d); stub.shake(t, d); };
    hum(11.2, .5, -34, 8); hum(12.2, .5, -38, 10); stub.go(12.42, { x: 2470, y: 760, r: 77 }, .42, 'in').go(12.84, { x: 3300, y: 3000, r: 128 }, .72, 'in').hide(13.6); tel.sleep(14.3);
  },
} });
