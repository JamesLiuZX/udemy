// bench.js: style frames of the album. Every scene is one still:  nice -n 5 node studio/tools/stills.mjs episodes/write-like-you --scenes bench.js --sheet
// The words are the script's: her sentences are hers, the AI's answers are real answers of our test, and what the keeper writes is only the bench's.
import { album, raw, ready, bare } from './world.js';
import { endCard, FRAME } from 'kit/receipt.js';

const REPLY = 'Are you thinking your message is lost, like the Babes in the Wood? Well, it is not, but it will have to sit a spell.\nI am away from Monday, 11 January 2027, and will be back on Thursday, 14 January, and I shall not be reading any messages in between.\nIf you have an order that cannot wait, do not sit there looking pained over it. Dot will take it up at extension 214.';
const WRITERS = [['Mildred Aldrich', 'Aldrich'], ['Katharine Morse', 'Morse'], ['Esther Root', 'Root'], ['Marjorie Crocker', 'Crocker'], ['Frances Roe', 'Roe'], ['Theodore Roosevelt', 'Roosevelt'], ['Maud Howe Elliott', 'Elliott'], ['Elinore Stewart', 'Stewart'], ['Mark Twain', 'Twain'], ['Helen Keller', 'Keller'], ['Agness Foster', 'Foster'], ['Coningsby Dawson', 'Dawson'], ['Russell Kelly', 'Kelly'], ['Clarice Richards', 'Richards']];

const PLAIN = 'Dear Mr. Finch,\nI am writing to let you know that your order of 40 oak boards, originally promised for Tuesday 19 January 2027, will now be delivered on Thursday 21 January, between 8:00 and 12:00.\nThe delay is due to a broken saw. It has now been repaired. The price of your order remains unchanged.\nPlease make sure someone is available to sign for the delivery on Thursday.\nWe apologise for the inconvenience and appreciate your patience.\nKind regards,\nE';

