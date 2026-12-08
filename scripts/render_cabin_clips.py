"""Render stage-tapped demo clips from cabin-voice-lab for the blog post.

Runs the repo's own Scene + Pipeline (the same code the live engine uses) and
taps: raw driver mic, after AEC, after PIC, final output. Uses the built-in
synthetic instrumental (not any uploaded song). Writes OGG clips and a JSON of
the echo-only ERLE curve.

usage: python render_cabin_clips.py <cabin-voice-lab dir> <output dir>
(move cabin-erle.json from the output dir to src/data/)
"""
import json
import pathlib
import sys

repo = pathlib.Path(sys.argv[1]).resolve()
out = pathlib.Path(sys.argv[2]).resolve()
out.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(repo))

import numpy as np
import soundfile as sf
from cabinlab.config import Config, FS, BLOCK
from cabinlab.engine import Pipeline
from cabinlab import scene as scene_mod


def make_scene(config):
    s = scene_mod.Scene(config)
    s.music = scene_mod.Loop(scene_mod.demo_music())  # never the uploaded song
    return s


def run(config, seconds):
    s = make_scene(config)
    p = Pipeline(config, s)
    taps = {"mic": [], "aec": [], "zones": [], "out": [], "echo": []}
    try:
        for _ in range(round(seconds * FS / BLOCK)):
            mic, ref, truth = s.process()
            output, _, clean, zones = p.process(mic, ref)
            taps["mic"].append(mic[:, 0])
            taps["aec"].append(clean[:, 0])
            taps["zones"].append(zones[:, 0])
            taps["out"].append(output[:, 0])
            taps["echo"].append(truth["echo"][:, 0])
    finally:
        p.close()
    return {k: np.concatenate(v) for k, v in taps.items()}


def write_set(name, clips, start_s):
    """One common gain per set, so relative loudness between stages is honest."""
    a = int(start_s * FS)
    cut = {k: v[a:] for k, v in clips.items()}
    peak = max(np.max(np.abs(v)) for v in cut.values())
    gain = 10 ** (-1 / 20) / peak
    for k, v in cut.items():
        sf.write(out / f"{name}-{k}.ogg", (v * gain).astype(np.float32), FS, format="OGG", subtype="VORBIS")
    return gain


# A) Echo only: music through the cabin, no speech, no noise. Shows convergence.
echo_cfg = Config(scenario="echo", driving=False, hvac=False, pic=False,
                  enhancement="off", music_db=0)
e = run(echo_cfg, 12)
write_set("echo", {"mic": e["mic"], "aec": e["aec"]}, 0)

# ERLE curves, measured the way scripts/benchmark.py does: echo only, 0 dB
# playback, 15 s, energy aggregated over the four active mics, per 100 ms.
def erle_curve(nonlinear):
    cfg = Config(scenario="echo", driving=False, hvac=False, pic=False,
                 enhancement="off", music_db=0, nonlinear=nonlinear, drive=8)
    s = make_scene(cfg)
    p = Pipeline(cfg, s)
    mics, errs = [], []
    for _ in range(round(15 * FS / BLOCK)):
        mic, ref, _ = s.process()
        _, _, clean, _ = p.process(mic, ref)
        mics.append(mic)
        errs.append(clean)
    m, r = np.concatenate(mics), np.concatenate(errs)
    # ERLE per 100 ms window. The echo never goes silent here (the
    # instrumental is sustained chords), so every window's ratio is meaningful.
    hop = FS // 10
    curve = [round(float(10 * np.log10(np.sum(m[i:i+hop]**2) / (np.sum(r[i:i+hop]**2) + 1e-12))), 2)
             for i in range(0, len(m) - hop + 1, hop)]
    tail = float(10 * np.log10(np.sum(m[-5*FS:]**2) / np.sum(r[-5*FS:]**2)))
    return curve, round(tail, 2)

lin, lin_tail = erle_curve(False)
nl, nl_tail = erle_curve(True)
(out / "cabin-erle.json").write_text(json.dumps({
    "hop_ms": 100, "linear": lin, "nonlinear": nl,
    "linear_last5s_db": lin_tail, "nonlinear_last5s_db": nl_tail}))
print("ERLE last 5 s (4-mic aggregate): linear", lin_tail, "nonlinear", nl_tail)

# B) Full scene: four talkers overlapping, music, driving + ventilation noise.
#    Distributed mics, AEC -> PIC -> Wiener; listen at the driver zone.
full_cfg = Config(scenario="overlap", pic=True, enhancement="wiener")
f = run(full_cfg, 12)
write_set("full", {"mic": f["mic"], "aec": f["aec"], "pic": f["zones"], "out": f["out"]}, 2)

for p in sorted(out.glob("*.ogg")):
    print(p.name, p.stat().st_size // 1024, "KB")
