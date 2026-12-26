"""Are the lists of what she never does true? Each line of the nine lists is looked up in her two whole books. No AI in here.

    python3 -I lab/own-voice/nevers.py <the folder with the downloads of books.py>        writes nevers.json

The lists were made from five passages. Her books have about 75,000 words. A line is wrong when she does the thing more than once in 10,000 words (eight times or more).
Every line has its own test here, written after reading the list. None: a program cannot see it.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import books                                               # noqa: E402


def her(folder):
    b = books.fetch(folder); two = b(books.SECOND); a = next(i for i, l in enumerate(two, 1) if l.strip() == "CONNIE WILLIS" and i > 100); z = next(i for i, l in enumerate(two, 1) if l.startswith("*** END")); out = []
    for n, x, y in ((books.FIRST, 161, 3599), (books.FIRST, 3641, 4700), (books.SECOND, a, z - 1)):          # lines 3600 to 3640 are by her daughter
        cur = []
        for l in [*b(n)[x - 1:y], ""]:
            if l.strip(): cur.append(l.strip()); continue
            if cur: out.append(books.clean(" ".join(cur))); cur = []
    return [t for t in out if len(t.split()) >= 12]


def tests(H):
    T = "\n".join(H); flat = lambda p: re.sub(r"\b(Mr|Mrs|Dr|St)\.", r"\1", p); split = lambda p: [s for s in re.split(r"(?<=[.!?])[\"')\]]*\s+", flat(p)) if books.toks(s)]; S = [s for p in H for s in split(p)]; size = [len(books.toks(s)) for s in S]; ends = [len(books.toks(split(p)[-1])) for p in H]
    c = lambda r, f=0: len(re.findall(r, T, f)); word = lambda *w: sum(c(rf"\b{x}\b", re.I) for x in w); first = lambda *w: sum(bool(re.match(rf"[\"'(]*{x}\b", s)) for s in S for x in w)
    verb = c(r"\b(?:I|you|he|she|it|we|they|there|that|who|what)'(?:m|re|ve|ll|d|s)\b", re.I); colon = c(r":(?!\d)"); dash = c("—"); after = c(r"[,!?]\" (?:I|he|she|they|we|Mrs?\. [A-Z][\w']+|[A-Z][\w']+) (?:said|asked|answered|told|cried|replied|remarked|exclaimed|continued)\b") + c(r"[,!?]\" (?:said|asked|answered|cried|replied|remarked|exclaimed) ")
    turn = c(r"\b(?:was|is|were|are)(?:n't| not) [^.;:!?]{1,50}[.;:] (?:It|it|That|that|They|they) (?:was|is|were|are) "); middle = c(r", (?:she|he|they|Mrs?\. [\w']+) (?:told (?:me|us)|said|explained|added),")
    return len(books.toks(T)), len(S), {
        "haiku set 1": [("colon", colon), ("terrible", word("terrible")), ("plain", word("plain")), ("lamp", word("lamp")), ("calm", word("calm")), ("a sentence begins with Inside", first("Inside"))],
        "opus set 3": [("dash", dash), ("colon", colon), ("contractions other than don't and isn't", c(r"\b\w+n't\b", re.I) - word("don't", "isn't") + verb), ("sentences under five words", sum(n < 5 for n in size)), ("not this, then that", turn), ("a label and a colon", c(r"\b(?:was|is) \w+:")), ("the speaker after the quotation", after),
                       ("quotation marks around a word that is not speech", c(r"(?<![,:] )\"[a-zA-Z' -]{2,25}\"(?! (?:he|she|I|said))")), ("finally, eventually, actually, in the end", word("finally", "eventually", "actually", "in the end")), ("a passage ends on a phrase without a verb", None)],
        "sonnet set 2": [("colon", colon), ("brackets", c(r"\(")), ("a sentence begins with So", first("So")), ("a sentence begins with Soon, Now or Meanwhile", first("Soon", "Now", "Meanwhile")), ("a sentence begins with Because, While or To", first("Because", "While", "To")), ("it's, there's, they're, I'll", c(r"\b\w+'(?:re|ll)\b|\b(?:it|that|there|he|she|what|here|who|where)'s\b", re.I)),
                         ("a fond word between commas", c(r", (?:bless|God bless|poor|dear)[^,.]{0,20},")), ("a name, then a noun without who was", c(r"\b[A-Z]\w+, (?:a|an) [a-z]+")), ("a noun and an -ing word after a comma", c(r", (?:his|her|their|its|my|our|the) \w+ \w+ing\b")), ("weren't at the end", c(r"weren't[.!?]"))],
        "opus set 2": [("colon", colon), ("a dash with a space on each side", c(" — ")), ("I'll, it's, they're, we'd", verb), ("sentences of four words or fewer", sum(n <= 4 for n in size)), ("a passage ends with a verdict", None), ("an -ing phrase after a comma", c(r", \w+ing\b")), ("a sentence begins with Meanwhile, While or Now", first("Meanwhile", "While", "Now")), ("too, also", word("too", "also")), ("not ... at all", c(r"(?:\bnot\b|n't\b|\bno\b)[^.;!?]{0,40} at all\b"))],
        "haiku set 3": [("think, guess", word("think", "guess")), ("I'll, wouldn't", word("I'll", "wouldn't")), ("single quotation marks for speech", c(r"(?<![A-Za-z\"])'[A-Z][^'\"]{3,80}[.,!?]'")), ("tomorrow in one word", word("tomorrow")), ("ash hoppers, smokehouses in other spelling", word("ash hoppers", "smokehouses", "cotton patches", "poke greens")), ("a sentence that is a question", sum(s.rstrip("\"'").endswith("?") for s in S))],
        "opus set 1": [("colon", colon), ("dash", dash), ("sentences under seven words", sum(n < 7 for n in size)), ("a passage ends on a sentence under ten words", sum(n < 10 for n in ends)), ("a sentence begins with Then", first("Then")), ("a sentence begins with Instead or Inside", first("Instead", "Inside")), ("not this, then that", turn), ("they'd, I'll, it's", verb), ("she told us, between commas", middle), ("finally, real", word("finally", "real"))],
        "sonnet set 3": [("colon", colon), ("dash", dash), ("no comma before and in a list", c(r"\b\w+, \w+ and \w+")), ("I'll, you'd, we'll", verb), ("the speaker after the quotation", after), ("she told me, after the words", middle), ("a sentence begins with By then, Even so, Soon, Before long", first("By then", "Even so", "Soon", "Before long")), ("you for anybody", None), ("a short sentence that only sets up the next", None), ("someone, tomorrow in one word", word("someone", "tomorrow"))],
        "haiku set 2": [(w, word(w)) for w in ("miraculous", "constantly", "cent", "consider", "prospect", "objected", "abandoned", "gaping")] + [("a sentence begins with Because", first("Because")), ("a sentence begins with Meanwhile", first("Meanwhile"))],
        "sonnet set 1": [("colon", colon), ("sentences of seven words or fewer", sum(n <= 7 for n in size)), ("a sentence begins with Then", first("Then")), ("a sentence begins with Inside, Above or Where", first("Inside", "Above", "Where")), ("the speaker in the middle of reported speech", middle), ("a passage ends on four words", sum(n <= 4 for n in ends)), ("a passage opens with a feeling", None), ("the trouble was that", c(r"[Tt]he trouble was")), ("a sentence begins with As for", first("As for")), ("you'd", word("you'd"))]}


if __name__ == "__main__":
    H = her(Path(sys.argv[1]).resolve()); words, sentences, t = tests(H); lines = {f"{r['model']} {r['item']}": len(re.findall(r"(?m)^\s*(?:\d+\.|-) ", re.split(r"WHAT I NEVER DO", r["text"])[-1])) for r in map(json.loads, (HERE / "runs.jsonl").read_text().splitlines()) if r["arm"] == "makes: never" and r["item"] != "best"}
    for k, n in lines.items(): assert len(t[k]) == n, (k, n, len(t[k]))
    every = [n for v in t.values() for _, n in v]; seen = [n for n in every if n is not None]; res = dict(words=words, sentences=sentences, lines=len(every), a_program_can_see=len(seen), wrong=sum(n >= 8 for n in seen), never_at_all=sum(n == 0 for n in seen), lists=t)
    (HERE / "nevers.json").write_text(json.dumps(res, indent=1) + "\n"); print({k: v for k, v in res.items() if k != "lists"})
    for k, v in t.items(): print(k, "| wrong", sum((n or 0) >= 8 for _, n in v), "of", len(v), v)
