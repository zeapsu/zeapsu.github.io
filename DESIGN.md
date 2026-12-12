# DESIGN.md

Visual, optical, and interaction specification for **Proof of Existence** (`zeapsu.github.io`). Use this document as the source of truth when revising layouts, adding scenes, or restructuring chapters so the site keeps its editorial and optical identity.

---

## 1. Visual Thesis and Two-Ground Duality

The site pairs an editorial print monograph with a single live WebGL2 optical apparatus. It has two views (`Story` and `Work`, switched in the masthead) plus a stripped document mode (`?plain=1`). The Story view is one continuous scroll in three acts:

1. **Prelude** (dark): the title and six bare lines from the story, depth-scrolled on a pinned stage.
2. **Seam** (`.cohere-seam`): an empty band where the field settles, the ground turns from dark to paper, and the portrait lands in the hero's slot.
3. **Story** (paper): the hero (`#story`), seven chapters, the interlude, and the closing.

Rather than a conventional light/dark theme toggle that inverts UI chrome, each ground owns one rendering pipeline and one pacing, and the story scroll moves between them:

- **Coherence** (`data-mode="coherence"`): warm archival paper (`#ece7dc`), dark charcoal ink (`#17140f`), and vermilion accent (`#b8321a`). Calm, book-like, wide margins, ink-stippled point field directly over paper. Holds the story from the seam on, and all of `Work` and `?plain=1`.
- **Decoherence** (`data-mode="decoherence"`): abyssal near-black (`#060609`), warm cream light (`#f1ebdf`), hot red-orange (`#ff5a3c`), and cyan (`#46d8e8`). Pinned full-viewport stage, depth-scrolled lines, phosphor trail accumulation, interference fringes, and chromatic split. Holds the prelude only.

### Non-Negotiable Craft Rules

- **Editorial restraint:** no card containers, no drop shadows, no pill/chip tags, no glowing buttons, no gradient hero backdrops, no eyebrow label spam, no decorative borders where whitespace and typography do the work. The site has no bordered controls.
- **Honest visuals:** real photographs, real screenshots, and real plots only. Drawn point-field scenes are schematic illustrations or literal marks; never fake charts, fake axes, or decorative telemetry.
- **Token-first color discipline:** theme colors live in `:root[data-mode]` CSS custom properties (`src/index.css`) and are read dynamically by the WebGL canvas (`--field`, `--accent`, `--ground`). Do not introduce new hardcoded palette values; known pre-existing literal exceptions in the codebase are itemized in Section 2.
- **No em dashes:** zero `U+2014` or `U+2015` characters anywhere in site copy or source files (`src/content/jobs.selfcheck.ts` enforces this across `src/**/*.{ts,tsx,css}` and `index.html`; documentation follows the same house rule).

---

## 2. Color Tokens and Surface Semantics

Defined in `src/index.css`. Ground values must remain identical across three places (enforced by `src/content/jobs.selfcheck.ts`): `src/index.css`, `src/content/site.ts`, and `index.html` (pre-paint `<script>` and `<meta name="theme-color">`) so the background never flashes on load.

| Token | Coherence (`light`) | Decoherence (`dark`) | Role |
|---|---|---|---|
| `--ground` | `#ece7dc` | `#060609` | Page background, mast background, `theme-color`, WebGL ground |
| `--ink` | `#17140f` | `#f1ebdf` | Primary prose, headings, active nav, heavy section rules |
| `--ink-2` | `#4b453b` | `#b9b3a8` | Secondary text, captions, byline, dates, inactive nav, fragment notes |
| `--ink-3` | `#7a7163` | `#807b73` | Muted markers (unreached rail indicators, secondary delimiters) |
| `--rule` | `#d2cab9` | `#2a2931` | Hairline dividers, image frames, mast nav separator |
| `--accent` | `#b8321a` | `#ff5a3c` | Editorial highlight: ordinals, hover state, focus rings, SVG proof/mark strokes, accent field points, code figures, Work list squares |
| `--cool` | *(unused)* | `#46d8e8` | Decoherence secondary channel: the wordmark `Psi` mark |
| `--field` | `#1c1813` | `#f3ede0` | Base point color read by WebGL2 field |

### Known Hardcoded Color Exceptions

These literals exist in the current implementation and diverge slightly from the CSS tokens above (keep aware of them if tightening token parity later):

- **Decoherence text-shadow ghosts (`.frag-text` in `src/index.css`):** `rgb(255 80 52 / 0.6)` (left) and `rgb(64 214 232 / 0.6)` (right), close to but distinct from `--accent` (`255 90 60`) and `--cool` (`70 216 232`).
- **Interference shader tint (`COMPOSITE_FS` in `src/field/Field.ts`):** `warm = vec3(1.0, 0.27, 0.2)` and `cool = vec3(0.16, 0.76, 0.86)` are literals inside `COMPOSITE_FS`.
- **Framed figure backing (`src/index.css`):** `.figure.framed img { background: #fff; }` so transparent plots stay legible.
- **Favicon accent dot (`public/favicon.svg:4`):** `#c2371c` (slightly brighter than `--accent` `#b8321a`).
- **Social card cyan (`scripts/og.html:182`):** `#3fd6e6` (slightly shifted from `--cool` `#46d8e8`).

### Interactive Color States

