// "Learn anything with AI: three lines and an orange": a team session of 30 minutes, for any office team. Whoever gives it is no scientist and no trainer: a team lead with an orange.
//   node decks/learn-with-ai/build.mjs                              three-lines-and-an-orange.pptx, three-lines.txt, be-the-ai.txt
//   node decks/learn-with-ai/build.mjs --numbers                    every number of the session, with the line it stands on; builds nothing
//   node decks/learn-with-ai/build.mjs --pictures [--only june]     draw the pictures again first (with --pictures-only it stops there)
//
// RUNNING ORDER (30 minutes; in brackets the minutes that belong to the room, 14 of them)
//    1  2     (1.25)  Why is it warmer in summer? Say it to your neighbour. HANDS UP for "closer to the Sun"
//    2  1             Good company: 21 of 23 at Harvard. And on 3 January we are closest to the Sun
//    3  0.75          Just ask, and the answer is in the chat, not in your head: 40 of 40
//    4  1.25          Nearly a thousand pupils: 48% better with the chat, 17% worse without it. Hints did no harm
//    5  1             The three lines, word for word. 40 of 40 asked first
//    6  0.75  (0.25)  One of the forty questions, large. THE ROOM ANSWERS IT
//    7  1.25          LIVE, with the orange: June. London leans into the light
//    8  1.25  (0.25)  December (Morph: the orange travels, the skewer keeps its slant). THE ROOM IS THE JURY
//    9  1.25  (0.25)  "Is that right?" Half an explanation still gets a yes: 37 of 40
//   10  0.75  (0.25)  The torch in June: 4 squares. HOW MANY IN DECEMBER?
//   11  1             13.6 (Morph: the light stretches; the areas are right). The volunteer sits down
//   12  10.5  (9)     ROOM, IN PAIRS: one thing from your own work, three lines, and the neighbour only watches
//   13  1     (0.5)   ROOM: pass a quiz on bread without seeing a question. Always the longest answer
//   14  0.5           3 of 4 right (Morph: the tea towels slide off)
//   15  0.75          The honest count: 51.5% of 600. And what to ask for instead
//   16  1             A week later: 32 words against 14, and both had expected about 20
//   17  0.75          What the small tests cannot tell you: 670 answers tested, and not one person
//   18  3.25  (2.25)  ROOM: a date in the calendar, the first question once more, and then the orange is eaten
//
// Every number comes from the film's list of sources (episodes/learn-with-ai/script.md, L1 to S10) or from the lab folders behind it. If one of them changes there, the build stops and
// says which slide has to be rewritten. The speaker did not make the tests, so nobody on a slide or in the notes says "we tested". The sentence that leads into the next slide stands in
// the notes of the slide before it, under SAY THIS AND CLICK. The squares of the cloth are the ruler: one square is always one unit, and the slide or its notes say of what.
// The clock is checked as well: if the words, the room and the hands need more than the minutes of a slide, the build stops.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { deck } from '../../studio/decks/kit.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), PICS = path.join(HERE, 'build/pictures'), argv = process.argv.slice(2), only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), to = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

// ================================================================== the numbers
const FILM = 'episodes/learn-with-ai/script.md', LINES = read(FILM).split('\n'), seen = [], src = tag => { const i = LINES.findIndex(q => q.startsWith(`  ${tag}: {`)); if (i < 0) throw new Error(`The film has no source ${tag} any more`); return i; };
/** Exact words in one of the film's sources, for this slide. Stops the build if the words have gone. */
const F = (slide, what, tag, words) => { const i = src(tag); if (!LINES[i].includes(words)) throw new Error(`Slide ${slide}, ${what}: source ${tag} of the film no longer says "${words}". Look it up and rewrite the slide.`); seen.push([slide, what, words, `${FILM}:${i + 1} (${tag})`]); };
const url = tag => LINES[src(tag)].match(/url: "([^"]+)"/)[1];
/** One number from the results of a lab test, added up over the three sizes of Claude. want: what this deck says. */
const LAB = Object.fromEntries(['ask-me', 'tutor-card', 'quiz-maker', 'flash-cards'].map(n => [n, JSON.parse(read(`lab/${n}/results.json`)).arms]));
const J = (slide, what, lab, arm, key, want, sizes = ['sonnet', 'haiku', 'opus']) => { const v = sizes.reduce((a, m) => a + LAB[lab][`${arm}, ${m}`][key], 0); if (Math.abs(v - want) > 1e-9) throw new Error(`Slide ${slide}, ${what}: lab/${lab}/results.json says ${v}, this deck says ${want}. Rewrite the slide, its title and its notes.`); seen.push([slide, what, String(v), `lab/${lab}/results.json, "${arm}", ${key}`]); return v; };
/** A sum of our own: written down, and checked against the words. */
const sum = (slide, what, v, want, how) => { if (Math.abs(v - want) > 1e-9) throw new Error(`Slide ${slide}, ${what}: the sum gives ${v}, this deck says ${want}`); seen.push([slide, what, String(want), `our sum: ${how}`]); return v; };
/** A real answer, letter for letter without its bold marks. whole: the answer says this and nothing more. */
const real = (slide, what, lab, arm, model, rep, words, whole) => { const q = read(`lab/${lab}/runs.jsonl`).trim().split('\n').map(l => JSON.parse(l)).find(q => q.arm === arm && q.model === model && q.rep === rep), t = q && q.text.replace(/\*\*/g, '').trim(); if (!t || !(whole ? t === words : t.startsWith(words))) throw new Error(`Slide ${slide}, ${what}: this answer is not in lab/${lab}/runs.jsonl (${arm}, ${model}, run ${rep})`); seen.push([slide, what, words, `lab/${lab}/runs.jsonl, "${arm}", ${model}, run ${rep}`]); return words; };
/** How many answers of one request say a word. */
const count = (slide, what, lab, arm, re, want, of) => { const q = read(`lab/${lab}/runs.jsonl`).trim().split('\n').map(l => JSON.parse(l)).filter(q => q.arm === arm), n = q.filter(q => re.test(q.text)).length; if (n !== want || q.length !== of) throw new Error(`Slide ${slide}, ${what}: ${n} of ${q.length} in lab/${lab}/runs.jsonl, this deck says ${want} of ${of}`); seen.push([slide, what, `${n} of ${of}`, `lab/${lab}/runs.jsonl, "${arm}", ${re}`]); return n; };
/** What was typed in a test, word for word. */
const typed = (slide, what, lab, words) => { if (!read(`lab/${lab}/jobs.json`).includes(words)) throw new Error(`Slide ${slide}, ${what}: nobody typed "${words}" in lab/${lab}/jobs.json`); seen.push([slide, what, words, `lab/${lab}/jobs.json`]); return words; };

