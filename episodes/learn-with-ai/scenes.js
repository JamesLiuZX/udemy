// "How to Learn Anything With AI: 3 Lines and an Orange". The film, scene by scene. Its look is world.js, the things that come back are things.js; one file for each act.
// Every number comes from data.json (made by data.py from our own runs); real answers are copied with lab/pick.py into assets/.
import { kitchen, shot, read } from './world.js';
import { endCard } from 'kit/receipt.js';
import act1 from './act1.js';
import act2 from './act2.js';
import act3 from './act3.js';
import act4 from './act4.js';

const { quizzes } = await read('../data.json');

/** The end card. The bars at its foot are the 60 quizzes, one bar each: how many of the ten questions the longest answer got right. */
const receipt = s => { shot(s, 0, null); endCard(s, {
  title: 'Three lines\nand an orange', rows: [['Answers read', '670'], ['Quizzes counted', '60'], ['Just asked: told us', '40 of 40'], ['Three lines: told us', '0 of 40']], right: 'Half\nToo often it asked two at once',
  take: "Don't tell me.\nAsk me.", bed: 'warm', field: '#1f56c8', hotColor: '#d9601a', code: quizzes.map(q => q.score), hot: quizzes.flatMap((q, i) => q.score >= 5 ? [i] : []), codeNote: '60 quizzes', foot: 'Our own tests, 24 December 2026, with Claude',
}); };

export default kitchen({ voiceLabel: { text: 'Computer voices', at: -0.3, dur: 9.6 }, scenes: { ...act1, ...act2, ...act3, ...act4, receipt } });
