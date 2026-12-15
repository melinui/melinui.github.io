# Components

The site has no component framework, so a "component" here means a recognisable block of HTML with
its own CSS (and sometimes a bit of TypeScript). Each entry says where its parts live.

- [Header and navigation](#header-and-navigation)
- [Hero (intro)](#hero-intro)
- [ASCII robot](#ascii-robot)
- [Section title](#section-title)
- [About me](#about-me)
- [Projects](#projects)
- [Adventures preview (home)](#adventures-preview-home)
- [Adventures photo log](#adventures-photo-log)
- [Photo viewer (lightbox)](#photo-viewer-lightbox)
- [Footer](#footer)
- [404 page](#404-page)
- [Buttons, links, focus and icons](#buttons-links-focus-and-icons)

---

## Header and navigation

| | |
| --- | --- |
| HTML | `<header class="site-header">` at the top of every page |
| CSS | `main.css` → *Header and navigation* |
| TS | `setupNav()` in `src/site.ts` |

A bar fixed to the top of the window, slightly see-through with a blur behind it. Left: the name,
linking home. Then the section links (About, Projects, Adventures). Right: email and GitHub icons.
On the adventures page, the Adventures link is marked `aria-current="page"` and shown in neon.

**On screens 800px wide or less** the links fold into a menu behind a burger button:

- `setupNav()` toggles the class `menu-open` on `<body>`; CSS shows the panel and turns the three bars
  into an X.
- The button's `aria-expanded` and `aria-label` ("Open menu" / "Close menu") are kept in sync for
  screen readers.
- The menu closes when a link is clicked, when Escape is pressed (focus goes back to the button), or
  when the window becomes wider than the breakpoint.
- The panel is hidden with `visibility` instead of `display: none` so it can fade out.

A **skip link** ("Skip to content") is the first thing in every page. It is invisible until a keyboard
user presses Tab, and jumps past the navigation to `<main>`.

## Hero (intro)

| | |
| --- | --- |
| HTML | `<section class="intro">` in `index.html` |
| CSS | `main.css` → *Intro* |
| TS | `src/main.ts` (typed name), `setupRobot()` in `src/site.ts` |

Fills the first screen. Desktop: robot on the left, text on the right. Mobile: robot on top, text
centred under it.

- **Heading:** "hi, melina here." with "melina" in neon with a soft glow and a blinking neon cursor
  after it.
- **Typed name:** `main.ts` empties the name and types it back one letter every 110ms, after a short
  pause. The full sentence is in the HTML and in the heading's `aria-label`, so screen readers, search
  engines and visitors without JavaScript get the whole text. Skipped if the visitor prefers reduced
  motion; the cursor then also stops blinking.
- **Tagline:** "(Dedicated CS undergrad student @DIT)++", carried over from the old site.
- **Short intro** and a **"Say hi"** button that opens an email.

## ASCII robot

| | |
| --- | --- |
| HTML | `<canvas class="robot">` (home page and 404 page) |
| Source drawing | `public/robot.svg` |
| CSS | `.robot` in `main.css` (size, glow) |
| TS | `src/robot.ts` (`mountRobot`), started by `setupRobot()` in `src/site.ts` |

The signature element: a waving robot with `</>` on its chest, drawn in glowing text characters.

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
- The glow is a CSS `drop-shadow` filter on the whole canvas, not a canvas shadow per character.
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

## Section title

| | |
| --- | --- |
| HTML | `<h2 class="section-title"><span><span class="slash">/</span>about me</span></h2>` |
| CSS | `main.css` → *Sections* |

The `/ about me` style heading from the reference site: a neon slash, the title, and a thin line after
it (`::after`, up to 300px). `.section-head` puts a link on the right of the title (used for "All
repositories on GitHub").

## About me

| | |
| --- | --- |
| HTML | `<section id="about">` in `index.html` |
| CSS | `main.css` → *About* |

Two columns on desktop: three short paragraphs on the left, and on the right two skill lists
(*Languages*, *Tools*) with small neon diamond bullets in a two-column grid. One column on mobile.

## Projects

| | |
| --- | --- |
| HTML | `<section id="projects">` in `index.html` |
| CSS | `main.css` → *Projects* |

Projects are grouped by status into **Completed** and **In progress**, each a list separated by thin
lines (not a grid of identical cards). Each `<li class="project">` has:

- a title (`<h4>`) and description,
- optionally an italic note (`<p class="note">`) and the technologies (`<p class="tech">`, in neon),
- optionally links (`<ul class="project-links">`), shown on the right on desktop and under the text on
  small screens.

## Adventures preview (home)

| | |
| --- | --- |
| HTML | `<section id="adventures">` in `index.html` |
| CSS | `main.css` → *Adventures (home page strip)* |

Three trip cards in a row, newest first (one column on mobile). Each card is a single link to that
trip on the adventures page, with a cropped 4:3 photo, the place, the date and one sentence. On mouse
hover the photo border turns neon and the photo zooms in slightly; the zoom is skipped on touch
screens and for visitors who prefer reduced motion.

## Adventures photo log

| | |
| --- | --- |
| HTML | `adventures/index.html` |
| CSS | `src/styles/adventures.css` |

One column (max 800px) that reads like a travel diary:

- **Page header:** title, one line of intro, and a list of the three trips with dates, linking down to
  each trip.
- **Trip** (`<article class="trip-log">`): place, date, intro paragraph, then photos. The Spain trip
  is split into stops (Grañén, Huesca, Barcelona) with `<h3 class="trip-stop">`.
- **Photo row** (`<figure class="photos">`): one to three photos side by side, **all the same
  height**, with one caption under the row. This works because each photo's flex-grow is set to its
  aspect ratio (`--ar`), so wider photos get proportionally more width.
- **Portrait photos:** a single portrait photo would be very tall at full width, so it is capped at
  440px (`.photos--portrait`). Two portrait photos in a row are paired side by side
  (`<div class="photo-pair">`), each keeping its own caption; on narrow screens they stack.
- **Images:** each `<img>` lists an 800px and a 1600px version (`srcset`) so phones download the
  small one; it has its real `width`/`height` so the page does not jump while loading, and loads
  lazily as you scroll.
- **Video:** the Feminine Odysseys interview is embedded from `youtube-nocookie.com` (YouTube's
  privacy-enhanced mode), loaded lazily.

## Photo viewer (lightbox)

| | |
| --- | --- |
| HTML | `<dialog class="lightbox">` at the end of `adventures/index.html` |
| CSS | `adventures.css` → *lightbox* |
| TS | `src/adventures.ts` |

Every photo is a link to its 1600px version, so without JavaScript clicking simply opens the image.
With JavaScript, clicking opens a full-screen viewer instead:

- The photo is scaled to fit the screen, with previous/next buttons, the caption and a counter
  ("3 of 28") underneath.
- **Keyboard:** ← and → move between all 28 photos on the page (wrapping around); Escape closes.
- Clicking the dark backdrop or the × button closes it.
- When it closes, focus returns to the photo that was open, so keyboard users don't lose their place.
- It uses the browser's native `<dialog>`, which handles focus trapping and Escape.

## Footer

| | |
| --- | --- |
| HTML | `<footer class="site-footer">` on every page |
| CSS | `main.css` → *Footer* |

Email and GitHub links, "Designed and built by Melina Palampouiki.", and a credit line linking to
Gazi Jarin's portfolio as the layout inspiration.

## 404 page

| | |
| --- | --- |
| HTML | `404.html` |
| CSS | `main.css` → *404* |
| TS | `src/notfound.ts` |

The robot, "This page doesn't exist.", a line explaining the site was rebuilt (old links from the
Jekyll site, like `/aboutme`, end up here), and a button home. All links and asset paths are absolute
(`/...`) because GitHub Pages serves this file for any missing address, however deep.

## Buttons, links, focus and icons

- **Links:** neon, turning light on hover.
- **Button** (`.button`): neon outline; on hover a faint neon fill; pressing scales it to 97% for
  tactile feedback.
- **Keyboard focus:** every focusable element gets a 2px neon outline (`:focus-visible`), only when
  navigating by keyboard.
- **Icons:** inline SVG. The envelope is drawn for this site; the GitHub mark comes from GitHub's own
  Octicons set (MIT licence). Icon-only links have an `aria-label`.