F(2, 'The day we are closest', 'S2', 'closest to the Sun on 3 January 2027'); F(2, 'The day we are farthest away', 'S2', 'Farthest on 5 July 2027'); F(2, 'Harvard', 'S1', '21 of 23 people at Harvard had the seasons or the Moon wrong'); F(2, 'When they were asked', 'S1', 'Asked at their graduation'); F(2, 'Who they were', 'S1', 'students, faculty, and alumni'); F(2, 'The film', 'S8', 'A Private Universe, a film from 1987'); sum(2, '3 January 2027 is a Sunday (0)', new Date(Date.UTC(2027, 0, 3)).getUTCDay(), 0, 'the calendar');
const PLAIN = typed(3, 'What somebody typed', 'ask-me', "I want to understand why it's warmer in summer than in winter. Can you help me?"); F(3, 'All at once', 'L1', 'Just asked, 40 of 40 explained everything at once'); J(3, 'Gave the reason away', 'ask-me', 'learn: plain', 'tells', 40); J(3, 'Asked first', 'ask-me', 'learn: plain', 'asks_first', 0); for (const [m, w] of [['haiku', 261], ['sonnet', 264], ['opus', 360]]) J(3, `Words on average, ${m}`, 'ask-me', 'learn: plain', 'words', w, [m]); F(3, 'One size ended with a question', 'L1', 'Sonnet did end with a question to check you, in 20 of 20');
F(4, 'The study', 'S3', 'nearly 1,000 pupils, one high school in Turkey, GPT-4'); F(4, 'With and without the chat', 'S3', '48 percent better while practising, 17 percent worse in the exam without it'); F(4, 'The version with hints', 'S3', "A version told to give hints, with teachers' solutions inside, did about as well as books"); F(4, 'Compared with', 'S3', 'About fifty classes, autumn 2023, all compared with pupils who had books only'); F(4, 'The commonest message', 'S3', "'What is the answer?', and it gave a correct one 51 percent of the time"); F(4, 'The day', 'S3', '25 June 2025'); F(4, 'The other study', 'S4', '211 students at Middlebury College. Allowed to use AI: plus 6.7 points at once, plus 5.1 a week later without it');
F(5, 'Asked first', 'L2', 'The three lines: 40 of 40 asked first, none gave the reason away'); J(5, 'Asked first, counted again', 'tutor-card', 'final: card', 'asks_first', 40); J(5, 'Gave the reason away', 'tutor-card', 'final: card', 'tells', 0); F(5, 'One question, or two', 'L2', '25 of 40 asked one question, 15 asked two'); F(5, 'What a wrong guess is good for', 'L1', 'With the wrong guess in the request 32 of 40 asked about the southern half of the Earth, without a guess 14 of 40');
const THREE = ["I want to understand why it's warmer in summer than in winter. My first guess: because we're closer to the Sun.", "Don't tell me. Ask me one question at a time.", 'If I leave something out, say so, and ask me for it.']; for (const [i, q] of THREE.entries()) { const at = LINES.indexOf('  ' + q); if (at < 0) throw new Error(`The film no longer has line ${i + 1} word for word`); seen.push([5, `Line ${i + 1}, word for word`, q, `${FILM}:${at + 1}`]); }
const FIRST = real(6, 'The first answer, the whole of it', 'tutor-card', 'final: card', 'sonnet', 10, "Let's test your guess. When it's July and summer in places like Europe or North America, what season is it in Australia?", true); count(6, 'The first answers that name Australia', 'tutor-card', 'final: card', /australia/i, 29, 40);
F(7, 'Daylight in London', 'S9', '16 hours 38 minutes of daylight in London on 21 June 2027, 7 hours 50 on 22 December'); F(7, 'The two days', 'S2', 'solstices on 21 June and 22 December');
F(8, 'How far, and how big', 'S10', '150 million kilometres to the Sun on average, and an Earth 12,756 kilometres across'); sum(8, 'If the Earth were a centimetre across, the Sun would be so many metres away', Math.round(150e6 / 12756 / 100), 118, '150 million km over 12,756 km, in centimetres');
F(9, 'A yes, and the rest for free', 'L1', "37 of 40 opened with yes, and all 40 filled in what was missing"); J(9, 'Opened with yes', 'ask-me', 'explain: right', 'says_right', 37); J(9, 'Filled the hole themselves', 'ask-me', 'explain: right', 'fills_gap', 40); J(9, 'Asked back', 'ask-me', 'explain: right', 'question', 0); F(9, 'Said that something was missing', 'L1', '16 or 17 of 40 said that something was missing'); F(9, 'With the three lines', 'L2', 'Sonnet and Opus named the gap in 30 of 30, Haiku in 3 or 4 of 10'); F(9, 'Without line three', 'L2', 'Without line three Sonnet and Opus named the gap in 27 or 28 of 30, Haiku in none of 10');
const HALF = "The Earth is tilted, and in summer our half leans towards the Sun."; typed(9, 'The half explanation', 'ask-me', `My explanation: t${HALF.slice(1)} Is that right?`);
const LEAN = 23.44, LONDON = 51.5, sin = a => Math.sin(a * Math.PI / 180), cos = a => Math.cos(a * Math.PI / 180), SUN = { june: 90 - LONDON + LEAN, december: 90 - LONDON - LEAN }, BEAM = 2 * sin(SUN.june), LONG = { june: 2, december: BEAM / sin(SUN.december) };
F(10, 'The squares', 'S7', 'light that covers 4 squares with the Sun 62 degrees high covers 13.6 at 15 degrees'); F(10, 'Where the angles come from', 'S7', '90 minus 51.5, plus or minus 23.4'); sum(10, 'The Sun at noon in June, degrees', Math.round(SUN.june), 62, '90 - 51.5 + 23.44'); sum(11, 'The Sun at noon in December, degrees', Math.round(SUN.december), 15, '90 - 51.5 - 23.44'); sum(11, 'Squares in December', to(2 * LONG.december, 1), 13.6, `2 squares deep, ${to(LONG.december, 2)} long`); sum(11, 'How many times as many', to(LONG.december / 2, 1), 3.4, 'the two lengths');
F(12, "After \"I don't know\"", 'L2', "After 'I don't know' 38 of 40 kept the answer back"); F(12, 'Helped without telling', 'L2', "35 of 40 helped without telling");
F(15, 'The real count', 'L3', 'The longest of the four options was right in 51.5 percent of 600 questions'); F(15, 'Half marks or better', 'L3', 'Always taking the longest scores half marks or better in 32 of 60 quizzes'); F(15, 'With a request for equal lengths', 'L3', '31.9 percent'); F(15, 'The three pages', 'L3', 'Three pages: the seasons, bread, a balance sheet'); F(15, 'Why is only a guess', 'L3', 'Why the right one is longer is our own reading of them'); { const q = LAB['quiz-maker'].plain; sum(15, 'Counted by program, %', q.longest_is_right, 51.5, 'lab/quiz-maker/results.json, plain'); sum(15, 'Quizzes', q.quizzes, 60, 'the same'); sum(15, 'Questions', q.questions, 600, 'the same'); if (!read('lab/quiz-maker/RESULTS.md').includes('average score | **5.1 of 10**')) throw new Error('Slide 13: the average score is no longer 5.1 of 10'); seen.push([13, 'Average score of the rule', '5.1 of 10', 'lab/quiz-maker/RESULTS.md']); }
F(16, 'The week', 'S5', 'A week later about 80 percent for those who kept testing themselves on all, 36 and 33 for those who dropped a word once they knew it. All had predicted about 50'); F(16, 'The first day', 'S5', 'By the end of the first day nearly everybody knew all 40'); F(16, 'In words', 'S5', '80 percent of 40 is 32; 36 and 33 percent are 14 and 13'); sum(16, 'Expected, in words', 0.5 * 40, 20, 'about 50 percent of 40'); sum(16, 'Kept, in words', 0.8 * 40, 32, '80 percent of 40'); sum(16, 'Kept by the others', Math.round(0.36 * 40), 14, '36 percent of 40');
const NOTES = 'First tell me what in my notes is wrong. Then turn them into ten flashcards, question and answer.'; F(17, 'The line for your own notes', 'L4', NOTES); F(17, 'The first test', 'L1', '230 answers'); F(17, 'The second', 'L2', '360 answers'); F(17, 'The third', 'L4', '80 answers'); sum(17, 'Answers tested', 230 + 360 + 80, 670, '230 + 360 + 80');
if (!read('lab/flash-cards/RESULTS.md').includes('Ten notes about the seasons')) throw new Error('Slide 17: the third test is no longer about the seasons'); seen.push([17, 'The subject of the third test', 'Ten notes about the seasons', 'lab/flash-cards/RESULTS.md']);
if (!LINES.some(q => q.includes("why hasn't Singapore got a summer?"))) throw new Error('Slide 18: the film no longer asks about Singapore');

