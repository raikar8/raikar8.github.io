"""Render the QuizVaani spatial-audio clips and the host's echogram for the blog.

Usage (with QuizVaani's own virtualenv):

    <QuizVaani>/.venv/Scripts/python.exe render_quizvaani_spatial.py <QuizVaani dir> <output dir>

Writes tour-mono.ogg, tour-model.ogg, tour-kemar.ogg and
quizvaani-spatial.json to <output dir>; move the JSON to src/data/.

The tour is the game's own (quiz.audio.spatial.tour): ticks at five directions,
the host across the desk, then the sting, lock-in, correct and wrong sounds as
placed in the studio. It is rendered once per head with the game's Scene and
default [spatial] settings, and once in plain mono. Only the built-in
synthesised sounds are used (a throwaway empty folder stands in for [sounds]
dir), and the host is Kokoro hm_omega (Apache-2.0). KEMAR responses:
Gardner & Martin, MIT Media Lab, 1994.

The echogram is Scene._paths for the host's place: the direct sound and every
traced reflection (Allen & Berkley image sources, up to two bounces).
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
from dataclasses import replace
from pathlib import Path

import numpy as np

QV = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
os.chdir(QV)
sys.path.insert(0, str(QV))

import soundfile  # noqa: E402

from quiz.audio import sfx  # noqa: E402
from quiz.audio.custom_sounds import prepare  # noqa: E402
from quiz.audio.spatial import Scene, tour  # noqa: E402
from quiz.audio.tts import make_tts  # noqa: E402
from quiz.config import load_config  # noqa: E402

RATE = 48000
KEEP = ("sting", "lock", "correct", "wrong")

cfg = load_config()
with tempfile.TemporaryDirectory() as empty:
    sounds = prepare(sfx.build(RATE), RATE, Path(empty), cfg.sounds).sounds
sounds = {k: v for k, v in sounds.items() if k in KEEP}

tts = make_tts(replace(cfg.tts, engine="kokoro", voice="hm_omega"), cfg.path("models"))
tts.out_rate = RATE
host = tts.synth("Welcome back to the studio. Here is your next question.")

renders, notes = {}, None
for head in ("model", "kemar"):
    scene = Scene(replace(cfg.spatial, head=head), RATE)
    if head != scene.head:
        raise SystemExit(f"head {head!r} is not available (run setup_models.py)")
    spatial, mono, notes = tour(scene, sounds, host)
    renders[head] = spatial
    renders["mono"] = mono

# one gain for all three, so levels compare
peak = max(float(np.max(np.abs(x))) for x in renders.values())
g = 0.89 / peak
for name, x in renders.items():
    # libsndfile's Vorbis encoder can crash on one large write: write in blocks
    y = (x * g).astype(np.float32)
    with soundfile.SoundFile(str(OUT / f"tour-{name}.ogg"), "w", RATE, 2, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(y), 4096):
            f.write(y[i:i + 4096])

# the host's echogram
scene = Scene(cfg.spatial, RATE)
hp = scene.place("host")
paths = []
for az, el, gain, delay, length, bounces in scene._paths(hp.azimuth, hp.elevation, hp.distance):
    paths.append({"ms": round(delay / RATE * 1000, 2), "db": round(20 * np.log10(max(gain, 1e-9)), 1),
                  "az": round(az), "el": round(el), "m": round(length, 2), "bounces": bounces})
direct = paths[0]["db"]
for p in paths:
    p["db"] = round(p["db"] - direct, 1)

data = {
    "studio_m": list(scene.size),
    "host": {"azimuth": hp.azimuth, "elevation": hp.elevation, "distance": hp.distance},
    "paths": paths,
    "tour": [n.strip() for n in notes],
    "seconds": round(len(renders["mono"]) / RATE, 2),
}
(OUT / "quizvaani-spatial.json").write_text(json.dumps(data, indent=1), encoding="utf-8")
print(len(paths) - 1, "reflections;", data["seconds"], "s")
print("\n".join(data["tour"]))
print(sorted(paths[1:], key=lambda p: p["ms"])[:5])
