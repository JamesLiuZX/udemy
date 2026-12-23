// The opener in the "swiss" look. One yellow square is you. It is handed from shot to shot, from the first frame to the last.
// Red is the shares, blue is the register, paper is paper, ink is type. One register, one phone: both return.
import { sim, phone, cursor, clamp, lerp, ease } from 'kit';
import { M, gx, gy, HUE, track, when, onto, zoomed, flight, lens, smear, block, wipe, elastic, natural, fitS, pieces, bigNumber, powers, wall, flood, plate, credit, during, label } from 'kit/looks/swiss.js';

const TENK = 'Apple Form 10-K, shares and holders of record as of 23 October 2026';
const SHARES = 14532182000, NAMES = 21458;

// ---- the app: one phone, seen in the first two scenes. Its row for one share is exactly one module high.
const PH = { x: 51, y: 108 }, ROW = { x: 105, y: 498, w: 150, h: 150 };
const ROWY = gy(2), NEAR = onto(ROW, 60, ROWY, 3), MID = { x: 393, y: -111, z: 1.4 }, HOME = { x: 0, y: 0, z: 1 };
// the note on the re-created screen hangs from the top margin for as long as the screen is there
const note = (s, html) => { const e = sim(s, html); Object.assign(e.style, { right: 'auto', left: '60px', bottom: 'auto', top: '31px', textAlign: 'left', zIndex: 0 }); return e; };
function theApp(s, { lit = -1, from = -1 } = {}) {
  const lay = s.html('<div class="sw-lay"></div>'), ph = phone(s, { ...PH, w: 708, h: 1300, z: 3, parent: lay });
  const px = [0, 9, 4, 16, 12, 25, 21, 18, 30, 27, 41, 36, 47, 44, 40, 52, 60, 55, 66, 71, 64, 74, 82, 78, 88], line = px.map((v, i) => `${i ? 'L' : 'M'}${(i * 25).toFixed(0)} ${(150 - v * 1.45).toFixed(0)}`).join('');
  ph.body.insertAdjacentHTML('beforeend', `<div class="sw-ui"><b class="sw-tt">Apple</b><span class="sw-tk">AAPL</span><svg class="sw-ch" width="600" height="170" viewBox="0 0 600 170"><path d="M0 150H600" stroke="#d9dbdf" stroke-width="3"/><path d="${line}" fill="none" stroke="#14161a" stroke-width="6"/></svg>
    <div class="sw-bt"><b class="sw-buy">Buy</b><b>Sell</b></div><div class="sw-li"><span>Dividends</span><i></i></div><div class="sw-li"><span>Documents</span><i></i></div></div>`);
  const tile = block(s, { ...ROW, color: 'yellow', z: 5, parent: lay }), ONE_S = fitS('182,000', 1800, 330, { ref: 'fig' }), w1 = natural('1', 110, ONE_S, { ref: 'fig' });
  elastic(s, '1', { x: ROW.x + (150 - w1) / 2, y: ROW.y + 20, h: 110, S: ONE_S, ref: 'fig', z: 7, parent: lay });
  const name = elastic(s, 'Your name', { x: ROW.x + 180, y: ROW.y + 36, h: 50, S: 86, z: 7, parent: lay }), sub = s.html('<span class="sw-sub">1 share</span>', lay);
  if (lit >= 0) tile.go({ w: 636 }, lit, 0.42, { lag: 0 }); else { tile.T.r = track(ROW.x + 636); }
  const lb = note(s, 'Re-created interface,<br>made-up data'); if (from > 0) { during(s, lay, from); during(s, lb, from + 0.14); }
  return { lay, ph, tile, name, sub, lb };
}
const APPCSS = `.sw-ui{position:absolute;inset:0;color:#14161a;font-family:Archivo}.sw-ui>*{position:absolute}.sw-tt{left:36px;top:88px;font:800 66px/1 Archivo;letter-spacing:-.02em}.sw-tk{right:36px;top:112px;font:600 36px/1 Archivo;color:#6b7079}
  .sw-ch{left:36px;top:178px}.sw-bt{left:36px;top:560px;display:flex;gap:24px}.sw-bt b{width:288px;height:96px;background:#14161a;color:#fff;font:700 42px/96px Archivo;text-align:center;border-radius:12px}.sw-bt b+b{background:#e7e8ea;color:#14161a}
  .sw-li{left:36px;width:600px;top:700px;height:104px;border-top:3px solid #e1e2e5;font:600 40px/104px Archivo}.sw-li+.sw-li{top:804px}.sw-li i{position:absolute;right:6px;top:41px;width:18px;height:18px;border:solid #6b7079;border-width:5px 5px 0 0;transform:rotate(45deg)}
  .sw-sub{position:absolute;left:285px;top:592px;font:600 40px/1 Archivo;color:#14161a;z-index:7;white-space:nowrap}.phone-top{font-family:Archivo}`;

