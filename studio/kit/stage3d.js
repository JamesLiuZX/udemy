// A small photo studio for shots with real depth: a pale seamless set, one large softbox, painted props with real bevels and a long lens.
//
//   import { stage3d } from 'kit/stage3d.js';
//   const st = stage3d(s), safe = st.add('safe'), coin = st.add('coin', { text: '1', pos: [2, 0, 1] });
//   st.camera.shot('hero'); st.camera.orbit(5, 0, 8);
//   coin.drop('one coin'); safe.open('the door opens'); st.label(safe.part('door'), 'Ten centimetres of steel', 'steel', { side: 'left' });
//
// One unit is about the height of a table lamp: most props are 1 to 3 units tall. x is right, y is up, z comes towards the viewer, y = 0 is the floor.
// Everything is a function of time: cuts, falls and counts are computed from t, the rest are tweens on s.tl.
//
// WHAT IT COSTS. There is no GPU here: SwiftShader paints on the processor. Per frame at 1920x1080 with one worker, 4 cores shared with other work:
//                                                 processor time      by the clock at a load of 15        at a load of 30
//   a safe, only the camera moves                     0.20 s                  0.37 s                          0.82 s
//   a balance tips while the camera moves             0.26 s                  0.51 s                          0.89 s
//   1,200 people fill the frame, the camera moves     0.86 s                  1.7 s                           3.4 s
//   the door of a safe swings, the camera moves       0.35 s                  0.51 s                          1.3 s
//   nothing moves: the last picture is kept           0.03 s                  0.07 s                          0.11 s
//   (the screenshot of the frame comes on top: 0.1 to 0.35 s. The processor time is that of our own two processes, so it holds on any day.)
// How to keep a shot cheap, the largest effect first:
//   1. Let it stand. Nothing is painted again until a thing, a colour or the camera changes. A camera that creeps through the whole scene pays for every frame;
//      a push of 1.5 s and then a hold pays for 45.
//   2. A crowd that fills the frame costs two to four times a plain shot, and 300 people cost nearly as much as 1,200, because the painted surface counts.
//   3. The cost follows the area: a stage on half the frame, beside the words, costs half.
//   4. Things that move need new shadows: a sixth more for a safe that turns, three quarters more for a door that swings in front of papers.
//   5. quality: 'draft' costs half of 'film' and is meant for timing; 'still' costs 3.5 times as much and is meant for thumbnails.
import * as THREE from 'three';
import { clamp, lerp, svg, noise, ease as easing } from './core.js';
import { View, sweep, dir } from './stage3d/gl.js';
import { rad, canvasTex, put } from './stage3d/geo.js';
import { tone, shade, mix, over, hue, css, contrast } from './stage3d/colour.js';
import { PROPS, KINDS, stackLayout } from './stage3d/props.js';
import { measureUp, metres, PALLET, PERSON, FLOOR } from './stage3d/scale.js';

const V = THREE.Vector3, ID = 'kit-stage3d';
if (!document.getElementById(ID)) await new Promise(ok => {
  const l = Object.assign(document.createElement('link'), { id: ID, rel: 'stylesheet', href: new URL('./kit-stage3d.css', import.meta.url).href, onload: ok, onerror: ok });
  document.head.appendChild(l);
});

const vec = p => (p instanceof V ? p : Array.isArray(p) ? new V(p[0], p[1] ?? 0, p[2] ?? 0) : new V(p.x ?? 0, p.y ?? 0, p.z ?? 0)),
  soft = (p, a, b) => {
    p = clamp(p); a = Math.max(a, 1e-6); b = Math.max(b, 1e-6); const v = 1 / (1 - a / 2 - b / 2);
    return p < a ? v * p * p / (2 * a) : p > 1 - b ? 1 - v * (1 - p) ** 2 / (2 * b) : v * (p - a / 2);
  };

/** Every mesh under an object, but not those of another prop that it is holding. */
const each = (o, f, top = true) => { if (!top && o.prop3d) return; if (o.isMesh) f(o); for (const c of o.children) each(c, f, false); };

// ------------------------------------------------------------------ things that can be moved
/** A prop or one of its named parts. position, rotation (radians) and scale can be tweened on s.tl; every method takes the moment as `at` and returns this. */
class Handle {
  constructor(st, obj) { this.st = st; this.s = st.s; this.obj = obj; this.v = { dim: 0 }; this.arcs = []; }
  get position() { return this.obj.position; } get rotation() { return this.obj.rotation; } get scale() { return this.obj.scale; }
  mats() { const out = []; each(this.obj, o => o.material.pal && out.push(o.material)); return out; }
  hit(name, at, gain = 0) { if (name && this.st.sound && this.quiet !== true) this.s.sfx(name, at, { gain }); }
  /** Slide or carry to [x, y, z]. by: relative. arc: height of the lift on the way. */
  move(to, at, { dur = 0.65, ease = 'move', by = false, arc = 0, sfx = null } = {}) {
    const t = this.s.at(at), p = vec(to), k = by ? a => '+=' + a : a => a; this.s.tl.to(this.position, { x: k(p.x), y: k(p.y), z: k(p.z), duration: dur, ease }, t);
    if (arc) this.arcs.push([t, dur, arc]); this.hit(sfx, t); return this;
  }
  /** Turn by so many degrees: a number turns it on the floor, [x, y, z] turns it about its axes. */
  turn(deg, at, { dur = 0.8, ease = 'inout', sfx = null } = {}) {
    const d = Array.isArray(deg) ? deg : [0, deg, 0], t = this.s.at(at);
    this.s.tl.to(this.rotation, { x: '+=' + rad(d[0]), y: '+=' + rad(d[1]), z: '+=' + rad(d[2]), duration: dur, ease }, t); this.hit(sfx, t); return this;
  }
  size(k, at, { dur = 0.5, ease = 'move' } = {}) { this.s.tl.to(this.scale, { x: k, y: k, z: k, duration: dur, ease }, this.s.at(at)); return this; }
  /** Repaint. The shades that belong to the colour follow. */
  color(c, at, { dur = 0.35 } = {}) {
    const base = tone(c), t = this.s.at(at), wait = (this.prop || this).wait,
      go = () => {
        for (const m of this.mats()) m.tones?.(base).forEach((q, i) => { if (q) this.s.tl.to(m.pal[i], { r: q.r, g: q.g, b: q.b, duration: dur, ease: 'none' }, t); });
      };
    if (wait) wait.push(go); else go(); return this;      // a land is still being fetched when the scene is written
  }
  /** Fade into whatever stands behind: 0 is full paint, 0.8 is a ghost, 1 is gone. Works on a prop and on one of its parts. */
  dim(k = 0.8, at = 0, { dur = 0.35 } = {}) { this.s.tl.to(this.v, { dim: k, duration: dur, ease: 'none' }, this.s.at(at)); return this; }
  /** Put another prop on or in this part, at a point in its own space. */
  hold(prop, at = [0, 0, 0]) { this.obj.add(prop.root); prop.position.copy(vec(at)); return this; }
}

