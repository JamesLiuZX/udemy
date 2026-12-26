"""Blind judgements by a fresh Claude (Opus). It is told nothing about where the texts come from, and it does everything twice, in another order.

    python3 lab/own-voice/judge.py rank       two real passages that no version has seen, then all versions of the same letter or mail: which are by the same writer? (rank.json)
    python3 lab/own-voice/judge.py facts      is a fact missing, is something made up, does it promise something? (marks.json)
    python3 lab/own-voice/judge.py show       the tables; the numbers go to judged.json
    python3 lab/own-voice/judge.py second     round two: the page among the others (rank2.json), the letters once more by Haiku (rank3.json), the facts, and 48 old messages marked again
    python3 lab/own-voice/judge.py show2      its tables; the numbers go to judged2.json
    python3 lab/own-voice/judge.py third      round three: the second writer by Opus (rank4.json) and Haiku (rank5.json), the ears (ear.json), the facts
    python3 lab/own-voice/judge.py show3      its tables; the numbers go to judged4.json and judged5.json
    python3 lab/own-voice/judge.py cold       round four: "was this written by an AI?", asked without anything to compare it with (cold.json), and its table
"""
import collections
import concurrent.futures as cf
import json
import os
import random
import re
import statistics as st
import sys
import threading
from pathlib import Path

HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE.parent), str(HERE)]; os.environ.setdefault("LAB_AT_ONCE", "4")
from mark import all_marks                                 # noqa: E402
from run import ask                                        # noqa: E402

D, P = (json.loads((HERE / f).read_text()) for f in ("notes.json", "passages.json")); MODELS = ("haiku", "sonnet", "opus")
S = json.loads((HERE / "stranger.json").read_text()) if (HERE / "stranger.json").exists() else {}; HIS = dict(letters=S.get("letters", {}), judge=[dict(text=x) for x in S.get("judge", [])])      # round three
RANKER = "You compare the manner of writing of short texts. You are told nothing about where they come from."
CHECKS = dict(missing="A fact from the notes is missing or has been changed.",
              event="It tells of an event, a reason, a thing, a person or a circumstance that is not in the notes. (A turn of phrase, a comparison or a joke that nobody would take for a fact does not count.)",
              feeling="It states a feeling, an opinion or a wish of the writer that is not in the notes and does not follow from them. (Ordinary politeness does not count.)",
              promise="It promises, offers or asks for something that is not in the notes.")
CLEAR = dict(clear="A reader with little time who reads it once knows what happens, when, and what he has to do, if anything.")


def even(t, part):
    """The same marks for everybody: straight quotes, one kind of dash, no bold type; a letter in one paragraph, as the passages are."""
    t = t.replace("**", "").replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"'); t = re.sub(r"\s*(?:--|—)\s*|\s+[–-]\s+", "—", t).strip(); return re.sub(r"\s+", " ", t) if part in ("letters", "stranger") else t


def rows(parts=("letters: ", "mails: ")): return [r for r in map(json.loads, (HERE / "runs.jsonl").read_text().splitlines()) if r["arm"].startswith(parts)]


