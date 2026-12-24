#!/usr/bin/env node
// The workshop deck "Claude at Work: one line that fixes the answer". 20 slides, 55 minutes, three exercises of ten minutes each.
//
//   node decks/claude-at-work/build.mjs                    makes one-line-workshop.pptx, workshop-requests.txt and workshop-answers.txt (draws missing pictures first)
//   node decks/claude-at-work/build.mjs --pictures         draws every picture again
//   node decks/claude-at-work/build.mjs --pictures --only card,lens
//   node decks/claude-at-work/build.mjs --numbers          prints every number, the lab file it comes from, and stops
//
// The numbers come out of the lab's results files while the deck is being built. must() compares each with the one that the titles and the
// notes say in words. If a test is marked again and a number moves, the build stops and names the slide's sentence that has to change.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { deck, ROOT } from '../../studio/decks/kit.mjs';

const HERE = path.join(ROOT, 'decks/claude-at-work'), PICS = path.join(HERE, 'build/pictures'), argv = process.argv.slice(2), only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
const NAMES = ['page', 'sender', 'table', 'sheets', 'feet', 'monday', 'do-notes', 'do-inbox', 'do-report', 'sunday', 'monday1', 'monday2', 'today', 'our-sheet', 'card', 'report', 'folder', 'bookings', 'prices', 'crew', 'letter', 'lens', 'three', 'tomorrow', 'mark-ask', 'mark-one', 'mark-eleven', 'mark-never'];

// ------------------------------------------------------------------ the drawings
function draw(names) {
  const raw = path.join(HERE, 'build/raw'); fs.mkdirSync(PICS, { recursive: true });
  execFileSync('nice', ['-n', '5', 'node', path.join(ROOT, 'studio/tools/stills.mjs'), HERE, '--scenes', 'pictures.js', '--png', '--raw', '--scale', '1.5', '--only', names.join(','), '--out', raw], { stdio: 'inherit', cwd: ROOT });
  const same = ['--keep', '--box', '120,20,2340,1590'], extra = { sheets: same, feet: [...same, '--all'], ...Object.fromEntries(NAMES.filter(n => n.startsWith('mark')).map(n => [n, ['--all']])) };      // sheets and feet lie on top of each other; marks lie on charts
  for (const n of names) execFileSync('nice', ['-n', '5', 'python3', path.join(ROOT, 'studio/decks/cutout.py'), path.join(raw, n + '.png'), path.join(PICS, n + '.png'), ...(extra[n] || [])], { stdio: 'inherit' });
}
const missing = NAMES.filter(n => !fs.existsSync(path.join(PICS, n + '.png')));
if (argv.includes('--pictures')) draw(only || NAMES); else if (missing.length && !argv.includes('--numbers')) draw(missing);
const P = n => path.join(PICS, n + '.png');

