import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { resume } from "@/lib/resume";

export const metadata: Metadata = {
  title: "Resume",
  description: `${resume.name} — ${resume.role}, ${resume.org}. Speech enhancement, robust ASR and automotive voice AI.`,
};

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <h2 className="resume-label">
      <span style={{ color: "var(--primary)" }}>{index}</span>
      <span aria-hidden="true">—</span>
      {children}
    </h2>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="resume-chip">{children}</span>;
}

export default function ResumePage() {
  const stats = [
    { value: resume.experience.length, label: "roles" },
    { value: resume.publications.length, label: "papers" },
    { value: resume.patents.length, label: "patents" },
    { value: resume.talks.length, label: resume.talks.length === 1 ? "invited talk" : "invited talks" },
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-32">
      {/* Header */}
      <header className="mb-16">
        <p
          className="mb-6 font-mono text-xs uppercase tracking-widest"
          style={{ color: "var(--primary)" }}
        >
          resume/
        </p>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative shrink-0 self-start">
            <div
              className="absolute -inset-1.5 rounded-2xl opacity-40 blur-lg"
              style={{
                background: "linear-gradient(135deg, var(--gradient-from), var(--gradient-to))",
              }}
            />
            <Image
              src="/images/profile/aditya.jpg"
              alt={resume.name}
              width={112}
              height={112}
              className="relative rounded-2xl object-cover"
              style={{ border: "2px solid var(--border)" }}
              priority
            />
          </div>
          <div>
            <h1
              className="text-4xl font-bold tracking-tight md:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {resume.name}
            </h1>
            <p className="mt-2 text-lg" style={{ color: "var(--text-secondary)" }}>
              {resume.role}{" "}
              <span style={{ color: "var(--text-muted)" }}>@</span>{" "}
              <span className="font-semibold" style={{ color: "var(--text)" }}>
                {resume.org}
              </span>
            </p>
            <p
              className="mt-1 flex items-center gap-1.5 font-mono text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              <MapPin size={12} /> {resume.location}
            </p>
          </div>
        </div>

        {/* Level meter */}
        <div className="resume-stats">
          {stats.map((s) => (
            <div key={s.label} className="resume-stat">
              <span className="resume-stat-value">{s.value}</span>
              <span className="resume-stat-label">
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {resume.interests.map((i) => (
            <Chip key={i}>{i}</Chip>
          ))}
        </div>
      </header>

      {/* Experience */}
      <section className="mb-16">
        <SectionLabel index="01">Experience</SectionLabel>
        <ol className="resume-timeline">
          {resume.experience.map((job) => (
            <li key={job.role + job.org} className="resume-job" data-current={job.current || undefined}>
              <span className="resume-node" aria-hidden="true" />
              <p className="font-mono text-xs" style={{ color: job.current ? "var(--primary)" : "var(--text-muted)" }}>
                {job.period}
              </p>
              <h3
                className="mt-1 text-xl font-semibold"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {job.role}
              </h3>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                {job.org} <span style={{ color: "var(--text-muted)" }}>· {job.place}</span>
              </p>
              <ul className="resume-points">
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {job.tags.map((t) => (
                  <span key={t} className="font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                    · {t}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Education */}
      <section className="mb-16">
        <SectionLabel index="02">Education</SectionLabel>
        <div className="mt-6 space-y-4">
          {resume.education.map((e) => (
            <div key={e.degree} className="resume-card">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="font-semibold">{e.school}</h3>
                <span className="shrink-0 font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                  {e.period}
                </span>
              </div>
              <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
                {e.degree}
              </p>
              {e.note && (
                <p
                  className="mt-3 text-sm italic leading-relaxed"
                  style={{ color: "var(--text-muted)", fontFamily: "var(--font-serif)" }}
                >
                  {e.note}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Publications */}
      <section className="mb-16">
        <SectionLabel index="03">Publications</SectionLabel>
        <ul className="mt-2">
          {resume.publications.map((p) => (
            <li key={p.title} className="resume-pub">
              <span className="resume-pub-year">{p.year}</span>
              <div>
                <p className="font-medium leading-snug">
                  {p.url ? (
                    <Link
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-baseline gap-1.5 hover:opacity-80"
                    >
                      {p.title}
                      <ExternalLink size={12} style={{ color: "var(--primary)" }} />
                    </Link>
                  ) : (
                    p.title
                  )}
                </p>
                <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                  {p.authors.split(/(A\. Raikar)/).map((part, i) =>
                    part === "A. Raikar" ? (
                      <span key={i} style={{ color: "var(--text)" }}>
                        {part}
                      </span>
                    ) : (
                      part
                    )
                  )}
                </p>
              </div>
              <span className="resume-venue">{p.venue}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Patents */}
      <section className="mb-16">
        <SectionLabel index="04">Patents</SectionLabel>
        <div className="mt-6 grid gap-4">
          {resume.patents.map((p) => {
            const body = (
              <>
                <span className="resume-office">{p.office}</span>
                <div>
                  <p className="font-medium leading-snug">{p.title}</p>
                  <p className="mt-1 font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                    {p.id} · {p.status}
                  </p>
                </div>
              </>
            );
            return p.url ? (
              <Link
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="resume-card resume-patent hover:opacity-90"
              >
                {body}
              </Link>
            ) : (
              <div key={p.id} className="resume-card resume-patent">
                {body}
              </div>
            );
          })}
        </div>
      </section>

      {/* Talks */}
      <section className="mb-16">
        <SectionLabel index="05">Invited talks</SectionLabel>
        <ul className="resume-points mt-6">
          {resume.talks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      {/* Skills */}
      <section>
        <SectionLabel index="06">Skills</SectionLabel>
        <dl className="mt-6 space-y-4">
          {resume.skills.map((s) => (
            <div key={s.group} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:items-baseline">
              <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {s.group}
              </dt>
              <dd className="flex flex-wrap gap-2">
                {s.items.map((i) => (
                  <Chip key={i}>{i}</Chip>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
