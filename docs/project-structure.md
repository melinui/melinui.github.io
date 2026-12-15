# Project structure

```
melinui.github.io/
├── index.html                  Home page: hero, about me, projects, adventures preview
├── adventures/
│   └── index.html              Adventures page: photo log of the three trips + photo viewer
├── 404.html                    "Page not found", served by GitHub Pages for unknown addresses
│
├── src/                        Everything Vite bundles (TypeScript + CSS)
│   ├── main.ts                 Home page script: menu, robot, typed name
│   ├── adventures.ts           Adventures page script: menu, photo viewer (lightbox)
│   ├── notfound.ts             404 page script: menu, robot
│   ├── site.ts                 Shared by all pages: mobile menu, mounting the robot
│   ├── robot.ts                The ASCII robot animation (canvas)
│   └── styles/
│       ├── main.css            Design tokens + styles for every page and the home sections
│       └── adventures.css      Styles only the adventures page needs
│
├── public/                     Copied into the build as-is (not bundled, names unchanged)
│   ├── robot.svg               The robot drawing the ASCII animation is made from
│   ├── favicon.svg             Browser tab icon (robot head)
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
├── vite.config.ts              Vite settings: base path and the list of pages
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
index.html ──loads──▶ src/main.ts ──imports──▶ src/styles/main.css
                            └──imports──▶ src/site.ts ──imports──▶ src/robot.ts ──fetches──▶ /robot.svg

adventures/index.html ──▶ src/adventures.ts ──▶ main.css + adventures.css, site.ts (menu only)

404.html ──▶ src/notfound.ts ──▶ main.css, site.ts (menu + robot)
```

- Each HTML page has one `<script type="module" src="/src/....ts">` in its `<head>`. That script is the
  page's **entry point**: it imports the CSS the page needs and calls the shared setup functions.
- During `npm run dev`, Vite serves these files directly and compiles TypeScript on the fly.
- During `npm run build`, Vite follows each page's script and CSS imports and writes bundled,
  hash-named files to `dist/assets/` (for example `site-DVaPe9GF.css`). Shared code (`site.ts`,
  `main.css`) is bundled once and reused by all pages.

## `src/` versus `public/`

| | `src/` | `public/` |
| --- | --- | --- |
| Processed by Vite? | Yes: bundled, minified, file names get a content hash | No: copied to `dist/` unchanged |
| Referenced how? | Imported from TypeScript (`import "./styles/main.css"`) | By absolute URL (`/robot.svg`, `/img/adventures/...`) |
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
