"""Makes the second transcript of round two: the same planning day, but nobody notices that the machine wrote "sixty" where Kofi said "sixteen".

    python3 lab/forty-pages/nobody_noticed.py

Cut: the minute in which Mei reads the number out and Kofi puts it right (1:18:19 to 1:19:30), Mei's sentence about the chairs just before it, and "The chairs were always sixteen" near the end. Changed: the total, which now leaves the chairs out. The stamps after the cut move up, so that no gap shows.
"""
import re
from pathlib import Path

F = Path(__file__).resolve().parent / "files"
sec = lambda s: sum(int(x) * m for x, m in zip(s.split(":")[::-1], (1, 60, 3600)))
head, *turns = re.split(r"\n(?=\[\d:\d\d:\d\d\])", (F / "planning-day.txt").read_text().rstrip("\n"))
out, back = [], 0
for t in turns:
    at, who_what = sec(t[1:8]), t[10:]
    if sec("1:18:19") <= at <= sec("1:19:30"): back = sec("1:19:32") - sec("1:18:05"); continue
    if "The chairs were always sixteen" in t: continue
    if "And then there's the chairs. I wasn't here for the chairs." in t: who_what = who_what[:who_what.index(" And then there's the chairs.")]
    if "If I take the chairs down to sixteen" in t: who_what = "MEI: That's nine hundred and twelve, and four hundred, and a hundred. One thousand, four hundred and twelve, and the chairs come on top of that. I can live with that. I won't enjoy it, but I can live with it."
    at -= back; out.append(f"[{at // 3600}:{at % 3600 // 60:02d}:{at % 60:02d}] {who_what}")
text = head + "\n" + "\n".join(out) + "\n"
assert "sixteen chairs" not in text and "One, six" not in text and text.count("sixty new ones") == 1 and 912 + 400 + 100 == 1412
(F / "planning-day-nobody-noticed.txt").write_text(text); print(len(turns), "turns before,", len(out), "after;", len(text.split()), "words")
