// The whole map: one bus ride, eight stops, one piece of wire. The joints of the full course (script.md says which film stands between which two).
import open from './scenes/open.js';
import check from './scenes/check.js';
import write from './scenes/write.js';
import learn from './scenes/learn.js';
import marked from './scenes/marked.js';
import tell from './scenes/tell.js';
import keys from './scenes/keys.js';
const later = s => {};
export default { theme: 'base', voiceLabel: { at: 1, dur: 7.5 }, scenes: { open, check, write, learn, marked, tell, keys, home: later, ticket: later, again: later, receipt: later } };