/** What st.add() returns: a Handle with parts, entrances and whatever the prop itself can do. */
class Prop extends Handle {
  constructor(st, name, o) {
    super(st, new THREE.Group()); this.name = name; this.root = this.obj; this.root.prop3d = this; this.rig = new THREE.Group(); this.root.add(this.rig); this.parts = {};
    this.anchors = {}; this.shows = []; this.falls = []; this.slides = []; this.rises = []; this.topples = []; this.updates = []; this.late = [];
    this.quiet = o.sfx === false;
    this.thud = 'thump'; this.blast = [];
    Object.assign(this.v, { grow: 1, open: o.open === true ? 1 : 0, ex: 0 }); if (o.pos) this.position.copy(vec(o.pos));
    if (o.rot !== undefined) { const r = Array.isArray(o.rot) ? o.rot : [0, o.rot, 0]; this.rotation.set(...r.map(rad)); }
    if (o.size && !PROPS[name]?.sized) this.scale.setScalar(o.size);
    st.view.scene.add(this.root);
  }
  // ---- for the builders in stage3d/props.js
  /** Add a mesh. paint: { pal, tones, map, relief, ... }; tones(base) gives the palette for a new main colour. */
  mesh(geometry, { color, tones, ...paint } = {}, parent = this.rig) {
    const base = color !== undefined ? tone(color) : null, f = tones || (c => [c]), g = geometry.geometry ? geometry.geometry() : geometry,
      m = new THREE.Mesh(g, this.st.view.paint({ pal: base ? f(base) : undefined, ...paint }));
    if (base) m.material.tones = f; m.frustumCulled = false; parent.add(m); return m;
  }
  /** A drawing laid on a surface, w by h units, facing up by default. draw(ctx, w, h) works in px, `res` of them per unit. ink: one colour for all of it (cleaner edges, can be repainted). */
  decal(w, h, draw, { pos = [0, 0, 0], rot = [0, 0, 0], res = Math.min(2048 / Math.max(w, h), 480), parent = this.rig, finish = 1, ink, tex } = {}) {
    const g = new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2); put(g, { pos, rot }); const n = g.attributes.position.count, c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) c.set(ink ? [0, 0, 0, finish * 2] : [1, 1, 1, finish * 2 + 1], i * 4); g.setAttribute('aCol', new THREE.BufferAttribute(c, 4));
    const map = tex || canvasTex(Math.round(w * res), Math.round(h * res), draw, { premul: true }),
      m = new THREE.Mesh(g, this.st.view.paint({ map, decal: true, mask: !!ink, premul: !ink, pal: ink ? [tone(ink)] : undefined }));
    m.frustumCulled = false; m.layers.set(1); m.renderOrder = 2; parent.add(m); return m;
  }
  group(name, pos = [0, 0, 0], parent = this.rig) { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); if (name) this.define(name, g); return g; }
  define(name, obj) { return this.parts[name] = Object.assign(new Handle(this.st, obj), { prop: this }); }
  anchor(name, pos, parent = this.rig) { const o = new THREE.Object3D(); o.position.set(...pos); parent.add(o); this.anchors[name] = o; return o; }
  // ---- for scenes
  /** A named part (door, lid, 0, 1, ...) with the same methods as the prop, or a named point (slot, top, ...). */
  part(name) {
    const p = this.parts[name] || this.anchors[name];
    if (!p) this.s.fail(`stage3d: ${this.name} has no part "${name}". It has: ${[...Object.keys(this.parts), ...Object.keys(this.anchors)].join(', ') || 'none'}`);
    return p || this;
  }
  /** Visible from this moment. Anything that has an entrance is hidden until then; a thing that leaves with hide() may come back with show() or any other entrance. */
  show(at, { dur = 0.3 } = {}) {
    const t = this.s.at(at); this.shows.push([t, 1, dur]);
    if (dur) this.s.tl.fromTo(this.v, { dim: 1 }, { dim: 0, duration: dur, ease: 'none', immediateRender: false }, t); return this;
  }
  hide(at, { dur = 0.25 } = {}) {
    const t = this.s.at(at); if (dur) this.s.tl.to(this.v, { dim: 1, duration: dur, ease: 'none' }, t); this.shows.push([t + dur, 0]); return this;
  }
  /** Fall in from above the frame and land on the word, with one small hop. from: height in units. */
  drop(at, { from, dur = 0.5, hop = 0.035, sfx = this.thud, gain = 0 } = {}) {
    const t1 = Math.max(dur, this.s.at(at)); this.shows.push([t1 - dur, 1]); this.falls.push({ t0: t1 - dur, t1, dur, from, hop }); this.hit(sfx, t1, gain); return this;
  }
  /** Slide in along the floor from the edge of the frame: left, right, front, back or [x, y, z]. */
  slide(at, { from = 'left', dur = 0.75, ease = 'enter', sfx = 'slide', gain = -6 } = {}) {
    const t = this.s.at(at); this.shows.push([t, 1]); this.slides.push({ t, dur, from, ease }); this.hit(sfx, t, gain); return this;
  }
  /** Grow out of the floor. */
  rise(at, { dur = 0.6, ease = 'enter', sfx = null } = {}) {
    const t = this.s.at(at); this.shows.push([t, 1]); this.rises.push([t, dur, ease]); this.hit(sfx, t); return this;
  }
  /** Fall over: degrees to the right (negative: left), or towards the viewer with axis: 'x'. */
  tip(deg = 90, at, { dur = 0.8, axis = 'z', sfx = this.thud } = {}) {
    const t = this.s.at(at); this.topples.push({ t, dur, deg, axis }); this.hit(sfx, t + dur); return this;
  }
  open(at, { dur = 1, to = 1, ease = 'inout', sfx = this.openSound } = {}) {
    const t = this.s.at(at); this.s.tl.to(this.v, { open: to, duration: dur, ease }, t); this.hit(sfx, t); return this;
  }
  close(at, { dur = 0.8, ease = 'inout', sfx = this.closeSound } = {}) {
    const t = this.s.at(at); this.s.tl.to(this.v, { open: 0, duration: dur, ease }, t); this.hit(sfx, t + dur * 0.92); return this;
  }
  /** Lift the layers apart. gap: units between neighbours. to: 0 puts them back. */
  explode(at, { gap = this.gap ?? 0.6, dur = 0.8, ease = 'move', to = 1, sfx = 'slide' } = {}) {
    const t = this.s.at(at); this.s.tl.to(this.v, { ex: to * gap, duration: dur, ease }, t); this.hit(sfx, t, -4); return this;
  }

  /** Comings and goings in order of time: [when, 1 or 0, seconds of fade]. */
  get turns() { return [...this.shows].sort((p, q) => p[0] - q[0]); }
  visibleAt(t) { const A = this.turns; let on = !A[0]?.[1]; for (const [a, v] of A) if (t >= a - 1e-4) on = !!v; return on; }
  /** Put everything where it is at time t. rest: ignore entrances (the camera frames things where they will stand). */
  apply(t, rest = false) {
    const v = this.v, r = this.rig; this.root.visible = rest || (this.visibleAt(t) && v.dim < 0.995); let y = 0; r.position.set(0, 0, 0); r.rotation.set(0, 0, 0);
    for (const [a, d, h] of this.arcs) { const p = (t - a) / d; if (p > 0 && p < 1) y += 4 * h * p * (1 - p); }
    if (!rest) {
      for (const f of this.falls) if (t >= f.t0 && t < f.t1 + 0.24) {
        const q = (t - f.t1) / 0.24; y += t < f.t1 ? (f.from ?? 3) * (1 - ((t - f.t0) / f.dur) ** 2) : 4 * f.hop * Math.min(2, this.tall || 1) * q * (1 - q);
      }
      for (const q of this.slides) if (t >= q.t && t < q.t + q.dur && q.vec) r.position.addScaledVector(q.vec, 1 - easing(q.ease)((t - q.t) / q.dur));
    }
    let g = v.grow; for (const [a, d, e] of this.rises) if (t >= a) g = easing(e)(clamp((t - a) / d));
    r.position.y += y; r.scale.set(1, Math.max(1e-3, rest ? 1 : g), 1);
    for (const q of this.topples) if (t > q.t) {
      const p = (t - q.t) / q.dur, b = (p - 1) / 0.32, a = rad(q.deg) * (p < 1 ? p * p : 1 - (b < 1 ? 0.10 * b * (1 - b) : 0)), B = this.foot(),
        P = q.axis === 'z' ? new V(q.deg > 0 ? B.max.x : B.min.x, 0, 0) : new V(0, 0, q.deg > 0 ? B.max.z : B.min.z);
      r.rotation[q.axis] += q.axis === 'z' ? -a : a; r.position.add(P.clone().sub(P.clone().applyEuler(r.rotation)));
    }
    this.blast.forEach(([o, home, i]) => o.position.y = home + v.ex * i); for (const f of this.updates) f(t, rest);
    const paint = (m, d) => { m.uniforms.uDim.value = d; m.visible = rest || d < 0.995; };      // a part that has faded out is gone, with its shadow
    for (const m of this.all ||= this.mats()) paint(m, v.dim);
    for (const p of Object.values(this.parts)) if (p.v?.dim > v.dim) for (const m of p.all ||= p.mats()) paint(m, p.v.dim);
  }
  /** Its own box, standing still at the origin. */
  foot() {
    if (this._foot) return this._foot; const b = this._foot = new THREE.Box3(), q = new THREE.Box3(), R = this.rig.rotation.clone(), P = this.rig.position.clone();
    this.rig.rotation.set(0, 0, 0); this.rig.position.set(0, 0, 0); this.root.updateMatrixWorld(true); const inv = this.root.matrixWorld.clone().invert();
    each(this.rig, o => {
      if (o.material.transparent) return; o.geometry.boundingBox || o.geometry.computeBoundingBox();
      b.union(q.copy(o.isInstancedMesh ? o.box : o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)));
    });
    this.rig.rotation.copy(R); this.rig.position.copy(P); return b;
  }
}

