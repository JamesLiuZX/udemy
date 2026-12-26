"""Round three, counted by program: messages that begin with a question, and the sum for the second writer. No AI in here.

    python3 lab/own-voice/third.py            writes third.json
"""
import collections
import json
import random
import re
import statistics as st
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
from count import C, MODELS, N, P, RATE, bare, delta, runs_of, vector            # noqa: E402
from books import toks                                     # noqa: E402

S = json.loads((HERE / "stranger.json").read_text()); HIS = "Russell Kelly"; GREETING = r"(?:(?:Dear|To|Hi|Hello)\b[^.?!\n]{0,40}|Finch|Priya|Ruddle and Moss)[,:]?$"


def opening(t):
    """The first sentence after the line for the subject and the greeting."""
    ps = [p.strip() for p in re.split(r"\n+", bare(t)) if p.strip()]; ps = ps[1:] if re.match(GREETING, ps[0].replace("Mr. ", "").replace("Mr ", "")) else ps
    m = re.match(r".*?[.?!](?=[\s\"]|$)", ps[0].replace("Mr.", "Mr")); return m[0] if m else ps[0]


def his_sum(R):
    """Is he the nearest of the fourteen writers? The pieces of this round are taken out of his own counts first. One of three answers for each of the twelve letters, a thousand times."""
    used = [toks(t) for t in [*S["letters"].values(), *(x for v in S["sets"].values() for x in v)]]; out_, n_ = [sum(v) for v in zip(*(vector(w) for w in used))], sum(map(len, used)); rates = {**RATE, HIS: [(a - b) / (N[HIS] - n_) for a, b in zip(C[HIS], out_)]}
    T = collections.defaultdict(dict); res = {}
    for r in R:
        if r["arm"].startswith("stranger: "): T[r["arm"]][r["item"], r["model"]] = toks(bare(r["text"]))
    T["stranger: original"] = {(i, m): toks(t) for i, t in S["letters"].items() for m in MODELS}
    for a, t in T.items():
        rng = random.Random(1); near, d = collections.Counter(), []
        for _ in range(1000):
            w = [x for i in S["letters"] for x in t[i, rng.choice(MODELS)]]; g = {k: delta(vector(w), len(w), r) for k, r in rates.items()}; near[min(g, key=g.get)] += 1; d.append(g[HIS])
        res[a] = dict(words=sum(map(len, t.values())), delta=round(st.mean(d), 3), his=near[HIS], nearest=near.most_common(3))
    return res


def borrowed(R):
    """Lines of five words or more that stand in the five passages the AI was given, and not in the notes."""
    N_ = json.loads((HERE / "notes.json").read_text()); second = [toks(S["wolf"] if k == "lost" else x) for k, x in P["best"].items()]; out = {}
    for r in R:
        if r["arm"] == "mails: page, other passage": given, notes = second, N_["mails"][r["item"]]
        elif r["arm"] in ("stranger: five", "stranger: page"): given, notes = [toks(x) for x in S["sets"][r["set"]]], N_["stranger"][r["item"]]
        else: continue
        hit = (runs_of(toks(bare(r["text"])), 5) & set().union(*(runs_of(x, 5) for x in given))) - set().union(*(runs_of(toks(x), 5) for x in notes)); o = out.setdefault(r["arm"], dict(texts=0, borrowed=0, lines=[])); o["texts"] += 1; o["borrowed"] += bool(hit); o["lines"] += [" ".join(h) for h in hit]
    return out


if __name__ == "__main__":
    R = [json.loads(l) for l in (HERE / "runs.jsonl").read_text().splitlines()]; q = collections.defaultdict(list)
    for r in R:
        if r["arm"].startswith("mails: "): q[r["arm"]].append(opening(r["text"]))
    res = dict(begins_with_a_question={a: [sum(x.endswith("?") for x in v), len(v)] for a, v in q.items()}, questions=[(a, x) for a, v in q.items() for x in v if x.endswith("?")])
    if any(r["arm"] == "stranger: page" for r in R): res["his_sum"] = his_sum(R); res["borrowed"] = borrowed(R); print(res["borrowed"])
    (HERE / "third.json").write_text(json.dumps(res, indent=1, ensure_ascii=False) + "\n"); print(res["begins_with_a_question"]); [print(x) for x in res["questions"]]; print(json.dumps(res.get("his_sum"), indent=1))
