import Link from "next/link";
import { Github } from "lucide-react";
import { siteConfig, socialLinks } from "@/lib/constants";

const iconMap: Record<string, React.ReactNode> = {
  github: <Github size={18} />,
};

export function Footer() {
  return (
    <footer
      className="border-t"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
    >
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            &copy; {new Date().getFullYear()} {siteConfig.name}. Built with
            curiosity.
          </p>

          <div className="flex items-center gap-2">
            {socialLinks.map((link) => (
              <Link
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:opacity-80"
                style={{ color: "var(--text-muted)" }}
                aria-label={link.name}
              >
                {iconMap[link.icon] || null}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