// ------------------------------------------------------------------ many of one thing
/** The boxes of the things in a crowd as one plain mesh, the outermost first (`far` corners): for the camera, and for labels that point at the edge of a pile. */
const boxes = (home, b, most = 1200) => {
  const n = home.length, mid = b.getCenter(new V()), at = home.map(h => mid.clone().applyMatrix4(h)), out = new Set();
  for (let i = 0; i < 150; i++) {
    const y = 1 - (i + 0.5) / 75, a = i * 2.399963, r = Math.sqrt(1 - y * y), d = new V(r * Math.cos(a), y, r * Math.sin(a)); let best = -1e9, k = 0;
    for (let j = 0; j < n; j++) { const q = at[j].dot(d); if (q > best) { best = q; k = j; } } out.add(k);
  }
  const far = out.size * 8; for (let i = 0, k = Math.max(1, Math.ceil(n / most)); i < n; i += k) out.add(i);
  const P = [], I = [], p = new V();
  for (const i of out) {
    const o = P.length / 3;
    for (let c = 0; c < 8; c++) P.push(...p.set(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z).applyMatrix4(home[i]).toArray());
    for (const q of [0, 1, 3, 0, 3, 2, 4, 5, 7, 4, 7, 6, 0, 1, 5, 0, 5, 4, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 3, 7, 1, 7, 5]) I.push(o + q);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.far = far; return g;
};
/** st.instances(kind, n, layout, options): thousands of people, coins, notes or boxes, drawn in one go. */
class Crowd extends Prop {
  constructor(st, kind, n, layout, o) {
    super(st, kind + 's', o); const make = KINDS[kind];
    if (!make) { this.s.fail(`stage3d: no instances of "${kind}". There are: ${Object.keys(KINDS).join(', ')}`); return; }
    n = Math.max(0, Math.round(n) || 0); const cap = Math.max(1, n); this.n = n; this.count = null; this.heap = layout === 'stack'; this.how = o.how || make.how || 'drop'; this.fallH = o.from ?? 0.7; this.thud = make.sound || 'tick';
    const { geometry, low, size, color, tones, paint } = make({ ...o, n }), place = typeof layout === 'function' ? layout : (LAYOUTS[layout] || LAYOUTS.grid)(cap, size, o);
    this.at = Array.from({ length: cap }, (_, i) => { const p = place(i, cap, k => noise(i, k)); return Array.isArray(p) ? { pos: p } : p; });
    const mat = st.view.paint({ pal: tones ? tones(tone(o.color || color)) : [tone(o.color || color)], ...paint }); mat.tones = tones || (c => [c]);
    const m = this.im = new THREE.InstancedMesh(geometry, mat, cap); m.low = low; m.crowd = true; if (n > 60) m.fine = () => make({ ...o, n: 61 }).geometry;
    m.frustumCulled = false;
    this.rig.add(m);
    this.home = this.at.map((p, i) => new THREE.Matrix4().compose(vec(p.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot || [0, 0, 0]).map(rad))), new V().setScalar(p.scale ?? 1)));
    geometry.boundingBox || geometry.computeBoundingBox(); const b = m.box = new THREE.Box3(), q = new THREE.Box3();
    for (const h of this.home) b.union(q.copy(geometry.boundingBox).applyMatrix4(h)); m.hull = boxes(this.home, geometry.boundingBox); this.events = []; this.tints = [];
    this.base = mat.pal[0]; this.lastK = null;
    this.updates.push(t => this.lay(t));
    if (o.tint || o.colors) {
      const each = this.at.map((_, i) => tone(o.colors ? o.colors[Math.floor(noise(i, 3.1) * o.colors.length)] : o.color || color)); each.forEach((c, i) => m.setColorAt(i, c)); if (o.colors) this.own = each;
    }
  }
  /** Bring the number on the set to k by this moment, one after another. The first call hides whatever is not there yet. */
  fill(k, at, { dur = 1.2, sfx = this.thud, gain = -6 } = {}) {
    const t = this.s.at(at), a = this.count ?? 0; k = clamp(Math.round(k), 0, this.n); this.events.push({ t, dur, a, b: k }); this.count = k;
    if (sfx && k !== a && this.st.sound && !this.quiet) for (let i = 0, m = Math.min(6, Math.abs(k - a)); i < m; i++) this.s.sfx(sfx, t + 0.12 + dur * i / m, { gain: gain - i });
    return this;
  }
  /** Recolour the first k (or [from, to]) of them. */
  tint(k, color, at, { dur = 0.4, each = 0 } = {}) {
    const [a, b] = Array.isArray(k) ? k : [0, k]; this.tints.push({ a, b, c: tone(color), t: this.s.at(at), dur, each }); return this;
  }
  lay(t) {
    const M = this.im, n = this.n, E = this.events, f = 0.3, X = Crowd.X ||= new THREE.Matrix4(), S = Crowd.S ||= new THREE.Matrix4(); let busy = '', last = -1;
    for (const e of E) busy += t < e.t - f ? 0 : t > e.t + e.dur + f ? 2 : t.toFixed(4); if (busy !== this.busy) {
      this.busy = busy; let vis = 0; for (let i = 0; i < n; i++) {
        let q = E.length ? 0 : 1;
        for (const e of E) {
          if (e.b > e.a ? i >= e.a && i < e.b : i >= e.b && i < e.a) {
            const up = e.b > e.a, m = Math.abs(e.b - e.a), k = up ? i - e.a : e.a - 1 - i, L = e.t + 0.12 + e.dur * k / m;
            q = up ? clamp((t - L) / f + 1) : 1 - clamp((t - L) / f + 1); if (t < L - f) q = up ? 0 : 1; if (up ? q < 1 : q > 0) { if (up || q < 1) break; }
          }
        }
        if (q <= 0) { X.makeScale(0, 0, 0); } else {
          X.copy(this.home[i]);
          if (q < 1) {
            if (this.how === 'pop') {
              const z = Math.max(0.001, easing('snap')(q)); X.multiply(S.makeScale(lerp(0.6, 1, z), z, lerp(0.6, 1, z)));
            } else { X.multiply(S.makeScale(Math.min(1, q * 3), Math.min(1, q * 3), Math.min(1, q * 3))); X.elements[13] += this.fallH * (1 - q * q); }
          }
          last = i; vis++;
        }
        M.setMatrixAt(i, X);
      } M.count = last + 1; M.visible = vis > 0; M.instanceMatrix.needsUpdate = true; }
    if (this.tints.length) {
      const key = this.tints.map(q => clamp((t - q.t) / (q.dur + q.each * (q.b - q.a))).toFixed(4)).join() + this.base.getHexString();
      if (key !== this.tinted) {
        this.tinted = key; const c = new THREE.Color();
        for (let i = 0; i < n; i++) {
          c.copy(this.own ? this.own[i] : this.base); for (const q of this.tints) if (i >= q.a && i < q.b) c.lerp(q.c, clamp((t - q.t - q.each * (i - q.a)) / q.dur)); M.setColorAt(i, c);
        }
        M.instanceColor.needsUpdate = true; if (!M.material.defines.TINTED) { M.material.defines.TINTED = ''; M.material.needsUpdate = true; }
      }
    }
  }
  /** A point just above number i, for a label or the camera. */
  one(i = 0, { up = 0.06 } = {}) {
    const b = this.im.geometry.boundingBox, o = new THREE.Object3D();
    o.position.set((b.min.x + b.max.x) / 2, b.max.y + up, (b.min.z + b.max.z) / 2).applyMatrix4(this.home[i]); this.rig.add(o); return o;
  }
  /** The height of the pile when it holds k of them. */
  top(k = this.n) {
    let y = 0; const q = new THREE.Box3(); for (let i = 0; i < k; i++) y = Math.max(y, q.copy(this.im.geometry.boundingBox).applyMatrix4(this.home[i]).max.y); return y;
  }
}
/** Columns for n things: near the wanted shape, and with a full last row where that is possible. */
const columns = (n, k) => {
  const c = Math.max(1, Math.sqrt(n * k)); let best = 1, q = 1e9;
  for (let i = Math.max(1, Math.floor(c * 0.7)); i <= Math.min(n, Math.ceil(c * 1.45)); i++) {
    const v = (n % i ? 0.6 : 0) + Math.abs(Math.log(i / c)); if (v < q) { q = v; best = i; }
  }
  return best;
};
/** Where instance i stands. Each takes (n, size of one, options) and gives i => [x, y, z] or { pos, rot, scale }. crowd: number 0 is in the middle, hole: r keeps a clearing there for somebody. */
const LAYOUTS = {
  grid: (n, [w, , d], { cols = columns(n, 1.5), gap = 0.35 }) => {
    const X = w * (1 + gap), Z = d * (1 + gap), rows = Math.ceil(n / cols);
    return i => [(i % cols - (cols - 1) / 2) * X, 0, ((rows - 1) / 2 - Math.floor(i / cols)) * -Z];
  },
  crowd: (n, [w, , d], { cols = columns(n, 1.7), gap = 0.42, hole = 0 }) => {
    const X = w * (1 + gap), Z = d * (1 + gap * 0.8), N = n + (hole ? Math.ceil(4 * hole * hole / X / Z) + 4 : 0), rows = Math.ceil(N / cols),
      P = Array.from({ length: N }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        return [(c - (cols - 1) / 2 + (r % 2 ? 0.25 : -0.25) + (noise(i, 1) - 0.5) * 0.34) * X, 0, (r - (rows - 1) / 2 + (noise(i, 2) - 0.5) * 0.34) * Z];
      }).filter(p => Math.hypot(p[0], p[2]) >= hole).sort((a, b) => Math.hypot(a[0], a[2] * 1.3) - Math.hypot(b[0], b[2] * 1.3));
    return i => ({ pos: P[i], rot: [0, (noise(i, 3) - 0.5) * 50, 0], scale: 0.93 + 0.14 * noise(i, 4) });
  },
  stack: (n, [w, h], { cols = 1, gap = 0.5, wob = 0.02, twist = 5, per = Math.ceil(n / cols) }) => i => {
    const c = Math.floor(i / per), k = i % per;
    return { pos: [(c - (cols - 1) / 2) * w * (1 + gap) + (noise(i, 1) - 0.5) * wob, k * h, (noise(i, 2) - 0.5) * wob], rot: [0, (noise(i, 3) - 0.5) * twist, 0] };
  },
  pile: (n, [w, h], { radius = w * Math.cbrt(n) * 0.52, height = radius * 0.62 }) => {
    const P = Array.from({ length: n }, (_, i) => {
      const r = radius * Math.sqrt((i + 0.5) / n) * (0.9 + 0.2 * noise(i, 1)), a = i * 2.399963, H = height * Math.max(0, 1 - (r / radius) ** 1.7),
        y = H * (0.55 + 0.45 * Math.sqrt(noise(i, 2))), sl = Math.atan2(height * 1.7 * (r / radius) ** 0.7, radius) * 57.3;
      return { pos: [r * Math.cos(a), Math.max(0, y - h * 0.5), r * Math.sin(a)], rot: [Math.sin(a) * sl * 0.8 + (noise(i, 4) - 0.5) * 34, noise(i, 5) * 360, -Math.cos(a) * sl * 0.8 + (noise(i, 6) - 0.5) * 34] };
    }).sort((a, b) => a.pos[1] - b.pos[1]);
    return i => { const p = P[i]; return p.pos[1] < h * 0.6 ? { pos: [p.pos[0], 0, p.pos[2]], rot: [0, p.rot[1], 0] } : p; };
  },
  ring: (n, [w], { radius = w * n * 0.24 }) => i => {
    const a = Math.PI * 2 * i / n; return { pos: [Math.sin(a) * radius, 0, Math.cos(a) * radius], rot: [0, a * 57.2958 + 180, 0] };
  },
  line: (n, [w], { gap = 0.4 }) => i => [(i - (n - 1) / 2) * w * (1 + gap), 0, 0],
};

