"""Render the QuizVaani barge-in clips and VAD trace for the blog post.

Usage (with QuizVaani's own virtualenv, so its models and packages are used):

    <QuizVaani>/.venv/Scripts/python.exe render_quizvaani_clips.py <QuizVaani dir> <output dir>

Writes host.ogg, mic.ogg, clean.ogg and quizvaani-bargein.json to <output dir>;
move the JSON to src/data/.

The scene is the echo eval's "typical" room (quiz/evals/aec.py): the host's
line comes back through a 60 ms delay and a 0.3 s RT60 room at gain 0.35, plus
room noise. The player cuts in over the options. Everything downstream is the
game's own code: the WebRTC canceller as configured in quiz/audio/engine.py,
Silero VAD, and the barge-in rule from quiz/audio/decisions.py. Two detectors
run, as in the engine: one on the raw microphone, one on the cleaned signal.
The host stops 50 ms after the rule fires, as the speaker queue is flushed.

Voices are Kokoro v1.0 (Apache-2.0): hm_omega (the game's default host) and
hf_alpha for the player.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import numpy as np

QV = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
os.chdir(QV)
sys.path.insert(0, str(QV))

import soundfile  # noqa: E402

from quiz.audio.decisions import BargeInRule, NoiseFloor  # noqa: E402
from quiz.audio.engine import _make_canceller  # noqa: E402
from quiz.config import load_config  # noqa: E402
from quiz.evals import audio as A  # noqa: E402
from quiz.evals.aec import CONDITIONS, _noise, fconv  # noqa: E402
from quiz.vadlab.models import load  # noqa: E402

SR = A.SR
TEN_MS = 160
FRAME = 512
HOST = "kokoro:hm_omega"
PLAYER = "kokoro:hf_alpha"
HOST_TEXT = ("Which city is the capital of Madhya Pradesh? Option A, Indore. "
             "Option B, Gwalior. Option C, Bhopal. Option D, Jabalpur.")
PLAYER_TEXT = "I think it's Bhopal."
ONSET_S = 4.6

cfg = load_config()
voices = A.Voices(cfg, QV / "logs" / "evals" / "cache")
far_line = voices.say(HOST, HOST_TEXT).astype(np.float64) * 10 ** (6 / 20)
near = voices.say(PLAYER, PLAYER_TEXT).astype(np.float64) * 10 ** (-2 / 20)

delay_ms, reported, gain, rt60, _drive = CONDITIONS["typical"]
rng = np.random.default_rng(7)
h = np.concatenate([np.zeros(int(delay_ms * SR / 1000)), A.room_ir(rng, rt60)]) * gain

onset = int(ONSET_S * SR)
total = max(len(far_line), onset + len(near)) + int(1.0 * SR)
total -= total % 2560  # whole 10 ms blocks and whole 32 ms frames
played = np.zeros(total)
played[: len(far_line)] = far_line[:total]
near_full = np.zeros(total)
near_full[onset: onset + len(near)] = near
noise = _noise(total, rng)
echo = fconv(played, h)[:total]

ap = _make_canceller()
ap.set_stream_delay(int(reported))
vad_raw, vad_clean = load("silero"), load("silero")
rule = BargeInRule(cfg.vad.barge_in_threshold, cfg.vad.barge_in_min_speech_ms)
floor = NoiseFloor()


def pcm(x):
    return (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()


raw_out, clean_out = np.zeros(total), np.zeros(total)
frames = []  # per 32 ms frame: t, p_raw, p_clean, echo level, rule state
buf_raw, buf_clean = np.zeros(0), np.zeros(0)
fired_at = None
for i in range(0, total, TEN_MS):
    mic = echo[i:i + TEN_MS] + near_full[i:i + TEN_MS] + noise[i:i + TEN_MS]
    raw_out[i:i + TEN_MS] = mic
    ap.process_reverse_stream(pcm(played[i:i + TEN_MS]))
    clean = np.frombuffer(ap.process_stream(pcm(mic)), np.int16).astype(np.float64) / 32767
    clean_out[i:i + TEN_MS] = clean
    buf_raw = np.concatenate([buf_raw, mic])
    buf_clean = np.concatenate([buf_clean, clean])
    while len(buf_raw) >= FRAME:
        fr, fc = buf_raw[:FRAME].astype(np.float32), buf_clean[:FRAME].astype(np.float32)
        buf_raw, buf_clean = buf_raw[FRAME:], buf_clean[FRAME:]
        p_raw = float(vad_raw.score(fr))
        p_clean = float(vad_clean.score(fc))
        level = float(np.sqrt(np.mean(fc.astype(np.float64) ** 2)))
        floor.update(p_clean, level)
        fire = rule.update(p_clean, level, floor.value)
        t_end = (i + TEN_MS) / SR
        frames.append({"t": round(t_end, 3), "raw": round(p_raw, 3), "clean": round(p_clean, 3)})
        if fire and fired_at is None and i >= onset - int(0.2 * SR):
            fired_at = i + TEN_MS
            stop = fired_at + int(0.05 * SR)
            played[stop:] = 0
            echo = fconv(played, h)[:total]

# ERLE while the host talks alone (after the first second, before the player)
a, b = SR, onset
erle = 10 * np.log10(np.sum(raw_out[a:b] ** 2) / max(np.sum(clean_out[a:b] ** 2), 1e-12))
host_frames = [f for f in frames if 1.0 <= f["t"] < ONSET_S]
share = lambda key, thr: sum(f[key] >= thr for f in host_frames) / len(host_frames)  # noqa: E731

# what the game would capture and recognise: pre-roll from the rule's window
from quiz.audio.asr import Transcriber  # noqa: E402

asr = Transcriber(cfg.asr, cfg.path("models"))
hint = "Option A, Indore. Option B, Gwalior. Option C, Bhopal. Option D, Jabalpur."
pre = max(cfg.vad.pre_roll_ms // 32, 13 + 6) * FRAME
span = (max(0, fired_at - pre), onset + len(near) + int(0.4 * SR)) if fired_at else (onset, onset + len(near))
heard_raw = asr.transcribe(raw_out[span[0]:span[1]].astype(np.float32), hint).text
heard_clean = asr.transcribe(clean_out[span[0]:span[1]].astype(np.float32), hint).text

# clips (16 kHz, peak-normalised together so levels compare)
peak = max(np.max(np.abs(raw_out)), np.max(np.abs(played)), 1e-6) / 0.89
for name, x in (("host", played), ("mic", raw_out), ("clean", clean_out)):
    soundfile.write(str(OUT / f"{name}.ogg"), (x / peak).astype(np.float32), SR, format="OGG", subtype="VORBIS")

data = {
    "frame_ms": 32,
    "seconds": round(total / SR, 2),
    "onset_s": ONSET_S,
    "player_end_s": round((onset + len(near)) / SR, 2),
    "host_end_s": round(len(far_line) / SR, 2),
    "fired_s": round(fired_at / SR, 3) if fired_at else None,
    "delay_ms": round((fired_at - onset) / SR * 1000) if fired_at else None,
    "threshold": cfg.vad.barge_in_threshold,
    "erle_host_alone_db": round(float(erle), 1),
    "host_alone_speech_share_raw": round(share("raw", 0.5), 3),
    "host_alone_speech_share_clean": round(share("clean", cfg.vad.barge_in_threshold), 3),
    "heard_raw": heard_raw,
    "heard_clean": heard_clean,
    "raw": [f["raw"] for f in frames],
    "clean": [f["clean"] for f in frames],
}
(OUT / "quizvaani-bargein.json").write_text(json.dumps(data), encoding="utf-8")
print({k: v for k, v in data.items() if k not in ("raw", "clean")})
