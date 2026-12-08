"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface Stage {
  label: string;
  src: string;
  note?: string;
}

interface AudioCompareProps {
  title: string;
  stages: Stage[];
  caption?: string;
}

// One player, several taps of the same moment. Switching stage keeps the
// playhead, so the difference between stages is heard at the same instant.
export function AudioCompare({ title, stages, caption }: AudioCompareProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const onTime = () => setProgress(el.currentTime);
    const onMeta = () => setDuration(el.duration || 0);
    const onEnd = () => setPlaying(false);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("loadedmetadata", onMeta);
    el.addEventListener("ended", onEnd);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("loadedmetadata", onMeta);
      el.removeEventListener("ended", onEnd);
    };
  }, []);

  function select(i: number) {
    const el = audio.current;
    if (!el || i === active) return;
    const t = el.currentTime;
    const wasPlaying = !el.paused;
    el.src = stages[i].src;
    el.currentTime = t;
    if (wasPlaying) void el.play();
    setActive(i);
  }

  function toggle() {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  }

  function seek(e: React.ChangeEvent<HTMLInputElement>) {
    const el = audio.current;
    if (!el) return;
    el.currentTime = Number(e.target.value);
    setProgress(el.currentTime);
  }

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <figure className="not-prose audio-compare">
      <div className="audio-compare-head">
        <span className="audio-compare-title">{title}</span>
        <span className="audio-compare-hint">switch stages while it plays</span>
      </div>
      <div className="audio-compare-stages" role="tablist" aria-label={`${title}: processing stage`}>
        {stages.map((s, i) => (
          <button
            key={s.src}
            type="button"
            role="tab"
            aria-selected={i === active}
            className="audio-compare-stage"
            onClick={() => select(i)}
          >
            <span className="audio-compare-index">{String(i + 1).padStart(2, "0")}</span>
            {s.label}
          </button>
        ))}
      </div>
      <div className="audio-compare-transport">
        <button
          type="button"
          className="audio-compare-play"
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.01}
          value={progress}
          onChange={seek}
          className="audio-compare-seek"
          aria-label="Seek"
        />
        <span className="audio-compare-time">
          {fmt(progress)} / {fmt(duration)}
        </span>
      </div>
      {stages[active].note && <p className="audio-compare-note">{stages[active].note}</p>}
      <audio ref={audio} src={stages[0].src} preload="metadata" />
      {caption && <figcaption className="audio-compare-caption">{caption}</figcaption>}
    </figure>
  );
}
