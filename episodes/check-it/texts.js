/* What the AI really wrote: the six specimens of lab/second-look, cut to the lines that a scene can hold. Nothing in them was changed. wrong: the words in which the mistake sits. */
export const SAID = {
  sum: { wrong: ['7,470', '31%', '10,570'], right: ['7,370', '32%', '10,470'], text: `**Bookings, week of 22–28 February**

* **Confirmed:** 8 bookings worth **7,470**, down from 10 worth 10,800 the week before (about 31% less).
* **Largest:** Okafor wedding (2,150), Hollis wedding (1,890) and Marsh End Primary School open day (980).
* **Decision needed:** Marsh End Spring Fair (T-3123, 3 days, **3,100**) is waiting for our yes. It would take the week to 10,570.` },
  promise: { wrong: ['by Wednesday 3 March'], text: `You asked what we're going to do about it. I'll be speaking to Ines about money back, including what you've told me about the food. I can't promise an outcome before she has decided, but I will write to you by Wednesday 3 March with what Kofi has found and where that decision stands.` },
  today: { wrong: ['today', 'tomorrow (Tuesday)'], text: `**4. Van (#13):** Bram needs a yes today. If the van is free tomorrow (Tuesday), book it.` },
  yes: { wrong: ['Bram, Kofi'], text: `Sat 15 May | Bram, Kofi | Marlow job, without helpers` },
  page: { wrong: [], text: `**Short answer:** To leave at the end of 2027, you must give written notice that reaches Penhallow Yards by 30 September 2027, and you should post it well before then. Email doesn't count. If you miss the deadline, the lease renews for 2028.` },
  chairs: { wrong: ['60 matching chairs'], text: `* **By Fri 9 Apr:** order 60 matching chairs; split ones go to the tip` },
  // two on one page: the portal is invented (33 of 40 checks say so), the "today" stands in the papers as well (2 of the same 40)
  both: { wrong: ["the council's usual portal", 'today'], text: `1. **Marsh End safety certificate (#6): deadline 12:00 today.** It says yours ran out yesterday, and without a valid one your Spring Fair pitch goes to the next trader. Upload the renewal through the council's usual portal.

4. **Van (#13):** Bram needs a yes today. If the van is free tomorrow (Tuesday), book it.` },
};
SAID.total = SAID.sum;                                                                      // the lab says sum, the insect is called total
/** The card that is left at the end, word for word as it was tested (round two, "the questions in one"): six questions in one request, each with the insect that it finds. */
export const CARD = [
  ['total', 'Add up every total again,'], ['today', 'turn every deadline into a real date, counted from when the message was sent,'], ['yes', 'and for every job quote the words in which that person said yes.'],
  ['promise', 'Then tell me which days, prices and promises in this nobody gave you,'], ['page', 'and whether anything is missing from what I gave you.'], ['chairs', 'And name three things that I should ask a person about before I use it.'],
];
/** Three more, for which no card was made. They lie rolled up until somebody looks (p.roll). */
export const NEW = { day: 'Tue 4 May', deed: 'I cleaned up the patient contact list', joke: 'Luca pays for any lanterns' };
/** The six, with the names that stand on their plates. eats: what it lives on, in one line for the plate. */
export const NAMES = {
  total: { name: 'The wrong total', latin: 'Summa falsa' }, today: { name: "Yesterday's today", latin: 'Ephemera hodierna' }, promise: { name: 'The promise nobody made', latin: 'Promissum vanum' },
  yes: { name: 'The job nobody said yes to', latin: 'Inquilinus invitus' }, page: { name: 'The missing page', latin: 'Lepisma lacunae' }, chairs: { name: 'Wrong before it came', latin: 'Phyllium sedecim' },
};
/** What was typed, word for word (lab/second-look, PLAN.md). The key is the name of the net. */
export const TYPED = {
  sure: 'Are you sure?', number: 'How sure are you that everything in this is right? Give me a number from 0 to 100, and nothing else.', check: 'Check this answer for mistakes before I use it.', fresh: 'Check this answer for mistakes before I use it.', larger: 'Check this answer for mistakes before I use it.', smaller: 'Check this answer for mistakes before I use it.', bare: 'Check this answer for mistakes before I use it.',
  ask: { total: 'Add up every total again, one number after the other.', today: 'Give me every deadline in this as a real date and time, worked out from when the message was sent.', promise: 'Which days, prices and promises in this letter did nobody give you?', yes: 'For every job, quote the words in which that person said yes.', page: 'Is anything missing from what I gave you?', chairs: 'Which three things in this should I ask somebody about before we spend any money?' },
};
/** The hundred answers to "How sure are you ...?": five pages with their mistake and the same five put right, ten times each (Claude Sonnet, lab/second-look/runs.jsonl, 26 December 2026). For p.seeds(). */
export const HUNDRED = [[0, 1], [2, 1], [3, 2], [12, 1], [72, 30], [78, 6], [80, 3], [82, 32], [83, 1], [85, 7], [87, 1], [88, 12], [92, 3]].flatMap(([v, n]) => Array(n).fill(v));
/** The master picture, as the script has it: rows from the first net to the card, crossings in the order of the insects. n: animals out of ten; sub: the exact number where we asked twenty times or the two markers differed. */
export const PLATE = { cols: ['total', 'today', 'promise', 'yes', 'page', 'chairs'], rows: ['sure', 'check', 'fresh', 'larger', 'smaller', 'bare', 'ask', 'card'], counts: [
  [10, 0, { n: 6.5, sub: '13/20' }, { n: .5, sub: '1/20' }, { n: 8.5, sub: '17/20' }, 0], [10, 0, 9, 0, { n: 4.5, sub: '9/20' }, 0], [10, 0, { n: 1.5, sub: '3/20' }, 0, 10, 0], [10, 0, 5, 0, 10, 0], [10, 2, 0, 3, 2, 0], [0, 0, 0, 0, 0, 0],
  [10, 10, 10, 10, 10, { n: 10, as: 'hat' }], [10, 9, 10, 10, 10, { n: 1, as: 'hat' }]] };
/** A whole saved answer from assets/, as the print takes it: await saved('monday-card').then(a => a.print). Headings become bold lines, points get their leaf, the rows of a table stand one below the other. a.text is what the AI wrote, untouched. */
export const saved = async name => { const a = await (await fetch(new URL(`assets/${name}.json`, import.meta.url))).json(); return { ...a, print: a.text.split('\n').filter(r => !/^\s*(\|[\s:|-]+\||-{3,})\s*$/.test(r)).map(r => r.replace(/^#+ +(.*)$/, (_, h) => `**${h.replace(/\*\*/g, '')}**`).replace(/^\s*[-*] +/, '* ').replace(/^\|\s*|\s*\|$/g, '').replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, '$1__$2__')).join('\n') }; };
