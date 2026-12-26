import { paperhouse, theatre, room, chest, says, washing, house, harbour, admiral, patients, caretaker, crake } from './world.js';
export default paperhouse({ scenes: {
  a(s) { const T = theatre(s, 'files'); room(T, 'files'); T.lamp('files', 0); chest(T, { open: ['CLIENTS', 'SUPPLIERS', 'PAYMENTS', 'CARDS', 'PRACTICE', 'BOOK'] }); caretaker(T, { space: 'files', x: 1500, keys: true, facing: -1 }).does('salute', 0); },
  b(s) { const T = theatre(s, 'files'); room(T, 'files'); chest(T, { open: ['CARDS'] }); },
  c(s) { const T = theatre(s, 'ward'); room(T, 'ward'); T.lamp('ward', 0); const P = patients(T); says(T, P.admiral, 'PHONE LOG!', 0, { cap: 110 }); caretaker(T, { space: 'ward', x: 640, facing: 1 }).looks('a', 0, -8); },
  d(s) { const T = theatre(s, 'house'); house(T); harbour(T, {}); T.lamp(['post', 'ward', 'name', 'attic'], 0); const A = admiral(T).spreads(0); says(T, A, 'PHONE LOG!', 0, { cap: 210 }); },
  e(s) { const T = theatre(s, { x: 760, y: 420, zoom: .8 }); house(T); harbour(T, {}); T.lamp('all', 0); washing(T, { n: 16, from: [-150, 420], to: [390, 250], each: 0, sag: 70, k: .8 }); },
} });
