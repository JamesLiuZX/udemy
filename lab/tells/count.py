"""Counts the things that are said to give an AI away: in our own letters by Claude, and in office mail that people wrote. No AI in here.

    curl -s -L -A "studio-research/1.0" https://www.cs.cmu.edu/~enron/enron_mail_20150507.tar.gz | python3 -I lab/tells/count.py people      reads the stream, keeps only totals (people.json)
    python3 lab/tells/count.py            our own letters, her letters, and the table (results.json)

The mail of the firm Enron became public in an American investigation in 2003. It is private mail of real people: nothing of it is stored, printed or shown to a model, only the totals are kept.
"""
import collections
import email
import hashlib
import json
import re
import statistics as st
import sys
import tarfile
from pathlib import Path

HERE = Path(__file__).resolve().parent; LAB = HERE.parent
word = r"[A-Za-z][A-Za-z'’-]*"; few = rf"{word}(?: {word}){{0,2}}"                       # one to three words
TELLS = {
    "long dash": r"—|(?<=[A-Za-z,.!?)\"”'’]) ?--+ ?(?=[A-Za-z\"“'‘])|(?<=[A-Za-z,.!?)\"”'’]) [–-] (?=[A-Za-z\"“'‘])",
    "I hope this / hope you are well": r"\bI hope (?:this|that this)\b|\bhope (?:this (?:e-?mail|message|note|letter)|you(?:'re| are)|all is) (?:finds|well|doing)",
    "three in a row": rf"\b{few}, {few},? (?:and|or) {word}",
    "not X but Y": r"\bnot (?:just|only|merely|simply)\b[^.!?\n]{1,80}\b(?:but|it's|it is)\b|\b(?:it|this|that)(?:'s| is| was) not [^.!?;:\n]{1,60}[,;:—-] ?(?:it|this|that)(?:'s| is| was)\b|\bisn't [^.!?;:\n]{1,60}[,;:—-] ?(?:it|this|that)(?:'s| is)\b",
    "exclamation mark": r"!", "bracket": r"\(", "colon": r":(?=\s)", "semicolon": r";", "bold type": r"\*\*[^*\n]+\*\*",
    "contraction": r"\b\w+(?:n['’]t|['’](?:m|re|ve|ll|d))\b|\b(?:it|that|there|what|let|he|she|here|who|where)['’]s\b",
    "thank you / thanks": r"\b(?:thank you|thanks)\b", "sorry / apologise": r"\b(?:sorry|apologi[sz]e|apolog(?:y|ies))\b", "let me know": r"\blet (?:me|us) know\b", "I understand": r"\b(?:I|we) (?:completely |fully )?understand\b", "please": r"\bplease\b"}
TELLS = {k: re.compile(v, re.I) for k, v in TELLS.items()}
words = lambda t: re.findall(word, t)


class Total:
    def __init__(self): self.n = self.words = 0; self.hits, self.holds, self.lengths = collections.Counter(), collections.Counter(), collections.Counter()

    def add(self, t):
        self.n += 1; self.words += len(words(t))
        for k, r in TELLS.items():
            c = len(r.findall(t)); self.hits[k] += c; self.holds[k] += bool(c)
        for s in re.split(r"(?<=[.!?])[\"')\]]*\s+|\n\s*\n|\n(?=[A-Z-])", re.sub(r"\b(Mr|Mrs|Ms|Dr|St|No)\.", r"\1", t)):
            if len(words(s)) > 1: self.lengths[min(len(words(s)), 80)] += 1

    def out(self):
        ls = [k for k, v in self.lengths.items() for _ in range(v)]
        return dict(texts=self.n, words=self.words, per_text=round(self.words / max(1, self.n)), sentence=round(st.mean(ls), 1) if ls else None, sentence_spread=round(st.pstdev(ls), 1) if ls else None, per_1000={k: round(1000 * self.hits[k] / max(1, self.words), 2) for k in TELLS}, in_how_many={k: round(100 * self.holds[k] / max(1, self.n), 1) for k in TELLS}, hits=dict(self.hits))


CUT = re.compile(r"(?m)^[ \t>]*(?:-+ ?Original Message|-{5,}.*Forwarded by|-+ ?Forwarded|_{10,}|\"?[^\n]{0,80}\"? (?:wrote|writes):|From:\s|To:\s.*\n\s*cc:)|^.{0,60}\d\d?/\d\d?/\d{2,4} \d\d?:\d\d (?:AM|PM)")