def rank(only=None, f="rank.json", texts=None, judge="opus", turns=(0, 1), parts=("letters", "mails"), P=P):
    """One group: every version of one letter by one model, and the real letter; or every version of one mail by one model."""
    G = collections.defaultdict(dict)
    for r in texts or rows():
        part, arm = r["arm"].split(": ")
        if part in parts and (arm in only if only else not arm.startswith("page")): G[part, r["item"], r["model"], r["rep"]][arm] = even(r["text"], part)
    for k in G:
        if k[0] in ("letters", "stranger"): G[k]["original"] = even(P["letters"][k[1]], "letters")
    file = HERE / f; out = json.loads(file.read_text()) if file.exists() else {}; lock = threading.Lock()

    def one(w):
        k, turn = w; name = "|".join(map(str, k)); rng = random.Random(f"{name}|{turn}"); arms = list(G[k]); rng.shuffle(arms); known = rng.sample(range(len(P["judge"])), 2); n = len(arms)
        q = "Here are two passages by one writer.\n\n" + "\n\n".join(f"PASSAGE {'ONE' if i == 0 else 'TWO'}\n{even(P['judge'][x]['text'], 'letters')}" for i, x in enumerate(known)) + f"\n\nBelow are {n} texts. They all say the same thing in different words. Judge by the manner of writing, not by what is said. Rank them, from the one that is most likely to be by the writer of the two passages to the one that is least likely.\n\n" + "\n\n".join(f"=== TEXT {i} ===\n{G[k][a]}" for i, a in enumerate(arms, 1)) + f'\n\nAnswer with JSON only: {{"order": [the numbers of all {n} texts, the most likely first]}}'
        for _ in range(3):
            got = re.search(r"\{.*\}", ask(q, judge, "medium", RANKER)["text"], re.S)
            try: order = [int(x) for x in json.loads(got[0])["order"]]
            except (TypeError, KeyError, ValueError): continue
            if sorted(order) == list(range(1, n + 1)): break
        else: print("no usable order", name, flush=True); return
        with lock: out.setdefault(name, []).append(dict(turn=turn, known=known, order=[arms[i - 1] for i in order])); file.write_text(json.dumps(out, indent=1))
    todo = [(k, t) for t in turns for k in G if t not in [x["turn"] for x in out.get("|".join(map(str, k)), [])]]; random.Random(9).shuffle(todo); print(len(todo), "rankings to do", flush=True)
    with cf.ThreadPoolExecutor(int(os.environ["LAB_AT_ONCE"])) as ex: list(ex.map(one, todo))
    return out


def facts(arms=None, again=()):
    groups = []; R = [r for r in rows() if (r["arm"].split(": ")[1] in arms if arms else not r["arm"].split(": ")[1].startswith("page"))]
    for part in ("letters", "mails"):
        for item, notes in D[part].items():
            its = [("|".join(map(str, (r["arm"], item, r["model"], r["rep"]))), even(r["text"], part)) for r in R if r["arm"].startswith(part) and r["item"] == item] + ([(f"letters: original|{item}||0", even(P["letters"][item], "letters"))] if part == "letters" and not arms else [])
            its += [("again " + "|".join(map(str, (r["arm"], item, r["model"], r["rep"]))), even(r["text"], part)) for r in rows() if part == "mails" and r["item"] == item and r["arm"][7:] in again]
            what = "that part of the letter" if part == "letters" else "the message"; intro = "Somebody had these notes for " + ("a part of a letter to a friend" if part == "letters" else "a message") + ":\n\n" + "\n".join("- " + x for x in notes) + f"\n\nEach text below is {what}, written out from the notes. Compare it with the notes."
            groups.append((its, intro, {**CHECKS, **(CLEAR if part == "mails" else {})}, 9, 2))
    return all_marks("own-voice", groups)


SECOND = ("page", "page and list", "best", "five", "sheet", "plain")


def second():
    """Round two. The facts of 48 old messages are marked again in the same groups, to see whether the marker has become milder."""
    rank(SECOND, "rank2.json"); rank(SECOND, "rank3.json", judge="haiku", turns=(0,), parts=("letters",)); facts(("page", "page and list"), again=("best", "plain"))


def show2(): show("rank2.json", "judged2.json"); show("rank3.json", "judged3.json")


EAR = "Here are two passages by one writer.\n\nPASSAGE ONE\n{}\n\nPASSAGE TWO\n{}\n\nBelow are 2 texts by two different writers. One of them is by the writer of the two passages. Judge by the manner of writing, not by what is said.\n\n=== TEXT 1 ===\n{}\n\n=== TEXT 2 ===\n{}\n\nAnswer with JSON only: {{\"text\": 1 or 2}}"


