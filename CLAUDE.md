# CLAUDE.md

Notes for future sessions on this repo. Keep this file current when something here changes.

## What this is

Personal website of Melina Palampouiki (GitHub: `melinui`), a CS undergrad at the Department of
Informatics and Telecommunications (DIT), NKUA. It is a GitHub Pages **user site**
(`https://melinui.github.io`), so it is served from the domain root.

The site shows: an intro, about me, projects, and "adventures" (travel and Erasmus+ youth project
photo logs).

## Branches

| Branch | What is on it |
| --- | --- |
| `master` | Default branch. The **old** Jekyll site (Beautiful Jekyll theme), including the original full-size photos in `assets/img/`. Keep it as the archive. |
| `main` | A single static "Under construction" page. GitHub Pages was switched to serve this branch while the redesign is in progress. |
| `design-1` | The first **redesign** (this stack): Gazi-inspired dark neon site. Created from `master` on 2026-12-15. Not live. |
| `design-2` | Second redesign on the same stack: **blueprint / notes** theme, corner nav, folded adventures. Created by the user from `design-1` (by 2026-12-19). Not live. |

Publishing the redesign means changing what GitHub Pages serves (see Deploy below). Don't push to
or rewrite `master` or `main` unless asked.

## Stack

- **Vite 8** (dev server and build) + **plain TypeScript 7**, HTML and CSS. No framework, no UI
  library, no runtime dependencies. Only dev dependencies: `vite`, `typescript`.
- Node 22 is installed on the machine (`node -v` was v22.23). npm 10.
- Fonts from Google Fonts: **Chakra Petch** (display, nav, titles), **Atkinson Hyperlegible**
  (body) and **IBM Plex Mono** (small annotations only, design-2). One `<link>` in each page's `<head>`.
- The user wants to be **asked before installing tools** (npm, nvm, global packages, anything
  similar). Adding project dev dependencies they asked for (Vite) was fine; ask before anything else.

## Commands

```bash
npm install        # once, after cloning
npm run dev        # http://localhost:5173, live reload
npm run build      # tsc --noEmit, then vite build -> dist/
npm run preview    # serve dist/ at http://localhost:4173
npm run typecheck  # types only
npm run images -- <source-dir> <dest-dir>   # make web-sized photos (needs ImageMagick 7)
```

Note: `vite preview` falls back to `index.html` for unknown paths, so to see the 404 page locally,
open `/404.html` directly. GitHub Pages serves `404.html` itself.

## Layout of the repo

```
index.html               home skeleton: <head> + <!-- content:… --> markers (no content in it)
adventures/index.html    adventures skeleton + the lightbox <dialog>
404.html                 404 skeleton
content/site.json        name, email, github, nav, footer labels (all pages)
content/home.json        hero, about, skills, projects, adventures preview (cards count)
content/not-found.json   404 text
content/adventures/page.json         adventures heading/intro
content/adventures/trips/<id>.json   ONE FILE PER TRIP; file name = id = /adventures/#<id>
content/adventures/templates/trip.json  template to copy (not rendered)
content/adventures/trip.schema.json  JSON Schema for trips (VS Code autocomplete via "$schema")
render/                  build-time renderer (Node, run by the Vite plugin): index.ts (markers),
                         content.ts (load + validate, ContentError), pages.ts (<main> per page),
                         partials.ts (nav/footer/icons/robot), images.ts (JPEG size reader),
                         markup.ts (escape, *em* **strong** [a](url)), node.d.ts (Node type shims)
src/main.ts              home entry: robot, typed name in the hero
src/adventures.ts        adventures entry: trip panels (hash routing, inert, focus), lightbox (<dialog>)
src/notfound.ts          404 entry: robot
src/site.ts              shared: robot mount (reads colours from CSS vars). The nav has no JS.
src/robot.ts             the ASCII particle robot (canvas)
src/styles/main.css      tokens + all shared and home styles
src/styles/adventures.css adventures page only
public/robot.svg         source drawing the ASCII robot is sampled from (also the no-JS fallback)
public/favicon-mp.svg    "MP" monogram in neon strokes (no font) on a rounded #120b1f square. Linked as
                         /favicon-mp.svg?v=2: bump ?v= in all 3 pages when it changes (tab icons
                         are cached hard). No "--" inside its XML comments (invalid SVG).
public/img/adventures/<trip>/<name>-800.jpg|-1600.jpg   web-sized photos
public/.nojekyll         stops GitHub Pages running Jekyll if dist/ is ever served from a branch
scripts/optimize-images.sh  photo resizer (auto-orient, strip metadata incl. GPS, 800/1600 px)
.github/workflows/deploy.yml manual GitHub Pages deploy
vite.config.ts           base "/", every HTML page as a build input, `siteContent()` plugin
docs/                    human-facing docs: stack, structure, components, decisions, editing, deploy
```

