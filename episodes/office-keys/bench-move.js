// One silent moving piece: the light comes round, a letter falls, he goes to it, six drawers of seven, the whole house.
// node studio/engine/render.mjs episodes/office-keys --scenes bench-move.js --timing build/bench-timing.json --sheet --step 0.25 --out bench-move
// build/bench-timing.json (build/ is not kept in git): {"fps": 30, "duration": 18.2, "scenes": [{"id": "night", "start": 0, "end": 3.0, "words": [], "cues": {}}, {"id": "post", "start": 3.0, "end": 7.5, "words": [], "cues": {}}, {"id": "files", "start": 7.5, "end": 18.2, "words": [], "cues": {}}]}
import { paperhouse, theatre, house, room, harbour, beam, caretaker, admiral, patients, rack, falls, envelope, chest, says, sweep } from './world.js';

export default paperhouse({ scenes: {
  // the harbour. The strip of the lighthouse comes round and takes the picture with it
  night(s) {
    const T = theatre(s, 'harbour'); house(T); harbour(T, { life: 1.5, boats: [{ what: 'trawler', x: -430, y: 1030, depth: 1, k: .8, light: 1 }] }); T.lamp('attic', 0).lamp('name', .8).door('all', 'shut').creep(1.05); beam(T, { start: .62, turn: 5 }); sweep(s, 'out');
  },
  // the post room: a letter falls, the lamp goes on because he comes in. He holds it against the light, and the door shuts
  post(s) {
    const T = theatre(s, { room: 'post', x: 900, y: 560, zoom: 1.12 }); room(T, 'post'); sweep(s, 'in', { dur: .42 }); rack(T, { show: [1, 2, 3, 4, 5, 6] }); T.lamp('post', 1.55);
    const he = caretaker(T, { space: 'post', x: -60, facing: 1 }).walk(420, 1.35); falls(T, 13, .4, { until: he.t + .25 }); he.looks('a', he.t - .2, 14).arms({ uF: 46, lF: 20 }, he.t, .2); he.holds((g, l) => envelope(g, 40, -40, { k: .66, rot: -8, through: 1, ghost: 13 }), he.t + .04); he.looks('a', he.t + .1, -12).arms({ uF: 78, lF: 58 }, he.t + .1, .25);
    T.go({ room: 'post', x: 640, y: 600, zoom: 1.6 }, 2.5, .9); T.go({ room: 'post' }, 3.9, .45).door('post', 'shut', 4.0);
  },
  // the chest: seven drawers, and he passes one. Then straight out, and the Admiral upstairs knows which
  files(s) {
    const T = theatre(s, 'files'); house(T); room(T, 'files'); harbour(T, { life: 1.5 }); T.lamp(['files', 'attic', 'name'], 0).door('files', 'shut').door(['book', 'phone', 'till'], 'shut').door('files', 'open', .08, .5); const c = chest(T), bird = admiral(T); patients(T, ['dog', 'cat', 'tortoise', 'goose'], { parrot: false });
    const he = caretaker(T, { space: 'files', x: 350 }); he.climbs(360, 0); he.pulls(c, 'CLIENTS', .7).pulls(c, 'SUPPLIERS').pulls(c, 'PAYMENTS').passes(c, 'PHONE LOG').pulls(c, 'CARDS').pulls(c, 'PRACTICE').pulls(c, 'BOOK'); const b = he.t + .15; he.shows('front', b).salute(b, 1.05);
    T.go({ room: 'files', x: 668, y: 512, zoom: 1.86 }, b + .1, .6); const t = b + 1.45; T.go('house', t, 1.1); T.lamp('ward', t + .9); bird.spreads(t + 1.15); says(T, bird, 'PHONE LOG!', t + 1.25, { cap: 200 }); he.shows('side', t + 1.7).does('down', t + 1.7).looks('a', t + 1.7, -20); T.door('till', 'locked', t + 1.9);
    T.go({ room: 'files', x: 860, y: 520, zoom: 1.24 }, t + 2.7, .9); he.looks('a', t + 3.3, 0).pulls(c, 'PHONE LOG', t + 3.6); he.looks('front', t + 4.4).salute(t + 4.55, 1);
  },
} });
