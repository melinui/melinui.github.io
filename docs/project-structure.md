# Project structure

```
melinui.github.io/
├── index.html                  Home page skeleton (<head> + content markers)
├── adventures/
│   └── index.html              Adventures page skeleton (+ the photo viewer <dialog>)
├── 404.html                    "Page not found" skeleton, served by GitHub Pages for unknown addresses
│
├── content/                    ALL TEXT AND PHOTO LISTS, as JSON (see editing-content.md)
│   ├── site.json               Name, email, GitHub, nav links, footer labels (every page)
│   ├── home.json               Hero, about me, skills, projects, adventures preview
│   ├── not-found.json          404 page text
│   └── adventures/
│       ├── page.json           Adventures page heading and intro
│       ├── trips/              One file per trip: kallithea.json, spain.json, mostar.json
│       ├── templates/trip.json Template to copy for a new trip (not shown on the site)
│       └── trip.schema.json    Trip fields, for VS Code autocomplete and checking
│
├── render/                     Build-time code (runs in Node, not the browser) that fills the pages
│   ├── index.ts                renderPage(): replaces the <!-- content:… --> markers
│   ├── content.ts              Loads and checks the JSON files (clear errors for typos)
│   ├── pages.ts                Builds each page's <main> (home, adventures, 404)
│   ├── partials.ts             Shared pieces: nav, footer, icons, framed robot
│   ├── images.ts               Finds a photo's two sizes and reads their pixel sizes from the JPEGs
│   ├── markup.ts               Escaping, *italic* / **bold** / [link](url), dates
│   └── node.d.ts               Types for the few Node APIs used (no @types/node needed)
│
├── src/                        Everything Vite bundles (TypeScript + CSS)
│   ├── main.ts                 Home page script: robot, typed name
│   ├── adventures.ts           Adventures page script: trip panels (open/close, history), photo viewer
│   ├── notfound.ts             404 page script: robot
│   ├── site.ts                 Shared: mounting the robot (the nav needs no script)
│   ├── robot.ts                The ASCII robot animation (canvas)
│   └── styles/
│       ├── main.css            Design tokens + styles for every page and the home sections
│       └── adventures.css      Styles only the adventures page needs
│
├── public/                     Copied into the build as-is (not bundled, names unchanged)
│   ├── robot.svg               The robot drawing the ASCII animation is made from
│   ├── favicon-mp.svg          Browser tab icon ("MP" in neon purple)
│   └── img/adventures/
│       ├── fem_ody/            Kallithea, Greece (Feminine Odysseys) photos
│       ├── spain/              Grañén, Huesca and Barcelona photos
│       └── bosnia/             Mostar photos
│
├── scripts/
│   └── optimize-images.sh      Makes web-sized copies of photos (ImageMagick)
│
├── docs/                       This documentation
├── .github/workflows/
│   └── deploy.yml              Manual "Deploy to GitHub Pages" workflow
│
├── vite.config.ts              Vite settings: base path, list of pages, the content plugin
├── tsconfig.json               TypeScript settings (type-checking only)
├── package.json                npm scripts and dev dependencies
├── package-lock.json           Locked dependency versions
├── CLAUDE.md                   Working notes for Claude Code sessions
├── README.md                   Short intro and commands
├── .gitignore / .gitattributes
│
├── node_modules/               Installed packages (not committed)
└── dist/                       Build output from `npm run build` (not committed)
```

## How the pieces connect

```
index.html ──links──▶ src/styles/main.css
           └─loads──▶ src/main.ts ──imports──▶ src/site.ts ──imports──▶ src/robot.ts ──fetches──▶ /robot.svg

adventures/index.html ──links──▶ main.css + adventures.css
                      └─loads──▶ src/adventures.ts

404.html ──links──▶ main.css
         └─loads──▶ src/notfound.ts ──▶ site.ts (robot)
```

- **Content:** each HTML file is a skeleton. A small plugin in `vite.config.ts` calls
  `renderPage()` (in `render/`) for every page, which reads `content/*.json` and replaces the markers
  `<!-- content:meta -->`, `<!-- content:header -->`, `<!-- content:main -->` and
  `<!-- content:footer -->` with HTML. This happens at build time (and on each request in
  `npm run dev`, which also reloads the browser when a content file or photo changes). No JSON is
  loaded in the browser.
- Each HTML page has one `<script type="module" src="/src/....ts">` in its `<head>`. That script is the
  page's **entry point**: it calls the shared setup functions. The page's CSS is linked separately
  with `<link rel="stylesheet" href="/src/styles/....css">` in the same `<head>`, so it loads before
  the page is drawn; Vite bundles both on build.
- During `npm run dev`, Vite serves these files directly and compiles TypeScript on the fly.
- During `npm run build`, Vite follows each page's script and CSS imports and writes bundled,
  hash-named files to `dist/assets/` (for example `site-DVaPe9GF.css`). Shared code (`site.ts`,
  `main.css`) is bundled once and reused by all pages.

## `src/` versus `public/`

| | `src/` | `public/` |
| --- | --- | --- |
| Processed by Vite? | Yes: bundled, minified, file names get a content hash | No: copied to `dist/` unchanged |
| Referenced how? | Linked or imported from the pages (`<link href="/src/styles/main.css">`) | By absolute URL (`/robot.svg`, `/img/adventures/...`) |
| Good for | Code and styles | Photos, icons, files that need a fixed URL |

Photos live in `public/` because there are many of them, the HTML points at them by URL, and they are
already optimised by `scripts/optimize-images.sh`.

## Pages and their URLs

| File | URL on the live site |
| --- | --- |
| `index.html` | `/` |
| `adventures/index.html` | `/adventures/` |
| `404.html` | any address that does not exist |

Section links on the home page use anchors: `/#about`, `/#projects`, `/#adventures`. Each trip on the
adventures page has its own anchor: `/adventures/#kallithea`, `/adventures/#spain`, `/adventures/#mostar`.

## Repeated markup

The header (navigation) and footer are written out in full in all three HTML files. There is no
templating step, which keeps the project dependency-free. **When you change the header or footer,
change it in all three files.**