export default album({ scenes: {
  /** The opening frame: somebody has left a telephone in the place where her picture ought to be. */
  open: A => { A.view(1960, 1010, .8); A.photo('doorway', { x: 1165, y: 830, w: 1560, r: -1.7 }); A.corners({ x: 2520, y: 1160, w: 1300, h: 1560, r: 1 }); A.write('Not her. But\nher kind of door.', { x: 830, y: 1395, size: 100 }); A.phone({ x: 2520, y: 1590, w: 1120, r: 4.5, near: .85, screen: { from: 'Automatic reply', body: REPLY, size: 72, small: 46 } }); },

  /** The widest view: fourteen people, pressed. */
  wide: A => { A.view(-300, 1060, .27, -9); WRITERS.forEach(([who, name], i) => { const page = i < 7 ? 1 : 0, k = i % 7, row = k < 4 ? 0 : 1, n = row ? 3 : 4, x0 = page ? -4180 : -110, x = x0 + 230 + (4070 - 460) * ((row ? k - 4 : k) + .5) / n + (row && !page ? 210 : 0); A.plant(who, { x, y: row ? 1980 : 900, L: 800, unit: 142, label: name, size: 128, near: .42, strips: 1 }); }); A.mark('ring', 190, 920, 730, 200, { w: 26, near: .5 }); A.judge({ x: 1500, y: 3080, w: 1700, r: -4 }); A.stub({ x: -4100, y: -950, r: 24, w: 1500 }); },

  /** The closest: her own plant, and over it the stain that the copy leaves. Where the glassine is clear, the copy has a leaf. */
  close: A => { A.view(1240, 612, 1.55); A.plant('Elinore Stewart', { x: 1000, y: 1700, L: 1250, unit: 230, near: 1.6 }); A.glass({ stain: { who: 'letters/best', x: 994, y: 1704, L: 1250, unit: 230, near: 1.6, words: ['one', 'had', 'have'], size: 74 } }); },

  /** A real answer of an AI, six lines. It comes out of the one who has been cut out of the picture. The dog isn't fooled. */
  answer: A => { A.view(1900, 1000, .9); A.slip('I did think of offering you a discount for the trouble, but I suspect you would have called me a fool for giving away money over a saw, so I have left it alone.', { x: 1836, y: 880, w: 1950, h: 830, cols: 31, size: 63, pad: [82, 120], r: -1.2 }); A.sitter({ name: 'dog', x: 2625, y: 1120, w: 960, r: 1.2 }); A.write('Nobody had thought of a discount.', { x: 905, y: 1340, size: 84 }); },

  /** A request, typed today, over the page that it is copied from. */
  request: A => { A.view(1900, 1000, .8); [['the office', 330, "After two more such days I \"arrived.\" When I went up to the office where I was to file, the door was open and the most taciturn old man sat before a desk."], ['the moon', 1150, 'It was too beautiful a night to sleep, so I put my head out to look and to think. I saw the moon come up and hang for a while over the mountain']].forEach(([t, y, w], i) => { A.letter(w, { x: 2660, y: y + 330, w: 1130, h: 600, size: 86, r: i ? -.7 : 1, pad: [64, 40] }); A.corners({ x: 2660, y: y + 330, w: 1130, h: 600, r: i ? -.7 : 1, size: 120, z: 2.5 }); }); A.phone({ x: 1420, y: 1490, w: 1120, r: -5, near: .85, screen: { from: 'To Claude', body: 'Write it so that it sounds like me. Here are five passages that I have written.', size: 84, small: 50 } }).type(0, 17); },

  /** One number as a big thing: all 780 of them are there. */
  number: A => { A.view(1920, 1080, .5); A.number('780', { x: 110, y: 30, size: 1200, color: 'yellow' }); A.scraps(['so', 'so I', 'so', 'so we', 'so'], { n: 780, x: 3500, y: 1010, w: 2760, h: 3000, size: 118, heap: .62 }); A.strip('moping', { x: 560, y: 1500, size: 250, r: -3, around: ['the good of', 'got up and'] }); A.write('once', { x: 1060, y: 1400, size: 230 }); },

  /** Five amounts: one word of five people, five leaves held in one hand. The length of a leaf is its number. */
  compare: A => { A.view(1920, 1080, .5); A.write('“so”, in\n1,000 words', { x: 190, y: 110, size: 180 }); const F = [330, 1290]; [['bark', 2.5, 'Maud Howe Elliott', 43, 90, -130], ['rust', 3.5, 'Mark Twain', 20, 70, -150], ['olive', 6.8, 'Frances Roe', 4, 60, -92], ['straw', 7.7, 'Marjorie Crocker', -9, 60, -92], ['sage', 10.1, 'Elinore', -24, 70, -110]].forEach(([tint, v, name, r, dx, dy], i) => { const a = r * Math.PI / 180, len = v * 285, x = F[0] + Math.cos(a) * len, y = F[1] + Math.sin(a) * len, me = i === 4; A.leaf({ x: F[0], y: F[1], len, tint, r, seed: [14, 5, 9, 4, 21][i], broad: .18, strip: 0, z: 2 + i * .1 }); A.write(v.toFixed(1), { x: x + dx, y: y + dy, size: me ? 220 : 160, color: me ? 'yellow' : 'white' }); A.write(name, { x: x + dx + (me ? 6 : 320), y: y + dy + (me ? 240 : 34), size: me ? 130 : 112 }); }); },

  /** A count: 24 office mails, one stamp for each. The postmark is on those that made something up. */
  count: A => { A.view(1920, 1080, .5); A.stamps({ x: 150, y: 90, w: 410, cols: 8, gap: [38, 34] }).cancel(0, [0, 2, 3, 5, 6, 8, 9, 11, 13, 14, 17, 18, 20, 22], { ring: 'NOT IN OUR NOTES', date: 'MADE\nUP' }); A.write('14 of 24 said something that nobody had told the AI', { x: 160, y: 1650, size: 150 }); },

  /** Two people of the film. There is no photograph of them, because we made them up. */
  people: A => { A.view(1920, 1080, .5); A.corners({ x: 860, y: 690, w: 1360, h: 1240, r: -1, size: 130 }); A.person('customer', { x: 860, y: 740, w: 1080 }); A.corners({ x: 2830, y: 1000, w: 2060, h: 2080, r: .8, size: 150 }); A.person('dot', { x: 2790, y: 1130, w: 2300 }); A.write('No photograph of Dot.\nWe made her up.', { x: 200, y: 1470, size: 150 }); },

  /** The sign for the AI: somebody has been cut out of the picture, and the hand is still on his shoulder. */
  ai: A => { A.view(1900, 1000, .72); A.slip(PLAIN, { x: 2640, y: 1270, w: 1290, h: 1980, size: 58, r: 2 }); A.sitter({ x: 2210, y: 1190, w: 1540, r: -2.4 }); A.write('The one\nwho writes', { x: 650, y: 560, size: 150 }); A.write('No picture of it exists.', { x: 656, y: 960, size: 74 }); },

  /** The master picture, three times. */
  page_start: A => { A.view(1920, 1080, .5); A.mypage({ under: 'card' }); },
  page_half: A => { A.view(1920, 1080, .5); A.mypage({ have: ['title', 'portrait', 'corners', 'rules', 'notes', 'ask', 'how', 0, 1, 2], under: 'typed' }); },
  page_full: A => { A.view(1920, 1080, .5); A.mypage({ have: 'all', under: 'ink', facts: ['who', 'what', 'when', 'how much'] }); A.stub({ x: 2590, y: 230, r: -9 }); },

  /** A published source, with its label. */
  source: A => { A.view(1900, 1000, 1); A.cutting({ x: 1800, y: 850, w: 1810, r: -1.4, pad: [90, 74], parts: [{ text: 'Rowling and “Galbraith”: an authorial analysis', size: 104, style: 'bold', gap: 40 }, { text: 'The only person consistently suggested by every analysis was Rowling, who showed up as the winner or the runner-up in each instance.', size: 80, line: 1.42 }] }); A.mark('line', 1262, 1130, 2130, 1112, { w: 24, z: 3.4, color: 'ochre', press: 1 }); A.write('Patrick Juola, Language Log, 16 July 2013', { x: 1000, y: 1318, size: 84 }); A.judge({ x: 3010, y: 1210, w: 1050, r: -17 }); },

  /** A place outside the album: inside a photograph. */
  inside: A => { const p = (A.view(1900, 1000, .5), A.photo('doorway', { x: 1900, y: 1000, w: 2500, into: true, near: 1.4 })); A.enter(p, 0, { dur: .1 }).drift(.2, { dx: 40, dy: -10, z: 1.07 }, 4); },

  /** Two ideas for a thumbnail. Somebody has glued the AI's sentence over her mouth. */
  thumb_mouth: A => { A.view(1900, 1000, .72); A.photo('glasses', { x: 2190, y: 1180, w: 1700, r: 2, corners: false }); A.slip('We apologise for\nthe inconvenience\nand appreciate\nyour patience.', { x: 1990, y: 1390, cols: 17, size: 112, r: -4, pad: [54, 40], line: 1.3 }); A.write('Not\nme.', { x: 610, y: 520, size: 420, line: .98 }); },
  /** And a voice that is only a costume: the hat of the girl on the left has been cut out, tabs and all, and it fits everybody. */
  thumb_hat: A => { A.view(1920, 1080, .5); const g = A.photo('straw', { x: 690, y: 850, w: 1160, r: -1.6 }); A.piece(g, 'hat').go(0, { x: 4600 }, .1); const on = (ph, u, v, w, r, k = .30) => { const [x, y] = ph.spot(u, v); A.piece('straw', 'hat', { x, y: y - w * k * .5, w: w * 1.9, r }); }; on(A.photo('glasses', { x: 1890, y: 830, w: 1010, r: 1.2 }), .47, .20, 760, -5); on(A.photo('horses', { x: 3090, y: 470, w: 1200, r: -1.4, crop: [.01, .50, .52, .985] }), .185, .715, 360, 8); on(A.photo('doorway', { x: 3040, y: 1400, w: 890, r: 1.8, crop: [.70, .36, .965, .76] }), .9197, .462, 330, -7); A.write('It fits everybody.', { x: 170, y: 1690, size: 290 }); },

  /** The ground of the last card: the bare page, the till receipt, and an empty set of corners for the next film. */
  receipt: raw(async s => { await bare(s, { corners: [[FRAME.x, FRAME.y, FRAME.w, FRAME.h]] }); endCard(s, { title: 'Write\nlike you', rows: [['Answers by the AI', '947'], ['Made up, with a voice', '14 of 24'], ['With two sentences', '2 of 24'], ['Dashes in 144 letters', '0'], ['Real letter found', '262 of 264']], right: 'About half\nWe’d have bet on a list of nevers', take: 'Might they keep it?\nWrite it yourself', code: [10.1, 7.7, 6.8, 5.6, 5.5, 5.5, 5, 3.5, 3.5, 3.4, 3.3, 3, 2.6, 2.5], hot: 0, codeNote: '14 writers', foot: 'Our own test, 26 December 2026, with Claude.', field: '#1b1e20' }); }),
} });
