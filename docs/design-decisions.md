# Design decisions

## The brief

Rebuild the old Jekyll site (kept on the `master` branch) taking inspiration from
[Gazi Jarin's portfolio](https://www.gazijarin.com/) for its minimalism, **without copying it**, and:

- use a **dark and neon purple** palette,
- replace Gazi's portrait with a **robot sketch** that keeps the same hover effect,
- **drop the "game mode"**,
- move all the old site's information (pages, links, photos) into the new layout,
- have a **build script** (for GitHub Pages) and use **Vite** for the local server.

## Redesign 2: blueprint / notes (branch `design-2`)

The second brief was to make the design her own and rely less on the reference:

- **Favicon:** the letters "MP" in neon purple instead of the robot head.
- **Seamless page changes:** no white flash between pages (CSS linked in the `<head>`, page painted
  dark at once and hidden until styled), plus a short cross-fade where browsers support it.
- **No "Inspired by" line** in the footer.
- **Content in JSON, in one place.** All text and the adventures posts live in `content/*.json` (one
  file per trip, filled in from a template), and are turned into plain HTML at build time. This was
  chosen over loading the JSON in the browser: the pages stay static, fast, readable without
  JavaScript and indexable, and the no-flash page changes keep working. Photo sizes are read from
  the image files, so adding a photo means naming it and describing it, nothing more. Mistakes in
  the JSON stop the build with a message naming the file and field.
- **No "Say hi" button** in the hero (email stays in the nav and footer).
- **No top bar.** The nav is a stack in the top right corner: email and GitHub icons side by side,
  the name (home) under them, then About / Projects / Adventures one under the other, with no frame.
  Hover is unchanged. It is fixed on wide screens, where the page keeps the space free for it, and
  sits at the top of the page on narrower ones (no burger menu needed).
- **Theme: a blueprint or notebook sheet.** Same dark purple, with a faint grid and the slightest
  grain. Same text colours (lavender, neon, white) but **no glow**, because blueprint lines are flat
  ink. Decorative technical-drawing details: rulers with tick marks opening each section ("§ 01"),
  corner marks around figures, a dimension line under the robot, dashed lines between rows, figure
  numbers on photos and captions, a legend for project status, and a title block as the footer.
  Annotations use a monospace (IBM Plex Mono).
- **Adventures as a folded list**, inspired by [Damián Panes's site](https://www.dapan.es/en/): only
  the trip titles show (the contents menu is gone); opening one blurs the page and unfolds the trip
  to the right of its title, as a panel you scroll on its own. Clicking anywhere on the blurred page,
  the back arrow, Escape or the browser's Back button folds it away. Like before, only the idea was
  taken; no code was copied.

## Inspiration, not a copy

What was taken from the reference (first design): a dark single page; a fixed top bar (since
replaced by the corner nav); a split hero with an animated
character-art portrait beside "hi, ___ here." with the name in the accent colour and a blinking
cursor; `/ section` headings followed by a thin rule (since replaced by the rulers above them);
generous empty space.

What is different: palette, typefaces, the robot drawing and its animation code, the project list
layout, the adventures pages, and all the text. The reference's source code
([Gazi-V2](https://github.com/gazijarin/Gazi-V2)) has **no licence**, which means all rights are
reserved, so **no code, text or images were copied from it**. Everything here was written for this
site. (The footer credited the inspiration until the owner asked to remove that line in design-2.)

## Colour

| Token | Hex | Used for |
| --- | --- | --- |
| `--void` | `#120b1f` | Page background: a deep aubergine, clearly purple rather than neutral black |
| `--dusk` | `#1c1230` | Raised surfaces: video placeholder |
| `--seam` | `#33244f` | Solid lines and borders |
| `--line`, `--line-strong` | lavender at 16% / 34% | Blueprint ink: rulers, frames, dashed lines (decoration only, never text) |
| `--haze` | `#a99cc7` | Body text, a muted lavender |
| `--moon` | `#ece6fb` | Headings and emphasis |
| `--neon` | `#c45cff` | The single accent: links, the name, slashes, robot fills |
| `--neon-light` | `#dd9cff` | Robot outlines, so the drawing has two tones of neon |

- **One accent, used sparingly.** Neon marks what is interactive or important; everything else is
  lavender on aubergine. This keeps the robot the brightest thing on the page.
- **Readable:** every text colour passes WCAG AA contrast (4.5:1) on both backgrounds: body text
  7.6:1, headings 15.8:1, neon links 5.8:1.
- All colours are CSS variables at the top of `src/styles/main.css`. The robot reads `--neon` and
  `--neon-light` from there too, so changing them recolours everything.

## Typography

- **Chakra Petch** for headings, navigation, dates and buttons. Its squared, slightly machined shapes
  suit a robot and a CS student without being a cliché "code" font.
- **Atkinson Hyperlegible** for body text, designed by the Braille Institute for legibility. It is
  clearly different from Chakra Petch, so the two roles never blur.
- **IBM Plex Mono** for annotations only (dates, "§ 01", "fig. 3.1", group labels, `// tech`), like
  notes written on a drawing. Small group labels are the only all-caps text.
- Sentence case everywhere else. Body lines are kept under about 60 characters wide.
- Dates are never set in Atkinson, whose slashed zero makes "2024" look like "2Ø24".

## Layout

- Content sits in a centred column up to 1000px wide, left-aligned. On wide screens the right 240px
  are kept free for the fixed nav. The adventures page is left-aligned: the title list on the left,
  the open trip to its right.
- The hero fills the first screen; sections below are separated by space, not boxes.
- **Projects are a list, grouped by status**, rather than a grid of identical cards: the grouping
  (completed / in progress) is real information, and a list reads faster for a handful of projects.
- **Adventures get their own page.** 28 photos would swamp the home page, so home shows one card per
  trip and the full photo log lives at `/adventures/`, like a travel diary with the original captions.
  There, trips are folded away until opened, so the page starts as a short list of places.

## The robot

The reference's portrait is a photo turned into animated character art. Here it is a **robot drawn
for this site** (`public/robot.svg`): waving hello, with `</>` on its chest, so it greets visitors
and says "computer science" at a glance. The drawing uses grey levels on purpose: white outlines turn
into dense characters and dark fills into sparse dots, so the result reads as a sketch. See
[components](components.md#ascii-robot) for how the animation works.

## Motion

- **One orchestrated moment:** the robot assembling on load, with the name typed in alongside. The
  rest of the page does not animate on its own: no fade-in-on-scroll sections, no floating elements.
- **Motion that answers the visitor is welcome:** the robot scattering under the pointer, link colour
  changes, a trip unfolding (lines drawn from the title, then the panel opening to the right, then its
  content drifting in), the viewer appearing, the button press. Folding away is faster than
  unfolding.
- **Reduced motion is respected everywhere:** no robot fly-in and a gentler scatter, no typing, no
  blinking cursor, no smooth scrolling, no viewer animation, and trips fade instead of unfolding.
- No game mode, as requested.

## Content

- All text comes from the old site, reorganised: the old home page's intro, interests and skills
  became *about me*; the old Projects page became *projects*; the old Adventures page became the
  adventures page, with every photo and caption.
- Spelling mistakes from the old site were fixed, and her own voice in the captions was kept,
  including the quotes and the jokes.
- Nothing was invented: where the old site had no link (Pacman repos, two ongoing projects), there is
  no link.
- Flag emojis from the old Adventures page were dropped because Windows shows them as letter pairs;
  country names are written out instead.

## Performance and privacy

- **Photos:** the originals were 3–8 MB each (107 MB in total). The site uses 800px and 1600px copies
  (12 MB in total), and phones only download the small ones. The originals remain on `master`.
- **Location data removed:** making the copies strips the photos' metadata, including the GPS
  coordinates phones save in every picture.
- **YouTube** is embedded in privacy-enhanced mode (`youtube-nocookie.com`) and loads only when
  scrolled to.
- **Small and dependency-free:** about 8 KB of JavaScript and 18 KB of CSS before compression. The
  robot's animation stops completely when idle or off screen.

## Accessibility

- Semantic structure: one `<h1>` per page, sections labelled by their headings, lists as lists,
  photos as `<figure>`/`<figcaption>`, dates as `<time>`.
- Skip link, visible keyboard focus, keyboard-operable trip panels and photo viewer (Escape, arrows,
  focus moved into the panel on open and returned on close; the page behind is `inert`).
- Every photo has alt text describing what it shows; icon-only links have labels.
- The pages work without JavaScript: content is in the HTML, trips are shown one after another,
  photos open as plain images, and the robot falls back to the static drawing.

## How it was tested

There is no automated test suite. Before handing over, the site was checked by:

- `npm run build` (includes the TypeScript type check),
- screenshots in headless Firefox at desktop (1440px), tablet (1024px) and phone (390px) widths,
  and of the adventures page with JavaScript turned off,
- a small throwaway Node script driving real headless Firefox over **WebDriver BiDi** (built into
  Firefox; no packages installed). For the first design it moved the pointer over the robot, opened
  the photo viewer, pressed → and Escape, checked that all images load, and counted animation frames
  to confirm the robot stops animating when idle. For the redesign it opened each trip and closed it
  every way (back arrow, blurred page, the title again, Escape, browser Back/Forward, direct links,
  home page cards), at desktop and phone sizes, and checked Escape in the photo viewer leaves the
  trip open.
