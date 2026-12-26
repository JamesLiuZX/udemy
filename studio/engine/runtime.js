// Studio runtime: turns an episode (timing.json + scenes.js) into a picture that is a
// pure function of time. seek(t) always gives the same pixels, whatever was shown before,
// so frames can be captured in parallel and out of order.
//
// A scene is a function. It gets a Scene object `s`, builds DOM once, and adds tweens to
// s.tl at scene-local seconds. Times come from the narration: s.at('spoken phrase') is the
// moment those words are said, so a re-recorded voice re-times the whole picture by itself.
//
//   export default { theme: 'ledger', scenes: {
//     hook(s) {
//       s.html(`<h1 class="t-display">Who owns this?</h1>`);
//       s.tl.from('h1', { yPercent: 60, opacity: 0 }, s.at('who owns'));
//       s.sfx('thump', s.at('who owns'));
//     } } }

import { gsap, SplitText, CustomEase, CustomBounce, CustomWiggle } from '../vendor/gsap.mjs';
import { TRANSITIONS, clearTemps } from './transitions.js';

gsap.ticker.sleep();
gsap.config({ nullTargetWarn: false });

// Named eases, so motion has one accent across every scene.
CustomEase.create('std', '0.2,0,0,1');            // default: quick start, long settle
CustomEase.create('out', '0.16,1,0.3,1');         // entrances
CustomEase.create('in', '0.7,0,0.84,0');          // exits
CustomEase.create('inout', '0.65,0,0.35,1');      // camera moves
CustomEase.create('snap', '0.3,1.2,0.4,1');       // one small overshoot, for physical things that land. Never for text or charts
CustomEase.create('enter', '0.05,0.7,0.1,1');     // the same jobs under their meaning: enter 0.3-0.5 s, move 0.5-0.8 s,
CustomEase.create('move', '0.2,0,0,1');           // exit 0.2-0.3 s, camera 1.0-1.5 s. Data (lines, counters, clocks) runs 'none'
CustomEase.create('exit', '0.3,0,0.8,0.15');
CustomEase.create('camera', '0.4,0.14,0.3,1');
CustomBounce.create('drop', { strength: 0.28, squash: 1.2 });
CustomWiggle.create('shake', { wiggles: 6, type: 'easeOut' });

export const FORMATS = { '16:9': [1920, 1080], '9:16': [1080, 1920], '4:5': [1080, 1350], '1:1': [1080, 1080], '5:2': [2000, 800], '3:2': [1620, 1080], 'og': [1200, 630] };

