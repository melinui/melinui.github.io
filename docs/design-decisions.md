# Design decisions

## The brief

Rebuild the old Jekyll site (kept on the `master` branch) taking inspiration from
[Gazi Jarin's portfolio](https://www.gazijarin.com/) for its minimalism, **without copying it**, and:

- use a **dark and neon purple** palette,
- replace Gazi's portrait with a **robot sketch** that keeps the same hover effect,
- **drop the "game mode"**,
- move all the old site's information (pages, links, photos) into the new layout,
- have a **build script** (for GitHub Pages) and use **Vite** for the local server.

## Inspiration, not a copy

What was taken from the reference: a dark single page; a fixed top bar; a split hero with an animated
character-art portrait beside "hi, ___ here." with the name in the accent colour and a blinking
cursor; `/ section` headings followed by a thin rule; generous empty space.

What is different: palette, typefaces, the robot drawing and its animation code, the project list
layout, the adventures pages, and all the text. The reference's source code
([Gazi-V2](https://github.com/gazijarin/Gazi-V2)) has **no licence**, which means all rights are
reserved, so **no code, text or images were copied from it**. Everything here was written for this
site. The footer credits the layout inspiration.

## Colour

| Token | Hex | Used for |
| --- | --- | --- |
| `--void` | `#120b1f` | Page background: a deep aubergine, clearly purple rather than neutral black |
| `--dusk` | `#1c1230` | Raised surfaces: mobile menu panel, viewer buttons |
| `--seam` | `#33244f` | Lines and borders |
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
- The only monospace is inside the robot, where it is the material the drawing is made of.
- Sentence case everywhere; no all-caps labels. Body lines are kept under about 60 characters wide.
- Dates use Chakra Petch because Atkinson's slashed zero makes "2024" look like "2Ø24".

## Layout

- Content sits in a centred column up to 1000px wide (800px on the adventures page), left-aligned.
- The hero fills the first screen; sections below are separated by space, not boxes.
- **Projects are a list, grouped by status**, rather than a grid of identical cards: the grouping
  (completed / in progress) is real information, and a list reads faster for a handful of projects.
- **Adventures get their own page.** 28 photos would swamp the home page, so home shows one card per
  trip and the full photo log lives at `/adventures/`, like a travel diary with the original captions.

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
  changes, the menu opening, the viewer appearing, the button press.
- **Reduced motion is respected everywhere:** no robot fly-in and a gentler scatter, no typing, no
  blinking cursor, no photo zoom, no smooth scrolling, no viewer animation.
- Hover-only effects (photo zoom) are limited to real mice, so touch screens don't trigger them on tap.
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
- **Small and dependency-free:** about 6 KB of JavaScript and 12 KB of CSS before compression. The
  robot's animation stops completely when idle or off screen.

## Accessibility

- Semantic structure: one `<h1>` per page, sections labelled by their headings, lists as lists,
  photos as `<figure>`/`<figcaption>`, dates as `<time>`.
- Skip link, visible keyboard focus, keyboard-operable menu and photo viewer (arrows, Escape, focus
  returned on close).
- Every photo has alt text describing what it shows; icon-only links have labels.
- The pages work without JavaScript: content is in the HTML, photos open as plain images, and the
  robot falls back to the static drawing.

## How it was tested

There is no automated test suite. Before handing over, the site was checked by:

- `npm run build` (includes the TypeScript type check),
- screenshots in headless Firefox at desktop (1440px) and phone (390px) widths,
- a small throwaway Node script driving real headless Firefox over **WebDriver BiDi** (built into
  Firefox; no packages installed). It moved the pointer over the robot, opened and closed the mobile
  menu, opened the photo viewer, pressed → and Escape, checked that all images load, and counted
  animation frames to confirm the robot stops animating when idle.
