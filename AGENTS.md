# AGENTS.md

Guidance for coding agents (Claude Code, Codex, etc.) working in this repo. CLAUDE.md is a symlink to this file.

## What this is

Andry's portfolio site, live at https://zeapsu.github.io. The story-first redesign (Vite + TypeScript + React, no router) replaces the resume-shaped page with a narrative one. The site is titled "Proof of Existence" and has two views, switched in the masthead:

- **Story** (the default): one scroll in three acts. A dark prelude (the title and six bare lines from the story, depth-scrolled on a pinned stage, no explanation), a seam (`.cohere-seam`) where the field settles and the page turns from dark to paper, then the story itself on paper: the hero (`#story`), seven autobiographical chapters in life order (`#ch-1`..`#ch-7`), the Gubba's Porch interlude (`#garden`), and the closing. One fixed WebGL point field draws a scene for each part and morphs between them.
- **Work** (`?view=work`): the record without the story, for someone arriving from a CV. Five entries, experience, education, honors, tools, contact, and the PDFs. Always on paper.

`?plain=1` renders every string from both views, prelude lines included, in document flow with no canvas. An old `?mode=decoherence` link opens the story at the top of the prelude. Built on branch `t3/portfolio-story-redesign`. It is both a job-hunt artifact and a passion project: craft matters, and shortcuts that show are not acceptable on the visual surface.

Rollback lineage, oldest first: `journey-v1` (3D scroll journey), `vista-r3f-v1` (Blender vista), `themed-3d-v1` (character-select worlds + live GPE sim), each with a matching `legacy/*` branch, then the Dispersion prism site (main at `e503e99`, the live site before this redesign; tag it and cut its `legacy/*` branch before this branch merges). The Gross-Pitaevskii sim was deliberately dropped from the site 2026-07-06; do not resurrect it here.

Retired with this redesign: the four-facet focus system (`jobs.ts`, `data-job`), the lights toggle (`localStorage.lightsOff`), the sheet deck, and the three/R3F skill cloud. The separate Decoherence surface and its mode switch were folded into the story's prelude. Each ground owns one look of the field, and only the story scroll moves between them.

Frame rate: on the MacBook (M4, Metal, headless Chrome at deviceScaleFactor 2) the prelude and the chapters both hold 60 fps while scrolling. Still open: the Gubba's Porch entry says so itself, but its mobile testing is emulation only.

## Commands

```bash
npm run dev                          # dev server
npm run build                        # tsc + vite build (must stay clean)
npm run lint                         # oxlint (must stay clean)
node src/content/jobs.selfcheck.ts   # content, voice, and token selfcheck; CI runs this on every deploy

# regenerate the density maps the point field samples (only after changing the portrait or avatar)
uv run --with opencv-python-headless --with numpy scripts/density.py

# regenerate the social card (public/og.png, 1200x630)
chromium --headless --allow-file-access-from-files --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=1200,630 \
  --virtual-time-budget=8000 --screenshot=/tmp/og@2x.png scripts/og.html
magick /tmp/og@2x.png -resize 1200x630 -strip public/og.png
```

Deploy is automatic: push to main runs `.github/workflows/deploy.yml` (selfcheck + build + Pages).

## Architecture map