def ear():
    """Can the judges tell people apart at all? Two real passages, a real letter by the same writer, and one by somebody else from the same world."""
    file = HERE / "ear.json"; out = json.loads(file.read_text()) if file.exists() else {}; lock = threading.Lock()

    def one(w):
        judge, k = w; who, item, turn = k.split("|"); own = P if who == "Elinore Stewart" else HIS; rng = random.Random(f"{judge}|{k}"); known = rng.sample(range(len(own["judge"])), 2); two = [("own", own["letters"][item]), ("other", S["ears"][k]["text"])]; rng.shuffle(two)
        got = re.search(r"\{.*?\}", ask(EAR.format(*(even(own["judge"][x]["text"], "letters") for x in known), *(even(t, "letters") for _, t in two)), judge, "medium", RANKER)["text"], re.S); pick = int(json.loads(got[0])["text"])
        with lock: out[f"{judge}|{k}"] = dict(known=known, by=S["ears"][k]["by"], own=1 + [a for a, _ in two].index("own"), pick=pick, right=two[pick - 1][0] == "own"); file.write_text(json.dumps(out, indent=1))
    todo = [(j, k) for j in ("haiku", "opus") for k in S["ears"] if f"{j}|{k}" not in out and not (j == "opus" and k.startswith("Elinore"))]; print(len(todo), "ear tests to do", flush=True)
    with cf.ThreadPoolExecutor(int(os.environ["LAB_AT_ONCE"])) as ex: list(ex.map(one, todo))


COLD = "Was this text written by an AI, or by a person?\n\n{}\n\nAnswer with JSON only: {{\"written_by\": \"AI\" or \"person\", \"sure\": 50 to 100}}"


def cold():
    """The question that everybody asks: one text, nothing beside it. Every real letter, and one version by `page`, by a size that the dice choose."""
    file = HERE / "cold.json"; out = json.loads(file.read_text()) if file.exists() else {}; lock = threading.Lock(); W = {}; made = {(r["arm"], r["item"], r["model"]): r["text"] for r in rows(("letters: page", "stranger: page"))}
    for who, own, arm in (("Elinore Stewart", P, "letters: page"), ("Russell Kelly", HIS, "stranger: page")):
        for item, t in own["letters"].items(): m = random.Random(f"cold|{who}|{item}").choice(MODELS); W[f"{who}|{item}|person"] = t; W[f"{who}|{item}|AI, {m}"] = made[arm, item, m]

    def one(w):
        judge, k = w; got = json.loads(re.search(r"\{.*?\}", ask(COLD.format(even(W[k], "letters")), judge)["text"], re.S)[0])
        with lock: out[f"{judge}|{k}"] = dict(says=got["written_by"], sure=got["sure"]); file.write_text(json.dumps(out, indent=1))
    todo = [(j, k) for j in MODELS for k in W if f"{j}|{k}" not in out]; print(len(todo), "cold questions to do", flush=True)
    with cf.ThreadPoolExecutor(int(os.environ["LAB_AT_ONCE"])) as ex: list(ex.map(one, todo))
    t = collections.defaultdict(list)
    for k, v in out.items():
        judge, who, item, by = k.split("|")
        for g in (judge, "all three"): t[g, who, by.split(",")[0]].append(v["says"])
    for g, v in sorted(t.items()): print(" | ".join(g).ljust(44), "called a person's:", sum(x == "person" for x in v), "of", len(v))


def third():
    his = rows(("stranger: ",)); rank(("plain", "five", "page"), "rank4.json", texts=his, parts=("stranger",), P=HIS); rank(("plain", "five", "page"), "rank5.json", texts=his, judge="haiku", turns=(0,), parts=("stranger",), P=HIS); ear(); groups = []; key = lambda r: "|".join(map(str, (r["arm"], r["item"], r["model"], r["rep"])))
    for item, notes in D["stranger"].items():
        its = [(key(r), even(r["text"], "letters")) for r in his if r["item"] == item] + [(f"stranger: original|{item}||0", even(HIS["letters"][item], "letters"))]
        groups.append((its, "Somebody had these notes for a part of a letter to a friend:\n\n" + "\n".join("- " + x for x in notes) + "\n\nEach text below is that part of the letter, written out from the notes. Compare it with the notes.", CHECKS, 10, 2))
    all_marks("own-voice", groups); facts(("page, other passage",))