// ------------------------------------------------------------------ the camera
/** az: degrees to the right of the front. el: degrees above the floor. pad: free room around the subject as a share of the region (negative crops in). */
export const SHOTS = {
  hero: { az: 30, el: 24, pad: 0.05 }, wide: { az: 32, el: 27, pad: 0.18 }, front: { az: 0, el: 9, pad: 0.06 }, low: { az: 26, el: 6, pad: 0.05 }, high: { az: 38, el: 48, pad: 0.05 }, top: { az: 0, el: 89.5, pad: 0.06 }, close: { az: 24, el: 17, pad: -0.08 }, left: { az: -34, el: 22, pad: 0.05 }, side: { az: 78, el: 12, pad: 0.06 }, sprite: { az: 30, el: 28, pad: 0.05, fov: 14 },
};
class Camera {
  constructor(st) { this.st = st; this.s = st.s; this.ops = []; this.turns = []; this.nudge = { az: 0, el: 0, zoom: 1 }; this.done = []; }
  /** Frame something. at 0 sets the opening frame; later it is a hard cut unless dur is given. on: props, parts or points (everything if left out).
   *  region: where in the stage it should sit: 'left', 'right', 'top', 'bottom' or { x, y, w, h }. az, el, pad, fov override the preset.
   *  Without a region the camera steps back until the labels and measures of the shot have their room (room: false: stay close). */
  shot(name = 'hero', at = 0, { dur = 0, on, region, ease = 'camera', ...over } = {}) {
    if (!SHOTS[name]) this.s.fail(`stage3d: no shot "${name}". There are: ${Object.keys(SHOTS).join(', ')}`);
    this.ops.push({ kind: 'shot', t: this.s.at(at), dur, on, region, ease, preset: { ...(SHOTS[name] || SHOTS.hero), ...over } }); return this.redo();
  }
  /** Travel around the subject. 3 to 8 degrees over 5 to 8 seconds is plenty. Goes on across cuts. */
  orbit(deg = 5, at = 0, dur, { el = 0 } = {}) { const t = this.s.at(at); this.turns.push({ t, dur: dur ?? this.s.dur - t + 0.5, deg, el }); return this.redo(); }
  /** Distance times k: 0.7 comes closer, 1.4 pulls back. */
  dolly(k, at, dur = 1.2, { ease = 'camera' } = {}) { this.ops.push({ kind: 'dolly', t: this.s.at(at), dur, k, ease }); return this.redo(); }
  /** Put a prop, a part or a point in the middle without coming closer. */
  lookAt(target, at, dur = 1.2, { ease = 'camera' } = {}) { this.ops.push({ kind: 'look', t: this.s.at(at), dur, on: target, ease }); return this.redo(); }
  /** Raw numbers, like s.camTo: { az, el, dist, x, y, z, fov }. */
  to(o, at = 0, dur = 1.2, ease = 'camera') { this.ops.push({ kind: 'to', t: this.s.at(at), dur, o, ease }); return this.redo(); }
  set(o) { return this.to(o, 0, 0); }
  redo() { if (this.st.ready) this.resolve(); return this; }

  state(t, skip = this.done.length) {
    const c = { ...this.first };
    for (let i = 0; i < skip; i++) {
      const o = this.done[i]; if (t < o.t) break; const p = o.dur ? easing(o.ease)(clamp((t - o.t) / o.dur)) : 1;
      for (const k in o.to) c[k] = lerp(o.from[k], o.to[k], p);
    }
    return c;
  }
  /** Whether the framing at this moment was given by hand (region, or room: false), so that the camera may not step back for words. */
  byHand(t) { const o = this.ops.filter(o => o.kind === 'shot' && o.t <= t + 1e-6).pop(); return !!o && !!(o.region || o.preset.room === false); }
  cut(t) { let q = -1; for (const o of this.ops) if (o.kind === 'shot' && !o.dur && o.t > 0 && o.t <= t + 1e-6) q = Math.max(q, o.t); return q; }
  spin(t) {
    const c = this.cut(t); let a = 0, e = 0;
    for (const o of this.turns) {
      const E = this.s.dur, r = 0.7 / o.dur, S = x => soft((x - o.t) / o.dur, o.t <= 0.05 ? 0 : Math.min(0.4, r), o.t + o.dur >= E ? 0 : Math.min(0.4, r)),
        k = S(t) - S(Math.max(o.t, c));
      if (t > o.t) { a += o.deg * k; e += o.el * k; }
    }
    return [a, e];
  }
  /** Work out every framing in order of time, with things standing where they stand at that moment. */
  resolve() {
    const { st, s } = this; this.ops.sort((a, b) => a.t - b.t);
    if (!this.ops.some(o => o.t <= 0.05)) this.ops.unshift({ kind: 'shot', t: 0, dur: 0, ease: 'none', preset: SHOTS.hero });
    this.first = { az: 30, el: 24, ld: Math.log(12), x: 0, y: 1, z: 0, fov: st.fov, sx: 0, sy: 0 }; this.done = [];
    this.ops.forEach((o, i) => {
      const from = this.state(o.t), [sa, se] = this.spin(o.t), next = this.ops.slice(i + 1).find(q => q.t > o.t + 0.01)?.t ?? s.dur; let to = {};
      if (o.kind === 'to') {
        for (const k in o.o) if (k === 'dist') to.ld = Math.log(o.o.dist); else if (k === 'az') to.az = o.o.az - (o.dur ? sa : 0); else to[k] = o.o[k];
      }
      else if (o.kind === 'dolly') to.ld = from.ld + Math.log(o.k);
      else {
        const t0 = Math.min(o.t + o.dur, s.dur), times = o.kind === 'look' ? [t0] : [t0, lerp(t0, next, 0.34), lerp(t0, next, 0.67), Math.max(t0, next - 0.03)],
          pts = times.flatMap(t => { st.seek(t, true); return st.points(o.on, t); });
        if (!pts.length) pts.push(new V(-1, 0, 0), new V(1, 1.5, 0));
        if (o.kind === 'look') { const b = new THREE.Box3().setFromPoints(pts), c = b.getCenter(new V()); to = { x: c.x, y: c.y, z: c.z }; }
        else {
          const p = o.preset, az = p.az - (o.dur ? sa : 0), fov = p.fov ?? st.fov, [ea, ee] = this.spin(Math.max(t0, lerp(t0, next, 0.5)));
          const B = st.region(o.region), M = { left: 0, right: 0, top: 0, bottom: 0 }; let R = B;
          for (let k = 0; k < 10; k++) {      // step back and aside until the words of this shot fit beside their things
            to = { az, el: p.el, fov, ...this.frameUp(pts, az + ea, p.el + ee, fov, R, p.pad) }; if (o.region || o.preset.room === false || !st.claims.length) break;
            const q = st.lack(t0, next, t => this.stand({ ...from, ...to }, ...this.spin(t))); let go = 0;
            for (const side in M) { const v = Math.max(0, M[side] + q[side] * (q[side] < 0 ? 0.7 : 1)); go = Math.max(go, Math.abs(v - M[side])); M[side] = v; }
            if (go < 3) break;
            const W = B.w - M.left - M.right, H = B.h - M.top - M.bottom, w = Math.max(st.w * 0.22, W), h = Math.max(st.h * 0.28, H);
            R = { x: B.x + M.left + (W - w) / 2, y: B.y + M.top + (H - h) / 2, w, h };
          }
        }
      }
      const F = {}; for (const k in to) F[k] = from[k]; this.done.push({ ...o, from: F, to }); if (o.t <= 0.05 && !o.dur) { Object.assign(this.first, to); }
    }); return this;
  }
  /** Distance, target and lens shift that make these points fill the region. */
  frameUp(P, az, el, fov, R, pad) {
    const f = dir(az, el), r = new V(0, 1, 0).cross(f).normalize(), u = f.clone().cross(r), K = this.st.h / 2 / Math.tan(rad(fov) / 2),
      T = new THREE.Box3().setFromPoints(P).getCenter(new V()), q = P.map(p => [p.dot(r), p.dot(u), p.dot(f)]), c = [T.dot(r), T.dot(u), T.dot(f)],
      room = 1 - 2 * Math.min(0.42, pad), W = R.w * room, H = R.h * room;
    let far = -1e9; for (const p of q) far = Math.max(far, p[2] - c[2]); let d = Math.max(4, far * 3 + 20);
    for (let i = 0; i < 40; i++) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of q) {
        const z = Math.max(0.05, d - (p[2] - c[2])), x = (p[0] - c[0]) / z * K, y = (p[1] - c[1]) / z * K; x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      c[0] += (x0 + x1) / 2 / K * d; c[1] += (y0 + y1) / 2 / K * d; d = Math.max(far + 0.4, d * Math.pow(Math.max((x1 - x0) / W, (y1 - y0) / H, 1e-3), 0.85));
    }
    const at = new V().addScaledVector(r, c[0]).addScaledVector(u, c[1]).addScaledVector(f, c[2]);
    return { x: at.x, y: at.y, z: at.z, ld: Math.log(d), sx: R.x + R.w / 2 - this.st.w / 2, sy: R.y + R.h / 2 - this.st.h / 2 };
  }
  aim(t) { this.stand(this.state(t), ...this.spin(t)); }
  stand(c, a, e) {
    const n = this.nudge, cam = this.st.view.cam, T = new V(c.x, c.y, c.z), el = clamp(c.el + e + n.el, -20, 89.9);
    cam.fov = c.fov; cam.aspect = this.st.w / this.st.h; cam.position.copy(dir(c.az + a + n.az, el)).multiplyScalar(Math.exp(c.ld) / n.zoom).add(T); cam.up.set(0, 1, 0);
    cam.lookAt(T); cam.near = 0.1; cam.far = 100; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -2 * c.sx / this.st.w;
    cam.projectionMatrix.elements[9] = 2 * c.sy / this.st.h; cam.updateMatrixWorld();
  }
}

/** Do these words lie on the thing with this outline? */
const lies = (S, x, y, w, h) => !(x > S.x1 || x + w < S.x0 || y > S.y1 || y + h < S.y0) && [0.03, 0.27, 0.5, 0.73, 0.97].some(u => [0.2, 0.5, 0.8].some(v => S.has(x + u * w, y + v * h)));

// ------------------------------------------------------------------ the stage
/** stage3d(s, {
 *    x: 0, y: 0, w: s.W, h: s.H,     the part of the frame it fills, in world px
 *    bg: 'bg',                       colour of the set: a theme token, a literal, or 'transparent' to cast shadows on whatever lies behind
 *    fov: 24,                        lens, 20 to 28 looks like a product shot
 *    quality: 'film',                'draft' for timing (half the cost), 'still' for thumbnails (3.5 times the cost)
 *    unit: 1,                        size of a typical prop in world units, if you work in metres or kilometres
 *    light: { az: -28, el: 50, key: 0.62, soft: 0.3 },   where the softbox hangs (0 = above the viewer, negative = left), how strong, how large
 *    layer: 'world', sfx: true }) */