- **Links (`a`):** inherit text color; `1px` underline offset `0.2em`, tinted `color-mix(in srgb, currentColor 45%, transparent)`. Hover switches to `var(--accent)` and full-opacity underline (`0.2s` transition).
- **Mast links (`.mast a`):** `text-decoration: none`, `color: var(--ink-2)`, `padding: 0.6rem 0`; hover switches to `var(--ink)` (not `var(--accent)`).
- **Focus (`:focus-visible`):** `2px solid var(--accent)`, `outline-offset: 3px`, `border-radius: 2px`.
- **Selection (`::selection`):** `background: var(--accent)`, `color: var(--ground)`.
- **Ground transition:** the story scroll flips `data-mode` at the seam; `html` transitions `background-color` and `color` over `0.7s ease`, `.mast` transitions `background-color` and fades its dark gradient layer (`.mast::before`) and its paper fade (`.mast::after`) by opacity over the same `0.7s`. `<main key={view}>` remounts only on a Story/Work switch and fades in with `@keyframes arrive` (`0.7s ease` from `opacity: 0`).

---

## 3. Typography System

All fonts are self-hosted via `@fontsource` in `src/main.tsx` (zero external font requests):

1. **Serif (`--serif`):** `'Spectral', Georgia, 'Times New Roman', serif`
   - Loaded weights: `200`, `300`, `300 italic`, `400`, `400 italic`.
   - Owns editorial display headlines, story prose, blockquotes, Work headings, and Decoherence display fragments.
2. **Sans (`--sans`):** `'IBM Plex Sans', system-ui, sans-serif`
   - Loaded weights: `400`, `500`.
   - Owns Work view body copy, figure captions, blockquote citations, and skip link.
3. **Monospace (`--mono`):** `'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace`
   - Loaded weights: `300`, `400`.
   - Owns mast navigation, byline, chapter ordinals/periods, code blocks, metric readouts, onward/contact links, dates, and Decoherence `aside` / `code` fragments.

### Type Scale and Measure

