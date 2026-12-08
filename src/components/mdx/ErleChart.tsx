"use client";

import { useState } from "react";
import data from "@/data/cabin-erle.json";

// ERLE per 100 ms for the cabin-voice-lab AEC: echo only, 0 dB playback,
// four-mic aggregate. Two series, one axis, crosshair tooltip, table view.

const W = 640;
const H = 300;
const M = { top: 16, right: 16, bottom: 36, left: 44 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const Y_MAX = 110;

const series = [
  { key: "linear" as const, label: "Linear echo", color: "var(--series-1)" },
  { key: "nonlinear" as const, label: "Nonlinear echo (tanh, drive 8)", color: "var(--series-2)" },
];

const n = data.linear.length;
const seconds = (n * data.hop_ms) / 1000;
const x = (i: number) => M.left + ((i + 0.5) / n) * PW;
const y = (v: number) => M.top + PH - (Math.min(v, Y_MAX) / Y_MAX) * PH;
const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");

export function ErleChart() {
  const [hover, setHover] = useState<number | null>(null);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(n - 1, Math.floor(frac * n))));
  }

  const bandX = M.left + ((seconds - 5) / seconds) * PW;
  const hx = hover !== null ? x(hover) : 0;
  const tipLeft = hover !== null && hx > W * 0.62;

  return (
    <figure className="not-prose chart">
      <div className="chart-head">
        <p className="chart-title">Echo return loss enhancement over a 15 s echo-only run</p>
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
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Line chart of ERLE in dB over 15 seconds for linear and nonlinear echo">
          {/* benchmark window */}
          <rect x={bandX} y={M.top} width={M.left + PW - bandX} height={PH} fill="var(--bg-elevated)" opacity={0.6} />
          <text x={bandX + 6} y={M.top + 12} className="chart-annot">benchmark window (last 5 s)</text>

          {/* grid + y axis */}
          {[0, 20, 40, 60, 80, 100].map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={M.left - 8} y={y(t) + 4} textAnchor="end" className="chart-tick">{t}</text>
            </g>
          ))}
          <text x={12} y={M.top + PH / 2} transform={`rotate(-90 12 ${M.top + PH / 2})`} textAnchor="middle" className="chart-tick">
            ERLE (dB)
          </text>

          {/* x axis */}
          {[0, 3, 6, 9, 12, 15].map((t) => (
            <text key={t} x={M.left + (t / seconds) * PW} y={H - 14} textAnchor="middle" className="chart-tick">
              {t}s
            </text>
          ))}

          {/* pooled benchmark values over the window */}
          {series.map((s) => {
            const v = s.key === "linear" ? data.linear_last5s_db : data.nonlinear_last5s_db;
            return (
              <line key={s.key} x1={bandX} x2={M.left + PW} y1={y(v)} y2={y(v)} stroke={s.color} strokeWidth={1} strokeDasharray="4 3" opacity={0.9} />
            );
          })}

          {/* series */}
          {series.map((s) => (
            <path key={s.key} d={path(data[s.key])} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />
          ))}

          {/* crosshair */}
          {hover !== null && (
            <g>
              <line x1={hx} x2={hx} y1={M.top} y2={M.top + PH} stroke="var(--text-muted)" strokeWidth={1} />
              {series.map((s) => (
                <circle key={s.key} cx={hx} cy={y(data[s.key][hover])} r={4} fill={s.color} stroke="var(--bg-surface)" strokeWidth={2} />
              ))}
            </g>
          )}

          <rect
            x={M.left}
            y={M.top}
            width={PW}
            height={PH}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hover !== null && (
          <div
            className="chart-tooltip"
            style={{
              left: `${(hx / W) * 100}%`,
              transform: tipLeft ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
            }}
          >
            <p className="chart-tooltip-head">t = {((hover + 1) * data.hop_ms / 1000).toFixed(1)} s</p>
            {series.map((s) => (
              <p key={s.key} className="chart-tooltip-row">
                <span className="chart-swatch" style={{ background: s.color }} />
                <span>{s.key === "linear" ? "Linear" : "Nonlinear"}</span>
                <strong>{data[s.key][hover].toFixed(1)} dB</strong>
              </p>
            ))}
          </div>
        )}
      </div>
      <figcaption className="chart-caption">
        Each point is one 100 ms window, energy summed over the four active mics. Dashed lines: the
        benchmark&apos;s pooled value over the last 5 s ({data.linear_last5s_db.toFixed(1)} dB linear,{" "}
        {data.nonlinear_last5s_db.toFixed(1)} dB nonlinear).
      </figcaption>
      <details className="chart-table">
        <summary>Show as a table (1 s steps)</summary>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Linear (dB)</th>
              <th>Nonlinear (dB)</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.floor(seconds) }, (_, s) => (s + 1) * 10 - 1).map((i) => (
              <tr key={i}>
                <td>{((i + 1) * data.hop_ms / 1000).toFixed(0)} s</td>
                <td>{data.linear[i].toFixed(1)}</td>
                <td>{data.nonlinear[i].toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
