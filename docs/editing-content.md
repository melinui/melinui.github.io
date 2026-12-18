# Editing content

All the text and photos of the site live in **JSON files in `content/`**. Each thing is written in
one place: change the file, and every page that shows it updates. You never need to edit the HTML
files for content.

Run `npm run dev` while editing: when you save a content file, the open page reloads by itself.
Before publishing, run `npm run build`; it stops with a clear message if something is wrong.

- [Where everything is](#where-everything-is)
- [Writing text in JSON](#writing-text-in-json)
- [Home page: about, skills, projects](#home-page-about-skills-projects)
- [How to add an adventures post](#how-to-add-an-adventures-post)
- [Adding photos to an existing trip](#adding-photos-to-an-existing-trip)
- [Changing or removing a trip](#changing-or-removing-a-trip)
- [When something is wrong](#when-something-is-wrong)
- [Navigation and footer](#navigation-and-footer)
- [Adding a page](#adding-a-page)
- [Colours, fonts and the robot](#colours-fonts-and-the-robot)

## Where everything is

| File | What it holds |
| --- | --- |
| `content/site.json` | Your name, email, GitHub link, the nav links and the footer labels. Shared by every page. |
| `content/home.json` | Home page: tab title, hero (greeting, tagline, intro), about me, skills, projects, and the adventures preview (intro, how many cards). |
| `content/adventures/page.json` | Adventures page: tab title, heading and intro. |
| `content/adventures/trips/*.json` | **One file per trip.** The trips list, the trip panels and the home page cards are all made from these. |
| `content/adventures/templates/trip.json` | The template to copy for a new trip. It is not shown on the site. |
| `content/adventures/trip.schema.json` | Describes the trip fields, so VS Code can autocomplete and check them. You don't need to edit it. |
| `content/not-found.json` | The 404 page's text. |
| `public/img/adventures/<trip>/` | The photos (web-sized copies; see step 1 below). |

How it works: the HTML files are skeletons with markers such as `<!-- content:main -->`. When the
site is built (and on every page load in `npm run dev`), the code in `render/` reads the JSON and
fills them in. The result is plain HTML, so the pages stay fast and work without JavaScript.

## Writing text in JSON

A JSON file is a set of `"name": value` pairs. A few rules:

- Text goes in **straight double quotes**: `"title": "Huesca"`.
- Items are separated by **commas**, but there is **no comma after the last one** in a `{ }` or `[ ]`.
- To write a double quote *inside* text, put a backslash before it: `"He said \"hi\""`. Curly quotes
  (`“ ”`) and apostrophes (`'`) need nothing special, which is why the captions use them.
- Lists go in square brackets: `["Git", "VS Code"]`.

In paragraphs, intros and captions you can add a little formatting:

| Write | Shows as |
| --- | --- |
| `*Feminine Odysseys*` | *Feminine Odysseys* (italic) |
| `**NKUA**` | **NKUA** (bold) |
| `[my adventures](#adventures)` | a link with the text "my adventures" |

HTML tags typed into the JSON are shown as text, not used, so a stray `<` can't break a page.

## Home page: about, skills, projects

Everything is in `content/home.json`.

- **About me:** `about.paragraphs` is a list of paragraphs, top to bottom.
- **A skill:** add it to the right list in `about.skills`, e.g. `"items": ["C/C++", "Java", "Rust"]`.
- **A project:** copy one `{ … }` in `projects.groups[…].items` (the first group is *Completed*, the
  second *In progress*) and change it:

```json
{
  "name": "Project name",
  "description": "One or two sentences on what it does.",
  "note": "Optional: a note in italics, e.g. the current status.",
  "tech": "Python, SQLite",
  "links": [
    { "label": "Code", "href": "https://github.com/melinui/REPO", "icon": "github" }
  ]
}
```

`note`, `tech` and `links` are optional; delete the lines you don't need (and watch the commas).
`"icon": "github"` adds the GitHub mark before a link. To move a project from *In progress* to
*Completed*, cut its `{ … }` and paste it into the other group's `items`. Projects are numbered
automatically.

## How to add an adventures post

Each trip is one file in `content/adventures/trips/`. The trip list, the trip's panel, its "sheet
01 / 04" numbers and the home page card are all made from it: you only fill in one file.

### 1. Make web-sized photos

Photos are never added at full size. Put the trip's photos in a folder (say `~/Pictures/crete`) and
run (needs ImageMagick 7, the `magick` command):

```bash
npm run images -- ~/Pictures/crete public/img/adventures/crete
```

For every `.jpg`, `.jpeg` or `.png` this writes `<name>-800.jpg` and `<name>-1600.jpg` into
`public/img/adventures/crete/`. It rotates them the right way up, removes metadata (including the GPS
location phones save) and compresses them. Your originals are not changed. Use lowercase names
without spaces for the photos, since the names end up in web addresses.

### 2. Copy the template

Copy `content/adventures/templates/trip.json` into `content/adventures/trips/` and rename it. **The
file name becomes the trip's address**: `crete-2025.json` opens at `/adventures/#crete-2025`. Use
lowercase letters, digits and dashes only.

### 3. Fill in the fields

Open the new file in VS Code: it suggests the fields and underlines mistakes as you type (thanks to the
`"$schema"` line at the top; leave that line as it is).

| Field | What to write |
| --- | --- |
| `title` | The full place name, e.g. `"Chania, Crete, Greece"`. Shown in the trip list and at the top of the trip. |
| `date` | Year and month: `"2025-06"`. Trips are listed **newest first** by this, so a new trip goes to the top by itself. |
| `intro` | A paragraph under the title. Formatting allowed. |
| `card.title` | Optional shorter title for the home page card, e.g. `"Crete, Greece"`. Delete the line to use `title`. |
| `card.summary` | One sentence under the card. |
| `card.photo` | The card's photo: `{ "file": "crete/beach", "alt": "Sandy beach with turquoise water" }`. |
| `content` | The trip itself: a list of blocks, top to bottom (next step). |

**Photos are named by folder and name only**, without `-800.jpg` / `-1600.jpg`: the file
`public/img/adventures/crete/beach-800.jpg` is `"crete/beach"`. Their sizes are read from the files
automatically; you never type widths, heights or ratios.

**`alt`** describes what the photo shows, for people who can't see it ("Group photo on a sunny
street"), not what it means to you; that goes in the caption.

### 4. Build the content from blocks

`content` is a list of blocks. Each block has a `"type"`; use as many as you like, in any order.

**A heading for a stop** (a city, a day, a part of the trip). It gets a dashed line after it:

```json
{ "type": "stop", "title": "Chania" }
```

**A row of 1 to 3 photos**, all shown at the same height, with one optional caption under the row:

```json
{
  "type": "photos",
  "photos": [
    { "file": "crete/harbour", "alt": "Old Venetian harbour at sunset" },
    { "file": "crete/lighthouse", "alt": "Stone lighthouse at the end of a pier" }
  ],
  "caption": "The old harbour, “worth the walk!”"
}
```

A single portrait (tall) photo is detected from its file and kept to a sensible size, so it doesn't
fill the whole screen.

**Two photos side by side, each with its own caption** (best for two portrait photos):

```json
{
  "type": "pair",
  "photos": [
    { "file": "crete/door", "alt": "Blue door in a white wall", "caption": "Doors everywhere." },
    { "file": "crete/cat", "alt": "Cat asleep on a step", "caption": "And cats." }
  ]
}
```

**A YouTube video.** Write only the video's id: for `youtube.com/watch?v=eQWOe6c6hn0` that is
`eQWOe6c6hn0`. It is embedded in YouTube's privacy-enhanced mode:

```json
{ "type": "video", "youtube": "eQWOe6c6hn0", "title": "Interview video", "caption": "Optional caption." }
```

Captions are optional everywhere (delete the line). Each caption gets "fig. 1 —", "fig. 2 —"…
automatically.

### 5. Check it

With `npm run dev` running, open http://localhost:5173/adventures/: the new trip is in the list. Open
it and look through the photos. The home page shows the newest trips as cards (3 by default, set by
`adventures.cards` in `content/home.json`), so a new trip also gets a card there.

Then run `npm run build`. If a field is missing or a photo file can't be found, it says exactly where
(see [When something is wrong](#when-something-is-wrong)).

### A complete small example

`content/adventures/trips/crete-2025.json`:

```json
{
  "$schema": "../trip.schema.json",
  "title": "Chania, Crete, Greece",
  "date": "2025-06",
  "intro": "A summer week in Chania with the *Sea Stories* youth exchange.",
  "card": {
    "title": "Crete, Greece",
    "summary": "*Sea Stories*: a youth exchange by the sea in Chania.",
    "photo": { "file": "crete/harbour", "alt": "Old Venetian harbour at sunset" }
  },
  "content": [
    {
      "type": "photos",
      "photos": [{ "file": "crete/harbour", "alt": "Old Venetian harbour at sunset" }],
      "caption": "First evening at the harbour."
    },
    { "type": "stop", "title": "Balos" },
    {
      "type": "pair",
      "photos": [
        { "file": "crete/balos1", "alt": "Lagoon with shallow turquoise water" },
        { "file": "crete/balos2", "alt": "Path down a rocky hill to the beach", "caption": "The walk down." }
      ]
    }
  ]
}
```

## Adding photos to an existing trip

1. Make the web copies into the trip's folder, e.g.
   `npm run images -- ~/Pictures/more-spain public/img/adventures/spain`.
2. In the trip's file (e.g. `content/adventures/trips/spain.json`), add a `photos` or `pair` block
   where you want them in `content`. Remember the comma between blocks.

The photo viewer and the figure numbers pick up new photos by themselves.

## Changing or removing a trip

- **Change** anything by editing its file; the list, panel and card all follow.
- **Remove** a trip by deleting its file. Its photos can stay in `public/` (they are just not
  shown) or be deleted too.
- **Renaming** the file changes the trip's address (`/adventures/#…`), so old links to it stop
  opening it.

## When something is wrong

`npm run build` (or the page, in `npm run dev`) stops with a message that names the file and the
field. For example:

```
content/adventures/trips/crete-2025.json → content[3].photos[0]: photo "crete/harbor" not found:
public/img/adventures/crete/harbor-800.jpg and public/img/adventures/crete/harbor-1600.jpg missing.
```

```
content/adventures/trips/crete-2025.json → content[1].captoin: unknown field. Allowed here: "type", "photos", "caption"
```

```
content/home.json: not valid JSON. Expected double-quoted property name in JSON at position 512
(line 20 column 5). Look for a missing or extra comma or quote.
```

`content[3]` means the 4th block (counting starts at 0). "Not valid JSON" is almost always a missing
comma between items, an extra comma after the last one, or a missing quote.

## Navigation and footer

Both are in `content/site.json` and appear on every page:

- `nav`: the links under your name, in order (`label` and `href`).
- `name`, `email`, `github`: used in the nav, the footer and the email/GitHub icons.
- `footer`: the labels of the title block and the revision number. Each page's "Sheet" value is
  `sheet` in that page's own file.

## Adding a page

1. Create the HTML file, e.g. `talks/index.html` (served at `/talks/`), by copying an existing page.
   Keep its `<head>` as it is (the inline `<style>` and the stylesheet `<link>` stop the page flashing
   white while it loads) and point its `<script>` to a new entry file such as `src/talks.ts`. Its
   `<body>` holds the four markers: `<!-- content:meta -->` (in the head), `<!-- content:header -->`,
   `<!-- content:main -->`, `<!-- content:footer -->`.
2. Add a content file (e.g. `content/talks.json`), a loader for it in `render/content.ts`, a function
   that builds its `<main>` in `render/pages.ts`, and a `case "talks/index.html"` in `partsFor()` in
   `render/index.ts`.
3. Add it to `build.rollupOptions.input` in `vite.config.ts`. **Without this, it is not built.**
4. Add a link to it in `nav` in `content/site.json`.

## Colours, fonts and the robot

- **Colours:** the variables at the top of `src/styles/main.css` (`:root`). The robot uses `--neon`
  and `--neon-light` too. Check that text stays readable (contrast at least 4.5:1) if you change
  `--haze`, `--moon` or `--neon`.
- **Fonts:** change the Google Fonts `<link>` in every page's `<head>`, and `--font-display` /
  `--font-body` / `--font-mono` in `main.css`.
- **Robot:** edit `public/robot.svg` in any vector editor or by hand. Keep it square and use greys
  only: brighter areas become denser characters drawn in the lighter neon, darker areas become sparse
  dots, and transparent areas stay empty.
