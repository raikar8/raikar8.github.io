"use client";

import { useState } from "react";
import data from "@/data/quizvaani-spatial.json";

// The host's traced studio reflections (QuizVaani quiz/audio/spatial.py,
// Scene._paths): arrival time after the direct sound against level relative
// to it. Stems from a -42 dB floor; left/right mirror pairs, which arrive at
// the same instant and level, are merged into one mark.

type Path = { ms: number; db: number; az: number; el: number; m: number; bounces: number };

const W = 640;
const H = 300;
const M = { top: 22, right: 16, bottom: 36, left: 44 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const X_MAX = 140;
const Y_MIN = -42;
const x = (ms: number) => M.left + (ms / X_MAX) * PW;
const y = (db: number) => M.top + (db / Y_MIN) * PH;

const series = [
  { bounces: 1, label: "One bounce", color: "var(--series-1)" },
  { bounces: 2, label: "Two bounces", color: "var(--series-2)" },
];

function surface(p: Path): string {
  if (p.bounces === 0) return "direct sound";
  if (p.bounces === 2) return "two bounces";
  if (p.el < -30) return "floor";
  if (p.el > 30) return "ceiling";
  if (Math.abs(p.az) < 30) return "stage wall, ahead";
  if (Math.abs(p.az) > 150) return "back wall";
  return "side wall";
}

const dir = (p: Path) => `az ${p.az > 0 ? "+" : ""}${p.az}°, el ${p.el > 0 ? "+" : ""}${p.el}°`;

// merge mirror pairs
const marks: { ms: number; db: number; bounces: number; paths: Path[] }[] = [];
for (const p of data.paths as Path[]) {
  const hit = marks.find((m) => m.ms === p.ms && m.db === p.db && m.bounces === p.bounces);
  if (hit) hit.paths.push(p);
  else marks.push({ ms: p.ms, db: p.db, bounces: p.bounces, paths: [p] });
}
marks.sort((a, b) => a.ms - b.ms);

const LABELS: { ms: number; text: string; dy: number }[] = [
  { ms: 3.88, text: "floor, 3.9 ms", dy: -10 },
  { ms: 41.32, text: "ceiling, 41 ms", dy: -10 },
  { ms: 65.73, text: "side walls, 66 ms", dy: -10 },
];

export function Echogram() {
  const [hover, setHover] = useState<number | null>(null);
  const reflections = data.paths.length - 1;
  const h = hover !== null ? marks[hover] : null;
  const tipLeft = h !== null && x(h.ms) > W * 0.6;

  return (
    <figure className="not-prose chart">
      <div className="chart-head">
        <p className="chart-title">The host&apos;s voice in the studio: direct sound and {reflections} traced reflections</p>
        <div className="chart-legend">
          {series.map((s) => (
            <span key={s.bounces} className="chart-legend-item">
              <span className="chart-swatch chart-swatch-block" style={{ background: s.color, borderRadius: "50%" }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>
      <div className="chart-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Echogram: level against arrival time for the direct sound and ${reflections} reflections`}>
          {[0, -10, -20, -30, -40].map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={M.left - 8} y={y(t) + 4} textAnchor="end" className="chart-tick">{t}</text>
            </g>
          ))}
          <text x={12} y={M.top + PH / 2} transform={`rotate(-90 12 ${M.top + PH / 2})`} textAnchor="middle" className="chart-tick">
            dB re direct
          </text>
          {[0, 20, 40, 60, 80, 100, 120, 140].map((t) => (
            <text key={t} x={x(t)} y={H - 14} textAnchor={t === X_MAX ? "end" : "middle"} className="chart-tick">
              {t} ms
            </text>
          ))}

          {marks.map((m, i) => {
            const color = m.bounces === 0 ? "var(--text)" : series[m.bounces - 1].color;
            const dim = hover !== null && hover !== i;
            return (
              <g key={i} opacity={dim ? 0.45 : 1}>
                <line x1={x(m.ms)} x2={x(m.ms)} y1={y(Y_MIN)} y2={y(m.db)} stroke={color} strokeWidth={2} />
                <circle cx={x(m.ms)} cy={y(m.db)} r={m.paths.length > 1 ? 5 : 4} fill={color} stroke="var(--bg-surface)" strokeWidth={2} />
              </g>
            );
          })}
          <text x={x(0) + 8} y={y(0) + 4} className="chart-annot">direct, 1.5 m ahead</text>
          {LABELS.map((l) => {
            const m = marks.find((k) => k.ms === l.ms)!;
            return (
              <text key={l.ms} x={x(m.ms) + 6} y={y(m.db) + l.dy} className="chart-annot">
                {l.text}
              </text>
            );
          })}

          {/* hit targets: one column per mark */}
          {marks.map((m, i) => (
            <rect
              key={`hit${i}`}
              x={x(m.ms) - 6}
              y={M.top}
              width={12}
              height={PH}
              fill="transparent"
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            />
          ))}
        </svg>
        {h && (
          <div
            className="chart-tooltip"
            style={{
              left: `${(x(h.ms) / W) * 100}%`,
              top: `${(Math.min(y(h.db), H * 0.55) / H) * 100}%`,
              transform: tipLeft ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
            }}
          >
            <p className="chart-tooltip-head">
              +{h.ms.toFixed(1)} ms · {h.db.toFixed(1)} dB
            </p>
            {h.paths.map((p, k) => (
              <p key={k} className="chart-tooltip-row">
                <span>
                  {surface(p)} · {dir(p)}
                </span>
                <strong>{p.m.toFixed(1)} m</strong>
              </p>
            ))}
          </div>
        )}
      </div>
      <figcaption className="chart-caption">
        The host sits 1.5 m ahead in a {data.studio_m.join(" × ")} m studio; image sources up to two bounces, each
        arriving through the head from its own direction. Mirror-image left/right pairs arrive together and are drawn as
        one larger mark. After about 140 ms the diffuse tail takes over.
      </figcaption>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Arrival</th>
              <th>Level</th>
              <th>Path</th>
              <th>Direction</th>
              <th>Length</th>
            </tr>
          </thead>
          <tbody>
            {(data.paths as Path[])
              .slice()
              .sort((a, b) => a.ms - b.ms)
              .map((p, i) => (
                <tr key={i}>
                  <td>{p.ms.toFixed(1)} ms</td>
                  <td>{p.db.toFixed(1)} dB</td>
                  <td style={{ textAlign: "left" }}>{surface(p)}</td>
                  <td>{dir(p)}</td>
                  <td>{p.m.toFixed(1)} m</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
