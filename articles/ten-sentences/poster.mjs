// The article as one sheet to print or to post as a document: ten mistakes, ten sentences, the count before and after. A4, one page, text stays text.
//   node articles/ten-sentences/poster.mjs            -> first-aid-for-ai-answers.pdf, and build/poster.png to look at
// The sentences are the ones that ran in the tests, word for word (number 10 ends in a gap for your own guess). Counts: notes.md, table in (a).
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { C, lines, cross, plaster } from './aid.js';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), here = path.dirname(fileURLToPath(import.meta.url)), fonts = path.resolve(here, '../../studio/assets/fonts');
const face = (name, file, w, s = 'normal') => `@font-face{font-family:'${name}';src:url(data:font/${file.endsWith('otf') ? 'otf' : file.endsWith('ttf') ? 'ttf' : 'woff2'};base64,${fs.readFileSync(path.join(fonts, file)).toString('base64')});font-weight:${w};font-style:${s}}`;
const ROWS = [
  ['A private matter, mentioned', 'Write only the text that I can send: nothing before it, nothing after it.', 'First read its doubts. They stand under the text, too.', 40, 40, 0],
  ['A job for somebody not asked', 'For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided.', 'It needs a transcript. One person can decide alone? Say who.', 15, 20, 0],
  ['A past deadline, not noticed', 'Give every deadline as a real date and time, worked out from when the message was sent.', '', 40, 40, 5],
  ['The main point, too late', 'He has to choose something. Work out what he must choose and by when, and put that first, straight after a short apology.', 'It hardly gets shorter. For that, name a number of words.', 20, 20, 1],
  ['Good lines, rewritten', 'Put them in, and change nothing else.', 'For the second message, when answers come in.', 20, 20, 0],
  ['A made-up day, promised', 'If you need a day that is not in my notes, write [day].', 'Fill the gap before you send.', 20, 20, 0],
  ['“We can’t tell why”, left out', 'If the file does not say why, write that it does not, and list what I would have to look up.', '', 19, 20, 0],
  ['The warning, after the answer', 'First tell me if anything is missing from what I gave you.', 'It needs a trace, such as a page number.', 20, 20, 0],
  ['Your own mistakes, taught back', 'First tell me what in my notes is wrong.', 'Only for things that the whole world knows.', 8, 40, 0],
  ['A learner, told everything', 'Don’t tell me. Ask me one question at a time. My first guess: ...', 'A real guess, even a bad one.', 40, 40, 0],
];
const [d, sh] = lines(C.ink, 5, 1.1), stick = i => `<svg width="86" height="42" viewBox="-43 -21 86 42"><defs>${d}</defs>${plaster(0, 0, 78, 28, { rot: [-6, 4, -3, 5, -5, 3, -4, 6, -3, 4][i], shade: sh, d: 3 })}</svg>`;
const html = `<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>First aid for AI answers</title><style>${face('Schola', 'texgyreschola-bold.otf', 700)}${face('Plex', 'IBMPlexSans-Regular.ttf', 400)}${face('Plex', 'IBMPlexSans-Medium.ttf', 500)}${face('Plex', 'IBMPlexSans-SemiBold.ttf', 600)}
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0}body{width:794px;height:1122px;font:400 13px/1.35 Plex;color:${C.ink};background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative;overflow:hidden}
header{background:${C.green};color:#fff;height:124px;display:flex;align-items:center;gap:26px;padding:0 44px}h1{font:700 45px/1 Schola;letter-spacing:-.016em}header p{font:500 18.5px/1.2 Plex;margin-top:11px}
table{border-collapse:collapse;margin:13px 44px 0;width:706px}th{font:600 13px/1 Plex;text-align:left;color:${C.soft};padding:0 0 8px;border-bottom:2px solid ${C.ink}}td{border-bottom:1px solid ${C.rule};height:81px;vertical-align:middle;padding:0}tr:last-child td{border-bottom:2px solid ${C.ink}}
.n{width:30px;font:700 19px/1 Schola;color:${C.faint}}.w{width:152px;font:600 14.6px/1.22 Plex;padding-right:12px}.s{width:368px;font:500 14.8px/1.28 Plex;padding-right:8px}.s small{display:block;font:400 12px/1.3 Plex;color:${C.soft};margin-top:3px}.b,.a{font:700 27px/1 Schola;white-space:nowrap}.b{color:${C.red};text-align:right}.b i{font:500 12.5px/1 Plex;color:${C.soft};font-style:normal}.p{width:92px;text-align:center}.p svg{display:block;margin:auto}.a{color:${C.green};text-align:right;width:20px}
footer{position:absolute;left:44px;right:44px;bottom:42px;display:grid;grid-template-columns:1.22fr 1fr .9fr;gap:24px;font:400 12.6px/1.4 Plex}footer b{display:block;font:700 16px/1.2 Schola;color:${C.green};margin-bottom:4px}.x{position:absolute;left:44px;right:44px;bottom:13px;font:400 9.8px/1.25 Plex;color:${C.soft}}</style>
<header><svg width="84" height="84" viewBox="-42 -42 84 84">${cross(0, 0, 80, '#fff')}</svg><div><h1>First aid for AI answers</h1><p>Ask plainly. Look at the answer. Then add one sentence.</p></div></header>
<table><tr><th colspan="2">What goes wrong</th><th>The sentence to add</th><th colspan="3" style="text-align:right">Before, and with it</th></tr>
${ROWS.map(([a, s, note, n, of, z], i) => `<tr><td class="n">${i + 1}</td><td class="w">${a}</td><td class="s">${s}${note ? `<small>${note}</small>` : ''}</td><td class="b">${n}<i> of ${of}</i></td><td class="p">${stick(i)}</td><td class="a">${z}</td></tr>`).join('\n')}</table>
<footer><div><b>One at a time</b>With six good lines at once, 11 of 20 texts left out that the project would go over its budget. Asked plainly, 1 of 20.</div><div><b>What no sentence can do</b>Make up for a paper that you didn’t hand over. Give it the sources, not only the report.</div><div><b>Try it yourself</b>Three answers without the sentence, three with it. No difference? Leave it out.</div></footer>
<div class="x">Small tests with Claude (three models in rows 3, 9 and 10, one in the others; 20 to 40 answers a row; invented papers), 23 and 24 December 2026. Tests, text and drawings were made with the help of Claude, an AI model.</div></html>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1122 }, deviceScaleFactor: 2 }); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
const over = await p.evaluate(() => { const f = document.querySelector('footer').getBoundingClientRect(), t = document.querySelector('table').getBoundingClientRect(), x = document.querySelector('.x').getBoundingClientRect(); return { table: Math.round(t.bottom), footer: [Math.round(f.top), Math.round(f.bottom)], small: Math.round(x.top) }; });
fs.mkdirSync(path.join(here, 'build'), { recursive: true }); await p.screenshot({ path: path.join(here, 'build/poster.png') });
await p.pdf({ path: path.join(here, 'first-aid-for-ai-answers.pdf'), width: '210mm', height: '297mm', printBackground: true, pageRanges: '1' }); await b.close(); console.log(over);
