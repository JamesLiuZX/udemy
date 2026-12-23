"""Kokoro 82M. cfg: name (af_heart, or a blend such as "af_heart:0.6,af_bella:0.4"), speed.
Next to each clip it writes <clip>.json: [[word, start, end], ...] in seconds, from the lengths the model itself gives to every sound."""
import json, os, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, torch
torch.set_num_threads(int(os.environ.get("STUDIO_THREADS", "3")))
from kokoro import KPipeline
job = json.load(open(sys.argv[1])); cfg = job["cfg"]; name = cfg.get("name", "af_heart")
pipe = KPipeline(lang_code=name[0], repo_id="hexgrad/Kokoro-82M")
if ":" in name:
    parts = [(v, float(w)) for v, w in (x.split(":") for x in name.split(","))]; tot = sum(w for _, w in parts)
    voice = sum(pipe.load_voice(v) * (w / tot) for v, w in parts)
else:
    voice = name
for i, it in enumerate(job["items"]):
    audio, words, off = [], [], 0.0
    for r in pipe(it["text"], voice=voice, speed=float(cfg.get("speed", 1.0)), split_pattern=None):
        a = r.audio.numpy()
        words += [[k.text, round(k.start_ts + off, 4), round(k.end_ts + off, 4)] for k in (r.tokens or [])
                  if k.start_ts is not None and any(c.isalnum() for c in k.text)]
        audio.append(a); off += len(a) / 24000
    with open(it["out"][:-4] + ".json", "w") as f: json.dump(words, f)
    sf.write(it["out"], np.concatenate(audio), 24000)
    if i % 10 == 9: print(f"    {i + 1}/{len(job['items'])}", flush=True)
