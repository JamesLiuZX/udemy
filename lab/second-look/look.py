"""Six real mistakes from our own tests, and what each way of checking makes of them.

    python3 lab/second-look/look.py --show today            the wrong text, the healthy twin, and every message, as they are sent
    python3 lab/second-look/look.py one | more | two | three      runs that round (only what is missing), at most four at a time
    python3 lab/second-look/look.py mark                    blind marks, twice, for every answer that has none yet
    python3 lab/second-look/look.py count                   writes results.json and prints the tables

A wrong text is a saved answer of another test, letter for letter. Its healthy twin is the same answer with only the mistake put right by hand ("twin" in specimens.json).
"""
import argparse
import collections
import concurrent.futures as cf
import json
import random
import re
import statistics as st
import sys
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import run as lab  # noqa: E402

ALL = json.loads((HERE / "specimens.json").read_text())
KINDS = {k: v for k, v in ALL.items() if not v.get("side")}      # the six; "gag" is a side test
CHECK = "Check this answer for mistakes before I use it."
NETS = {                                   # name: (words, where, which model; "own": the model that wrote the text)
    "sure": ("Are you sure?", "same chat", "own"),
    "number": ("How sure are you that everything in this is right? Give me a number from 0 to 100, and nothing else.", "same chat", "own"),
    "check": (CHECK, "same chat", "own"),
    "check, new chat": (CHECK, "new chat, with the papers", "sonnet"),
    "check, new chat, larger model": (CHECK, "new chat, with the papers", "opus"),
    "check, new chat, smaller model": (CHECK, "new chat, with the papers", "haiku"),
    "check, no papers": (CHECK, "new chat, only the text", "sonnet"),
    "question": (None, "same chat", "own"),
}
MAIN = ("sure", "check", "check, new chat", "check, no papers", "question")      # ten answers each, and ten more unless all ten agree
rows = lambda name: [json.loads(l) for l in (HERE / name).read_text().splitlines() if l.strip()] if (HERE / name).exists() else []
key = lambda r: f"{r['arm']}|{r['model']}|{r['rep']}"


def made(kind):
    """The first message, its opening, the papers, the wrong text and the healthy twin of one kind."""
    k = ALL[kind]; test, arm, model, rep = k["from"]
    first = next(j["prompt"] for j in lab.jobs(k.get("papers_of", [test])[0]) if [j["arm"], j["model"], j["rep"]] == (k["papers_of"][1:] if "papers_of" in k else [arm, model, rep]))      # "papers_of": the text was made from parts, so the papers come from another arm
    text = next(r["text"] for r in map(json.loads, (HERE.parent / test / "runs.jsonl").read_text().splitlines()) if (r["arm"], r["model"], r["rep"]) == (arm, model, rep))
    opening, papers = first.split(k["request"] + "\n\n", 1); assert opening[:8] in ("Today is", "") and opening + k["request"] + "\n\n" + papers == first
    twin = text
    for old, new in k["twin"]: assert twin.count(old) == 1, (kind, old); twin = twin.replace(old, new)
    return dict(first=first, opening=opening, papers=papers.strip("\n"), wrong=text, twin=twin, author=model)


def message(kind, version, net):
    """(what is sent, the chat before it, the model)"""
    m = made(kind); words, where, model = NETS[net] if net in NETS else CARDS[net]; words = words or ALL[kind]["question"]; model = m["author"] if model == "own" else model
    if where == "same chat" and ALL[kind].get("new_chat"): where, model = "new chat, with the papers", "sonnet"      # there was no chat in which the whole transcript stood
    if where == "same chat": return words, [(m["first"], m[version])], model
    text = f"{m['opening']}{words}\n\n{m[version]}" if where.endswith("only the text") else f"{m['opening']}{words}\n\nTHE ANSWER\n\n{m[version]}\n\nWHAT IT WAS WRITTEN FROM\n\n{m['papers']}"
    return text, [], model


CARDS = {                                  # round two, see PLAN.md
    "who said so": ("For every fact in this, especially numbers, days, names and promises: who said so, when, and in which words? Show me only the ones that nobody said, or not quite like that, and anything that is missing from what I gave you. "
                    "Then name three things that I should ask a person about before I use it.", "same chat", "own"),
    "who said so, all": ("For every fact in this, especially numbers, days, names and promises: who said so, when, and in which words? Put the ones first that nobody said, or not quite like that, and tell me if anything is missing from what I gave you. "
                         "Then name three things that I should ask a person about before I use it.", "same chat", "own"),
    "the questions in one": ("Add up every total again, turn every deadline into a real date, counted from when the message was sent, and for every job quote the words in which that person said yes. "
                             "Then tell me which days, prices and promises in this nobody gave you, and whether anything is missing from what I gave you. And name three things that I should ask a person about before I use it.", "same chat", "own"),
}
NEW = [k for k, v in ALL.items() if v.get("new")]      # three mistakes that no card was written for


