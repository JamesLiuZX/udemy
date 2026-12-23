// Interactive preview: node engine/serve.mjs, then open the printed link. Space plays, arrows step, number keys jump by tenths.
export function start(ep, dir) {
  const fit = () => { const k = Math.min(innerWidth / ep.W, (innerHeight - 64) / ep.H); ep.stage.style.transform = `scale(${k})`; ep.stage.style.transformOrigin = '0 0'; };
  addEventListener('resize', fit); fit();
  const a = new Audio(`/${dir}/build/mix.wav`), bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:64px;background:#fff;color:#111;font:14px system-ui;display:flex;gap:14px;align-items:center;padding:0 16px;z-index:9';
  bar.innerHTML = '<button>Play</button><input type=range min=0 step=0.01 style="flex:1"><span></span>';
  document.body.appendChild(bar);
  const [btn, rng, lab] = bar.children; rng.max = ep.duration; let t = 0, playing = false, t0 = 0;
  const show = async () => { await ep.seek(t); rng.value = t; lab.textContent = `${t.toFixed(2)} / ${ep.duration.toFixed(1)}  ${ep.sceneAt(t).id}`; };
  const loop = async () => { if (!playing) return; t = a.readyState > 1 ? a.currentTime : (performance.now() - t0) / 1000; if (t >= ep.duration) { playing = false; } await show(); requestAnimationFrame(loop); };
  const toggle = () => { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; if (playing) { a.currentTime = t; a.play().catch(() => {}); t0 = performance.now() - t * 1000; loop(); } else a.pause(); };
  btn.onclick = toggle; rng.oninput = () => { t = +rng.value; a.currentTime = t; show(); };
  addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); toggle(); } if (e.key === 'ArrowRight') { t += 1 / ep.fps; show(); } if (e.key === 'ArrowLeft') { t = Math.max(0, t - 1 / ep.fps); show(); } });
  show();
}
