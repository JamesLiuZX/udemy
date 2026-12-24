"""Counts by program, for every test that uses the week of bookings (3-week.csv).

    python3 lab/week-count.py no-reason stairs numbers-first own-mistake office

For each arm: the words, the numbers, and the total of last week's confirmed bookings. The right one is 7,370.
Nobody marks anything here. The marks of the blind readers are in marks.json of each test."""
import json, re, sys, collections, pathlib
LAB = pathlib.Path(__file__).parent
NUM = re.compile(r"(?<![\w.,/-])[£$€]?((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)(?![\w,]\d|\w)")
SLIPS = {"7,270", "7,470", "7,870", "7,360", "7,380", "7,170", "7,570", "7,350", "7,390"}   # near the right one, and nowhere in the sheet


def plain(t):
    return re.sub(r"[*_`|#>]", " ", t.replace("\u2212", "-").replace("\u2013", "-").replace("\u2014", " - "))


def numbers(t):
    """every number that a reader has to take in; dates such as 22-28 February and booking numbers do not count"""
    t = plain(t)
    t = re.sub(r"T-?\d{4}", " ", t)
    t = re.sub(r"\b\d{1,2}(?:st|nd|rd|th)?\s*(?:-|to|and)\s*\d{1,2}(?:st|nd|rd|th)?\s+(?:Feb|February|Mar|March)\b", " ", t)
    t = re.sub(r"\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Feb|February|Mar|March)\b", " ", t)
    return [m.group(1) for m in NUM.finditer(t)]


def runs(test):
    by = collections.defaultdict(dict)
    for l in (LAB / test / "runs.jsonl").open(encoding="utf8"):
        r = json.loads(l)
        by[r["arm"]][r["rep"]] = r
    return by


if __name__ == "__main__":
    for test in sys.argv[1:]:
        print(f"\n{test}")
        by = runs(test)
        for arm in by:
            rs = [by[arm][k] for k in sorted(by[arm])]
            words = [len(plain(r["text"]).split()) for r in rs]
            nums = [len(numbers(r["text"])) for r in rs]
            wrong = {}
            for r in rs:
                have = set(numbers(r["text"]))
                bad = sorted(have & SLIPS)
                if bad or "7,370" not in have and "7370" not in have:
                    wrong[r["rep"]] = ", ".join(bad) or "none given"
            print(f"  {arm:44} n {len(rs):3}  words {min(words):4} to {max(words):4}, mean {sum(words)/len(words):5.0f}"
                  f"   numbers {min(nums):3} to {max(nums):3}, mean {sum(nums)/len(nums):4.1f}   without 7,370 or with a slip: {len(wrong)} {wrong or ''}")