**Docs:** `docs/` explains the project for people (start at `docs/README.md`). When you change
structure, components, commands or decisions, update the matching doc as well as this file.
Source files are commented; keep comments on non-obvious code when editing.

**Content is JSON, rendered at build time (2026-12-19, design-2).** The user wanted every text and
the adventures posts editable in one place. `content/*.json` holds all visible text and photo lists;
the HTML files are skeletons. `siteContent()` in `vite.config.ts` hooks `transformIndexHtml`
(order "pre") and calls `renderPage(html, ctx.filename, root)` from `render/index.ts`, which replaces
`<!-- content:meta|header|main|footer -->` (each must appear exactly once). Runs on every dev request
(the plugin also sends a full reload when `content/` or `public/img/` changes) and in build. Output
is static HTML, identical to the previous hand-written pages (verified by a structural diff). No
runtime JSON, no new dependencies: `render/node.d.ts` declares the Node APIs used instead of
@types/node (tsconfig includes `src` and `render`). Trips sort newest first by `date`; numbering,
"sheet NN / NN", "NN trips", home cards (newest `adventures.cards`) are derived. Photos are named
`"folder/name"`; sizes come from the JPEG headers, lone portraits get `photos--portrait`, `sizes`
are computed from the row shares. Validation rejects unknown fields in trip files. UI microcopy
(Skip to content, All adventures, lightbox labels) stays in render/ and the HTML on purpose.
How-to for the user: docs/editing-content.md ("How to add an adventures post").

**Adding a page:** create the `.html` skeleton (copy one), add a content file, loader
(`render/content.ts`), `<main>` builder (`render/pages.ts`) and a `case` in `partsFor()`
(`render/index.ts`), then add it to `build.rollupOptions.input` in `vite.config.ts`, or it will not
be built.

