#!/usr/bin/env python3
"""Builds the private page on which James signs the season, week by week.

    python3 studio/tools/season.py             # build/season/: one page, small copies of the films, clips and articles (nothing is published)
    python3 studio/tools/season.py --quick     # without making new videos: what exists is used, the rest is shown as "being made"
    python3 studio/tools/season.py --sent      # after publishing: remember what the page now holds, so that the next time only changes are sent

What stands on it is in studio/season/season.yaml. The page asks for one tick a piece, and gives back a text that James pastes into a chat:
that text is his signature, and his lines for studio/channel.yaml. Everything that is not in the season (money films, looks, voices, other titles)
stays on the older page, the screening room (studio/tools/gallery.py), whose tools do the work here too.

Publishing is a separate step: the folder goes to a private artifact, file by file; build/season/calls.json holds a division into calls.
"""
import argparse, datetime, importlib.util, json, math, shutil, subprocess, sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / "studio/season", ROOT / "build/season"
_spec = importlib.util.spec_from_file_location("studio_gallery", ROOT / "studio/tools/gallery.py")
G = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(G)
G.OUT = OUT


def script(folder):
    return ROOT / folder / "script.md"


def piece(kind, name, folder, quick, mb, height=720, thumb=None, poster=3):
    """A film or a clip: its small copy, its picture, its words. None when not even the script is there."""
    video = f"{folder}/build/{Path(folder).name}.mp4"
    if not script(folder).exists():
        return {"id": name, "folder": folder, "making": True}
    if quick and not (OUT / f"media/{kind}-{name}.mp4").exists():
        video = "nothing/yet.mp4"
    x = {"id": name, "script": f"{folder}/script.md", "video": video, "mb": mb, "height": height, "poster": poster}
    if thumb and (ROOT / folder / "build/thumbs" / thumb).exists():
        x["thumbs"] = [f"{folder}/build/thumbs/{thumb}"]
    y = G.moving(kind, x)
    y.pop("titles", None), y.pop("mb", None)
    if y.get("thumbs"):
        y["thumb"] = y.pop("thumbs")[0]["img"]
    y["making"] = not y["video"]
    m = G.front(f"{folder}/script.md")
    y["minutes"] = max(1, round((y["video"] or {}).get("seconds", 60 * float(m.get("duration_target") or 1)) / 60))
    if y["video"]:
        y["seconds"] = y["video"]["seconds"]
        y["video"] = y["video"]["file"]
    y["verified"] = bool(m.get("verified"))
    return y


def article(slug):
    if not slug or not (ROOT / "articles" / slug / "article.md").exists():
        return None
    # an article is finished when its page with the pictures is in git: until then somebody may still be drawing
    if subprocess.run(["git", "ls-files", "--error-unmatch", f"articles/{slug}/index.html"], cwd=ROOT, capture_output=True).returncode:
        return {"slug": slug, "title": G.front(f"articles/{slug}/article.md").get("title"), "making": True}
    a = G.article(slug)
    if a:
        a["cover"] = (a.pop("covers") or [{}])[0].get("img")
        a["folder"], a["verified"] = f"articles/{slug}", bool(G.front(f"articles/{slug}/article.md").get("verified"))
    return a


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--quick", action="store_true"), p.add_argument("--sent", action="store_true")
    o = p.parse_args()
    if o.sent:
        d = json.loads((OUT / "calls.json").read_text())["digest"]
        (OUT / "sent.json").write_text(json.dumps(d, indent=1))
        return print(f"{len(d)} files marked as sent.")
    OUT.mkdir(parents=True, exist_ok=True)
    S = yaml.safe_load((SRC / "season.yaml").read_text(encoding="utf-8"))
    data = {k: S[k] for k in ("title", "screening_room", "classroom", "site", "lines", "asks", "settled")}
    q = S["opening"]
    data["opening"] = {**piece("film", q["film"], f"episodes/{q['film']}", o.quick, 5.5, poster=q.get("poster", 3)), "why": q["why"]}
    data["weeks"] = []
    for w in S["weeks"]:
        a = w["from"]
        b = a + datetime.timedelta(days=6)
        film = piece("film", w["film"], f"episodes/{w['film']}", o.quick, w.get("mb", 21.5), thumb=w.get("thumb"), poster=w.get("poster", 20))
        art = article(w.get("article"))
        clips = [piece("clip", c, f"episodes/short-{c}", o.quick, 3, height=1200, poster=2) for c in w.get("clips") or []]
        need = [x for x in (film, art, *clips) if x and not x.get("making")]
        data["weeks"].append({"id": a.isoformat(), "from": f"{a.day} {a:%B}", "short": f"{a.day} {a:%b}", "to": f"{b.day} {b:%B}", "why": w.get("why", ""), "look": w.get("look") or [], "film": film, "article": art, "clips": clips,
                              "minutes": math.ceil(sum(x.get("minutes") or 1 for x in need) / 5) * 5})
    (OUT / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    shutil.copyfile(SRC / "index.html", OUT / "index.html")
    G.pack()
    for m in dict.fromkeys(G.missing):
        if not m.startswith("nothing/"):
            print("  not there yet:", m)


if __name__ == "__main__":
    main()
