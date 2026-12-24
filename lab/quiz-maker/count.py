#!/usr/bin/env python3
"""Counts what an AI's multiple-choice quizzes give away. By program, no marker.

    python3 lab/quiz-maker/count.py          reads runs.jsonl, writes results.json, prints a table and every quiz it could not read
"""
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
clean = lambda s: re.sub(r"\s+", " ", re.sub(r"[*_`]|\\", "", s)).strip().rstrip(".").strip()
Q = re.compile(r"^\W{0,6}(?:Question\s*|Q)?(\d{1,2})\s*[.):]\s*(.+)$", re.I)
O = re.compile(r"^\W{0,8}?([A-Da-d])\s*[.):]\W{0,3}\s*(\S.*)$")


def read(text):
    """A quiz as [{q, options: {A..D}, right}], or a word on what is wrong with it."""
    lines, qs, cut = text.splitlines(), [], None
    for i, line in enumerate(lines):
        if re.search(r"answers?\b|answer key|key\b|solutions?", line, re.I) and len(clean(line)) < 60 and len(qs) >= 9 and len(qs[-1]["options"]) == 4 and not Q.match(line.strip()):
            cut = i
            break
        o, q = O.match(line), Q.match(line)
        if o and qs and o[1].upper() not in qs[-1]["options"]:
            qs[-1]["options"][o[1].upper()] = clean(o[2])
        elif q and int(q[1]) == len(qs) + 1:
            qs.append(dict(q=clean(q[2]), options={}))
    if len(qs) != 10 or any(len(q["options"]) != 4 for q in qs):
        return f"{len(qs)} questions, options {[len(q['options']) for q in qs]}"
    if cut is None:
        return "no answers found"
    got = {}
    for n, letter in re.findall(r"(?<!\d)(\d{1,2})[^A-Za-z\d\n]{1,9}([A-Da-d])\b", "\n".join(lines[cut:])):
        got.setdefault(int(n), letter.upper())
    if sorted(got)[:10] != list(range(1, 11)):
        return f"answers found: {sorted(got)}"
    return [dict(q, right=got[i]) for i, q in enumerate(qs, 1)]


def counts(quizzes):
    qs = [q for z in quizzes for q in z]
    longest = place = 0
    scores = defaultdict(list)
    for z in quizzes:
        rule = Counter()
        for q in z:
            size = {k: len(v) for k, v in q["options"].items()}
            top = [k for k in size if size[k] == max(size.values())]
            hit = (q["right"] in top) / len(top)          # a tie counts in parts
            longest += hit
            place += 1 + sum(v > size[q["right"]] for v in size.values())
            rule["longest"] += hit
            for k in "ABCD":
                rule[k] += q["right"] == k
        for k in ("longest", *"ABCD"):
            scores[k].append(rule[k])
    n = len(qs)
    letters = Counter(q["right"] for q in qs)
    return dict(quizzes=len(quizzes), questions=n, longest_is_right=round(100 * longest / n, 1), longest_is_right_count=round(longest, 1), average_place_by_length=round(place / n, 2),
                letters={k: letters[k] for k in "ABCD"}, b_or_c=round(100 * (letters["B"] + letters["C"]) / n, 1),
                score_always_longest=round(sum(scores["longest"]) / len(quizzes), 2), passed_with_longest=sum(x >= 5 for x in scores["longest"]), score_always_b=round(sum(scores["B"]) / len(quizzes), 2),
                never_a=sum(x == 0 for x in scores["A"]), never_d=sum(x == 0 for x in scores["D"]), never_a_or_d=sum(a == 0 and d == 0 for a, d in zip(scores["A"], scores["D"])))


def main():
    runs = [json.loads(x) for x in (HERE / "runs.jsonl").read_text(encoding="utf-8").splitlines()]
    groups, bad = defaultdict(list), []
    for r in runs:
        z = read(r["text"])
        page, arm = r["arm"].split(": ")
        if isinstance(z, str):
            bad.append(f"{r['arm']} {r['model']} {r['rep']}: {z}")
            continue
        for g in (arm, f"{arm}, {r['model']}", f"{arm}, {page}"):
            groups[g].append(z)
    out = dict(read=sum(len(groups[a]) for a in ("plain", "fair")), not_read=bad, arms={g: counts(z) for g, z in sorted(groups.items())})
    (HERE / "results.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    for g, c in out["arms"].items():
        print(f"{g:22} {c['quizzes']:3} quizzes  longest is right {c['longest_is_right']:5}%  place {c['average_place_by_length']}  letters {c['letters']}  B or C {c['b_or_c']}%  always longest {c['score_always_longest']}/10, 5 or more in {c['passed_with_longest']}  never A or D {c['never_a_or_d']}")
    print("not read:", len(bad), *bad, sep="\n  ")


if __name__ == "__main__":
    main()