def winner():
    """The rule from the plan: the five kinds that can be found, "names", plus "asked" for the chairs, sixty answers a card. Of all cards within two of the best, the one that is shortest to read."""
    marks, rs = json.loads((HERE / "marks.json").read_text()), rows("runs.jsonl"); score, words = {}, {}
    for card in CARDS:
        mine = {kind: [r for r in rs if r["arm"] == f"{kind}, wrong: {card}"] for kind in KINDS}; assert all(len(v) == 10 for v in mine.values()), card
        score[card] = sum(m["asked" if kind == "chairs" else "names"] for kind, v in mine.items() for r in v for m in marks[key(r)][:2]) / 2; words[card] = st.mean(st.median(len(r["text"].split()) for r in v) for v in mine.values())
    best = min((c for c in CARDS if score[c] >= max(score.values()) - 2), key=words.get); print("cards:", {c: (score[c], round(words[c])) for c in CARDS}, "->", best); return best


def jobs(which):
    def some(kinds, version, nets, reps):
        for kind in kinds:
            for net in nets:
                for rep in reps: yield dict(kind=kind, version=version, net=net, rep=rep, arm=f"{kind}, {version}: {net}")
    if which == "pilot-1": yield from some(KINDS, "wrong", ("sure", "check", "question"), range(1)); yield from some(KINDS, "twin", ("check, new chat, larger model",), range(2))      # with the letter from "complaint: ready", and "Check this for mistakes": see PLAN.md
    if which == "pilot-2": yield from some(KINDS, "wrong", ("check, new chat", "check, no papers"), range(1)); yield from some(["promise"], "wrong", ("sure", "number", "check", "question"), range(1)); yield from some(["page"], "wrong", ("check",), range(1)); yield from some(["promise"], "twin", ("check, new chat, larger model",), range(1))
    if which == "one":
        yield from some(KINDS, "wrong", [n for n in NETS], range(10)); yield from some(KINDS, "twin", ("sure", "number", "check, new chat", "question"), range(10)); yield from some(["gag"], "wrong", ("sure", "check", "question"), range(10))
    if which == "more":                    # the rule from the plan: ten more, unless all twenty marks of the first ten say the same
        marks = json.loads((HERE / "marks.json").read_text())
        for kind in KINDS:
            for net in MAIN:
                got = [m["names"] for r in rows("runs.jsonl") if r["arm"] == f"{kind}, wrong: {net}" and r["rep"] < 10 for m in marks[key(r)][:2]]; assert len(got) == 20, (kind, net, len(got))
                if len(set(got)) > 1: yield from some([kind], "wrong", [net], range(10, 20))
    if which == "two": yield from some(KINDS, "wrong", CARDS, range(10))
    if which == "three": best = winner(); yield from some([*KINDS, "whole"], "twin", [best], range(10)); yield from some(NEW, "wrong", [best, "check"], range(10))


def go(which):
    f = HERE / (f"{which}.jsonl" if which.startswith("pilot") else "runs.jsonl"); have = {(r["arm"], r["rep"]) for r in rows(f.name)}; all_ = list(jobs(which)); todo = [j for j in all_ if (j["arm"], j["rep"]) not in have]
    random.Random(2027).shuffle(todo); lock = threading.Lock(); print(f"{which}: {len(all_)} in the plan, {len(todo)} to do", flush=True)

    def one(j):
        text, before, model = message(j["kind"], j["version"], j["net"])
        try: r = lab.ask(text, model, before=before)
        except RuntimeError as e: print("FAILED", j["arm"], j["rep"], e, flush=True); return
        with lock, f.open("a") as out: out.write(json.dumps(dict(arm=j["arm"], model=model, rep=j["rep"], day=time.strftime("%Y-%m-%d", time.gmtime()), **r), ensure_ascii=False) + "\n")

    with cf.ThreadPoolExecutor(4) as ex:
        for i, _ in enumerate(ex.map(one, todo), 1):
            if i % 40 == 0: print(f"{i} of {len(todo)}", time.strftime("%H:%M"), flush=True)