const norm = w => w.toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/[^\p{L}\p{N}%$'.]/gu, '').replace(/^[.']+|[.']+$/g, '');
const hash = str => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export class Scene {
  constructor(ep, spec, fn, index) {
    Object.assign(this, { ep, fn, index, id: spec.id, start: spec.start, end: spec.end, dur: spec.end - spec.start,
      words: spec.words || [], cues: spec.cues || {}, meta: spec.meta || {} });
    this.W = ep.W; this.H = ep.H; this.theme = ep.theme;
    this.sfxEvents = []; this.musicEvents = []; this.blurs = []; this.frameFns = []; this.waits = []; this.loads = []; this.afterFns = []; this.errors = [];
    this.rand = mulberry(hash(ep.slug + ':' + spec.id));
    this.mounted = false; this.own = new Set([...Object.keys(this), 'own', 'trans', 't']);      // what a scene has before it is built, and keeps after it is over
  }

  // ---------------------------------------------------------------- timing
  /** When the picture for `phrase` should start: 0.1 s before the words are said, so it has settled as they are heard.
   *  opts: n (nth match), edge 'start'|'end' (the end of the words has no lead), offset, lead. A number passes through. */
  at(phrase, opts = {}) {
    if (typeof phrase === 'number') return phrase;
    const o = typeof opts === 'number' ? { offset: opts } : opts;
    return Math.max(0, this.on(phrase, o) - (o.edge === 'end' ? 0 : o.lead ?? 0.1));
  }
  /** Big things (a new set, a map, a document page) start 0.27 s early, so they have landed when they are named. */
  arrive(phrase, opts = {}) { return this.at(phrase, { ...(typeof opts === 'number' ? { offset: opts } : opts), lead: 0.27 }); }
  /** Exactly on the word: punchlines, prices, answers, the hit of a sound. */
  on(phrase, opts = {}) {
    if (typeof phrase === 'number') return phrase;
    if (this.ep.timing.still) return 0.5;                    // a still has no narration: everything has already happened
    const { n = 1, edge = 'start', offset = 0 } = typeof opts === 'number' ? { offset: opts } : opts;
    if (phrase.startsWith('#')) return this.cue(phrase.slice(1)) + offset;
    const want = phrase.split(/\s+/).map(norm).filter(Boolean);
    const have = this._norm ||= this.words.map(w => norm(w.w));
    let seen = 0;
    for (let i = 0; i + want.length <= have.length; i++) {
      if (want.every((w, k) => have[i + k] === w) && ++seen === n)
        return (edge === 'end' ? this.words[i + want.length - 1].e : this.words[i].s) + offset;
    }
    this.fail(`at("${phrase}"${n > 1 ? `, n=${n}` : ''}) is not in the narration of scene "${this.id}". Narration: ${this.words.map(w => w.w).join(' ').slice(0, 400)}`);
    return Math.min(1, this.dur / 2);
  }
  /** Time of a [[name]] mark in the script. */
  cue(name) {
    if (name in this.cues) return this.cues[name];
    this.fail(`cue [[${name}]] is not in the script of scene "${this.id}". Known: ${Object.keys(this.cues).join(', ') || 'none'}`);
    return this.dur / 2;
  }
  /** Words spoken between two times or phrases, for karaoke and caption components. */
  between(a, b) { const t0 = this.on(a), t1 = b === undefined ? this.dur : this.on(b, { edge: 'end' }); return this.words.filter(w => w.s >= t0 - 1e-3 && w.e <= t1 + 1e-3); }
  fail(msg) { this.errors.push(msg); console.error('[studio] ' + msg); }

  // ---------------------------------------------------------------- building
  /** Append HTML to the camera world (default) or to the fixed layer: s.html(str, s.hud). Returns the first new element. */
  html(markup, parent = this.world) {
    const t = document.createElement('template'); t.innerHTML = markup.trim();
    const first = t.content.firstElementChild; parent.appendChild(t.content); return first;
  }
  /** CSS scoped to this scene. Nesting works: s.css(`.card{...} .card b{...}`) */
  css(text) { const st = document.createElement('style'); st.textContent = `[data-scene="${this.id}"]{${text}}`; this.root.appendChild(st); return st; }
  $(q) { return typeof q === 'string' ? this.root.querySelector(q) : q; }
  $$(q) { return typeof q === 'string' ? [...this.root.querySelectorAll(q)] : [].concat(q); }
  /** Await something before the scene can be shown (images, models, data). */
  load(p) { this.loads.push(p); return p; }
  /** Run once the whole scene is built and its pictures are loaded, for anything that needs final layout. */
  after(fn) { this.afterFns.push(fn); return this; }
  img(src) { const im = new Image(); im.src = src; this.load(im.decode().catch(() => this.fail('image failed to load: ' + src))); return im; }
  split(el, opts = {}) { return new SplitText(this.$$(el), { type: 'lines,words', mask: 'lines', ...opts }); }

  // ---------------------------------------------------------------- motion
  /** Run fn(t) on every frame after tweens have been applied. t is scene-local seconds. */
  onFrame(fn) { this.frameFns.push(fn); return fn; }
  /** Something that has to arrive before a frame can be drawn: `await fn(t)` runs first, then the tweens and onFrame. For pictures that are too many to load at once (kit/footage.js). */
  before(fn) { this.waits.push(fn); return fn; }
  /** Tween a plain object and read it in onFrame: const v = s.value(0); s.tl.to(v, {v: 10}, 2) */
  value(v = 0) { return { v }; }
  /** Move the camera over the world. x, y is the world point put at frame centre. */
  camTo(to, at = 0, dur = 1.2, ease = 'inout') { this.tl.to(this.cam, { ...to, duration: dur, ease }, this.at(at)); return this; }
  camSet(to) { Object.assign(this.cam, to); return this; }
  /** Slow drift, for photographs, maps and 3D only. Text and charts must hold still while they are read. */
  drift({ from = 1, to = 1.035, x = 0, y = 0 } = {}) {
    this.tl.fromTo(this.driftV, { z: from, x: 0, y: 0 }, { z: to, x, y, duration: this.dur + 1, ease: 'none' }, 0); return this;
  }
  /** Ask for motion blur while something other than the camera moves fast. Camera moves and moving transitions get it by themselves. */
  blur(at, dur = 0.5) { const t = this.start + this.at(at); this.blurs.push([t, t + dur]); return this; }
  /** Stretches where the camera travels more than `limit` px per frame, found by running the timeline alone. */
  fastMoves(fps = 30, limit = 12) {
    const out = [], W = this.W, H = this.H, pts = [[0, 0], [W, 0], [0, H], [W, H], [W / 2, H / 2]];
    const M = () => { const c = this.cam, z = c.zoom * this.driftV.z, a = c.rot * Math.PI / 180, C = Math.cos(a) * z, S = Math.sin(a) * z, X = c.x + this.driftV.x, Y = c.y + this.driftV.y; return [C, S, X, Y]; };
    // Where does the world point that sits at each frame corner now go one frame later?
    let m = null;
    for (let t = 0; t < this.dur; t += 1 / fps) {
      this.tl.time(t, false); const n = M(); let v = 0;
      if (m) for (const [px, py] of pts) { const dx = px - W / 2, dy = py - H / 2, d = m[0] ** 2 + m[1] ** 2, wx = (dx * m[0] + dy * m[1]) / d + m[2], wy = (-dx * m[1] + dy * m[0]) / d + m[3], qx = (wx - n[2]) * n[0] - (wy - n[3]) * n[1], qy = (wx - n[2]) * n[1] + (wy - n[3]) * n[0]; v = Math.max(v, Math.hypot(qx - dx, qy - dy)); }
      if (v > limit && v < W * 0.9) { const a = this.start + t - 1.5 / fps, b = this.start + t + 1.5 / fps, l = out.at(-1); if (l && a <= l[1] + 2 / fps) l[1] = b; else out.push([a, b]); }      // a jump of a whole frame is a cut, not a move
      m = n;
    }
    return out;
  }
  /** Register a sound. name is a file in audio/sfx or a synth preset; t is scene-local. */
  sfx(name, t, { gain = 0, pan = 0, rate = 1 } = {}) { this.sfxEvents.push({ name, t: +(this.start + this.at(t)).toFixed(3), gain, pan, rate, scene: this.id }); return this; }

  /** Start a music bed (a folder in audio/music). opts: gain (dB), fade, section 'A', hit ['B', 'spoken phrase'] (section B
   *  lands exactly on that phrase), stems {drums: 0}. It plays until the next music() or musicStop(). */
  music(bed, t = 0, { gain = -13, fade = 0.8, section, hit, stems } = {}) {
    this.musicEvents.push({ op: 'play', bed, t: +(this.start + this.at(t)).toFixed(3), gain, fade, section, hit: hit && [hit[0], +(this.start + this.on(hit[1])).toFixed(3)], stems }); return this;
  }
  musicStop(t, { fade = 0.5 } = {}) { this.musicEvents.push({ op: 'stop', t: +(this.start + this.at(t)).toFixed(3), fade }); return this; }
  musicGain(t, db, dur = 0.6) { this.musicEvents.push({ op: 'gain', t: +(this.start + this.at(t)).toFixed(3), db, dur }); return this; }
  /** Bring parts of the bed in or out: s.musicStems('spoken phrase', { drums: 0, bass: 0 }, 0.3) */
  musicStems(t, levels, dur = 0.5) { this.musicEvents.push({ op: 'stems', t: +(this.start + this.at(t)).toFixed(3), levels, dur }); return this; }

  // ---------------------------------------------------------------- engine
  async mount() {
    if (this.mounted) return;
    this.mounted = true; this.rand = mulberry(hash(this.ep.slug + ':' + this.id));      // the same dice every time: a scene that is opened again looks as it did before
    const r = this.root = document.createElement('section');
    r.className = 'scene'; r.dataset.scene = this.id;
    this.back = r.appendChild(Object.assign(document.createElement('div'), { className: 'back' }));
    this.world = r.appendChild(Object.assign(document.createElement('div'), { className: 'world' }));
    this.hud = r.appendChild(Object.assign(document.createElement('div'), { className: 'hud' }));
    this.ep.stage.appendChild(r);
    this.cam = { x: this.W / 2, y: this.H / 2, zoom: 1, rot: 0 };
    this.driftV = { z: 1, x: 0, y: 0 };
    this.tl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'out' } });
    // Tweens given selector strings only ever match inside this scene.
    const scoped = {};
    for (const m of ['to', 'from', 'fromTo', 'set']) {
      const raw = this.tl[m].bind(this.tl);
      scoped[m] = (targets, ...rest) => {
        const list = typeof targets === 'string' ? this.$$(targets) : targets;
        if (Array.isArray(list) && !list.length) this.fail(`tween target "${targets}" matches nothing in scene "${this.id}"`);
        const pos = rest.length - 1;
        if (typeof rest[pos] === 'string' && !/^[+\-<>]/.test(rest[pos])) rest[pos] = this.at(rest[pos]);
        if (typeof rest[pos] === 'number' && rest[pos] < 0) rest[pos] = 0;      // before the scene began: at its first frame. (GSAP would move the whole scene later instead, and every picture would miss its word.)
        return raw(list, ...rest);
      };
    }
    Object.assign(this.tl, scoped);
    const realRandom = Math.random; Math.random = this.rand;
    try { await this.fn(this, this.ep); } catch (e) { this.fail(`scene "${this.id}" threw: ${e.stack || e}`); }
    Math.random = realRandom;
    await Promise.all(this.loads);
    for (const f of this.afterFns) try { await f(); } catch (e) { this.fail(`scene "${this.id}" after(): ${e.stack || e}`); }
    const early = this.tl.getChildren(false).find(k => k.startTime() < -1e-3); if (early) this.fail(`something in scene "${this.id}" starts ${(-early.startTime()).toFixed(2)} s before the scene does: that would move the whole scene. Start it at 0`);
    if (this.tl.duration() < this.dur) this.tl.set({}, {}, this.dur + 1);
    this.camMoves = gsap.getTweensOf([this.cam, this.driftV]).map(w => [w.startTime(), w.startTime() + w.duration()]).filter(([p, q]) => q > p);
  }
  /** A scene that is over lets go of everything that it built: its timeline, its page, and whatever a kit or a world has hung on it. As long as one of them
   *  is held, all its canvases stay in memory, and the browser grows by about 100 MB with every scene until the machine kills it. Its errors stay: the check reads them. */
  unmount() {
    if (!this.mounted) return; this.tl.kill(); this.tl.clear(); this.root.remove(); this.mounted = false;
    this.frameFns = []; this.waits = []; this.loads = []; this.sfxEvents = []; this.musicEvents = []; this.blurs = []; this.afterFns = [];
    for (const k of Object.keys(this)) if (!this.own.has(k)) delete this[k];
  }
  apply(tAbs) {
    const t = Math.max(0, tAbs - this.start);
    this.tl.time(t || 1e-6, false);      // GSAP does nothing at 0 while it stands at 0: whatever is set there (hidden until its word) would be seen for the first frame of the scene
    const c = this.cam, d = this.driftV, z = c.zoom * d.z;
    // While the camera moves, three hundredths of a degree more: Chromium then stops snapping lines of text to whole pixels, and a slow push no longer makes them hop.
    const steady = this.camMoves?.some(([p, q]) => t > p && t < q) ? 0.03 : 0;
    put(this.world, 'transform', `translate(${this.W / 2}px,${this.H / 2}px) rotate(${c.rot + steady}deg) scale(${z}) translate(${-(c.x + d.x)}px,${-(c.y + d.y)}px)`);
    this.t = t;
    for (const f of this.frameFns) f(t, tAbs - this.start);
    gsap.ticker.sleep();                 // every seek wakes GSAP's own clock, and that clock then asks the browser for new pictures as fast as it can while the photograph is taken: up to 40% of the work, for nothing
  }
}

