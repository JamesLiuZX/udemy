// Every answer of one test: what was asked, what came back, how it was marked. The data is data.js beside the page, written by studio/tools/site.py.
//   asked:   [{ arm, say: [words | number of a paper], before: [[...]], parts: [[...]] }]
//   answers: [[asked, model, number, day, seconds, words, text, sheet, [[marks of marker 1], [marks of marker 2]], [earlier answers]?]]
{
  const box = document.getElementById('reader'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const arm = s => { const t = s.replace(/_/g, ' '); return t[0].toUpperCase() + t.slice(1); };
  const day = d => { const [y, m, n] = d.split('-').map(Number); return `${n} ${'January February March April May June July August September October November December'.split(' ')[m - 1]} ${y}`; };

  /** The few kinds of Markdown that the answers use. Everything is escaped first. */
  const line = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*(?!\s)([^*]+?)\*(?!\w)/g, '$1<em>$2</em>');
  const text = src => {
    const L = src.split('\n'), out = []; let p = [], i = 0;
    const flush = () => { if (p.length) out.push(`<p>${p.map(line).join('<br>')}</p>`); p = []; };
    const item = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/;
    const list = deep => {
      const kind = /\d/.test(L[i].match(item)[2]) ? 'ol' : 'ul', start = kind === 'ol' ? parseInt(L[i].match(item)[2], 10) : 1; let h = `<${kind}${start > 1 ? ` start="${start}"` : ''}>`, open = false;
      while (i < L.length) {
        const m = L[i].match(item);
        if (!m) { if (!L[i].trim()) { let k = i + 1; while (k < L.length && !L[k].trim()) k++; const n = k < L.length && L[k].match(item); if (n && n[1].length >= deep) { i = k; continue; } break; } if (/^\s{2,}\S/.test(L[i]) && open) { h += '<br>' + line(L[i].trim()); i++; continue; } break; }
        if (m[1].length < deep || m[1].length < deep + 2 && (/\d/.test(m[2]) ? 'ol' : 'ul') !== kind) break;
        if (m[1].length > deep + 1 && open) { h += list(m[1].length); continue; }
        h += (open ? '</li>' : '') + `<li>${line(m[3])}`; open = true; i++;
      }
      return h + (open ? '</li>' : '') + `</${kind}>`;
    };
    while (i < L.length) {
      const s = L[i].trim(); let m;
      if (!s) { flush(); i++; }
      else if (s.startsWith('```')) { flush(); const k = []; i++; while (i < L.length && !L[i].trim().startsWith('```')) k.push(L[i++]); i++; out.push(`<pre>${esc(k.join('\n'))}</pre>`); }
      else if ((m = s.match(/^(#{1,6})\s+(.*)$/))) { flush(); out.push(`<h4>${line(m[2])}</h4>`); i++; }
      else if (/^([-*_])\1{2,}$/.test(s)) { flush(); out.push('<hr>'); i++; }
      else if (s.startsWith('|')) { flush(); const R = []; while (i < L.length && L[i].trim().startsWith('|')) R.push(L[i++].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); const rows = R.filter(r => !r.every(c => /^:?-+:?$/.test(c))); out.push(`<div class="scroll"><table>${rows.map((r, k) => `<tr>${r.map(c => k ? `<td>${line(c)}</td>` : `<th>${line(c)}</th>`).join('')}</tr>`).join('')}</table></div>`); }
      else if (s.startsWith('>')) { flush(); const q = []; while (i < L.length && L[i].trim().startsWith('>')) q.push(L[i++].trim().replace(/^>\s?/, '')); out.push(`<blockquote>${text(q.join('\n'))}</blockquote>`); }
      else if (item.test(L[i])) { flush(); out.push(list(L[i].match(item)[1].length)); }
      else { p.push(L[i]); i++; }
    }
    flush(); return out.join('');
  };

  const start = D => {
    const A = D.answers, sets = [], id = a => [D.asked[a[0]].arm, a[1], a[2]].join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    A.forEach((a, i) => { const k = D.asked[a[0]].arm; let s = sets.find(x => x.arm === k); if (!s) sets.push(s = { arm: k, runs: [] }); s.runs.push(i); });
    let last = '';                                          // requests that begin alike: the words stand once, and after that only what sets them apart
    box.innerHTML = `<ul class="asks">${sets.map(s => { const m = [...new Set(s.runs.map(i => A[i][1]))], q = D.asked[A[s.runs[0]][0]].short || arm(s.arm), again = q === last; last = q; return `<li>${again ? '' : `<p>${esc(q)}</p>`}<code>${esc(s.arm)}</code>${m.map(x => { const r = s.runs.filter(i => A[i][1] === x); return `<div class="set">${r.map(i => `<button type="button" data-a="${i}" tabindex="-1" aria-label="${esc(arm(s.arm))}, ${esc(x)}, answer ${A[i][2]}"></button>`).join('')}</div><small>${esc(x)}, ${r.length} answers</small>`; }).join('')}</li>`; }).join('')}</ul><div class="one" tabindex="-1" aria-live="polite"></div>`;
    const one = box.querySelector('.one'); let now = -1, raw = false;
    const pieces = say => say.map(x => typeof x === 'number' ? `<details><summary>${esc(D.papers[x][0])}</summary><pre>${esc(D.papers[x][1])}</pre></details>` : x.length > 2400 ? `<details><summary>${esc(x.trim().split('\n')[0].slice(0, 90))} …</summary><pre>${esc(x)}</pre></details>` : `<div class="asked">${esc(x)}</div>`).join('');
    const show = (i, from) => {
      if (i < 0 || i >= A.length) return; now = i;
      const [q, model, n, d, sec, words, t, sheet, marks, more = []] = A[i], ask = D.asked[q], C = sheet === null ? [] : D.checks[sheet], b = box.querySelector(`[data-a="${i}"]`);
      box.querySelectorAll('.set .on').forEach(x => { x.classList.remove('on'); x.tabIndex = -1; }); b.classList.add('on'); b.tabIndex = 0; box.querySelectorAll('.asks .is').forEach(x => x.classList.remove('is')); b.closest('li').classList.add('is');
      const got = k => marks.map(m => m[k]), mark = k => { const g = got(k); return g.every(x => x === 1) ? ['yes', 'yes'] : g.every(x => !x) ? ['no', 'no'] : ['1 of 2', 'split']; };
      one.innerHTML = `<div class="step"><button type="button" data-go="-1" aria-label="The answer before">←</button><button type="button" data-go="1" aria-label="The next answer">→</button><span>${i + 1} of ${A.length}</span></div>
<h2>${esc(model)}, answer ${n}</h2><p class="meta">${esc(ask.arm)}${d ? ` · ${day(d)}` : ''}${sec ? ` · ${sec} seconds` : ''} · ${words} words</p>
${ask.before.map((x, k) => `<section><h3>First message</h3>${pieces(x)}<details><summary>What had come back</summary><div class="came">${text(more[k] || '')}</div></details></section>`).join('')}
<section><h3>${ask.before.length ? 'The next message' : ask.parts.length ? 'The last request' : 'What we asked'}</h3>${ask.role ? `<details><summary>The job it was given before that</summary><pre>${esc(ask.role)}</pre></details>` : ''}${ask.say.length ? pieces(ask.say) : '<p>The request stands in the plan.</p>'}${ask.parts.length ? `<details><summary>The text went in ${ask.parts.length} parts. The first request, and its answer</summary>${pieces(ask.parts[0])}<div class="came">${text(more[0] || '')}</div></details>` : ''}</section>
<section><h3>What came back</h3><div class="came">${raw ? `<pre class="raw">${esc(t)}</pre>` : text(t)}</div><button type="button" class="quiet-btn" data-raw>${raw ? 'Show it as in the chat' : 'Show it letter for letter'}</button>${typeof more === 'string' ? `<details><summary>Everything it did before it wrote that, ${more.split(/\n(?=\d+\. )/).length} steps in order</summary><pre>${esc(more)}</pre></details>` : ''}</section>
${C.length && marks.length ? `<section><h3>How it was marked</h3><ul class="marks">${C.map((c, k) => { const [w, cl] = mark(k); return `<li><span class="${cl}">${w}</span>${esc(c)}</li>`; }).join('')}</ul></section>` : ''}`;
      if (from) { try { history.replaceState(null, '', '#' + id(A[i])); } catch { /* a frame that forbids it */ } }
      if (from === 'key') b.focus({ preventScroll: true });
      if (from && innerWidth < 861) b.closest('li').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    box.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.a) show(+t.dataset.a, 'click'); else if (t.dataset.go) { show((now + +t.dataset.go + A.length) % A.length, 'step'); one.querySelector(`[data-go="${t.dataset.go}"]`).focus({ preventScroll: true }); } else if ('raw' in t.dataset) { raw = !raw; show(now); } });
    addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea|select/i.test(e.target.tagName)) return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); show((now + k + A.length) % A.length, 'key'); } });
    const wanted = () => { const h = decodeURIComponent(location.hash.slice(1)); return h ? A.findIndex(a => id(a) === h) : -1; };
    addEventListener('hashchange', () => { const i = wanted(); if (i >= 0 && i !== now) show(i); });
    show(Math.max(0, wanted()));
  };

  if (box && typeof ANSWERS !== 'undefined') start(ANSWERS);
  else if (box) box.innerHTML = '<p class="wait">The answers could not be fetched. They are in the zip on the page of the test, in the file runs.jsonl.</p>';
}
