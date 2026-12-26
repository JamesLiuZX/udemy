"""The numbers behind the pressed plants: how much more or less often than usual a hand uses each of the thirty commonest words.
    python3 episodes/write-like-you/bake/voices.py        reads lab/own-voice/counts.json and runs.jsonl, writes assets/voices.json. Run it again when the test is complete.
z = (this writer's share of the word - the mean of the fourteen letter writers) / the standard deviation of the fourteen. No number in here is invented."""
import json, sys, datetime, statistics as st, collections
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; LAB = ROOT / 'lab/own-voice'; sys.path.insert(0, str(LAB))
from books import toks
from count import bare
C = json.loads((LAB / 'counts.json').read_text()); W, T, K = C['words'], C['total'], C['counts']; M = 100; rate = {k: [n / T[k] for n in v] for k, v in K.items()}
mean = [st.mean(rate[k][i] for k in K) for i in range(M)]; sd = [st.stdev(rate[k][i] for k in K) for i in range(M)]
def leaf(r, n): return dict(n=n, rate=[round(1000 * x, 2) for x in r], z=[round((x - m) / s, 2) for x, m, s in zip(r, mean, sd)])
out = dict(made=datetime.date.today().isoformat(), source='lab/own-voice/counts.json, runs.jsonl, passages.json', words=W[:M], usual=[round(1000 * m, 2) for m in mean], writers={k: leaf(rate[k], T[k]) for k in K}, letters={}, mails={})
R = [json.loads(l) for l in (LAB / 'runs.jsonl').read_text().splitlines() if l.strip()]
for part in ('letters', 'mails'):
    for a in dict.fromkeys(r['arm'] for r in R if r['arm'].startswith(part + ': ')):
        w = [x for r in R if r['arm'] == a for x in toks(bare(r['text']))]; c = collections.Counter(w); out[part][a.split(': ', 1)[1]] = dict(texts=sum(r['arm'] == a for r in R), **leaf([c[x] / len(w) for x in W[:M]], len(w)))
w = [x for t in json.loads((LAB / 'passages.json').read_text())['letters'].values() for x in toks(t)]; c = collections.Counter(w); out['letters']['original'] = dict(texts=16, **leaf([c[x] / len(w) for x in W[:M]], len(w)))
p = HERE.parent / 'assets/voices.json'; p.write_text(json.dumps(out, separators=(',', ':'))); print(p, p.stat().st_size)
for k, v in list(out['writers'].items()) + [('letters ' + k, v) for k, v in out['letters'].items()]: print(k[:26].ljust(27), v['n'], ' '.join(f'{x:+.1f}' for x in v['z'][:30]))
print(' '.join(W[:30]))
