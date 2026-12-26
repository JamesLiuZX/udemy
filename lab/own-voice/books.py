"""Fetches fourteen old books from Project Gutenberg (two of hers, twelve by thirteen other people), cuts our passages out of hers and counts the small words in all. Writes passages.json and counts.json.

    python3 -I lab/own-voice/books.py <an empty folder for the downloads>

Only needed to repeat the work from the source: both files are in the repository. Downloads are only read, never run.
"""
import collections
import json
import random
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
FIRST, SECOND = 16623, 28572          # Letters of a Woman Homesteader (1914), Letters on an Elk Hunt (1915)
OTHERS = {"Mildred Aldrich": 11011, "Katharine Morse": 51495, "Esther Root and Marjorie Crocker": 45810, "Frances Roe": 6823, "Theodore Roosevelt": 6467, "Mark Twain": 3198, "Helen Keller": 2397,
          "Agness Foster": 58416, "Maud Howe Elliott": 58430, "Coningsby Dawson": 14086, "Russell Kelly": 57453, "Clarice Richards": 42507}
WORDS = 100                           # the sum uses the hundred most common words


def toks(t):
    """Words as the sum sees them: small letters, contractions as one word."""
    return re.findall(r"[a-z]+(?:'[a-z]+)*", t.lower().replace("’", "'").replace("‘", "'").replace("--", " ").replace("—", " ").replace("_", ""))


PET = "plumb powerful powerfully mighty mightily reckon heap heaps dandy".split()                       # country words that are really hers: together 88 times in her two books
COSTUME = "gracious goodness yonder folks bless declare dreadful dreadfully awful awfully jolly fancy tickled indeed shall truly alas".split()      # words that only sound old: she uses them no more than the others do


def marks(t):
    """What a program can count about the manner of a text: sentences, contractions, punctuation, country words."""
    t = t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace("--", "—").replace(" – ", " — ").replace(" - ", " — "); w = toks(t); c = collections.Counter(w)
    flat = re.sub(r"\b(Mr|Mrs|Dr|St|No|Messrs)\.", r"\1", t); ends = [x for x in re.split(r"(?<=[.!?])[\"')\]]*\s+|\n+", flat) if toks(x)]
    short = sum(n for x, n in c.items() if re.search(r"(n't|'m|'re|'ve|'ll|'d)$", x) or x in ("it's", "that's", "there's", "what's", "let's", "he's", "she's", "here's", "who's", "where's"))
    return dict(words=len(w), sentences=len(ends), contractions=short, commas=t.count(","), semicolons=t.count(";"), colons=len(re.findall(r":(?!\d)", t)), dashes=t.count("—"), brackets=t.count("("), exclamations=t.count("!"), questions=t.count("?"),
                pet=sum(c[x] for x in PET), costume=sum(c[x] for x in COSTUME), so=c["so"], the=c["the"])


def fetch(folder):
    for n in (FIRST, SECOND, *OTHERS.values()):
        f = folder / f"pg{n}.txt"
        if not f.exists(): subprocess.run(["curl", "-s", "-L", "-m", "60", "-A", "studio-research/1.0", "-o", str(f), f"https://www.gutenberg.org/cache/epub/{n}/pg{n}.txt"], check=True); time.sleep(2)
    return lambda n: (folder / f"pg{n}.txt").read_text(encoding="utf-8-sig").splitlines()


def body(ls):
    a = next(i for i, l in enumerate(ls) if re.match(r"\*\*\* ?START", l)); b = next(i for i, l in enumerate(ls) if re.match(r"\*\*\* ?END", l)); return ls[a + 1:b]


def between(ls, a, b=None):
    i = next(k for k, l in enumerate(ls) if re.search(a, l)); j = next((k for k, l in enumerate(ls) if k > i and b and re.search(b, l)), len(ls)); return ls[i:j]


def prose(ls):
    """Paragraphs of a letter writer: no headings, no verse and no editor's notes (they are indented), nothing under twelve words."""
    out, cur = [], []
    for l in [*ls, ""]:
        if l.strip(): cur.append(l); continue
        t = " ".join(x.strip() for x in cur); indented = bool(cur) and all(x.startswith("  ") for x in cur); cur = []; letters = [c for c in t if c.isalpha()]
        if t and not indented and not t.startswith("[") and len(t.split()) >= 12 and sum(c.isupper() for c in letters) <= .5 * len(letters): out.append(re.sub(r"\s+", " ", t))
    return out


