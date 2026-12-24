// "Why is it warmer in summer? You've got four seconds": six pictures on the kitchen table of film six, upright. The clip ends on the picture it begins with, so that it runs in a circle.
// The torch, the day of 24 squares, the orange that stands on the table and the graduation caps are the film's own (act1.js, act3.js); the numbers come from its data.json.
import { upright, plate, chip } from '/episodes/learn-with-ai/clip.js';
import { shot, light, lamp, roll, timer, calendar, prop, sheet, scribble, come, leave, hop, appear, gone, cut, div, label, noise, FPS } from '/episodes/learn-with-ai/world.js';
import { ball, waddle, proud, cap } from '/episodes/learn-with-ai/act1.js';
import { bench, runner, sunrun, along, SUN } from '/episodes/learn-with-ai/act3.js';

const D = await (await fetch('/episodes/learn-with-ai/data.json')).json(), DEG = 40, START = 3.95, SECONDS = 4;      // the timer turns 40 degrees a second; it is let go while "out loud" is being said
/** The first picture, and the last one: the question, the timer wound to four, and room for the orange. */
function first(s, parent, { wound = false } = {}) {
  const Q = sheet(s, { x: 60, y: 216, w: 960, h: 640, rot: -0.6, parent, z: 3, html: '<div style="position:absolute;left:62px;top:50px;font:400 127px/1.07 \'Young Serif\';letter-spacing:-.026em;white-space:nowrap">Why is it<br>warmer in<br>summer than<br>in winter?</div>' });
  const T = timer(s, { x: 756, y: 1106, size: 0.74, parent, z: 4 }); if (wound !== false) gsapSet(T.dial, wound); return { Q, T };
}
const gsapSet = (e, deg) => { e.style.transform = `rotate(${deg}deg)`; };
const ORANGE_AT = { x: 300, y: 1112 };

