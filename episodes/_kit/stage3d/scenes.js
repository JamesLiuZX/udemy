// Bench for studio/kit/stage3d.js: a small film that uses most of the props, timed to a real script. Everything in it is made up.
import { source } from 'kit';
import { stage3d, trueScale3d } from 'kit/stage3d.js';
const made = (s, at = 0.4) => source(s, 'Made-up building and numbers, to test the stage', at);

export default { transition: 'cut', scenes: {
  flats(s) {
    const st = stage3d(s), flats = st.add('block', { floors: 7, sign: 'Riverside 12' }), ana = st.add('person', { color: 'c2', pos: [1.55, 0, 1.0] });
    st.camera.shot('hero').orbit(6);
    flats.rise(0, { sfx: 'thump' }); st.label(flats, '4 million pounds', 'four million', { side: 'left', cls: 'big', f: 0.4 });
    ana.walkIn('#ana').nod('own'); st.label(ana, 'Ana', 'piece', { side: 'right' }); made(s);
  },
  layers(s) {
    const st = stage3d(s), co = st.add('box', { lid: true, open: true, text: 'Company', color: 'c1', w: 1.9, h: 1.3, d: 1.5, pos: [-1.8, 0, -0.2] }), flats = st.add('block', { floors: 5, size: 0.42, pos: [-2.9, 0, 1.4] });
    const bits = st.instances('token', 200, 'grid', { cols: 20, size: 0.26, pos: [2.15, 0, 0.6], color: 'accent' });
    st.camera.shot('high', 0, { el: 30, az: 20, on: [co, flats] }).shot('high', s.at('#tokens') - 0.5, { el: 34, az: 22, dur: 1.2 }).orbit(4); flats.move([-1.8, 0.08, -0.2], 'puts', { dur: 1.1, arc: 1.7, sfx: 'whoosh-soft' }); co.close('#company');
    bits.fill(200, '#tokens', { dur: 1.3 }); st.label(bits, '20,000 tokens<small>100 to a piece</small>', 'twenty thousand', { side: 'bottom', dist: 40, line: false, dot: false }); made(s);
  },
  safe(s) {
    const st = stage3d(s), safe = st.add('safe', { open: true, inside: null, color: 'c3' }), deeds = st.add('stack', { n: 14, size: 0.62, pos: [-0.9, 0, 2.3] });
    st.camera.shot('hero', 0, { on: [safe, [-1.4, 0, 2.4]] }).shot('hero', '#shut', { on: safe, dur: 1.5 }).orbit(-5); deeds.move([0, 0.31, 0.12], 'go into', { dur: 1.0, arc: 0.8, sfx: 'paper-slide' }); safe.close('#shut'); st.label(deeds, 'The deeds', 'deeds', { side: 'bottom', clear: safe, until: '#shut' });
  },
  ledger(s) {
    const st = stage3d(s), book = st.add('ledger', { title: 'Owners', heads: ['Date', 'Owner', 'Tokens'], rows: [['1 Mar', 'Ben', '40'], ['1 Mar', 'Ana', '10']], left: [['1 Feb', 'The owner', '20,000']] });
    st.camera.shot('high', 0, { az: 10, el: 60 }).shot('high', 'a ledger', { az: 6, el: 62, dur: 1.2 }).orbit(4); book.open('a ledger', { dur: 1.1, sfx: 'page' }).write(1, '#ben').write(2, '#row');
  },
  phone(s) {
    const app = (...more) => [{ title: 'Riverside 12' }, { big: '10 tokens', note: 'Worth 2,000 pounds' }, ...more, { button: 'Sell' }];
    const st = stage3d(s), ph = st.add('phone', { screen: app({ row: ['Rent in February', '0.00'] }), rot: 8 }), coin = st.add('coin', { text: 'house', pos: [1.35, 0, 0.6], size: 0.8 });
    st.camera.shot('front', 0, { az: 16, el: 10, on: ph }).shot('front', s.at('#rent') - 0.3, { az: 18, el: 12, dur: 1 }).orbit(6); ph.display(app({ row: ['Rent in February', '0.00'] }, { row: ['Rent in March', '+8.40'] }), '#rent', { how: 'cut', sfx: 'notify' }); coin.drop('rent arrives');
    st.label(ph, '10 tokens', 'ten tokens', { side: 'left', f: 0.24 }); st.label(coin, 'Rent: 8.40', 'rent arrives'); made(s);
  },
  weigh(s) {
    const st = stage3d(s), sc = st.add('scale', { trim: 'steel' }), rent = st.add('stack', { kind: 'coin', n: 5, size: 0.62 }), risk = st.add('crate', { text: 'Risk', size: 0.52 });
    sc.put('left', rent).put('right', risk); st.camera.shot('front', 0, { az: 14, el: 12 }).orbit(6);
    rent.fill(5, 'the income', { dur: 0.7 }); sc.weigh(1, 0, 'income'); risk.drop('#risk', { dur: 0.45 }); sc.weigh(1, 4, '#risk', { sfx: null }); st.label(rent, 'Rent', 'one side', { side: 'left', dist: 130 });
  },
  bars(s) {
    const st = stage3d(s), b = st.add('bars', { data: [{ value: 6, label: 'Year 1' }, { value: 5, label: 'Year 2' }, { value: -2, label: 'Year 3', color: 'bad' }], format: v => Math.round(v) + '%', color: 'c3', w: 0.8, gap: 0.5 });
    st.camera.shot('hero', 0, { az: 22, el: 17 }).orbit(6); b.grow('good year', { only: [0, 1], each: 0.5 }); b.grow('#loss', { only: 2 }); made(s);
  },
  rates(s) {
    const st = stage3d(s), lev = st.add('lever', { value: 0.2, pos: [-1.9, 0, 0.5], color: 'white' }), b = st.add('bars', { data: [{ value: 9, label: 'Flats', color: 'c1' }, { value: 7, label: 'Shares', color: 'c3' }, { value: 5, label: 'Bonds', color: 'c4' }], format: null, pos: [1.6, 0, -0.3], h: 1.9 });
    st.camera.shot('hero', 0, { az: 18, el: 16 }).orbit(5); lev.set(0.86, '#pull'); b.set([6, 5, 4], s.at('#pull') + 0.45, { each: 0.1, sfx: 'slide' }); st.label(lev.part('knob'), 'The interest rate', 'raises', { side: 'top', dist: 60 });
  },
  line(s) {
    const st = stage3d(s), belt = st.add('conveyor', { w: 6.4, d: 1.0 }), order = st.add('box', { text: 'Sell 5', size: 0.62, color: 'accent' }), g = st.add('gate', { w: 1.7, pos: [2.45, 0, 0], rot: 90, color: 'c1' });
    belt.carry(order, -2.75); belt.run('every order', '#gate', { speed: 0.78 }); belt.run(s.at('#gate') + 0.7, undefined, { speed: 0.9 }); g.open('#gate');
    st.camera.shot('hero', 0, { az: 20, el: 24 }).orbit(5); ['Check the buyer', 'Move the money', 'Change the book'].forEach((q, i) => st.label([[-2.2, -0.6, 0.7][i], 0.52, 0.56], q, ['check the', 'move the', 'change the'][i], { side: 'bottom', dist: 150 }));
  },
  async world(s) {
    const st = stage3d(s), g = st.add('globe', { lon: 60, lat: 10 }); st.camera.shot('front', 0, { az: 12, el: 10 }).orbit(6); g.face(106, 6, 0.1, { dur: 1.6 }); const home = g.pin(103.8, 1.35, 'singapore');
    [[55.3, 25.2], [77.2, 28.6], [139.7, 35.7], [151.2, -33.9], [126.9, 37.5]].forEach(([a, o], i) => g.pin(a, o, s.at('#buyers') + i * 0.16, { color: 'c1', s: 0.42 })); st.label(home.part('head'), 'Singapore', 'singapore', { side: 'left', until: '#buyers' });
  },
  crowd(s) {
    const st = stage3d(s), all = st.instances('person', 1199, 'crowd', { color: 'c1', size: 0.5, hole: 1.05 }), ana = st.add('person', { color: 'c1', size: 0.5 });
    st.camera.shot('high', 0, { el: 32, pad: -0.05 }).shot('high', s.at('#one') - 0.5, { el: 35, on: ana, pad: 0.34, dur: 1.6 }).orbit(4); all.fill(1199, 0.1, { dur: 1.3 }); ana.color('accent', '#one').nod('them'); st.label(ana, 'Ana', '#one', { side: 'top', dist: 70, cls: 'big', sfx: 'pop' });
  },
  billion(s) {
    const set = trueScale3d(s, { of: 'notes', amount: 1e9, note: 100 }); set.thing.fill(10, 'a billion', { dur: 1.6 }); set.size('#size').who('you could'); set.st.camera.orbit(5); source(s, set.facts.basis, '#size');
  },
} };