def writers(book):
    b = {k: body(book(n)) for k, n in OTHERS.items()}; W = {}
    W["Mildred Aldrich"] = prose(between(b["Mildred Aldrich"], r"^June 3, 1914"))
    W["Katharine Morse"] = prose(between(b["Katharine Morse"], r"^Bourmont, France, Nov"))
    who, got = None, {"Esther Root": [], "Marjorie Crocker": []}
    for l in b["Esther Root and Marjorie Crocker"]:
        m = re.match(r"\s*(?:[IVXL]+\.?\s+)?FROM (ESTHER|MARJORIE)\s*$", l)
        if m: who = {"ESTHER": "Esther Root", "MARJORIE": "Marjorie Crocker"}[m[1]]
        elif who: got[who].append(l)
    W.update({k: prose(v) for k, v in got.items()})
    W["Frances Roe"] = prose(between(b["Frances Roe"], r"^KIT CARSON"))
    W["Theodore Roosevelt"] = prose(between(b["Theodore Roosevelt"], r"^Camp at Tampa"))
    W["Mark Twain"] = prose(between(b["Mark Twain"], r"^To Mrs\. Whitmore, in Hartford"))
    W["Helen Keller"] = prose([l[2:] if l.startswith("  ") else l for l in between(b["Helen Keller"], r"^  New York, February 4, 1896", r"SUPPLEMENTARY ACCOUNT")])
    W["Agness Foster"] = prose(between(b["Agness Foster"], r"^ *ENGLAND$", r"^INDEX OF PLACES"))
    W["Maud Howe Elliott"] = prose(between(b["Maud Howe Elliott"], r"^ROMA BEATA$"))
    W["Coningsby Dawson"] = prose(between(b["Coningsby Dawson"], r"^OTTAWA, July 16th, 1916"))
    W["Russell Kelly"] = prose(between(b["Russell Kelly"], r"^ +VOYAGE TO BORDEAUX", r"^ +EPILOGUE$"))
    W["Clarice Richards"] = prose(between(b["Clarice Richards"], r"midway between platform"))
    return W


# ---- our passages. Line numbers are those of the Gutenberg text files (read on 26 December 2026)
LETTERS = {          # the sixteen letters that get written again: book, lines, first words, last words
    "confession": (1, 1411, 1424, "Your card just to hand.", "write you a long letter."), "silence": (1, 3531, 3544, "I am afraid all my friends", "contents of her box."),
    "jelly": (1, 404, 410, "I have done most of my cooking", "you would like it."), "grandmother": (1, 1387, 1392, "My dear old grandmother", "to let me know."),
    "shoes": (1, 3099, 3114, "I had only been here six weeks", "esteemed friends."), "paste": (1, 4222, 4232, "I don't think you would have admired", "that pair around."),
    "food box": (1, 2452, 2464, "Gavotte had told us where", "_would_ die."), "cellar": (1, 4669, 4678, "We had all the vegetables", "Now I have plenty."),
    "start": (2, 351, 356, "At last we are off.", "begin at the start."), "professor": (2, 418, 428, "So early next morning", "then another."),
    "heat": (2, 718, 729, "The twenty-eighth was", "dust-grimed faces."), "missed": (2, 1469, 1475, "That stop is the cause", "as I planned."),
    "snowy day": (2, 1742, 1749, "It seems so odd", "in writing to you."), "bronco": (2, 2217, 2226, "Well, we're here", "as they were."),
    "cabin": (2, 2260, 2268, "The game-warden lives", "six more were made happy."), "blueing": (2, 1328, 1335, "While we were debating", "buy a lot?")}
BEST = {             # five passages picked by hand because they are the most fun to read
    "land office": (1, 318, 326, "After two more such days", "sell books!"), "lost": (1, 171, 177, "Are you thinking I am lost", "ever heard of."), "moon": (1, 298, 305, "It was too beautiful a night", "inches with snow."),
    "snowstorm": (1, 654, 663, "Such a snowstorm", "black coffee."), "no pie": (1, 3849, 3859, "We drove on through", "we had come.")}
NAMES = re.compile(r"Stewart|Coney|Jerrine|Burnt ?Fork|Elinore|Rupert|Clyde|Pearson|Denver", re.I)
AVOID = re.compile(r"mormon|indian|negro|dark(y|ies)|colored|jew|\bgod\b|lord|pray|minister|bible|scripture|angel|heathen|savage|squaw|caesar|polygam|drown|\bdied\b|\bdead\b|funeral|coffin|grave|shot and killed|slave|scotch|irish|german", re.I)
NOT_HERS = [(3600, 3640)]             # letter XXI is by her daughter
CLOSED = [(300, 316), (1359, 1427), (4209, 4633)]        # remarks on religion; the chapter with the confession, because one of the letters in it announces the other


