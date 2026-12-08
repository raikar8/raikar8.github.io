"use client";

import { useState } from "react";
import evals from "@/data/quizvaani-evals.json";

// Time from the end of the player's speech to (1) the transcript and (2) the
// meaning, with a fixed 0.85 s silence endpoint against smart turn-taking.
// Stacked horizontal bars: segment 1 = endpointing + recognition, segment 2 =
// understanding. Data: QuizVaani tests/sim_turns.py (IMPLEMENTATION.md §3.12).

type Row = { said: string; fixed: number[] | null; fixedNote?: string; smart: number[] };
const ROWS = evals.turns.rows as Row[];

const W = 640;
const LABEL_W = 118;
const BAR = 16;
const LINE = 24; // one bar line
const HEAD = 20; // the phrase above its two bars
const GROUP = HEAD + 2 * LINE + 10;
const M = { top: 8, right: 52, bottom: 30 };
const X_MAX = 6;
const PW = W - LABEL_W - M.right;
const H = M.top + ROWS.length * GROUP + M.bottom;
const x = (s: number) => LABEL_W + (s / X_MAX) * PW;

const SEG = [
  { label: "End of speech → transcript", color: "var(--series-1)" },
  { label: "Transcript → meaning understood", color: "var(--series-2)" },
];

function roundEnd(x0: number, x1: number, y: number, h: number, r = 4) {
  const rr = Math.min(r, Math.max(0, x1 - x0));
  return `M${x0},${y}H${x1 - rr}Q${x1},${y} ${x1},${y + rr}V${y + h - rr}Q${x1},${y + h} ${x1 - rr},${y + h}H${x0}Z`;
}

export function TurnLatency() {
  const [hover, setHover] = useState<string | null>(null);

  function bar(key: string, v: number[] | null, note: string | undefined, y: number, label: string) {
    const dim = hover !== null && hover !== key;
    return (
      <g key={key} opacity={dim ? 0.55 : 1} onPointerEnter={() => setHover(key)} onPointerLeave={() => setHover(null)}>
        <rect x={0} y={y - (LINE - BAR) / 2} width={W} height={LINE} fill="transparent" />
        <text x={LABEL_W - 10} y={y + BAR / 2 + 4} textAnchor="end" className="chart-tick">
          {label}
        </text>
        {v ? (
          <>
            <rect x={x(0)} y={y} width={x(v[0]) - x(0) - 1} height={BAR} fill={SEG[0].color} />
            <path d={roundEnd(x(v[0]) + 1, x(v[1]), y, BAR)} fill={SEG[1].color} />
            <text x={x(v[1]) + 6} y={y + BAR / 2 + 4} className="chart-tick chart-value">
              {v[1].toFixed(2)} s
            </text>
          </>
        ) : (
          <text x={x(0) + 4} y={y + BAR / 2 + 4} className="chart-annot">
            {note}
          </text>
        )}
      </g>
    );
  }

  const tip = (() => {
    if (!hover) return null;
    const [ri, kind] = hover.split(":");
    const r = ROWS[Number(ri)];
    const v = kind === "fixed" ? r.fixed : r.smart;
    return { r, kind, v, top: M.top + Number(ri) * GROUP + HEAD + (kind === "fixed" ? LINE : 2 * LINE) + 4 };
  })();

  return (
    <figure className="not-prose chart">
      <div className="chart-head">
        <p className="chart-title">From the end of the player&apos;s speech to the game knowing the answer</p>
        <div className="chart-legend">
          {SEG.map((s) => (
            <span key={s.label} className="chart-legend-item">
              <span className="chart-swatch chart-swatch-block" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>
      <div className="chart-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Stacked bar chart of turn latency with fixed-silence and smart turn-taking for four spoken answers">
          {[0, 1, 2, 3, 4, 5, 6].map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={M.top} y2={H - M.bottom} stroke="var(--border)" strokeWidth={1} />
              <text x={x(t)} y={H - 10} textAnchor="middle" className="chart-tick">
                {t}s
              </text>
            </g>
          ))}
          {ROWS.map((r, i) => {
            const y0 = M.top + i * GROUP;
            return (
              <g key={r.said}>
                <text x={LABEL_W} y={y0 + 13} className="chart-tick chart-label">
                  {r.said}
                </text>
                {bar(`${i}:fixed`, r.fixed, r.fixedNote, y0 + HEAD + (LINE - BAR) / 2, "fixed 0.85 s")}
                {bar(`${i}:smart`, r.smart, undefined, y0 + HEAD + LINE + (LINE - BAR) / 2, "smart")}
              </g>
            );
          })}
        </svg>
        {tip && (
          <div className="chart-tooltip" style={{ left: `${(x(2) / W) * 100}%`, top: `${(tip.top / H) * 100}%` }}>
            <p className="chart-tooltip-head">
              {tip.r.said} · {tip.kind === "fixed" ? "fixed silence" : "smart turn-taking"}
            </p>
            {tip.v ? (
              <>
                <p className="chart-tooltip-row">
                  <span className="chart-swatch chart-swatch-block" style={{ background: SEG[0].color }} />
                  <span>transcript ready</span>
                  <strong>{tip.v[0].toFixed(2)} s</strong>
                </p>
                <p className="chart-tooltip-row">
                  <span className="chart-swatch chart-swatch-block" style={{ background: SEG[1].color }} />
                  <span>meaning understood</span>
                  <strong>{tip.v[1].toFixed(2)} s</strong>
                </p>
              </>
            ) : (
              <p className="chart-tooltip-row">
                <span>{tip.r.fixedNote}: the 0.85 s silence ended the turn at &quot;I think it&apos;s&quot;</span>
              </p>
            )}
          </div>
        )}
      </div>
      <figcaption className="chart-caption">
        {evals.turns.source}. Measured from the instant the player stopped speaking. Understanding here
        includes the LLM call; the rules-sure shortcut came later.
      </figcaption>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Answer</th>
              <th>Transcript, fixed / smart</th>
              <th>Understood, fixed / smart</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.said}>
                <td>{r.said}</td>
                <td>
                  {r.fixed ? `${r.fixed[0].toFixed(2)} s` : "cut off"} / {r.smart[0].toFixed(2)} s
                </td>
                <td>
                  {r.fixed ? `${r.fixed[1].toFixed(2)} s` : "wrong"} / {r.smart[1].toFixed(2)} s
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