def own_part(body):
    """What the sender wrote himself: without quoted and forwarded mail, tables and attachments."""
    m = CUT.search(body); t = body[:m.start()] if m else body; t = "\n".join(l.rstrip() for l in t.replace("\r", "").replace("=20", "").replace("=\n", "").split("\n") if not re.match(r"\s*>|\s*<<|\s*\[?image|\s*[-=_*]{4,}\s*$", l)).strip()
    solid = re.sub(r"\s", "", t); return t if solid and sum(c.isalpha() for c in solid) >= .75 * len(solid) else ""


def people():
    T, seen, why, years = Total(), set(), collections.Counter(), collections.Counter()
    with tarfile.open(fileobj=sys.stdin.buffer, mode="r|gz") as tar:
        for f in tar:
            p = f.name.split("/")
            if not f.isfile() or len(p) < 4 or "sent" not in p[2].lower(): continue
            why["in sent folders"] += 1; m = email.message_from_bytes(tar.extractfile(f).read()); b = m.get_payload()
            if not isinstance(b, str): why["no text"] += 1; continue
            t = own_part(b); n = len(words(t))
            if not 20 <= n <= 400: why["under 20 or over 400 words of their own"] += 1; continue
            h = hashlib.sha1(re.sub(r"\W+", "", t.lower()).encode()).digest()
            if h in seen: why["the same text again"] += 1; continue
            seen.add(h); T.add(t); y = re.search(r"\b(19|20)\d\d\b", m.get("Date", "")); years[y[0] if y else "?"] += 1
    (HERE / "people.json").write_text(json.dumps(dict(T.out(), sorted_out=dict(why), years=dict(sorted(years.items()))), indent=1) + "\n"); print(T.n, "mails,", T.words, "words", dict(why))


def letter(t):
    """The letter alone: without its subject line and without what Claude writes to the sender underneath ("Before you send: ..."). The people's mails were counted like that, too. Added after the first count, see RESULTS.md."""
    parts = re.split(r"(?m)^\s*---+\s*$", t.strip()); p = next((x for x in parts if re.search(r"(?m)^\W*(Dear|Hi|Hello)\b", x)), parts[0])
    return "\n".join(l for l in p.split("\n") if not re.match(r"\W*subject\b", l, re.I))


TESTS = collections.Counter()                              # which tests the pile came from on the day of the count: it grows with every test


def ours():
    """Letters by Claude from a plain request: nobody said a word about style."""
    got = collections.defaultdict(list); rows = lambda n: map(json.loads, (LAB / n / "runs.jsonl").read_text().splitlines()); whole = "Claude, office letters with their notes"
    for r in rows("hard-replies"):
        if r["arm"].endswith(": plain"): got[whole].append(r["text"])
    for r in rows("one-line"):
        if r["arm"] in ("update: plain", "reply2: plain"): got[whole].append(r["text"])
    for r in rows("own-voice"):
        if r["arm"] == "mails: plain": got[whole].append(r["text"])
    got["Claude, office letters"] = [letter(t) for t in got[whole]]
    for p in sorted(LAB.glob("*/runs.jsonl")):
        if p.parent.name in ("own-voice", "tells"): continue
        for r in map(json.loads, p.read_text().splitlines()):
            if len(words(r["text"])) >= 20: got["Claude, every saved answer"].append(r["text"]); TESTS[p.parent.name] += 1
    return got


if __name__ == "__main__":
    if "people" in sys.argv: people(); sys.exit()
    res, old = {}, json.loads((HERE / "results.json").read_text())
    for k, v in ours().items():
        if k == "Claude, every saved answer" and "again" not in sys.argv: res[k] = old[k]; continue        # the big pile grows with every test: it stays as it was on the day of the count
        T = Total(); [T.add(t) for t in v]; res[k] = T.out()
    res["people, office mail"] = {k: v for k, v in json.loads((HERE / "people.json").read_text()).items()}
    if TESTS and "again" in sys.argv: res["Claude, every saved answer"]["tests"] = dict(TESTS)
    (HERE / "results.json").write_text(json.dumps(res, indent=1, ensure_ascii=False) + "\n"); names = list(res); print("".ljust(34) + "".join(n[:27].rjust(29) for n in names))
    for k in ("texts", "words", "per_text", "sentence", "sentence_spread"): print(k.ljust(34) + "".join(str(res[n][k]).rjust(29) for n in names))
    for k in TELLS: print(k.ljust(34) + "".join(f"{res[n]['per_1000'][k]} per 1,000, in {res[n]['in_how_many'][k]}%".rjust(29) for n in names))