**Header and footer are written once** in `render/partials.ts` (no longer copied into each page).
Per page: `aria-current="page"` on the matching nav link, and the footer "Sheet" cell (`sheet` in
each page's JSON).

**CSS is linked in each page's `<head>`** (`<link rel="stylesheet" href="/src/styles/main.css">`),
not imported from the page's TS entry. Importing it from TS made `npm run dev` inject the CSS only
after first paint: a white flash with unstyled black content on every page change. Each `<head>` also
has an inline `<style>` that paints `html` dark and hides `body` until main.css applies
(`body { visibility: visible }`), with a 3s fallback animation. Keep all three when adding a page.
Page changes cross-fade via `@view-transition` (supporting browsers; reduced motion off), and the nav
has `view-transition-name: site-nav` so it stays still.

For new photos: run `npm run images -- <src> public/img/adventures/<trip>`, then add a block to the
trip's JSON. The renderer fills in width/height/srcset/sizes/--ar itself.

## Design decisions

- **Reference:** the layout is inspired by Gazi Jarin's portfolio (https://www.gazijarin.com/,
  source https://github.com/gazijarin/Gazi-V2). The user asked for inspiration, **not a copy**.
  Gazi-V2 has **no license file**, so no code or assets were copied from it; everything was written
  fresh. The footer used to credit it; the user asked to remove the "Inspired by" line from the
  footer on 2026-12-19 (design-2). The repo README still mentions it.
- **What was taken as inspiration:** dark single page, fixed top nav, split hero with an animated
  ASCII-character portrait next to "hi, ___ here.", `/ section` titles followed by a thin rule.
- **What the user asked to change:**
  - Palette: dark + neon purple (tokens in `:root` of `main.css`):
    `--void #120b1f` background, `--dusk #1c1230` surfaces, `--seam #33244f` lines,
    `--haze #a99cc7` body text, `--moon #ece6fb` headings, `--neon #c45cff` accent,
    `--neon-light #dd9cff` robot outlines. All text colours pass WCAG AA (body 7.6:1, links 5.8:1).
  - The portrait is replaced by a **robot sketch** (`public/robot.svg`, drawn for this site: waving,
    `</>` on its chest) with the same kind of effect: glyphs fly in on load, scatter away from the
    pointer, spring back.
  - **No game mode.**
- **Robot behaviour (`src/robot.ts`):** brightness of the source drawing maps to glyph density
  (` .:-=+*#%@`). The animation loop runs only while something moves and the canvas is on screen,
  then draws a final frame and stops (verified: 0 frames requested while idle). Reduced motion: no
  fly-in, gentler scatter. Touch: `touch-action: pan-y` keeps vertical scrolling working.
- **Restraint:** the robot is the one bold element. No fade-in-on-scroll on sections, no hover lift
  on every block. Projects are a list grouped by status (Completed / In progress) rather than a grid
  of identical cards.
- **Photos:** originals were 3–8 MB each (107 MB total). The site ships 800 px and 1600 px copies
  (12 MB total) with EXIF stripped (removes phone GPS data). Originals remain on `master`.
- **YouTube embed** uses `youtube-nocookie.com` and lazy loading.

### design-2 (blueprint / notes), on top of the above

The user asked to make the design their own and rely less on Gazi's site:
- Favicon: "MP" in purple. "Say hi" hero button removed.
- **Nav:** no top bar. A right-aligned stack, top right: email + GitHub icons side by side, the name
  (home) under them, then About / Projects / Adventures one under the other. No frame; hover
  unchanged. Fixed at >= 1100px, where `body` has `padding-right: var(--nav-w)` so it never covers
  content; below that it is in the flow at the top (no burger menu, no JS).
- **Theme:** same purple and text colours, **no glow anywhere** (robot `drop-shadow` and name
  `text-shadow` removed). Paper = faint grid + slight SVG-noise grain (`--paper` on `<html>`).
  Decorations: section rulers with "§ 01" (CSS counters), `.frame` corner marks, `.dimension` line,
  dashed row rules, "fig." numbering, project status legend, footer title block.
- **Adventures:** inspired by https://www.dapan.es/en/ (idea only, no code). Only titles
  are listed (contents menu removed). Opening one: the page blurs (`filter: blur()` on page parts,
  not `backdrop-filter`, which headless Firefox doesn't render), the title stays sharp with neon lines
  to the panel, and the trip unfolds to the right (clip-path) and scrolls on its own. Closes on back
  arrow, blurred page, the open title, Escape, browser Back. State is the URL hash (`pushState`); an
  inline `<head>` script adds `html.js`, without which trips simply show in a column.
- Also fixed in design-2: a lone portrait photo in a row only filled 75% of it (flex-grow 0.75);
  `.shot:only-child` now grows to fill.

## Content migrated from the old site (and gaps)

- Home intro, about text and skills come from the old `index.html` and `aboutme.md` (the old About
  page only said "under construction"). The old tagline "(Dedicated CS undergrad student @DIT)++"
  is kept in the hero.
- Fixed typos from the old site: "Free Acive Creative Team" → "Free **Active** Creative Team AMKE"
  (confirm the official name with the user), "MySQL Workbentch", captions ("artistists", "Hinking",
  "Famlia", "cheching", "beutiful", "it's own").
- Projects: Wordsh (repo link), Pacman Projects 1 & 2 (the old repo links were empty `[here]()`,
  so only the Berkeley CS 188 project briefs are linked; **ask for the repo URLs**), GRR Scheduler,
  Multimodal Music Analysis, Password Manager (the last two have no links yet).
- `spain/huesca_castle.jpg` was in the old repo but not shown on the old page; it is now in the
  Huesca gallery without a caption.
- Dropped: Jekyll theme files, RSS feed and tags page (there were no blog posts), the old 404 meme
  image, the theme's README/LICENSE/CHANGELOG/CI.

## Deploy

GitHub Pages currently serves the `main` branch ("Deploy from a branch"). To publish the redesign:

1. Merge or push this work to the branch you want to publish from.
2. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. Run the **Deploy to GitHub Pages** workflow (Actions tab). GitHub only shows manual workflows that
   exist on the default branch (`master`), so the workflow file must be on `master` too.

The workflow is manual (`workflow_dispatch`) on purpose so a push never replaces the live site.
To go back to the under-construction page, set the Pages source back to the `main` branch.

## Testing notes

There is no test suite. Checks used so far: `npm run build`; screenshots with headless Firefox;
and interaction checks driving Firefox over WebDriver BiDi from a Node script (pointer hover over
the robot, lightbox open/arrow/Escape, all images decode; for design-2, every way of opening and
closing a trip panel at 1440/1024/390px, and the adventures page with JS disabled). No browser
automation packages are installed; Firefox (`--remote-debugging-port`) and Node's built-in WebSocket
were enough. Headless Firefox does not render `backdrop-filter`.

## History

- Impeccable (a design skill/hook installer) was installed and then removed at the user's request.
  Don't reinstall it without asking.
