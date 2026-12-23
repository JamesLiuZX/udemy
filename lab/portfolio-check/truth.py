"""The right answers for the sample portfolio, and what each mistake would give instead.

    python3 lab/portfolio-check/truth.py
"""
import csv
import json
from pathlib import Path

HERE = Path(__file__).parent
FX = {"SGD": 1.0, "USD": 1.30, "GBP": 1.72, "GBp": 0.0172, "HKD": 0.167}
SIX = {"World": 5.99 + 4.04 + 3.96 + 2.89 + 2.00 + 1.57 + 1.60, "US Index": 8.23 + 5.55 + 5.44 + 3.96 + 2.74 + 2.16 + 2.20, "US Tech": 8.36 + 7.38 + 5.78 + 4.08 + 3.27 + 3.07 + 2.86}
APPLE = {"World": 5.99, "US Index": 8.23, "US Tech": 7.38}


def rows():
    return list(csv.DictReader((HERE / "export.csv").open()))


def worth(rs, fx=FX):
    return sum(float(r["Value"]) * fx[r["Currency"]] for r in rs)


def look_through(rs, table):
    """Singapore dollars in the named companies: the direct Apple shares, plus the funds' slices."""
    s = 0
    for r in rs:
        v = float(r["Value"]) * FX[r["Currency"]]
        s += v if r["Name"] == "Apple" else next((v * pct / 100 for k, pct in table.items() if r["Name"].startswith(k)), 0)
    return s


def truth():
    rs = rows(); once = [r for i, r in enumerate(rs) if r not in rs[:i]]; t = worth(once); six = look_through(once, SIX); apple = look_through(once, APPLE)
    pence = dict(FX, GBp=1.72)
    return dict(total=round(t, 2), six=round(six, 2), six_pct=round(100 * six / t, 2), loss_30=round(six * .3, 2), apple=round(apple, 2), apple_pct=round(100 * apple / t, 2),
                wrong=dict(repeated_row_counted=round(worth(rs), 2), pence_as_pounds=round(worth(once, pence), 2), both=round(worth(rs, pence), 2), penny_share_left_out=round(t - 384.80 * 1.72, 2),
                           direct_apple_only_pct=round(100 * 11573.25 / t, 2), funds_only_pct=round(100 * (six - 11573.25) / t, 2)),
                rows={r["Name"] + " " + r["Currency"]: round(float(r["Value"]) * FX[r["Currency"]], 2) for r in once})


if __name__ == "__main__":
    print(json.dumps(truth(), indent=1))
