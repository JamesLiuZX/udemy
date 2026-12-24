#!/usr/bin/env python3
"""Turn videos into numbered pictures, so that a scene can show them frame by frame (studio/kit/footage.js).

    python3 studio/tools/footage.py episodes/<slug> [more folders]        make.py does it by itself

It reads two things in the folder:

  footage.yaml         one line for each clip, seconds in the video:
                       coin: { src: ../fifty-coins/build/fifty-coins.mp4, from: 0, to: 6.4 }
                       more keys: width (longest side, 1920), fps (30), quality (2 is best, 5 is small)
  recordings/          a video of a person reading the script. voice.py has found out which seconds were used for which passage
                       ("takes" in build/timing.json). Exactly those seconds become pictures, and presenter() plays them in sync.

Phones film in high dynamic range and with an uneven number of frames a second. Both are straightened out here.
Only what changed is made again. The pictures lie in build/footage/ and may be deleted at any time.
"""
from __future__ import annotations

import hashlib, json, shutil, subprocess, sys
from pathlib import Path

import yaml


def probe(src):
    """The picture stream of a file, or None (a sound file, or one with nothing but a cover picture)."""
    d = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(src)], capture_output=True, check=True, text=True).stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video" and not s.get("disposition", {}).get("attached_pic")), None)
    if not v: return None
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), {}); zero = float(d["format"].get("start_time") or 0)
    v["sound_late"] = float(a.get("start_time") or zero) - zero          # the sound of a phone video often starts a few hundredths of a second after its picture
    return v


def colours(v, size):
    """The filter that makes ordinary pictures out of whatever the camera wrote."""
    big = f"scale=w='if(gte(iw,ih),min({size},iw),-2)':h='if(gte(iw,ih),-2,min({size},ih))':flags=lanczos"
    if v.get("color_transfer") in ("arib-std-b67", "smpte2084"):         # HDR: bright parts are rolled off instead of cut
        return "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv444p," + big + ":in_color_matrix=bt709:out_color_matrix=bt601:out_range=pc,format=yuvj444p"
    m = {"bt709": "bt709", "smpte170m": "bt601", "bt470bg": "bt601", "bt2020nc": "bt2020"}.get(v.get("color_space"), "bt709" if v["height"] >= 720 else "bt601")
    return big + f":in_color_matrix={m}:out_color_matrix=bt601:out_range=pc,format=yuvj444p"


def pictures(src, a, b, out, v, width=1920, fps=30, quality=2):
    """Seconds a to b of a video as out/00001.jpg and so on. Returns what stands in out/meta.json."""
    st = src.stat(); want = dict(src=str(src), size=st.st_size, changed=int(st.st_mtime), a=round(a, 3), b=round(b, 3), width=width, fps=fps, quality=quality); f = out / "meta.json"
    if f.exists():
        m = json.loads(f.read_text())
        if m.get("made_from") == want: return m, False
    tmp = out.with_name(out.name + ".new"); shutil.rmtree(tmp, ignore_errors=True); tmp.mkdir(parents=True)
    subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-i", str(src), "-t", f"{b - a:.3f}", "-map", "0:v:0", "-an", "-vf", f"fps=fps={fps}:start_time=0," + colours(v, width), "-q:v", str(quality), str(tmp / "%05d.jpg")], check=True)
    n = len(list(tmp.glob("*.jpg")))
    if not n: raise SystemExit(f"no pictures between {a:.2f} and {b:.2f} s in {src}")
    s = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "json", str(tmp / "00001.jpg")], capture_output=True, check=True, text=True).stdout)["streams"][0]
    m = dict(fps=fps, n=n, w=s["width"], h=s["height"], first=round(a, 3), made_from=want); (tmp / "meta.json").write_text(json.dumps(m)); shutil.rmtree(out, ignore_errors=True); tmp.rename(out); return m, True


def sounds(src, a, b):
    """The sound effects that one of our own films plays in these seconds, so that a clip from it can bring them along."""
    f = src.parent / "events.json"
    if src.parent.name != "build" or not f.exists(): return []
    return [{**{k: e.get(k, d) for k, d in (("name", ""), ("gain", 0), ("pan", 0), ("rate", 1))}, "t": round(e["t"] - a, 3)} for e in json.loads(f.read_text()).get("sfx", []) if a - 0.02 <= e["t"] <= b]


def clips(ep):
    f = ep / "footage.yaml"
    if not f.exists(): return
    missing = []
    for name, c in (yaml.safe_load(f.read_text(encoding="utf-8")) or {}).items():
        if not isinstance(name, str): raise SystemExit(f"{ep.name}: a clip in footage.yaml has the name {name!r}. YAML reads yes, no, on, off and bare numbers as values: choose another name")
        src = (ep / c["src"]).resolve()
        if not src.exists(): missing.append(f"{name} ({c['src']})"); continue
        v = probe(src); a = float(c.get("from", 0)); b = float(c["to"]) if "to" in c else float(v.get("duration") or 0)
        m, new = pictures(src, a, b, ep / "build/footage" / name, v, int(c.get("width", 1920)), int(c.get("fps", 30)), int(c.get("quality", 2)))
        m["sounds"] = sounds(src, a, b); (ep / "build/footage" / name / "meta.json").write_text(json.dumps(m))
        print(f"  {name}: {m['n']} pictures, {m['w']} x {m['h']}{'' if new else ' (there already)'}")
    if missing: raise SystemExit(f"{ep.name}: not there yet: {', '.join(missing)}")


def takes(ep):
    f = ep / "build/timing.json"
    if not f.exists(): return
    t = json.loads(f.read_text()); q = t.get("takes") or []; seen, n = {}, 0
    for k, x in enumerate(q):
        src = Path(x["file"]); v = seen.setdefault(x["file"], probe(src))
        if not v: continue
        late = v["sound_late"]; nxt = q[k + 1]["at"] if k + 1 < len(q) else x["end"] + 2
        a = max(0.0, x["since"] + late, x["from"] + late - 0.4); b = min(x["until"] + late, x["from"] + late + (nxt - x["at"]) + 0.2)      # on into the pause, but never into the next word
        b = max(b, x["from"] + late + x["end"] - x["at"]); key = hashlib.sha1(f"{x['file']}{a:.3f}{b:.3f}".encode()).hexdigest()[:12]
        m, new = pictures(src, a, b, ep / "build/footage/me" / key, v); n += new; x.update(pictures=key, first=round(m["first"] - late, 3), fps=m["fps"], n=m["n"])
    if any("pictures" in x for x in q):
        f.write_text(json.dumps(t, ensure_ascii=False)); used = {x.get("pictures") for x in q}
        for d in (ep / "build/footage/me").iterdir():
            if d.name not in used: shutil.rmtree(d)                       # pictures of a take that is not in the film any more
        print(f"  the presenter: {sum('pictures' in x for x in q)} of {len(q)} passages on camera, {n} of them new")


if __name__ == "__main__":
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for folder in sys.argv[1:]: clips(Path(folder).resolve()); takes(Path(folder).resolve())