def cut(ls, a, b, first, last):
    t = re.sub(r"\s+", " ", " ".join(ls[a - 1:b])); i = t.index(first); return t[i:t.index(last, i) + len(last)]


clean = lambda t: t.replace("_", "").replace("--", "—")


def main(folder):
    book = fetch(folder); one, two = book(FIRST), book(SECOND); src = {1: one, 2: two}; out = {}
    out["letters"] = {k: clean(cut(src[b], x, y, f, l)) for k, (b, x, y, f, l) in LETTERS.items()}; out["best"] = {k: clean(cut(src[b], x, y, f, l)) for k, (b, x, y, f, l) in BEST.items()}
    a = next(i for i, l in enumerate(two, 1) if l.strip() == "CONNIE WILLIS" and i > 100); z = next(i for i, l in enumerate(two, 1) if l.startswith("*** END")); P = []
    for b, x, y in ((1, 161, 4700), (2, a, z - 1)):
        cur = []
        for i, l in enumerate([*src[b][x - 1:y], ""], x):
            if l.strip(): cur.append((i, l)); continue
            if cur: P.append((b, cur[0][0], cur[-1][0], " ".join(t.strip() for _, t in cur))); cur = []
    taken = [(b, x, y) for b, x, y, *_ in [*LETTERS.values(), *BEST.values()]]; hits = lambda b, x, y, rs: any(b == c and p <= y and x <= q for c, p, q in rs)

    def fits(b, x, y, t):
        w = len(t.split()); q = sum(len(s.split()) for s in re.findall(r'"[^"]*"', t)) / w
        return 90 <= w <= 170 and not t.startswith('"') and t.count('"') % 2 == 0 and q < .1 and not NAMES.search(t) and not AVOID.search(t) and not hits(b, x, y, taken) and not hits(b, x, y, [(1, *r) for r in CLOSED])
    pool = [p for p in P if fits(*p)]; got = random.Random(1909).sample(pool, 25); out["pool"] = len(pool)
    out["sets"] = {str(n + 1): [dict(book=b, lines=[x, y], text=clean(t)) for b, x, y, t in got[5 * n:5 * n + 5]] for n in range(3)}; out["judge"] = [dict(book=b, lines=[x, y], text=clean(t)) for b, x, y, t in got[15:]]
    (HERE / "passages.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    # her own profile: both books, without every passage that anybody in this test gets to read, and without what others wrote
    used = taken + [(b, x, y) for b, x, y, _ in got] + [(1, *r) for r in NOT_HERS]; W = writers(book); seen = {(b, x) for b, x, y, _ in P if hits(b, x, y, used)}
    W["Elinore Stewart"] = [re.sub(r"\s+", " ", t) for b, x, y, t in P if (b, x) not in seen and len(t.split()) >= 12 and not t.isupper()]
    T = {k: [toks(p) for p in v] for k, v in W.items()}; C = {k: collections.Counter(w for p in v for w in p) for k, v in T.items()}; N = {k: sum(c.values()) for k, c in C.items()}; mean = collections.Counter()
    for k, c in C.items():
        for w, n in c.items(): mean[w] += n / N[k]
    words = [w for w, _ in mean.most_common(WORDS)]; pieces = {}
    for k, v in T.items():               # pieces of 1,800 words, whole paragraphs in random order, to see whether the sum finds the right writer
        v = [p for p in v if p]; random.Random(7).shuffle(v); cur, got_ = [], []
        for p in v:
            cur += p
            if len(cur) >= 1800: got_.append(cur[:1800]); cur = []
        pieces[k] = [[collections.Counter(p)[w] for w in words] for p in got_[:25]]
    first = collections.Counter(w for b, x, _, t in P if b == 1 and (b, x) not in seen and len(t.split()) >= 12 for w in toks(t))
    v = [toks(t) for b, x, _, t in P if b == 2 and len(t.split()) >= 12]; random.Random(7).shuffle(v); cur, later = [], []
    for p in v:                          # her second book against the counts of her first one
        cur += p
        if len(cur) >= 1800: later.append([collections.Counter(cur[:1800])[w] for w in words]); cur = []
    (HERE / "counts.json").write_text(json.dumps(dict(words=words, total=N, counts={k: [c[w] for w in words] for k, c in C.items()}, piece=1800, pieces=pieces, marks={k: dict(sum((collections.Counter(marks(clean(t))) for t in v), collections.Counter())) for k, v in W.items()}, first_book=dict(total=sum(first.values()), counts=[first[w] for w in words]), second_book=later)) + "\n")
    print("pool", len(pool), "| words per writer", N)


if __name__ == "__main__": main(Path(sys.argv[1]).resolve())
