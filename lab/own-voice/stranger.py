"""Round three: a second letter writer, whom Opus does not know, and pieces by other people for the test of the judges' ears. Writes stranger.json.

    python3 -I lab/own-voice/stranger.py <the folder with the downloads of books.py>

Russell A. Kelly left New York in November 1914 with a shipload of horses, joined the French Foreign Legion, wrote home about socks, snorers and tooth brushes, and was
missing after an attack in June 1915. His father printed the letters: "Kelly of the Foreign Legion" (1917), Project Gutenberg 57453. Only paragraphs about daily life are used,
without the dead and the wounded. The dice (seed 1915) said which ones are written again, which ones the AI gets as samples, and which ones the judge sees.
"""
import json
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import books                                               # noqa: E402

LIFE = [5, 6, 16, 27, 29, 31, 36, 38, 40, 47, 49, 52, 56, 66, 73, 82, 84, 87, 102, 108, 109, 113, 117, 118, 120, 125, 141, 142, 145, 146, 147, 148, 149, 150, 151, 152, 154, 156, 161, 163, 165, 166, 167, 171, 180, 210, 216, 219, 211]      # paragraphs about daily life
NAMES = {16: "lyon", 40: "fight", 56: "needle", 73: "snorer", 87: "outfit", 102: "sailor", 148: "puffs", 156: "guard", 166: "rain", 171: "cow shed", 180: "plank", 210: "socks"}

if __name__ == "__main__":
    W = books.writers(books.fetch(Path(sys.argv[1]).resolve())); K = W["Russell Kelly"]; size = lambda t: len(t.split()); rng = random.Random(1915)
    pool = [i for i in LIFE if 80 <= size(K[i]) <= 170]; p = pool[:]; rng.shuffle(p); test = []
    for i in p:
        if len(test) < 12 and all(abs(i - j) > 2 for j in test): test.append(i)
    rest = [i for i in pool if all(abs(i - j) > 2 for j in test)]; rng.shuffle(rest)          # nothing that stands beside a test letter
    P = json.loads((HERE / "passages.json").read_text()); clean = lambda i: books.clean(K[i]); letters = {NAMES[i]: clean(i) for i in sorted(test)}
    # For the ears: beside every real letter one by somebody else, about as long, three times over. The others write about the same world, so that the subject does not give them away.
    others = {k: [t for t in v if 70 <= size(t) <= 200 and not re.search(r"Indian|squaw|negro|darky|darkies|colored|Chin[ae]|savage|killed|dead|corpse", t)] for k, v in W.items()}; ears = {}
    for who, L, them in (("Elinore Stewart", P["letters"], ("Frances Roe", "Clarice Richards")), ("Russell Kelly", letters, ("Coningsby Dawson", "Katharine Morse", "Esther Root", "Marjorie Crocker", "Mildred Aldrich"))):
        for turn in range(3):
            for k, t in L.items():
                o = rng.choice(them); near = sorted(others[o], key=lambda x: abs(size(x) - size(t)))[:12]; ears[f"{who}|{k}|{turn}"] = dict(by=o, text=books.clean(rng.choice(near)))
    wolf = " ".join(x.strip() for x in books.fetch(Path(sys.argv[1]).resolve())(books.FIRST)); a = wolf.index("After driving all day over what seemed a level desert"); b = wolf.index("howled most dismally.") + len("howled most dismally.")
    out = dict(who="Russell A. Kelly, Kelly of the Foreign Legion (1917), Project Gutenberg 57453", letters=letters, sets={"1": [clean(i) for i in rest[:5]], "2": [clean(i) for i in rest[5:10]]}, judge=[clean(i) for i in rest[10:18]], wolf=books.clean(wolf[a:b]), ears=ears)
    (HERE / "stranger.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n"); print({k: size(v) for k, v in letters.items()}, len(rest), size(out["wolf"])); print(out["wolf"])