export class Stage {
  constructor(s, { x = 0, y = 0, w = s.W - x, h = s.H - y, bg = 'bg', fov = 24, quality = 'film', light = {}, unit = 1, layer = 'world', sfx = true } = {}) {
    sweep(); const clear = bg === 'transparent', full = x <= 0 && y <= 0 && x + w >= s.W && y + h >= s.H, k = Math.min(2, window.devicePixelRatio || 1);
    Object.assign(this, {
      s, x, y, w, h, fov, unit, sound: sfx, own: !clear && !full && bg !== 'bg', props: [], overlays: [], claims: [], rulers: [], tags: [], pins: [], ready: false
    });
    const el = this.el = s.html('<div class="s3d"><canvas></canvas></div>', s[layer]);
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', background: clear ? 'none' : bg === 'bg' ? 'var(--bg)' : css(bg) });
    this.canvas = el.firstChild;
    if (!clear && bg !== 'bg') {      // words on a coloured set stay readable
      const c = css(bg), dark = contrast('ink-2', bg) < 4.5, q = { '--bg': c, ...(dark && { '--ink': over(bg), '--ink-2': css(mix(over(bg), bg, 0.12)) }) };
      for (const k in q) el.style.setProperty(k, q[k]);
    }
    this.canvas.width = Math.round(w * k); this.canvas.height = Math.round(h * k); this.ctx = this.canvas.getContext('2d');
    this.view = new View({
      w, h, ratio: k, quality, page: tone(clear ? 'bg' : bg), light,
      fade: this.own || full ? undefined : [x > 0, y + h < s.H, x + w < s.W, y > 0].map(q => (q ? clamp(Math.min(w, h) * 0.16, 60, 150) : 0)), alive: () => el.isConnected
    });
    this.view.unit = unit; this.camera = new Camera(this); s.after(() => this.begin());
  }
  /** Put a prop on the set. Options every prop takes: pos [x, y, z], rot (degrees), size (a factor; for land and letters it is their size in units), color, sfx: false. The names and their own options are listed in stage3d/props.js. */
  add(name, o = {}) {
    if (name === 'stack') { const { kind = 'sheet', n = 40, ...q } = o; return this.instances(kind, n, 'stack', { ...stackLayout(kind), ...q }); }
    const p = new Prop(this, name, o), make = PROPS[name];
    if (!make) this.s.fail(`stage3d: no prop "${name}". There are: ${Object.keys(PROPS).join(', ')}, stack`); else make(p, o, this); this.props.push(p); return p;
  }
  /** Thousands of one thing: st.instances('person', 200, 'crowd', { color, cols, gap }).fill(120, 'most of them'). Kinds are in KINDS (stage3d/props.js); layouts: grid, crowd, pile, stack, ring, line or (i, n, rand) => [x, y, z] or { pos, rot, scale }. */
  instances(kind, n, layout = 'grid', o = {}) { const p = new Crowd(this, kind, n, layout, o); this.props.push(p); return p; }
  camTo(o, at, dur, ease) { this.camera.to(o, at, dur, ease); return this; }
  /** Let everything but these fade back, or bring all of it forward again with null. */
  focus(target, at, { k = 0.78, dur = 0.4 } = {}) {
    const keep = [].concat(target || []).map(t => t.prop || t); for (const p of this.props) p.dim(!target || keep.includes(p) ? 0 : k, at, { dur }); return this;
  }

  // ---------------------------------------------------------------- engine
  begin() {
    this.ready = true; const T = this.s.tl.time(); for (const p of this.props) { p.final?.(); for (const f of p.late) f(); }
    for (const p of this.props) p.turns.forEach(([t, on, fade], i, A) => {
      if (on && !fade && i && !A[i - 1][1]) this.s.tl.set(p.v, { dim: 0 }, t);
    });      // it left by fading and comes back in full paint
    this.seek(0, true);
    for (const p of this.props) { const b = new THREE.Box3(), pts = this.points(p); if (pts.length) b.setFromPoints(pts); p.tall = pts.length ? b.max.y - b.min.y : 1; }
    for (const c of this.claims) c.size(); this.camera.resolve(); for (const f of this.tags) f(); if (this.tags.length) this.camera.resolve();
    if (this.standOff()) this.camera.resolve(); for (const f of this.pins) f();
    for (const p of this.props) for (const q of [...p.falls, ...p.slides]) this.enter(p, q);
    this.plates(); this.s.tl.time(T, false); this.s.onFrame(t => this.frame(t));       // pushed last, so it runs after every tween and every other component
  }
  /** How far away an entrance has to start so that the thing comes from outside the frame. */
  enter(p, q) {
    if (q.t0 !== undefined && q.from !== undefined) return; const t = q.t0 ?? q.t; this.seek(t, true); this.camera.aim(t);
    const P = this.points(p),
      out = (v, k) => {
        let x0 = 1e9, x1 = -1e9, y1 = -1e9, y0 = 1e9;
        for (const a of P) {
          const [x, y] = this.project(a.clone().addScaledVector(v, k)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        return x0 > this.w || x1 < 0 || y1 < 0 || y0 > this.h;
      },
      find = v => { let k = 0.4 * this.unit; while (!out(v, k) && k < 40 * this.unit) k *= 1.12; return k * 1.03; };
    if (q.t0 !== undefined) { q.from = Math.max(this.unit * 0.8, find(new V(0, 1, 0))); return; }
    const e = this.view.cam.matrixWorld.elements, r = new V(e[0], 0, e[2]).normalize(), f = new V(0, 1, 0).cross(r).negate(),
      v = Array.isArray(q.from) ? vec(q.from) : { left: r.clone().negate(), right: r, front: f.clone().negate(), back: f }[q.from] || r.clone().negate();
    q.vec = Array.isArray(q.from) ? v : v.multiplyScalar(find(v));
    const inv = new THREE.Matrix3().setFromMatrix4(p.root.matrixWorld).invert(); q.vec = q.vec.clone().applyMatrix3(inv);
  }
  /** The thing that a point of the set lies on: the smallest one whose box holds it. A crowd is not one thing, a stack is. */
  holder(p, t) {
    let best = null, least = 1e9; for (const k of this.props) {
      if ((k.im && !k.heap) || !k.visibleAt(t) || k.v.dim > 0.9) continue;
      const b = new THREE.Box3().setFromPoints(this.points(k)).expandByScalar(0.12 * this.unit), q = b.getSize(new V());
      if (b.containsPoint(p) && q.x * q.y * q.z < least) { least = q.x * q.y * q.z; best = k; }
    }
    return best;
  }
  /** Words that would lie on the very thing they point at move out until they stand beside it, if that is not far; their line then runs across the thing. */
  standOff() {
    const most = Math.min(420, this.w * 0.24); let any = false;
    for (const L of this.labels || []) {
      const a = L.t0 + 0.4, b = Math.min(L.t1, this.s.dur) - 0.06, d = L.side === 'left' || L.side === 'top' ? -1 : 1; let need = 0;
      for (const t of a < b ? [a, (a + b) / 2, b] : [b]) {
        this.seek(t, true); this.camera.aim(t); this.shapes = new Map(); const P = L.own(t); if (!P) break; L.want(); const S = this.silhouette(P); let e = 0;
        const at = e => [L.at[0] + (L.flat ? d * e : 0), L.at[1] + (L.flat ? 0 : d * e)];
        while (e <= most && lies(S, at(e)[0] - 16, at(e)[1] - 14, L.w + 32, L.h + 28)) e += 10;
        const [x, y] = at(e), { X0, X1, Y0, Y1 } = this.room;
        if (e && e <= most && this.props.some(p => p !== P && p.visibleAt(t) && p.v.dim <= 0.9 && lies(this.silhouette(p), x - 8, y - 6, L.w + 16, L.h + 12))) e = 1e9;      // there it would cover something else
        if (e && this.camera.byHand(t) && (x < X0 - 8 || x + L.w > X1 + 8 || y < Y0 - 8 || y + L.h > Y1 + 8)) e = 1e9;       // no room there and the camera may not step back
        need = Math.max(need, e);
      }
      if (need && need <= most) { L.extra = need + (L.flat ? 14 : 4); any = true; }
    }
    return any;
  }
  /** Words that come to lie on a thing after all get a plain plate behind them, so that they read whatever the thing looks like. */
  plates() {
    const on = (L, t) => {
      this.seek(t); this.camera.aim(t); this.shapes = new Map(); if (L.put) L.put(); else this.spread(t); if (L.away >= 1) return false;
      return this.props.some(p => p.root.visible && p.v.dim <= 0.9 && lies(this.silhouette(p), L.px - 4, L.py - 4, L.w + 8, L.h + 8));
    };
    const all = [...(this.labels || []).filter(L => !L.off), ...this.rulers], free = L => !(L.put ? /plate|bare/ : /plate|bare|s3d-(num|val|cat)/).test(L.el.className), hit = all.filter(L => {
      if (!free(L)) return false; const a = L.t0 + 0.4, b = Math.min(L.t1, this.s.dur) - 0.06; return (a < b ? [a, (a + b) / 2, b] : [b]).some(t => on(L, t));
    });
    for (const L of all) if (free(L) && hit.some(q => q === L || (L.side && q.side === L.side && q.t0 < L.t1 && L.t0 < q.t1))) { L.el.classList.add('plate'); L.size(); }      // neighbours on the same side look alike
  }
  /** Put the set in the state of time t without drawing it. */
  seek(t, rest = false) { this.s.tl.time(t, false); for (const p of this.props) p.apply(t, rest); this.view.scene.updateMatrixWorld(); }
  frame(t) {
    this.camera.aim(t); for (const p of this.props) p.apply(t); this.view.scene.updateMatrixWorld(); if (this.view.draw()) this.view.blit(this.ctx);
    this.shapes = new Map(); for (const f of this.overlays) f(t);
  }

  // ---------------------------------------------------------------- from the set to the frame
  /** A point of the set in px of this stage. */
  project(p) { const v = new THREE.Vector3().copy(vec(p)).project(this.view.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  region(r) {
    const { w, h, s } = this,
      m = w >= s.W * 0.9 && h >= s.H * 0.9 ? { x: w * 0.045, y: h * 0.05, w: w * 0.91, h: h * 0.82 } : { x: w * 0.04, y: h * 0.04, w: w * 0.92, h: h * 0.92 };
    if (r && typeof r === 'object') return r;
    return !r ? m : {
      left: { ...m, w: m.w * 0.54 }, right: { ...m, x: m.x + m.w * 0.46, w: m.w * 0.54 }, top: { ...m, h: m.h * 0.54 },
      bottom: { ...m, y: m.y + m.h * 0.46, h: m.h * 0.54 }
    }[r] || m;
  }
  meshes(target) { const out = []; each(target.obj || target, m => (!m.material.transparent || m.hull) && m.material.visible && out.push(m)); return out; }
  /** World points that outline a target: its simplified corners, or the point itself. */
  points(on, t) {
    const list = on ? [].concat(on instanceof V || (Array.isArray(on) && typeof on[0] === 'number') ? [on] : on) : this.props.filter(p => !p.aside && (t === undefined || p.visibleAt(t))),
      out = [];
    for (const q of list) {
      if (q instanceof V || Array.isArray(q)) { out.push(vec(q).clone()); continue; } const M = this.meshes(q);
      if (!M.length) { out.push((q.obj || q).getWorldPosition(new V())); continue; }
      for (const m of M) {
        const g = m.hull || (m.geometry.low?.attributes.position.count ? m.geometry.low : m.geometry), a = g.attributes.position, n = g.far || a.count,
          k = g.far ? 1 : Math.max(1, Math.floor(n / 500));
        for (let i = 0; i < n; i += k) out.push(new V().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld));
      }
    }
    return out;
  }
  /** The outline of a target on the frame: its box, and exactly where its edge lies halfway up or along. */
  silhouette(target) {
    const key = target.obj || target; if (this.shapes?.has(key)) return this.shapes.get(key);
    const cam = this.view.cam, M = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), W = this.w, H = this.h,
      S = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, parts: [] }, v = new THREE.Vector4();
    for (const m of this.meshes(target)) {
      const g = m.hull || (m.geometry.low?.index?.count ? m.geometry.low : m.geometry);
      const a = g.attributes.position, X = new Float32Array(a.count), Y = new Float32Array(a.count), Q = new THREE.Matrix4().multiplyMatrices(M, m.matrixWorld);
      for (let i = 0; i < a.count; i++) {
        v.set(a.getX(i), a.getY(i), a.getZ(i), 1).applyMatrix4(Q); const x = X[i] = (v.x / v.w + 1) / 2 * W, y = Y[i] = (1 - v.y / v.w) / 2 * H; if (x < S.x0) S.x0 = x;
        if (x > S.x1) S.x1 = x; if (y < S.y0) S.y0 = y; if (y > S.y1) S.y1 = y;
      }
      S.parts.push([g.index.array, X, Y]);
    }
    S.has = (x, y) => x > S.x0 && x < S.x1 && y > S.y0 && y < S.y1 && S.parts.some(([I, X, Y]) => {
      const side = (a, b) => (X[b] - X[a]) * (y - Y[a]) - (Y[b] - Y[a]) * (x - X[a]);
      for (let i = 0; i < I.length; i += 3) {
        const p = side(I[i], I[i + 1]), q = side(I[i + 1], I[i + 2]), r = side(I[i + 2], I[i]); if ((p > 0 && q > 0 && r > 0) || (p < 0 && q < 0 && r < 0)) return true;
      }
      return false;
    });
    S.reach = (side, c) => {      // how far it goes on that side at height c (or, for top and bottom, above x = c): null where there is nothing
      const flat = side === 'left' || side === 'right', sg = side === 'left' || side === 'top' ? -1 : 1; let best = -1e9;
      for (const [I, X, Y] of S.parts) {
        const A = flat ? Y : X, B = flat ? X : Y;
        for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) {
          const p = I[i + k], q = I[i + (k + 1) % 3], a = A[p] - c, b = A[q] - c; if (a * b > 0) continue;
          const x = Math.abs(a - b) < 1e-6 ? Math.max(sg * B[p], sg * B[q]) : sg * (B[p] + (B[q] - B[p]) * a / (a - b)); if (x > best) best = x;
        }
      }
      return best < -1e8 ? null : sg * best;
    };
    S.edge = (side, f = 0.5) => {
      const flat = side === 'left' || side === 'right', c = flat ? lerp(S.y0, S.y1, f) : lerp(S.x0, S.x1, f),
        v = S.reach(side, c) ?? { left: S.x0, right: S.x1, top: S.y0, bottom: S.y1 }[side];
      return flat ? [v, c] : [c, v];
    };
    this.shapes?.set(key, S); return S;
  }
  /** The box of a target in world px at a moment, for mark(), callout() and friends. Call it inside s.after(). */
  rect(target, at = 0) {
    const t = this.s.at(at), T = this.s.tl.time(); this.seek(t, true); this.camera.aim(t); this.shapes = null; const S = this.silhouette(target);
    this.s.tl.time(T, false); return { x: this.x + S.x0, y: this.y + S.y0, w: S.x1 - S.x0, h: S.y1 - S.y0 };
  }

