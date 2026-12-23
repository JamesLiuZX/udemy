"""Fifty trading strategies that are all coin flips. How good does the luckiest one look, and what does it do next?

Rules, fixed before the first run:
  - A "strategy" gains or loses 1% every trading day, decided by a fair coin. No skill anywhere.
  - Year one is 252 days. The best strategy is picked at the end of year one. Year two is 252 new flips.
  - The run we draw in films and articles is seed 2027, chosen in advance. The averages come from 2,000 other runs.

    python3 lab/coin-flips/run.py        writes results.json (needs numpy)
"""
import json
from pathlib import Path

import numpy as np

DAYS, MOVE, RUNS, SHOWN = 252, 0.01, 2000, 2027


def paths(rng, n):
    """Growth of 1.00 for n coin-flip strategies over two years: array (n, 505), starting at 1."""
    flips = rng.integers(0, 2, size=(n, 2 * DAYS)) * 2 - 1
    return np.concatenate([np.ones((n, 1)), np.cumprod(1 + MOVE * flips, axis=1)], axis=1)


def summary(n):
    best1, best2, over20, top5_1, top5_2 = [], [], [], [], []
    for seed in range(RUNS):
        p = paths(np.random.default_rng(10_000 + seed), n); y1, y2 = p[:, DAYS] - 1, p[:, -1] / p[:, DAYS] - 1
        order = np.argsort(-y1); best1.append(y1[order[0]]); best2.append(y2[order[0]]); over20.append((y1 > 0.20).sum()); top5_1.append(y1[order[:5]].mean()); top5_2.append(y2[order[:5]].mean())
    m = lambda x: round(float(np.median(x)), 4)
    return dict(strategies=n, best_year_one=m(best1), same_one_year_two=m(best2), share_of_runs_where_winner_loses_next_year=round(float(np.mean(np.array(best2) < 0)), 4),
                strategies_up_over_20pct=round(float(np.mean(over20)), 2), top_five_year_one=m(top5_1), top_five_year_two=m(top5_2))


if __name__ == "__main__":
    p = paths(np.random.default_rng(SHOWN), 50); y1, y2 = p[:, DAYS] - 1, p[:, -1] / p[:, DAYS] - 1; win = int(np.argmax(y1))
    out = dict(rules=__doc__.split("Rules, fixed before the first run:")[1].split("python3")[0].strip(), summary={str(n): summary(n) for n in (10, 50, 500)},
               shown=dict(seed=SHOWN, winner=win, winner_year_one=round(float(y1[win]), 4), winner_year_two=round(float(y2[win]), 4), above_zero_year_one=int((y1 > 0).sum()), up_over_20pct=int((y1 > 0.2).sum()),
                          rank_of_winner_in_year_two=int((y2 > y2[win]).sum()) + 1, paths=[[round(float(v), 4) for v in row[::4]] for row in p], step=4))
    Path(__file__).with_name("results.json").write_text(json.dumps(out))
    print(json.dumps({k: v for k, v in out["summary"].items()}, indent=1)); print({k: v for k, v in out["shown"].items() if k != "paths"})
