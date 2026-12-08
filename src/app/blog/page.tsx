import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllPosts } from "@/lib/content";
import { HIDDEN_TAGS } from "@/lib/constants";
import { SeriesCascade } from "@/components/blog/SeriesCascade";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Field Notes",
  description:
    "Technical write-ups on voice and audio systems: architecture, design decisions, logging and evals.",
};

const SERIES: {
  id: string;
  title: string;
  blurb: string;
  caption: string;
  tag: string;
  image?: string;
}[] = [
  {
    id: "voice-systems",
    title: "Voice Systems, Measured",
    blurb:
      "Deep dives into real-time voice systems I've built — the architecture, why each piece is there, how it is logged, and the evals that decide whether a change ships.",
    caption: "From microphone to answer, with the numbers.",
    tag: "Voice Systems, Measured",
  },
];

// Tags whose posts should be hidden from the index entirely (e.g., draft series
// not yet ready to publish). Posts with any of these tags are filtered before
// series and standalone lists are computed.
// Imported from @/lib/constants so blog, papers, and homepage all stay in sync.

export default function BlogPage() {
  const allPosts = getAllPosts();
  const posts = allPosts
    .filter((p) => !p.frontmatter.tags.some((t) => HIDDEN_TAGS.includes(t)))
    .filter((p) => !p.frontmatter.draft);

  const seriesWithPosts = SERIES.map((series) => ({
    ...series,
    posts: posts
      .filter((p) => p.frontmatter.tags.includes(series.tag))
      .sort(
        (a, b) =>
          new Date(a.frontmatter.date).getTime() -
          new Date(b.frontmatter.date).getTime()
      ),
  }));

  const standalone = posts
    .filter((p) => !SERIES.some((s) => p.frontmatter.tags.includes(s.tag)))
    .sort(
      (a, b) =>
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime()
    );

  return (
    <div className="lab-page mx-auto max-w-3xl px-6 pb-24 pt-32">
      <header className="mb-12">
        <p className="lab-meta mb-2 text-xs uppercase tracking-widest" style={{ color: "var(--primary)" }}>
          blog/
        </p>
        <h1
          className="mb-3 text-3xl font-bold tracking-tight md:text-4xl"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Field Notes
        </h1>
        <p
          className="max-w-2xl text-sm leading-relaxed"
          style={{ color: "var(--text-secondary)", fontFamily: "var(--font-serif)" }}
        >
          Technical write-ups on voice and audio systems: architecture, design
          decisions, logging and evals.
        </p>
      </header>

      <section className="mb-14">
        <h2 className="lab-section-label">Series</h2>
        <div>
          {seriesWithPosts.map((s, i) => (
            <SeriesCascade
              key={s.id}
              marker={`series ${String(i + 1).padStart(2, "0")}`}
              title={s.title}
              blurb={s.blurb}
              caption={s.caption}
              meta={
                s.posts.length > 0
                  ? `${s.posts.length} ${s.posts.length === 1 ? "part shipped" : "parts shipped"}`
                  : "coming soon"
              }
              posts={s.posts}
              image={s.image}
            />
          ))}
        </div>
      </section>

      {standalone.length > 0 && (
        <section>
          <h2 className="lab-section-label">Standalone</h2>
          <div>
            {standalone.map((post) => {
              const cover = post.frontmatter.coverImage;
              const caption = post.frontmatter.coverCaption;
              return (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className={`lab-row group block${cover ? " has-thumb" : ""}`}
                >
                  <span className="lab-date">
                    {formatDate(post.frontmatter.date)}
                  </span>
                  {cover && (
                    <span className="lab-thumb">
                      <Image
                        src={cover}
                        alt={post.frontmatter.coverAlt || post.frontmatter.title}
                        width={160}
                        height={160}
                      />
                    </span>
                  )}
                  <div>
                    <div className="lab-title group-hover:opacity-80">
                      {post.frontmatter.title}
                    </div>
                    {cover && caption && (
                      <p className="lab-caption">{caption}</p>
                    )}
                    {!cover && (
                      <p className="lab-blurb">
                        {post.frontmatter.summary || post.frontmatter.description}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {posts.length === 0 && (
        <p
          className="text-center text-sm"
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-serif)" }}
        >
          Nothing here yet.
        </p>
      )}
    </div>
  );
}
