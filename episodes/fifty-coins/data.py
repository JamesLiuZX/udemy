"""Numbers for the film, taken from the lab run so that the picture and the claims cannot drift apart.

    python3 episodes/fifty-coins/data.py        writes data.json (needs numpy)

flips: 50 strings of 504 characters, 1 = heads (up 1 percent), 0 = tails (down 1 percent), seed 2027, two years of 252 days.
Coin 0 is shown as number 50, so that the numbers on the coins run from 1 to 50 and the winner is number 30.
"""
import json, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[1] / "lab/coin-flips"))
from run import DAYS, SHOWN, paths  # noqa: E402

lab = json.loads((HERE.parents[1] / "lab/coin-flips/results.json").read_text())
flips = np.random.default_rng(SHOWN).integers(0, 2, size=(50, 2 * DAYS)); p = paths(np.random.default_rng(SHOWN), 50)
y1, y2 = p[:, DAYS] - 1, p[:, -1] / p[:, DAYS] - 1; win = int(np.argmax(y1))
assert win == lab["shown"]["winner"] == 30 and round(float(y1[win]), 4) == lab["shown"]["winner_year_one"] and round(float(y2[win]), 4) == lab["shown"]["winner_year_two"]
big = paths(np.random.default_rng(SHOWN), 500); b1 = big[:, DAYS] - 1
# The ten-year bet: Warren Buffett's letter for 2017, page 12, percent a year. Fund D was closed in 2017.
bet = {"years": list(range(2008, 2018)),
       "A": [-16.5, 11.3, 5.9, -6.3, 3.4, 10.5, 4.7, 1.6, -3.2, 12.2], "B": [-22.3, 14.5, 6.8, -1.3, 9.6, 15.2, 4.0, 2.5, 1.9, 10.6],
       "C": [-21.3, 21.4, 13.3, 5.9, 5.7, 8.8, 18.9, 5.4, -1.7, 15.6], "D": [-29.3, 16.5, 4.9, -6.3, 6.2, 14.2, 0.7, 1.4, 2.5, None],
       "E": [-30.1, 16.8, 11.9, -2.8, 9.1, 14.4, -2.1, -5.0, 4.4, 18.0], "S": [-37.0, 26.6, 15.1, 2.1, 16.0, 32.3, 13.6, 1.4, 11.9, 21.8]}
final = {"A": 21.7, "B": 42.3, "C": 87.7, "D": 2.8, "E": 27.0, "S": 125.8}
for k, v in final.items():
    g = np.prod([1 + x / 100 for x in bet[k] if x is not None]) * 100 - 100
    assert abs(g - v) < 0.5, (k, g, v)
out = {"flips": ["".join(map(str, r)) for r in flips], "winner": win, "bet": bet, "final": final,
       "lab": {k: lab["summary"][k] for k in ("50", "500")}, "shown": {k: v for k, v in lab["shown"].items() if k != "paths"},
       "mean_year_one": round(float(y1.mean()), 4), "mean_two_years": round(float((p[:, -1] - 1).mean()), 4)}
(HERE / "data.json").write_text(json.dumps(out))
# Year one of the same test with 500 coins, for the scene where the crowd grows: one bit a day, 32 bytes a coin.
import base64  # noqa: E402
f5 = np.random.default_rng(SHOWN).integers(0, 2, size=(500, 2 * DAYS))[:, :DAYS]
(HERE / "assets/five-hundred.json").write_text(json.dumps({"days": DAYS, "coins": 500, "best": round(float(b1.max()), 4), "winner": int(np.argmax(b1)), "bits": base64.b64encode(np.packbits(f5, axis=1).tobytes()).decode()}))
print({k: v for k, v in out.items() if k not in ("flips", "bet")}); print("500 coins, same seed: best", round(float(b1.max()), 4), "over 20%:", int((b1 > .2).sum()))
print("year one:", sorted(np.round(y1 * 100, 1))[::-1][:6], "...", sorted(np.round(y1 * 100, 1))[:4])
# The 2,000 repeats behind the averages: the best coin of each run, its first year and its second, in tenths of a percent.
from run import RUNS  # noqa: E402
one, two = [], []
for seed in range(RUNS):
    r = paths(np.random.default_rng(10_000 + seed), 50); g1, g2 = r[:, DAYS] - 1, r[:, -1] / r[:, DAYS] - 1; w = int(np.argsort(-g1)[0]); one.append(int(round(float(g1[w]) * 1000))); two.append(int(round(float(g2[w]) * 1000)))
i = next(i for i in range(RUNS) if (one[i], two[i]) == (round(float(y1[win]) * 1000), round(float(y2[win]) * 1000))); one.insert(0, one.pop(i)); two.insert(0, two.pop(i))       # the first dot looks like the run that the film shows
assert abs(np.median(one) / 1000 - lab["summary"]["50"]["best_year_one"]) < 0.002 and abs(np.median(two) / 1000 - lab["summary"]["50"]["same_one_year_two"]) < 0.002
(HERE / "assets/two-thousand.json").write_text(json.dumps({"y1": one, "y2": two}).replace(" ", ""))
for c in (30,):
    s = out["flips"][c]; print("coin 30 first days:", s[:24], "first heads then tails at day", s.index("10") + 1)
