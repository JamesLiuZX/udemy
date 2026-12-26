"""Everything a program can count about the answers in runs.jsonl. No AI in here.

    python3 lab/own-voice/count.py            the tables; the numbers go to counted.json
    python3 lab/own-voice/count.py --real     only the check of the sum on real letters (needs no answers)

The sum is Burrows's Delta: take the hundred most common words of fourteen letter writers, look how often each comes in a text and in a writer's
letters, measure the gap in "usual differences between writers" (standard deviations), and take the mean of the hundred gaps. Small means alike.
"""
import collections
import json
import random
import re
import statistics as st
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
from books import marks, toks                              # noqa: E402

HER = "Elinore Stewart"; MODELS = ("haiku", "sonnet", "opus"); DRAWS = 1000
B, P, D = (json.loads((HERE / f).read_text()) for f in ("counts.json", "passages.json", "notes.json")); WORDS, N, C = B["words"], B["total"], B["counts"]; SIZE = B["piece"]
RATE = {k: [n / N[k] for n in v] for k, v in C.items()}; SD = [st.stdev(RATE[k][i] for k in C) for i in range(len(WORDS))]
SHOW = ("so", "but", "and", "had", "could", "i", "in", "of", "the", "by", "this", "an", "at")


def delta(vector, size, rate): return st.mean(abs(n / size - r) / s for n, r, s in zip(vector, rate, SD))
def nearest(vector, size, rates=RATE): d = {k: delta(vector, size, r) for k, r in rates.items()}; return min(d, key=d.get), d
def vector(words): c = collections.Counter(words); return [c[w] for w in WORDS]


def real():
    """Does the sum find the right writer of a real piece? The piece is taken out of its writer's own counts first."""
    right, total, own, others, wrong = 0, 0, [], [], []
    for k, ps in B["pieces"].items():
        for p in ps:
            who, d = nearest(p, SIZE, {**RATE, k: [(a - b) / (N[k] - SIZE) for a, b in zip(C[k], p)]}); total += 1; right += who == k
            if who != k: wrong.append((k, who))
            (own if k == HER else others).append(d[HER])
    f = B["first_book"]; first = {**RATE, HER: [n / f["total"] for n in f["counts"]]}; later = [nearest(p, SIZE, first)[0] for p in B["second_book"]]; r2 = lambda x: round(x, 2)
    return dict(writers=len(C), pieces=total, right=right, her_pieces=len(own), her_right=len(own) - sum(k == HER for k, _ in wrong), named_her_wrongly=sum(w == HER for _, w in wrong), second_book_pieces=len(later), second_book_named_her=later.count(HER),
                own_median=r2(st.median(own)), own_range=[r2(min(own)), r2(max(own))], others_median=r2(st.median(others)), others_lowest=r2(min(others)))


def bare(t): return re.sub(r"(?im)^\W*subject\b.*$", "", t).replace("**", "").strip()                      # the line for the subject and stars for bold type are not her words
def runs_of(words, n): return {tuple(words[i:i + n]) for i in range(len(words) - n + 1)}


def draws(items, seed=1):
    """For every letter one of its three answers, a thousand times: always the same sixteen letters and about the same length. The same draws for every version."""
    rng = random.Random(seed); return [[(i, rng.choice(MODELS), 0) for i in items] for _ in range(DRAWS)]


def swap(x, y, times=2000):
    """Could the gap between two versions be luck? Swap their answers to the same job at random and see how often the gap gets at least as big."""
    ks = sorted(set(x) & set(y)); vx, vy = ({k: (vector(t[k]), len(t[k])) for k in ks} for t in (x, y)); add = lambda vs: ([sum(c) for c in zip(*(v for v, _ in vs))], sum(n for _, n in vs)); gap = lambda a, b: delta(*add(a), RATE[HER]) - delta(*add(b), RATE[HER])
    seen = gap([vx[k] for k in ks], [vy[k] for k in ks]); rng = random.Random(5); n = 0
    for _ in range(times):
        f = [rng.random() < .5 for _ in ks]; n += abs(gap([(vx if c else vy)[k] for c, k in zip(f, ks)], [(vy if c else vx)[k] for c, k in zip(f, ks)])) >= abs(seen)
    return round(seen, 3), round(n / times, 4)


