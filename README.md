# zeapsu.github.io

Andry Paez's portfolio site, live at https://zeapsu.github.io. Vite, TypeScript, and React, with a hand-written WebGL2 point field and no router.

The site opens with a dark prelude that settles onto paper for seven autobiographical chapters, with a work view for anyone who just wants the record (`?view=work`) and a canvas-free version of everything (`?plain=1`).

```bash
npm install
npm run dev                          # dev server
npm run build                        # type-check and build
npm run lint                         # oxlint
node src/content/jobs.selfcheck.ts   # content and token checks, also run in CI
```

All copy lives in `src/content/`. See [AGENTS.md](AGENTS.md) for the architecture map, the content rules, and how changes are verified. Pushing to `main` deploys to GitHub Pages.
