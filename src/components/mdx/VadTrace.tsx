"use client";

import { useState } from "react";
import data from "@/data/quizvaani-bargein.json";

// Silero speech probability per 32 ms frame, on the raw microphone and on the
// echo-cancelled signal, while the host reads a question and the player cuts
// in. Rendered by scripts/render_quizvaani_clips.py with the game's own code.

const W = 640;
const H = 294;
const M = { top: 26, right: 16, bottom: 50, left: 40 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

const series = [
  { key: "raw" as const, label: "Raw microphone", color: "var(--series-2)" },
  { key: "clean" as const, label: "After echo cancellation", color: "var(--series-1)" },
];

const n = data.raw.length;
const dt = data.frame_ms / 1000;
const T = n * dt;
const x = (t: number) => M.left + (t / T) * PW;
const xi = (i: number) => x((i + 1) * dt);
const y = (p: number) => M.top + PH - p * PH;
const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${xi(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
const hostStop = data.fired_s !== null ? Math.min(data.host_end_s, data.fired_s + 0.05) : data.host_end_s;

export function VadTrace() {
  const [hover, setHover] = useState<number | null>(null);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(n - 1, Math.floor(frac * n))));
  }

  const hx = hover !== null ? xi(hover) : 0;
  const tipLeft = hover !== null && hx > W * 0.62;
  const ht = hover !== null ? (hover + 1) * dt : 0;
  const who =
    hover === null
      ? ""
      : [ht < hostStop ? "host" : null, ht >= data.onset_s && ht <= data.player_end_s ? "player" : null]
          .filter(Boolean)
          .join(" + ") || "room noise";

  return (
    <figure className="not-prose chart">
      <div className="chart-head">
        <p className="chart-title">Speech probability while the host reads and the player cuts in</p>
        <div className="chart-legend">
          {series.map((s) => (
            <span key={s.key} className="chart-legend-item">
              <span className="chart-swatch" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>
      <div className="chart-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Line chart of Silero VAD speech probability over 10 seconds on the raw and the echo-cancelled microphone signal">
          {/* who is talking */}
          <rect x={x(0)} y={M.top} width={x(hostStop) - x(0)} height={PH} fill="var(--bg-elevated)" opacity={0.45} />
          <text x={x(0) + 6} y={M.top - 8} className="chart-annot">host reading</text>
          <rect x={x(data.onset_s)} y={M.top} width={x(data.player_end_s) - x(data.onset_s)} height={PH} fill="var(--bg-elevated)" opacity={0.9} />
          <text x={x(data.onset_s) + 4} y={M.top - 8} className="chart-annot">player</text>

          {/* grid + y axis */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={M.left - 8} y={y(t) + 4} textAnchor="end" className="chart-tick">{t}</text>
            </g>
          ))}
          <line x1={M.left} x2={M.left + PW} y1={y(data.threshold)} y2={y(data.threshold)} stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="4 3" />
          <text x={M.left + PW - 4} y={y(data.threshold) - 5} textAnchor="end" className="chart-annot">barge-in threshold {data.threshold}</text>

          {/* x axis */}
          {[0, 2, 4, 6, 8].map((t) => (
            <text key={t} x={x(t)} y={M.top + PH + 16} textAnchor="middle" className="chart-tick">
              {t}s
            </text>
          ))}

          {/* series */}
          {series.map((s) => (
            <path key={s.key} d={path(data[s.key])} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />
          ))}

          {/* barge-in */}
          {data.fired_s !== null && (
            <g>
              <line x1={x(data.fired_s)} x2={x(data.fired_s)} y1={M.top} y2={M.top + PH + 22} stroke="var(--text)" strokeWidth={1} />
              <text x={x(data.fired_s)} y={M.top + PH + 34} textAnchor="middle" className="chart-annot">barge-in fires, +{data.delay_ms} ms</text>
            </g>
          )}

          {/* crosshair */}
          {hover !== null && (
            <g>
              <line x1={hx} x2={hx} y1={M.top} y2={M.top + PH} stroke="var(--text-muted)" strokeWidth={1} />
              {series.map((s) => (
                <circle key={s.key} cx={hx} cy={y(data[s.key][hover])} r={4} fill={s.color} stroke="var(--bg-surface)" strokeWidth={2} />
              ))}
            </g>
          )}

          <rect x={M.left} y={M.top} width={PW} height={PH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
        {hover !== null && (
          <div
            className="chart-tooltip"
            style={{ left: `${(hx / W) * 100}%`, transform: tipLeft ? "translateX(calc(-100% - 12px))" : "translateX(12px)" }}
          >
            <p className="chart-tooltip-head">
              t = {ht.toFixed(2)} s · {who}
            </p>
            {series.map((s) => (
              <p key={s.key} className="chart-tooltip-row">
                <span className="chart-swatch" style={{ background: s.color }} />
                <span>{s.key === "raw" ? "Raw" : "Cleaned"}</span>
                <strong>{data[s.key][hover].toFixed(2)}</strong>
              </p>
            ))}
          </div>
        )}
      </div>
      <figcaption className="chart-caption">
        While the host talks alone, the detector on the raw microphone calls{" "}
        {Math.round(data.host_alone_speech_share_raw * 100)}% of frames speech; on the cleaned signal,{" "}
        {Math.round(data.host_alone_speech_share_clean * 100)}% cross the barge-in threshold. The rule fires{" "}
        {data.delay_ms} ms after the player&apos;s first word and the host stops 50 ms later.
      </figcaption>
      <details className="chart-table">
        <summary>Show as a table (0.5 s steps)</summary>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Raw</th>
              <th>Cleaned</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.floor(T / 0.5) }, (_, k) => Math.min(n - 1, Math.round(((k + 1) * 0.5) / dt) - 1)).map((i) => (
              <tr key={i}>
                <td>{((i + 1) * dt).toFixed(2)} s</td>
                <td>{data.raw[i].toFixed(2)}</td>
                <td>{data.clean[i].toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
