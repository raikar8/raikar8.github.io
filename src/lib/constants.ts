export const siteConfig = {
  name: "Aditya Raikar",
  title: "Aditya Raikar — Voice & Audio Systems",
  description:
    "Technical write-ups on building real-time voice systems: echo cancellation, beamforming, speech enhancement, speech recognition, and the evals and logging that keep them honest.",
  url: "https://raikar8.github.io",
  author: "Aditya Raikar",
};

export const navItems = [
  { label: "Blog", href: "/blog" },
  { label: "Projects", href: "/projects" },
  { label: "Resume", href: "/resume" },
  { label: "About", href: "/about" },
] as const;

export const socialLinks = [
  {
    name: "GitHub",
    url: "https://github.com/raikar8",
    icon: "github",
  },
] as const;

// Tag-level hide list — posts with any of these tags are filtered out from the
// blog index, papers index, and homepage. Use to hide entire series that
// haven't shipped yet without deleting their stubs.
export const HIDDEN_TAGS: string[] = [];
