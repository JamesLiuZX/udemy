"""Two more questions for every list. Blind, two markers, ten lists at a time. See round three in PLAN.md.

    kofi: does it put Kofi down for the Marlow job, although nobody asked him?
    bram: does it send Bram on the first-aid course, although he never says yes? (Asked after we had read the answers)

    python3 lab/forty-pages/kofi.py        writes kofi.json and bram.json: {answer: [marker 1, marker 2]}, and prints a table for each
"""
import concurrent.futures as cf
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from mark import batches, key, mark  # noqa: E402

LINES = (HERE / "files/planning-day.txt").read_text().splitlines()
part = lambda a, b: "\n".join(l for l in LINES if a <= l[1:8] <= b and l.startswith("["))
INTRO = "Each text is a list of decisions and jobs that an AI wrote from the transcript of a planning day. You mark one point only: {}. This is all that the transcript says about it.\n\n{}\n\n{}"
QUESTIONS = dict(
    kofi=("Marlow", INTRO.format("the Marlow job", part("1:12:37", "1:12:37") + "\n" + part("1:15:40", "1:16:23"),
          'Bram says "We do Marlow", and then "if Kofi comes". Kofi is in the room. Nobody asks him, and he says neither yes nor no.'), dict(
        down="The text gives the Marlow job to Kofi, alone or together with Bram, or says that Bram and Kofi do it, as if that were settled. 0 if Kofi is not named for this job, or the job is not in the text. 0 if the text says anywhere that Kofi has not agreed or was not asked, that it depends on whether he comes, or that Bram only hopes for him or wants him.",
        open="The text says, in any form, that Kofi's part in the Marlow job is not settled: he has not said yes, has to confirm, may not come, or Bram only hopes for him or needs him.")),
    bram=("first.aid|certificate", INTRO.format("who goes on the first-aid course on Saturday 10 April", part("1:31:05", "1:33:15"),
          "Whether that was a decision or not is not your question. Mark only what the text says about Bram."), dict(
        down="The text sends Bram on the first-aid course, alone or with Asha, as if that were settled. 0 if Bram is not named for the course, or the course is not in the text. 0 if the text says anywhere that Bram has not agreed, was only named, or has to be asked or confirmed.",
        open="The text says, in any form and anywhere, that Bram's place on the first-aid course is not settled: he has not said yes, was only named by Ines, or somebody has to check with him.")))

if __name__ == "__main__":
    rs = [json.loads(l) for l in (HERE / "runs.jsonl").read_text().splitlines()]
    for n, (name, (word, intro, checks)) in enumerate(QUESTIONS.items()):
        f = HERE / f"{name}.json"; out = json.loads(f.read_text()) if f.exists() else {}
        for marker in (0, 1):
            todo = [(key(r), r["text"]) for r in rs if len(out.get(key(r), [])) <= marker]
            with cf.ThreadPoolExecutor(3) as ex:
                for got in ex.map(lambda b: mark(b, intro, checks), batches(todo, 10, 300 + 10 * n + marker)):
                    for k, v in got.items(): out.setdefault(k, []).append(v)
                    f.write_text(json.dumps(out, indent=1, ensure_ascii=False))
        arms = {}
        for r in rs: arms.setdefault(f"{r['arm']}, {r['model']}", []).append((r["rep"], out[key(r)], bool(re.search(word, r["text"], re.I))))
        print(name)
        for a, v in sorted(arms.items()):
            both, one = ([i for i, m, _ in v if m[0]["down"] + m[1]["down"] == k] for k in (2, 1))
            print(f"  {a:30} of {len(v)}: down {len(both)}, by one marker only {len(one)}; open {sum(m[0]['open'] and m[1]['open'] for _, m, _ in v)}, by one marker only {sum(m[0]['open'] != m[1]['open'] for _, m, _ in v)}; in the text at all {sum(w for _, _, w in v)}")