  // ---------------------------------------------------------------- words on the frame
  /** Where words may stand, in stage px: the safe part of the frame, or the inside of a stage that is a picture of its own. */
  get room() {
    const { x, y, w, h, s } = this; return this.own ? { X0: 24, X1: w - 24, Y0: 20, Y1: h - 20 } : { X0: 56 - x, X1: s.W - 56 - x, Y0: 40 - y, Y1: s.H - 40 - y };
  }
  /** By how much the words of a shot would stick out on each side with the camera standing like this. Less than nothing: there is room to spare. */
  lack(from, to, stand) {
    const out = { left: -1e9, right: -1e9, top: -1e9, bottom: -1e9 }, live = this.claims.filter(L => !L.off && L.t0 < to - 0.05 && L.t1 > from + 0.05);
    const more = side => { const G = live.filter(L => L.side === side && L.line); return G.length ? (this.rows(G) - 1) * (Math.max(...G.map(L => L.h)) + 14) : 0; },
      extra = { left: 0, right: 0, top: more('top'), bottom: more('bottom') };
    for (const L of live) {
      const a = Math.max(from, L.t0 + 0.3), b = Math.min(to, L.t1) - 0.04;
      for (const t of a < b ? [a, b] : [b]) {
        this.seek(t, true); stand(t); this.shapes = new Map(); L.want(); for (const k in L.over) out[k] = Math.max(out[k], L.over[k] + (L.line ? extra[k] : 0));
      }
    }
    return out;
  }
  sheet() { return this.ink ||= this.el.appendChild(svg('svg', { class: 's3d-ink', width: this.w, height: this.h, viewBox: `0 0 ${this.w} ${this.h}` })); }
  /** A flat label of fixed size, joined to a thing by a thin line. target: a prop, a part, a named point or [x, y, z].
   *  { side: 'right' (left, top, bottom), dist: 90 (length of the line), dx: 0, dy: 0 (nudge the words), at3: [x, y, z] in the target's own space, x, y: fixed place in stage px,
   *    f: 0.5 (where along that edge of the thing the line ends), until: a phrase, color: 'ink', cls: '' ('big'; 'plate' puts a plain field behind the words, which happens by itself when they come to lie on a thing; 'bare' forbids it), pin: false (true: the words hold still, only the line follows),
   *    clear: a prop that the words must stand clear of (without it, words that point at a part or a place step out beside the whole thing if that place is near and free; false lets them lie on it), sfx: 'tick' }
   *  html may be a function of t for numbers that run. Returns { el, hide(at) }. */
  label(target, html, at, { side = 'right', dist = 90, dx = 0, dy = 0, at3, x, y, until, color = 'ink', cls = '', clear, pin = false, dot = true, line = true, dur = 0.32, sfx = 'tick', f } = {}) {
    const s = this.s, live = typeof html === 'function', el = this.el.appendChild(Object.assign(document.createElement('div'), { className: `s3d-lab ${side} ${cls}` })),
      t0 = s.at(at), v = { l: 0, w: 0 }, I = this.sheet(), path = line && svg('path', { class: 's3d-line' }, I), dt = dot && svg('circle', { class: 's3d-dot', r: 7 }, I),
      flat = side === 'left' || side === 'right', L = { el, side, t0, t1: 1e9, flat, line, extra: 0 }; let last = null;
    el.innerHTML = live ? html(0) : html; el.style.color = hue(color); el.style.visibility = 'hidden';
    if (path) path.style.stroke = hue(color === 'ink' ? 'ink-2' : color); if (dt) dt.style.fill = hue(color);
    s.tl.to(v, { l: 1, duration: line ? dur : 0.01, ease: 'move' }, t0); s.tl.to(v, { w: 1, duration: 0.34, ease: 'enter' }, t0 + (line ? dur * 0.6 : 0));
    if (sfx && this.sound) s.sfx(sfx, t0, { gain: -8 });
    L.hide = at => { const q = s.at(at); s.tl.to(v, { w: 0, l: 0, duration: 0.2, ease: 'exit' }, q); L.t1 = q + 0.2; return L; }; if (until !== undefined) L.hide(until);
    L.size = () => {
      if (live) {
        L.w = L.h = 0;
        for (const t of [t0 + 0.05, t0 + 1.5, (t0 + s.dur) / 2, s.dur - 0.05]) {
          this.seek(Math.min(t, s.dur), true); el.innerHTML = html(t); L.w = Math.max(L.w, el.offsetWidth); L.h = Math.max(L.h, el.offsetHeight);
        }
        last = null;
      }
      else {      // the box of words on several lines is as wide as its widest line, not as wide as it might be
        el.style.width = ''; const q = document.createRange(); q.selectNodeContents(el);
        const box = el.getBoundingClientRect(), ink = q.getBoundingClientRect(),
          free = el.offsetWidth * (1 - ink.width / box.width) - 2 * parseFloat(getComputedStyle(el).paddingLeft);
        if (free > 6) el.style.width = Math.ceil(el.offsetWidth - free - 2 * parseFloat(getComputedStyle(el).paddingLeft) + 1) + 'px'; L.w = el.offsetWidth;
        L.h = el.offsetHeight;
      }
    }; const owner = () => { let o = target.obj || target; while (o && !o.prop3d) o = o.parent; return o?.prop3d || null; };
    const anchor = () => {
        if (Array.isArray(target) || target instanceof V) return this.project(vec(target)); const o = target.obj || target;
        if (at3) return this.project(vec(at3).clone().applyMatrix4(o.matrixWorld)); if (!this.meshes(target).length) return this.project(o.getWorldPosition(new V()));
        L.solid = true; const S = this.silhouette(target); return S.edge(side, f ?? target.f ?? 0.5);
      };
    // the thing that the anchor sits on, if the words may move out from in front of it: a part or a point does not know how large its thing is
    L.own = t => (clear !== undefined || (flat ? x : y) !== undefined || target === owner() || /plate|bare/.test(cls) ? null : Array.isArray(target) || target instanceof V ? this.holder(vec(target), t) : owner());
    L.want = () => {
      const a = L.a = anchor(), sg = side === 'left' || side === 'top' ? -1 : 1, { X0, X1, Y0, Y1 } = this.room,
        off = clear === undefined ? !cls.includes('plate') && owner()?.keepOff : clear, S = off && this.silhouette(off); let px, py;
      if (flat) {
        px = x ?? a[0] + sg * (dist + L.extra) + dx; py = (y ?? a[1] + dy) - L.h / 2; if (sg < 0) px -= L.w;
        if (S && x === undefined) px = sg < 0 ? Math.min(px, S.x0 - 36 - L.w) : Math.max(px, S.x1 + 36);
      } else {
        px = (x ?? a[0] + dx) - L.w / 2; py = y ?? a[1] + sg * (dist + L.extra) + dy; if (sg < 0 && y === undefined) py -= L.h;
        if (S && y === undefined) py = sg < 0 ? Math.min(py, S.y0 - 30 - L.h) : Math.max(py, S.y1 + 30);
        else if (y === undefined && !at3 && L.solid) for (const u of [0, 0.25, 0.5, 0.75, 1]) {      // wide words along a slanting edge keep off all of it
          const e = this.silhouette(target).reach(side, px + u * L.w); if (e !== null) py = sg < 0 ? Math.min(py, e - 22 - L.h) : Math.max(py, e + 22);
        }
      }
      L.away = Math.max(-a[0], a[0] - this.w, -a[1], a[1] - this.h) / 30;       // a thing that has left the frame takes its words with it
      L.over = { [side]: (flat ? x : y) !== undefined || L.away >= 1 ? 0 : { left: X0 - px, right: px + L.w - X1, top: Y0 - py, bottom: py + L.h - Y1 }[side] };
      L.at = [px, py]; L.px = clamp(px, X0, Math.max(X0, X1 - L.w)); L.py = clamp(py, Y0, Math.max(Y0, Y1 - L.h));
    };
    this.labels ||= (this.overlays.push(t => this.spread(t)), []); this.labels.push(L); this.claims.push(L);
    this.pins.push(() => { if (pin) { this.seek(t0 + 0.4, true); this.camera.aim(t0 + 0.4); this.shapes = new Map(); L.want(); L.fixed = [L.px, L.py]; } });
    L.draw = (t, there) => {
      const on = there && v.l > 0.001 && t >= t0 - 1e-4 && t < L.t1 + 1e-3; el.style.visibility = on && v.w > 0.001 ? '' : 'hidden'; const disp = on ? '' : 'none';
      if (path && path.style.display !== disp) path.style.display = disp; if (dt && dt.style.display !== disp) dt.style.display = disp; if (!on) return;
      if (live) { const q = html(t); if (q !== last) { last = q; el.innerHTML = q; } }
      const sg = side === 'left' || side === 'top' ? -1 : 1, off = (1 - v.w) * 18 * -sg, prop = L.prop === undefined ? (L.prop = owner()) : L.prop,
        solid = Math.min(1 - Math.max(prop?.v.dim || 0, target.v?.dim || 0), clamp(1 - L.away)), a = L.a, g = 16;      // words fade with their thing
      el.style.transform = `translate(${(L.px + (flat ? off : 0)).toFixed(2)}px,${(L.py + (flat ? 0 : off)).toFixed(2)}px)`; el.style.opacity = (v.w * solid).toFixed(3);
      const b = flat ? [sg > 0 ? L.px - g : L.px + L.w + g, L.py + L.h / 2] : [clamp(a[0], L.px + 10, L.px + L.w - 10), sg > 0 ? L.py - 8 : L.py + L.h + 8],
        elbow = flat ? [b[0] - sg * Math.min(30, Math.abs(b[0] - a[0]) * 0.4), b[1]] : [b[0], b[1] - sg * Math.min(24, Math.abs(b[1] - a[1]) * 0.4)],
        n1 = Math.hypot(elbow[0] - a[0], elbow[1] - a[1]), n2 = Math.hypot(b[0] - elbow[0], b[1] - elbow[1]), go = v.l * (n1 + n2),
        p = go <= n1 ? [[lerp(a[0], elbow[0], go / (n1 || 1)), lerp(a[1], elbow[1], go / (n1 || 1))]] : [elbow, [lerp(elbow[0], b[0], (go - n1) / (n2 || 1)), lerp(elbow[1], b[1], (go - n1) / (n2 || 1))]];
      const apart = flat ? Math.abs(a[1] - L.py - L.h / 2) - L.h / 2 : Math.max(L.px - a[0], a[0] - L.px - L.w),
        show = solid * clamp(Math.max((flat ? b[0] - a[0] : b[1] - a[1]) * sg - 2, apart - 12) / 16);      // words that cover their own point need no line to it
      if (path) path.style.opacity = show.toFixed(3); if (dt) dt.style.opacity = show.toFixed(3);
      if (path) path.setAttribute('d', `M${a.map(q => q.toFixed(1))}L${p.map(q => q.map(k => k.toFixed(1))).join('L')}`);
      if (dt) { dt.setAttribute('cx', a[0].toFixed(1)); dt.setAttribute('cy', a[1].toFixed(1)); dt.setAttribute('r', (7 * Math.min(1, v.l * 3)).toFixed(2)); }
    }; return L;
  }
  /** How many rows the labels over (or under) things need: one, unless they are too wide to stand side by side. */
  rows(G) { const { X0, X1 } = this.room, W = G.reduce((a, L) => a + L.w + 34, -34) / (X1 - X0); return W > 1 ? Math.min(3, Math.ceil(W + 0.15)) : 1; }
  /** Labels on the same side share the room: none ever covers another, and a place is kept for those still to come. */
  spread(t) {
    const c = this.camera.cut(t), next = Math.min(1e9, ...this.camera.ops.filter(o => o.kind === 'shot' && !o.dur && o.t > t + 1e-6).map(o => o.t)),
      live = this.labels.filter(L => !L.off && L.t0 < next - 0.01 && L.t1 > Math.max(c, 0) + 0.01 && t < L.t1 + 1e-3);
    for (const L of live) { L.want(); if (L.fixed) [L.px, L.py] = L.fixed; }
    for (const side of ['left', 'right', 'top', 'bottom']) {
      const G = live.filter(L => L.side === side && !L.fixed), flat = side === 'left' || side === 'right', [k, z, o, oz] = flat ? ['py', 'h', 'px', 'w'] : ['px', 'w', 'py', 'h'],
        B = this.room, lo = flat ? B.Y0 : B.X0, hi = flat ? B.Y1 : B.X1; if (G.length < 2) continue; G.sort((a, b) => a[k] + a[z] / 2 - b[k] - b[z] / 2);
      const T = flat ? [] : G.filter(L => L.line), m = T.length ? this.rows(T) : 1;
      if (m > 1) {
        const d = side === 'top' ? -1 : 1, h = Math.max(...T.map(L => L.h)) + 14, y = d * Math.max(...T.map(L => d * L.py));
        T.forEach((L, i) => { L.py = clamp(y + d * (i % m) * h, B.Y0, B.Y1 - L.h); });
      }
      for (let r = 0; r < 24; r++) {
        let hot = false;
        for (let i = 1; i < G.length; i++) for (let j = 0; j < i; j++) {      // how much they overlap the other way decides how far apart they have to be, so nothing jumps when the camera moves
          const a = G[j], b = G[i], q = clamp((Math.min(a[o] + a[oz], b[o] + b[oz]) - Math.max(a[o], b[o]) + 8) / 24),
            over = a[k] + q * (a[z] + (flat ? 14 : a.line && b.line ? 34 : 12)) - b[k];
          if (q > 0 && over > 0.05) { a[k] -= over / 2; b[k] += over / 2; hot = true; }
        }
        if (m > 1) for (const A of T) for (const B of T) {      // the line of a label in the second row passes beside the words of the first
          if ((side === 'top' ? A.py - B.py : B.py - A.py) < 4) continue; const x = clamp(B.a[0], B.px + 10, B.px + B.w - 10), l = A.px - 16 - x, q = x - 16 - A.px - A.w;
          if (l < -0.05 && q < -0.05) { A.px += A.px + A.w / 2 < x ? q : -l; hot = true; }
        }
        for (const L of G) L[k] = clamp(L[k], lo, hi - L[z]); if (!hot) break;
      }
    }
    for (const L of this.labels) L.draw(t, live.includes(L));
  }
  /** A dimension line between two points of the set, with end ticks and the measure in the middle. off: px to the side of the line. */
  measure(a, b, html, at, { off = 46, until, color = 'ink', cls = '', dur = 0.6, sfx = 'pencil' } = {}) {
    const s = this.s, I = this.sheet(), p = svg('path', { class: 's3d-line s3d-dim' }, I),
      el = this.el.appendChild(Object.assign(document.createElement('div'), { className: 's3d-lab s3d-num ' + cls, innerHTML: html })), v = { l: 0, w: 0 }, t0 = s.at(at);
    el.style.color = p.style.stroke = hue(color); s.tl.to(v, { l: 1, duration: dur, ease: 'inout' }, t0);
    s.tl.to(v, { w: 1, duration: 0.3, ease: 'enter' }, t0 + dur * 0.7); if (until !== undefined) s.tl.to(v, { l: 0, w: 0, duration: 0.2, ease: 'exit' }, s.at(until));
    if (sfx && this.sound) s.sfx(sfx, t0, { gain: -8 });
    const g = Math.sign(off || 1), C = { el, t0, t1: until === undefined ? 1e9 : s.at(until), size: () => { C.w = el.offsetWidth; C.h = el.offsetHeight; } };
    const pt = q => (typeof q === 'function' ? vec(q()) : Array.isArray(q) || q instanceof V ? vec(q) : (q.obj || q).getWorldPosition(new V()));
    const line = () => {
      const A = this.project(pt(a)), B = this.project(pt(b)), dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
      return { nx, ny, dx, dy, m: [(A[0] + B[0]) / 2 + nx * off, (A[1] + B[1]) / 2 + ny * off] };
    }, words = ({ nx, ny, m }) => [m[0] + nx * g * (C.w / 2 + 26) - C.w / 2, m[1] + ny * g * (C.h / 2 + 20) - C.h / 2];
    C.want = () => {
      const [x, y] = words(line()), { X0, X1, Y0, Y1 } = this.room; C.over = { left: X0 - x, right: x + C.w - X1, top: Y0 - y, bottom: y + C.h - Y1 };
    };
    C.put = (q = line()) => { const [x, y] = words(q), { X0, X1, Y0, Y1 } = this.room; C.px = clamp(x, X0, X1 - C.w); C.py = clamp(y, Y0, Y1 - C.h); };
    this.claims.push(C); this.rulers.push(C);
    this.overlays.push(() => {
      const on = v.l > 0.001; p.style.display = on ? '' : 'none'; el.style.visibility = v.w > 0.001 ? '' : 'hidden'; if (!on) return;
      const q = line(), { nx, ny, dx, dy, m } = q, k = v.l / 2, P = [m[0] - dx * k, m[1] - dy * k], Q = [m[0] + dx * k, m[1] + dy * k], e = 13,
        F = q => q.map(z => z.toFixed(1)).join();
      p.setAttribute('d', `M${F(P)}L${F(Q)}M${F([P[0] - nx * e, P[1] - ny * e])}L${F([P[0] + nx * e, P[1] + ny * e])}M${F([Q[0] - nx * e, Q[1] - ny * e])}L${F([Q[0] + nx * e, Q[1] + ny * e])}`);
      C.put(q); el.style.transform = `translate(${C.px.toFixed(2)}px,${C.py.toFixed(2)}px)`; el.style.opacity = v.w.toFixed(3);
    });
    return { el };
  }
  /** Real HTML on the screen of a phone or a laptop, w by h css px, held in place by perspective. Nothing on the set can stand in front of it. */
  mount(prop, node, { w, h } = {}) {
    const S = prop.screen; if (!S) { this.s.fail(`stage3d: ${prop.name} has no screen`); return null; }
    const W = w || S.w, H = h || Math.round(W * S.h / S.w), el = this.el.appendChild(Object.assign(document.createElement('div'), { className: 's3d-screen' }));
    if (typeof node === 'string') el.innerHTML = node; else el.appendChild(node);
    Object.assign(el.style, { width: W + 'px', height: H + 'px', borderRadius: S.r * W + 'px' }); if (this.ink) this.el.insertBefore(el, this.ink);
    this.overlays.unshift(() => {
      const c = S.corners.map(p => this.project(p.clone().applyMatrix4(S.obj.matrixWorld))),
        front = (c[1][0] - c[0][0]) * (c[3][1] - c[0][1]) - (c[1][1] - c[0][1]) * (c[3][0] - c[0][0]) > 40;
      let on = front && prop.root.visible; for (let o = S.obj; o; o = o.parent) on &&= o.visible; el.style.visibility = on ? '' : 'hidden';
      if (on) el.style.transform = `matrix3d(${quad(W, H, c).map(q => +q.toPrecision(9)).join()})`;
    });
    return el;
  }
}
const quad = (w, h, [a, b, c, d]) => {
  const x1 = b[0] - c[0], x2 = d[0] - c[0], x3 = a[0] - b[0] + c[0] - d[0], y1 = b[1] - c[1], y2 = d[1] - c[1], y3 = a[1] - b[1] + c[1] - d[1], z = x1 * y2 - x2 * y1,
    g = (x3 * y2 - x2 * y3) / z, k = (x1 * y3 - x3 * y1) / z;
  return [
    (b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0,
    1
  ];
};

export const stage3d = (s, o) => new Stage(s, o);

// ------------------------------------------------------------------ true scale
/** One call: a person beside what an amount really is. Everything on the set has its true proportions, and the figures come back for the caption.
 *    const g = trueScale3d(s, { of: 'gold', tonnes: 1 });                     g.facts.caption  "1 tonne of gold: a cube 37.3 cm on each side"
 *    trueScale3d(s, { of: 'notes', amount: 1e9, note: 100 })                  ten pallets     g.facts.basis    "US note, 156 x 66.3 mm, ..."  for source(s, ...)
 *    trueScale3d(s, { of: 'paper', pages: 6000 })                             a stack         g.facts.h        metres
 *  What it takes: see measureUp() in stage3d/scale.js. Also color, beside: 'person', 'phone' (small things), 'block' (30 m, for very large ones; chosen by size),
 *  stage: options for stage3d() or a stage of yours, shot: 'hero' and region for the camera.
 *  Returns { st, thing, beside, facts, size(at, { side: 'left', 'right' or 'front' }) draws the measure, who(at) names the thing beside it }. thing takes drop, fill and so on.
 *  Heights are compared with a person of 1.75 m, a phone of 14.8 cm or a block of ten floors of 3 m; who() writes that on the frame. */
export function trueScale3d(s, { color, beside, stage = {}, shot = 'hero', region, pad, ...what } = {}) {
  const f = measureUp(what), D = Math.max(f.h, f.w * 0.7, f.d * 0.7), by = beside ?? (D < 0.25 ? 'phone' : D < 45 ? 'person' : 'block'),
    H = { person: PERSON, phone: 0.1476, block: 10 * FLOOR }[by], K = 2.4 / Math.max(f.h, H, f.w * 0.5), st = stage instanceof Stage ? stage : stage3d(s, stage),
    W = f.w * K, Z = f.d * K, T = f.h * K;
  let thing;
  if (f.kind === 'cube') thing = st.add('box', {
    w: W, h: T, d: Z, r: Math.min(0.05, W * 0.03),
    color: color || { gold: 'brass', silver: 'silver', copper: '#b8714a', concrete: '#b9b6ae', oil: 'dark', water: 'c1' }[f.of] || 'steel',
    finish: /gold|silver|copper|platinum|nickel|steel/.test(f.of) ? 'metal' : 'paint'
  });
  else if (f.kind === 'stack') {
    const S = f.sheet, one = f.of === 'paper' ? 'ream' : f.count > 60000 ? 'brick' : 'strap', per = one === 'brick' ? 1000 : S.strap,
      n = Math.max(1, Math.round(f.count / per)), t = f.h / n;
    thing = st.instances(one, n, i => ({ pos: [(noise(i, 1) - 0.5) * f.w * 0.05, i * t, (noise(i, 2) - 0.5) * f.w * 0.05], rot: [0, (noise(i, 3) - 0.5) * 5, 0] }), { w: f.w, d: f.d, h: t * 0.995, loose: f.count < S.strap, size: K, color });
  }
  else if (f.pallets <= 600) thing = st.instances('pallet', f.pallets, i => {
    const j = Math.floor(i / f.up), c = j % f.cols, r = Math.floor(j / f.cols), k = i % f.up;
    return [(c - (f.cols - 1) / 2) * (PALLET.w + f.gap), k * (f.load + PALLET.base), ((f.rows - 1) / 2 - r) * (PALLET.d + f.gap)];
  }, { load: f.load, size: K, color });
  else thing = st.add('pallets', { w: f.w, d: f.d, h: f.h, cols: f.cols, rows: f.rows, up: f.up, load: f.load, size: K, color });
  const q = { person: ['person', PERSON / 1.705, 0.41], phone: ['phone', 0.1476 / 2.14, 0.52], block: ['block', 30 / 4.17, 0.75] }[by], r = q[2] * q[1] * K,
    other = st.add(q[0], {
      size: q[1] * K, pos: [W / 2 + r + Math.max(0.16, r * 0.7), 0, Math.max(0, Z / 2 - r)],
      ...(by === 'block' ? { floors: 10, cols: 5, w: 1.5, d: 1.35, fh: 0.36 } : by === 'person' ? { color: 'c1' } : {})
    });
  const wide = f.kind === 'pallets' && f.pallets > 24; st.camera.shot(shot, 0, { region, pad: pad ?? 0.03 });
  const G = { st, thing, beside: other, facts: f, unit: K };
  G.size = (at, { side = wide ? 'front' : 'left', text = metres(side === 'front' ? f.w : f.h), ...o } = {}) => {
    const x = side === 'right' ? W / 2 : -W / 2, z = side === 'right' ? -Z / 2 : Z / 2;
    if (side === 'front') st.measure([x, 0, z], [-x, 0, z], text, at, { off: 40, ...o }); else st.measure([x, 0, z], [x, T, z], text, at, { off: side === 'left' ? -44 : 44, ...o });
    return G;
  };
  G.who = (at, { text = {
    person: 'A person<small>1.75 m tall</small>', phone: 'A phone<small>14.8 cm tall</small>', block: 'Ten floors<small>30 m tall</small>'
  }[by], ...o } = {}) => { st.label(other, text, at, { side: 'right', dist: 70, ...o }); return G; };
  return G;
}
export { THREE, tone, shade, measureUp };
