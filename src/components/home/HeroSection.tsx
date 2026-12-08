"use client";

import { motion } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/lib/constants";

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden px-6">
      <div className="relative mx-auto w-full max-w-4xl">
        {/* Photo + Name */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-6 flex items-center gap-5"
        >
          <div className="relative">
            <div
              className="absolute -inset-1 rounded-full opacity-60 blur-md"
              style={{
                background: "linear-gradient(135deg, var(--gradient-from), var(--gradient-via), var(--gradient-to))",
              }}
            />
            <Image
              src="/images/profile/aditya.jpg"
              alt={siteConfig.name}
              width={64}
              height={64}
              className="relative rounded-full object-cover"
              style={{ border: "2px solid var(--border)" }}
              priority
            />
          </div>
          <div>
            <h1
              className="gradient-text text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {siteConfig.name}
            </h1>
            <p className="font-mono text-xs" style={{ color: "var(--text-muted)" }}>
              Senior Audio Engineer &middot; Audio AI @ Cerence
            </p>
          </div>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-4 font-mono text-sm md:text-base"
          style={{ color: "var(--primary)" }}
        >
          # signal in, signal out. measure everything in between.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mb-12 max-w-xl leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          I build real-time voice systems and write up how they work — echo
          cancellation, beamforming, speech enhancement, speech recognition and
          the agents on top — along with the logging and evals that tell me
          whether a change actually made things better.
        </motion.p>

        {/* Subtle prompt to explore */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="flex flex-wrap items-center gap-6"
        >
          <Link
            href="/projects"
            className="font-mono text-sm transition-colors hover:opacity-80"
            style={{ color: "var(--text-secondary)" }}
          >
            <span style={{ color: "var(--accent)" }}>&rarr;</span> see the projects
          </Link>
          <Link
            href="/blog"
            className="font-mono text-sm transition-colors hover:opacity-80"
            style={{ color: "var(--text-secondary)" }}
          >
            <span style={{ color: "var(--accent)" }}>&rarr;</span> read the blog
          </Link>
          <Link
            href="/about"
            className="font-mono text-sm transition-colors hover:opacity-80"
            style={{ color: "var(--text-secondary)" }}
          >
            <span style={{ color: "var(--accent)" }}>&rarr;</span> about me
          </Link>
        </motion.div>

      </div>
    </section>
  );
}
