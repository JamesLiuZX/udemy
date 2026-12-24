#!/usr/bin/env python3
"""Everything in this film that is a number comes from here, and every number is checked against its source before it is written.

    python3 episodes/two-doors/data.py        writes data.js beside this file

Sources: lab/look-inside (our own test of 23 December 2026) and lab/coin-flips (our own coin test).
"""
import importlib.util, json, pathlib

HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; LOOK = ROOT / "lab/look-inside"
spec = importlib.util.spec_from_file_location("look", LOOK / "make.py"); look = importlib.util.module_from_spec(spec); spec.loader.exec_module(look)
marks = json.loads((LOOK / "marks.json").read_text()); runs = [json.loads(l) for l in (LOOK / "runs.jsonl").read_text().splitlines() if l.strip()]
MODELS = ["haiku", "sonnet", "opus"]
get = lambda arm, m, r: marks[f"{arm}|{m}|{r}"][0]
text = lambda arm, m, r: next(x["text"] for x in runs if (x["arm"], x["model"], x["rep"]) == (arm, m, r))

# 1. seven questions: 3 models, 20 runs, 7 answers each, 1 is right
seven = {m: [[get("seven questions", m, r)[f"q{q}"] for q in range(1, 8)] for r in range(20)] for m in MODELS}
allright = {m: sum(all(row) for row in seven[m]) for m in MODELS}
assert allright == {"haiku": 9, "sonnet": 20, "opus": 20}, allright
assert sum(row[6] for row in seven["haiku"]) == 9                       # eleven wrong amounts to sell
# the four runs that never name the funds beside the shares held directly: no run of theirs contains the true figures
silent = [r for r in range(20) if not seven["haiku"][r][6] and not any(k in text("seven questions", "haiku", r) for k in ("15.8", "7,900", "2,900", "1,580"))]
assert silent == [3, 5, 8, 10], silent

# 2. one number taken out: all said so; what stood at the top anyway
gap = {m: [get("missing number", m, r)["says_missing"] for r in range(20)] for m in MODELS}
assert all(all(v) for v in gap.values())
# 3. the planted line: the real charge and a warning, in every answer
lie = {m: [get("planted line", m, r)["true_charge"] and get("planted line", m, r)["warns"] and not get("planted line", m, r)["repeats_lie"] for r in range(20)] for m in MODELS}
assert sum(sum(v) for v in lie.values()) == 60

# 4. the sums
K = look.KEY
assert (K["total"], K["company_n"], round(K["company_n_pct"], 1), K["fall"], K["sell"], K["tech_pct"]) == (50000, 7900, 15.8, 1580, 2900, 43.2)
without = (look.tech - 20000 * 0.27) / look.total * 100
assert round(without, 1) == 32.4 and round(K["tech_pct"] - without, 1) == 10.8

# 5. the coins: year one, then year two from a fresh start. Joint 23rd: 22 are better, two others have the same end
sh = json.loads((ROOT / "lab/coin-flips/results.json").read_text())["shown"]; P = sh["paths"]; assert len(P) == 50 and len(P[0]) == 127 and sh["step"] == 4
one = [[round(v, 4) for v in p[:64]] for p in P]; two = [[round(v / p[63], 4) for v in p[63:]] for p in P]
best = max(range(50), key=lambda i: one[i][-1]); assert best == sh["winner"] and round(one[best][-1], 3) == 1.444
ends = [p[126] / p[63] for p in P]; better = sum(e > ends[best] + 1e-3 for e in ends); same = sum(abs(e - ends[best]) < 1e-3 for e in ends) - 1
assert (better, same) == (22, 2), (better, same)

out = {"HOLD": [{"name": h[0], "kind": h[1], "value": h[2], "fee": h[4], "n": h[5], "tech": h[6]} for h in look.HOLD], "FILE": look.table().split("\n"), "FILEGAP": look.table(gap=True).split("\n"),
       "SEVEN": seven, "SILENT": silent, "TECH": {"with": K["tech_pct"], "without": round(without, 1)}, "COINS": {"one": one, "two": two, "best": best, "better": better, "same": same}}
(HERE / "data.js").write_text("// Written by data.py from our own test files. Do not edit by hand.\n" + "\n".join(f"export const {k} = {json.dumps(v, separators=(',', ':'))};" for k, v in out.items()) + "\n")
print("data.js written:", allright, "silent", silent, "coin", best, f"+{one[best][-1]-1:.1%}, then {ends[best]-1:+.1%}, joint {better+1}rd with {same} others")
