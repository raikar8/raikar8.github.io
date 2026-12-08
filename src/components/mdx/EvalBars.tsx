"use client";

import { useState } from "react";
import evals from "@/data/quizvaani-evals.json";

// Horizontal bars for one eval metric split several ways (QuizVaani's
// evals/baseline.json and EVALS.md). Single series: no legend, the title names
// it. Tabs switch between splits; hover gives the note behind each bar.

type Group = {
  title: string;
  unit: string;
  caption: string;
  reference?: { value: number; label: string };
  items: { label: string; value: number; note?: string }[];
};

const GROUPS = evals.bars as Record<string, Group>;

const W = 640;
const LABEL_W = 150;
const ROW = 32;
const BAR = 18;
const M = { top: 22, right: 54, bottom: 30 };
const PW = W - LABEL_W - M.right;

// a bar from the baseline with a 4px rounded data end, square at the baseline
function barPath(x0: number, x1: number, y: number, h: number, r = 4) {
  const rr = Math.min(r, Math.max(0, x1 - x0));
  return `M${x0},${y}H${x1 - rr}Q${x1},${y} ${x1},${y + rr}V${y + h - rr}Q${x1},${y + h} ${x1 - rr},${y + h}H${x0}Z`;
}

const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;

export function EvalBars({ groups, labels }: { groups: string[]; labels?: string[] }) {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const g = GROUPS[groups[active]];
  const H = M.top + g.items.length * ROW + M.bottom;
  const x = (v: number) => LABEL_W + v * PW;
  const yRow = (i: number) => M.top + i * ROW;

  return (
    <figure className="not-prose chart">
      {groups.length > 1 && (
        <div className="flow-tabs" role="tablist" aria-label="Split">
          {groups.map((k, i) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={i === active}
              className="flow-tab"
              onClick={() => {
                setActive(i);
                setHover(null);
              }}
            >
              {labels?.[i] ?? GROUPS[k].title}
            </button>
          ))}
        </div>
      )}
      <div className="chart-head">
        <p className="chart-title">{g.title}</p>
      </div>
      <div className="chart-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bar chart: ${g.title}`}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={M.top - 6} y2={H - M.bottom} stroke="var(--border)" strokeWidth={1} />
              <text x={x(t)} y={H - 10} textAnchor="middle" className="chart-tick">
                {t * 100}%
              </text>
            </g>
          ))}
          {g.reference && (
            <g pointerEvents="none">
              <line x1={x(g.reference.value)} x2={x(g.reference.value)} y1={M.top - 6} y2={H - M.bottom} stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="4 3" />
              <text x={x(g.reference.value)} y={M.top - 10} textAnchor="middle" className="chart-annot">
                {g.reference.label} {pct(g.reference.value)}
              </text>
            </g>
          )}
          {g.items.map((it, i) => {
            const y = yRow(i) + (ROW - BAR) / 2;
            return (
              <g
                key={it.label}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                opacity={hover === null || hover === i ? 1 : 0.55}
              >
                <rect x={0} y={yRow(i)} width={W} height={ROW} fill="transparent" />
                <text x={LABEL_W - 10} y={y + BAR / 2 + 4} textAnchor="end" className="chart-tick chart-label">
                  {it.label}
                </text>
                <path d={barPath(x(0), x(it.value), y, BAR)} fill="var(--series-1)" />
                <text x={x(it.value) + 6} y={y + BAR / 2 + 4} className="chart-tick chart-value">
                  {pct(it.value)}
                </text>
              </g>
            );
          })}
        </svg>
        {hover !== null && g.items[hover].note && (
          <div
            className="chart-tooltip"
            style={{
              left: `${(Math.min(x(g.items[hover].value), W * 0.62) / W) * 100}%`,
              top: `${((yRow(hover) + ROW) / H) * 100}%`,
              transform: "translateX(12px)",
            }}
          >
            <p className="chart-tooltip-head">{g.items[hover].label}</p>
            <p className="chart-tooltip-row">
              <span>{g.items[hover].note}</span>
              <strong>{pct(g.items[hover].value)}</strong>
            </p>
          </div>
        )}
      </div>
      <figcaption className="chart-caption">{g.caption}</figcaption>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Split</th>
              <th>Detail</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {g.items.map((it) => (
              <tr key={it.label}>
                <td>{it.label}</td>
                <td style={{ textAlign: "left" }}>{it.note}</td>
                <td>{pct(it.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