| Element | Font Spec | Spacing / Notes |
|---|---|---|
| Body (Story default) | `400 1.125rem / 1.65 var(--serif)` | `text-rendering: optimizeLegibility`, `-webkit-font-smoothing: antialiased` |
| Prose measure (`.prose`) | `max-width: var(--measure)` (`34rem`) | Paragraph rhythm `p + p { margin-top: 1.15em }` |
| Hero display (`.hero-display`, an `h2`) | `200 clamp(3.1rem, 8.4vw, 7.6rem) / 0.94 var(--serif)` | `-0.025em`, `text-wrap: balance` |
| Hero byline (`.byline`) | `400 0.88rem / 1.4 var(--mono)` | `var(--ink-2)`, `margin-top: 1.4rem` |
| Hero lede (`.lede`) | `1.2rem / 1.58 var(--serif)` | Container `max-width: 31rem`, `lede + lede { margin-top: 1em }` |
| Hero links (`.hero-links`) | `400 0.82rem / 1 var(--mono)` | `var(--ink-2)`, `margin-top: 2rem`, flex `gap: 1.5rem` |
| Chapter H2 (`.chapter-head h2`) | `300 clamp(1.9rem, 3.5vw, 3.1rem) / 1.12 var(--serif)` | `-0.012em`, `text-wrap: balance`, `margin-top: 1.4rem` |
| Closing H2 (`.closing h2`) | `300 clamp(1.9rem, 3.4vw, 2.9rem) / 1.1 var(--serif)` | `margin-bottom: 1.5rem` |
| Period / Ordinal (`.period`) | `400 0.8rem / 1 var(--mono)` | `var(--ink-2)`, ordinal in `var(--accent)`, `gap: 1rem` |
| Code figure (`.figure.code pre`) | `300 clamp(1.7rem, 4vw, 2.6rem) / 1.2 var(--mono)` | `var(--accent)`, `white-space: pre-wrap` |
| Metric readout (`.figure.readout p`) | `300 clamp(1.7rem, 3.4vw, 2.5rem) / 1.2 var(--mono)` | Paired with CSS hairline `.arrow` (`var(--accent)`) |
| Captions (`.figure figcaption`) | `400 0.82rem / 1.5 var(--sans)` | `var(--ink-2)`, `max-width: 30rem`, `margin-top: 0.7rem` |
| Onward links (`.onward`) | `400 0.82rem / 1.4 var(--mono)` | `var(--ink-2)`, `margin-top: 2rem`, flex-wrap `gap: 0.6rem 1.75rem`, `a::after` adds ` \2192` |
| Contact list (`.contact`) | `400 0.85rem / 1.5 var(--mono)` | `margin-top: 1.75rem`, flex-wrap `gap: 0.5rem 1.5rem` (in `.work-side`: column, `0.8rem`, `gap: 0.35rem`) |
| Masthead (`.mast`) | `400 0.8rem / 1 var(--mono)` | `0.01em` (`0.74rem` on `<= 959px`) |
| Work body (`.work`) | `400 1rem / 1.6 var(--sans)` | Sidebar H1 `300 2.4rem / 1.05 var(--serif)`, section H2 `400 0.8rem / 1 var(--mono)`, entry H3 `400 1.6rem / 1.2 var(--serif)`, `.rows dt strong` `400 1.2rem / 1.3 var(--serif)` |
| Prelude `say` (default) | `300 clamp(1.7rem, 3.3vw, 2.8rem) / 1.2 var(--serif)` | `-0.01em`, chromatic ghost `text-shadow` |
| Prelude `shout` / title (`.prelude-title`, the page's one `h1`) | `200 clamp(2.9rem, 7.4vw, 6.4rem) / 0.98 var(--serif)` | `-0.03em` |
| Prelude `code` | `300 min(clamp(2rem, 5.6vw, 4.4rem), 7.4vw) / 1.1 var(--mono)` | `var(--accent)`, `white-space: nowrap` on desktop |
| Prelude skip link (`.prelude-skip`) | `400 0.875rem / 1.2 var(--mono)` | `var(--ink-2)`, `margin-top: 1.5rem`, `a` is `inline-flex` with `min-height: 2.75rem` (`44px`), `a::after` adds `\00a0\2193` |
| Plain view (`.plain`) | H1 `300 2.6rem / 1.1`, H2 `400 1.7rem / 1.2`, H3 `400 1.25rem / 1.3` (`--serif`) | `max-width: 44rem`, `padding: 3rem 1.25rem 6rem`; H2 has `border-top: 1px solid var(--ink)`; `.entry`, `.rows`, `.honors`, `.tools` switch to `var(--sans)` |

---

## 4. Layout Geometry and Surfaces

Global layout tokens and root rules in `src/index.css`:

- `--gutter: clamp(1.25rem, 5vw, 5.5rem)`
- `--mast: 3.5rem`
- `--rail: 2.75rem` (drops to `0rem` at `<= 959px`)
- `--measure: 34rem`
- `html { scroll-padding-top: calc(var(--mast) + 1.5rem); }` (keeps hash targets clear of the fixed mast)
- `body { overflow-x: clip; }` (prevents horizontal overflow across all viewports without breaking `position: sticky`)

### Masthead (`.mast`)

- Fixed top bar (`z-index: 20`, height `3.5rem`), flex row with `gap: clamp(1rem, 3vw, 2.5rem)`, horizontal padding `var(--gutter)`.
- Left-aligned `.wordmark` (`margin-right: auto`, links to the top of the story): custom SVG symbol (`1.15em`) + site title (`color: var(--ink) !important`). Both marks are always in the DOM and CSS shows one per ground, so the mark turns with the page and the scroll never re-renders React:
  - Coherence: `Exists` mark (`∃`, `.mark-exists`) colored `var(--accent)`.
  - Decoherence: `Psi` mark (`Ψ`, `.mark-psi`) colored `var(--cool)`.
- Right-aligned navigation: `.views` (`Story`, `Work`) only. There is no mode switch; the story scroll owns the ground.
- Active link gets `color: var(--ink)` and a `1px` `::after` bar in `var(--accent)` at `bottom: 0.25rem`.
- Coherence mast is solid `var(--ground)` with a `1.5rem` vertical `::after` fade (`linear-gradient(var(--ground), transparent)`) so scrolled text dissolves gently beneath the bar. Decoherence mast is transparent with a translucent gradient layer on `.mast::before` (`linear-gradient(color-mix(in srgb, var(--ground) 80%, transparent), transparent)`) and the `::after` fade at `opacity: 0`.

### Left Rail (`.register`, `aria-label="Chapters"`)

- Hidden on the dark ground (`opacity: 0; visibility: hidden; pointer-events: none`, so its links also leave the tab order) and fades in (`0.6s`) once the story turns to paper.
- Fixed vertical rail (`z-index: 21`, `left: clamp(0.5rem, 1.6vw, 1.5rem)`, `top: 50%; transform: translateY(-50%)`, `font: 400 0.82rem / 1 var(--mono)`), inside `--rail: 2.75rem`.
- Displays `2.125rem` (`34px`) circular links (`gap: 0.25rem`) holding the ordinals `01`..`07`. Unreached ordinals rest in `color-mix(in srgb, var(--ink-3) 70%, var(--ink-2) 30%)` (~4.74:1 on paper) and switch to `var(--ink)` via `[data-on]` once that chapter has been scrolled into (the last chapter reached stays lit through the interlude and closing); the chapter under the reading line gets `box-shadow: inset 0 0 0 1px var(--accent)` and `color: var(--accent)` on `[aria-current="step"]`.
- At `<= 959px`, relocates into the top bar at `right: var(--gutter); top: 2.35rem` as a horizontal row of `clamp(1.7rem, 8vw, 2.25rem) x 2.25rem` (`border-radius: 2px`) cells, wide enough for two-digit ordinals without colliding with `Work` at `320px`.

### Story Layout (`src/ui/Story.tsx`)

Every story section (`.hero`, `.chapter`, `.interlude`, `.closing`) shares one two-column CSS grid:

- Columns: `minmax(0, min(var(--measure), 44vw)) minmax(0, 1fr)` (matches `34rem` at `1440px` while leaving room for the slot at `960..1240px`)
- Column gap: `clamp(2rem, 6vw, 7rem)`
- Padding: `18svh var(--gutter) 16svh calc(var(--gutter) + var(--rail))`
- Hero exception: `min-height: 100svh`, `align-content: center`, `padding-top: calc(var(--mast) + 4svh)`, `padding-bottom: 8svh`, larger slot `--slot: min(43vw, 80svh)`.
- **Text column (column 1):** all headings, prose, figures, and onward links.
- **Field slot column (column 2):** `.aside` spans `grid-row: 1 / span 24` with `container-type: inline-size` and contains `.slot`:
  - `--slot: min(40vw, 72svh)` and `--slot-fit: min(100cqw, var(--slot))` (square box centered horizontally in column 2, never overflowing the right gutter at intermediate widths)
  - `position: sticky; top: calc(50svh - var(--slot-fit) / 2 + var(--mast) / 3)`
  - Layout stays 100% in CSS: the scroll director reads each `.slot.getBoundingClientRect()` to place the WebGL scene (`x`, `y`, half-extent `s = min(w, h) / 2`).
- **DOM order controls mobile flow:** `.slot` sits between `.hero-title` and `.hero-text` in `.hero`, between `.chapter-head` and `.prose` in `.chapter` and `.interlude`, and *after* `.prose` in `.closing`.
- **Chapter anatomy:** `.period` (accent ordinal `01`..`07` + period label), `h2` title, `.slot`, then `.prose` (`margin-top: 2.25rem`) with body, figures, and an `.onward` row holding one or more Work links. The `garden` interlude (period label `Between chapters`) sits between `ch-6` and `ch-7`, and `ch-7`'s `.prose` ends in the `.tombstone` square.
- **Scene bookends:** `portrait` opens Story at `.hero` (gathering out of the prelude's last scene, `loop`, across the seam) and returns at `.closing`. Chapter scenes in order: `ripple`, `vault`, `drift`, `fork`, `table`, `robot`, then `garden`, then `loop`.
- **Figures (`.figure`):** `margin-top: 2.25rem` in Story (`1.5rem` inside Work's `.entry-media`). `.figure.framed img` uses `width: 100%`, `1px solid var(--rule)`, `border-radius: 3px`, `background: #fff`. Pixel-art media gets `.pixel { image-rendering: pixelated; }`.

### Work Layout (`src/ui/Work.tsx`)

- WebGL canvas is parked (`stage.active = false`, CSS hides `.field` via `:root[data-view='work'] .field`).
- Centered two-column grid: `minmax(0, 17rem) minmax(0, 46rem)`, `column-gap: clamp(2rem, 6vw, 6rem)`, padding `calc(var(--mast) + 3.5rem) var(--gutter) 7rem`.
- **Sticky sidebar (`.work-side`):** `top: calc(var(--mast) + 2rem)`, real `4:5` portrait (`width: 9rem`, `object-position: 50% 22%`, `border-radius: 3px`), name in Spectral, summary, vertical mono contact/resume list, and link back to Story. Disables stickiness below `max-height: 53rem` so the bottom resume links stay reachable on short desktop viewports.
- **Main column (`.work-main`):** `4.5rem` between sections; section headers (`0.8rem` mono) sit over `1px solid var(--ink)`. Entries carry `scroll-margin-top: calc(var(--mast) + 1rem)`, `1px solid var(--rule)` dividers, `max-width: 40rem` prose/facts (`gap: 0.75rem`, key result phrases weighted at Plex Sans `500` via `.fact-result`), `0.38rem` square `var(--accent)` bullet markers, optional 2-column `.entry-media.n2` image grids, `<dl class="rows">` for experience/education (right-aligned mono dates), `.honors` list, and `11rem` two-column `.tools` grid.

### Prelude Layout (`src/ui/Prelude.tsx`, placement in `src/ui/prelude-place.ts`)

- Seven items: the opening (`.frag.opening`, scene `avatar`, holding `.deco-fallback`, the `h1` title, the mono byline, and one `Skip to story` link to `#story`) and the six lines in `src/content/fragments.ts` (`makulit`, `vault`, `fork`, `writing`, `tagalog`, `reborn`). No notes, no back-links, no explanatory copy.
- Outer runway `.prelude`: `height: calc((var(--count) - 1) * 74svh + 100svh)` (`544svh` for seven items, a `74svh` step).
- Pinned viewport `.prelude-stage`: `position: sticky; top: 0; height: 100svh; overflow: clip`.
- Seam `.cohere-seam`: an empty `aria-hidden` band, `height: 100svh`, between `.prelude` and `.hero#story` (not rendered under reduced motion).
- Items (`.frag`): `position: absolute; left: 50%; top: 50%; width: min(33rem, 84vw)`, placed via `at: [ax, ay, rot]` (`|ax| <= 0.25`, `|ay| <= 0.2`, `rot` in degrees; `face` is `avatar`, `portrait`, or `mirror`):
  - **Side-by-side (`vw >= 760` and `|ax| >= 0.06`):** text offset `[side * max(|ax|, 0.18) * vw, ay * vh]`; field at `x = vw * (0.5 - side * 0.25)`, `y = vh * (0.52 - ay * 0.4)`, `s = min(0.19 * vw, 0.33 * vh) * (face ? 1.16 : 1)`, counter-rotation `r = rot * -0.014`.
  - **Stacked (`vw >= 760` and `|ax| < 0.06`):** text offset `[ax * vw, 0.27 * vh]`; field at `x = 0.5 * vw`, `y = 0.35 * vh`, `s = min(0.24 * vw, 0.25 * vh) * (mirror ? 1.5 : face ? 1.15 : 1)`, counter-rotation `r = rot * -0.014`.
  - **Narrow (`vw < 760`):** always stacked; text offset `[ax * vw * 0.12, 0.2 * vh]`; field at `x = 0.5 * vw`, `y = 0.28 * vh`, `s = min(0.42 * vw, 0.19 * vh) * (face ? 1.12 : 1)`, counter-rotation `r = rot * -0.012`.
- **Depth-scaled placement:** text `[tx, ty]` is multiplied by `scale` in `translate3d(calc(-50% + tx * scale), calc(-50% + ty * scale), 0)`, so approaching fragments converge from near center and passing fragments expand outward past the viewport.
- **Off-focus chromatic text-shadow (`--ghost` from `0px` at focus to `18px` off-focus):**
  - Left red ghost: `calc(var(--ghost) * -1) 0 0 rgb(255 80 52 / 0.6)`
  - Right cyan ghost: `var(--ghost) 0 0 rgb(64 214 232 / 0.6)`
  - Ground readability halo: `0 0 1.6rem var(--ground), 0 0 0.5rem var(--ground)`

### Responsive Breakpoints

- **`<= 959px`:** `--rail: 0rem`; Story collapses to 1 column (`padding: 12svh var(--gutter) 10svh`) with static inline `.slot` (`--slot: min(82vw, 44svh)`, `margin-block: 2rem 0.5rem`). Masthead wraps to two rows with `backdrop-filter: blur(8px)`; Coherence mast switches to `color-mix(in srgb, var(--ground) 92%, transparent)`, while Decoherence's higher-specificity `:root[data-mode='decoherence'] .mast` keeps its `80%`-to-transparent gradient with the blur on top. Work collapses to 1 column with static `.work-side` (`margin-bottom: 2rem`), a compact `.work-id` row (`5rem` portrait beside the `2rem` name and occupation), and a two-column `.contact` link grid (`min-height: 2.25rem` tap targets) so the first project title opens on the first `390x844` mobile screen. `.entry-media.n2` and `.tools > div` collapse to 1 column. `.frag.code` allows wrapping.
- **`< 760px`:** the prelude forces stacked field-above-text composition.

---

## 5. WebGL2 Point-Field Engine and Runtime Contract (`src/field/`)

One fixed `<canvas class="field">` (`position: fixed; inset: 0; width: 100vw; height: 100lvh; z-index: -1; pointer-events: none`) renders all scenes across both visual modes.

### Stage and Layering Contract

- **Decoupled render loop (`src/field/stage.ts`):** the Story director owns `stage.look` (`'light'` on the dark ground, `'ink'` on paper) and `Work` parks the field (`stage.active = false`). Views mutate `from`, `to`, `mix`, `rectA`, `rectB`, `agitation`, and `settle` inside scroll/resize handlers and call `invalidate()`. `stage.look` starts from the ground `index.html` painted. Under `prefers-reduced-motion: reduce`, `invalidate()` is the sole redraw trigger.
- **`settle` (`0..1`):** calms the light look ahead of the turn to ink. It scales the chromatic split (`uSplit * (1 - settle)`), the interference fringes (`uWave * (1 - 0.85 * settle)`), the trail decay (`* (1 - 0.5 * settle)`, so streaks condense into points), and the scroll-speed agitation term.
- **`data-look`:** `FieldCanvas` mirrors the look on screen onto the root element at every swap, for tests and tools.
- **Stacking-context invariant (see the comment on `.field` in `src/index.css`):** `<main>` must **not** create a stacking context (avoid persistent `transform`, `opacity < 1`, `filter`, or `z-index` on `main`), or `.field` (`z-index: -1`) and `.register` (`z-index: 21`) will mis-layer against `.mast` (`z-index: 20`).
- **Color parsing limit (`src/field/FieldCanvas.tsx`):** `cssColor()` only parses 6-digit `#rrggbb` hex strings (`rgb()`, `oklch()`, or 3-digit hex silently fall back to `[0.5, 0.5, 0.5]` mid-grey) and re-reads CSS tokens when `documentElement.dataset.mode` changes, but never during a look dip: the colors stay on the outgoing look until the pipelines swap.
- **Fixed point grid at mount:** `side` (`256` when `min(innerWidth, innerHeight) >= 700`, else `150`) is chosen once on canvas creation and is not changed on window resize.
- **Hidden slots (`.closing` on mobile):** at `<= 959px`, `.closing .aside` has `display: none`, so its slot measures `s = 0`. The Story director treats any zero-size slot as borrowing the scene and slot rect of the nearest visible section above it, so the field stays with `ch-7`'s `loop` and scrolls away with it instead of collapsing to `(0, 0)`.

### Geometry and Resource Budget

- **No VBOs:** all scene layers live in one `RGBA16F` `TEXTURE_2D_ARRAY` (`side x side x LAYERS.length`, `NEAREST` filter, `CLAMP_TO_EDGE`), fetched by `gl_VertexID`.
- **Point count:** `65,536` (`256 x 256`) on desktop; `22,500` (`150 x 150`) on small viewports.
- **Pixel ratio cap:** `min(devicePixelRatio, 2)` in `ink` look; `min(devicePixelRatio, 1.5)` in `light` look (to protect fill-rate on full-screen FBO passes).
- **Texel layout per point:** `(x, y, size + 4 * isAccent, alpha)`. Coordinates span `[-1, 1]` along the longer axis of the source map. `size >= 3.0` flags an accent point (`acc = step(3.0, z)`, actual size `z - 4.0 * acc`).
- **Base point diameter:** `clamp(scale / 190, 1.15, 2.6) * (small ? 1.5 : 1) * (light ? 1.15 : 1)` CSS px, scaled by per-point `size`, `uDpr`, and `(1 + transit * 0.5)`.
- **Layer warming, readiness, and context recovery:** active `from`/`to` layers upload on demand; remaining layers warm one every `260ms`. `whenReady()` (`src/field/ready.ts`) polls up to `4000ms` so arrival animations wait until layers hit the GPU. Sampled `Float32Array` buffers stay cached by `${index}:${count}` so `webglcontextlost` remounts (`epoch` key) re-upload without re-sampling.

### Vertex Motion, Agitation, and Pointer Physics (`POINT_VS`, `FieldCanvas.tsx`)

- **Staggered morph:** each point gets deterministic hashes `r1, r2, r3` from `gl_VertexID` and interpolates on its own window `t = smoothstep(r1 * 0.58, r1 * 0.58 + 0.42, uMix)`, cubic-eased `e = t * t * (3 - 2t)`.
- **Transit arc and curl:** midpoint factor `transit = sin(pi * t)` bends points perpendicular to `pb - pa` by `(r2 - 0.5) * 0.3` and adds sinusoidal turbulence (`uTurb`: `22` in ink, `70` in light).
- **Ambient drift:** sinusoidal wander (`uWander`: `0.45` in ink, `1.5` in light) scaled by `(0.4 + r3) * (1 + uAgit * 5.0)`.
- **Scroll-speed agitation:** `speed` tracks `min(abs(dy) / 60, 1)` smoothed with a `0.12` lerp, contributing `speed * 0.35` in ink and `speed * 0.9` in light on top of `stage.agitation` (clamped to `1`).
- **Pointer repulsion:** pointer position lerps at `0.14`, strength `k` lerps at `0.08`, idle target decays `tk *= 0.985` per frame, and `pointerleave` zeroes `tk`. Points push away radially by `uPointer.z * uPush * exp(-dist^2 / 14000)` (`uPush`: `16` in ink, `46` in light).
- **Fragment disc (`POINT_FS`):** soft radial dot `smoothstep(0.5, 0.14, length(gl_PointCoord - 0.5)) * vAlpha * uGain`, premultiplied output mixing `uColor` and `uAccent` by `vAccent`.

### Two Rendering Pipelines (`Field.ts`)

1. **Ink look (`Coherence`):**
   - Renders directly to default framebuffer (`clearColor(0,0,0,0)`), premultiplied alpha blend (`ONE, ONE_MINUS_SRC_ALPHA`), `uGain = 0.92`. Paper ground shows through via CSS.
2. **Light look (`Decoherence`):**
   - Ping-pong offscreen FBOs (`RGBA16F` if `EXT_color_buffer_float` is supported, else `RGBA8`, `LINEAR` filtering), cleared whenever the look comes back from ink so no stale frame ghosts in.
   - **Pass 1 (`FADE_FS`):** samples previous trail slightly magnified around center (`(vUv - 0.5) * 0.9985 + 0.5`), multiplies by `uDecay = still ? 0 : 0.8 + 0.1 * min(1, agitation)`, subtracts `0.002` floor to prevent ghost burn-in.
   - **Pass 2 (`POINT_VS/FS`):** additive blend (`ONE, ONE`) into next FBO with energy-conserving gain `0.5 * (1 - decay)` so resting points hold steady brightness while moving points smear into dimmer streaks.
   - **Pass 3 (`COMPOSITE_FS`):** opaque screen composite combining:
     - `uGround` (`#060609`)
     - 4-source animated interference field (`3` drifting sinusoidal emitters + `1` live pointer emitter), wave frequency `0.042`, speed `0.9`, tinted between cool and warm at `uWave = 0.075`, softened toward corners.
     - Chromatic RGB split of the trail buffer: `off = (c * 0.012 + vec2(0.0012, 0.0)) * uSplit` where `uSplit = 0.22 + agitation * 2.0` (sampling `R` at `+off` and `GB` at `-off`).
     - Radial vignette (`1 - 0.38 * smoothstep(0.25, 0.85, length(c))`) and subtle animated grain (`+-0.014`).
     - Output is premultiplied with alpha `fade`, so during a look dip the canvas turns transparent and the CSS ground sweep shows through.

### Look Switch Transition

Switching between `ink` and `light` dips `fade` toward `0` (`0.34` lerp per frame), swaps the pipeline and re-reads CSS tokens once `fade < 0.04` (about 8 frames, ~135 ms at 60 fps), then eases `fade` back to `1` (`0.12` lerp). The dip is kept short so a fast scroll across the seam never waits on an empty field. The field fades in from `0` when the canvas mounts.

---

## 6. Scene and Density-Map Art Direction

### Sampling Strategy (`src/field/scenes.ts`)

- Every scene resolves to a grayscale density field `d` and optional `accent` mask, sampled deterministically with Mulberry32 (`seed = 0x9e3779b1 ^ (index * 7919)`).
- **`LAYERS` is append-only:** because each scene's PRNG seed depends on its array index in `LAYERS`, inserting or reordering entries reseeds every subsequent layer. Always append new layers to the end.
- **Scanline-ordered stratified CDF:** `u = ((i + rng()) / figure) * sum`. Because point index `i` lands at a similar spatial rank in every scene, morphs flow cohesively instead of exploding into uncorrelated noise.
- **Figure vs. dust split:** `figure` share is `0.84` to `0.93` for normal scenes (`0.022` for ultra-sparse `drift`), with figure point size `0.8..1.35` and alpha `0.5..1.0`. Remaining points form ambient dust (`r = rng^0.7 * 2.6`, vertical squash `0.8`, size `0.55..1.05`, alpha `(0.10..0.32) * dustAlpha`).

### Drawn Schematic Scenes

- Drawn at `512 x 512` on offscreen Canvas 2D: black background `#000`, white strokes `#fff`, round caps/joins.
- Density is read from the red channel (`img[i * 4] / 255`):
  - **Mid-greys** create sparser background detail (e.g., `#5a5a5a` optical-table holes, `#9a9a9a` mirror divider).
  - **Black fills (`#000`)** act as crisp knockouts (e.g., `garden` stone halos, `circuit` Hadamard boxes, `table` cell, `loop` station nodes).
  - **Pure red (`#ff0000`)** flags accent geometry (detected when `R > 120 && G < 70`).
- **Stroke weight vocabulary:**
  - Delicate hairlines and schematics: `0.75px` to `4.5px` (`fork` tapers down to `0.75px`, `circuit`/`garden`/`pulse` sit around `1.3px..3.2px`, `ripple` rings thin from `2.8px` to `1.4px` and dim toward the edge around a red dot, `vault` runway/pole/arc/standards/pit sit at `1.5px..3px` with a red crossbar, `table` mirrors are `4.5px`).
  - Medium structural strokes: `5px` to `9px` (`robot` eye bridge `5px`, eye rings `9px`).
  - Monolithic glyphs: `16px` to `30px` (`psi` foot `16px`, `psi` and `exists` bodies `30px`).
- **Mode compatibility:** purely drawn line-art scenes work identically in both `ink` and `light` looks. Exception: `mirror` composites `avatar-light` and `portrait-light` (`src/field/scenes.ts:577`) and is **light-only**; using it in Coherence's `ink` look would render as a photographic negative unless given an ink variant.

### Photographic / Raster Density Maps (`scripts/density.py`)

Photographic subjects produce **two** grayscale maps each (`src/assets/density/*-ink.jpg` for dark tones on paper and `*-light.jpg` for bright tones on black). Pixels with `v < 0.035` are zeroed during sampling so JPEG compression noise never steals figure points.

- **Portrait (`portrait.jpg`, worked at `560x700` -> saved `400x500`):** two-pass GrabCut (second pass restores lower shoulders clipped at the frame edge) -> morphological open (`5x5`) and close (`9x9`) -> CLAHE (`clipLimit=2.2`, `6x6`) + unsharp mask (`1.6x` minus `0.6x` Gaussian blur `sigma=6`) -> Sobel edges + silhouette rim -> bottom vertical fade (`vfade`, power `1.5`) across `0.68..0.97` for ink (~29% height) and `0.74..0.97` for light (~23% height).
- **Avatar (`avatar.jpg`, worked at `640x640` -> saved `480x480`):** single-pass GrabCut -> morphological open (`3x3`, no close) -> CLAHE (`clipLimit=2.2`, `6x6`, no unsharp mask) -> Sobel edges + rim, plus an `11x11` morphological top-hat pass on the light map to preserve fine bright highlights (emblem, eyes) -> `vfade` across `0.80..0.995` for ink (~19.5% height) and `0.82..0.995` for light (~17.5% height).

### Adding a New Photographic Scene

A raster/photo scene requires four touchpoints beyond a drawn scene:
1. Hand-placed GrabCut seeds in `scripts/density.py` emitting both `<name>-ink.jpg` and `<name>-light.jpg`.
2. Registering both layers (appended) in `LAYERS` and `BUILD` in `src/field/scenes.ts`.
3. Adding `<name>` to the dual-look branch in `layerFor()` (`src/field/scenes.ts:43`).
4. Updating the dual-layer check in `src/content/jobs.selfcheck.ts` (§6).

---

## 7. Motion and Scroll Choreography

- **One director (`useDirector` in `src/ui/Story.tsx`):** a single scroll handler picks the region (prelude, seam, or chapters), writes `stage` once per frame, and sets the ground through `applyMode()` (`src/ui/route.ts`), which writes `data-mode` and `<meta name="theme-color">` only on a change. At mount it calls `whenReady` for `avatar`, `loop`, and `portrait` in `light` and `portrait` in `ink`, so the seam never turns toward an unloaded layer.
- **Seam (`.cohere-seam`):** progress `u = (vh - seam.top) / (seam.height + vh - rest)`, where `rest` is the scroll padding under the mast, runs from `0` as the seam enters the bottom of the screen to `1` as the hero comes to rest at `#story`.
  - The last line's scene (`loop`) gathers into `portrait` with `mix = smooth(u / 0.44)` at the hero slot's rest position (the live slot rect, moved up by `heroTop - rest`), while `agitation = 0.16 * (1 - mix)` and `settle = smooth(u / 0.46)` calm the optics. The prelude stage unpins and its last line scrolls away above. Below `960px` (when WebGL is active), `.hero-title` is held at its resting position (`translate3d(0, rest - heroTop, 0)`) and fades in across `u = 0.58..0.74`, keeping it clear of the settling portrait until landing clears the transform.
  - At `u >= 0.5` the ground turns to paper, the look to `ink`, the mark to `∃`, and the rail fades in. Scrolling back turns it dark again below `u = 0.44` (hysteresis, so a scroll that stops on the line doesn't flicker).
  - Past `u = 1` the chapter logic takes over with `portrait` at the live hero slot, which is where the seam left it.
- **Deep links:** a hash in the URL (`#story`, `#ch-N`, `#garden`) is applied by `index.html` before paint (paper) and scrolled to in a layout effect in `App.tsx`, which runs before the director first measures, so a deep link never flashes the dark ground.
- **Story section transitions:** active section `i` is the last `[data-scene]` with `rect.top <= 0.5 * vh`. Boundary morphing spans `win = min(0.42 * vh, section.height / 2)`: `mix` runs `0 -> 0.5` approaching the bottom of section `i` and `0.5 -> 1` entering the top of section `i + 1`, smoothed via `smooth(mix)` (snapped to `0` or `1` under `REDUCED`). Adjacent sections sharing the same `data-scene` stay still with no morph.
- **Prelude depth scroll:** scroll progress `p` maps `0..N-1` across the stage runway. Each fragment holds focus for the first `34%` of its step, then transitions across the next `42%` (`e = smooth((p - i0 - 0.34) / 0.42)`).
  - Distance `d = i - (i0 + e)`:
    - Approaching (`d >= 0`): `scale = 1 / (1 + 1.15 * d)`, `opacity = max(0, 1 - 0.86 * d)^1.6`.
    - Passing (`d < 0`): `scale = 1 + 2.4 * |d|`, `opacity = max(0, 1 - 2.6 * |d|)`.
  - Off-focus optical degradation: rotation amplifies by `1 + |d|`, ghost split `--ghost = min(18, |d| * 16)px`, blur `min(7, |d| * 5)px`, pointer events enabled only when `|d| < 0.3`.
  - Field agitation pulses during fragment handoffs: `0.16 + sin(pi * e) * 0.5`.

---

## 8. Brand Marks, Favicon, and Social Card

- **Custom SVG marks (`src/ui/marks.tsx`):** `16x16` viewBox, `stroke="currentColor"`, `strokeWidth="1.6"`, no fill:
  - `Exists`: `M4 2.5h8v11H4M5.6 8H12`
  - `Psi`: `M8 1.5v13M3.4 3c0 6.4 9.2 6.4 9.2 0M5.6 14.5h4.8`
- **Favicon (`public/favicon.svg`):** `32x32` rounded square (`rx="7"`, `#17140f`), paper-colored `Exists` path (`#ece7dc`, stroke `3`), accent dot (`#c2371c`, `r=2.4`) at bottom right.
- **Social card (`scripts/og.html` -> `public/og.png`, `1200x630`):** split at `x = 872` into paper (`#ece7dc`) on the left and dark interference ground (`#060609`) on the right. Left carries a three-line stack (Plex Mono `zeapsu.github.io` mark, Spectral 300 title at `92px`, Plex Mono name/handle), and `38,000` ink-stippled portrait dots + `900` dust specks; right carries the avatar drawn in additive layers (`#ff5a3c` at `-2px`, `#3fd6e6` at `+2px`, `#f3ede0` centered).

---

## 9. Accessibility, Fallbacks, and Performance Floor

- **DOM-first text:** every word in every view is real, selectable, semantic DOM text in reading order. The WebGL canvas is purely decorative (`aria-hidden="true"`).
- **Reduced motion (`prefers-reduced-motion: reduce`):**
  - CSS disables all animations and transitions globally.
  - `FieldCanvas` skips `requestAnimationFrame` and draws only on `invalidate()` / layer upload / resize, with `time = 0` (`decay = 0` keeps no prior trail, yielding an exact single-frame render; pointer push is disabled; `uWander` stays a tiny frozen per-point offset at `t = 0`).
  - The page opens on paper (`index.html` checks the media query before paint) and never turns dark. The prelude drops its pinned stage (`.prelude.static`) and lays its lines in staggered normal flow above the hero (`margin-bottom: 22svh`, every third item indented `clamp(0rem, 8vw, 9rem)`), with the mid-screen line's scene drawn in ink beside it on wide screens (narrow screens have no room beside the lines, so the field waits at the hero slot below). There is no seam, and the rail is visible from the start. Story renders all chapter states resolved immediately.
- **No-WebGL2 (`data-gl="off"`):** canvas hides cleanly; `.deco-fallback` reveals the circular avatar in the prelude opening, `.slot-fallback` reveals the real portrait photograph in the story, the ground still turns from dark to paper in CSS, and empty `.aside` slots collapse on narrow screens.
- **Headings:** one `h1` on the page, the prelude title; the hero repeats the title as an `h2` (`.hero-display`) at the same display scale.
- **Plain view (`?plain=1`):** single `44rem` column on paper rendering the six prelude lines, the story, and the work view linearly with zero canvas and zero motion. Anything added to a view must be reflected in `src/ui/Plain.tsx`.
- **Keyboard:** `.skip` link to `#main`, visible accent focus rings everywhere, the hidden rail out of the tab order on the dark ground, and the prelude's `focusin` listener jumps (`scrollTo({ top })`, instant rather than smooth) to bring an off-screen focused item into view whenever `|scrollY - top| > step * 0.3` (disabled under `REDUCED`).
- **Performance bar:** 60 fps target floor at `deviceScaleFactor: 2` on the MacBook (still pending hardware measurement on this branch); `npm run build`, `npm run lint`, and `node src/content/jobs.selfcheck.ts` must pass.

---

## 10. Extending or Restructuring Story Chapters

Story is a seven-chapter autobiography (`ch-1`..`ch-7` in `src/content/story.ts`) plus the `garden` interlude. The yes-or-no byte conceit (`.bit`, `.answer` / `[data-measured]`, `.premise`, `.qed` / `.byte` / `.byte-reads`, `@keyframes waver`, `BYTE`) has been removed from code, CSS, Plain view, fragments, the page shell, and the social card. `.tombstone` survives as the end mark of `ch-7`.

- **Keep unchanged:** all CSS tokens, Spectral/IBM Plex typography hierarchy, the two grounds and the prelude, seam, story order, `.mast`, the two-column Story grid (`.hero`, `.chapter`, `.interlude`, `.closing`), sticky `.slot` + `data-scene` scroll choreography, the WebGL2 `Field` engine and scene sampling rules, the `Work` view, and the accessibility/fallback/plain-view guarantees.
- **Adding a chapter:** add it to `chapters` (id `ch-N`, `period`, `title`, `scene`, `body` of at least three paragraphs, optional `figures` and `work: { id, label }[]`), then update the id list in `src/content/jobs.selfcheck.ts` section 1. The rail and Plain view read from `chapters` directly.
- **Adding a scene:** add a `SceneId` in `story.ts`, append its name to the end of `LAYERS`, and add its drawer to `BUILD` in `src/field/scenes.ts`.
- **Selfcheck coverage:** technical numbers are asserted in the Work view only; `Dr. Hurst wrote the original solver` stays asserted in both Story and Work; the prelude is exactly the six lines in order, each carrying only its line, scene, position, and the chapter it comes from; the story view has one `h1`; and the pre-paint script handles the work view, the plain view, story anchors, and reduced motion.
