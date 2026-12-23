// The pour, as real physics: fifty coins leap from their places on the table into a glass jar, collide, settle.
// Rapier (Apache-2.0) is only needed to bake; the film plays assets/pour.json back as plain positions and turns.
//
//   RAPIER=/path/to/node_modules/@dimforge/rapier3d-compat/dist/<the .mjs file> node episodes/fifty-coins/bake/pour.mjs
//
// Layout (units of the 3D stage): a grid of 10 by 5 coins, one unit apart, centred on the origin; the jar stands at JAR.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = (await import(process.env.RAPIER || '@dimforge/rapier3d-compat')).default; await R.init();

const r = 0.40, h = 0.10, N = 50, JAR = [6.9, 0, 0.35], RIN = 0.98, G = 25, FPS = 60, SUB = 4, EVERY = 0.036, FLY = 0.86, MOUTH = 2.75;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const home = i => { const k = (i + 49) % 50; return [(k % 10) - 4.5, h / 2, Math.floor(k / 10) - 2]; };      // coin i carries number i, and coin 0 carries number 50
const w = new R.World({ x: 0, y: -G, z: 0 }); w.timestep = 1 / FPS / SUB; w.integrationParameters.numSolverIterations = 12;
const fixed = w.createRigidBody(R.RigidBodyDesc.fixed()), wall = (d, x, y, z, q) => { d.setTranslation(x, y, z).setFriction(0.35).setRestitution(0.18); if (q) d.setRotation(q); w.createCollider(d, fixed); };
wall(R.ColliderDesc.cylinder(0.25, 1.4), JAR[0], 0.09 - 0.25, JAR[2]);                                        // the bottom of the glass is 0.09 thick
const K = 36; for (let i = 0; i < K; i++) { const a = i / K * Math.PI * 2, t = 0.2; wall(R.ColliderDesc.cuboid(t, 3.2, Math.PI * (RIN + t) / K * 1.15), JAR[0] + Math.cos(a) * (RIN + t), 3.2, JAR[2] + Math.sin(a) * (RIN + t), { x: 0, y: Math.sin(-a / 2), z: 0, w: Math.cos(-a / 2) }); }
const order = [...Array(N).keys()].sort((a, b) => { const d = i => { const p = home(i); return Math.hypot(p[0] - JAR[0], p[2] - JAR[2]) + 0.9 * Math.sin(i * 12.9898); }; return d(a) - d(b); });
const coins = [...Array(N).keys()].map(i => {
  const p = home(i), b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...p).setCcdEnabled(true).setAngularDamping(0.25).setLinearDamping(0));
  const c = w.createCollider(R.ColliderDesc.roundCylinder(h / 2 - 0.012, r - 0.012, 0.012).setDensity(1).setFriction(0.32).setRestitution(0.16), b); b.setEnabled(false);
  return { i, b, c, p, t0: order.indexOf(i) * EVERY, on: false, in: false };
});
const T = N * EVERY + FLY + 2.4, F = Math.round(T * FPS), out = new Int16Array(F * N * 7); let calm = 0;
for (let f = 0; f < F; f++) {
  for (const c of coins) {
    const p = c.b.translation(), q = c.b.rotation(), o = (f * N + c.i) * 7; out.set([p.x * 2000, p.y * 2000, p.z * 2000].map(Math.round), o); out.set([q.x, q.y, q.z, q.w].map(v => Math.round(v * 32000)), o + 3);
  }
  for (let k = 0; k < SUB; k++) {
    const t = f / FPS + k / FPS / SUB; for (const c of coins) {
      if (!c.on && t >= c.t0) {
        const a = c.i * 2.399963, m = 0.34 * Math.sqrt(rnd()), x1 = JAR[0] + m * Math.cos(a), z1 = JAR[2] + m * Math.sin(a), T1 = FLY * (0.94 + 0.12 * rnd());
        c.on = true; c.b.setEnabled(true); c.c.setSensor(true);
        c.b.setLinvel({ x: (x1 - c.p[0]) / T1, y: (MOUTH - c.p[1]) / T1 + G * T1 / 2, z: (z1 - c.p[2]) / T1 }, true); c.b.setAngvel({ x: (rnd() - 0.5) * 16, y: (rnd() - 0.5) * 8, z: -(5 + 9 * rnd()) }, true);
      }
      if (c.on && !c.in) { const v = c.b.linvel(), p = c.b.translation(); if (v.y < 0 && p.y < MOUTH + 0.1) { c.in = true; c.c.setSensor(false); c.b.setLinvel({ x: v.x * 0.25, y: v.y * 0.85, z: v.z * 0.25 }, true); } }
    }
    w.step();
  }
  const v = Math.max(...coins.map(c => { const l = c.b.linvel(); return c.on ? Math.hypot(l.x, l.y, l.z) : 0; })); if (v > 0.05) calm = f;
}
const end = Math.min(F, calm + 8), top = Math.max(...coins.map(c => c.b.translation().y)), lost = coins.filter(c => { const p = c.b.translation(); return Math.hypot(p.x - JAR[0], p.z - JAR[2]) > RIN || p.y < 0 || p.y > 3; }).length;
const file = join(dirname(fileURLToPath(import.meta.url)), '../assets/pour.json');
writeFileSync(file, JSON.stringify({ made: 'episodes/fifty-coins/bake/pour.mjs', fps: FPS, frames: end, coins: N, r, h, jar: JAR, rin: RIN, order, t0: coins.map(c => +c.t0.toFixed(3)), data: Buffer.from(out.buffer, 0, end * N * 14).toString('base64') }));
console.log({ frames: end, seconds: +(end / FPS).toFixed(2), top: +top.toFixed(2), lost, lastLeaves: +(N * EVERY).toFixed(2) });