- `src/content/` holds ALL site copy as plain data. `site.ts` (identity, links, the two modes and their page grounds, closing copy), `story.ts` (the seven chapters and the interlude), `fragments.ts` (the six prelude lines, each with a screen position and the chapter it comes from), `work.ts` (the work view). None of these import assets, so the selfcheck can load them under Node. `media.ts` is the one content file with imports: it resolves the image keys the others use.
- `src/content/jobs.selfcheck.ts` keeps its old name because `deploy.yml` calls it by path. It asserts the chapter order, the six prelude lines, one `h1` in the story view, the voice rules (em dashes are also scanned in `scripts/`, `DESIGN.md`, and `AGENTS.md`), the cut-project and privacy lists, the quoted numbers in the work view, the original-solver credit in both views, every cross-view anchor, every scene and media key, the page grounds (which live in `site.ts`, the `:root[data-mode]` blocks in `index.css`, and the pre-paint script in `index.html`), the page head, and the files the page links to.
- `src/field/` is the point field. `scenes.ts` turns a density map into N points per scene: drawn scenes are Canvas 2D line art, image scenes read the grayscale maps in `src/assets/density/`, and sampling is seeded so a scene lands on the same points every load. `Field.ts` is raw WebGL2: one `RGBA16F` texture array with a layer per scene, points fetched by `gl_VertexID`, two looks (`ink` draws premultiplied points straight to the transparent canvas, `light` accumulates additive points in ping-pong trail buffers and composites them over an interference background). `stage.ts` is a mutable store the views write and the canvas reads each frame, which keeps React state out of the render loop. `FieldCanvas.tsx` owns the context, the pointer, and the frame loop, sets `data-gl` on the root, and remounts through a `key` epoch when the context is lost.
- Layout stays in CSS. Each story section contains an empty `.slot`; `Story.tsx` reads the slot rectangles on scroll and tells the field where to draw, so a slot is sticky beside the text on wide screens and inline on narrow ones. Adding a scene means: a `SceneId` in `story.ts`, a name in `LAYERS` and a drawer in `scenes.ts`.
- `src/App.tsx` routes by URL with `history.pushState` (`?view=`, `?plain=1`, hash anchors `#story`, `#ch-1`..`#ch-7`, `#garden`, and the work ids) and scrolls to the hash in a layout effect, before the story first measures. Links are real `<a href>`s that `route.ts` intercepts. `Prelude.tsx` renders the prelude and `prelude-place.ts` moves its items in depth; under reduced motion the stage drops and the lines sit in normal flow. `Story.tsx` owns the one scroll director: it places the prelude, runs the seam, drives the chapters, and sets the ground with `applyMode()` (`route.ts`).
- `src/index.css` carries the tokens per `:root[data-mode]`. The starting ground is applied before first paint by the inline script in `index.html`: a fresh visit opens dark, while the work view, the plain view, a story hash, and reduced motion open on paper. The work and plain views force paper; the story scroll owns it otherwise. Visual, typographic, and shader invariants are documented in `DESIGN.md`.
- `scripts/density.py` builds the density maps from the portrait and the avatar (GrabCut seeds are hand-placed for these two images). `scripts/og.html` is the social card, drawn from the same maps and tokens.

## Content rules (strict)

- All site copy lives in `src/content/` and must be traceable to `~/Documents/personal/experience.md` (private repo, available on both machines). Never invent claims. Respect that file's exclusions section. The 2022 lines quoted in the story come from Andry's own notes of that year and are verbatim; do not paraphrase inside quotation marks.
- The story covers childhood through now with Andry's explicit clearance for this site only, using explicit aliases for peers. The CV and resumes keep following experience.md.
- Five work entries: the spinor BEC research, Reachy Bridge, the quantum projects, Delta, Gubba's Porch. Projects cut from the site stay cut; the selfcheck lists them.
- Research wording: Dr. Hilary Hurst wrote the original solver and both views say so. The Kibble-Zurek line is a comparison of a fitted exponent with theory, nothing stronger. No unpublished results and no preprint claims.
- Reachy Bridge is private: no link, "ask me about it", and it is described as built by directing coding agents with Andry reviewing, merging, and testing on the robot.
- Voice: the github.com/zeapsu/zeapsu README. Plain, direct, first person, contractions, regular sentences. No em dashes anywhere (the selfcheck scans every source file and `index.html`), no marketing, no "quiet" as a mood word, colons kept out of prose, never "Applied Math".
- Privacy: no phone number, home address, network or infrastructure details, or full names of family members. The one published address is defined once in `site.ts`.
- Images are real artifacts only: photos, actual UI screenshots, actual plots. The Delta screenshot is the demo-data one from its public README. Strip metadata from every photo before committing it (`magick in.jpg -strip out.jpg`).
- Keep commit messages, PR text, and code comments about what the code does. Notes on why a personal line is worded the way it is belong in conversation with Andry, not in the repo.

## Workflow

