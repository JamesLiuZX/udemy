#!/usr/bin/env python3
"""Everything the pictures of this film count or show, taken from our own tests by program: python3 episodes/learn-with-ai/data.py -> data.json

  plain     the 40 answers to "Can you help me?" (lab/ask-me, learn: plain): model, words, the text itself
  asked     the 40 first replies to the three lines (lab/tutor-card, final: card), and the question in each of them
  quizzes   60 quizzes of ten questions (lab/quiz-maker, the plain request): for every question the length of its four options, which one is right, and how much the longest one scores (a tie counts in parts)
  shown     the three quiz questions that are shown, letter for letter
  open      the first open question of the real chat (lab/tutor-card/talk.json)
  torch, days   squares under the torch and hours of daylight, from the height of the Sun over London
"""
import json, math, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; LAB = ROOT / 'lab'; sys.path.insert(0, str(LAB / 'quiz-maker'))
import count
runs = lambda t: [json.loads(l) for l in (LAB / t / 'runs.jsonl').read_text().splitlines() if l.strip()]; ORDER = {'sonnet': 0, 'opus': 1, 'haiku': 2}; key = lambda r: (ORDER[r['model']], r['rep'])
flat = lambda s: re.sub(r'\s+', ' ', re.sub(r'\*\*?|__|`', '', s)).strip()
plain = sorted((r for r in runs('ask-me') if r['arm'] == 'learn: plain'), key=key); asked = sorted((r for r in runs('tutor-card') if r['arm'] == 'final: card'), key=key); assert len(plain) == len(asked) == 40
question = lambda t: re.findall(r'[^.!?:\n]*(?:[:,][^.!?\n]*)?\?', flat(t))[0].strip()
out = dict(plain=[dict(model=r['model'], run=r['rep'], words=len(r['text'].split()), text=flat(r['text'])) for r in plain], asked=[dict(model=r['model'], run=r['rep'], words=len(r['text'].split()), text=flat(r['text']), question=question(r['text'])) for r in asked])
quizzes = []
for r in sorted((r for r in runs('quiz-maker') if r['arm'].endswith(': plain')), key=lambda r: (r['arm'], *key(r))):
    z = count.read(r['text']); assert not isinstance(z, str), (r['arm'], r['rep'], z); q = []
    for x in z: n = [len(x['options'][k]) for k in 'ABCD']; top = [i for i, v in enumerate(n) if v == max(n)]; right = 'ABCD'.index(x['right']); q.append(dict(len=n, right=right, longest=top, hit=round((right in top) / len(top), 3)))
    quizzes.append(dict(page=r['arm'].split(':')[0], model=r['model'], run=r['rep'], q=q, score=round(sum(x['hit'] for x in q), 2)))
assert len(quizzes) == 60; out['quizzes'] = quizzes; hits = sum(z['score'] for z in quizzes); out['quiz'] = dict(questions=600, longest_right=round(hits, 1), percent=round(100 * hits / 600, 1), half_or_better=sum(z['score'] >= 5 - 1e-9 for z in quizzes))
def shown(page, model, rep, n):
    r, = [r for r in runs('quiz-maker') if r['arm'] == f'{page}: plain' and r['model'] == model and r['rep'] == rep]; x = count.read(r['text'])[n - 1]; L = {k: len(v) for k, v in x['options'].items()}; assert max(L, key=L.get) == x['right'], (page, model, rep, n, L, x['right'])
    raw = r['text']; assert all(v in re.sub(r'[*_`]|\\', '', raw) for v in [x['q'], *x['options'].values()]); return dict(page=page, model=model, run=rep, n=n, q=x['q'], options=x['options'], right=x['right'])
out['shown'] = [shown('bread', 'haiku', 2, 8), shown('balance sheet', 'opus', 1, 4), shown('bread', 'haiku', 1, 9)]
talk = json.loads((LAB / 'tutor-card' / 'talk.json').read_text()); turns = talk if isinstance(talk, list) else talk.get('turns') or talk.get('talk'); out['open'] = dict(source='lab/tutor-card/talk.json', turns=turns)
high = lambda decl: 90 - 51.5 + decl; a, b = high(23.44), high(-23.44); s = lambda d: math.sin(math.radians(d)); out['torch'] = dict(june=round(a, 1), december=round(b, 1), june_squares=4, december_squares=round(4 * s(a) / s(b), 1), share=round(s(b) / s(a), 3)); out['days'] = dict(june=round(16 + 38 / 60, 1), december=round(7 + 50 / 60, 1))
line = lambda v: '[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in v) + ']' if isinstance(v, list) else json.dumps(v, ensure_ascii=False, separators=(',', ':'))
(HERE / 'data.json').write_text('{' + ',\n'.join(f'"{k}": {line(v)}' for k, v in out.items()) + '}\n'); print(out['quiz'], out['torch'], out['days'], (HERE / 'data.json').stat().st_size // 1024, 'KB'); [print(x['q'], x['options'], x['right']) for x in out['shown']]; None
