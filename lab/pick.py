#!/usr/bin/env python3
"""Copy one real answer out of a test, letter for letter, for a lecture or a film to show.

    python3 lab/pick.py office "notes: brief" 1 courses/claude-at-work/lectures/1.1-messy-notes/assets/answer.json
    python3 lab/pick.py --check courses episodes        every copied answer still equals the saved run

The file it writes says where the words came from, so that nobody has to take the picture's word for it.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]


def runs(test):
    return [json.loads(l) for l in (ROOT / "lab" / test / "runs.jsonl").read_text().splitlines() if l.strip()]


def find(test, arm, rep, model=None):
    hit = [r for r in runs(test) if r["arm"] == arm and r["rep"] == rep and (model is None or r["model"] == model)]
    if len(hit) != 1:
        raise SystemExit(f'{len(hit)} runs match lab/{test} arm "{arm}" run {rep}' + (f" model {model}" if model else "") + ": say which model" * (len(hit) > 1))
    return hit[0]


def main():
    a = sys.argv[1:]
    if a and a[0] == "--check":
        bad = n = 0
        for top in a[1:]:
            for f in sorted((ROOT / top).rglob("assets/*.json")):
                try:
                    d = json.loads(f.read_text())
                except ValueError:
                    continue
                if not (isinstance(d, dict) and d.get("copied_from", "").startswith("lab/")):
                    continue
                n += 1
                if find(d["test"], d["arm"], d["run"], d["model"])["text"] != d["text"]:
                    bad += 1; print("CHANGED", f.relative_to(ROOT))
        print(f"{n} copied answers checked, {bad} changed"); raise SystemExit(bool(bad))
    test, arm, rep, out = a[:4]
    r = find(test, arm, int(rep), a[4] if len(a) > 4 else None)
    p = ROOT / out; p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps({"copied_from": f"lab/{test}/runs.jsonl", "test": test, "arm": arm, "run": r["rep"], "model": r["model"], "day": r.get("day"), "seconds": r.get("seconds"), "text": r["text"]}, indent=1, ensure_ascii=False) + "\n")
    print(out, len(r["text"].split()), "words")


main()
