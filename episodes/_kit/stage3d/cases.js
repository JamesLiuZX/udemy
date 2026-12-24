// The awkward cases for studio/kit/stage3d.js: long and short words, nothing, minus, billions, two stages at once, other pages. Same clock as the bench, 16:9 only (the places are fixed):
//   node studio/engine/render.mjs episodes/_kit/stage3d --scenes cases.js --frames 8,16,...
import { text } from 'kit';
import { stage3d, trueScale3d } from 'kit/stage3d.js';

export default { transition: 'cut', scenes: {
  flats(s) {      // five labels, some long, one at the very edge, on parts that come apart
    const st = stage3d(s), sl = st.add('slab', { layers: 4, size: 0.9 }); st.camera.shot('hero').orbit(6); sl.explode(1, { gap: 0.55 });
    [['Cash', 'right'], ['Bonds that nobody else wanted to buy in the spring', 'right'], ['A', 'left'], ['Loans to very small companies in the north of the country', 'left']].forEach(([q, side], i) => st.label(sl.part(i), q, 1.5 + i * 0.4, { side }));
    st.label(sl, 'Everything in the fund, from the bottom to the top<small>Made up, to test long words</small>', 4, { side: 'top', dist: 40 });
  },
  layers(s) {     // two stages on one screen, one of them a colour of its own
    const a = stage3d(s, { x: 60, y: 90, w: 870, h: 780, bg: 'surface' }), b = stage3d(s, { x: 990, y: 90, w: 870, h: 780, bg: 'c1' });
    const n = a.instances('coin', 40, 'pile'); a.camera.shot('hero').orbit(8); n.fill(0, 0).fill(40, 0.5); a.label(n, 'Before', 1, { side: 'top', dist: 30 });
    const v = b.add('vault', { size: 0.8 }); b.camera.shot('hero').orbit(-8); v.open(1.4); b.label(v.part('door'), 'After', 1.4, { side: 'left', color: 'paper' });
  },
  safe(s) {       // no set at all: the shadow falls on the page and on what is drawn there
    text(s, 'Words on the page behind', { x: 110, y: 330, w: 1700, size: 110, align: 'center' }); const st = stage3d(s, { x: 200, y: 200, w: 1500, h: 800, bg: 'transparent' }), c = st.add('coin', { text: 'EUR', stand: true, pos: [-1.6, 0, 0], rot: 20 }), k = st.add('card', { pos: [1.4, 0, 0] });
    st.camera.shot('hero').orbit(10); c.flip?.(1.2); k.drop(2);
  },
  ledger(s) {     // more rows than fit, names that are too long
    const st = stage3d(s), R = Array.from({ length: 9 }, (_, i) => ['28 Feb', i % 2 ? 'Bo' : 'The Honourable Company of Northern Shipping Ltd', i % 3 ? '1' : '1,204,500,000.00']), b = st.add('ledger', { title: 'Every owner of the building since 1971', heads: ['Date', 'Name of the owner', 'Number of tokens'], rows: R, lines: 9, open: true });
    st.camera.shot('high', 0, { az: 0, el: 64 }); b.write(9, 0.5, { dur: 3 });
  },
  phone(s) {      // real HTML on a laptop that turns away, a phone with long strings
    const st = stage3d(s), l = st.add('laptop', { open: true, pos: [-1.1, 0, 0] }), p = st.add('phone', { pos: [1.9, 0, 0.8], rot: -14, screen: [{ title: 'The Honourable Company of Northern Shipping' }, { big: '1,204,500,000.00', note: 'In all of your accounts together, before fees' }, { row: ['A very long name for one payment', '-1,204,500.00'] }, { row: ['Tea', '0'] }, { button: 'Send this money to somebody now' }] });
    st.mount(l, '<div style="font:600 64px/1.15 var(--f-body);padding:40px;color:#1b1d24">Real HTML on the screen<br><span style="font-weight:400;color:#565b66">It stays sharp and it follows the lid.</span></div>', { w: 800 }); st.camera.shot('hero', 0, { az: 14, el: 14 }).orbit(16); l.close(4.5); st.camera.lookAt(p, 5, 1.2).dolly(0.6, 5, 1.2);
  },
  weigh(s) {      // nothing on it, equal, less than nothing, far too much
    const st = stage3d(s), q = st.add('scale'); st.camera.shot('front', 0, { az: 14, el: 12 }); q.weigh(0, 0, 0.5); q.weigh(5, 5, 2); q.weigh(-1, 3, 3.4); q.weigh(1e9, 1, 5); st.label(q.part('right'), 'Nothing at all', 0.6, { side: 'right' });
  },
  bars(s) {       // zero, tiny, minus, very large, long names
    const st = stage3d(s), b = st.add('bars', { data: [{ value: 0, label: 'Nothing' }, { value: 0.004, label: 'Hardly anything' }, { value: -1250000, label: 'A loss' }, { value: 48000000, label: 'The largest one of all of them' }, { value: 9, label: 'I' }] });
    st.camera.shot('hero', 0, { az: 16, el: 16 }).orbit(6); b.grow(0.6); b.set([3e7, 2e7, 1e7, -4e6, 0], 5);
  },
  rates(s) {      // all zero, one bar, many bars
    const a = stage3d(s, { x: 0, y: 0, w: 640, h: 1080 }), b = stage3d(s, { x: 640, y: 0, w: 640, h: 1080 }), c = stage3d(s, { x: 1280, y: 0, w: 640, h: 1080 });
    a.add('bars', { data: [0, 0, 0] }).grow(0.5); b.add('bars', { data: [{ value: 1, label: 'Only one' }] }).grow(0.5); c.add('bars', { data: Array.from({ length: 12 }, (_, i) => 3 + i * i), hot: 11, values: false }).grow(0.5); for (const q of [a, b, c]) q.camera.shot('hero');
  },
  line(s) {       // a pipe with a coin in it, an arrow that is drawn, letters that are typed
    const st = stage3d(s), p = st.add('pipe', { pos: [0, 0, -0.8] }), c = st.add('coin', { size: 0.3 }), a = st.add('arrow', { pos: [-2.4, 0, 1.4], color: 'accent' }), t = st.add('letters', { text: 'FEES', pos: [1.2, 0, 1.2], color: 'c1' }); st.camera.shot('hero', 0, { az: 14 }).orbit(6); p.send(c, 0.8, { dur: 2 }); a.draw(3); t.type(4.4);
  },
  async world(s) { // countries cut out of a board, one that does not exist beside them
    const st = stage3d(s), l = st.add('land', { id: ['France', 'Germany', 'Switzerland'] }); st.camera.shot('high', 0, { el: 42 }).orbit(6); l.pin?.(2.35, 48.86, 1.2); l.pin?.(13.4, 52.5, 1.6);
  },
  crowd(s) {      // all the layouts, one of them emptied again
    const st = stage3d(s), W = [['box', 24, 'ring', { pos: [-4.4, 0, 0], size: 0.5 }], ['note', 60, 'stack', { pos: [-1.6, 0, 0.6], cols: 2, size: 0.7 }], ['bar', 21, 'line', { pos: [0.6, 0, 3.2], size: 0.32 }], ['ball', 300, 'pile', { pos: [1.9, 0, 0], size: 0.7, color: 'c3' }], ['person', 60, 'crowd', { pos: [4.9, 0, 0], size: 0.5, colors: ['c1', 'c2', 'c3', 'c4'] }]].map(q => st.instances(...q));
    st.camera.shot('hero', 0, { el: 30, az: 12 }).orbit(6); W.forEach((q, i) => q.fill(1e9, 0.3 + i * 0.2)); W[3].fill(0, 3.2, { dur: 0.8 }); st.label(W[4].one(0), 'Number one', 2.4, { side: 'top' });
  },
  billion(s) {    // far larger than a person
    const g = trueScale3d(s, { of: 'gold', tonnes: 216265 }); g.st.camera.orbit(5); g.size(1).who(1.6); text(s, g.facts.caption, { x: 110, y: 985, w: 1700, cls: 't-h3', align: 'center' });
  },
} };
