import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Github } from "lucide-react";
import { siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.name} — building and measuring real-time voice systems.`,
};

const projects = [
  {
    name: "Cabin Voice Lab",
    blurb:
      "A four-seat car-cabin voice lab on measured impulse responses: echo cancellation, beamforming and zone separation, and speech enhancement, streaming in real time.",
    url: "https://github.com/raikar8/cabin-voice-lab",
  },
  {
    name: "QuizVaani",
    blurb:
      "A local, CPU-only voice quiz host: voice activity and turn detection, speech recognition, rules plus a small LLM for understanding, and speech synthesis — with an eval harness gating every change.",
    url: "https://github.com/raikar8/QuizVaani",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-32">
      <header className="mb-14">
        <div className="relative mb-8 inline-block">
          <div
            className="absolute -inset-1.5 rounded-2xl opacity-40 blur-lg"
            style={{
              background: "linear-gradient(135deg, var(--gradient-from), var(--gradient-to))",
            }}
          />
          <Image
            src="/images/profile/aditya.jpg"
            alt={siteConfig.name}
            width={160}
            height={160}
            className="relative rounded-2xl object-cover"
            style={{ border: "2px solid var(--border)" }}
            priority
          />
        </div>
        <p
          className="mb-2 font-mono text-xs uppercase tracking-widest"
          style={{ color: "var(--primary)" }}
        >
          about/
        </p>
        <h1
          className="mb-4 text-4xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {siteConfig.name}
        </h1>
        <p
          className="text-lg leading-relaxed"
          style={{ color: "var(--text-secondary)", fontFamily: "var(--font-serif)" }}
        >
          I build voice systems end to end — from the microphone signal through
          echo cancellation, spatial processing and enhancement, to speech
          recognition and the agent that answers. This site is where I write up
          how they are built, why each design choice was made, and how I measure
          whether they work.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/resume"
            className="flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs transition-colors hover:opacity-80"
            style={{ borderColor: "var(--primary)", color: "var(--primary)" }}
          >
            resume &rarr;
          </Link>
          <Link
            href="https://github.com/raikar8"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs transition-colors hover:opacity-80"
            style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
          >
            <Github size={14} />
            github.com/raikar8
          </Link>
        </div>
      </header>

      <section className="mb-14">
        <h2
          className="mb-6 text-2xl font-bold"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          What I&apos;m working on
        </h2>
        <div className="space-y-4">
          {projects.map((p) => (
            <Link
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border p-5 transition-colors hover:opacity-90"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
            >
              <h3 className="mb-1 font-semibold">{p.name}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {p.blurb}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2
          className="mb-6 text-2xl font-bold"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          How I write here
        </h2>
        <p className="leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Posts are technical and specific: the architecture, the reasons behind
          it, what gets logged, and which evals decide whether a change ships.
          Numbers come from the projects&apos; own validation runs, with their
          limits stated alongside them.
        </p>
      </section>
    </div>
  );
}
