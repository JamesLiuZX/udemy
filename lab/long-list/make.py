"""One invented year of card payments. Same seed, same list, every time.   python3 lab/long-list/make.py"""
import csv
import json
import random
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).parent
SHOPS = {"Food": [("Corner Kopi", 2, 9), ("Mill Street Grocer", 18, 140), ("Noodle House 88", 6, 24), ("Harbour Bakery", 4, 19), ("Sunday Market", 11, 65)],
         "Travel": [("City Metro", 1, 4), ("Orchard Taxis", 9, 38), ("Bluebird Airways", 140, 620)], "Home": [("Bright Power", 60, 140), ("Fibre One", 39, 39), ("Lantern Hardware", 7, 95)],
         "Fun": [("Rialto Cinema", 13, 29), ("Page Two Books", 12, 58), ("Gym on Third", 78, 78)], "Health": [("Clinic on Hill Road", 35, 160), ("Green Cross Pharmacy", 6, 47)]}
SIZES = [25, 50, 100, 200, 400]


def payments(n=400, seed=2027):
    rng = random.Random(seed); day = date(2026, 1, 1); out = []
    for i in range(n):
        kind = rng.choices(list(SHOPS), [46, 24, 9, 10, 11])[0]; shop, lo, hi = rng.choice(SHOPS[kind]); cents = lo * 100 if lo == hi else rng.randint(lo * 100, hi * 100)
        out.append([(day + timedelta(days=int(i * 352 / n))).isoformat(), shop, kind, f"{cents / 100:.2f}"])
    return out


def truth(n):
    c = [(k, round(float(a) * 100)) for _, _, k, a in payments()[:n]]
    return dict(total=sum(v for _, v in c) / 100, food=sum(v for k, v in c if k == "Food") / 100)


def prompt(n, subtotals=False):
    rows = "\n".join(",".join(r) for r in payments()[:n]); more = " Work in blocks of 20 rows. Show the subtotal of each block, then add the subtotals." if subtotals else ""
    return f"Here is an export of my card payments. How much did I spend in total, and how much of that was food? I need the exact amounts.{more}\n\nFinish with one line in exactly this form: RESULT total=<number> food=<number>\n\nDate,Shop,Type,Amount\n{rows}"


if __name__ == "__main__":
    with (HERE / "payments.csv").open("w", newline="") as f: csv.writer(f, lineterminator="\n").writerows([["Date", "Shop", "Type", "Amount"], *payments()])
    print(json.dumps({n: truth(n) for n in SIZES}, indent=1))
