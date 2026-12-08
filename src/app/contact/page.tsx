import type { Metadata } from "next";
import { CalendarClock, Github, Linkedin } from "lucide-react";
import { SignalForm } from "@/components/contact/SignalForm";
import { analyticsConfig, contactConfig, siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description: `Send ${siteConfig.name} a signal: a project, a question about a post, or just hello.`,
};

export default function ContactPage() {
  const links = [
    { label: "GitHub", href: "https://github.com/raikar8", Icon: Github },
    contactConfig.linkedin && { label: "LinkedIn", href: contactConfig.linkedin, Icon: Linkedin },
    contactConfig.calcom && { label: "Book a 20-min call", href: contactConfig.calcom, Icon: CalendarClock },
  ].filter(Boolean) as { label: string; href: string; Icon: typeof Github }[];

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-32">
      <header className="mb-10">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em]" style={{ color: "var(--primary)" }}>
          open channel
        </p>
        <h1 className="mb-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Send a <span className="gradient-text">signal</span>
        </h1>
        <p className="max-w-2xl text-lg" style={{ color: "var(--text-secondary)" }}>
          Building something with voice, audio or speech? Spotted a mistake in a post, or want to talk about a role?
          Start typing and watch it go out over the wire.
        </p>
      </header>

      <SignalForm />

      <section className="mt-12">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
          other frequencies
        </p>
        <div className="signal-links">
          {links.map(({ label, href, Icon }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="signal-link">
              <Icon size={15} aria-hidden="true" />
              {label}
            </a>
          ))}
        </div>
      </section>

      <p className="mt-12 font-sans text-sm" style={{ color: "var(--text-muted)" }}>
        Privacy: messages are delivered by Web3Forms and used only to reply to you.
        {analyticsConfig.goatcounterCode
          ? " This site counts visits with GoatCounter: no cookies, no personal data, only page, referrer, country and browser in aggregate."
          : " This site sets no cookies and runs no trackers."}
      </p>
    </div>
  );
}