/** Write a style only when it changed, so that a still moment leaves no trace and the renderer can reuse the last frame. */
const put = (el, k, v) => { const c = el._put ??= {}; if (c[k] !== v) { c[k] = v; el.style[k] = v; } };

/** Answers "did the picture change since the last call?" by watching the DOM and every canvas. When in doubt it says yes. */
export function watchChanges(root) {
  let drew = true;
  const wrap = (P, names) => { for (const n of names) { const f = P?.prototype?.[n]; if (f) P.prototype[n] = function (...a) { drew = true; return f.apply(this, a); }; } };
  wrap(window.CanvasRenderingContext2D, ['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'drawImage', 'putImageData', 'fillText', 'strokeText']);
  for (const G of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) wrap(G, ['clear', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']);
  const seen = new MutationObserver(() => { drew = true; });      // records delivered outside a seek (loading, mounting) count as a change
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, characterDataOldValue: true });
  const same = r => r.type === 'attributes' ? r.oldValue === r.target.getAttributeNS(r.attributeNamespace, r.attributeName) : r.type === 'characterData' ? r.oldValue === r.target.data
    : r.addedNodes.length === 1 && r.removedNodes.length === 1 && r.addedNodes[0].nodeType === 3 && r.removedNodes[0].nodeType === 3 && r.addedNodes[0].data === r.removedNodes[0].data;
  return () => { const rec = seen.takeRecords(), yes = drew || !!root.querySelector('video') || rec.some(r => !same(r)); drew = false; return yes; };
}

/** A computer voice is named on screen in the first ten seconds, in every film and clip, without anybody having to remember it
 *  (docs/research-2026-12/15, section 5.2). A person's own recording gets no label. def.voiceLabel can move it: {at, dur, x, y, text}. */
function voiceLabel(ep) {
  const v = ep.timing.voice; if (ep.timing.still || !v || !v.engine || (v.engine === 'recorded' && !v.mixed) || ['silent', 'none'].includes(v.engine)) return;      // mixed: a person speaks only some scenes
  const tall = ep.H > ep.W, o = { at: 1, dur: 7.5, y: tall ? 170 : 14, text: v.copy_of ? `Computer copy of ${v.copy_of}'s voice` : ep.timing.scenes.some(s => (s.words || []).some(w => w.who)) ? 'Computer voices' : 'Computer voice', ...ep.def.voiceLabel };
  const el = document.createElement('div'); el.className = 'voice-label'; el.textContent = o.text;
  el.style.cssText = `position:absolute;${o.x === undefined ? 'right:56px' : `left:${o.x}px`};top:${o.y}px;padding:0 16px;height:${tall ? 60 : 46}px;line-height:${tall ? 58 : 44}px;font:600 ${tall ? 36 : 28}px/${tall ? 58 : 44}px var(--f-body);background:#fff;color:#14161a;border:2px solid rgba(20,22,26,.16);border-radius:6px;opacity:0`;
  ep.over.appendChild(el); const prev = ep.overlayFrame;
  ep.overlayFrame = t => { if (prev) prev(t); const p = Math.min(1, Math.max(0, (t - o.at) / 0.3), Math.max(0, (o.at + o.dur - t) / 0.3)), q = String(+p.toFixed(3)); if (el._o !== q) { el._o = q; el.style.opacity = q; } };
}

export class Episode {
  constructor({ slug, def, timing, format }) {
    this.slug = slug; this.def = def; this.timing = timing;
    this.fps = timing.fps || 30; this.duration = timing.duration;
    [this.W, this.H] = FORMATS[format || def.format || '16:9'];
    this.theme = def.theme || 'base';
    this.stage = document.getElementById('stage');
    this.stage.style.width = this.W + 'px'; this.stage.style.height = this.H + 'px'; this.stage.style.setProperty('--w', this.W + 'px'); this.stage.style.setProperty('--h', this.H + 'px');
    this.stage.dataset.theme = this.theme; this.stage.dataset.format = format || def.format || '16:9';
    this.scenes = timing.scenes.map((sp, i) => {
      const fn = def.scenes[sp.id];
      if (!fn) throw new Error(`scenes.js has no scene "${sp.id}" (script order: ${timing.scenes.map(x => x.id).join(', ')})`);
      return new Scene(this, sp, fn, i);
    });
    // transitions: def.transitions = { sceneId: 'push' | {type, dur, ...} } describes the way INTO that scene
    for (const s of this.scenes) {
      const tr = (def.transitions || {})[s.id] ?? (s.index ? def.transition ?? 'cut' : 'cut');
      s.trans = typeof tr === 'string' ? { type: tr } : { ...tr };
      s.trans.dur ??= (TRANSITIONS[s.trans.type] || {}).dur ?? 0;
      if (!TRANSITIONS[s.trans.type]) throw new Error(`unknown transition "${s.trans.type}"`);
    }
    this.fx = document.getElementById('fx');
    this.over = document.getElementById('over');
  }
  window(s) {
    const next = this.scenes[s.index + 1];
    return [s.start - s.trans.dur / 2, s.end + (next ? next.trans.dur / 2 : 1)];
  }
  /** Mount every scene that is visible in [t0, t1]. */
  async prepare(t0, t1) {
    const jobs = [];
    for (const s of this.scenes) {
      const [a, b] = this.window(s);
      if (b >= t0 - 0.05 && a <= t1 + 0.05) jobs.push(s.mount()); else if (s.mounted) s.unmount();
    }
    await Promise.all(jobs);
    if (!this._ov) { this._ov = true; if (this.def.overlay) await this.def.overlay(this); voiceLabel(this); }
  }
  async seek(t) {
    let pair = null;
    clearTemps(this.stage);
    for (const s of this.scenes) {
      const [a, b] = this.window(s);
      const on = t >= a && t < b;
      if (on && !s.mounted) await s.mount();
      if (!s.mounted) continue;
      put(s.root, 'visibility', on ? 'visible' : 'hidden');
      if (!on) continue;
      for (const f of s.waits) await f(Math.max(0, t - s.start), t);
      s.apply(t);
      put(s.root, 'zIndex', s.index);
      if (s.trans.dur && t < s.start + s.trans.dur / 2) pair = [this.scenes[s.index - 1], s];
      else for (const k of ['transform', 'clipPath', 'opacity', 'filter']) put(s.root, k, '');
    }
    this.fx.replaceChildren();
    if (pair) {
      const [out, inn] = pair, p = Math.min(1, Math.max(0, (t - (inn.start - inn.trans.dur / 2)) / inn.trans.dur));
      for (const r of [out, inn]) if (r && r.root) { r.root.style.transform = ''; r.root.style.clipPath = ''; r.root.style.opacity = ''; r.root.style.filter = ''; r.root._put = {}; }
      TRANSITIONS[inn.trans.type].run({ out: out?.root, inn: inn.root, p, W: this.W, H: this.H, fx: this.fx, o: inn.trans, theme: this.theme });
    }
    if (this.overlayFrame) this.overlayFrame(t);
    this.t = t;
  }
  sceneAt(t) { return this.scenes.find(s => t >= s.start && t < s.end) || this.scenes[this.scenes.length - 1]; }
}

export { gsap, SplitText, CustomEase };
