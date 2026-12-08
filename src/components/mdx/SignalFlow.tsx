"use client";

import { useState } from "react";

// Signal-flow diagram with tabs for alternative routings. Each connector
// carries what flows along it (channel count, signal, data), so the fan-in /
// fan-out is visible at a glance. Presets: "cabin" (cabin-voice-lab routing
// modes) and "quizvaani" (the three paths a QuizVaani turn can take).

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

const CABIN: Mode[] = [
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

const QUIZVAANI: Mode[] = [
  {
    id: "turn",
    label: "A player's turn",
    stages: [
      { name: "Mic + AEC", detail: "16 kHz, 10 ms blocks; WebRTC APM, echo cancel + light NS, no AGC", side: "ref: the host's 48 kHz mix, averaged 3:1 to 16 kHz" },
      { name: "VAD × 2", detail: "Silero v5 (ONNX) on raw: start + endpoint; on cleaned: barge-in" },
      { name: "End of turn", detail: "speculative ASR at 192 ms silence, Smart Turn v3.2 at 256 ms, 1.6 s cap" },
      { name: "Whisper", detail: "faster-whisper base.en, int8, beam 3, the four options as initial prompt" },
      { name: "Understand", detail: "rules first; llama3.2 3B with a JSON schema, never shown the answer key" },
      { name: "Decide + speak", detail: "verdict computed in code; guarded line, synthesised sentence by sentence" },
    ],
    links: ["2 × 16k", "probs", "audio", "text", "intent"],
    note: "Every arrow is a logged artefact: frames, a turn-end reason, a transcript, a JSON reading, a verdict.",
  },
  {
    id: "barge",
    label: "Barge-in",
    stages: [
      { name: "Host speaking", detail: "TTS + music mixed at 48 kHz, 480-sample blocks", side: "same mix → AEC reverse stream" },
      { name: "Mic + AEC", detail: "echo removed before any detector sees it" },
      { name: "Cleaned VAD", detail: "p ≥ 0.6 and level > 2× noise floor in 8 of the last 13 frames (~0.4 s)" },
      { name: "Stop host", detail: "speaker queue flushed; 350 ms of echo tail ignored after" },
      { name: "Capture", detail: "from the raw mic, pre-roll = rule window + 6 frames (~0.6 s)" },
      { name: "Whisper + echo check", detail: "a transcript that is ≥ 60% the host's own words is dropped" },
    ],
    links: ["ref", "clean", "stop", "raw", "audio"],
    note: "Barge-in listens to the cleaned signal; recognition listens to the raw one. The evals showed why each.",
  },
  {
    id: "sure",
    label: "Rules sure (no LLM)",
    stages: [
      { name: "Mic + AEC", detail: "as in a normal turn" },
      { name: "End of turn", detail: "\"Option B.\" sounds complete, so the turn can end at 256 ms" },
      { name: "Whisper", detail: "the speculative transcript is already done" },
      { name: "sure_reading", detail: "letter, exact option name, or \"yes, lock it\": rules commit" },
      { name: "Engine", detail: "chosen_letter == correct_letter" },
      { name: "Speak", detail: "scripted lock-in line, no LLM in the loop" },
    ],
    links: ["audio", "audio", "text", "intent", "verdict"],
    note: "On the 44-phrase NLU set the rules commit on 86% and are right every time they do. sure_reading is stricter still: negation, doubt or a trailing \"...\" sends the turn to the LLM.",
  },
];

const PRESETS: Record<string, Mode[]> = { cabin: CABIN, quizvaani: QUIZVAANI };

export function SignalFlow({ preset = "cabin" }: { preset?: string }) {
  const MODES = PRESETS[preset] ?? CABIN;
  const [modeId, setModeId] = useState(MODES[0].id);
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];

  return (
    <figure className="not-prose flow">
      <div className="flow-tabs" role="tablist" aria-label={preset === "cabin" ? "Routing configuration" : "Path through the pipeline"}>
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
