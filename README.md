# raikar8.github.io

Personal technical blog: write-ups on real-time voice and audio systems —
architecture, design decisions, logging and evals.

Built with Next.js (static export), MDX, KaTeX and Shiki; deployed to GitHub
Pages by `.github/workflows/deploy.yml` on every push to `main`.

```
npm ci
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

Posts live in `content/blog/<slug>/index.mdx`.

Site code is based on an MIT-licensed template; see `LICENSE.md`.
