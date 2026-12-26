// The barcode on the front page, the filter over the list, and the copy buttons. Without this file every link and every text still works.
{
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];

  // Move over the bars, and the test under the pointer is read out below. A finger drags; a tap on the bar that is being read opens it.
  const code = document.querySelector('.code.tall'), pane = document.getElementById('read'), data = document.getElementById('data');
  if (code && pane && data) {
    const T = JSON.parse(data.textContent), bars = $$('a', code), word = { right: 'we were right', partly: 'partly', wrong: 'we were wrong' };
    let now = bars.find(b => b.classList.contains('on')) || bars[0], touch = false, was = null;
    const read = b => {
      if (!b || b === now) return;
      now.classList.remove('on'); now.tabIndex = -1; now = b; b.classList.add('on'); b.tabIndex = 0;
      const t = T[+b.dataset.i], [name, n, v] = pane.querySelector('.meta').children, a = pane.querySelector('h2 a');
      name.textContent = t.label; n.textContent = t.n; v.textContent = word[t.v]; v.className = 'v ' + t.v; a.textContent = t.q; a.href = t.href; pane.querySelector('.what').innerHTML = t.out;   // t.out was escaped by site.py
    };
    const at = x => bars.reduce((best, b) => { const r = b.getBoundingClientRect(), d = Math.max(r.left - x, x - r.right, 0); return d < best[0] ? [d, b] : best; }, [1e9, null])[1];
    bars.forEach(b => { b.tabIndex = b === now ? 0 : -1; b.draggable = false; b.addEventListener('focus', () => read(b)); });
    code.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; was = now; read(at(e.clientX)); if (touch) code.setPointerCapture(e.pointerId); });
    code.addEventListener('pointermove', e => read(at(e.clientX)));
    code.addEventListener('click', e => { const b = at(e.clientX); if (touch && b !== was) { e.preventDefault(); return; } if (b && e.target === code) location.href = b.href; });
    code.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); const b = bars[(bars.indexOf(now) + k + bars.length) % bars.length]; read(b); b.focus(); });
  }

  // Show only the tests in which we were right, partly right, or wrong.
  const show = $$('[data-show]');
  show.forEach(b => b.addEventListener('click', () => {
    show.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.group').forEach(g => { let n = 0; $$('li', g).forEach(li => { li.hidden = b.dataset.show !== 'all' && !li.classList.contains(b.dataset.show); n += !li.hidden; }); g.hidden = !n; });
  }));

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return; const pre = b.parentNode.querySelector('pre'), t = pre.textContent;
    try { await navigator.clipboard.writeText(t); } catch { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); }
    const o = b.textContent; b.textContent = 'Copied'; setTimeout(() => { b.textContent = o; }, 1500);
  });
}
