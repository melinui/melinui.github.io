# Components

The site has no component framework, so a "component" here means a recognisable block of HTML with
its own CSS (and sometimes a bit of TypeScript). Each entry says where its parts live.

**Where the HTML comes from:** the text and photos are in `content/*.json`, and the HTML for each
block is generated from them at build time by `render/` (`render/partials.ts` for the nav, footer
and robot frame; `render/pages.ts` for everything in `<main>`). So "HTML" below means the markup that
code produces; to change wording, edit the JSON (see [editing content](editing-content.md)); to
change structure, edit `render/`.

- [Blueprint details (paper, frames, rulers, labels)](#blueprint-details)
- [Navigation](#navigation)
- [Hero (intro)](#hero-intro)
- [ASCII robot](#ascii-robot)
- [Section title and ruler](#section-title-and-ruler)
- [About me](#about-me)
- [Projects](#projects)
- [Adventures preview (home)](#adventures-preview-home)
- [Adventures page: folded trip list](#adventures-page-folded-trip-list)
- [Trip content (photo log)](#trip-content-photo-log)
- [Photo viewer (lightbox)](#photo-viewer-lightbox)
- [Footer (title block)](#footer-title-block)
- [404 page](#404-page)
- [Buttons, links, focus and icons](#buttons-links-focus-and-icons)

---

## Blueprint details

| | |
| --- | --- |
| CSS | `main.css`: tokens in `:root`, then `.note-label`, `.frame`, `.dimension`, `.section::before` / `.ruled::before` |

The theme is a blueprint or notebook sheet. The small pieces it is built from:

- **Paper** (`--paper`): the background colour with a faint grid (24px squares, a heavier line every
  120px) and a very light grain (SVG fractal noise, white at ~4%). It is set on `<html>`, so it
  scrolls with the page; the adventures panel uses the same value. To make it plainer, lower
  `--grid-minor` / `--grid-major`, or remove the `var(--grain)` layer.
- **Ink lines** (`--line`, `--line-strong`): translucent lavender, only for decoration (never text).
- **Note label** (`.note-label`): small IBM Plex Mono text, like an annotation on a drawing. Dates,
  figure numbers, "§ 01", and the skill and project group headings use it.
- **Frame** (`.frame`): four corner marks around a figure, drawn with background gradients (no
  extra elements). `--mark` sets the colour and `--len` the length of each mark.
- **Dimension line** (`.dimension`): `|—— label ——|`, used as the robot's caption.
- **Ruler** (`.section::before`, or `.ruled` with a `data-label`): a line with tick marks that opens
  every section, with its number.

## Navigation

| | |
| --- | --- |
| HTML | `<header class="site-header">` at the top of every page |
| CSS | `main.css` → *Navigation* |

A stack in the top right corner, with no bar and no frame around it:

```
[email] [github]
Melina Palampouiki      ← links to the home page
About
Projects
Adventures
```

- **Wide screens (1100px and up):** fixed, so it stays visible while scrolling. `<body>` keeps
  `--nav-w` (240px) free on the right, so the nav never covers content.
- **Narrower screens:** the same stack sits at the top of the page, right-aligned, and scrolls away
  with it. There is no burger menu: the stack is small enough to show in full, so the nav needs no
  JavaScript.
- Hover turns links neon. On the adventures page, Adventures is marked `aria-current="page"` and is
  neon.

A **skip link** ("Skip to content") is the first thing in every page. It is invisible until a keyboard
user presses Tab, and jumps past the navigation to `<main>`.

## Hero (intro)

| | |
| --- | --- |
| HTML | `<section class="intro">` in `index.html` |
| CSS | `main.css` → *Intro* |
| TS | `src/main.ts` (typed name), `setupRobot()` in `src/site.ts` |

Fills the first screen on wide screens. Desktop: the framed robot on the left, text on the right.
Mobile: robot on top, text centred under it.

- **Heading:** "hi, melina here." with "melina" in neon (flat, no glow) and a blinking neon cursor
  after it.
- **Typed name:** `main.ts` empties the name and types it back one letter every 110ms, after a short
  pause. The full sentence is in the HTML and in the heading's `aria-label`, so screen readers, search
  engines and visitors without JavaScript get the whole text. Skipped if the visitor prefers reduced
  motion; the cursor then also stops blinking.
- **Tagline:** "(Dedicated CS undergrad student @DIT)++", carried over from the old site.
- **Short intro.** (The "Say hi" button was removed in the redesign; the email link is in the nav and
  the footer.)

## ASCII robot

| | |
| --- | --- |
| HTML | `<canvas class="robot">` (home page and 404 page) |
| Source drawing | `public/robot.svg` |
| CSS | `.robot` in `main.css` (size); the frame around it is `.frame` + `.dimension` |
| TS | `src/robot.ts` (`mountRobot`), started by `setupRobot()` in `src/site.ts` |

The signature element: a waving robot with `</>` on its chest, drawn in text characters. Since the
blueprint redesign it has no glow; it sits in a drawing frame (corner marks) with a dimension line
under it labelled "fig. 01 · robot, waving".

**How the robot is made (once, and again on resize)**

1. `robot.svg` is drawn onto a hidden canvas the same size as the visible one.
2. The hidden canvas is read on a grid, one cell per character (about 4.8px × 7.8px at desktop size).
3. Each cell over a non-transparent pixel becomes a **particle**. The pixel's brightness picks the
   character from ` .:-=+*#%@`: the drawing's white outlines become dense `@`, its dark fills become
   sparse dots. Bright characters are drawn in `--neon-light`, the rest in `--neon`.
4. The SVG is drawn in greys on purpose; only its brightness matters.

**How it moves**

Every particle has a *home* (its place in the drawing), a position and a velocity. Each frame:

- A spring pulls it towards home. During the first ~1.6s the spring is weak, so the opening fly-in
  looks loose, then it tightens.
- If the pointer is over the canvas, particles within 20% of the canvas width are pushed away from
  it, strongest at the centre. While hovered, characters also flicker slightly.
- Friction slows everything down so it settles.

**On load**, particles start scattered around their home, invisible, each with a random delay of up
to 0.5s, then fade in and fly into place.

**Performance**

- The animation loop only runs while something is moving. When every particle is home and the pointer
  has left, it snaps them into place, draws one last frame and **stops** (no work while idle).
- It also pauses while the robot is scrolled off screen (`IntersectionObserver`).
- Physics is measured in "60fps frames", so it moves at the same speed on 120Hz screens.
- The canvas is backed by device pixels (up to 2×) so characters stay sharp on high-DPI screens.

**Accessibility and fallbacks**

- The canvas has `role="img"` and a description, so screen readers announce it as an image.
- **Reduced motion:** no fly-in (the robot appears assembled), and a smaller, gentler scatter.
- **Touch:** dragging a finger across it scatters the characters; `touch-action: pan-y` keeps
  vertical scrolling working.
- **No JavaScript:** a `<noscript>` shows `robot.svg` as a plain image.
- **Image fails to load:** the canvas is hidden (`.robot--failed`).
- **Resize:** the particles are rebuilt for the new size (debounced, no fly-in).

**Tuning:** the size is set in CSS (`.robot` width); characters get smaller on smaller canvases
(`fontSizeFor`). Scatter strength and radius are in `step()`. To change the drawing, edit
`public/robot.svg`: brighter areas become denser characters.

## Section title and ruler

| | |
| --- | --- |
| HTML | `<h2 class="section-title"><span><span class="slash">/</span>about me</span></h2>` |
| CSS | `main.css` → *Sections* |

Every `.section` opens with a **ruler**: a thin line with tick marks and the section's number
("§ 01"), counted by CSS (`counter(section)`), so sections number themselves in order. The title
under it is "/about me" with a neon slash. `.section-head` puts a link on the right of the title
(used for "All repositories on GitHub").

## About me

| | |
| --- | --- |
| HTML | `<section id="about">` in `index.html` |
| CSS | `main.css` → *About* |

Two columns on desktop: three short paragraphs on the left, and on the right two skill lists
(*Languages*, *Tools*, as mono labels) with small neon "+" bullets, like registration crosses, in a
two-column grid. One column on mobile.

## Projects

| | |
| --- | --- |
| HTML | `<section id="projects">` in `index.html` |
| CSS | `main.css` → *Projects* |

Projects are grouped by status into **Completed** and **In progress**. The group headings work like
a drawing's legend: a filled neon square for completed (`.project-group--done`), a hollow one for in
progress. Rows are split by dashed lines and numbered 01, 02… by CSS, counting across both lists.
Each `<li class="project">` has:

- a title (`<h4>`) and description,
- optionally an italic note (`<p class="note">`) and the technologies (`<p class="tech">`), written
  like a code comment: `// C, Linux kernel`,
- optionally links (`<ul class="project-links">`), shown on the right on desktop and under the text on
  small screens.

## Adventures preview (home)

| | |
| --- | --- |
| HTML | `<section id="adventures">` in `index.html` |
| CSS | `main.css` → *Adventures (home page strip)* |

Three trip cards in a row, newest first (one column on mobile). Each card is a single link to that
trip on the adventures page (`/adventures/#<id>`), which **opens that trip's panel** on arrival. Each
card has a cropped 4:3 photo inside corner marks, the place, a label like "fig. 3.1 · August 2024"
(numbered by CSS) and one sentence. On hover the corner marks and the title turn neon.

## Adventures page: folded trip list

| | |
| --- | --- |
| HTML | `adventures/index.html` |
| CSS | `src/styles/adventures.css` |
| TS | `src/adventures.ts` |

The page shows only the trip titles: a numbered list, each with its date. Selecting one:

1. The rest of the page blurs (`filter: blur()` on the header, page title, other rows and footer)
   under a dark tint. The chosen title stays sharp and turns neon.
2. Two neon lines run from the top and bottom of the chosen row across the gap, like a tab.
3. The trip (`<article class="trip-log">`) **unfolds to the right** of the title as a panel: a
   clip-path opens from its left edge, then the content drifts in. The panel scrolls on its own and
   has a sticky bar with a back arrow ("All adventures") and "sheet 02 / 03".

It closes with the back arrow, a click anywhere on the blurred page, a click on the open title,
Escape, or the browser's Back button.

- **The address is the source of truth.** An open trip is `/adventures/#spain`. Clicking a title adds
  a history entry, so Back closes it; links from the home page open it directly. `route()` reads the
  address and makes the page match it.
- **Below 900px** the panel covers the whole screen and the connecting lines are hidden.
- **While open** the page behind cannot scroll, and everything except the title and the panel is
  `inert`. The panel acts as a modal dialog (`role="dialog"`, `aria-modal`) and gets focus, so its
  title is announced and the arrow keys scroll it. On close, focus returns to the title.
- **Closed panels are `display: none`,** so their photos only load when a trip is opened.
- **Reduced motion:** no unfolding or drifting, just a quick fade.
- **Without JavaScript:** an inline script in the `<head>` adds the `js` class to `<html>`. Without
  it, all trips show one after another under the list, and the titles are plain jump links.
- **Why `filter` and not `backdrop-filter`:** some browsers (and headless Firefox) skip
  `backdrop-filter`, which would leave the page sharp behind the panel. Blurring the elements
  themselves works everywhere.

Stacking order while open: site header (30) < tint (40) < chosen row (45) < panel (50).

## Trip content (photo log)

| | |
| --- | --- |
| HTML | each `<article class="trip-log">` in `adventures/index.html` |
| CSS | `adventures.css` → *trip content* |

- **Trip header:** place, "trip 02 · July 2024", intro paragraph. The Spain trip is split into stops
  (Grañén, Huesca, Barcelona) with `<h3 class="trip-stop">`, each followed by a dashed line.
- **Photo row** (`<figure class="photos">`): one to three photos side by side, **all the same
  height**, with one caption under the row. This works because each photo's flex-grow is set to its
  aspect ratio (`--ar`), so wider photos get proportionally more width. A photo alone in its row
  always fills it.
- **Captions** start with "fig. 1 —", numbered per trip by CSS.
- **Portrait photos:** a single portrait photo would be very tall at full width, so it is capped at
  440px (`.photos--portrait`). Two portrait photos in a row are paired side by side
  (`<div class="photo-pair">`), each keeping its own caption; on narrow screens they stack.
- **Images:** each `<img>` lists an 800px and a 1600px version (`srcset`) so phones download the
  small one; it has its real `width`/`height` so the page does not jump while loading, and loads
  lazily.
- **Video:** the Feminine Odysseys interview is embedded from `youtube-nocookie.com` (YouTube's
  privacy-enhanced mode), loaded lazily.

## Photo viewer (lightbox)

| | |
| --- | --- |
| HTML | `<dialog class="lightbox">` at the end of `adventures/index.html` |
| CSS | `adventures.css` → *lightbox* |
| TS | `src/adventures.ts` |

Every photo is a link to its 1600px version, so without JavaScript clicking simply opens the image.
With JavaScript, clicking opens a full-screen viewer instead, above the trip panel:

- The photo is scaled to fit the screen, with square previous/next buttons, the caption and a
  counter ("3 of 13") underneath.
- **Keyboard:** ← and → move between the photos **of the same trip** (wrapping around). Escape closes
  the viewer only, leaving the trip open.
- Clicking the dark backdrop or the × button closes it.
- When it closes, focus returns to the photo that was open, so keyboard users don't lose their place.
- It uses the browser's native `<dialog>`, which handles focus trapping and Escape.

## Footer (title block)

| | |
| --- | --- |
| HTML | `<footer class="site-footer">` on every page |
| CSS | `main.css` → *Footer*; `adventures.css` left-aligns it with the trip list |

A **title block**, the labelled box in the corner of a technical drawing: *Designed & built by*
Melina Palampouiki, *Contact* (Email, GitHub), *Sheet* (the page: Home, Adventures, 404) and *Rev.*
(02, the second design). (The "Inspired by…" credit line was removed at the owner's request.)
Four cells in a row on desktop, two on tablets, one on small phones.

## 404 page

| | |
| --- | --- |
| HTML | `404.html` |
| CSS | `main.css` → *404* |
| TS | `src/notfound.ts` |

The framed robot ("fig. 404 · sheet not found"), "This page doesn't exist.", a line explaining the
site was rebuilt (old links from the Jekyll site, like `/aboutme`, end up here), and a button home.
All links and asset paths are absolute (`/...`) because GitHub Pages serves this file for any missing
address, however deep.

## Buttons, links, focus and icons

- **Links:** neon, turning light on hover.
- **Button** (`.button`): square neon outline; on hover a faint neon fill; pressing scales it to 97%
  for tactile feedback.
- **Keyboard focus:** every focusable element gets a 2px neon outline (`:focus-visible`), only when
  navigating by keyboard.
- **Icons:** inline SVG. The envelope and back arrow are drawn for this site; the GitHub mark comes
  from GitHub's own Octicons set (MIT licence). Icon-only links have an `aria-label`.
- **Favicon** (`public/favicon-mp.svg`): the letters "MP" in neon purple on a rounded square in the
  site's dark purple (`#120b1f`), so it is visible on light and dark tab bars. The letters are strokes,
  not text, so they look the same in every browser. Browsers cache tab icons hard, so the file was
  renamed (it used to be `favicon.svg`, the robot head) and the link carries a version
  (`?v=2`): **bump the `?v=` in all three pages whenever the icon changes.** Don't write `--` inside
  the SVG's comments; it makes the file invalid XML and browsers drop it.

## Page changes (no flash)

| | |
| --- | --- |
| HTML | the inline `<style>` and the stylesheet `<link>`s in every page's `<head>` |
| CSS | `main.css` → *Base* (`body { visibility: visible }`, `@view-transition`) |

Moving between pages is seamless:

- **The site CSS is linked in each page's `<head>`**, so the browser waits for it before drawing.
  (It used to be imported from the page script; in `npm run dev` that made the CSS arrive only after
  the first paint, so every page change flashed white with unstyled black content.)
- **An inline `<style>`** paints the page dark from the very first frame and hides the content
  until `main.css` shows it, so unstyled content is never drawn. If the CSS fails to load, the
  content appears anyway after 3 seconds.
- **Cross-fade:** in browsers that support cross-document view transitions, pages fade into each
  other in 240ms while the nav stays still (`view-transition-name: site-nav`). Off for visitors who
  prefer reduced motion; other browsers simply switch, still without a flash.