def table(part, R):
    arms = [a for a in dict.fromkeys(r["arm"] for r in R) if a.startswith(part + ": ")]; T = {a: {(r["item"], r["model"], r["rep"]): toks(bare(r["text"])) for r in R if r["arm"] == a} for a in arms}; raw = {a: [bare(r["text"]) for r in R if r["arm"] == a] for a in arms}
    if part == "letters": T["original"] = {(i, m, 0): toks(P["letters"][i]) for i in P["letters"] for m in MODELS}; raw["original"] = list(P["letters"].values())
    out, D_, plain, five = {}, {}, f"{part}: plain", f"{part}: five"; ds = draws(list(P["letters"])) if part == "letters" else None
    for a, t in T.items():
        d, who = [], collections.Counter()
        for pick in (ds or [list(t)]):
            w = [x for k in pick for x in t.get(k, [])]; n, g = nearest(vector(w), len(w)); d.append(g[HER]); who[n] += 1
        D_[a] = d; all_ = collections.Counter(x for v in raw[a] for x in toks(v)); total = sum(all_.values()); m = collections.Counter()
        for x in raw[a]: m.update(marks(x))
        out[a] = dict(texts=len(raw[a]), words=total, delta=round(st.mean(d), 3), hers=round(who[HER] / len(d), 3), nearest=who.most_common(3), by_model={mo: (n, round(g[HER], 3)) for mo in MODELS if (w := [x for k in sorted(t) if k[1] == mo for x in t[k]]) for n, g in [nearest(vector(w), len(w))]},
                      per_sentence=round(m["words"] / max(1, m["sentences"]), 1), **{k: round(1000 * m[k] / m["words"], 2) for k in ("contractions", "commas", "semicolons", "colons", "dashes", "brackets", "exclamations", "questions", "pet", "costume")}, **{k + "_n": m[k] for k in ("pet", "brackets", "exclamations", "dashes")},
                      small={w: round(1000 * all_[w] / total, 1) for w in SHOW})
    for a in out:
        if plain in T: out[a]["nearer_than_plain"] = round(sum(x < y for x, y in zip(D_[a], D_[plain])) / len(D_[a]), 3); out[a]["against_plain"] = swap(T[a], T[plain]) if a != plain else None
        if five in T: out[a]["nearer_than_five"] = round(sum(x < y for x, y in zip(D_[a], D_[five])) / len(D_[a]), 3); out[a]["against_five"] = swap(T[a], T[five]) if a != five else None
        if "original" in out and plain in T: out[a]["way"] = round((out[plain]["delta"] - out[a]["delta"]) / (out[plain]["delta"] - out["original"]["delta"]), 3)
    return out


def copied(R):
    """Lines taken from the passages the AI was given (five words or more in a row that are not in the notes), and from the real letter it never saw (six or more)."""
    best = [toks(t) for t in P["best"].values()]; sets = {s: [toks(x["text"]) for x in v] for s, v in P["sets"].items()}; out = {}
    for r in R:
        part, arm = r["arm"].split(": "); w = toks(bare(r["text"])); notes = [toks(x) for x in D[part][r["item"]]] if r["item"] in D.get(part, {}) else []; known = lambda n: set().union(*(runs_of(x, n) for x in notes))
        given = best if arm in ("best", "page", "page and list") else sets[r["set"]] if r.get("set") else best + [x for v in sets.values() for x in v]; hit = (runs_of(w, 5) & set().union(*(runs_of(x, 5) for x in given))) - known(5)
        o = out.setdefault(r["arm"], dict(texts=0, borrowed=0, from_original=0, lines=collections.Counter())); o["texts"] += 1; o["borrowed"] += bool(hit); o["lines"].update(" ".join(h) for h in hit)
        if part == "letters": o["from_original"] += bool((runs_of(w, 6) & runs_of(toks(P["letters"][r["item"]]), 6)) - known(6))
    return {a: dict(o, lines=o["lines"].most_common(8)) for a, o in out.items()}


if __name__ == "__main__":
    res = dict(real=real(), her={**{k: (round(1000 * v / B["marks"][HER]["words"], 2) if k not in ("words", "sentences") else v) for k, v in B["marks"][HER].items()}, "per_sentence": round(B["marks"][HER]["words"] / B["marks"][HER]["sentences"], 1), "small": {w: round(1000 * RATE[HER][WORDS.index(w)], 1) for w in SHOW}},
               others_small={w: round(1000 * st.mean(RATE[k][WORDS.index(w)] for k in C if k != HER), 1) for w in SHOW}); print(json.dumps(res["real"]))
    print("her small words", res["her"]["small"]); print("the 13 others  ", res["others_small"])
    if "--real" in sys.argv: sys.exit()
    f = HERE / (next((x for x in sys.argv[1:] if x.endswith(".jsonl")), "runs.jsonl")); R = [r for r in map(json.loads, f.read_text().splitlines()) if r["arm"].startswith(("letters: ", "mails: "))]
    for part in ("letters", "mails"):
        t = res[part] = table(part, R); print(f"\n{part}\n" + "arm".ljust(22) + "".join(h.rjust(9) for h in ("texts", "words", "delta", "hers", ">plain", ">five", "way", "sent.", "contr", "comma", "semi", "dash", "brack", "excl", "quest", "pet", "costume")))
        for a, o in sorted(t.items(), key=lambda x: x[1]["delta"]):
            print(a.ljust(22) + "".join(str(o.get(k, "")).rjust(9) for k in ("texts", "words", "delta", "hers", "nearer_than_plain", "nearer_than_five", "way", "per_sentence", "contractions", "commas", "semicolons", "dashes", "brackets", "exclamations", "questions", "pet", "costume")))
        print("\nsmall words".ljust(23) + "".join(w.rjust(8) for w in SHOW)); [print(a.ljust(22) + "".join(str(o["small"][w]).rjust(8) for w in SHOW)) for a, o in t.items()]
        print("\nnearest writer; by model; gap to plain and to five with the share of swaps that gave as much"); [print(a.ljust(22), o["nearest"], o["by_model"], o.get("against_plain"), o.get("against_five")) for a, o in t.items()]
    res["copied"] = copied(R); print(); [print(a.ljust(22), {k: v for k, v in o.items() if k != "lines"}, o["lines"][:4]) for a, o in res["copied"].items()]
    (HERE / "counted.json").write_text(json.dumps(res, indent=1, ensure_ascii=False) + "\n")
