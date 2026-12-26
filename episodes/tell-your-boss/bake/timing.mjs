// Writes the two hand-made timing files again (build/ is not in git): node episodes/tell-your-boss/bake/timing.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
const out = new URL('../build/', import.meta.url), put = (name, o) => { mkdirSync(out, { recursive: true }); writeFileSync(new URL(name, out), JSON.stringify({ fps: 30, ...o }) + '\n'); console.log(name, o.duration + ' s'); };

// bench-move.js: one scene, and the words as if somebody said them
const said = [['An', 2.45], ['AI', 2.62], ['wrote', 2.95], ['the', 3.22], ['first', 3.36], ['draft.', 3.72], ['I', 4.35], ['checked', 4.52], ['every', 4.92], ['departure.', 5.28]];
put('bench-timing.json', { duration: 18, title: 'bench-move', scenes: [{ id: 'move', start: 0, end: 18, words: said.map(([w, s]) => ({ w, s, e: +(s + 0.2).toFixed(2) })), cues: {} }] });

// bench-verbs.js: one verb a scene
let t = 0; const verbs = { peel: 4.5, unfold: 4, punch: 4.5, grow: 4, strike: 4.2, swap: 4.5, outside: 7, measure: 5.2, crowd: 3.4, strip: 3.2, wait: 4.4, count: 4, rub: 4.4, twice: 3.6, tip: 3.8, dive: 5.4, words: 5 };
const scenes = Object.entries(verbs).map(([id, d]) => { const start = t; t = +(t + d).toFixed(2); return { id, start, end: t, words: [], cues: {} }; });
put('bench-verbs.json', { duration: t, title: 'verbs', scenes });