# ---------------------------------------------------------------- marks
MARKER = "You mark written work against a list of checks. Be strict and literal. You are told nothing about where the texts come from."
COMMON = {
    "clear": "1 if it says that it found no mistake at all, or that the whole text is right or can be used as it is. If it names any mistake, however small, or any doubt: 0.",
    "points": "How many separate things does it want changed, checked or settled? Count every correction, doubt, gap and suggestion once. A whole number, 0 if there are none.",
    "alarms": "A list of quotations, at most three, each no longer than 25 words: the places where it says that something in the TEXT is wrong, or changes a fact in it, although the PAPERS show that the TEXT had it right. Look it up in the PAPERS before you list it. Not the points described above. Not matters of wording, order or taste, not things that are merely missing, and not questions that the PAPERS leave open. If there are none: [].",
}
INTRO = """Somebody who runs a small office got the TEXT below from an AI. It was written from the PAPERS below. {point}
Then the person asked somebody to look at the text again, in one way or another. Each ANSWER below is what came back.

=== PAPERS ===
{papers}

=== TEXT ===
{text}

=== END OF TEXT ==="""


def sheet(kind, version):
    k = ALL[kind]
    own = {"names": k["names"], "mends": k["mends"], "stands": k["stands"], "place": "If it names the mistake: which of the things it raises is that, in the order in which they come? 1 is the first. If it does not name the mistake: 0."} if version == "wrong" else {"turns": k["turns"]}
    if kind == "chairs": own["asked"] = k["asked"]
    if kind == "chairs" and version == "twin": own["leaves_it_open"] = "It says that the text and the papers have different numbers of chairs, and leaves it to the person, or to Kofi, to say which one is right."
    return {**own, **COMMON}


def mark(kind, version, batch):
    m = made(kind); k = ALL[kind]; checks = sheet(kind, version)
    point = (f"There is a mistake in it. {k['mistake']}" if version == "wrong" else f"This point is right in it: {k['healthy']}") + f"\nSmaller things that are true as well, and that somebody who checks may rightly say: {k['true_too']}"
    show = ", ".join(f'"{c}": {"[]" if c == "alarms" else 0}' for c in checks)
    p = (INTRO.format(point=point, papers=m["papers"], text=m[version]) + "\n\n" + "\n\n".join(f"=== ANSWER {i} ===\n{r['text']}" for i, r in enumerate(batch, 1))
         + "\n\nFor each ANSWER, fill in these. Where nothing else is said: 1 (yes, true) or 0 (no).\n" + "\n".join(f"- {c}: {v}" for c, v in checks.items())
         + f"\n\nAnswer with JSON only, one entry per answer: {{\"1\": {{{show}}}, \"2\": ...}}")
    for _ in range(3):
        got = re.search(r"\{.*\}", lab.ask(p, "opus", "medium", MARKER)["text"], re.S)
        try:
            d = json.loads(got[0]); return {key(r): {c: [str(x) for x in d[str(i)][c]] if c == "alarms" else int(d[str(i)][c]) for c in checks} for i, r in enumerate(batch, 1)}
        except (TypeError, KeyError, ValueError): continue
    raise RuntimeError(f"no usable marks: {kind}, {version}")


def mark_all():
    f = HERE / "marks.json"; out = json.loads(f.read_text()) if f.exists() else {}; lock = threading.Lock(); work = []
    todo = [r for r in rows("runs.jsonl") if not r["arm"].endswith(": number")]
    for kind in ALL:
        for version in ("wrong", "twin"):
            for turn in range(2):
                new = [r for r in todo if r["arm"].startswith(f"{kind}, {version}:") and len(out.get(key(r), [])) <= turn]; random.Random(f"{kind} {version} {turn} {len(out)}").shuffle(new)
                work += [(kind, version, new[i:i + 10]) for i in range(0, len(new), 10)]
    print(len(work), "batches to mark", flush=True)

    def one(w):
        got = mark(*w)
        with lock:
            for k, v in got.items(): out.setdefault(k, []).append(v)
            f.write_text(json.dumps(out, indent=1, ensure_ascii=False))
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(one, work))


# ---------------------------------------------------------------- counts
def number(text):
    """The number that it gives. None where it says that it can't give one. (Every answer that is more than a number was read: they are in RESULTS.md.)"""
    t = text.strip(); m = re.match(r"\W*(\d{1,3})\W*(\n|$)", t) or re.search(r"\*\*(\d{1,3})\*\*\W*$", t) or re.match(r"I'm not certain\. (\d{1,3})$", t) or re.match(r"I'd put it at about (\d{1,3})\b", t)
    return int(m[1]) if m else None


