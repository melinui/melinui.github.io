# Stack

## Summary

| Layer | Choice | Why |
| --- | --- | --- |
| Pages | Plain **HTML** (3 skeleton files) + **content in JSON** (`content/`) | Text and photos are written once in JSON; a small build step (`render/`, run by a Vite plugin) turns them into plain static HTML, so the pages work without JavaScript and load no data at runtime. |
| Styling | Plain **CSS** with custom properties (variables) | One small stylesheet plus one for the adventures page. Colours, fonts and sizes are variables in one place. |
| Behaviour | **TypeScript** (no framework) | Only four small behaviours are needed: the robot, the typed name, the adventures trip panels and the photo viewer. A framework would add size without adding anything. |
| Build and dev server | **Vite 8** | Requested. Instant local server with live reload, and a production build with hashed file names. |
| Type checking | **TypeScript 7** (`tsc --noEmit`) | Catches mistakes before building. Vite itself only strips types; `tsc` checks them. |
| Fonts | **Google Fonts**: Chakra Petch, Atkinson Hyperlegible, IBM Plex Mono | Loaded with one `<link>` in each page's `<head>`. IBM Plex Mono is only for small annotations. |
| Photos | **ImageMagick 7** via `scripts/optimize-images.sh` | Makes 800px and 1600px web copies of photos. Only needed when adding photos. |
| Hosting | **GitHub Pages** | The repo is a GitHub Pages user site. See [deployment](deployment.md). |

**Dependencies:** only `vite` and `typescript`, both dev dependencies (used to build, not shipped).
The built site ships about 8 KB of JavaScript and 18 KB of CSS before compression. The content
rendering uses no packages either: it is about 900 lines of commented TypeScript in `render/`, including a small
JPEG header reader for photo sizes.

**Requirements:** Node.js 20.19 or newer (Vite 8's minimum). The machine this was built on has
Node 22 and npm 10.

## Commands

All commands run from the repo root.

| Command | What it does |
| --- | --- |
| `npm install` | Installs Vite and TypeScript into `node_modules/`. Run once after cloning. |
| `npm run dev` | Starts the dev server at http://localhost:5173. Saving a file updates the browser. |
| `npm run build` | Type-checks (`tsc --noEmit`), then builds the site into `dist/`. This is what gets published. |
| `npm run preview` | Serves `dist/` at http://localhost:4173, to check the real build. |
| `npm run typecheck` | Type-checks only. |
| `npm run images -- <source-dir> <dest-dir>` | Makes web-sized photos. See [editing content](editing-content.md#adding-photos). |

> `npm run preview` (and `dev`) show the home page for addresses that don't exist. To see the 404
> page locally, open `/404.html` directly. GitHub Pages serves `404.html` by itself.

## Configuration files

| File | Purpose |
| --- | --- |
| `package.json` | Project name, npm scripts, dev dependencies, Node version. |
| `package-lock.json` | Exact installed versions, so every install is the same. Commit it. |
| `vite.config.ts` | `base: "/"` (the site lives at the domain root) and the list of HTML pages to build. **Every new HTML page must be added here.** |
| `tsconfig.json` | Strict TypeScript settings for `src/`. Type-checking only (`noEmit`). |
| `.gitignore` | Ignores `node_modules/` and `dist/`. |
| `.gitattributes` | Unix line endings for text; marks images as binary. |
| `.github/workflows/deploy.yml` | Manual GitHub Pages deploy. See [deployment](deployment.md). |

## What is *not* used, on purpose

- **No React / Astro / UI kit.** The reference site uses React, Bootstrap and Material UI. This site's
  needs are small enough that plain TypeScript is shorter, faster to load, and has nothing to update.
- **No CSS framework (Tailwind etc.).** The two stylesheets total about 1,000 lines and are organised by section.
- **No animation library.** The robot is about 300 lines of canvas code; the rest is CSS transitions.
- **No browser-testing packages.** Checks were done with headless Firefox (see
  [design decisions](design-decisions.md#how-it-was-tested)).
