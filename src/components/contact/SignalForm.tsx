"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { contactConfig } from "@/lib/constants";

// "Send a signal": a contact form whose typing drives a live waveform, like
// speaking into a microphone. Messages go through Web3Forms to the site
// owner's inbox; the owner's address never appears in the page. Without an
// access key in contactConfig the form shows a note instead of sending.

type Status = "idle" | "sending" | "sent" | "error";

const COL_STEP = 5;
const BAR_W = 3;

export function SignalForm() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const energy = useRef(0); // pushed up by each keystroke, decays every frame
  const burst = useRef(0); // the transmit pulse, 1 -> 0
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const configured = contactConfig.web3formsKey.trim().length > 0;

  // the live waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols: number[] = [];
    let raf = 0;
    let last = 0;
    let phase = 0;
    let w = 0;
    let h = 0;

    function colours() {
      const cs = getComputedStyle(document.documentElement);
      const get = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
      return [get("--gradient-to", "#F472B6"), get("--gradient-via", "#A78BFA"), get("--gradient-from", "#22D3EE")];
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      w = canvas!.clientWidth;
      h = canvas!.clientHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.ceil(w / COL_STEP) + 1;
      cols = [...Array(Math.max(0, n - cols.length)).fill(0), ...cols.slice(-n)];
    }

    function sample() {
      phase += 0.7;
      const idle = 0.04 + 0.02 * Math.sin(phase * 0.13);
      const e = energy.current;
      const b = burst.current;
      const texture = 0.55 + 0.45 * Math.abs(Math.sin(phase) * Math.cos(phase * 0.41));
      return Math.min(1, idle + e * texture * (0.85 + Math.random() * 0.3) + b * (0.6 + 0.4 * Math.random()));
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      const [a, b, c] = colours();
      const g = ctx!.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, a);
      g.addColorStop(0.5, b);
      g.addColorStop(1, c);
      ctx!.fillStyle = g;
      const cy = h / 2;
      cols.forEach((v, i) => {
        const x = i * COL_STEP;
        const bar = Math.max(1.5, v * (h / 2 - 4));
        ctx!.globalAlpha = 0.25 + 0.75 * (i / cols.length);
        ctx!.fillRect(x, cy - bar, BAR_W, bar * 2);
      });
      ctx!.globalAlpha = 1;
    }

    function tick(now: number) {
      raf = requestAnimationFrame(tick);
      if (now - last < 1000 / 40) return;
      last = now;
      cols.shift();
      cols.push(sample());
      energy.current *= 0.9;
      burst.current *= 0.94;
      draw();
    }

    resize();
    for (let i = 0; i < cols.length; i++) cols[i] = sample();
    draw();
    if (!reduce) raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  function onType() {
    energy.current = Math.min(1, energy.current + 0.35);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!configured || status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // honeypot: a person never fills it
    setStatus("sending");
    setError("");
    burst.current = 1;
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: contactConfig.web3formsKey,
          subject: "New signal from raikar8.github.io",
          from_name: "raikar8.github.io",
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || `HTTP ${res.status}`);
      setReplyTo(String(data.get("email") || ""));
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <div className="signal">
      <div className="signal-scope" aria-hidden="true">
        <canvas ref={canvasRef} className="signal-canvas-live" />
        <span className="signal-scope-label">{status === "sent" ? "signal received" : "live input"}</span>
        <span className={`signal-pulse${status === "sending" || status === "sent" ? " is-on" : ""}`} />
      </div>

      {status === "sent" ? (
        <div className="signal-done" role="status">
          <p className="signal-done-title">Signal received.</p>
          <p className="signal-done-body">
            Thanks for reaching out. I&apos;ll reply{replyTo ? ` to ${replyTo}` : ""} as soon as I can.
          </p>
          <button type="button" className="signal-secondary" onClick={() => setStatus("idle")}>
            send another
          </button>
        </div>
      ) : (
        <form className="signal-form" onSubmit={onSubmit} onInput={onType}>
          <div className="signal-row">
            <label className="signal-field">
              <span>name</span>
              <input name="name" type="text" autoComplete="name" required maxLength={120} placeholder="Ada Lovelace" />
            </label>
            <label className="signal-field">
              <span>email, for the reply</span>
              <input name="email" type="email" autoComplete="email" required maxLength={200} placeholder="you@example.com" />
            </label>
          </div>
          <label className="signal-field">
            <span>message</span>
            <textarea
              name="message"
              required
              rows={6}
              maxLength={5000}
              placeholder="A project, a question about a post, a role, or just hello…"
            />
          </label>
          <input type="checkbox" name="botcheck" className="signal-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="signal-actions">
            <button type="submit" className="signal-transmit" disabled={!configured || status === "sending"}>
              <Send size={16} aria-hidden="true" />
              {status === "sending" ? "transmitting…" : "transmit"}
            </button>
            <p className="signal-note" role="status" aria-live="polite">
              {!configured
                ? "This channel isn't connected yet. In the meantime, find me on GitHub."
                : status === "error"
                  ? `The signal didn't get through (${error}). Please try again.`
                  : "Your message goes straight to my inbox. Your email is used only to reply."}
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
