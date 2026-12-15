# Editing content

All content is written directly in the HTML files. Run `npm run dev` while editing to see changes as
you save. Before publishing, run `npm run build` to make sure everything still builds.

## Text on the home page

Everything is in `index.html`, in order: hero (`<section class="intro">`), about
(`<section id="about">`), projects (`<section id="projects">`), adventures preview
(`<section id="adventures">`). Comments in the file mark each section.

If you change your name in the hero, also update the heading's `aria-label` (it holds the full
sentence for screen readers).

## Adding a skill

In `index.html`, find `<div class="skills">` and add a line to the right list:

```html
<li>Rust</li>
```

## Adding a project

In `index.html`, inside `<section id="projects">`, copy one `<li class="project">` block into the
**Completed** or **In progress** list and change it:

```html
<li class="project">
  <h4>Project name</h4>
  <p>One or two sentences on what it does.</p>
  <p class="note">Optional: a note in italics, e.g. the current status.</p>
  <p class="tech">Python, SQLite</p>
  <ul class="project-links">
    <li><a href="https://github.com/melinui/REPO">Code</a></li>
  </ul>
</li>
```

The note, the technologies line and the links list are all optional: delete what you don't need.
The existing "Code" links also have a small GitHub icon (`<svg class="icon">…</svg>`) before the
text; copy it from another project if you want the icon.
To move a project from *In progress* to *Completed*, cut its whole `<li>` and paste it into the other
list.

## Adding photos

Photos are never added at full size. First make web copies, then add them to the page.

**1. Make the web-sized copies** (needs ImageMagick 7, the `magick` command):

```bash
npm run images -- ~/Pictures/my-trip public/img/adventures/my-trip
```

For every `.jpg`, `.jpeg` or `.png` in the source folder this writes `<name>-800.jpg` and
`<name>-1600.jpg` into the destination. It rotates them the right way up, removes metadata
(including GPS location) and compresses them. The originals are not changed. Use lowercase names
without spaces for the source files, since the names end up in URLs.

**2. Get each photo's size:**

```bash
magick identify -format "%f %w %h\n" public/img/adventures/my-trip/*.jpg
```

**3. Add a photo row** to `adventures/index.html`. Copy an existing `<figure class="photos">` and
fill in the values:

```html
<figure class="photos">
  <div class="photo-row">
    <a class="shot" href="/img/adventures/my-trip/beach-1600.jpg" data-w="1600" data-h="1200" style="--ar: 1.3333">
      <img
        src="/img/adventures/my-trip/beach-800.jpg"
        srcset="/img/adventures/my-trip/beach-800.jpg 800w, /img/adventures/my-trip/beach-1600.jpg 1600w"
        sizes="(max-width: 760px) 100vw, 720px"
        width="800" height="600"
        alt="Describe what is in the photo"
        loading="lazy" decoding="async"
      />
    </a>
  </div>
  <figcaption>Your caption.</figcaption>
</figure>
```

| Value | Where it comes from |
| --- | --- |
| `href`, `data-w`, `data-h` | the `-1600.jpg` file and its width and height |
| `src`, `width`, `height` | the `-800.jpg` file and its width and height |
| `--ar` | width ÷ height (e.g. 4:3 → `1.3333`, 3:4 portrait → `0.75`) |
| `alt` | what the photo shows, for people who can't see it |
| `<figcaption>` | optional caption under the row |

- **Several photos side by side:** put two or three `<a class="shot">` links in the same
  `<div class="photo-row">`. Set each photo's `sizes` to its share of the 720px row, so phones pick
  the small file: share = its `--ar` ÷ the sum of the row's `--ar` values. For two equal photos
  that is `(max-width: 760px) 50vw, 360px`. (If unsure, leaving the single-photo value only means
  some phones download the larger file.)
- **Portrait pair** photos (below) use `(max-width: 560px) 92vw, 360px`.
  They are shown at the same height; `--ar` decides how wide each one is. One caption covers the row.
- **A single portrait photo:** add the class `photos--portrait` to the `<figure>` so it doesn't fill
  the whole column height.
- **Two portrait photos with their own captions:** put both `<figure>`s inside
  `<div class="photo-pair">…</div>`.

The photo viewer picks up new photos automatically: anything with `class="shot"` opens in it, and the
counter updates.

## Adding a trip

1. Add the photos (above) in a new folder `public/img/adventures/<trip>/`.
2. In `adventures/index.html`:
   - add an entry to the trip list near the top (`<ul class="trip-index">`), newest first;
   - copy an `<article class="trip-log" id="...">`, give it a new `id` (this is its link,
     `/adventures/#<id>`), and change the place, date, intro and photos.
3. On the home page (`index.html`), the preview shows three cards. To show the new trip, replace the
   oldest card (copy one `<li>` in `<ol class="trips">`, point its link to `/adventures/#<id>`, use
   one of the trip's photos).

Dates use `<time datetime="2024-08">August 2024</time>`: the `datetime` part is the machine-readable
year and month.

## Adding a page

1. Create the HTML file, e.g. `talks/index.html` (served at `/talks/`). Copy the `<head>`, header and
   footer from an existing page, and point its `<script>` to a new entry file such as
   `src/talks.ts` (which at minimum imports `./styles/main.css` and calls `setupNav()`).
2. Add it to `build.rollupOptions.input` in `vite.config.ts`. **Without this, it is not built.**
3. Add a link to it in the header of every page (all three, plus the new one).

## Changing the header or footer

They are copied in full into every HTML page. Change all of them the same way: `index.html`,
`adventures/index.html`, `404.html` (and any page you add).

## Changing colours or fonts

- **Colours:** the variables at the top of `src/styles/main.css` (`:root`). The robot uses `--neon`
  and `--neon-light` too. Check that text stays readable (contrast at least 4.5:1) if you change
  `--haze`, `--moon` or `--neon`.
- **Fonts:** change the Google Fonts `<link>` in every page's `<head>`, and `--font-display` /
  `--font-body` in `main.css`.

## Changing the robot

Edit `public/robot.svg` in any vector editor or by hand. Keep it square and use greys only:
brighter areas become denser characters drawn in the lighter neon, darker areas become sparse dots,
and transparent areas stay empty. The animation picks up the new drawing on the next page load.
