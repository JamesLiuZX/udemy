// "How to Learn Anything With AI: 3 Lines and an Orange". The film, scene by scene. Its look is world.js, the things that come back are things.js; one file for each act.
// Every number comes from data.json (made by data.py from our own runs); real answers are copied with lab/pick.py into assets/.
import { kitchen, shot, read } from './world.js';
import { endCard } from 'kit/receipt.js';

const { quizzes } = await read('../data.json');

/** An act that isn't there yet, or that has a mistake in it, leaves its scenes as an empty table with a clear message: the others can go on working. */
const act = async n => { try { return (await import(`./act${n}.js`)).default; } catch (e) { console.warn(`act${n}.js: ${e.message}`); return {}; } };
const drawn = Object.assign({}, ...await Promise.all([1, 2, 3, 4].map(act)));
const ALL = ['ask', 'promise', 'school', 'college', 'plain', 'lines', 'sydney', 'orange', 'right', 'hole', 'torch', 'days', 'week', 'quiz', 'open', 'notes', 'cost', 'limits', 'again', 'take'];
const empty = id => s => { shot(s, 0, null); s.fail(`the scene "${id}" isn't drawn yet`); };

/** The end card. The bars at its foot are the 60 quizzes, one bar each: how many of the ten questions the longest answer got right. */
const receipt = s => { shot(s, 0, null); endCard(s, {
  title: 'Three lines\nand an orange', rows: [['Answers read', '670'], ['Quizzes counted', '60'], ['Just asked: told us', '40 of 40'], ['Three lines: told us', '0 of 40']], right: 'Half\nToo often it asked two at once',
  take: "Don't tell me.\nAsk me.", bed: 'warm', field: '#1f56c8', hotColor: '#d9601a', code: quizzes.map(q => q.score), hot: quizzes.flatMap((q, i) => q.score >= 5 ? [i] : []), codeNote: '60 quizzes', foot: 'Our own tests, 24 December 2026, with Claude',
}); };

export default kitchen({ voiceLabel: { text: 'Computer voices', at: -0.3, dur: 9.6 }, scenes: { ...Object.fromEntries(ALL.map(id => [id, empty(id)])), ...drawn, receipt } });
