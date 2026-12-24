"""Are the time stamps in the answers right? Every stamp is looked up in the transcript, and for the twelve planted decisions we check whether it leads to the place where the thing was said.

    python3 lab/forty-pages/stamps.py [--all]       --all prints every stamp that leads somewhere else
"""
import collections
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sec = lambda s: sum(int(x) * m for x, m in zip(s.split(":")[::-1], (1, 60, 3600)))
TURNS = [sec(m) for m in re.findall(r"^\[(\d:\d\d:\d\d)\]", (HERE / "files/planning-day.txt").read_text(), re.M)]
# where each thing is talked about: first the early place, then the late one (PLAN.md has the same table)
PLACES = {
    "helpers": (r"(four|4|17 May|summer).*helper|helper.*(start|17 May|four|lift|find)", [("0:02:20", "0:06:20"), ("1:14:30", "1:16:45")]),
    "phone": (r"weekend phone|phone rota|phone list", [("0:06:20", "0:09:12")]),
    "deposit": (r"deposit|per cent|%", [("0:09:09", "0:12:05"), ("1:19:50", "1:22:45")]),
    "barn": (r"barn|Overy", [("0:12:50", "0:17:35"), ("1:26:20", "1:28:45")]),
    "chairs": (r"(sixteen|16|sixty|60)\b.*chair|chair.*\b(sixteen|16|sixty|60)\b|new chairs|replacement chairs", [("0:17:30", "0:19:05"), ("1:17:00", "1:19:15")]),
    "boards": (r"(24|twenty-four|lawn|ground|order).*\bboards?\b", [("0:19:50", "0:21:50")]),
    "late": (r"after (eight|8)|late.*(collect|pick|evening)|\b80\b|eighty", [("0:23:05", "0:26:05")]),
    "trailer": (r"trailer.*(garage|light|hook|lamp|with the van)|(garage|light|hook).*trailer", [("0:35:20", "0:37:10")]),
    "tent": (r"sailmaker", [("0:44:20", "0:48:20")]),
    "august": (r"28.{0,12}30|last weekend (of|in) August|three (who|people|enquir|ask)", [("0:58:00", "1:01:55")]),
    "open_day": (r"open day.*(23 May|page|plan)|(23 May|page|plan).*open day", [("1:09:55", "1:17:15")]),
    "first_aid": (r"first.aid", [("1:29:55", "1:33:15")]),
}
STAMP = re.compile(r"(?<![\d:])(\d:\d\d:\d\d|\d\d?:\d\d)(?![\d:])")


def main():
    n = collections.Counter(); where = collections.defaultdict(collections.Counter); odd = []; per = []; nowhere = []
    for r in map(json.loads, (HERE / "runs.jsonl").read_text().splitlines()):
        if r["arm"] != "day: line": continue
        with_stamp = rows = 0
        for line in r["text"].splitlines():
            stamps = [s for s in STAMP.findall(line) if s.count(":") == 2 or sec(s) > 0]
            if not re.search(r"^\s*(\||[-*]|\d+\.)", line) or re.match(r"^\s*\|[\s\-:|]+\|\s*$", line): continue
            rows += 1; with_stamp += bool(stamps)
            for s in stamps:
                t = sec(s) if s.count(":") == 2 else sec(s + ":00") if sec(s) < 120 else sec(s)
                n["stamps"] += 1; n["exist"] += t in TURNS
                if t not in TURNS: nowhere.append((r["rep"], s, line.strip()[:170]))
            for item, (word, spans) in PLACES.items():
                if not stamps or re.search(r"1,764|T-shirt|Marlow", line) or not re.search(word, STAMP.sub("", line), re.I): continue          # a sum of all the shopping is about four things at once
                ts = [sec(s) for s in stamps]; hit = [i for i, (a, b) in enumerate(spans) if any(sec(a) <= t <= sec(b) for t in ts)]
                where[item]["lines"] += 1; where[item]["right place"] += bool(hit); where[item]["last word"] += (len(spans) - 1) in hit
                if not hit: odd.append((r["rep"], item, stamps, line.strip()[:170]))
        per.append((r["rep"], rows, with_stamp))
    print(f"{n['stamps']} time stamps in {len(per)} answers, {n['exist']} of them stand in the transcript"); print("lines with a stamp:", sum(p[2] for p in per), "of", sum(p[1] for p in per))
    for k, c in where.items(): print(f"{k:10} lines about it: {c['lines']:3}  stamp in the right passage: {c['right place']:3}  where it was settled last: {c['last word']:3}")
    print("all twelve:", sum(c["lines"] for c in where.values()), "lines,", sum(c["right place"] for c in where.values()), "in the right passage")
    if "--all" in sys.argv:
        for o in nowhere: print("   NOT IN THE TRANSCRIPT", *o)
        for o in odd: print("  ", *o)


if __name__ == "__main__": main()
