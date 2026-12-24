// Test bench for studio/kit/explain.js: one scene per component, in 16:9 and in 9:16. All names and figures in it are made up.
import { fmt, source, sim, rules, beforeAfter, panel, cutaway, cast, slot, layers, chain, svg } from 'kit';
import { facade, rooms, bars } from './art.js';

const payment = (rate, n = 300, sum = 300000) => { const r = rate / 1200; return sum * r / (1 - (1 + r) ** -n); };

const tall = s => s.H > s.W;

export default { theme: 'base', scenes: {
  rules(s) {
    s.css(`.pap{position:absolute;left:150px;top:${tall(s) ? 260 : 180}px;width:760px;height:660px;background:#fffefa;border:3px solid var(--ink);padding:52px 58px;font:500 44px/1.3 var(--f-body)}
      .pap h3{font:750 64px/1.05 var(--f-display);margin-bottom:26px}.pap .r{display:flex;justify-content:space-between;border-top:3px solid var(--line);padding:16px 0}
      .stamp{position:absolute;border:8px solid var(--bad);color:var(--bad);font:800 62px/1 var(--f-display);padding:12px 26px 14px;letter-spacing:.03em}`);
    s.html(`<div class="pap ui" id="inv"><h3>Invoice 2207</h3><div class="r"><span>Printing</span><b>480.00</b></div><div class="r"><span>Delivery</span><b>35.00</b></div><div class="r"><span>Total</span><b>515.00</b></div>
      <span class="stamp" id="p1" style="left:60px;top:500px;rotate:-5deg">PAID</span><span class="stamp" id="p2" style="left:330px;top:478px;rotate:4deg">PAID</span></div>`);
    s.html(`<div class="pap ui" id="mail"><h3>Sent</h3><div class="r"><span>To</span><b>a.reid@freemail</b></div><div class="r"><span>Subject</span><b>As you asked</b></div><div class="r" id="att"><span>Attached</span><b>412 client names</b></div></div>`);
    s.html(`<div class="pap ui" id="rep"><h3>Sales report</h3><p style="font-size:54px;line-height:1.3">Sales in the north grew by <b id="num">38%</b> last year.</p></div>`);
    const inn = (q, at, old) => { s.tl.from(q, { y: s.H, duration: 0.6, ease: 'move' }, s.at(at)).set(old, { visibility: 'hidden' }, s.at(at) + 0.6); s.sfx('paper-slide', s.at(at) + 0.05); };
    s.tl.from('#inv', { y: s.H, duration: 0.6, ease: 'move' }, 0.1); inn('#mail', 'it sent', '#inv'); inn('#rep', 'it made', '#mail');
    s.tl.from('#p1', { scale: 1.5, opacity: 0, duration: 0.16, ease: 'exit' }, s.on('paid')).from('#p2', { scale: 1.5, opacity: 0, duration: 0.16, ease: 'exit' }, s.on('twice')); s.sfx('stamp', s.on('paid') + 0.1).sfx('stamp', s.on('twice') + 0.1);
    const r = rules(s, { title: 'House rules', at: 0.3 });
    r.add('Ask before money moves', 'rule one', { from: '#p2' }).add('Names stay inside', 'rule two', { from: '#att' }).add('Show the source', 'rule three', { from: '#num' });
    r.all('#all'); sim(s, 'Made-up example');
  },
  before(s) {
    const w = tall(s) ? 960 : 1600, b = beforeAfter(s, { ...(tall(s) ? { y: 520, w, h: 740 } : {}), before: p => bars(s, p, w, 740), after: p => bars(s, p, w, 740, true), labels: ['As the tool draws it', 'With one message'] });
    b.wipe(1, '#wipe').wipe(0.5, '#half', 0.8); sim(s, 'Made-up sales');
  },
  panel(s) {
    const T = tall(s), p = panel(s, { x: T ? 220 : 130, y: T ? 220 : 170, w: 640, h: 700, title: 'Central bank', controls: [{ id: 'rate', kind: 'lever', label: 'Interest rate', min: 0, max: 10, value: 2, format: v => v.toFixed(1) + '%' }] });
    const box = s.html(`<div id="cost" style="position:absolute;left:${T ? 220 : 1010}px;top:${T ? 1040 : 292}px;width:760px;white-space:nowrap"><div class="t-small" style="font-size:44px">You pay, each month</div><div class="t-num" id="n" style="font-size:230px;font-weight:800;line-height:1;margin-top:46px">0</div><div id="bar" style="height:26px;background:var(--accent);margin-top:26px;transform-origin:0 50%"></div><div id="more" style="font:700 60px/1 var(--f-body);color:var(--accent);margin-top:34px;width:max-content">482 more, every month</div></div>`), n = s.$('#n');
    p.link('rate', v => { n.textContent = fmt.int(payment(v)); s.$('#bar').style.transform = `scaleX(${payment(v) / 2400})`; }).wire('rate', '#cost', 'and you pay').set('rate', 5, '#pull');
    s.tl.from('#cost > *', { opacity: 0, y: 24, duration: 0.4, ease: 'enter', stagger: 0.08 }, s.at('and you pay') + 0.4); s.tl.fromTo('#more', { clipPath: 'inset(-20% 100% -30% 0)' }, { clipPath: 'inset(-20% 0% -30% 0)', duration: 0.4, ease: 'move' }, s.at('Now it is') + 1.2); s.sfx('tick', s.at('Now it is') + 1.2);
    source(s, 'Loan of 300,000 over 25 years, repayment. Made-up example', 0.4, T ? { y: 1600 } : {}); void box;
  },
  cut(s) {
    const w = tall(s) ? 960 : 1050, k = w / 1050, h = 790 * k, c = cutaway(s, { w, h, front: p => facade(s, p, w, h), back: p => rooms(s, p, w, h), labels: [{ at: [645 * k, 548 * k], text: 'The counter' }, { at: [612 * k, 262 * k], text: 'Checks', note: 'who you are' }, { at: [860 * k, 690 * k], text: 'The ledger', note: 'who owns what' }] });
    c.open('#open').label(0, 'the counter').label(1, 'upstairs').label(2, 'the ledger');
  },
  cast(s) {
    const X = tall(s) ? [200, 555, 890] : [430, 960, 1490], c = cast(s, { size: tall(s) ? 0.86 : 1.12, actors: [{ id: 'mia', name: 'Mia', role: 'worker', color: 'c1', hair: 'bob', skin: 2, body: 'slim', x: X[0] }, { id: 'broker', name: 'Broker', role: 'banker', color: 'c4', x: X[1], face: 'left' }, { id: 'tom', name: 'Tom', role: 'trader', color: 'c3', hair: 'quiff', skin: 4, x: X[2] }] });
    c.want('mia', 'a high price', 'Mia wants').want('tom', 'a low price', 'Tom wants').want('broker', 'a deal today', 'broker wants');
    c.say('mia', 'Ninety, please', 'asks for ninety').react('tom', 'cross', 'Tom does not').say('tom', 'Far too much', s.at('Tom does not') + 0.35).react('mia', 'worried', s.at('Tom does not') + 0.9);
    c.turn('broker', 'right', '#deal').say('broker', 'Eighty two?', '#deal').react(['mia', 'tom'], 'pleased', 'at eighty two').hand('mia', 'ticket', 'tom', 'and the share', { label: '1 share' });
  },
  slot(s) {
    const pile = (p, n, { w }) => { const g = svg('svg', { width: w, height: 200 }, p); svg('path', { d: `M0,44H${w}V200H0Z`, style: 'fill:color-mix(in oklab,var(--ink) 38%,var(--bg))' }, g); svg('path', { d: `M0,44H${w}V62H0Z`, style: 'fill:color-mix(in oklab,var(--ink) 58%,var(--bg))' }, g); for (let i = 0; i < n; i++) svg('path', { d: `M${70 + (i % 3) * 5},${38 - i * 8}h132v9h-132z`, fill: '#fffdf8', stroke: 'var(--ink)', 'stroke-width': 3 }, g); };
    const F = tall(s) ? { y: 480, w: 448, h: 800 } : { y: 120, w: 660, h: 780 }, a = slot(s, { ...F, x: (s.W - F.w) / 2, label: 'Check the invoices', front: (p, q) => pile(p, 7, q), who: { name: 'Priya, six years', role: 'worker', color: 'c1', hair: 'long', skin: 3, body: 'slim', mood: 'neutral', glasses: false } });
    const b = slot(s, { ...F, x: s.W / 2 + 50 * F.w / 660, label: 'Sign the payment', front: (p, q) => pile(p, 1, q), who: { name: 'Marcus', role: 'boss', color: 'c4', skin: 5, hair: 'crop', beard: true, face: 'left', mood: 'pleased' }, at: s.at('Somebody still') + 0.3 });
    a.replace({ name: 'Assistant', role: 'robot', color: 'c3', mood: 'pleased' }, '#swap'); s.tl.to(a.el, { x: -F.w / 2 - 50 * F.w / 660, duration: 0.7, ease: 'move' }, 'Somebody still'); void b;
  },
  layers(s) {
    const L = (g, d, w = 7, c = '#fffdf8') => svg('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const l = layers(s, { items: [
      { id: 'app', label: 'The app', color: 'c1', face: (g, { w, h, on }) => { L(g, `M${-w * 0.36},${-h * 0.3}H${w * 0.12}M${-w * 0.36},${-h * 0.1}H${w * 0.02}M${-w * 0.36},${h * 0.1}H${w * 0.08}`, 13, on); svg('rect', { x: -w * 0.37, y: h * 0.22, width: w * 0.34, height: h * 0.17, rx: 12, fill: on }, g); svg('circle', { cx: w * 0.29, cy: -h * 0.18, r: h * 0.13, fill: on }, g); } },
      { id: 'token', label: 'The token', sub: 'a ledger entry', color: 'c4', face: (g, { h, on }) => { for (const r of [0.37, 0.27]) svg('circle', { r: h * r, fill: 'none', stroke: on, 'stroke-width': 11 }, g); L(g, `M${-h * 0.1},${-h * 0.08}H${h * 0.1}M0,${-h * 0.08}V${h * 0.13}`, 15, on); } },
      { id: 'issuer', label: 'The issuer', color: 'c2', face: 'ACME LTD' },
      { id: 'share', label: 'The share', sub: 'gets a vote', color: 'c3', face: (g, { w, h, on }) => { svg('rect', { x: -w * 0.42, y: -h * 0.38, width: w * 0.84, height: h * 0.76, fill: 'none', stroke: on, 'stroke-width': 8 }, g); L(g, `M${-w * 0.28},${-h * 0.17}H${w * 0.28}M${-w * 0.28},${h * 0.02}H${w * 0.1}M${-w * 0.28},${h * 0.2}H${w * 0.02}`, 11, on); svg('circle', { cx: w * 0.27, cy: h * 0.16, r: h * 0.12, fill: on }, g); } }] });
    l.explode('#explode').label('app', 'The app').label('token', 'The token').label('issuer', 'The company').label('share', 'the share itself').lift('share', '#lift');
  },
  chain(s) {
    const c = chain(s, { pages: [{ lines: ['Ann pays Bob 40', 'Bob pays Cy 15'] }, { lines: ['Cy pays Dee 9', 'Dee pays Ann 22'] }, { lines: ['Bob pays Dee 7', 'Ann pays Cy 30'] }, { lines: ['Dee pays Bob 12', 'Cy pays Ann 5'] }] });
    c.add('carries a print').add('#add', { count: 2 }).tamper(0, '#tamper', { to: 'Ann pays Bob 400' }).copies(6, '#copies'); sim(s, 'Made-up ledger');
  },
} };