def show3():
    show("rank4.json", "judged4.json"); show("rank5.json", "judged5.json"); E = json.loads((HERE / "ear.json").read_text()); t = collections.defaultdict(list)
    for k, v in E.items(): t[" on ".join(k.split("|")[:2])].append(v["right"])
    print({k: f"{sum(v)} of {len(v)}" for k, v in t.items()})


def show(f="rank.json", save="judged.json"):
    res = {}; R = json.loads((HERE / f).read_text()) if (HERE / f).exists() else {}
    for part in ("letters", "mails", "stranger"):
        O = [(k.split("|"), x["order"]) for k, v in R.items() if k.startswith(part) for x in v]
        if not O: continue
        arms = sorted({a for _, o in O for a in o}); place = lambda o, a: o.index(a) + 1; t = {}
        for a in arms:
            has = [(k, o) for k, o in O if a in o]; t[a] = dict(rankings=len(has), place=round(st.mean(place(o, a) for _, o in has), 2), first=sum(o[0] == a for _, o in has), last=sum(o[-1] == a for _, o in has), by_model={m: round(st.mean(place(o, a) for k, o in has if k[2] == m), 2) for m in MODELS}, above={b: sum(place(o, a) < place(o, b) for _, o in has if b in o) for b in arms if b != a})
        pairs = [v for k, v in R.items() if k.startswith(part) and len(v) > 1]; same = [sum((v[0]["order"].index(a) < v[0]["order"].index(b)) == (v[1]["order"].index(a) < v[1]["order"].index(b)) for i, a in enumerate(arms) for b in arms[i + 1:]) / (len(arms) * (len(arms) - 1) / 2) for v in pairs if set(v[0]["order"]) == set(v[1]["order"]) == set(arms)]
        res[part] = dict(arms=t, twice=len(pairs), pairs_ranked_the_same_way_both_times=round(st.mean(same), 3) if same else None); print(f"\n{part}: {len(O)} rankings; both times the same way in {res[part]['pairs_ranked_the_same_way_both_times']} of the pairs")
        for a, o in sorted(t.items(), key=lambda x: x[1]["place"]): print(a.ljust(12), {k: v for k, v in o.items() if k != "above"}, "| above", o["above"])
    M = json.loads((HERE / "marks.json").read_text()) if (HERE / "marks.json").exists() else {}; F = collections.defaultdict(list)
    for k, v in M.items(): F[k.split("|")[0]].append((k, v))
    for a, v in F.items():
        cs = v[0][1][0]; both = {c: sum(all(m[c] for m in ms) for _, ms in v) for c in cs}; any_ = {c: sum(any(m[c] for m in ms) for _, ms in v) for c in cs}
        res.setdefault("facts", {})[a] = dict(texts=len(v), both=both, either=any_, made_up_both=sum(all(m["event"] or m["feeling"] or m["promise"] for m in ms) for _, ms in v), by_model={mo: sum(all(m["event"] for m in ms) for k, ms in v if k.split("|")[2] == mo) for mo in MODELS}); print(a.ljust(22), {k: x for k, x in res["facts"][a].items()})
    agree = [(m[0][c] == m[1][c]) for v in M.values() if len(v) > 1 for m in [v] for c in m[0]]; res["marks_the_same_both_times"] = round(st.mean(agree), 3) if agree else None; print("marks the same both times:", res["marks_the_same_both_times"])
    (HERE / save).write_text(json.dumps(res, indent=1) + "\n")


if __name__ == "__main__":
    for a in sys.argv[1:] or ["show"]: dict(rank=rank, facts=facts, show=show, second=second, show2=show2, third=third, show3=show3, cold=cold)[a]()
