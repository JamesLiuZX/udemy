import { paperhouse, theatre, house, room, harbour, beam, caretaker, crake, joan, admiral, patients, rack, falls, envelope, nights, roll, sheet, wall, rule, ask, puppet, ring, animal, iron, padlock, hardware } from './world.js';
const night8 = 'ppppppppppppppp' + 'bb' + 'ff' + 'tt' + 'fff' + 'fff' + 't' + 'f' + 'bb' + 'ff' + 'bb' + 'f' + 'F' + 't' + 't' + 'T' + 'hhhhhhh' + 'wwwwwww';
export default paperhouse({ scenes: {
  harbour(s) { const T = theatre(s, 'harbour'); house(T); harbour(T, { boats: [{ what: 'trawler', x: -430, y: 1030, depth: 1, k: .8, light: 1 }, { what: 'buoy', x: -900, y: 900, depth: 20, k: .9 }] }); T.lamp(['book', 'phone', 'ward', 'post', 'till', 'files', 'name', 'attic'], 0); beam(T, { start: .06 }); },
  master(s) { const T = theatre(s, 'house'); house(T); harbour(T, {}); T.lamp(['post', 'phone', 'name', 'files', 'ward'], 0).door('till', 'locked').door('files', 'shut').door('ward', 'ajar'); caretaker(T, { space: 'post', x: 1200, keys: true }); },
  till(s) { const T = theatre(s, 'till'); room(T, 'till'); T.lamp('till', 0); const he = caretaker(T, { space: 'till', x: 300, keys: true }); he.arms({ uF: 62, lF: 40 }, 0).picks('till', 0); },
  ward(s) { const T = theatre(s, 'ward'); room(T, 'ward'); T.lamp('ward', 0); const P = patients(T); P.admiral.spreads(0); },
  evening(s) { const T = theatre(s, { x: 640, y: 640, zoom: 1.9 }); house(T); harbour(T, {}); T.lamp(['post', 'name'], 0); crake(T, { x: 560, y: 850, k: .3, depth: -1 }); joan(T, { x: 800, y: 850, k: .29, depth: -1.2 }); caretaker(T, { x: 690, size: 118, depth: -1.3, keys: true }); },
  rack(s) { const T = theatre(s, 'post'); room(T, 'post'); T.lamp('post', 0); rack(T); falls(T, 3, 5.3); caretaker(T, { space: 'post', x: 700 }); },
  nights(s) { const T = theatre(s, 'house'); harbour(T, {}); nights(T, { bad: [3, 8, 12, 17, 18], y: 800 }); },
  roll(s) { const T = theatre(s, 'house'); harbour(T, {}); roll(T, { night: night8 }); },
  letter(s) { const T = theatre(s, 'post'); room(T, 'post'); T.lamp('post', 0); sheet(T, 'letter', '<p class="head">Marrowby Dental Supplies</p><p>Dear Dr Crake,</p><p>please find our invoice 20731 for £1,286.40. We have changed our bank. From today, please pay into our new account: 7712 0945.</p><p>With kind regards, Accounts</p>', { rot: -1.2 }); },
  rules(s) { const T = theatre(s, 'till'); room(T, 'till'); T.lamp('till', 0); rule(T, 'till', 'PAY ONLY WHAT WE KNOW', 0); },
  ask(s) { const T = theatre(s, 'phone'); room(T, 'phone'); T.lamp('phone', 0); ask(T, 'phone', 0); },
  big(s) { const T = theatre(s, 'house'); wall(T, { rows: ['14'], cap: 640, x: 960, y: 860 }); caretaker(T, { x: 700, y: 862, size: 300, depth: .6 }); },
  lock(s) { const T = theatre(s, { room: 'till', x: 960, y: 640, zoom: 2 }); room(T, 'till'); T.lamp('till', 0).door('till', 'locked'); },
} });
