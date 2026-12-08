import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink, Github as GithubIcon } from "lucide-react";
import type { ProjectData } from "@/types/content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Voice and audio systems I've built — the repos behind the write-ups.",
};

interface ProjectEntry extends ProjectData {
  status?: string;
  imageCaption?: string;
}

const projects: ProjectEntry[] = [
  {
    title: "Cabin Voice Lab",
    description:
      "A streaming voice-processing lab for a four-seat car, built on measured Volkswagen Golf impulse responses (CAVEMOVE). Echo cancellation runs first, then either per-seat zone separation or array beamforming (DSB/MVDR), then Wiener or DeepFilterNet3 enhancement — with synchronized multichannel recording and live spectrograms.",
    tags: ["Echo Cancellation", "Beamforming", "Speech Enhancement", "Real-time DSP"],
    status: "built",
    github: "https://github.com/raikar8/cabin-voice-lab",
  },
  {
    title: "QuizVaani",
    description:
      "A voice quiz host that runs on a CPU-only laptop: Silero VAD and Smart Turn, faster-whisper, rules plus a small LLM for understanding, Piper speech and WebRTC echo cancellation. Every turn is logged to a local analytics store, and an eval harness gates each change against a committed baseline.",
    tags: ["Voice Agents", "ASR", "Turn-taking", "Evals"],
    status: "built",
    github: "https://github.com/raikar8/QuizVaani",
  },
];

export default function ProjectsPage() {
  return (
    <div className="lab-page mx-auto max-w-3xl px-6 pb-24 pt-32">
      <header className="mb-12">
        <p
          className="lab-meta mb-2 text-xs uppercase tracking-widest"
          style={{ color: "var(--primary)" }}
        >
          projects/
        </p>
        <h1
          className="mb-3 text-3xl font-bold tracking-tight md:text-4xl"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Projects
        </h1>
        <p
          className="max-w-2xl text-sm leading-relaxed"
          style={{
            color: "var(--text-secondary)",
            fontFamily: "var(--font-serif)",
          }}
        >
          Voice and audio systems I&apos;ve built end to end. Each one gets a
          technical write-up on the blog: architecture, design decisions,
          logging and evals.
        </p>
      </header>

      <section>
        <h2 className="lab-section-label">Currently on the desk</h2>
        <div>
          {projects.map((project) => {
            const hasImage = !!project.image;
            return (
              <article
                key={project.title}
                className={`lab-row${hasImage ? " has-thumb" : ""}`}
              >
                <div className="lab-date">{project.status || ""}</div>
                {hasImage && (
                  <span className="lab-thumb">
                    <Image
                      src={project.image!}
                      alt={project.title}
                      width={160}
                      height={160}
                    />
                  </span>
                )}
                <div>
                  {project.link ? (
                    <Link
                      href={project.link}
                      {...(project.link.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="lab-title hover:opacity-80"
                      style={{ display: "block" }}
                    >
                      {project.title}
                    </Link>
                  ) : (
                    <div className="lab-title">{project.title}</div>
                  )}
                  {hasImage && project.imageCaption ? (
                    <p className="lab-caption">{project.imageCaption}</p>
                  ) : (
                    <p className="lab-blurb">{project.description}</p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        · {tag}
                      </span>
                    ))}
                  </div>
                  {(project.link || project.github) && (
                    <div className="mt-3 flex flex-wrap gap-5">
                      {project.link && (
                        <Link
                          href={project.link}
                          {...(project.link.startsWith("http")
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="flex items-center gap-1.5 font-mono text-xs hover:opacity-80"
                          style={{ color: "var(--primary)" }}
                        >
                          <ExternalLink size={12} />
                          {project.link.startsWith("http")
                            ? "view"
                            : "read more"}
                        </Link>
                      )}
                      {project.github && (
                        <Link
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 font-mono text-xs hover:opacity-80"
                          style={{ color: "var(--text-muted)" }}
                        >
                          <GithubIcon size={12} />
                          source
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
