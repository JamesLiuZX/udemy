"""Which numbers stand in the text and not in the table that came before it, in the same chat?

    python3 lab/numbers-first/compare.py

By program, nobody marks anything here. A number counts as new when its digits are nowhere in the table of that chat.
10,470, 330 and 3% are new on purpose after "Ines has just said yes to the fair", unless the table had already worked them out."""
import collections, json, pathlib, re, sys
HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from importlib import import_module
wc = import_module("week-count")

by = wc.runs("numbers-first")
table = by["table: numbers"]
clean = lambda t: {n.replace(",", "") for n in wc.numbers(t)}
raw = lambda t: set(re.findall(r"\d+(?:\.\d+)?", wc.plain(t).replace(",", "")))
for arm in ("words: after the table", "words, for the stairs: after the table", "words, fair is a yes: after the table", "one sentence, second: after the table"):
    new, n = {}, 0
    for rep, r in sorted(by.get(arm, {}).items()):
        n += 1
        have = raw(table[rep]["text"])
        have |= {str(round(float(x))) for x in have}
        extra = sorted((n for n in clean(r["text"]) if n not in have), key=float)
        if extra:
            new[rep] = extra
    print(f"{arm}: {n} texts, {len(new)} with a number that the table does not have")
    for rep, e in new.items():
        print(f"   run {rep}: {', '.join(e)}")
    print("   ", dict(collections.Counter(x for e in new.values() for x in e)))