const WORD = { x: 60, y: 400, w: 1800, h: 245 }, cell28 = { x: gx(7), y: gy(5), w: M, h: M };          // 'paper.' and the 28th of October
const STOP = { x: 1200, y: 560, w: 340, h: 340 };                                  // the pose handed from the register to the full stop of the name

export default {
  theme: 'swiss', transition: 'cut',
  // the computer voice is named from the first frame, as plain type on the top margin, and is gone before the register comes in
  voiceLabel: { at: -0.3, dur: 7.6 }, overlay: ep => { ep.stage.dataset.voice = 'plain'; },
  scenes: {
    // ---------------------------------------------------------------- 1 app
    app(s) {
      s.music('pulse', 0, { section: 'A' }); s.css(APPCSS);
      const u = track(0).to(Math.log10(SHARES), 0.42, 1.68, 'sine.inOut'), steps = Array.from({ length: 10 }, (_, k) => when(u, k + 1, 0.42, 2.1));
      powers(s, u, { focus: [480, 300], parent: s.back, solid: t => clamp((u(t) - 7.4) / 1.6) });
      const n = bigNumber(s, ['14,532,', '182,000'], { y: 126, h: 330, lead: 446, steps, turn: 2.04, parent: s.back });
      const lab = label(s, 'Apple share<span class="sw-s">s</span>', { x: 60, y: 24, size: 80, S: 88, weight: 750, at: -1, parent: s.back, until: 'if you' }), pl = lab.querySelector('.sw-s');
      s.onFrame(t => { pl.style.visibility = t >= steps[0] - 0.05 && t < 9 ? '' : 'hidden'; });
      credit(s, TENK, 'Apple shares', { until: s.at('if you') + 0.35 });
      // if you own one
      n.keepOne(s.at('if you') - 0.02, 0.44); const one = n.one(9), dx = 60 + 225 - (one.x + one.w / 2); n.moveOne(dx, ROWY + 60 - 126, s.at('own'), 0.4);
      const sq = block(s, { x: 60, y: ROWY, w: 0, h: 450, color: 'yellow', z: 3, parent: s.back }).go({ w: 450 }, 'one', 0.28), share = elastic(s, 'Apple share', { x: 600, y: ROWY + 108, h: 150, S: 86, parent: s.back }).rise(s.at('own') + 0.12, 0.34);
      // your app
      const cut = s.at('your app'); sq.hide(cut + 0.3); n.dropOne(cut + 0.3); share.hide(cut + 0.3);
      const a = theApp(s, { lit: s.at('next to your name'), from: cut });
      const w = track(700).to(-120, cut, 0.3); s.blur(cut, 0.3); s.onFrame(t => { a.lay.style.clipPath = t < cut + 0.32 ? `inset(-3000px -3000px -3000px ${w(t)}px)` : ''; });
      lens(s, flight(NEAR, [MID, cut + 0.2, 0.85, 'grid']));
      // sound: a cue is the moment a thing lands. The knock belongs to the yellow square, from here to the end
      s.sfx('whoosh-long', 1.3, { gain: -1 }); s.sfx('thump-deep', 2.36, { gain: -3 }); s.sfx('swipe', s.at('if you') + 0.2); s.sfx('knock', s.at('one') + 0.16, { gain: -5 }); s.sfx('slide', s.at('next to your name') + 0.27, { gain: -2 });
    },
    // ---------------------------------------------------------------- 2 register
    register(s) {
      s.css(APPCSS + 'background:#e4502a;'); const a = theApp(s), but = s.at('but'), open = s.at('register'), out = s.at('and it\'s'), small = s.at('it has') - 0.4, dive = s.on('it', { n: 2, edge: 'end' }) - 0.02, yours = s.at('yours'), no = s.on('not');
      lens(s, flight(MID, [HOME, but, 0.7])); during(s, a.lb, 0, but + 0.3); during(s, a.lay, 0, open + 0.7); a.tile.hide(open); during(s, note(s, 'Re-created interface, made-up data'), but + 0.3, open + 0.7);
      // the register: one drawing, from its first line to its whole and down to true scale
      const Z = 1110 / 1350, HEAD = 572, W = 66 * 1350, tall = HEAD + 326 * 150, dot = Math.sqrt(1920 * 1080 * NAMES / SHARES / (W * tall)), DOT = { x: 1410, y: 348 };
      const edge = track(1920).to(810, but, 0.7).to(0, open, 0.62), head = track(230 / Z).to(HEAD, s.at('it\'s called') - 0.06, 0.4), wrote = track(0).to(9, s.at('keeps') - 0.1, 1.25, 'none').set(1e6, 2.2);
      const Z1 = 1920 / 1350, END = 640, back = track(70).to(0, dive + 0.3, no - dive - 0.42, 'land'), last = t => ({ x: -65 * 1350 * Z1, y: END - (HEAD + 268 * 150 - back(t) * 150) * Z1, z: Z1 });
      const tiny = { x: DOT.x - W * dot / 2, y: DOT.y - tall * dot / 2, z: dot }, fall = flight({ x: 0, y: 0, z: Z }, [{ x: 69, y: 44.72, z: 0.02 }, out, 1.75], [tiny, small, 0.9, 'sine.inOut']), rush = track(0).to(1, dive, 0.62, 'grid');
      const view = t => (t < out ? { x: edge(t), y: 0, z: Z } : t < dive ? fall(t) : zoomed(tiny, last(t), rush(t))), gone = s.dur - 0.52, lift = track(0).to(-1180, gone, 0.42, 'leave');
      wall(s, t => { const v = view(t); return t > gone ? { ...v, y: v.y + lift(t) } : v; }, { head, wrote, parent: s.hud, z: 1, until: s.dur + 1 });
      const own = elastic(s, "Apple's list", { x: 870, y: 62, w: 990, h: 108, color: 'paper', parent: s.hud }); own.T.x = track(1980).to(870, but, 0.7); own.sink(s.at('it\'s called') - 0.04, 0.22);
      const reg = elastic(s, 'register', { x: 870, y: 140, w: 990, h: 215, ref: 'x', color: 'paper', hollow: [3], lint: false, parent: s.hud }).rise(s.at('it\'s called') + 0.16, 0.4).go({ x: 60, w: 1800 }, open, 0.62);
      reg.follow(t => { const v = fall(t), k = v.z / Z; return { x: v.x + 60 * k, y: v.y + 140 * k, w: 1800 * k, h: 215 * k }; }, out); reg.hide(small + 0.2);
      const you = block(s, { ...ROW, w: 636, color: 'yellow', z: 5, parent: s.hud }); you.show(open - 0.02).follow(t => reg.dot(3, t), open, 0.62); you.hide(small + 0.2);
      // the same list as a dot on the field of shares: the frame is 14,532,182,000, the dot is 21,458
      const map = s.html('<div style="position:absolute;inset:0;z-index:3"></div>', s.hud), at = small + 0.8, arm = (x, y, w, h, o, t) => block(s, { ...o, color: 'ink', parent: map }).go({ x, y, w, h }, t, 0.4, { lag: 0, ease: 'land' });
      map.style.transformOrigin = `${DOT.x}px ${DOT.y}px`; s.onFrame(t => { const k = t < dive ? 1 : view(t).z / dot; map.style.transform = k > 1 ? `scale(${k})` : ''; map.style.visibility = k < 14 ? '' : 'hidden'; });
      arm(0, DOT.y - 2, DOT.x - 18, 4, { x: 0, y: DOT.y - 2, w: 0, h: 4 }, at); arm(DOT.x + 18, DOT.y - 2, 1920 - DOT.x - 18, 4, { x: 1920, y: DOT.y - 2, w: 0, h: 4 }, at); arm(DOT.x - 2, 0, 4, DOT.y - 18, { x: DOT.x - 2, y: 0, w: 4, h: 0 }, at); arm(DOT.x - 2, DOT.y + 18, 4, 142, { x: DOT.x - 2, y: 508, w: 4, h: 0 }, at);
      during(s, s.html(`<svg width="1920" height="1080" style="position:absolute;left:0;top:0"><rect x="${DOT.x - 1}" y="${DOT.y - 1}" width="2" height="${1920 * 1080 * NAMES / SHARES / 2}" fill="${HUE.paper}"/></svg>`, map), at + 0.24, dive + 0.1); const sight = s.html('<i></i>', map), shutIn = track(360).to(18, at - 0.04, 0.44, 'land'); s.onFrame(t => { const r = shutIn(t); sight.style.cssText = `position:absolute;visibility:${t < at - 0.04 ? 'hidden' : 'inherit'};left:${DOT.x - r}px;top:${DOT.y - r}px;width:${2 * r}px;height:${2 * r}px;box-sizing:border-box;border:4px solid ${HUE.ink}`; });
      label(s, 'This screen:<br>14,532,182,000 shares', { x: 60, y: 40, size: 72, S: 80, at: small + 0.1, parent: map }); label(s, 'This dot:<br>the list', { x: DOT.x + 30, y: DOT.y + 24, size: 64, S: 80, at: at + 0.2, parent: map });
      const N = pieces('21,458', ['21,', '458'], { x: 60, y: 560, w: 1800, h: 340 }, { ref: 'fig' }), dig = (tx, b, t) => elastic(s, tx, { ...b, ref: 'fig', parent: map }).rise(t, 0.3); dig('21,', N[0], s.on('21,458') - 0.02); dig('458', N[1], s.on('21,458') + 1.7);
      label(s, 'names', { x: 60, y: 446, size: 96, S: 80, at: 'names', parent: map }); credit(s, TENK, s.at('21,458') + 0.3, { until: dive });
      // yours is not on it
      const tag = block(s, { x: 1920, y: 652, w: 0, h: 213, color: 'yellow', z: 6, parent: s.hud }).go({ x: 0, w: 1920 }, yours, 0.4, { ease: 'land' }), nm = elastic(s, 'Your name', { x: 512, y: 712, h: 94, S: 86, z: 7, parent: s.hud }); nm.T.x = track(2432).to(512, yours, 0.4, 'land'); nm.show(yours);
      const rule = block(s, { x: 0, y: END, w: 0, h: 28, color: 'ink', z: 8, parent: s.hud }).go({ w: 1920 }, no - 0.07, 0.12, { ease: 'none', lag: 0 }); tag.go({ y: 712 }, no, 0.16, { ease: 'land', lag: 0 }); nm.go({ y: 772 }, no, 0.16, { ease: 'land' });
      rule.go({ y: END - 1180 }, gone, 0.42, { ease: 'leave', lag: 0 }); nm.sink(gone + 0.02, 0.16); tag.go(STOP, gone + 0.06, 0.42);
      s.sfx('slide', but + 0.4, { gain: 1 }); [0, 1, 2, 3, 4].forEach(k => s.sfx('tick', s.at('keeps') - 0.05 + k * 0.139, { gain: -5 })); s.sfx('knock', open + 0.42, { gain: -5 }); s.sfx('whoosh-long', out + 0.7, { gain: -2 });
      s.sfx('thump-deep', s.on('21,458')); s.sfx('blip', at + 0.2, { gain: -5 }); s.sfx('thump', s.on('21,458') + 1.74, { gain: -2 }); s.sfx('whoosh', dive + 0.26, { gain: -4 }); s.sfx('stamp', no, { gain: 1 }); s.musicStop(no, { fade: 0.12 });
    },
    // ---------------------------------------------------------------- 3 cede
    cede(s) {
      s.css('background:#e4502a;'); const hit = s.on('cede'), deed = s.at('on paper'), owns = s.at('it owns'), end = s.dur - 0.42;
      const line = { x: 60, y: 366, w: 1800, h: 349 }, [A, B] = pieces('Cede & Co.', ['Cede', '& Co.'], line), c1 = elastic(s, 'Cede', { ...A, lint: false }), c2 = elastic(s, '& Co.', { ...B, hollow: [4], lint: false }), stop = block(s, { ...c2.dot(4, 0), color: 'yellow', z: 4 });
      // too close to read, one letter at a time, until the name is said
      const D = c2.dot(4, 0), k = STOP.w / D.w, amp = c2.glyph(0, 0), d = c1.glyph(2, 0), C = c1.glyph(0, 0), at = (b, x, y, z) => onto(b, x, y, z);
      const v0 = onto(D, STOP.x, STOP.y, k), v1 = at(c2.glyph(2, 0), 330, -170, 5.4), v2 = at(amp, 560, -220, 3.7), v3 = at(d, 420, -330, 5.2), v4 = at(C, 420, -120, 3.6), full = { x: 0, y: 0, z: 1 };
      s.music('pulse', 0, { hit: ['C', 'cede'], fade: 0.6 }); s.sfx('hit', hit); s.sfx('paper-slide', deed + 0.33, { gain: 3 });
      // on paper it owns most: the name takes the field
      const slab = block(s, { x: 0, y: 0, w: 0, h: 1080, color: 'paper', z: 1 }).go({ w: gx(11) }, deed, 0.55, { lag: 0 });
      c1.go({ y: 62, h: 372 }, owns, 0.34).go({ x: 60, w: 1590 }, owns + 0.14, 0.5); c2.go({ y: 520, h: 372 }, owns, 0.34).go({ x: 60, w: 1590 }, owns + 0.14, 0.5); stop.follow(t => c2.dot(4, t), 0, 0);
      label(s, 'Everyone else', { x: 1752, y: 892, size: 84, S: 88, weight: 750, at: s.at('most of'), style: 'transform-origin:0 0;transform:rotate(-90deg);' }); credit(s, 'Not to scale', s.at('most of'), { until: end });
      const D2 = c2.dot(4, end), z2 = 3.2 * 1920 / D2.w / 2;
      lens(s, flight(v0, [v1, s.at('there'), 0.5], [v2, s.at('company'), 0.5], [v3, s.at('probably'), 0.5], [v4, s.at('never'), 0.5], [full, hit - 0.2, 0.3, 'land'], [onto(D2, 960 - D2.w * z2 / 2, 540 - D2.w * z2 / 2, z2), end, 0.42, 'leave']));
    },
    // ---------------------------------------------------------------- 4 paper
    paper(s) {
      s.css('background:#ffc72e;'); const roll = s.at('because'), market = s.on('1968', { edge: 'end' }) + 0.02, drown = s.at('nearly'), not = s.at('not'), debt = s.at('debt') - 0.2, inp = s.at('in', { n: 3 });
      // the year rolls back from today, four figures the size of the frame
      const Y = { x: 60, y: 112, w: 1800, h: 771 }, year = elastic(s, '1968', { ...Y, ref: 'fig', lint: false }), F = year.pose(0).F, G = '0123456789'.split('').map(d => { const g = natural(d, Y.h, 62.5, { ref: 'fig' }); return g; });
      const col = [track(2).to(1, roll + 0.24, 0.45), track(10).to(9, roll + 0.28, 0.45), track(12).to(6, roll, 0.98), track(16).to(-2, roll, 1.28)], up = [0, 1, 2, 3].map(i => track(1100).to(0, 0.1 + i * 0.045, 0.42, 'land')), done = roll + 1.3, slot = [0, 1, 2, 3].map(i => { const g = year.glyph(i, 0); return g.x + g.w / 2; });
      year.show(done); plate(s, (c, t) => {
        c.font = `800 ${F}px Archivo`; c.fontStretch = 'extra-condensed'; c.textBaseline = 'alphabetic'; c.fillStyle = HUE.ink; c.textRendering = 'geometricPrecision';
        col.forEach((v, i) => { const q = v(t), f = Math.floor(q), r = q - f; for (const [n, y] of [[f + 1, 1 - r], [f, -r]]) { if (Math.abs(y) >= 1) continue; const d = String(((n % 10) + 10) % 10), m = c.measureText(d), ink = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2; c.fillText(d, slot[i] - ink, Y.y + Y.h + y * Y.h * 1.27 + up[i](t)); } });
      }, { parent: s.world, z: 0, under: 'yellow', n: 36, until: done, blur: t => t < done - 0.01 && (t < 0.7 || t > roll) });
      // one trading day a week given up to paperwork
      year.go({ y: 46, h: 424 }, market, 0.5); const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], shut = s.on('stock');
      days.forEach((d, i) => { const x = 60 + i * 363, b = block(s, { x, y: 1100, w: 348, h: 372, color: 'paper', z: 2 }).go({ y: 520 }, market + 0.17 + i * 0.035, 0.4, { ease: 'land' }), wed = i === 2; b.hide(drown + 0.9); b.el.innerHTML = `<b class="sw-d">${d}</b>${wed ? '<b class="sw-c">Closed</b>' : ''}`; if (wed) s.onFrame(t => { b.el.style.background = t >= shut ? HUE.ink : HUE.paper; b.el.classList.toggle('sw-shut', t >= shut); }); });
      s.css('.sw-d,.sw-c{position:absolute;left:28px;font:800 88px/1 Archivo;letter-spacing:-.02em;color:#14161a}.sw-d{top:24px}.sw-c{top:122px;visibility:hidden;color:#f6f5f1}.sw-shut .sw-d{color:#f6f5f1}.sw-shut .sw-c{visibility:visible}'); credit(s, 'NYSE closed on Wednesdays, June to December 1968', market + 0.3, { until: not - 0.1 });
      flood(s, [{ at: drown - 0.02, dur: 0.86, to: 968, ease: 'none' }, { at: not - 0.16, dur: 0.12, to: 1200, ease: 'none' }], { z: 20, quiet: 110, solid: t => clamp((t - not - 0.08) / 0.12) });
      // not debt: paper
      const D = elastic(s, 'debt', { x: 60, y: 66, w: 1800, h: 830, ref: 'asc', z: 22 }).rise(debt, 0.34); flood(s, [{ at: inp - 0.05, dur: 0.16, to: 1200, ease: 'none' }], { z: 24, seed: 9, solid: t => clamp((t - inp - 0.26) / 0.1) }); D.hide(inp + 0.4);
      const P = elastic(s, 'paper.', { ...WORD, ref: 'x', hollow: [5], z: 26 }).rise(s.at('paper') + 0.02, 0.4), dot = P.dot(5, 9), sq = block(s, { x: 1920, y: dot.y, w: 0, h: dot.h, color: 'yellow', z: 27 }).go(dot, s.at('paper') + 0.3, 0.34, { ease: 'land' });
      s.sfx('count', roll + 1.12, { gain: 1 }); s.sfx('stamp', shut, { gain: -6 }); [['paper-slide', 0.2, 2], ['paper-flip', 0.42, -4], ['paper-slide', 0.64, 1], ['paper-stack', 0.88, -1]].forEach(([n, d, gain]) => s.sfx(n, drown + d, { gain })); s.sfx('paper-slide', inp + 0.16, { gain: 4 }); s.sfx('knock', s.at('paper') + 0.42, { gain: -5 });
      s.musicStems(not, { drums: 0, bass: 0 }, 0.12); s.musicStems(s.on('paper'), { drums: 1, bass: 1 }, 0.05);
    },
    // ---------------------------------------------------------------- 5 token
    token(s) {
      s.css('background:#f6f5f1;.sw-n{position:absolute;font:800 92px/150px Archivo;text-align:center;width:150px;height:150px;letter-spacing:-.03em;color:#14161a}.sw-n.sw-h{font:700 44px/150px Archivo;letter-spacing:0}'); const oct = s.at('october'), wall1 = s.at('wall street'), move = s.at('moving'), onto1 = s.at('onto'), ask = s.at('here\'s'), slam = s.on('question'), buy = s.on('buy'), tok = s.on('token'), whose = s.at('whose'), empty = s.on('list', { edge: 'end' }) - 0.04;
      const P = elastic(s, 'paper.', { ...WORD, ref: 'x', hollow: [5] }); P.sink(s.at('and') - 0.1, 0.22); const you = block(s, { ...P.dot(5, 0), color: 'yellow', z: 10 });
      // October 2026: the 28th is a Wednesday
      const cal = s.html('<div></div>'); ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, c) => cal.insertAdjacentHTML('beforeend', `<b class="sw-n sw-h" data-c="${c}" style="left:${gx(5 + c)}px;top:${gy(0)}px">${d}</b>`)); for (let n = 1; n <= 31; n++) { const k = n + 2; cal.insertAdjacentHTML('beforeend', `<b class="sw-n" data-c="${k % 7}" style="left:${gx(5 + k % 7)}px;top:${gy(1 + Math.floor(k / 7))}px;z-index:${n === 28 ? 12 : 3}">${n}</b>`); }
      [...cal.children].forEach(e => { const a = s.at('and') + 0.06 + e.dataset.c * 0.045; s.onFrame(t => { const p = clamp((t - a) / 0.22); e.style.visibility = p > 0 && t < (e.textContent === '28' ? move : wall1 + 0.2 + (5 + +e.dataset.c) * 0.03) ? '' : 'hidden'; e.style.clipPath = p < 1 ? `inset(0 0 ${100 - 100 * (1 - (1 - p) ** 3)}% 0)` : ''; }); });
      const o1 = elastic(s, 'October', { x: 60, y: 520, w: 640, h: 170 }).rise(oct, 0.4), o2 = elastic(s, '2026', { x: 60, y: 742, w: 640, h: 170, ref: 'fig' }).rise(oct + 0.08, 0.4); o1.hide(wall1 + 0.26); o2.hide(wall1 + 0.26); you.go(cell28, oct - 0.05, 0.5); credit(s, 'DTCC Tokenization Service, launched 28 October 2026', oct + 0.1, { until: onto1 });
      // the days turn into shares, the shares move, and close up into blocks on a chain
      const e = n => (p => ease(n)(clamp(p))), land = e('land'), go = e('grid'), sh = track(0).to(3, move, 0.55), turn = b => (b < 4 ? b : 11 - b), T = b => onto1 + turn(b) * 0.085, mid = b => [60 + 450 * (b % 4) + 225, 48 + 450 * (b >> 2) + 225];
      const spot = (c, r, t) => { const b = Math.floor(c / 3) + 4 * Math.floor(r / 3), p = go((t - T(b)) / 0.42), [X, Y] = mid(b), u = c % 3 - 1, v = r % 3 - 1, w = lerp(138, 104, p); return { x: lerp(gx(c) + 75, X + u * 112, p) - w / 2, y: lerp(gy(r) + 75, Y + v * 112, p) - w / 2, w, h: w }; };
      const mine = t => (t < onto1 ? { x: gx(7) + 6 + sh(t) * M, y: gy(5) + 6, w: 138, h: 138 } : spot(10, 5, t)), NEARER = onto(spot(10, 5, 9), 512, 712, 213 / 104), view = flight(HOME, [NEARER, ask, 0.55]), seen = t => { const b = mine(t), v = view(t); return { x: v.x + b.x * v.z, y: v.y + b.y * v.z, w: b.w * v.z, h: b.h * v.z }; };
      plate(s, (c, t) => {
        const v = view(t); c.save(); c.translate(v.x, v.y); c.scale(v.z, v.z); c.beginPath(); c.rect(54, 0, 1812, 1080); c.clip(); c.fillStyle = HUE.red; const k = sh(t);
        if (t < onto1) for (let r = 0; r < 6; r++) for (let q = -3; q < 15; q++) { const dir = r % 2 ? 1 : -1, x = gx(q) + 6 + dir * k * M; if (k === 0 && (q < 0 || q > 11)) continue; const a = land((t - wall1 - q * 0.03 - r * 0.012) / 0.26); if (a > 0) c.fillRect(x, gy(r) + 6, 138 * a, 138); }
        else { for (let r = 0; r < 6; r++) for (let q = 0; q < 12; q++) { const b = spot(q, r, t); c.fillRect(b.x, b.y, b.w, b.h); }
          c.fillStyle = HUE.ink; for (let b = 0; b < 8; b++) { const [X, Y] = mid(b), w = 13 * land((t - T(b) - 0.22) / 0.2), H = 194; if (w > 0) { c.fillRect(X - H, Y - H, 2 * H, w); c.fillRect(X - H, Y + H - w, 2 * H, w); c.fillRect(X - H, Y - H, w, 2 * H); c.fillRect(X + H - w, Y - H, w, 2 * H); }
            const n = turn(b); if (n === 7) continue; const nx = [0, 1, 2, 3, 7, 6, 5, 4][n + 1], l = 62 * land((t - T(nx) - 0.26) / 0.18); if (l <= 0) continue; if (n < 3) c.fillRect(X + H, Y - 24, l, 48); else if (n === 3) c.fillRect(X - 24, Y + H, 48, l); else c.fillRect(X - H - l, Y - 24, l, 48); } }
        c.restore();
      }, { z: 5, from: wall1, until: slam }); smear(s, t => [sh(t) * M], move, move + 0.55); smear(s, t => { const v = view(t); return [v.x, v.y, v.x + 1920 * v.z, v.y + 1080 * v.z]; }, ask, ask + 0.55);
      you.go(mine(wall1), wall1, 0.3, { lag: 0 }).follow(seen, move, 0);
      // the question: the closed list again, and your share outside it
      const Z1 = 1920 / 1350, END = 640, drop = track(-700).to(0, slam - 0.2, 0.2, 'none'), open = s.on('token', { edge: 'end' }) - 0.12, near = flight(HOME, [{ x: -90, y: 548 - 747 * 1.72, z: 1.72 }, empty + 0.12, 0.95, 'camera']); lens(s, near); block(s, { x: 0, y: 1080, w: 1920, h: 0, color: 'red', z: 6, parent: s.back }).go({ y: 0, h: 1080 }, ask + 0.26, 0.34, { lag: 0 });
      wall(s, t => { const v = near(t); return { x: v.x - 65 * 1350 * Z1 * v.z, y: v.y + (END - (572 + 268 * 150) * Z1 + drop(t)) * v.z, z: Z1 * v.z }; }, { head: () => 572, z: 7, from: slam - 0.22, blur: t => t < slam });
      const row = block(s, { x: 0, y: END, w: 1920, h: 0, color: 'blue', z: 7, clip: true, html: '<i class="sw-ln"></i><b class="sw-no">21,459</b>' }).go({ h: 213.3 }, open, 0.36, { lag: 0 }), rule = block(s, { x: 0, y: END - 700, w: 1920, h: 28, color: 'ink', z: 8 }).go({ y: END }, slam - 0.2, 0.2, { ease: 'none', lag: 0 }).go({ y: END + 213.3 }, open, 0.36, { lag: 0 });
      s.css(`.sw-ln{position:absolute;left:85px;top:-3px;width:1749px;height:6px;background:${HUE.paper};opacity:.32}.sw-no{position:absolute;left:85.3px;top:0;font:700 142.2px/1 Archivo;font-variation-settings:'wdth' 62.5;color:${HUE.paper};top:37.8px}.sw-by{position:absolute;left:512px;top:712px;width:213px;font:800 84px/213px Archivo;text-align:center;letter-spacing:-.02em;color:${HUE.ink};z-index:11}`);
      during(s, s.html('<b class="sw-by">Buy</b>'), s.at('when you'), buy + 0.1); const ptr = cursor(s, { x: 1500, y: 1010, size: 1.5, at: 6.3 }); ptr.to([688, 878], buy - 0.1, { dur: 0.6, skin: 'hand' }).click(buy, { sfx: 'click', ring: false }).to([1240, 1130], tok + 0.5, { dur: 0.42 }); ptr.hide(open + 0.12);
      you.round(1, tok - 0.06, 0.24);
      // line 21,459: whose name?
      const CH = 94, tries = [['Cede & Co.', open + 0.36, 0.026, 0.32], ['Your name', open + 1.06, 0.026, 0.3]], typed = t => { for (const [str, a, d, hold] of tries) { const n = str.length, up = a + n * d, off = up + hold; if (t >= a && t < off + 0.1) return str.slice(0, Math.max(0, t < off ? Math.ceil((t - a) / d) : Math.round(n * (1 - (t - off) / 0.1)))); } return ''; };
      const text1 = s.html('<b class="sw-ty"></b>', row.el); s.css(`.sw-ty{position:absolute;left:512px;top:39.8px;font:800 ${(CH / 0.688).toFixed(1)}px/1 Archivo;font-variation-settings:'wdth' 86;letter-spacing:-.012em;white-space:pre;color:${HUE.paper}}`);
      const caretX = t => { const q = typed(t).trimEnd(); return 512 + (q ? natural(q, CH, 86) + 18 : 0); }; let was = null; s.onFrame(t => { const q = typed(t); if (q !== was) text1.textContent = was = q; });
      you.round(0, open, 0.3).go({ x: 512, y: END + 44, w: 22, h: 126 }, open, 0.32, { lag: 0 }).follow(t => ({ x: caretX(t), y: END + 44, w: 22, h: 126 }), open + 0.33, 0); you.hide(empty + 0.62); you.T.o.set(1, empty + 1.0);
      s.sfx('knock', oct + 0.26, { gain: -5 }); s.sfx('swipe', wall1 + 0.36); s.sfx('slide', move + 0.36, { gain: 1 }); s.sfx('latch', T(3) + 0.34, { gain: -5 }); s.sfx('latch', T(4) + 0.42, { gain: -3 }); s.musicStop(s.at('so'), { fade: 0.5 });
      s.sfx('stamp', slam); s.sfx('coin', tok + 0.06, { gain: 1 }); s.sfx('slide', open + 0.24, { gain: -5 }); tries.forEach(([str, a, d, hold]) => { for (let k = 0; k < str.length; k += 2) s.sfx('key', a + k * d, { gain: -4 }); s.sfx('key', a + str.length * d + hold, { gain: -2 }); }); s.sfx('tick', empty + 1.0, { gain: 2 });
    },
  },
};
