"use client";

import { useEffect, useRef } from "react";

// Background: a slow, recorder-style speech waveform. Synthetic "syllables"
// (bursts with attack/release and silent gaps) scroll in from the right and
// fade out to the left, drawn as mirrored min/max columns like a DAW track,
// over a faint centre line. Colours come from the theme's CSS variables: the
// nebula gradient, magenta (oldest, left) through violet to cyan (newest, right).

const COL_STEP = 4; // px between columns
const BAR_W = 2; // px column width
const FPS = 30;

interface Voice {
  env: number; // smoothed envelope
  target: number; // envelope target for the current segment
  remaining: number; // columns left in the current segment
  speaking: boolean;
  phase: number;
}

function nextSample(v: Voice): number {
  if (v.remaining <= 0) {
    v.speaking = !v.speaking;
    if (v.speaking) {
      v.target = 0.35 + Math.random() * 0.65; // syllable loudness
      v.remaining = 8 + Math.floor(Math.random() * 22); // syllable length
    } else {
      // short gaps between syllables, occasional longer pauses between phrases
      v.target = 0.03;
      v.remaining = Math.random() < 0.2 ? 30 + Math.floor(Math.random() * 40) : 3 + Math.floor(Math.random() * 8);
    }
  }
  v.remaining--;
  const rate = v.target > v.env ? 0.35 : 0.12; // fast attack, slower release
  v.env += (v.target - v.env) * rate;
  v.phase += 0.9;
  // amplitude-modulated texture so syllables are not flat blocks
  const texture = 0.55 + 0.45 * Math.abs(Math.sin(v.phase) * Math.cos(v.phase * 0.37));
  const noise = 0.85 + Math.random() * 0.3;
  return Math.min(1, v.env * texture * noise);
}

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    from: get("--gradient-to", "#F472B6"),
    via: get("--gradient-via", "#A78BFA"),
    to: get("--gradient-from", "#22D3EE"),
    line: get("--border-hover", "#33405A"),
    light: document.documentElement.classList.contains("light"),
  };
}

export function SignalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const voice: Voice = { env: 0, target: 0, remaining: 0, speaking: false, phase: 0 };
    let width = 0;
    let height = 0;
    let cols: number[] = [];
    let colors = readColors();
    let gradient: CanvasGradient | null = null;
    let raf = 0;
    let last = 0;
    let offset = 0; // sub-column scroll offset in px

    function buildGradient() {
      gradient = ctx!.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, colors.from);
      gradient.addColorStop(0.55, colors.via);
      gradient.addColorStop(1, colors.to);
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      // clientWidth excludes the vertical scrollbar; innerWidth would make the
      // fixed canvas overhang it and add a horizontal scrollbar.
      width = document.documentElement.clientWidth;
      height = document.documentElement.clientHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = width + "px";
      canvas!.style.height = height + "px";
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.ceil(width / COL_STEP) + 2;
      // keep the newest history, prefill the rest so the screen starts full
      const kept = cols.slice(-n);
      const fill: number[] = [];
      for (let i = kept.length; i < n; i++) fill.push(nextSample(voice));
      cols = [...fill, ...kept];
      buildGradient();
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const cy = height * (mobile ? 0.86 : 0.8);
      const maxH = height * (mobile ? 0.05 : 0.075);
      const peak = colors.light ? 0.32 : 0.55;

      // centre line
      ctx!.fillStyle = colors.line;
      ctx!.globalAlpha = colors.light ? 0.5 : 0.35;
      ctx!.fillRect(0, Math.round(cy), width, 1);

      // columns: newest on the right, fading out towards the left edge
      ctx!.fillStyle = gradient!;
      const n = cols.length;
      for (let i = 0; i < n; i++) {
        const x = i * COL_STEP - offset;
        if (x < -BAR_W || x > width) continue;
        const h = Math.max(1, cols[i] * maxH);
        const age = x / width; // 0 = oldest (left), 1 = newest (right)
        ctx!.globalAlpha = peak * (0.15 + 0.85 * age) * Math.min(1, (width - x) / 60);
        ctx!.fillRect(x, cy - h, BAR_W, h * 2);
      }
      ctx!.globalAlpha = 1;
    }

    function tick(now: number) {
      raf = requestAnimationFrame(tick);
      if (now - last < 1000 / FPS) return;
      const dt = last ? Math.min(now - last, 100) : 1000 / FPS;
      last = now;
      offset += (dt / 1000) * 36; // scroll speed in px/s
      while (offset >= COL_STEP) {
        offset -= COL_STEP;
        cols.shift();
        cols.push(nextSample(voice));
      }
      draw();
    }

    resize();
    draw();
    if (!reduceMotion) raf = requestAnimationFrame(tick);

    const onResize = () => {
      resize();
      draw();
    };
    window.addEventListener("resize", onResize);

    // re-read colours when the theme toggles
    const observer = new MutationObserver(() => {
      colors = readColors();
      buildGradient();
      draw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="signal-canvas pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