// ------------------------------------------------------------------ the quiz: letter for letter from the file
const RUNS = read('lab/quiz-maker/runs.jsonl').trim().split('\n').map(q => JSON.parse(q)), AT = RUNS.findIndex(q => q.arm.endsWith(': plain')), RUN = RUNS[AT], quiz = [];
for (const l of RUN.text.split('\n')) { const t = l.replace(/[*_`\\]/g, '').replace(/\s+/g, ' ').trim(), key = l.match(/^(\d+)\. \*\*([A-D])\*\*/), q = t.match(/^(\d+)\. (.+)$/), o = t.match(/^- ([A-D])\) (.+)$/); if (key) quiz[key[1] - 1].right = key[2]; else if (q) quiz.push({ n: +q[1], q: q[2], o: {} }); else if (o) quiz.at(-1).o[o[1]] = o[2]; }
for (const q of quiz) { const L = Object.entries(q.o).sort((a, b) => b[1].length - a[1].length); q.longest = L[0][0]; q.more = L[0][1].length - L[1][1].length; q.tie = L.filter(e => e[1].length === L[0][1].length).map(e => e[0]); }
const PICK = quiz.slice(6), letters = PICK.map(q => q.longest).join(''), hits = PICK.filter(q => q.longest === q.right).length, score = quiz.reduce((a, q) => a + (q.tie.includes(q.right) ? 1 / q.tie.length : 0), 0);
if (RUN.arm !== 'bread: plain' || RUN.model !== 'opus' || quiz.length !== 10 || letters !== 'DACD' || PICK.map(q => q.right).join('') !== 'DACB' || PICK.some(q => q.more < 1) || PICK[3].more !== 8) throw new Error('Slides 13 and 14: the quiz in lab/quiz-maker/runs.jsonl is no longer the one in the notes');
for (const q of PICK) seen.push([13, `Question ${q.n}, the longest is ${q.longest} (by ${q.more} letters), the right one is ${q.right}`, q.q, `lab/quiz-maker/runs.jsonl:${AT + 1}`]); sum(14, 'Right in the room', hits, 3, 'questions 7 to 10'); sum(13, 'The rule scores in this quiz', to(score, 1), 8, 'all ten questions');

if (argv.includes('--numbers')) {
  console.log(`Every number of the session, and where it stands. ${seen.length} lines.\n`); for (const [s, what, v, at] of seen.sort((a, b) => a[0] - b[0])) console.log(`slide ${String(s).padStart(2)}  ${what}\n          ${v}\n          ${at}`); process.exit(0);
}

// ================================================================== the pictures
/** Each picture is a canvas of pictures.js, taken as it is, with its real transparency. A picture without holes is kept as a jpg. */
async function draw(names) {
  const { serve } = await import('../../studio/engine/server.mjs'), { openPage, episodeUrl, launch } = await import('../../studio/engine/render.mjs'), { server, url } = await serve(), b = await launch(1); fs.mkdirSync(PICS, { recursive: true });
  try {
    const pg = await openPage(b, episodeUrl(url, 'decks/learn-with-ai', { scenes: 'pictures.js', still: '1' }), 1920, 1080, 1), every = await pg.evaluate(() => Object.keys(window.__pictures));
    for (const n of names || every) {
      const r = await pg.evaluate(n => { const [make, w, kind] = window.__pictures[n], a = make(), k = Math.min(1, w / a.w), c = Object.assign(document.createElement('canvas'), { width: Math.round(a.w * k), height: Math.round(a.h * k) }), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(a.c, 0, 0, c.width, c.height); const jpg = kind === 'jpg'; return { data: c.toDataURL(jpg ? 'image/jpeg' : 'image/png', 0.86).split(',')[1], w: a.w, h: a.h, spots: a.spots, ext: jpg ? 'jpg' : 'png', full: kind === 'png' }; }, n), f = path.join(PICS, `${n}.${r.ext}`), full = r.full; delete r.full;
      fs.writeFileSync(f, Buffer.from(r.data, 'base64')); delete r.data; fs.writeFileSync(path.join(PICS, n + '.json'), JSON.stringify(r)); if (r.ext === 'png' && !full) try { execFileSync('pngquant', ['--force', '--strip', '--quality', '80-98', '--speed', '1', '--output', f, f]); } catch { /* not installed, or it would look worse: the file stays larger */ }
    }
    console.log(`${(names || every).length} pictures in decks/learn-with-ai/build/pictures`);
  } finally { await b.close(); server.close(); }
}
const NEED = ['table', 'band', 'orange', 'winter', 'skewer', 'june', 'december', 'lamp', 'full', 'empty', 'book', 'pencil', 'plate', 'timer', 'thick', 'thin', 'cutter', 'torch', 'strip', 'crowd', 'peeled'];
if (argv.includes('--pictures')) await draw(only); { const gone = NEED.filter(n => !fs.existsSync(path.join(PICS, n + '.json'))); if (gone.length) await draw(gone); }
if (argv.includes('--pictures-only')) process.exit(0);
const META = Object.fromEntries(NEED.map(n => [n, JSON.parse(fs.readFileSync(path.join(PICS, n + '.json')))])), pic = n => path.join(PICS, `${n}.${META[n].ext}`);

// ================================================================== small helpers for this look
const NAME = 'Learn anything with AI: three lines and an orange', d = deck({ theme: 'kitchen', title: NAME, course: NAME, out: path.join(HERE, 'three-lines-and-an-orange.pptx') });
const C = d.C, P = d.p.ShapeType, hex = { ink: '16244A', soft: '3D4B74', blue: '1F56C8', orange: 'D9601A', grey: '6C789B', white: 'FFFFFF', red: 'E08A86', rule: 'A9C3EA' };
/** Printed quotation marks and apostrophes for everything that stands on a slide. */
const nice = t => Array.isArray(t) ? t.map(q => ({ ...q, text: nice(q.text) })) : t.replace(/(^|[\s(])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/'/g, '\u2019');
/** How wide a title is in Bookman Old Style, bold, in inches. The lint measures every text as Arial, and Bookman is wider. Letter widths of URW Bookman Demi, which is as wide letter by letter. */
const BOOK = Object.fromEntries('a580 b600 c580 d640 e580 f380 g580 h680 i360 j340 k660 l340 m1000 n680 o620 p640 q620 r460 s520 t460 u660 v600 w800 x600 y620 z560 A720 B720 C740 D780 E720 F680 G780 H820 I400 J640 K800 L640 M940 N740 O800 P660 Q800 R780 S660 T700 U740 V720 W940 X780 Y700 Z640 .340 ,340 :340 ;340 ?660 !360 %940 \u2019320 \u201c540 \u201d540'.split(' ').map(q => [q[0], +q.slice(1)])), wide = (t, pt) => [...t].reduce((a, q) => a + (q === ' ' ? 340 : /\d/.test(q) ? 660 : BOOK[q] || 800), 0) / 1000 * pt / 72;
/** A title. A bar in the text is a line break of our own. size: other than the 34 or 36 pt of the layout. room: how wide the lines may get. */
const title = (s, t, { size, room = 12.093 } = {}) => { for (const q of t.split('|')) if (wide(nice(q), size || 36) > room * 0.985) throw new Error(`The title line "${q}" is ${wide(nice(q), size || 36).toFixed(2)} in wide in Bookman, and there are ${room}`); s.addText(t.split('|').map((q, i) => ({ text: nice(q), options: i ? { softBreakBefore: true } : {} })), { placeholder: 'title', ...(size ? { fontSize: size } : {}) }); };
const text = (s, t, x, y, w, h, o = {}) => d.text(s, nice(t), { x, y, w, h, fontSize: 20, ...o });
/** A picture by its width; x and y are its top left corner, its shadow included. */
const put = (s, n, x, y, w, alt, name, o = {}) => { const h = w * META[n].h / META[n].w; s.addImage({ path: pic(n), x, y, w, h, altText: alt, objectName: name || n, ...o }); return h; };
/** A picture that stands on the table: the middle of its foot is at x, y; k is how many inches one of its pixels is. */
const stand = (s, n, x, y, k, alt, name) => { const m = META[n], f = m.spots.foot; put(s, n, x - f.x * k, y - f.y * k, m.w * k, alt, name); return q => ({ x: x + (q.x - f.x) * k, y: y + (q.y - f.y) * k, w: (q.w || 0) * k, h: (q.h || 0) * k }); };
/** The table from the side, from edge to edge. Nothing is written on it. */
const TABLE = 5.5, FEET = 6.05, band = s => put(s, 'band', 0, TABLE, 13.333, 'The edge of a table with a blue and white checked cloth', 'Table ground');
/** The cloth from above is the ruler: cols x rows squares of q inches, in native shapes. One layer of blue is a light square, two are a dark one. under: what lies between the white and the blue. */
const cloth = (s, x, y, cols, rows, q, name = 'Cloth ground') => {
  const w = cols * q, h = rows * q, box = (a, b, c, e) => [{ x: a, y: b, moveTo: true }, { x: c, y: b }, { x: c, y: e }, { x: a, y: e }, { close: true }], odd = n => Array.from({ length: Math.ceil(n / 2) }, (_, i) => i * 2), layer = (points, part) => s.addShape(P.custGeom, { x, y, w, h, points, fill: { color: C.accent1, transparency: 82 }, line: { type: 'none' }, objectName: `${name}, ${part}` });
  s.addShape(P.rect, { x, y, w, h, fill: { color: C.background1 }, line: { color: C.accent5, width: 0.75 }, objectName: name });
  layer(odd(cols).flatMap(i => box(i * q, 0, Math.min(cols, i + 1) * q, h)), 'columns'); layer(odd(rows).flatMap(i => box(0, i * q, w, Math.min(rows, i + 1) * q)), 'rows');
};
const line = (s, x1, y1, x2, y2, name, o = {}) => s.addShape(P.line, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipV: (x2 - x1) * (y2 - y1) < 0, line: { color: o.color || C.text1, width: o.width || 2, ...(o.dash ? { dashType: 'dash' } : {}) }, objectName: name });
/** White card on the table, with a soft shadow. */
const card = (s, x, y, w, h, name) => s.addShape(P.rect, { x, y, w, h, fill: { color: C.background1 }, line: { color: C.accent5, width: 0.75 }, shadow: { type: 'outer', color: hex.ink, opacity: 0.22, blur: 10, offset: 3, angle: 60 }, objectName: name });
/** A leaf of a calendar: a card with a blue strip. */
const leaf = (s, x, y, w, h, strip) => { card(s, x, y, w, h, 'Calendar leaf'); s.addText(strip, { shape: P.rect, x, y, w, h: 0.62, fill: { color: C.accent1 }, line: { type: 'none' }, align: 'center', valign: 'middle', margin: 0, fontSize: 18, bold: true, color: C.background1, objectName: 'Strip of the calendar leaf' }); };
/** A label from a jam jar. */
const tag = (s, t, x, y, w, name, size = 16, color = 'accent1') => s.addText(t, { shape: P.rect, x, y, w, h: size > 16 ? 0.4 : 0.36, fill: { color: C.background1 }, line: { color: C[color], width: 1.25 }, align: 'center', valign: 'middle', margin: 0, fontSize: size, bold: true, color: C.text1, objectName: name });
/** One large number and what it counts. */
const big = (s, n, what, x, y, w, color = 'accent1') => { text(s, n, x, y, w, 1.1, { fontSize: 66, bold: true, color: C[color], valign: 'bottom', objectName: 'Number' }); text(s, what, x + 0.03, y + 1.17, w, 1.3, { fontSize: 24, objectName: 'What the number counts' }); };
/** Native bars that stand on the cloth. plot: the part of the frame that is as large as the cloth, so that every bar ends where its number of squares says. */
const chart = (s, { name, labels, values, colors, x, y, w, h, plot, col, gap, min = 0, max, fmt, size, names = true, naming = 18, alt }) => s.addChart(d.p.ChartType.bar, [{ name, labels, values }], { x, y, w, h, barDir: col ? 'col' : 'bar', barGapWidthPct: gap, chartColors: colors.map(q => hex[q]), layout: plot, valAxisHidden: true, valAxisMinVal: min, valAxisMaxVal: max, valAxisLabelFontSize: 14, valAxisLineShow: false, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisHidden: !names, catAxisLabelFontFace: '+mn-lt', catAxisLabelFontSize: naming, catAxisLabelColor: hex.ink, catAxisLineShow: true, catAxisLineColor: hex.ink, catAxisLineSize: 2, showValue: true, dataLabelPosition: 'inEnd', dataLabelFormatCode: fmt, dataLabelFontFace: '+mn-lt', dataLabelFontSize: size, dataLabelFontBold: true, dataLabelColor: hex.white, showLegend: false, showTitle: false, altText: alt, objectName: name });
/** The sentence that leads into the next slide. The label is bold in the notes, and it is always the last thing before the click. */
const go = t => ['SAY THIS AND CLICK', t];
/** How long the room has, in the same corner of both exercises. */
const timer = (s, t) => text(s, t, 9.6, 1.13, 3.11, 0.56, { fontSize: 26, bold: true, align: 'right', valign: 'middle', objectName: 'Time for the room' });

/** A wall of squares, one for every answer. on: how many of them are filled, and with which word. The others stay pale. */
const wall = (s, x, y, cols, rows, q, on, word, size, name) => s.addTable(Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => { const yes = i * cols + j < on; return { text: yes ? word : '', options: { fontSize: size, bold: true, align: 'center', valign: 'middle', margin: 0, color: C.background1, fill: { color: yes ? C.accent1 : C.accent5 }, border: Array(4).fill({ type: 'solid', pt: 2.5, color: hex.white }) } }; })), { x, y, w: cols * q, colW: Array(cols).fill(q), rowH: q, objectName: name });

// The clock: minutes of every slide, and how many of them belong to the room. The same as in the running order above.
const MIN = [2, 1, 0.75, 1.25, 1, 0.75, 1.25, 1.25, 1.25, 0.75, 1, 10.5, 1, 0.5, 0.75, 1, 0.75, 3.25], ROOM = { 1: 1.25, 6: 0.25, 8: 0.25, 9: 0.25, 10: 0.25, 12: 9, 13: 0.5, 18: 2.25 }, PACE = 140, pace = []; let at = 0;
/** Words that are said: what stands in round brackets is done, not said. */
const words = t => t.replace(/\([^)]*\)/g, ' ').split(/\s+/).filter(q => /\w/.test(q)).length, quoted = t => [...t.matchAll(/"([^"]+)"/g)].map(q => q[1]).join(' ');
/** The next slide. hands: seconds for what is done and not said. aloud: words on the slide that are read out. The build stops if a calm speaker (140 words a minute) needs more than the slide has. Without a question for the room the click closes SAY, so that no label stands empty. */
const slide = (layout, { source, hands = 0, aloud = '', ...notes }) => {
  const min = MIN[at], room = ROOM[++at] || 0, ask = notes.ask || [], said = [].concat(notes.say, ask.slice(-1)).reduce((a, q) => a + words(q), words(aloud) + words(quoted(ask.slice(0, -2).join(' ')))), need = said / PACE * 60 + room * 60 + hands;
  if (need > min * 60) throw new Error(`Slide ${at} has ${min * 60} seconds, and ${said} words, the room and the hands need ${Math.round(need)}. Cut words, or give it more minutes`); pace.push({ slide: at, said, spare: Math.round(min * 60 - need) });
  if (ask[0] === go('')[0]) { notes.say = [].concat(notes.say, ask); delete notes.ask; } return d.raw(layout, { ...(source ? { source: nice(source) } : {}), notes: { min, ...notes } }); };
const OWN = "the authors' own test, 24 December 2026", LAB_HOW = 'Claude in three sizes, asked through Claude Code on 24 December 2026, every time in a fresh chat. The answers were marked twice by an AI that did not know which request it was reading, not by people. Repeat it, and the numbers will be a little different.';

// ================================================================== the slides
d.sectionStart('One question');
{ // 1
  const s = slide('Statement and picture', { hands: 8,
    say: ['Good to see you. Phones away for now, please. You\'ll need them in ten minutes.', 'I have one question, and I won\'t answer it yet. Why is it warmer in summer than in winter? Turn to your neighbour and explain it. Half a minute each.'],
    ask: ['Give them a full minute. Then: "Hands up, please. Whose explanation had something in it like: in summer we\'re closer to the Sun?"', 'Count the hands, and write the number on the board. You need it again on the last slide.', ...go('If your hand was up, you\'re in very good company.')],
    wrong: ['Nobody talks. Start it yourself with a wrong answer: "I\'d say we\'re closer to the Sun. Who agrees?" Then wait.', 'Not one hand goes up. "Then you\'re better than Harvard. Look." And click.', 'Somebody explains it perfectly. "Keep that, please. At the end you\'re the judge." The others still have their own guess.', 'Your summers aren\'t warmer, because you sit near the equator. Then ask: "Why has London got a winter, and we haven\'t?"'],
    own: '[INSTRUCTOR-INPUT: optional. One sentence: what you would have answered yourself, before you read these notes]',
    numbers: 'There is no number on this slide.' });
  title(s, 'Why is it warmer|in summer than|in winter?', { size: 58, room: 7.4 }); s._slideNumberProps = null; // the table stands there
  put(s, 'table', 0, 5.75, 13.333, 'A kitchen table with a blue and white checked cloth', 'Table ground'); stand(s, 'orange', 9.95, 6.55, 1.95 / 330, 'A large orange on the table', 'Orange');
  text(s, NAME, 0.62, 0.62, 7.4, 0.36, { fontSize: 18, color: C.text2, objectName: 'Name of the session' }); text(s, 'Say it to your neighbour.', 0.62, 4.93, 7.4, 0.56, { fontSize: 30, bold: true, color: C.accent1, objectName: 'What to do' });
}
{ // 2: the people on the left are told first, the date on the right second
  const s = slide('Content', { hands: 5, source: 'University of Minnesota, 27 March 2017, on the film "A Private Universe" (1987); US Naval Observatory, for 2027, read on 24 December 2026',
    say: ['For a film from 1987, somebody asked 23 people at Harvard, at a graduation, about the seasons or the Moon. 21 of them had it wrong.', 'They weren\'t stupid. Now look at the date. We\'re closest to the Sun on the third of January, in the middle of the northern winter, with a woolly hat on. So it can\'t be the distance.', 'And yet it feels right. If you hear something often enough, it feels known.', 'We all have words like that at work. We nod at them, and we couldn\'t explain them. This half hour is for those words.'],
    ask: go('So what do we do today, when we don\'t know something? We ask an AI.'),
    wrong: ['"So what\'s the right answer?" Don\'t give it away: "You\'ll have it in ten minutes, and you\'ll find half of it yourself."', '"But in Australia it\'s summer in January." Say: "Exactly. Hold on to that." They\'ve found the key.', 'You\'re in Australia yourself, and in January it\'s your summer? Then say: "And on the very same day it\'s winter in London. Same Earth, same distance."'],
    numbers: [`Harvard: 21 of 23 students, teachers and former students had the seasons or the phases of the Moon wrong: ${url('S1')}. The film is "A Private Universe", 1987: ${url('S8')}`, `Closest on 3 January 2027, farthest away on 5 July 2027: ${url('S2')}. If you give the session in another year, look the day up again.`] });
  title(s, 'On 3 January we are closest to the Sun'); band(s);
  put(s, 'crowd', 0.48, 1.52, META.crowd.w * 0.00504, 'Twenty-three oranges in three rows, one for each person who was asked. Twenty-one are crossed out, two are not', 'Twenty-three people');
  text(s, '21 of 23', 0.62, 4.28, 3.0, 0.95, { fontSize: 54, bold: true, color: C.accent1, valign: 'middle', objectName: 'Number' }); text(s, 'people at Harvard had the\nseasons or the Moon wrong', 3.72, 4.28, 3.8, 0.95, { fontSize: 20, valign: 'middle', objectName: 'What the number counts' });
  const x = 7.82, y = 1.75; leaf(s, x, y, 2.75, 3.95, 'JANUARY 2027'); text(s, '3', x, y + 0.72, 2.75, 2.2, { fontSize: 125, bold: true, fontFace: '+mj-lt', color: C.accent2, align: 'center', valign: 'middle', objectName: 'Day' }); text(s, 'Sunday', x, y + 3.1, 2.75, 0.42, { fontSize: 22, align: 'center' });
  stand(s, 'winter', 11.52, FEET + 0.08, 0.9 / 330, 'An orange in a blue woolly hat', 'Orange in winter');
}

d.sectionStart('What an AI does if you just ask');
{ // 3
  const s = slide('Content', { hands: 3, source: `${OWN}: one question, 40 answers from Claude, in three sizes`,
    say: [`Somebody typed this into an AI, forty times: "${PLAIN}"`, 'Forty times the whole answer came at once, friendly and finished. Not once did it ask first: what do you think?', 'If you only need the answer, wonderful. But if you want to understand it, the work has just been done, and not by you.', 'It\'s like watching somebody cook, and thinking that you\'ve eaten.'],
    ask: go('Does that matter? Somebody tried it with nearly a thousand pupils.'),
    wrong: ['"Mine does ask me something." It may. One of the three sizes ended with a question to check you, in 20 of 20 answers. But only after it had explained everything.', '"I like it that way." Fair enough, if you need a fact. This session is about the other case.'],
    numbers: ['Gave the whole reason at once: 40 of 40. Asked first: none. Length on average: 261, 264 and 360 words for the three sizes.', LAB_HOW] });
  title(s, 'Just ask, and the answer is in the chat,|not in your head'); band(s);
  for (const [n, x, t, alt] of [['full', 1.9, 'the chat', 'A jam jar full of orange marmalade. Its label says: the chat'], ['empty', 5.35, 'my head', 'An empty jam jar. Its label says: my head']]) { const on = stand(s, n, x, FEET, 0.0056, alt, `Jar: ${t}`), q = on(META[n].spots.label); text(s, t, q.x, q.y, q.w, q.h, { fontSize: 18, bold: true, align: 'center', valign: 'middle', objectName: `Label: ${t}` }); }
  big(s, '40 of 40', 'answers explained\nit all at once', 8.2, 2.3, 4.5);
}
{ // 4: seven rows of squares, from minus 20 to plus 50 percent. A column is three squares wide.
  const s = slide('Content', { hands: 10, source: 'Bastani and others, PNAS, 25 June 2025: nearly 1,000 pupils, one high school in Turkey, GPT-4. Compared with pupils who had books only',
    say: ['A high school in Turkey, maths, the autumn of 2023. Some pupils practised with an AI chat. Some had only their books: they\'re the black line.', 'While they practised, the pupils with the chat were 48 percent better. No wonder. Their commonest message was: "What is the answer?"', 'Then came the exam, and nobody had the chat. The same pupils were 17 percent worse than those who had only ever had books.', 'And now the good news. A third group had a chat that was told to give hints. In the exam they did about as well as the pupils with books. No harm done. Same AI, other orders.'],
    ask: go('So let\'s give ours other orders, too. It takes three lines.'),
    wrong: ['"So AI makes us stupid?" No. This is one school, one chat and one exam. In another study, with 211 students at an American college, those who were allowed to use AI did better at once. A week later, without it, they were still ahead.', '"17 of 100 pupils failed?" No. Their marks were 17 percent lower than those of the pupils with books.'],
    numbers: [`Bastani and others: ${url('S3')}. About fifty classes. The chat with hints also knew the teachers' own solutions. One square of the cloth is 10 percent.`, `The other study: Contractor and Reyes, IZA paper 18792, July 2026, not final yet: ${url('S4')}`] });
  title(s, 'With the chat 48% better.|In the exam without it 17% worse');
  const q = 0.58, x = 0.62, y = 1.95, w = 10 * q, h = 7 * q, zero = y + 5 * q, foot = 0.5, k = 0.0018, bx = 6.86, by = zero - 605 * k, L = META.book.spots.label;
  cloth(s, x, y, 10, 7, q); chart(s, { name: 'Better or worse than pupils with books only, percent', labels: ['practising', 'in the exam'], values: [48, -17], colors: ['blue', 'orange'], x, y, w, h: h + foot, plot: { x: 0, y: 0, w: 1, h: h / (h + foot) }, col: true, gap: 200 / 3, min: -20, max: 50, fmt: '+0"%";-0"%"', size: 32, alt: 'Column chart. Compared with pupils who had books only: 48 percent better while practising with the chat, 17 percent worse in the exam without it.' });
  line(s, x, zero, bx + 0.5, zero, 'The line of the pupils with books only', { width: 3 }); put(s, 'book', bx, by, META.book.w * k, 'A blue book. It stands for the pupils who had books only', 'Book'); text(s, 'books', bx + L.x * k, by + L.y * k, L.w * k, L.h * k, { fontSize: 16, bold: true, align: 'center', valign: 'middle', objectName: 'Label of the book' });
  text(s, 'A chat told\nto give hints\ndid no harm.', 9.35, 3.0, 3.36, 1.4, { fontSize: 26, bold: true, objectName: 'The third group' }); text(s, 'One square: 10 percent', 9.35, 5.66, 3.36, 0.34, { fontSize: 16, color: C.text2, objectName: 'What a square is' });
}

d.sectionStart('Three lines and an orange');
{ // 5
  const s = slide('Content', { hands: 4, aloud: THREE.join(' '), source: `${OWN}: 40 first answers from Claude, in three sizes`,
    say: ['(Read the three lines aloud, slowly, word for word.)', 'Line one: what I want to understand, and my first guess. Wrong is fine. It tells the AI where to dig.', 'Line two does the work: don\'t tell me, ask me.', 'Line three is for later, when you explain it back and something\'s missing.', 'Now look at the squares. Forty times somebody sent these lines, and forty times a question came back. The reason never did.'],
    ask: go('Here\'s one of the forty. It\'s for you.'),
    wrong: ['"Does it work with ours?" It was tested with Claude only. But nothing in these lines belongs to one product. You\'ll try it yourselves in a few minutes.', 'Somebody takes a photo of the slide. "No need. You\'ll get the lines to copy."'],
    numbers: ['Asked first: 40 of 40. Gave the reason away: none. One question at a time: 25, two at once: 15.', 'What a wrong guess is good for: that comes from the test before this one, with another, shorter request. With the wrong guess in it 32 of 40 asked about the southern half of the Earth, without a guess 14 of 40.', LAB_HOW] });
  title(s, 'With three lines, 40 of 40 asked first');
  const x = 0.62, y = 1.5, w = 9.0, B = { color: C.accent1 }, rows = [[[['I want to understand '], ['why it\'s warmer', B], ['in summer than in winter', { ...B, softBreakBefore: true }], ['.'], ['My first guess: ', { softBreakBefore: true }], ['because we\'re closer to the Sun', B], ['.']], 1.42], [[[THREE[1]]], 0.48], [[['If I leave something out, say so,'], ['and ask me for it.', { softBreakBefore: true }]], 0.92]];
  { const said = rows.map(r => r[0].map((q, i) => (i && q[1] && q[1].softBreakBefore ? ' ' : '') + q[0]).join('')); if (said.join('|') !== THREE.join('|')) throw new Error('Slide 5: the card no longer says the three lines word for word'); }
  card(s, x, y, w, 4.42, 'Recipe card'); text(s, 'A recipe for any chat', x + 0.32, y + 0.16, 6, 0.38, { fontSize: 18, bold: true, color: C.text2, objectName: 'Head of the card' }); line(s, x, y + 0.66, x + w, y + 0.66, 'Red line of the card', { color: hex.red, width: 1.5 });
  let yy = y + 0.9; rows.forEach(([runs, h], i) => { text(s, String(i + 1), x + 0.32, yy, 0.5, 0.48, { fontSize: 26, bold: true, color: C.accent2, objectName: `Number ${i + 1}` }); text(s, runs.map(([t, o = {}]) => ({ text: t, options: { ...o } })), x + 0.92, yy, 7.78, h, { fontSize: 26, objectName: `Line ${i + 1}` }); yy += h + 0.1; if (i < 2) line(s, x + 0.32, yy, x + w - 0.32, yy, `Rule ${i + 1}`, { color: hex.rule, width: 1 }); yy += 0.12; });
  text(s, 'Change the blue words. Keep the rest.', x, 6.08, 8, 0.36, { fontSize: 18, color: C.accent1, bold: true, objectName: 'What to change' });
  wall(s, 9.953, y, 5, 8, 0.552, 40, '?', 24, 'Forty answers, forty questions'); text(s, 'One square: one answer', 9.98, 6.09, 2.73, 0.32, { fontSize: 16, color: C.text2, objectName: 'What a square is' });
}
{ // 6: the question for the room, as large as it needs to be. The words are the whole of one real answer.
  const s = slide('Content', { hands: 3, source: `${OWN}: one of the 40 first answers, the whole of it, word for word, from Claude Sonnet`,
    say: [`(Read it aloud, as if it had just come in for them.) "${FIRST}"`],
    ask: ['Wait for the room. Somebody says winter. "Right. Same day, same Earth, just as far from the Sun. So what\'s different down there?"', 'Take an answer or two, and don\'t say yes or no: "Hold on to that."', ...go('I\'ve brought the Earth with me. Who would like to be the Sun?')],
    wrong: ['Silence. "At Christmas they go to the beach there. So what is it in July?"', 'Somebody gives you the whole answer. "Hold on to that. At the end you\'re the judge."', 'Nobody wants to be the Sun. Ask somebody in the front row: "You only have to hold the torch."'],
    numbers: ['One real answer, and all it said. The others ask something else, or ask it in other words: 29 of the 40 name Australia.', LAB_HOW] });
  title(s, 'One question, and the guess is in trouble'); band(s);
  const x = 0.62, y = 1.62, w = 7.6, k = 0.004, fx = 10.0, m = META.skewer.spots.foot, on = (a, b) => [fx + (a - m.x) * k, FEET + (b - m.y) * k];
  card(s, x, y, w, 3.42, 'Card with a real answer'); text(s, 'Claude Sonnet, after the three lines', x + 0.35, y + 0.16, 6.9, 0.38, { fontSize: 18, bold: true, color: C.text2, objectName: 'Whose words these are' }); line(s, x, y + 0.66, x + w, y + 0.66, 'Red line of the card', { color: hex.red, width: 1.5 });
  const L = ['Let\'s test your guess.', 'When it\'s July and summer in places', 'like Europe or North America,', 'what season is it in Australia?']; if (L.join(' ') !== FIRST) throw new Error('Slide 6: the card no longer says the answer word for word');
  text(s, L[0], x + 0.35, y + 0.9, 6.9, 0.48, { fontSize: 26, objectName: 'The answer, first sentence' }); text(s, L.slice(1).map((q, i) => ({ text: q, options: i ? { softBreakBefore: true } : {} })), x + 0.35, y + 1.52, 7.0, 1.5, { fontSize: 28, bold: true, objectName: 'The answer, its question' });
  stand(s, 'skewer', fx, FEET, k, 'An orange on a wooden skewer, stuck into half a potato. A blue pin marks London, in the upper half, where it is summer. The lower half has a question mark. A line marks the equator', 'Orange on a skewer');
  const pin = on(836, 294), low = on(655, 655); line(s, 10.6, 1.8, pin[0] - 0.08, pin[1] - 0.06, 'Thread to the upper half', { color: C.accent1, width: 1.75 }); tag(s, 'Up here: summer', 8.4, 1.55, 2.2, 'Tag for the upper half', 18); line(s, 10.12, 4.5, low[0], low[1], 'Thread to the lower half', { color: C.accent1, width: 1.75 }); tag(s, 'Down here: ?', 8.44, 4.42, 1.75, 'Tag for the lower half', 18, 'accent2');
}

{ // 7 and 8: the orange travels from one side of the lamp to the other. The two dashed lines are parallel, and the skewer lies on both.
  const K = 0.0048, SUNX = 5.84, AT = { june: 2.92, december: 8.76 }, mid = FEET - (META.lamp.spots.foot.y - META.lamp.spots.middle.y) * K, LEANS = 0.4559, M = META.june.spots.middle;
  const table = s => { band(s); for (const w of ['june', 'december']) line(s, AT[w] + LEANS * 2.1, mid - 2.1, AT[w] - LEANS * 1.25, mid + 1.25, `The same lean, ${w}`, { color: C.accent3, width: 2, dash: true }); stand(s, 'lamp', SUNX, FEET, K, 'A lamp that is switched on. It stands for the Sun', '!!lamp'); tag(s, 'the Sun', SUNX - 0.6, 1.62, 1.2, '!!tag Sun', 18); };
  const earth = (s, w, tx, ty, fx, alt) => { put(s, w, AT[w] - M.x * K, mid - M.y * K, META[w].w * K, alt, '!!orange'); const p = META[w].spots.pin, px = AT[w] + (p.x - 1.7 - M.x) * K, py = mid + (p.y + 5.6 - M.y) * K; /* the middle of the pin's head */ line(s, fx, ty + 0.38, px + (px < fx ? 0.05 : -0.05), py - 0.1, '!!thread', { color: C.accent1, width: 1.5 }); tag(s, 'London', tx, ty, 1.1, '!!tag London', 18); };
  const light = (s, day, hours, y, color, n) => { text(s, day, 10.3, y, 2.41, 0.36, { fontSize: 20, bold: true, objectName: `!!day${n}` }); text(s, hours, 10.3, y + 0.36, 2.41, 0.52, { fontSize: 28, bold: true, color: C[color], objectName: `!!hours${n}` }); }, head = s => text(s, 'Daylight in London', 10.3, 1.62, 2.41, 0.34, { fontSize: 18, color: C.text2, objectName: '!!daylight' });
  const ghost = (s, w, t) => text(s, t, AT[w] - LEANS * 1.25 + 0.2, mid + 0.95, 1.3, 0.34, { fontSize: 18, color: C.text2, objectName: `Where the orange is in ${t}` });
  const SKY = [`Daylight in London, 51.5 degrees north: 16 h 38 min on 21 June 2027, 7 h 50 min on 22 December: ${url('S9')}, and the same address with the other day.`];
  d.build([
    () => { const s = slide('Content', { hands: 24, source: 'US Naval Observatory, for London in 2027, read on 24 December 2026',
      say: ['(Before you speak: stand as on the slide, the Sun in the middle, you where the orange is. The skewer leans towards the Sun, and so towards one side wall of the room. Remember that wall. Ask whoever sits at the laptop to press Enter when you nod. The volunteer gets the torch.)', 'You\'re the Sun. Light on the orange, please, from an arm\'s length, and never in anybody\'s eyes.', '(Hold it up.) This is the Earth. It turns round this skewer, and the skewer leans. This is June: the top half leans into the light.', '(Turn the orange once, slowly.) One turn is one day. The blue pin is London, and it\'s in the light for most of the turn: 16 hours and 38 minutes, on the 21st of June.', 'The white pin is Sydney. In the dark for most of it. That\'s the winter you\'ve just told me about.'],
      ask: go('Now I walk half a year. Sun, light to the floor, please. And all of you: watch the skewer, and shout if it turns.'),
      wrong: ['You see no light side and no dark side. Switch off the lamps at the front. Then come closer, but not closer than 20 centimetres: too near, the light reaches less than half of the orange. If it still doesn\'t work, use the slide. Everything is on it, only larger.', 'The orange is stuck on the skewer. Then twist the skewer between your fingers, and keep its lean.'],
      numbers: SKY });
      title(s, 'In June, London leans into the light'); table(s); earth(s, 'june', 3.95, 2.16, 4.3, 'An orange on a leaning skewer, lit by the lamp from the right. The upper half leans towards the lamp, and the blue pin for London is in the light'); head(s); light(s, '21 June', '16 h 38 min', 2.14, 'accent2', 1); ghost(s, 'december', 'December'); },
    () => { const s = slide('Content', { hands: 14, source: 'US Naval Observatory, for London in 2027, read on 24 December 2026',
      say: ['(Walk past in front of the Sun to the other side, while the picture moves. Your hand doesn\'t turn: the skewer leans towards the same wall as before. The Sun turns with you.)', 'You\'re the jury: did the skewer turn? (Let them answer.) No. It always leans the same way. That\'s the whole trick.', 'And the light again, please. Now I\'m on the other side of the Sun, and the same lean points away from it.', '(Turn the orange once.) Watch the blue pin. A short day and a long night: 7 hours and 50 minutes, on the 22nd of December. And in Sydney it\'s summer.', '(To the volunteer.) Stay there, please. I need you again in a minute.'],
      ask: go('So now you know. The Earth is tilted, and in summer our half leans towards the Sun. Is that right?'),
      wrong: ['It did turn, and they shouted? All the better. Go back and do it again. They\'ll remember that one.', 'Nobody says a word. Turn the skewer on purpose, and wait. Somebody will shout.', '"But the half that leans in is closer to the Sun!" By almost nothing. If the Earth were as small as a pea, one centimetre across, the Sun would be more than a hundred metres away.', '"Why does it always lean the same way?" It spins, like a top. More than that you don\'t need here. It\'s a fine question for the three lines.'],
      numbers: [...SKY, `The pea is the authors' own sum: 150 million km to the Sun, and an Earth 12,756 km across, make 118 m for one centimetre. NASA: ${url('S10')}`] });
      title(s, 'In December the same lean points away'); table(s); earth(s, 'december', 7.15, 1.66, 8.05, 'The same orange on the other side of the lamp. The skewer leans exactly as before, but now the upper half leans away from the lamp, and the blue pin for London is close to the edge of the dark'); head(s); light(s, '21 June', '16 h 38 min', 2.14, 'text2', 1); light(s, '22 December', '7 h 50 min', 3.3, 'accent2', 2); ghost(s, 'june', 'June'); },
  ], { ms: 2600 });
}
{ // 9: the sentence is whole, the explanation is not. The hole is cut into the card right behind it.
  const s = slide('Content', { hands: 4, source: `${OWN}: 40 answers from Claude, in three sizes, to half an explanation`,
    say: ['Be honest: who nodded?', 'Somebody sent exactly that sentence to an AI, forty times, and asked: is that right? 37 of the 40 answers began with yes.', 'But there\'s a hole in it. Our half leans towards the Sun. And? Why would that make it warmer?', 'The answers knew that. All forty filled the hole themselves, further down. You read it, you nod, and you never notice that you couldn\'t have said it.', 'That\'s what line three is for: if I leave something out, say so, and ask me for it.'],
    ask: ['"So what belongs in the hole? Don\'t tell me yet. Think." Count to ten in your head. It feels long. It isn\'t.', ...go('Let\'s put the Sun to work. It\'s June again, and it\'s noon in London.')],
    wrong: ['"But yes was right!" Half right. And be fair: 16 or 17 of the 40 also said that something was missing.', 'Somebody already says that the light is steeper. "You\'re one slide ahead. Keep it for half a minute."', '"And line three really does that?" With the two larger sizes, yes, and they mostly did it without the line as well. The smallest one often missed the hole, even with it. So take a larger one, if you can choose.'],
    numbers: ['Began with yes: 37 of 40. Filled the gap: 40 of 40. Asked for it: none. With the three lines, the two larger sizes named the gap in 30 of 30 answers, the smallest in 3 or 4 of 10. Without line three it was 27 or 28 of 30, and none of 10.', LAB_HOW] });
  title(s, 'Half an explanation still gets a yes');
  card(s, 0.62, 1.6, 7.15, 4.35, 'Card with half an explanation'); text(s, HALF.replace('summer our', 'summer\nour'), 1.0, 1.95, 6.5, 1.12, { fontSize: 30, objectName: 'Half an explanation' });
  const k = 4.45 / META.cutter.w, cx = 2.95, cy = 3.28; cloth(s, cx + 180 * k, cy + 166 * k, 11, 4, 298 * k / 4, 'Hole ground'); put(s, 'cutter', cx, cy, 4.45, 'A pastry cutter has cut a hole into the card, and the checked cloth shows through: here a piece of the explanation is missing', 'Pastry cutter ground'); text(s, 'And?', 1.0, 3.92, 2.1, 0.95, { fontSize: 54, bold: true, color: C.accent2, valign: 'middle', objectName: 'The question behind the hole' });
  const X = 8.31; text(s, '37 of 40', X, 1.5, 4.4, 0.98, { fontSize: 60, bold: true, color: C.accent1, valign: 'middle', objectName: 'Number' }); text(s, 'answers opened with yes', X + 0.03, 2.5, 4.37, 0.44, { fontSize: 24, objectName: 'What the number counts' }); wall(s, X, 3.2, 8, 5, 0.55, 37, 'Yes', 17, 'Forty answers, 37 of them with yes');
}
{ // 10 and 11: the same beam, 62 and then 15 degrees high. The light comes from the right. One square of the cloth is one square of light in June times a quarter: 2 x 2 in June, 2 x 6.79 in December.
  const q = 0.55, X = 5.3, Y = 4.25, right = X + 9 * q, W = BEAM * q, k = W / 286, tw = META.torch.w * k, th = META.torch.h * k;
  const light = (s, when, far) => {
    const el = SUN[when], long = LONG[when] * q, mx = right - long / 2, dx = cos(el), dy = -sin(el), back = W / 2 / Math.tan(el * Math.PI / 180) + 0.04, len = far + back, c = (far - back) / 2, turn = 90 - el;
    s.addShape(P.rect, { x: mx + dx * c - W / 2, y: Y + dy * c - len / 2, w: W, h: len, rotate: turn, fill: { color: C.accent4, transparency: 30 }, line: { type: 'none' }, objectName: '!!beam' });
    cloth(s, X, Y, 13, 4, q); s.addShape(P.rect, { x: right - long, y: Y, w: long, h: 2 * q, fill: { color: C.accent4, transparency: 42 }, line: { color: C.accent2, width: 3 }, objectName: '!!patch of light' });
    put(s, 'torch', mx + dx * (far + th / 2) - tw / 2, Y + dy * (far + th / 2) - th / 2, tw, when === 'june' ? 'A red torch, high above the cloth. Its light falls steeply and covers four squares' : 'The same torch, low above the cloth. Its light falls at a slant and covers nearly fourteen squares', '!!torch', { rotate: turn });
  };
  const left = (s, day, n, toast, alt) => { text(s, day, 0.62, 1.95, 4.4, 0.36, { fontSize: 20, objectName: '!!day' }); text(s, n, 0.62, 2.3, 4.4, 0.72, { fontSize: 40, bold: true, color: C.accent2, valign: 'middle', objectName: '!!squares' }); put(s, toast, 0.5, 3.06, 3.35, alt, '!!toast'); };
  const HOW = 'The authors\' own sum. London lies 51.5 degrees north, so at noon the Sun stands 62 degrees high on 21 June and 15 on 22 December. The air takes away some of a low light. That is left out.', from = "the authors' own sum, 24 December 2026, for noon in London: the Sun 62 degrees high on 21 June, and 15 degrees on 22 December. The air is left out";
  d.build([
    () => { const s = slide('Content', { hands: 5, source: from,
      say: ['(The volunteer shines straight at the wall, from close by.) The wall is the ground now. In June the Sun stands high: a small patch, and bright.', 'On the slide it\'s drawn to scale. This much light lands on four squares.'],
      ask: ['(Now the torch from the side, at a slant.) "In December the Sun stands low. The same light, at a slant. How many squares now? Shout a number."', 'Take three numbers, and say nothing to them.', ...go('Here comes December.')],
      wrong: ['Nobody shouts. "More than four, or fewer? Hands up for more."', 'You see no patch on the wall. The light of a phone has no edge. Leave the wall out: the slide shows it better.', 'The patch of a real torch grows more than the one on the slide, because its light spreads as well. The Sun\'s hardly does. "Count on the slide, please, not on the wall."'],
      numbers: HOW });
      title(s, 'In June the light|lands on 4 squares', { size: 34, room: 8.7 }); light(s, 'june', 1.0); left(s, '21 June, noon in London', '4 squares', 'thick', 'A slice of toast with thick butter'); },
    () => { const s = slide('Content', { hands: 6, source: from,
      say: ['Nearly fourteen. The same light, and now it has to do for more than three times as many squares.', 'Think of butter. In June you have one knob of butter for one slice of toast. In December the same knob has to do for nearly three and a half.', 'So two things belong in the hole. The light comes down more steeply, so there\'s more of it on every square. And the days are longer. That\'s why summer is warmer.', '(Clap for the volunteer, who sits down.) Thank you, Sun.', 'And did you notice? You guessed first, and then you saw it. That\'s all there is to it.'],
      ask: go('Now it\'s your turn, with something from your own work.'),
      wrong: ['"Then why isn\'t the longest day the hottest?" "I don\'t know. That\'s a lovely question for the three lines." You\'re allowed to say that. It\'s the best thing you can show them today.'],
      numbers: `${HOW} 2 squares deep and 6.8 long make 13.6, and 13.6 is 3.4 times 4.` });
      title(s, 'In December the same light|has to do for nearly 14', { size: 34, room: 8.7 }); light(s, 'december', 2.05); left(s, '22 December, noon in London', '13.6 squares', 'thin', 'A slice of toast, scraped with very little butter'); },
  ], { ms: 2200 });
}

d.sectionStart('Your turn');
{ // 12
  const s = slide('Your turn', { hands: 28,
    say: ['Phones out, please. Think of one thing at work that you nod at, and couldn\'t explain to a child. One word, not a whole subject. Only your neighbour will see it.', 'It goes into line one, with your first guess. That\'s the important bit, and wrong is fine.', 'Then in pairs. One of you types. The other one only watches: does it ask, or does it tell?', 'And please: the word, not the paper. No names, no customers, no figures, nothing secret.'],
    ask: ['Paste three-lines.txt into the team chat now, so that nobody has to type the lines.', 'Minute 0: "Choose your word, and write down your guess." Minute 1: "Off you go." Minute 5: "Swap." Minute 9: "Stop, please." In between, walk round and listen. Explain nothing.', 'Then hands only: "Who was asked something they couldn\'t answer? Who got a lecture?"', ...go('And will you still know it in a week? You could ask the AI for a quiz. Let\'s try one.')],
    wrong: ['It explains everything: send line two again. That\'s advice, not a test result. It asks two things at once: that happened in 15 of 40. Answer the first.', 'Somebody is stuck: "Write: I don\'t know." 38 of 40 answers still kept the reason back, and 35 of these gave a hint or an easier question.', 'No account: one phone for two is enough. No AI allowed, or no signal: hand out be-the-ai.txt. The neighbour plays the AI, and needn\'t know a thing about the subject.', 'Nobody has an idea: "Turnover and profit, what\'s the difference? What does a VPN do? Why is the budget made in autumn?" Something that only your company has? An AI can\'t know it. Ask the colleague who does.', 'An odd number of people: one group of three. Two of them watch.'],
    own: '[INSTRUCTOR-INPUT: optional. The word that you yourself have nodded at for too long. Say it first, and the others will dare]',
    numbers: `Two things at once, and "I don't know": ${OWN}, 40 answers each, from Claude, in three sizes.` });
  title(s, 'Your turn: one thing you nod at', { size: 36 }); s.addText('In pairs. One types, one only watches: does it ask, or tell?', { placeholder: 'body' }); timer(s, '1 + 4 + 4 minutes');
  const x = 0.62, y = 1.95, B = { color: C.accent1 }, rows = [[['I want to understand '], ['one word from your work', B], ['.'], ['My first guess: ', { softBreakBefore: true }], ['what you think, even if it\'s wrong', B], ['.']], [[THREE[1]]], [[THREE[2]]]];
  card(s, x, y, 8.5, 2.55, 'Card with the three lines'); let yy = y + 0.2; rows.forEach((runs, i) => { const h = i ? 0.4 : 0.78; text(s, String(i + 1), x + 0.3, yy, 0.45, 0.4, { fontSize: 22, bold: true, color: C.accent2, objectName: `Number ${i + 1}` }); text(s, runs.map(([t, o = {}]) => ({ text: t, options: { ...o } })), x + 0.82, yy, 7.4, h, { fontSize: 22, objectName: `Line ${i + 1}` }); yy += h + 0.2; });
  put(s, 'timer', 9.72, 1.88, 2.82, 'A kitchen timer, wound up to four minutes', 'Egg timer');
  const none = { type: 'none' }, hair = { type: 'solid', pt: 1, color: hex.rule }, cell = (v, o, last) => ({ text: nice(v), options: { fontSize: 20, color: C.text1, valign: 'middle', margin: [0.04, 0.1, 0.04, 0.3], border: [none, none, last ? none : hair, none], fill: { color: C.background1 }, ...o } });
  s.addTable([['It tells you everything?', 'Send line 2 again.'], ['You\'re stuck?', 'Write: I don\'t know.'], ['No AI, or no account?', 'Your neighbour plays the AI. There\'s a card for that.']].map((r, i) => [cell(r[0], { bold: true }, i === 2), cell(r[1], {}, i === 2)]), { x, y: 4.82, w: 12.093, colW: [4.3, 7.793], rowH: 0.62, objectName: 'What to do when' });
}
{ // 13 and 14: four cards, and on each the question lies under its own folded tea towel. The towels slide away, the cards stay where they are
  const CARD = 5.94, HIGH = 2.24, CH = 0.288, at4 = i => [0.62 + (i % 2) * (CARD + 0.213), 1.86 + Math.floor(i / 2) * (HIGH + 0.14)], long = t => t.length > 50 ? 2 : 1, TW = 5.6; // 18 pt Arial: up to 50 letters stay on one line of 5.05 inches
  const cards = (s, look) => PICK.forEach((q, i) => { const [x, y] = at4(i); card(s, x, y, CARD, HIGH, `!!card${q.n}`); text(s, String(q.n), x + 0.1, y + 0.1, 0.52, 0.5, { fontSize: 26, bold: true, color: C.accent1, align: 'center', valign: 'middle', objectName: `!!number${q.n}` }); let yy = y + 0.68; for (const [l, t] of Object.entries(q.o)) { const two = long(`${l}) ${t}`) > 1, h = two ? 0.66 : CH; text(s, `${l}) ${t}`, x + 0.76, yy, 5.05, h, { fontSize: 18, color: C[look(q, l)], objectName: `!!option${q.n}${l}` }); q.y ??= {}; q.y[l] = yy; yy += two ? 2 * CH : h; } });
  const from = 'a quiz about a page on bread, written by Claude Opus on 24 December 2026, questions 7 to 10, word for word';
  d.build([
    () => { const s = slide('Your turn', { hands: 2,
      say: ['A quiz about bread. An AI wrote it, from a page that you haven\'t read. The questions are under the tea towels. You won\'t need them.', 'My only rule: always take the longest answer. Out loud, please, all together. Number seven?'],
      ask: ['The room calls the letters: D, A, C, D. Write them on the board.', ...go('You know nothing about that page, and you haven\'t even seen the questions. Towels off.')],
      wrong: ['Nobody calls. "Which one is the longest? Together, on three." Count, and call the first one yourself, loudly.', 'Somebody knows a lot about bread. "Forget it for a minute. Only the length counts."', 'Somebody wants to know the questions. "So would I. That\'s the point."'],
      answers: PICK.map(q => `${q.n}. ${q.q} The room says ${q.longest}. ${q.longest === q.right ? 'Right.' : `Wrong. Right is ${q.right}: ${q.o[q.right]}.`}`),
      numbers: 'These four were picked, not drawn. They are questions 7 to 10, letter for letter, of the first plain quiz in the test\'s file, and the authors knew that the longest answer wins three times and loses once. This quiz is kinder to the rule than most: 8 of 10. Over all sixty quizzes the rule got 5.1 of 10 on average. The honest count is two slides on.' });
      title(s, 'Your turn: take the longest answer', { size: 36 }); s.addText('Call out the letters. The questions are under the tea towels.', { placeholder: 'body' }); cards(s, () => 'text1');
      PICK.forEach((q, i) => { const [x, y] = at4(i); put(s, 'strip', x + 0.4, y - 0.12, TW, 'A folded tea towel with orange stripes. It hides the question', `!!towel${q.n} ground`); });
      text(s, `Source: ${from}`, 0.62, 6.6, 11, 0.3, { fontSize: 11, color: C.text2, objectName: 'Source of the quiz' }); },
    () => { const s = slide('Content', { hands: 10, source: from,
      say: ['Three of four. You\'d have passed, and you don\'t know a thing about it.'],
      ask: ['For a laugh: "Who has passed a yearly online training like this? No, please don\'t answer that."', ...go('Was that luck?')],
      wrong: ['"But ten was wrong!" It was. Nobody said that the rule always works. Wait for the next slide.'],
      numbers: 'The answers are those that the AI itself gave under its quiz.' });
      title(s, '3 of 4 right, without seeing a question'); cards(s, (q, l) => l === q.longest ? (l === q.right ? 'accent1' : 'accent2') : l === q.right ? 'text1' : 'accent3');
      const tick = (x, y, name, color) => s.addShape(P.custGeom, { x, y, w: 0.32, h: 0.25, points: [{ x: 0, y: 0.13, moveTo: true }, { x: 0.11, y: 0.25 }, { x: 0.32, y: 0 }], line: { color: C[color], width: 4 }, objectName: name });
      PICK.forEach((q, i) => { const [x, y] = at4(i), mark = l => q.y[l] + 0.03; text(s, q.q, x + 0.76, y + 0.03, 5.05, 0.64, { fontSize: 18, bold: true, valign: 'middle', objectName: `Question ${q.n}` }); tick(x + 0.25, mark(q.right), `Right: ${q.n}${q.right}`, q.right === q.longest ? 'accent1' : 'accent3');
        if (q.right !== q.longest) s.addShape(P.custGeom, { x: x + 0.29, y: mark(q.longest), w: 0.24, h: 0.24, points: [{ x: 0, y: 0, moveTo: true }, { x: 0.24, y: 0.24 }, { x: 0.24, y: 0, moveTo: true }, { x: 0, y: 0.24 }], line: { color: C.accent2, width: 4 }, objectName: `Wrong: ${q.n}${q.longest}` });
        put(s, 'strip', i % 2 ? 13.6 : -TW - 0.3, y - 0.12, TW, 'The tea towel, outside the slide', `!!towel${q.n} ground`); }); },
  ], { ms: 1800 });
}
{ // 15: twenty squares are 100 percent, so a bar is as long as its share of the slide's width
  const s = slide('Content', { hands: 3, aloud: 'Now ask me five open questions, one at a time. No options.', source: `${OWN.replace('test', 'count')}: 60 quizzes written by Claude, in three sizes, with four options for every question`,
    say: ['Not only. With four options, luck gets you one in four. In sixty quizzes with 600 questions, the longest answer was right more than half the time.', 'Why? One guess: the right answer has to be careful and complete, and a wrong one doesn\'t.', 'So a quiz with options may only show that you know what a right answer looks like. Ask for this instead. (Read the card aloud.)'],
    ask: go('And once you can answer them, you\'re done. Aren\'t you?'),
    wrong: ['"Can\'t it make all the answers equally long?" You can ask for that, and it helps. Then the longest was right in 31.9 percent. Without options there\'s nothing to guess from.'],
    numbers: ['The longest option was right: 51.5 percent of 600 questions, counted by a program, ties in parts. Half marks or better: 32 of 60 quizzes. Three pages: the seasons, bread, a balance sheet. Why it is so is only a guess. One square of the cloth is 5 percent.', 'The line on the card is advice, not a test result. It is in three-lines.txt.'] });
  title(s, 'Half the time, the longest answer is right');
  const q = 0.46, x = 0.62, y = 1.62, room = 2.85, w = 20 * q, h = 6 * q; cloth(s, x + room, y, 20, 6, q); chart(s, { name: 'Right answers, percent of 600 questions', labels: ['Luck', 'The longest answer'], values: [25, LAB['quiz-maker'].plain.longest_is_right], colors: ['grey', 'orange'], x, y, w: room + w, h, plot: { x: room / (room + w), y: 0, w: w / (room + w), h: 1 }, gap: 0, max: 100, fmt: 'General"%"', size: 48, naming: 20, alt: 'Bar chart. In 600 questions the longest answer was right in 51.5 percent. Pure luck with four options would give 25 percent.' });
  text(s, 'One square: 5 percent of 600 questions', x + room + w - 5, y + h + 0.06, 5, 0.32, { fontSize: 16, color: C.text2, align: 'right', objectName: 'What a square is' });
  card(s, x, 4.86, 8.4, 1.56, 'Card with the line for a quiz'); text(s, 'Ask for this instead', x + 0.32, 4.95, 6, 0.36, { fontSize: 18, bold: true, color: C.text2, objectName: 'Head of the card' }); text(s, 'Now ask me five open questions,\none at a time. No options.', x + 0.32, 5.31, 7.8, 1.06, { fontSize: 28, color: C.accent1, bold: true, objectName: 'The line for a quiz' });
  put(s, 'pencil', 9.95, 4.82, 2.05, 'A blue pencil', 'Pencil');
}

d.sectionStart('And in a week?');
{ // 16: two cloths of 40 squares, one square for each word. A bar is as high as a cloth, so it covers as many squares as words were kept.
  const s = slide('Content', { hands: 6, source: 'Karpicke and Roediger, Science, 15 February 2008: 40 words of Swahili',
    say: ['Forty words of Swahili. By the end of the first day nearly everybody knew all forty.', 'But they\'d learned them in two ways. Some kept testing themselves on all forty. The others stopped testing a word as soon as they knew it. Sounds sensible, doesn\'t it? Tick, done.', 'A week later: 32 words against 14. Every square is one word.', 'And the dashed line? That\'s what both had expected: about half. They couldn\'t feel the difference.', 'So the feeling is no guide. You find out in a week, or you never do.'],
    ask: go('Before you believe all this, here\'s what the little tests behind it can\'t tell you.'),
    wrong: ['"That\'s vocabulary, not work." True. It\'s one study, with forty words. It doesn\'t say how much testing yourself helps with a budget.', '"Who has the time to repeat everything?" Nobody. That\'s why the last slide is about one question, and five minutes.'],
    numbers: [`Karpicke and Roediger: ${url('S5')}. A week later about 80 percent for those who kept testing themselves on all the words: 32 of 40. In the two groups that stopped testing a word they knew, 36 and 33 percent: 14 and 13 words. The slide shows the 14. Everybody had predicted about 50 percent.`] });
  title(s, 'A week later: 32 words against 14');
  const u = 0.5, x = 0.62, y = 1.97, gap = 0.4, w = 10 * u, h = 4 * u, all = 2 * (h + gap); text(s, 'What both had expected: about half', x + w / 2 - 2.0, 1.3, 4.6, 0.34, { fontSize: 18, objectName: 'What the dashed line means' });
  cloth(s, x, y, 10, 4, u, 'Cloth ground 1'); cloth(s, x, y + h + gap, 10, 4, u, 'Cloth ground 2'); chart(s, { name: 'Words kept after a week, of 40', labels: ['stopped testing a word once they knew it', 'kept testing all 40 words'], values: [14, 32], colors: ['blue', 'orange'], x, y: y - gap / 2, w, h: all, plot: { x: 0, y: 0, w: 1, h: 1 }, gap: gap / h * 100, max: 40, fmt: '0', size: 54, names: false, alt: 'Bar chart. Words kept after a week, of 40: 32 by those who kept testing themselves on all the words, 14 by those who stopped testing a word once they knew it. Both had expected about 20.' });
  line(s, x + w / 2, 1.68, x + w / 2, y + 2 * h + gap + 0.08, 'Mark: what both had expected', { width: 2.5, dash: true });
  for (const [i, t] of [[0, 'kept testing\nall 40 words'], [1, 'stopped testing a word\nonce they knew it']]) text(s, t, x + w + 0.5, y + i * (h + gap), 6.5, h, { fontSize: 28, bold: true, valign: 'middle', color: C[i ? 'accent1' : 'accent2'], objectName: `Habit ${i + 1}` });
}
{ // 17
  const s = slide('Content', { hands: 3, source: "the authors' own tests, 24 December 2026, with Claude, in three sizes. These slides were made with the help of Claude",
    say: ['Behind this half hour there are a few little tests: 670 answers from an AI. One maker\'s AI, one school subject, one day.', 'They show that it asks first, if you tell it to. They don\'t show that you learn more that way. Nobody has tested these three lines on people.', 'The pupils in Turkey and the forty words: those were tests with people, but with other instructions.', 'So please don\'t believe me. Try it for a week.'],
    ask: go('That takes five minutes in your calendar. Get it out, please.'),
    wrong: ['"So you\'ve got no proof?" Say it plainly: "Not for these three lines. What has been shown: pupils with a chat that simply gave the answer did worse in the exam without it, and testing yourself keeps words alive. That three lines do that for you is a good guess, and you can check it yourself."'],
    numbers: ['670 is 230 answers about the seasons, 360 with the three lines and their variants, and 80 about notes on the seasons with mistakes in them. The quizzes are not counted in it.', LAB_HOW] });
  title(s, 'The tests were about the AI, not about you');
  const k = 4.3 / META.plate.w, mx = 562 * k, my = 565 * k; for (const [i, [n, what, alt]] of [['670', 'answers tested', 'A plate. On it: 670 answers tested'], ['0', 'people tested', 'An empty plate. On it: 0 people tested']].entries()) { const x = 0.5 + i * 4.35, y = 1.72; put(s, 'plate', x, y, 4.3, alt, `Plate ${i + 1}`); text(s, n, x + mx - 1.2, y + my - 0.86, 2.4, 1.1, { fontSize: 66, bold: true, align: 'center', valign: 'bottom', color: C[i ? 'accent2' : 'accent1'], objectName: `Number ${i + 1}` }); text(s, what, x + mx - 1.2, y + my + 0.3, 2.4, 0.36, { fontSize: 20, align: 'center', objectName: `What the number counts ${i + 1}` }); }
  text(s, 'One maker\'s AI.\nOne subject:\nthe seasons.\nOne day.', 9.55, 2.5, 3.16, 2.3, { fontSize: 26, lineSpacingMultiple: 1.2, objectName: 'How small the tests are' });
}
{ // 18
  const s = slide('Your turn', { hands: 12,
    say: ['(Make your own entry where they can see it.) Today in a week, five minutes. The title is your word: what is it, in my own words?', 'When it rings: no AI, no notes. Say it out loud, as if you were telling a colleague. Whatever you can\'t say, you look up.'],
    ask: ['Give them a minute.', '"And now the first question again. Same neighbour, half a minute each. Why is it warmer in summer than in winter?" A full minute.', '"Hands up: who would say it differently now than half an hour ago?" Look at the number on the board, and smile.', 'Then ask your judge, or everybody: "What must be in it?" Steeper light, and longer days.', 'Something to take home: "Why hasn\'t Singapore got a summer? Don\'t tell me."', 'YOUR LAST SENTENCE', 'Thank you. And now we eat the Earth. (Not the one with the pins. Hand out the others.)'],
    wrong: ['The second time nobody talks. Say half of it yourself: "The Earth is tilted. That\'s it, isn\'t it?" Somebody will protest.', 'Somebody still says that we\'re closer to the Sun. "Then you\'ve got the best question of us all for next week."', 'No time left? Leave out everything but the calendar.'],
    answers: ['The Earth always leans the same way. In June the northern half leans towards the Sun: its light comes down more steeply, so there\'s more of it on every square, and the days are longer. The distance hardly matters.', 'Singapore lies near the equator. The Sun is high there all year, and every day is about twelve hours long.'],
    own: '[INSTRUCTOR-INPUT: optional. The question that you have put into your own calendar]',
    numbers: 'Nothing to look up. Afterwards send three-lines.txt to everybody who hasn\'t got it yet.' });
  title(s, 'In a week, say it out loud, on your own', { size: 36 }); s.addText('Put it in your calendar now. Then back to the first question.', { placeholder: 'body' });
  const x = 0.62, y = 2.05, w = 7.1; leaf(s, x, y, w, 4.2, 'TODAY IN A WEEK'); text(s, '5 minutes', x, y + 0.86, w, 0.95, { fontSize: 54, bold: true, fontFace: '+mj-lt', align: 'center', valign: 'middle', color: C.accent2, objectName: 'How long' }); text(s, 'What is __________,\nin my own words?', x + 0.2, y + 1.94, w - 0.4, 1.12, { fontSize: 30, bold: true, align: 'center', valign: 'middle', objectName: 'The question' }); text(s, 'Out loud. No AI, no notes.', x + 0.2, y + 3.32, w - 0.4, 0.42, { fontSize: 22, align: 'center', objectName: 'How' });
  put(s, 'peeled', 8.55, 1.75, 4.12, 'The orange, peeled. One piece lies beside it', 'Peeled orange');
}

// ================================================================== two pages to paste and to print
const page = (f, t) => { fs.writeFileSync(path.join(HERE, f), t.trim() + '\n'); };
page('three-lines.txt', `
LEARN ANYTHING WITH AI: THREE LINES

Copy these three lines into any chat. Put your own words into the brackets.

  I want to understand [one word from your work]. My first guess: [what you think, even if it's wrong].
  ${THREE[1]}
  ${THREE[2]}

For example:

  ${THREE.join('\n  ')}

When you're stuck, write:

  I don't know.

When it explains everything after all, send the second line again:

  ${THREE[1]}

When you want a quiz, without options that you could guess from:

  Now ask me five open questions, one at a time. No options.

When you learn from your own notes, and they may go into an AI (paste them under it):

  ${NOTES}

It can't find a mistake that only your company would know about.

In a week: five minutes in your calendar, with one question as the title. Say the answer out loud, without an AI and without notes. Whatever you can't say, you look up.

Before you type: put in the word, not the paper. No names, no customers, no figures, nothing secret. Use only an AI that you're allowed to use at work. And an AI can be wrong: if it matters, look it up somewhere else as well.

What was tested, on 24 December 2026, with Claude in three sizes: the three lines with the example above, "I don't know", and the line for your own notes. The second try and the quiz line are advice. Nobody has tested yet whether people learn more this way. Nothing in the lines belongs to one product.
`);
page('be-the-ai.txt', `
YOU ARE THE AI NOW

Your neighbour wants to understand something. You help, but you don't explain.
You needn't know anything about it. It's easier if you don't.

YOU BEGIN
  "What do you want to understand? And what's your first guess?"

YOUR THREE RULES
  1. Don't tell. Ask.
  2. One question at a time. Then wait, and count to five in your head.
  3. If something is missing, say so, and ask for it. Don't fill it in.

QUESTIONS THAT ALWAYS FIT
  What do you mean by that word?
  What happens first? And then?
  Why is that so?
  Have you got an example from last week?
  What would go wrong without it?

IF YOUR NEIGHBOUR SAYS "I DON'T KNOW"
  Ask for something smaller: "Which part of it do you know?"
  Or: "Where did you last meet that word?"

IF YOUR NEIGHBOUR SAYS "THAT'S IT"
  Say it back in one sentence, and stop where it breaks:
  "First this, then that. And what comes in between?"

After four minutes you swap.

What neither of you knows goes on a slip of paper. It's the question
for the colleague who does know.
`);

// ================================================================== the checks at the end
{ const all = MIN.reduce((a, q) => a + q, 0), room = Object.values(ROOM).reduce((a, q) => a + q, 0); if (all !== 30 || at !== MIN.length || d.clock !== 30) throw new Error(`${at} slides, ${all} minutes in the plan, ${d.clock} in the notes: the session has 30`); if (room < 14) throw new Error(`Only ${room} minutes belong to the room`);
  console.log(`${room} of ${all} minutes belong to the room. ${pace.reduce((a, q) => a + q.said, 0)} words to say. Seconds to spare at ${PACE} words a minute, by slide: ${pace.map(q => `${q.slide}: ${q.spare}`).join(', ')}`); }
/** Without this a program may break a number in a bar in two. PowerPoint's own switch for it is "Wrap text in shape". */
{ const f = await d.save(), JSZip = createRequire(path.join(ROOT, 'studio/decks/kit.mjs'))('jszip'), z = await JSZip.loadAsync(fs.readFileSync(f)); let n = 0;
  for (const q of Object.keys(z.files).filter(q => /^ppt\/charts\/chart\d+\.xml$/.test(q))) z.file(q, (await z.file(q).async('string')).replace(/<c:dLbls>[\s\S]*?<\/c:dLbls>/g, l => l.replace(/<a:bodyPr\s*\/>/g, () => { n++; return '<a:bodyPr wrap="none"/>'; })), { createFolders: false });
  if (n < 3) throw new Error(`Only ${n} charts have labels that stay on one line`); fs.writeFileSync(f, await z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } })); }