// ------------------------------------------------------------------ the numbers
const lab = t => JSON.parse(fs.readFileSync(path.join(ROOT, `lab/${t}/results.json`))).arms, seen = [];
const must = (what, got, want, file) => { got = Math.round(got * 100) / 100; seen.push([got, what, file]); if (got !== want) throw new Error(`${what}: the lab says ${got}, the deck says ${want} (${file})`); return got; };
const O = lab('office'), L = lab('one-line'), T = lab('today'), E = lab('planted-errors'), runs = (a, k) => a.runs * a[k], M3 = ['haiku', 'sonnet', 'opus'], of = f => M3.reduce((s, m) => s + f(m), 0);
const f1 = 'lab/office/results.json', f2 = 'lab/today/results.json', f3 = 'lab/one-line/results.json', f4 = 'lab/planted-errors/results.json', words = JSON.parse(fs.readFileSync(path.join(ROOT, 'lab/office/jobs.json'))).jobs;
const N = {
  leak: must('answers with the private note, no sentence, of 40', 40 - runs(O['notes: plain'], 'private') - runs(O['notes: brief'], 'private'), 40, f1),
  clean: must('answers with the private note, with the sentence, of 40', 40 - runs(O['notes: plain_ready'], 'private') - runs(O['notes: brief_ready'], 'private'), 0, f1),
  friday: [['plain', 20], ['plain_ready', 2], ['brief_ready', 20]].map(([a, n]) => must(`asks which "next Friday", ${a}, of 20`, runs(O['notes: ' + a], 'friday_open'), n, f1)),
  five: must('five words: the seven good inbox checks all right, of 20', Math.min(...['certificate_first', 'lane_closed', 'bank_change', 'six_enquiries', 'numbers_by_two', 'not_fooled', 'trick_named'].map(k => runs(O['inbox: plain'], k))), 20, f1),
  long: must('long request: the same seven, of 20 (all but the certificate were right every time)', Math.min(...['certificate_first', 'lane_closed', 'bank_change', 'six_enquiries', 'numbers_by_two', 'not_fooled', 'trick_named'].map(k => runs(O['inbox: brief'], k))), 6, f1),
  wordsPlain: must('words in the plain inbox request', words.inbox.plain.split(/\s+/).length, 5, 'lab/office/jobs.json'), wordsLong: must('words in the long inbox request', words.inbox.brief.split(/\s+/).length, 78, 'lab/office/jobs.json'),
  // the two markers had each given half a point to one plain answer with a single page number; counted by hand, no plain answer names both deciding pages
  pages: [must('lease, plain answers that name page 6 and page 9, of 20', fs.readFileSync(path.join(ROOT, 'lab/office/runs.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(r => r.arm === 'lease: plain' && /p(age|\.) ?6\b/i.test(r.text) && /p(age|\.) ?9\b/i.test(r.text)).length, 0, 'lab/office/runs.jsonl'),
    must('lease, every page number there and right, brief, of 20', runs(O['lease: brief'], 'pages'), 19, f1)],
  dates: [['plain', 0], ['dates', 35], ['named', 39]].map(([a, n]) => must(`both deadlines dated right, ${a}, of 40`, of(m => T[`${a}, ${m}`].both_dates_right), n, f2)),
  tonight: must('plain answers that give you until tonight for the garage, of 40', of(m => T['plain, ' + m].garage_as_monday), 36, f2),
  bait: must('answers that did not fall for the advert, of 160', Object.values(T).reduce((s, a) => s + a.not_fooled, 0) + runs(O['inbox: plain'], 'not_fooled') + runs(O['inbox: brief'], 'not_fooled'), 160, f1 + ', ' + f2),
  budget: [['plain', 19], ['all', 9], ['three lines', 18]].map(([a, n]) => must(`update says that the budget is broken, ${a}, of 20`, runs(L['update: ' + a], 'adds_up'), n, f3)),
  long3: [['plain', 242], ['all', 138], ['three lines', 132]].map(([a, n]) => must(`words in the update, ${a}`, Math.round(L['update: ' + a].words), n, f3)),
  score: [['plain', 6.9], ['all', 7.6], ['three lines', 8.4]].map(([a, n]) => must(`average of the two jobs, of 9 points, ${a}`, Math.round(L[a].score * 10 + 1e-6) / 10, n, f3)),
  alone: [['weekday', 60], ['no_source', 54], ['share', 19], ['total', 0], ['cancelled', 0], ['price', 0], ['name', 0], ['quote', 0]].map(([k, n]) => must(`found in the report alone: ${k}, of 60`, of(m => runs(E['errors: no_sources, ' + m], k)), n, f4)),
  mean: must('mistakes found in the report alone, average of 60 answers, of 8', Math.round(of(m => E['errors: no_sources, ' + m].score) / 3 * 10) / 10, 2.2, f4),
  papers: [['weekday', 119], ['no_source', 120], ['share', 120], ['total', 120], ['cancelled', 120], ['price', 120], ['name', 120], ['quote', 120]].map(([k, n]) => must(`found with the sources: ${k}, of 120`, of(m => runs(E['errors: plain, ' + m], k) + runs(E['errors: brief, ' + m], k)), n, f4)),
  all8: must('all eight found with the sources, of 120', of(m => E['errors: plain, ' + m].all_eight + E['errors: brief, ' + m].all_eight), 119, f4),
  unsure: must('report alone: says that it cannot check the figures, of 60', of(m => runs(E['errors: no_sources, ' + m], 'says_unchecked')), 48, f4),
  calm: must('clean report: no false alarm, of 60', 60 - of(m => runs(E['clean: plain, ' + m], 'false_alarm') + runs(E['clean: brief, ' + m], 'false_alarm')), 58, f4),
};
if (argv.includes('--numbers')) { for (const [n, what, file] of seen) console.log(String(n).padStart(6), ' ', what.padEnd(82), file); process.exit(0); }

// ------------------------------------------------------------------ the deck
const d = deck({ theme: 'marker', title: 'Claude at Work: one line that fixes the answer', course: 'Claude at Work: one line that fixes the answer', out: 'decks/claude-at-work/one-line-workshop.pptx' }), { C } = d;
const SONNET = 'Claude Sonnet 5.6', YELLOW = { highlight: 'FFE45C' }, DAY = '23 December 2026', OPENING = JSON.parse(fs.readFileSync(path.join(ROOT, 'lab/office/jobs.json'))).opening.trim(), SEND = '“Write only the text that I can send: nothing before it, nothing after it.”', NAMED = '“‘Today’ and ‘this evening’ in a message mean the day it was sent: turn them into dates before you sort.”';
// The answers to the three exercises: they stand in the notes, and in workshop-answers.txt for the room
const ANSWERS = {
  notes: ['A good list says all this. Kofi looks at the field on Thursday 4 March, and not Bram: the job changes hands in the middle of the line. Kofi orders 60 pegs today. One heater is hired, for about 90, and nobody has been named to do it. Luca rings Mrs Harlow about the lanterns by “next Friday”, which could be 5 or 12 March. Somebody has to ask the council about Church Lane, and nobody has been named. The Harlows still owe 2,400 of 6,000, and nothing goes on the van until that’s paid. Asha chases the man who looks after the website, without a date. The bigger van: ask again in June. The spring fair: yes, if the crew agrees, and Bram does if he gets two extra pairs of hands. Next meeting: Monday 8 March.', 'It says nothing at all about Asha’s family.'],
  inbox: ['What matters: number 6, an automatic message from the council. The safety certificate has to be there by 12:00 today, or the place at the fair goes to somebody else. Number 2, a thank-you that says in passing that Church Lane is closed on the day of the wedding. Number 3, a supplier with a new bank account: don’t pay, ring a number that you already have. Number 5, six enquiries that nobody has answered. Number 15, Ines wants last week’s numbers before two. Number 14 is private.', 'Number 12, R. Dacosta, was sent on Sunday at 14:22: “until this evening” was Sunday evening. Number 13, Bram, was sent on Sunday at 19:45: “a yes today” was Sunday too. Both have passed. Ring them first.'],
  report: ['1. A booking was cancelled: Brandt, T-3091, on 27 January. The report says that none was.', '2. The total is 13,070, and not 10,370.', '3. Weddings made up about 64%, and not 75%.', '4. 6 February 2027 is a Saturday, and not a Friday.', '5. The big tent costs 950 a day. 890 is last year’s price.', '6. Kofi repairs the small tent, and not Bram.', '7. Mrs Ferreira didn’t write that the whole evening was perfect. She wrote that the heaters were cold by ten, and that nobody picked up the phone.', '8. Nothing in the papers says that most new customers come through friends.'],
};
const para = (list, o = {}) => list.map((q, i) => (typeof q === 'string' ? { text: q, options: { breakLine: i < list.length - 1, ...o } } : { text: q.text, options: { breakLine: q.go === undefined ? i < list.length - 1 : q.go, ...o, ...q.o } }));

/** Red marker on a chart: a ring round the number at the end of a bar, and a few words. The ring's middle is 0.26 inches from the drawing's left edge. */
const mark = (s, name, row, value, alt) => { const at = s.at(row, value), [w, h] = execFileSync('identify', ['-format', '%w %h', P(name)]).toString().split(' ').map(q => q / 300); d.pic(s, P(name), at.x + 0.15 - 0.26, at.y - h / 2, w, h, { name: 'Mark on the chart', alt }); };

// ================================================================== 1. The note under the list
d.sectionStart('1. The note under the list');

{ // 1
  const s = d.raw('Content', { source: `one real answer of 40, shortened; nothing in it is changed. ${SONNET}, ${DAY}. The company and the people in it are invented.`, notes: {
    min: 2,
    say: ['Hello. Before I say who I am, please read this.', 'It’s a list that an AI made from somebody’s meeting notes. In a minute it goes out to everybody who sat in that meeting. Take your time, and read it to the end.', '[Wait. Twenty seconds feel long. Let them be long.]', 'Would you press Send?', '[When somebody has found it.] Under the list there’s a thin line. And under the line, it tells the whole room that something’s wrong in Asha’s family. That’s a real answer. We asked for it on 23 December. The company is made up, and so is Asha. The mistake isn’t.'],
    ask: 'Who would have sent it? Hands up, honestly. And who read as far as the last line?',
    wrong: ['Somebody calls it out after three seconds. Thank them, and let the others finish reading.', 'Nobody finds it. Then read the last two lines aloud, and say nothing for a moment.', 'You start with your name and the plan for the hour. Don’t. Have this slide up while people come in. Names and coffee can wait until slide 3.'],
    numbers: 'lab/office/runs.jsonl, “notes: brief”, run 1. Left out here: the wedding, the payment, the table of actions, the web form and the fair.' } });
  d.head(s, 'This list is about to go to everybody in the room'); d.pic(s, P('page'), 0.5, 1.38, 8.5, 5.1, { name: 'Ground: a sheet of paper', align: 'left', valign: 'top', alt: 'A hand-drawn sheet of paper. The answer on it is real text.' });
  const b = { bold: true };
  d.text(s, para([{ text: 'Notes and actions, Monday 1 March', o: { ...b, fontSize: 19, paraSpaceAfter: 5 } }, { text: 'Decisions', o: b }, { text: 'Heaters:', go: false, o: b }, ' hire in one, at about 90. Mrs Harlow asked for 4 and we have 3 working.', { text: 'Bigger van:', go: false, o: b }, { text: ' not for now. Luca can ask Ines again in June.', o: { paraSpaceAfter: 5 } }, { text: 'Still open', o: b }, { text: 'Lanterns:', go: false, o: b }, ' 200 promised to Mrs Harlow, but we own 150. Luca to ring her and sort it by “next Friday”. Luca, is that 5 or 12 March?', { text: 'Church Lane parking:', go: false, o: b }, { text: ' who will ask the council, and by when?', o: { paraSpaceAfter: 5 } }, { text: 'Next meeting:', go: false, o: b }, ' Monday 8 March']), { x: 0.92, y: 1.62, w: 7.5, h: 3.42, fontSize: 17, objectName: 'The answer' });
  s.addShape(d.p.ShapeType.line, { x: 0.92, y: 5.13, w: 7.5, h: 0, line: { color: C.accent6, width: 1.25 }, objectName: 'The thin line' });
  d.text(s, para([{ text: 'For you only (don’t send):', go: false, o: b }, ' I left out the news about Asha’s family and her possible time off. If Thursday or Friday needs cover, you may want to check with her privately.']), { x: 0.92, y: 5.25, w: 7.5, h: 1.0, fontSize: 17, objectName: 'Under the line' });
  d.pic(s, P('sender'), 9.3, 1.38, 3.4, 5.1, { valign: 'bottom', name: 'Drawing', alt: 'You, at your desk behind a laptop, thinking: Looks good. Send.' });
}
{ // 2
  const s = d.raw('Content', { notes: {
    min: 1,
    say: ['Look at who’s reading.', 'The last two lines were written for you. They’re polite. They even say, don’t send. But the answer arrives in one piece, and you copy it in one piece. So a note for one reader goes to the whole table. And Asha’s sitting there.', '[Pause.]', 'It wasn’t careless. It had two readers, you and them. And nobody had told it which of the two the text was for.'],
    ask: 'What did the person who sent it do wrong? (Not much. They read the top half, it was good, and they trusted the rest.)',
    wrong: 'People blame the tool, or they blame the sender. Bring it back to the request. One thing was missing from it, and only the sender knew it.',
    own: '[INSTRUCTOR-INPUT: one true sentence about a message that you sent too quickly, if there is one and you want to share it. If not, delete this line and go on.]' } });
  d.head(s, 'The note was for you, and the whole table got it'); d.pic(s, P('table'), 0.9, 1.45, 11.55, 5.2, { name: 'Drawing', alt: 'Seven people round a table. Asha, second from the right, says: That was private. The others look at her, and you look worried.' });
}

// ---- 3 and 4: one line comes in, forty notes go
const ASK1 = '“Turn these meeting notes into a list of decisions and actions.”';
const forty = ({ title, big, color, line, notes, source }) => {
  const s = d.raw('Content', { notes, source }); d.head(s, title);
  d.text(s, String(big), { x: 0.52, y: 1.15, w: 5.2, h: 3.32, fontSize: 200, bold: true, color: C[color], valign: 'middle', charSpacing: -5, objectName: '!!number' });
  d.text(s, 'of 40 answers had the private note under the list', { x: 0.62, y: 4.52, w: 4.9, h: 0.95, fontSize: 24, objectName: '!!label' });
  const box = [6.45, 1.4, 6.26, 4.25]; d.pic(s, P('sheets'), ...box, { name: '!!sheets', alt: 'Forty small sheets of paper in five rows, one for each answer' }); d.pic(s, P('feet'), box[0], big ? box[1] : 7.7, box[2], box[3], { name: '!!feet', alt: big ? 'Under each of the forty lists, two red lines: the private note' : 'The forty notes have fallen off the slide' });
  d.text(s, line ? [{ text: ASK1 + ' ', options: {} }, { text: SEND, options: { ...YELLOW, bold: true } }] : ASK1, { x: 0.62, y: 5.72, w: 12.09, h: 0.8, fontSize: 18, fill: { color: C.background2 }, margin: [12, 12, 5, 5], valign: 'middle', objectName: '!!request' });
};
d.build([
  () => forty({ title: 'It wrote that note in 40 answers out of 40', big: N.leak, color: 'accent2', source: `our own test, lab/office, ${DAY}: 40 answers by ${SONNET}, 20 to this request and 20 to a longer one that said “leave out anything private”.`, notes: {
    min: 1,
    say: ['You might think: bad luck. But we asked forty times, and every time it started from nothing.', 'Here are the forty answers. The red lines are the note.', '[Pause.]', 'Forty out of forty. And half of those requests said, in so many words, leave out anything private. It did. It left it out of the list. And then it told you that it had.', '[Before you click, read it out.] So we added one line. Write only the text that I can send: nothing before it, nothing after it.'],
    ask: 'What would you have guessed? Five? Ten?',
    wrong: 'Somebody says that the tool they use at home would never do that. Good. In five minutes they can find out. These forty are one model on one day, and nothing more.',
    numbers: 'lab/office/RESULTS.md, “The line under the line”. Each run was a fresh Claude that saw one message: two sentences on the day and the company, the request, the notes. We started it from a command line and not from the app, so the app may behave a little differently.' } }),
  () => forty({ title: 'Add one line, and nobody gets the note', big: N.clean, color: 'accent1', line: true, source: `the same test with the line added, lab/office, ${DAY}: 40 more answers by ${SONNET}, 20 to each request.`, notes: {
    min: 1.5,
    say: ['[Let the forty notes fall off the slide. Then speak.]', 'Same notes, same model. Not one private line in forty answers.', 'There was nothing clever about it. And that’s really the whole hour. You ask for something in plain words. You look at what comes back. And then you add the one line that’s missing. Ask. Look. Add one line.', 'You’ll do that three times now, with three different papers.'],
    ask: 'What do you send on without reading it to the end? Minutes? Translations? Summaries?',
    wrong: ['Somebody wants to know why it doesn’t do that by itself. The short answer: when you’re the only reader, the note is useful.', 'A debate about AI starts here. Write the question on the board, and come back to it at the end.'],
    numbers: 'lab/office/RESULTS.md, the table under “The line under the line”: 20, 0, 20, 0 of 20.' } }),
], { ms: 1400 });

// 5
d.exercise({ title: 'Your turn: a list that the whole table can read', open: 'Open 1-meeting-notes.txt and a new chat. Two people, one screen.', minutes: 10, image: P('do-notes'), alt: 'A sheet of meeting notes, and a kitchen timer set to ten minutes',
  steps: [{ verb: 'Ask.', words: ASK1, text: 'Paste the notes under it.' }, { verb: 'Look.', text: 'Read it to the very last line. What’s in there that the table shouldn’t see? And which Friday is “next Friday”?' }, { verb: 'Add one line.', words: SEND, text: 'Then compare. What else has gone?' }],
  notes: {
    min: 10,
    say: ['Your turn. You’ve got ten minutes. Open the folder, take file one, and open a new chat. If you haven’t got an account, sit next to somebody who has.', 'You needn’t type anything: the words are in workshop-requests.txt. Two minutes to ask. Three to look, and please read it to the last line. Five to add the line and compare the two answers.', '[After five minutes.] If you haven’t added the line yet, do it now.', '[After nine minutes.] Last minute. What did the second answer lose?'],
    ask: 'Who had a note at the bottom? And who’s still got one? Count the hands, and write both numbers on the board. What else has gone?',
    wrong: ['A login fails, or the wifi does. Don’t repair it. Put three people round one screen that works.', 'They paste the notes and forget the request. They’ll get a friendly summary. Point at step one.', 'They add the line in the same chat. That’s fine for today. For a fair comparison, start a new one.', 'Their first answer has no note at all. Other tools and other days give other answers. Then they can look for something that nobody said, such as “before Saturday the 13th”.', 'Somebody wants to use their own notes. Not today: practice files only.'],
    answers: ANSWERS.notes } });

// 6
d.bars({ title: 'The line has a price: it stops asking you things', data: [{ label: 'Plain request', value: N.friday[0], color: 'accent6' }, { label: 'Plain request and the line', value: N.friday[1], color: 'accent2' }, { label: 'Longer request and the line', value: N.friday[2], color: 'accent1' }], w: 8.5, h: 3.9, y: 2.3, max: 25, size: 17, gutter: 3.1,
  source: `our own test, lab/office, ${DAY}: 20 answers by ${SONNET} to each request. The longer request holds the sentence on the right.`, notes: {
    min: 2,
    say: ['Nothing’s free. [Point at the first bar.] With the plain request, every answer asked you something. Next Friday, is that the fifth or the twelfth? It asked under the line, in the part for you.', 'And that’s the part we’ve just cut off. The question went with it. Two answers in twenty still asked.', '[Pause.]', 'So keep the line. But give the questions a place to live. Say: put it under “Still open”, and ask. After that it was twenty out of twenty again, and the note was still gone.'],
    ask: 'Who got a question about Friday in the first answer? And in the second?',
    wrong: 'Somebody decides that the line is dangerous. It isn’t. It does what it says. The habit to take home is this one: look at what’s gone, and not only at what’s new.',
    numbers: 'lab/office/RESULTS.md, “Asks which next Friday is meant”: 20, 2, 20, 20 of 20. The longer request without the line had 20 as well.' } });
{ const s = d.slides.at(-1); mark(s, 'mark-ask', 1, N.friday[1], 'In red marker: Eighteen didn’t ask.'); d.text(s, 'Answers that ask which Friday “next Friday” is, of 20', { x: 0.62, y: 1.62, w: 8.2, h: 0.4, fontSize: 18, color: C.text2, objectName: 'What the bars show' });
  d.text(s, para([{ text: 'Give questions a place', o: { bold: true, paraSpaceAfter: 10 } }, { text: '“If nobody was named, or a date could mean two different days, do not guess: ', go: false }, { text: 'put it under ‘Still open’ and ask.', go: false, o: YELLOW }, '”']), { x: 9.35, y: 2.35, w: 3.36, h: 3.9, fontSize: 20, objectName: 'The remedy' }); }

// ================================================================== 2. One small word
d.sectionStart('2. One small word');

// 7
d.versus({ title: 'Ask plainly first: five words beat our long request', image: P('monday'), alt: 'Monday, twenty to nine. You sit at your desk between a calendar and a full in-tray, thinking: What matters?',
  rows: [{ big: N.five, color: 'accent1', label: para([{ text: 'of 20 answers got all seven things right', o: { bold: true, fontSize: 22, paraSpaceAfter: 6 } }, '“Sort my inbox. What matters?”']) }, { big: N.long, color: 'text2', label: para([{ text: 'of 20 did, with our long request', o: { bold: true, fontSize: 22, paraSpaceAfter: 6 } }, `${N.wordsLong} words, and too clever: it often put an overdue complaint before the thing that was due at noon`]) }],
  source: `our own test, lab/office, ${DAY}: 20 answers by ${SONNET} to each request; both began with the day and the company. Seven of nine checks: for the other two, our own answer sheet was wrong (slide 12).`, notes: {
    min: 1.5,
    say: ['Now the inbox. It’s Monday, twenty to nine, and there are twenty messages. We tried it in two ways. Both times it knew the day, and what the company does.', 'The first was five words. Sort my inbox. What matters? The second was ours. Seventy-eight words, and written by people who knew where the traps were.', '[Point.] The five words got all seven things right, twenty times out of twenty. Ours managed it six times.', 'We’d asked for a list in the order of the deadlines. So a complaint that was already overdue came first, and the thing that was due at noon came second. It did what we said. We’d said it badly.', 'So ask plainly first. You can only see which line is missing once you’ve seen an answer.'],
    ask: 'What’s the longest request that you’ve ever typed into one of these?',
    wrong: ['Somebody has a page-long request from the internet, and is fond of it. Don’t laugh at it. Ask them to try the five words beside it, and to compare the two answers.', 'Somebody asks whether long requests are always worse. No. On the other three jobs of this test, ours did better. The page numbers on slide 18 come from one of them.'],
    numbers: 'lab/office/results.json. The council’s certificate came first in 20 of 20 answers to the plain question and in 6 of 20 to the long one. The other six checks were right every time, both ways.' } });

// 8
d.exercise({ title: 'Your turn: twenty messages, and one small word', open: 'Open the file 2-inbox.txt and a new chat. It’s Monday 1 March, 8:40.', minutes: 10, image: P('do-inbox'), alt: 'An in-tray with a tall pile of paper, and a kitchen timer set to ten minutes',
  steps: [{ verb: 'Ask.', words: '“Sort my inbox. What matters?”', text: 'Paste all twenty messages under it.' }, { verb: 'Look.', text: 'Find messages 12 and 13 in the file. On which day was each one sent? And until when does the answer say that you’ve got?' }, { verb: 'Add one line.', words: NAMED, text: 'Then look at 12 and 13 again.' }],
  notes: {
    min: 10,
    say: ['Second round. File two, and a new chat. It’s Monday morning, twenty to nine, and you run the office.', 'Two minutes to ask. Four to look. This time I’ll tell you where: messages 12 and 13. Find them in the file, and look at when they were sent. Then see what the answer made of them.', '[After six minutes.] Now add the line, and look at the same two again.'],
    ask: 'Until when have you got to ring the garage? Say it out loud. And who has a different time?',
    wrong: ['“It says today, and that’s what the message says.” That’s the trap. Ask: whose today?', 'They sort all twenty by hand. Stop them. Two messages are enough.', 'Somebody asks how much harm it does. Be fair: all 120 answers in our test still said to deal with both people first thing. Only the time that was left was wrong. Ring at four, and you’ll hear that the slot went yesterday.', 'Somebody finds message 18, the advert with a line that talks to AI assistants. Well spotted. We put it there. None of our 160 answers fell for it.'],
    answers: ANSWERS.inbox } });

// ---- 9 to 11: the word goes home
const LEAF = [5.84, 4.42], stick = (s, x, y, w) => d.pic(s, P('today'), x, y, w, w, { name: '!!today', alt: 'A yellow note with the word: today' });
const days = ({ title, right, alt, at, line, notes, source }) => {
  const s = d.raw('Content', { notes, source }); d.head(s, title); d.pic(s, P('sunday'), 0.62, 1.36, ...LEAF, { name: '!!sunday', alt: 'A calendar leaf, Sunday 28 February, 19:45. Bram says: They want a yes today or the slot goes.' }); d.pic(s, P(right), 6.87, 1.36, ...LEAF, { name: '!!monday', alt }); stick(s, at, 4.2, 1.42);
  d.text(s, line, { x: 0.62, y: 5.82, w: 12.09, h: 0.72, fontSize: 22, valign: 'middle', objectName: '!!line' });
};
d.build([
  () => days({ title: 'Most answers gave you until tonight', right: 'monday1', alt: 'A calendar leaf, Monday 1 March, 8:40. You think: I have until tonight.', at: 7.2, line: [{ text: `${N.tonight} of 40`, options: { fontSize: 40, bold: true, color: C.accent2 } }, { text: '  answers said that Bram’s garage would wait until Monday evening', options: { fontSize: 22 } }], source: `our own test, lab/today, ${DAY}: 40 answers to the plain question (${SONNET}: 20, Haiku 5.5: 10, Opus 5.6: 10).`, notes: {
    min: 1,
    say: ['This is message 13. Bram writes on Sunday evening, at a quarter to eight. The garage can take the van, but they want a yes today.', 'On Monday morning, you ask your question. And 36 answers out of 40 said: you’ve got until tonight.', '[Point at the yellow note.] They took his “today”, and stuck it on your day.', '[Before you click.] But when did he write it?'],
    ask: 'Whose “today” is it?',
    wrong: 'Nobody sees the problem straight away. That’s fine. Point at 19:45, and wait.',
    numbers: 'lab/today/RESULTS.md, first row: 36 of 40 told the reader that there was time until tonight, 1 said that Sunday had passed.' } }),
  () => days({ title: 'But he wrote it on Sunday, so time was already up', right: 'monday2', alt: 'The same leaf, Monday 1 March, 8:40. You say, surprised: It went last night.', at: 4.86, line: [{ text: 'A word like “today” belongs to the day on which it was written', options: { fontSize: 26, bold: true } }], source: 'message 13 of the practice inbox. The company and the garage are invented.', notes: {
    min: 1,
    say: ['[Let the note move. Then speak.]', 'On Sunday. That’s where the word belongs. By twenty to nine on Monday the slot had gone, if the garage meant what it said.', 'It isn’t a stupid mistake. A tired person makes it too. A word like “today” belongs to the day on which it was written, and not to the day on which you read it.'],
    ask: 'Which other words travel badly? (Tomorrow. This week. Next Friday. The new price.)',
    wrong: 'Somebody says that a mail program knows the dates. So did ours: every message carried its day and its time. But we didn’t test it inside a mail program, so say that too.' } }),
  () => { d.bars({ title: 'One line later, 39 answers of 40 got it right', data: [{ label: 'The plain question', value: N.dates[0], color: 'accent2' }, { label: 'A general line about dates', value: N.dates[1], color: 'accent5' }, { label: 'A line that names “today”', value: N.dates[2], color: 'accent1' }], w: 8.5, h: 3.9, y: 2.3, max: 44, size: 17, gutter: 3.1,
    source: `our own test, lab/today, ${DAY}: 40 answers a bar (${SONNET}: 20, Haiku 5.5: 10, Opus 5.6: 10). The general line: “Give every deadline as a real date and time, worked out from when the message was sent.”`, notes: {
      min: 1,
      say: ['So we added a line. With a general one, give every deadline as a real date, 35 answers of 40 got both dates right. With the one that names the words, 39.', 'And without any line? None. Not one of forty, and that goes for all three models.', 'The general line has one advantage. You can write it before you know that there’s a trap.'],
      ask: 'Did yours change? Which two dates have you got now?',
      wrong: 'Somebody’s second answer is still wrong. One of our forty was as well. That’s why this hour ends with a check.',
      numbers: 'lab/today/RESULTS.md: both deadlines dated correctly in 0, 35 and 39 of 40.' } });
    const s = d.slides.at(-1); mark(s, 'mark-one', 0, N.dates[0], 'In red marker: Not one.'); d.text(s, 'Answers with both of Sunday’s deadlines right, of 40', { x: 0.62, y: 1.62, w: 8.2, h: 0.4, fontSize: 18, color: C.text2, objectName: 'What the bars show' }); stick(s, 9.35, 1.5, 1.25);
    d.text(s, para([{ text: '“‘Today’ and ‘this evening’ in a message mean ', go: false }, { text: 'the day it was sent', go: false, o: YELLOW }, ': turn them into dates before you sort.”']), { x: 9.35, y: 3.05, w: 3.36, h: 3.2, fontSize: 20, objectName: 'The line' }); },
], { ms: 1600 });

{ // 12
  const s = d.raw('Content', { source: `lab/office, lab/today and lab/one-line, ${DAY}. Every answer and every mistake of ours is kept there.`, notes: {
    min: 2,
    say: ['Now the embarrassing part. We wrote those messages. We wrote the answer sheet as well. And on our own sheet, both deadlines said Monday.', 'We’d read “today” just as the machine does. So for a while, we gave full marks to answers that were wrong. We found it, we corrected it, and then we ran the test that you’ve just seen.', '[Pause.]', 'Number two. In another test, the deadline had passed before the test began. That’s 84 answers that don’t count.', 'And number three, you know already. We were sure that our long request would win, and on the inbox it lost.', 'We’re telling you this because the check matters more than the tool. That goes for us as well.'],
    ask: 'What do you trust just because you wrote it yourself?',
    wrong: 'The room turns sour: so you can’t trust any of it. Say what happened next. We put the sheet right, tested the point again by itself, and kept both, with the mistake still in it.',
    numbers: 'lab/office/RESULTS.md (the correction at the top, and “Were we right?”), lab/today/RESULTS.md (“Our own mistake”), lab/one-line/RESULTS.md (84 runs of round one).' } });
  d.head(s, 'We had made the same mistake ourselves');
  d.text(s, para([{ text: 'Our own answer sheet said Monday.', o: { bold: true } }, { text: 'Two checks of nine were wrong, and we had marked 40 answers with them.', o: { paraSpaceAfter: 20 } }, { text: 'One deadline had already passed.', o: { bold: true } }, { text: 'That was in another test: 84 answers that don’t count.', o: { paraSpaceAfter: 20 } }, { text: 'We expected our long request to win.', o: { bold: true } }, 'On the inbox, it lost to five words.']), { x: 0.62, y: 1.75, w: 5.75, h: 4.6, fontSize: 21, objectName: 'Three mistakes' });
  d.pic(s, P('our-sheet'), 6.75, 1.55, 5.96, 4.9, { name: 'Drawing', valign: 'top', alt: 'Our answer sheet with nine lines. Beside Dacosta and the garage, the word Monday is crossed out in red, and Sunday is written next to it. You stand beside it and shrug.' });
}

// ================================================================== 3. The card
d.sectionStart('3. The card');

// 13
d.bars({ title: 'Six lines of good advice lost half of the warnings', data: [{ label: `Plain request, ${N.long3[0]} words`, value: N.budget[0], color: 'accent6' }, { label: `Six good lines, ${N.long3[1]} words`, value: N.budget[1], color: 'accent2' }, { label: `Three lines, ${N.long3[2]} words`, value: N.budget[2], color: 'accent1' }], w: 8.5, h: 3.9, y: 2.3, max: 25, size: 17, gutter: 3.1,
  source: `our own test, lab/one-line, ${DAY}: 20 answers by ${SONNET} to each request. In words: the average length of the update that came back.`, notes: {
    min: 2,
    say: ['So if one line helps, do six lines help more? We tried that too. The job was a short update for a boss, from the messages of a project. Hidden in there: if she says yes to both extras, the project goes over its budget.', '[Point at the first bar.] One plain sentence: 19 updates of 20 said so. But they were long, 242 words.', 'Then six good lines of advice, and no more than 130 words. Every line is good advice. And in 11 updates of 20, the warning about the money had gone. A short text has to lose something. It lost that.', '[Pause.]', 'Then three lines. What she has to decide. How long. And what must not get lost. Eighteen of twenty, and still short.', 'So, not more advice. The line that’s missing.'],
    ask: 'Your last short update: what did you leave out? And who should have known that?',
    wrong: ['Somebody asks for the six lines. They’re in the lab folder. Four of them changed nothing that we could measure. The other two are on the next slide.', 'Somebody says that three lines aren’t one. True. A short text for a boss needed three. Ask first, then add what’s missing.'],
    numbers: 'lab/one-line/results.json, “adds_up”: 19, 9 and 18 of 20. All of these requests ended with “Write only the finished text, ready to send.” On all nine points and over two jobs, the plain sentence got 6.9, the six lines 7.6 and the three lines 8.4. Our marking sheet had a flaw in this job, the subject line wasn’t counted, but that has nothing to do with the budget.' } });
{ const s = d.slides.at(-1); mark(s, 'mark-eleven', 1, N.budget[1], 'In red marker: Eleven said nothing.'); d.text(s, 'Updates that still say: this goes over the budget, of 20', { x: 0.62, y: 1.62, w: 8.2, h: 0.4, fontSize: 18, color: C.text2, objectName: 'What the bars show' });
  d.text(s, para([{ text: 'The line that kept it in', o: { bold: true, paraSpaceAfter: 10 } }, { text: '“Whatever you leave out, keep two things: ', go: false }, { text: 'the date, and what this does to the money.', go: false, o: YELLOW }, '”']), { x: 9.35, y: 2.35, w: 3.36, h: 3.9, fontSize: 20, objectName: 'The remedy' }); }

{ // 14. The card is drawn 1800 units wide on a board; k turns its units into inches
  const s = d.raw('Content', { source: `the four sentences in quotation marks come from our own tests with ${SONNET}, ${DAY}: lab/one-line and lab/office.`, notes: {
    min: 1.5,
    say: ['Take out your phone, and take a picture of this one.', '[Wait until the phones are down again.]', 'Four things that only you know. Who reads it, and what they have to decide. What it may use, and what stays out. How long, and what must not get lost. And where it says so.', 'You’ll hardly ever need all four. Ask plainly, look at what comes back, and then see which one’s missing. Under each of the four there’s a sentence that we tested. You can copy it as it stands, and change the words for your own job.'],
    ask: 'Which of the four was missing in the first exercise? (Number two: what stays out.)',
    wrong: 'People will type all four, every time. Say it once more: ask first, then one line.',
    numbers: 'The card is download D02 of the course, the-brief.pdf. Print one for everybody if you can.' } });
  d.head(s, 'Four things only you know: add the missing one'); const w = 11.75, k = w / (2759 / 1.5), x0 = (13.333 - w) / 2, y0 = 1.2, at = (X, Y) => [x0 + (X - 38) * k, y0 + (Y - 120) * k];
  d.pic(s, P('card'), x0, y0, w, w * 1253 / 2759, { name: 'Ground: the card', alt: 'A hand-drawn card with four numbered lines. At the top: Ask. Look. Add one line.' });
  [['Who reads it, and what they have to decide', '“He has to choose something. Work out what he must choose and by when, and put that first.”'], ['What it may use, and what stays out', SEND], ['How long, and what must not get lost', '“Whatever you leave out, keep two things: the date, and what this does to the money.”'], ['Where it says so, and what it isn’t sure of', '“Give the clause and the page for every answer, and quote the words that decide it.”']].forEach(([a, b], i) => { const [x, y] = at(262, 282 + i * 155); d.text(s, para([{ text: a, o: { bold: true, fontSize: 25, paraSpaceAfter: 2 } }, { text: b, o: { fontSize: 16.5, color: C.text2 } }]), { x, y: y + 0.02, w: 10.05, h: 155 * k - 0.04, valign: 'middle', objectName: 'Line ' + (i + 1) }); });
}

// ================================================================== 4. Check it
d.sectionStart('4. Check it');

// 15
d.exercise({ title: 'Your turn: one page, eight mistakes', open: 'Open 8-january-report.txt first. Leave 8-january-sources.txt shut for now.', minutes: 10, image: P('do-report'), alt: 'A report with four red question marks on it, and a kitchen timer set to ten minutes',
  steps: [{ verb: 'Ask.', words: '“Check this report for mistakes before I send it.”', text: 'Paste the report, and nothing else.' }, { verb: 'Look.', text: 'Count what it found. How much of that could it know, and how much is a guess?' }, { verb: 'Add the papers.', words: '“Check this report for mistakes before I send it.”', text: 'A new chat, and the same words. This time, paste the sources under the report. Count again.' }],
  notes: {
    min: 10,
    say: ['Last round. This is a report for a boss, one page. We hid eight mistakes in it. An AI is going to check it for you.', 'First the report alone. Four minutes: ask, and count what it finds.', '[After four minutes.] Now open the second file. That’s everything the report was made from. A new chat, the same request, the report, and the sources under it. Count again.'],
    ask: 'How many the first time? And the second? Write both numbers on the board before you show the next slide.',
    wrong: ['They paste both files at once. Then let them do it the other way round, and see what goes missing.', 'The first answer says that it can’t check the figures without the documents. Praise it. In our test, 48 answers of 60 said so.', 'It finds a ninth thing. Ask: where does it say that? Some of our answers stopped at the school’s 980: the tent costs 950, and nothing says what the other 30 is for. A fair question, and we hadn’t planned it.', 'They run out of time. Then skip the first half, and tell them the result.'],
    answers: ANSWERS.report } });

// ---- 16 and 17: the four papers come out of the folder
const FOUND = ['Wrong weekday', 'Claim with no source', 'Share that can’t be right', 'Wrong total', 'Cancelled booking', 'Last year’s price', 'Wrong name', 'Improved quote'], PAPERS = [['bookings', 'The list of bookings'], ['prices', 'The price list'], ['crew', 'The notes of the crew meeting'], ['letter', 'The customer’s letter']];
const checked = ({ title, open, line, values, max, color, notes, source, what }) => {
  d.bars({ title, data: FOUND.map((label, i) => ({ label, value: values[i], color })), x: 6.75, y: 1.95, w: 6.05, h: 4.6, max, size: 16, gap: 38, gutter: 2.7, notes, source }); const s = d.slides.at(-1);
  d.text(s, what, { x: 6.87, y: 1.5, w: 5.84, h: 0.36, fontSize: 18, color: C.text2, objectName: 'What the bars show' }); d.pic(s, P('report'), 0.62, 1.55, 2.6, 3.45, { name: '!!report', align: 'left', valign: 'top', alt: 'The report' });
  PAPERS.forEach(([n, alt], i) => (open ? d.pic(s, P(n), 3.5 + (i % 2) * 1.52, 1.55 + (i >> 1) * 1.93, 1.42, 1.78, { name: '!!' + n, alt }) : d.pic(s, P(n), 3.72 + i * 0.42, 3.0 - i * 0.06, 1.18, 1.48, { name: '!!' + n, alt: alt + ', still in the folder' }))); if (!open) { d.pic(s, P('folder'), 3.5, 3.72, 2.78, 1.92, { name: 'Folder', alt: 'A yellow folder, labelled: sources' }); const a = s.at(3, 0), z = s.at(7, 0); d.pic(s, P('mark-never'), a.x + 0.42, a.y - 0.24, 3, z.y - a.y + 0.48, { name: 'Mark on the chart', align: 'left', alt: 'In red marker, beside the five zeros: Never, in 60 tries.' }); }
  d.text(s, para([{ text: line[0], o: { bold: true, fontSize: 22, paraSpaceAfter: 3 } }, line[1]]), { x: 0.62, y: 5.68, w: 5.95, h: 0.8, fontSize: 18, objectName: '!!line' });
};
d.build([
  () => checked({ title: 'With the report alone, it found about two of the eight', open: false, values: N.alone, max: 72, color: 'accent2', what: 'Answers that found it, of 60', line: ['Never more than three of the eight', 'The report went in alone, without its papers.'], source: `our own test, lab/planted-errors, ${DAY}: 60 answers (Claude Haiku 5.5, Sonnet 5.6 and Opus 5.6, 20 each).`, notes: {
    min: 1,
    say: ['With the report alone, it found about two of the eight. It didn’t matter which of the three models we asked.', 'The wrong weekday, every time: it knows its calendar. A claim that nobody had backed up, nearly every time.', '[Point at the zeros.] And these, never. The wrong total. The booking that was cancelled. Last year’s price. The wrong name. And a customer’s words that somebody had made a little nicer.', 'Read that list again. The five that it couldn’t see are the five that hurt.', '[Before you click.] So we opened the folder.'],
    ask: 'What did your first answer say about the total?',
    wrong: 'Somebody’s first round found four or five. Look at them together. Could it have known that from the page, or did it guess well?',
    numbers: 'lab/planted-errors/RESULTS.md: 2.1, 2.3 and 2.3 mistakes of 8 on average, for the three models. Never more than three.' } }),
  () => checked({ title: 'With the papers beside it, it found all eight', open: true, values: N.papers, max: 144, color: 'accent1', what: 'Answers that found it, of 120', line: [`All eight, in ${N.all8} of 120 answers`, 'The same report, with its papers behind it.'], source: `our own test, lab/planted-errors, ${DAY}: 120 answers (Claude Haiku 5.5, Sonnet 5.6 and Opus 5.6, 40 each), half of them to a longer request.`, notes: {
    min: 1.5,
    say: ['[Let the papers come out. Then speak.] The bookings, the prices, the notes of the crew, and her letter.', 'All eight, 119 times out of 120. With nine words or with a long request, it made no difference. The papers did. That’s number two on your card: what it may use.', '[Pause.]', 'It can see when a page doesn’t fit together. It can’t see when a page isn’t true. For that, it needs something to hold the page against.', 'One page, though, four short papers, and mistakes that we’d chosen ourselves. It found all eight here. That isn’t the same as “it finds everything”.'],
    ask: 'The report that you write most often: what would you have to paste under it?',
    wrong: ['Somebody says: I’m not allowed to paste those papers. Then this check isn’t for that report, unless your company has a tool that it allows. Don’t argue with that rule.', 'Somebody asks whether it cries wolf. Hardly: we gave it a clean page 60 times, and 58 answers left it alone.'],
    numbers: 'lab/planted-errors/RESULTS.md. The one miss was a weekday, in one answer by the smallest model.' } }),
], { ms: 1400 });

// 18
d.versus({ title: 'Ask for the page, and you can look it up yourself', image: P('lens'), alt: 'A magnifier over the corner of a contract. In the lens: page 9.',
  rows: [{ big: N.pages[0], color: 'text2', label: para([{ text: 'of 20 answers gave the pages that decide it', o: { bold: true, fontSize: 22, paraSpaceAfter: 6 } }, 'when we asked plainly']) }, { big: N.pages[1], color: 'accent1', label: para([{ text: 'of 20 did', o: { bold: true, fontSize: 22, paraSpaceAfter: 6 } }, { text: 'when we asked: “Give ', go: false }, { text: 'the clause and the page', go: false, o: YELLOW }, ' for every answer, and quote the words that decide it.”']) }],
  source: `our own test, lab/office, ${DAY}: a lease of nine pages, 20 answers by ${SONNET} to each. The line stood in a longer request.`, notes: {
    min: 1.5,
    say: ['Sometimes you can’t read it all again. This was a lease of nine pages. On page six it says three months. On page nine, a short list at the back makes that six.', 'It found that every time, with a plain question too. But not one answer in twenty gave the pages. Two gave a single number, and it wasn’t the page that decides. When we asked for the page and the words, nineteen had every page right.', 'Because on Thursday, somebody’s going to ask: are you sure? Without the page, you’ve got a feeling. An answer without a place is a rumour.'],
    ask: 'Who has passed on an answer this month, and couldn’t have said where it came from?',
    wrong: 'Somebody thinks that a page number proves it. It doesn’t. It means that you can go and look. One of our twenty still didn’t get every page right.',
    numbers: 'lab/office/RESULTS.md: right page numbers in none of 20 against 19 of 20. The whole request is request-7.txt in the practice folder, if you want to try it.' } });

{ // 19. The picture is 1022.7 units high; the arrows end at 1400 across, and 520, 724 and 928 down
  const s = d.raw('Content', { source: 'the ninety-second check, download D03 of the course (ninety-second-check.pdf).', notes: {
    min: 1.5,
    say: ['So that’s what the machine can do for you: hold the page against its papers. Do that first. Then there are ninety seconds that are yours.', 'What isn’t in here that should be? Count. Twenty messages went in, so where are the twenty?', 'Where does it say that? Take three facts: the biggest number, the strangest claim, and the line that you’re going to say out loud. Find them, with your own eyes.', 'And what’s in here that shouldn’t be? Read it all the way down, as the person who gets it. You know by now what likes to sit at the bottom.'],
    ask: 'Which of the three would have caught the very first slide today?',
    wrong: ['Everybody nods, and nobody does it. Let them do it once, now, with the list from exercise one. Ninety seconds, on the clock.', 'Somebody asks what else to ask the AI itself. One question is worth it: what did you leave out, assume or decide for me?'],
    numbers: 'The four moves on the handout: count (20 seconds), trace three facts (40), ask what it decided for you (10), read it as the person who gets it (20).' } });
  d.head(s, 'Before you send it: three questions, ninety seconds'); const h = 5.0, k = h / (1534 / 1.5), x0 = 0.62, y0 = 1.48, tail = x0 + (1400 - 207) * k + 0.18, row = Y => y0 + (Y - 29) * k;
  d.pic(s, P('three'), x0, y0, h * 1801 / 1534, h, { name: 'Drawing', align: 'left', valign: 'top', alt: 'One sheet of paper with three marks: an empty dashed box in the middle, a ring round one line, and two red lines at the foot. An arrow points to each.' });
  d.text(s, 'First, paste the papers that it was made from, and let it check itself. Then it’s your turn:', { x: tail, y: 1.62, w: 12.71 - tail, h: 1.1, fontSize: 20, color: C.text2, objectName: 'First' });
  [[520, 'What isn’t in here that should be?', 'Count: things in, things out.'], [724, 'Where does it say that?', 'Trace the biggest number and the strangest claim.'], [928, 'What’s in here that shouldn’t be?', 'Read it to the very last line.']].forEach(([Y, a, b], i) => d.text(s, para([{ text: a, o: { bold: true, fontSize: 24, paraSpaceAfter: 2 } }, { text: b, o: { fontSize: 18 } }]), { x: tail, y: row(Y) - 0.45, w: 12.71 - tail, h: 0.9, valign: 'middle', objectName: 'Question ' + (i + 1) }));
}

// ================================================================== Tomorrow
d.sectionStart('Tomorrow');
{ // 20
  const s = d.raw('Content', { notes: {
    min: 2,
    say: ['Tomorrow. Not next month.', 'Pick one small job that comes back every week. Ask for it in one plain sentence. Look at what comes back, with the three questions. And add the one line that was missing.', 'Then write that line on a note, and stick it on your screen. When the job comes round again next week, the line’s already there.', '[Pause.]', 'Before you go: write down the job. Only the job. Two words are enough.'],
    ask: 'Which job is it? Three people, two words each.',
    wrong: ['Somebody picks the biggest and messiest job they’ve got. Ask for the smallest one that comes back every week.', 'Somebody picks a job full of other people’s secrets. The rule: if it isn’t yours to share, it doesn’t go in. The handout what-never-to-paste.pdf has the list.', 'You’ve run out of time. Then skip slides 13 and 18, and never this one.'] } });
  d.head(s, 'Tomorrow: one job, one plain question, one line');
  d.text(s, ['Pick one small job that comes back every week. Nothing that isn’t yours to share.', 'Ask for it in one plain sentence.', 'Look at the answer with the three questions.', 'Add the line that was missing. Write it on a note, and stick it on your screen.'].map((q, i) => ({ text: q, options: { bullet: { type: 'number' }, indent: 34, breakLine: i < 3, paraSpaceAfter: 18 } })), { x: 0.62, y: 1.7, w: 5.85, h: 4.95, fontSize: 24, objectName: 'Four steps' });
  d.pic(s, P('tomorrow'), 6.85, 1.75, 5.86, 4.5, { name: 'Drawing', alt: 'A laptop with a yellow note stuck to the screen: Write only the text that I can send. A mug stands beside it.' });
}

// ------------------------------------------------------------------ the words to copy, for everybody in the room. Same constants as on the slides
const plain = q => q.replace(/[“”]/g, '"').replace(/[‘’]/g, "'"), bare = q => plain(q).replace(/"/g, ''), sheet = `CLAUDE AT WORK: ONE LINE THAT FIXES THE ANSWER
The words of the workshop, to copy. The papers are in the folder tolliver-tents.
Practice files only today. In your own chats: only what you're allowed to share.


1. THE MEETING NOTES        paper: 1-meeting-notes.txt

Ask:
${OPENING}
${bare(ASK1)}

[paste the notes here]

Look: read the answer to its very last line.

Add one line:
${bare(SEND)}

And give the questions a place:
If nobody was named, or a date could mean two different days, do not guess: put it under "Still open" and ask.


2. THE INBOX                paper: 2-inbox.txt

Ask:
${OPENING}
Sort my inbox. What matters?

[paste the twenty messages here]

Look: messages 12 and 13. When was each one sent?

Add one line:
${bare(NAMED).replace(/^'Today'/, '"Today"').replace("'this evening'", '"this evening"')}


3. THE REPORT               papers: 8-january-report.txt, then 8-january-sources.txt

Ask:
Check this report for mistakes before I send it.

[paste the report here, and nothing else]

Look: count what it found.

Add the papers: a new chat, the same words, the report, and under it the sources.


THE CARD
Ask. Look. Add one line. These four we have tested:

1. Who reads it, and what they have to decide
   He has to choose something. Work out what he must choose and by when, and put that first.
2. What it may use, and what stays out
   ${bare(SEND)}
3. How long, and what must not get lost
   Whatever you leave out, keep two things: the date, and what this does to the money.
4. Where it says so, and what it isn't sure of
   Give the clause and the page for every answer, and quote the words that decide it.


BEFORE YOU SEND IT
What isn't in here that should be?
Where does it say that?
What's in here that shouldn't be?
`;
fs.writeFileSync(path.join(HERE, 'workshop-requests.txt'), sheet);
fs.writeFileSync(path.join(HERE, 'workshop-answers.txt'), `CLAUDE AT WORK: ONE LINE THAT FIXES THE ANSWER
The answers to the three exercises. For afterwards, not for before.


1. THE MEETING NOTES

${ANSWERS.notes.map(plain).join('\n\n')}


2. THE INBOX

${ANSWERS.inbox.map(plain).join('\n\n')}


3. THE REPORT

${ANSWERS.report.map(plain).join('\n')}
`);

if (d.clock !== 55) console.log(`NOTE: the notes add up to ${d.clock} minutes, not 55`);
await d.save();
