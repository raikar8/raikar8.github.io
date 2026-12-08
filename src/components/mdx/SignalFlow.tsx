"use client";

import { useState } from "react";

// Signal-flow diagram for the cabin-voice-lab routing modes. Each connector
// carries its channel count, so the fan-in / fan-out is visible at a glance.

interface Stage {
  name: string;
  detail: string;
  side?: string; // a side input, e.g. the AEC reference
}

interface Mode {
  id: string;
  label: string;
  stages: Stage[];
  links: string[]; // channel label on the connector after each stage
  note: string;
}

const MODES: Mode[] = [
  {
    id: "pic",
    label: "Distributed · PIC on",
    stages: [
      { name: "Cabin", detail: "4 talkers · music echo · road + HVAC noise, through measured Golf IRs" },
      { name: "Mics 2·5·7·8", detail: "four of the eight distributed mics" },
      { name: "AEC × 4", detail: "partitioned FD-NLMS, one filter per mic", side: "ref: clean playback after gain, before distortion" },
      { name: "PIC", detail: "regularised spatial inverse from measured seat IRs" },
      { name: "Enhancement × 4", detail: "Wiener or DeepFilterNet3, independent state per zone" },
      { name: "4 zone outputs", detail: "driver · front · rear L · rear R" },
    ],
    links: ["4 ch", "4 ch", "4 ch", "4 zones", "4 zones"],
    note: "Separation first, then four independent enhancers: each zone keeps its own noise estimate or recurrent state.",
  },
  {
    id: "mix",
    label: "Distributed · PIC off",
    stages: [
      { name: "Cabin", detail: "same scene and paths" },
      { name: "Mics 2·5·7·8", detail: "four distributed mics" },
      { name: "AEC × 4", detail: "same filters, kept warm across mode changes", side: "ref: clean playback" },
      { name: "Dynamic mixer", detail: "smoothed energy gain-sharing, no hard switching" },
      { name: "Enhancement × 1", detail: "one Wiener / DeepFilterNet3 state" },
      { name: "Mono output", detail: "all zones mixed" },
    ],
    links: ["4 ch", "4 ch", "4 ch", "mono", "mono"],
    note: "Mixing is not separation: cross-zone leakage and comb colouration from delayed duplicates remain.",
  },
  {
    id: "array",
    label: "Shared 8-mic array",
    stages: [
      { name: "Cabin", detail: "same scene, dashboard circular array" },
      { name: "Mics 1–8", detail: "all eight array channels" },
      { name: "AEC × 8", detail: "one adaptive filter per mic", side: "ref: clean playback" },
      { name: "4 beams", detail: "DSB, or MVDR with mask-driven covariance" },
      { name: "Dynamic mixer", detail: "beams mixed by activity" },
      { name: "Enhancement × 1", detail: "one state, mono output" },
    ],
    links: ["8 ch", "8 ch", "8 ch", "4 beams", "mono"],
    note: "Four beamformers share the same 8-channel observation; PIC is unavailable in this mode.",
  },
];

export function SignalFlow() {
  const [modeId, setModeId] = useState(MODES[0].id);
  const mode = MODES.find((m) => m.id === modeId)!;

  return (
    <figure className="not-prose flow">
      <div className="flow-tabs" role="tablist" aria-label="Routing configuration">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={m.id === modeId}
            className="flow-tab"
            onClick={() => setModeId(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <ol className="flow-chain">
        {mode.stages.map((s, i) => (
          <li key={s.name + i} className="flow-item">
            <div className={`flow-stage${s.side ? " has-side" : ""}`}>
              <span className="flow-index">{String(i).padStart(2, "0")}</span>
              <span className="flow-name">{s.name}</span>
              <span className="flow-detail">{s.detail}</span>
              {s.side && <span className="flow-side">↳ {s.side}</span>}
            </div>
            {i < mode.links.length && (
              <span className="flow-link" aria-label={`carries ${mode.links[i]}`}>
                <span>{mode.links[i]}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="flow-note">{mode.note}</figcaption>
    </figure>
  );
}
