// Transitions between scenes. Each run() receives both scene roots and p in 0..1 and sets
// styles only: no state, so any frame can be rendered alone.
//
// Rule of use: a cut is the default. A move is for a change of place, time or argument.
//   push    next step of the same argument (the page slides on)
//   zoom    going inside something
//   wipe    a clean change of subject
//   blocks  chapter change (Swiss theme)
//   tear    chapter change (Ledger theme): a torn paper edge crosses the frame
//   iris    focus on one thing, then open the next
//   dip     time passes

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io = p => p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2;          // strong in-out
const out = p => 1 - (1 - p) ** 4;
const css = (n, v) => getComputedStyle(document.getElementById('stage')).getPropertyValue(n).trim() || v;
const prng = seed => () => (seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0, ((seed ^ seed >>> 13) >>> 0) / 4294967296);

export const TRANSITIONS = {
  cut: { dur: 0, run() {} },
  fade: { dur: 0.5, run({ inn, p }) { inn.style.opacity = io(p); } },
  dip: { dur: 0.9, run({ out: o, inn, p, fx }) {
    if (o) o.style.opacity = 1 - cl(p * 2); inn.style.opacity = cl(p * 2 - 1);
    const d = document.createElement('div'); d.style.cssText = `position:absolute;inset:0;background:${css('--bg', '#fff')};z-index:-1`; fx.appendChild(d);
  } },
  push: { dur: 0.7, run({ out: o, inn, p, W, H, o: opt }) {
    const e = io(p), dir = opt.dir || 'left', v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    if (o) o.style.transform = `translate(${v[0] * e * W * 0.35}px,${v[1] * e * H * 0.35}px)`;
    inn.style.transform = `translate(${-v[0] * (1 - e) * W}px,${-v[1] * (1 - e) * H}px)`;
  } },
  zoom: { dur: 0.7, run({ out: o, inn, p, W, H, o: opt }) {
    const x = opt.x ?? W / 2, y = opt.y ?? H / 2, e = io(p);
    if (o) { o.style.transformOrigin = `${x}px ${y}px`; o.style.transform = `scale(${1 + e * 2.4})`; o.style.opacity = 1 - cl((p - 0.45) / 0.3); }
    inn.style.transform = `scale(${0.72 + 0.28 * out(cl((p - 0.25) / 0.75))})`; inn.style.opacity = cl((p - 0.35) / 0.3);
  } },
  wipe: { dur: 0.65, run({ inn, p, W, H, fx, o: opt }) {
    const e = io(p) * 100, dir = opt.dir || 'left';
    inn.style.clipPath = { left: `inset(0 0 0 ${100 - e}%)`, right: `inset(0 ${100 - e}% 0 0)`, up: `inset(${100 - e}% 0 0 0)`, down: `inset(0 0 ${100 - e}% 0)` }[dir];
    const b = document.createElement('div'), acc = opt.color || css('--accent', '#111');
    const pos = { left: `left:${100 - e}%;top:0;width:14px;height:100%`, right: `left:calc(${e}% - 14px);top:0;width:14px;height:100%`, up: `top:${100 - e}%;left:0;height:14px;width:100%`, down: `top:calc(${e}% - 14px);left:0;height:14px;width:100%` }[dir];
    b.style.cssText = `position:absolute;background:${acc};${pos}`; if (p > 0.001 && p < 0.999) fx.appendChild(b);
  } },
  iris: { dur: 0.8, run({ inn, p, W, H, o: opt }) {
    const x = opt.x ?? W / 2, y = opt.y ?? H / 2; inn.style.clipPath = `circle(${io(p) * 1.25 * Math.hypot(W, H)}px at ${x}px ${y}px)`;
  } },
  blocks: { dur: 1.0, run({ out: o, inn, p, W, H, fx, o: opt }) {
    const n = opt.n || 6, cols = (opt.colors || [css('--accent', '#e4002b'), css('--ink', '#111'), css('--accent-2', '#1f4e8c')]);
    inn.style.opacity = p >= 0.5 ? 1 : 0;
    for (let i = 0; i < n; i++) {
      const d = i * 0.055, a = io(cl((p - d) / 0.42)), b = io(cl((p - 0.42 - d) / 0.42));
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;left:0;width:100%;top:${(i / n) * 100}%;height:${100 / n + 0.2}%;background:${cols[i % cols.length]};transform-origin:${b > 0 ? 'right' : 'left'};transform:scaleX(${b > 0 ? 1 - b : a})`;
      fx.appendChild(el);
    }
  } },
  tear: { dur: 0.9, run({ inn, p, W, H, fx, o: opt }) {
    const r = prng(opt.seed || 7), e = io(p), steps = 46, x0 = -160 + e * (W + 320);
    const edge = []; for (let i = 0; i <= steps; i++) edge.push([x0 + (r() - 0.5) * 46 + Math.sin(i * 0.7) * 16, (i / steps) * H]);
    const poly = (dx) => 'polygon(0 0,' + edge.map(([x, y], i) => `${x + dx + (dx ? (r() - 0.5) * 14 : 0)}px ${y}px`).join(',') + `,0 ${H}px)`;
    inn.style.clipPath = poly(0);
    const paper = document.createElement('div');
    paper.style.cssText = `position:absolute;inset:0;background:#fbf7ee;clip-path:${poly(26)};`;
    const wrap = document.createElement('div'); wrap.style.cssText = 'position:absolute;inset:0;filter:drop-shadow(14px 6px 18px rgba(30,20,10,.45));z-index:0'; wrap.appendChild(paper);
    if (p > 0.001 && p < 0.999) { inn.parentNode.insertBefore(wrap, inn); wrap.style.zIndex = String(+inn.style.zIndex - 1); wrap.dataset.tmp = '1'; }
  } },
};

// tear() has to sit between the two scenes, so it lives in the stage and is cleared on every frame.
export const clearTemps = stage => stage.querySelectorAll('[data-tmp]').forEach(n => n.remove());