export default upright({ scenes: {
  ask(s) {
    const A = shot(s, 0), { T } = first(s, A); roll(s, [[0.05, -260], [1.35, ORANGE_AT.x]], { y: ORANGE_AT.y, size: 1.08, parent: A, z: 5 }); T.wind('four seconds', SECONDS);
    s.tl.fromTo(T.dial, { rotation: SECONDS * DEG }, { rotation: SECONDS * DEG - DEG * (s.dur - START), duration: s.dur - START, ease: 'none', immediateRender: false }, START); s.sfx('timer', START, { gain: 0 });      // the sound holds four ticks and lasts one second
  },
  wait(s) {
    const A = shot(s, 0), left = SECONDS - (s.ep.timing.scenes.find(q => q.id === 'ask').end - s.ep.timing.scenes.find(q => q.id === 'ask').start - START), { T } = first(s, A), o = roll(s, [[0, ORANGE_AT.x], [0.01, ORANGE_AT.x]], { y: ORANGE_AT.y, size: 1.08, parent: A, z: 5, sfx: null });
    s.tl.fromTo(T.dial, { rotation: left * DEG }, { rotation: 0, duration: left, ease: 'none' }, 0); for (let t = left % 1; t < left - 0.5; t += 1) s.sfx('timer', t, { gain: 0 }); T.ring(left, { gain: -4 });
    // it knows it, or thinks so
    hop(s, o.lastElementChild, left - 1, { by: 0.06 }); hop(s, o.lastElementChild, left - 0.6, { by: 0.06 });
  },
  closer(s) {
    const A = shot(s, 0, null, 'side dusk', { edge: 880 }), L = { x: 850, y: 1226 }; light(s, A, { ...L, h: 640, r: 1250 }); plate(s, 'teaching');
    const cal = calendar(s, { x: 50, y: 194, w: 330, h: 396, rot: -1.4, days: [['Sunday', '3', 'January 2027']], parent: A, at: 'early', from: 'drop', sfx: 'paper-slide' }); cal.style.filter = 'brightness(.86) sepia(.2)';
    lamp(s, { ...L, size: 1.62, parent: A, z: 5 }); const o = ball(s, A, { x: 180, y: 1262, size: 1.4, to: [0.85, -0.42], hat: 'January', z: 6 }); waddle(s, o, [[0.08, 90], [0.42, 185], [0.75, 270]]); proud(s, o, 1.1);
  },
  torch(s) {
    // the film's bench: the light falls on x 720 and to the right of it; the camera is what makes it upright
    const here = 0.02, on = s.at('tablecloth'), down = s.at('bring it'), dec = s.on('December'), again = s.on('light', { n: 2 }), T = D.torch, A = shot(s, 0, null, 'top dusk'), JUNE = { x: 768, y: 416, zoom: 1.2 }, DEC = { x: 872, y: 706, zoom: 0.775 };
    bench(s, A, { angle: along([[down, T.june], [dec, T.december]], p => p * p * (3 - 2 * p)), lit: t => t >= on, back: along([[here, 640], [here + 0.42, 0]], p => 1 - (1 - p) ** 3), dial: s.at('steeply') }); plate(s, 'count', 'noon, London', { at: 8.7 - 0 });
    cut(s, 0, JUNE); s.camTo(DEC, down, dec - down, 'inout'); s.sfx('whoosh-soft', here + 0.1, { gain: -8 }); s.sfx('switch', on, { gain: -2 }); s.sfx('whoosh-soft', (down + dec) / 2, { gain: -9 });
    label(s, '21 June,<br>noon,<br>London', { cx: 556, y: 498, size: 58, parent: A, z: 12, at: 'London', until: down }); label(s, '22 December,<br>noon, London', { cx: 458, y: 590, size: 63, parent: A, z: 12, at: 'December' });
    const mid = n => [720 + (Math.ceil(n / 2) - 0.5) * 120, 480 + (n % 2 ? 0.5 : 1.5) * 120], four = s.on('four'), n14 = s.on('fourteen'); for (let n = 1; n <= 4; n++) chip(s, A, String(n), ...mid(n), four - (4 - n) * 0.1, { z: 9, rate: 0.9 + n * 0.06 });
    for (let n = 5; n <= 14; n++) chip(s, A, String(n), ...mid(n), again + (n - 5) / 9 * (n14 - again), { z: 9, size: 74, rate: 0.9 + n * 0.06, gain: -5 });
    label(s, `<span style="font-size:1.9em;line-height:1;color:#d9601a">${T.december_squares}</span><br>squares`, { cx: 1170, cy: 1010, size: 92, parent: A, z: 12, at: n14 + 0.12, sfx: 'thump', gain: -8 }).style.textAlign = 'center';
  },
  thin(s) {
    const more = s.at('And in'), A = shot(s, 0, more), thin = s.at('spread'); plate(s, 'teaching', '', { until: more });
    // what lay on one slice lies on three and a half now (13.6 squares to 4: 3.4 slices)
    const k = 0.44, dry = [[660, 566], [908, 566], [660, 836], [908, 836]], low = p => prop(s, 'toast', { x: p[0], y: p[1], size: k, parent: A, z: 3 }); prop(s, 'toast-thick', { x: 232, y: 566, size: k, parent: A, z: 3 }); label(s, 'June', { cx: 232, y: 266, size: 80, parent: A, z: 4 }); label(s, 'December', { cx: 784, y: 266, size: 80, parent: A, z: 5 });
    dry.forEach((p, i) => { low(p); const b = prop(s, 'toast-thin', { x: p[0], y: p[1], size: k, parent: A, z: 4 }), at = thin - 0.2 + i * 0.16; appear(s, b, at); s.tl.fromTo(b.im, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: i === 3 ? 'inset(0% 58% 0% 0%)' : 'inset(0% 0% 0% 0%)', duration: 0.16, ease: 'none', immediateRender: false }, at); }); s.sfx('scrape', thin - 0.2, { gain: -5 });
    // two days, one square an hour
    const B = shot(s, more), sq = 40, x = 60, jun = [s.at('June'), s.on('more')], dec = [s.on('than'), s.on('many')]; plate(s, 'count', '', { at: more });
    label(s, `June <small>${D.days.june} hours of daylight</small>`, { x: 60, y: 262, size: 76, parent: B, z: 5 }); runner(s, B, { x, y: 420, sq, rows: 6, sun: SUN.june, hour: sunrun(s, SUN.june, ...jun, { gain: -7 }) });
    label(s, `December <small>${D.days.december} hours</small>`, { x: 60, y: 800, size: 76, parent: B, z: 5 }); runner(s, B, { x, y: 958, sq, rows: 6, sun: SUN.december, hour: sunrun(s, SUN.december, ...dec, { gain: -7 }) });
  },
  harvard(s) {
    const moon = s.at('why the'), wrong = s.at('Twenty-one'), end = s.at('So once'), A = shot(s, 0, end), stay = [7, 17], O = [];
    for (let i = 0; i < 23; i++) {
      const r = Math.floor(i / 5), n = r === 4 ? 3 : 5, c = i % 5, X = 540 + (c - (n - 1) / 2) * 196, Y = 330 + r * 200, L = c < 2.5, out = wrong + 0.05 + (i * 11 % 23) / 23 * 1.25, w = div(`position:absolute;left:0;top:0;width:0;height:0;z-index:3;transform-origin:${X}px ${Y}px`, A);
      const o = roll(s, [[r * 0.05 + (L ? 2 - c : c - 3) * 0.07, X + (L ? -1 : 1) * 700], [0.72 + r * 0.07 + c * 0.04, X], ...(stay.includes(i) ? [] : [[out, X], [out + 0.7, X + (L ? -1 : 1) * 1250]])], { y: Y, size: 0.5, parent: w, sfx: null }); cap(s, o, { size: 0.74, rot: (noise(i, 9) - 0.5) * 76, at: s.at('graduation') - 0.2 + noise(i, 12) * 0.7 }); O.push(w); if (stay.includes(i)) hop(s, w, s.at('got') , { by: 0.16, sfx: null });
    }
    s.sfx('roll', 0.1, { gain: -8 }); s.sfx('roll', 0.6, { gain: -11 }); s.sfx('pop-low', 'graduation', { gain: -10 }); s.sfx('roll', wrong, { gain: -6 }); s.sfx('roll', wrong + 0.7, { gain: -8 });
    label(s, '1987', { cx: 540, y: 1222, size: 84, parent: A, z: 9, at: '1987', until: wrong }); label(s, '21 of 23 <small>wrong</small>', { cx: 540, y: 1222, size: 84, parent: A, z: 9, at: wrong });
    // the other question: the Moon is a plate, and the dark moves across it
    const P = prop(s, 'plate', { x: 540, y: 730, size: 0.62, parent: A, z: 8, at: moon, from: 'drop', sfx: 'china', gain: -3 }), R = 311, v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; v.setAttribute('width', 4); v.setAttribute('height', 4); P.appendChild(v); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('fill', '#16244a'); v.appendChild(p);
    s.onFrame(t => { const k = Math.max(0, Math.min(1, (Math.floor(t * FPS) / FPS - moon - 0.3) / 1.0)), rx = R * Math.abs(1 - 2 * k), d = k <= 0 ? '' : `M0,${-R} A${R},${R} 0 0 0 0,${R} A${rx.toFixed(1)},${R} 0 0 ${k < 0.5 ? 1 : 0} 0,${-R} Z`; if (p.getAttribute('d') !== d) p.setAttribute('d', d); }); leave(s, P, wrong - 0.2, { to: 'up', dur: 0.3, sfx: 'whoosh-soft', gain: -9 });
    // once more
    const B = shot(s, end); first(s, B); s.sfx('paper-slide', end, { gain: -5 });
  },
} });
