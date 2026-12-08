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
  { label: "Contact", href: "/contact" },
] as const;

// Contact and analytics. Leave a value empty to switch that piece off: the site
// builds and works either way.
export const contactConfig = {
  // Web3Forms access key (https://web3forms.com): the contact form posts to
  // Web3Forms, which forwards each message to your inbox. The key is meant to be
  // public; your email address never appears in the page.
  web3formsKey: "0cd8fa01-ab5c-4fae-847c-26e558143194",
  // Optional quick links shown under the form
  linkedin: "", // e.g. "https://www.linkedin.com/in/your-handle"
  calcom: "", // e.g. "https://cal.com/your-handle/20min"
};

export const analyticsConfig = {
  // GoatCounter site code (https://www.goatcounter.com): "raikar8" counts visits
  // at raikar8.goatcounter.com. Cookieless; no personal data is stored.
  goatcounterCode: "raikar8",
};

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
