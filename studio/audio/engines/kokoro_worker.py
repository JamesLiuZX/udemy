"""Kokoro 82M. cfg: name (af_heart, or a blend such as "af_heart:0.6,af_bella:0.4"), speed."""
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
    a = np.concatenate([r.audio.numpy() for r in pipe(it["text"], voice=voice, speed=float(cfg.get("speed", 1.0)), split_pattern=None)])
    sf.write(it["out"], a, 24000)
    if i % 10 == 9: print(f"    {i + 1}/{len(job['items'])}", flush=True)