- **Issue-driven.** Work maps to GitHub issues; check `gh issue list` before starting, file new issues for anything noticed but not fixed. Close issues from commits/PRs (`Fixes #N`).
- **Superpowers skills are preferred, not required.** Good first reach for planning and implementation; don't force a skill where judgment serves better. The design-taste-frontend skill is the vetting bar for visual work.
- **Branches + PRs for non-trivial work.** Small doc/copy fixes can land on main; anything touching the field shaders, the scroll choreography, or visuals goes through a branch and PR. Merge only after both code review and Andry's own review.
- **Rich git history.** Commit messages explain what and why, present imperative subject, body for reasoning and verification evidence.
- **Verify before claiming done.** `npm run build` clean, `npm run lint` clean, selfcheck passing, and for anything visual: drive the real page and look at it. Headless Playwright defaults to reduced motion, so set `reducedMotion: 'no-preference'` to see and test motion. Drive: the story scroll (the prelude in depth, the seam turning dark to paper and back, the portrait landing in the hero slot, the rail fading in and tracking progress, the field morphing between slots), the work view and its deep links (`?view=work#research`), direct loads of `#story` and `#ch-N` (never dark, assert `data-mode` and `data-look` from page start), and `Back to the top` replaying from the dark. Always also check: reduced motion (paper from the start, the prelude lines in normal flow), no-WebGL2 (`--disable-3d-apis`: the photo and avatar stand in, all text present), `?plain=1` (all content in innerText), keyboard (focus rings, the hidden rail out of the tab order on the dark ground), and mobile 390 (no horizontal scroll in any view).
- **Session close.** Run the `close` skill: update Claude's memory (`planned-portfolio-and-gh-readme.md` in the project memory dir) with what shipped and what is open, and record status changes in `~/Documents/personal/project-status.md` (pull, edit, commit, push per that repo's AGENTS.md).

## Machine notes

- MacBook: the primary dev + verification machine. The Playwright MCP is registered for omp at `~/.omp/agent/mcp.json` (added 2026-07-11; new sessions pick it up, `/mcp reload` for a running one) and ships with Claude Code as a plugin (`browser_run_code_unsafe`). Fallback that always works: playwright-core scripts (pattern in `~/tmp/pw-qa/qa.mjs`, launching the ms-playwright cached "Google Chrome for Testing.app" binary). Either way pass `page.screenshot({ path })` an absolute path outside the repo, since pathless screenshots land in the repo root and must be cleaned before committing. For FPS work, create the context with `deviceScaleFactor: 2`; `setViewportSize` alone leaves dpr at 1 and hides all fill-rate cost. Measure frame rate and timing in a run without `page.screenshot` calls: dpr-2 screenshots in headless Chrome leave the page's frame loop and CSS transitions running slow afterwards (prelude 33 fps and a 1 s stall with them, 60 fps without).
- Linux workspace (omarchy): playwright-core with `executablePath: '/usr/bin/chromium'` and `--enable-unsafe-swiftshader --ignore-gpu-blocklist --use-angle=swiftshader --enable-webgl`. Fine for layout, content, and motion checks; treat colors and frame rate as approximate.
- Jetson Orin Nano: headless; the Playwright MCP does not work there (no arm64 Chrome channel). Screenshot via playwright-core + snap chromium (`executablePath: '/usr/bin/chromium-browser'`, `--enable-unsafe-swiftshader`); treat swiftshader colors/AA as approximate. Pull before acting there, since the MacBook is usually ahead.

## Guardrails (do not simplify away)

- Honest visuals: the field is art direction, but every number, claim, and image on the page is real and traceable. Drawn scenes are schematic illustrations and must not pose as data (no axes, no fake plots); where a scene shows a quantity it is the literal one (the speedup scene is 1,880 marks and one). No decorative fake data, ever.
- Craft-first, AAA bar: iterate until it clears the bar, with a perf floor of 60 fps at deviceScaleFactor 2 on the MacBook (build the look, then optimize to the floor). Kill agent-UI memes on sight (glowing chip buttons, decorative captions, eyebrow spam).
- Both looks: every scene is sampled once and drawn as ink on the light ground and as light on the near-black one, so any new scene or shader change must read in both. Colors come from the CSS tokens (`--field`, `--accent`, `--ground`), never hardcoded in a shader.
- Accessibility floor: real DOM text in reading order (never canvas-baked; the field is `aria-hidden` decoration), prefers-reduced-motion gets formed static states in every view, the no-WebGL fallback renders all content, visible focus states, and every link reachable by keyboard.