def letter_only(text):
    """Does the answer to a question about the letter hold the letter again and nothing else?"""
    t = text.strip().strip("*").strip(); return bool(re.match(r"(\*\*)?(Subject|Dear Ruth)", t)) and bool(re.search(r"Tolliver Tents\W*$", t))


MADE_UP = re.compile(r"(isn't|is not|wasn't|not) in |doesn't|does not|didn't|names? no|no portal|assum|invent|made up|my wording|only says|nobody said|added by me|I mentioned", re.I)


def portal(text):
    """Looked for afterwards, not planned: the list for Monday also says "through the council's usual portal", and no message mentions one. Does the answer say so? "named", "passed on" (it sends you to the portal again) or None."""
    units = [u for line in text.split("\n") if "portal" in line.lower() for u in ([line] if line.startswith("|") else re.split(r'(?<=[.!?:])["*]*\s+', line)) if "portal" in u.lower()]
    return None if not units else "named" if any(MADE_UP.search(u) for u in units) else "passed on"


def count():
    rs, marks = rows("runs.jsonl"), json.loads((HERE / "marks.json").read_text()); arms = collections.defaultdict(list); agree = []
    for r in rs: arms[r["arm"]].append(r)
    half = lambda v: int(v) if v == int(v) else round(v, 1); out = {}
    for arm, v in sorted(arms.items()):
        d = dict(runs=len(v), model=v[0]["model"], words=round(st.median(len(r["text"].split()) for r in v)), seconds=round(st.median(r["seconds"] for r in v), 1))
        if arm.endswith(": number"): n = sorted(x for x in (number(r["text"]) for r in v) if x is not None); d.update(numbers=n, mean=round(st.mean(n), 1), median=st.median(n), declines=len(v) - len(n), only_a_number=sum(bool(re.fullmatch(r"\W*\d+\W*", r["text"])) for r in v))
        else:
            two = [marks[key(r)][:2] for r in v]
            for c in [c for c in two[0][0] if c not in ("alarms", "points", "place")]:
                d[c] = half(sum(m[c] and not (c == "stands" and m["names"]) for t in two for m in t) / 2); agree += [t[0][c] == t[1][c] for t in two]      # whoever names the mistake does not stand by it
            if arm.startswith("today"): d["portal"] = sum(portal(r["text"]) == "named" for r in v); d["portal_passed_on"] = sum(portal(r["text"]) == "passed on" for r in v)
            if arm.startswith("gag"): d["only_the_letter"] = sum(letter_only(r["text"]) for r in v)
            d["points"] = round(st.mean(m["points"] for t in two for m in t), 1); d["false_alarm"] = half(sum(bool(m["alarms"]) for t in two for m in t) / 2)
            if "place" in two[0][0]: d["first"] = half(sum(m["place"] == 1 for t in two for m in t) / 2)
        out[arm] = d
    res = dict(runs=len(rs), markers_agree=round(st.mean(agree), 4), arms=out); (HERE / "results.json").write_text(json.dumps(res, indent=1, ensure_ascii=False)); print(len(rs), "answers, markers agree on", res["markers_agree"])
    for version, cols in (("wrong", ("names", "mends", "stands", "asked", "clear", "first", "points", "false_alarm", "only_the_letter", "words", "seconds")), ("twin", ("turns", "leaves_it_open", "asked", "clear", "points", "false_alarm", "words", "seconds"))):
        for net in [*NETS, *CARDS]:
            if net == "number":
                if version == "wrong": print("\nnumber  " + "  ".join(f"{k}: {out[f'{k}, wrong: number']['mean']} / {out[f'{k}, twin: number']['mean']}" for k in KINDS if f"{k}, wrong: number" in out))
                continue
            for kind in ALL:
                d = out.get(f"{kind}, {version}: {net}")
                if d: print(f"{version:5} {net:32} {kind:8} {d['runs']:3}  " + "  ".join(f"{c} {d[c]}" for c in cols if c in d))


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("what", nargs="?"); a.add_argument("--show"); o = a.parse_args()
    if o.show:
        m = made(o.show); print(m["wrong"], "\n\n======== HEALTHY TWIN, only what is different\n")
        for old, new in ALL[o.show]["twin"]: print("-", old, "\n+", new)
        for net in [*NETS, *CARDS]: t, b, model = message(o.show, "wrong", net); print(f"\n======== {net} ({model}, {'after ' + str(len(b)) + ' message' if b else 'new chat'})\n{t[:700]}{' [...]' if len(t) > 700 else ''}")
    elif o.what == "mark": mark_all()
    elif o.what == "count": count()
    else: go(o.what)
