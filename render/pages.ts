// The <main> of each page, built from its content file.
// The HTML structure (classes, ids) is what main.css, adventures.css and
// the page scripts expect, so change them together.
import type { AdventuresPage, Block, Home, NotFound, PhotoRef, Trip } from "./content.ts";
import { photo, type Photo } from "./images.ts";
import { escape, inline, monthYear, pad2 } from "./markup.ts";
import { icons, robotFigure } from "./partials.ts";

/* ------------------------------------------------------------------
   Photos
   ------------------------------------------------------------------ */

/**
 * One photo: a link to the large file (the lightbox opens it) around the
 * small one. `sizes` tells the browser how wide it shows, so phones pick
 * the 800px file.
 */
function shot(p: Photo, alt: string, sizes: string): string {
  const { base, small, large, ratio } = p;
  return `<a class="shot" href="${base}-1600.jpg" data-w="${large.width}" data-h="${large.height}" style="--ar: ${ratio.toFixed(4)}"><img src="${base}-800.jpg" srcset="${base}-800.jpg ${small.width}w, ${base}-1600.jpg ${large.width}w" sizes="${sizes}" width="${small.width}" height="${small.height}" alt="${escape(alt)}" loading="lazy" decoding="async" /></a>`;
}

const caption = (text?: string) => (text ? `\n            <figcaption>${inline(text)}</figcaption>` : "");

/** Width a portrait photo shows at when alone or in a pair (capped by CSS). */
const PORTRAIT_SIZES = "(max-width: 560px) 92vw, 360px";
/** Width of the photo column in the trip panel. */
const ROW_WIDTH = 720;

/** One block of a trip: a stop heading, a row of photos, a pair or a video. */
function block(root: string, trip: Trip, b: Block, at: string): string {
  const load = (ref: PhotoRef, i: number) => photo(root, ref.file, `${trip.source} → ${at}.photos[${i}]`);
  switch (b.type) {
    case "stop":
      return `<h3 class="trip-stop">${inline(b.title)}</h3>`;

    case "photos": {
      // Photos in a row share its width by aspect ratio, so they end up the
      // same height (CSS: flex-grow = --ar). A lone portrait photo is capped.
      const photos = b.photos.map(load);
      const lonePortrait = photos.length === 1 && photos[0].portrait;
      const total = photos.reduce((sum, p) => sum + p.ratio, 0);
      const shots = photos.map((p, i) => {
        const share = p.ratio / total;
        const sizes = lonePortrait
          ? PORTRAIT_SIZES
          : `(max-width: 760px) ${Math.round(share * 100)}vw, ${Math.round(ROW_WIDTH * share)}px`;
        return shot(p, b.photos[i].alt, sizes);
      });
      return `<figure class="photos${lonePortrait ? " photos--portrait" : ""}">
            <div class="photo-row">
              ${shots.join("\n              ")}
            </div>${caption(b.caption)}
          </figure>`;
    }

    case "pair": {
      // Two photos side by side, each with its own caption.
      const figures = b.photos.map(
        (ref, i) => `<figure class="photos photos--portrait">
              <div class="photo-row">
                ${shot(load(ref, i), ref.alt, PORTRAIT_SIZES)}
              </div>${caption(ref.caption)}
            </figure>`,
      );
      return `<div class="photo-pair">
            ${figures.join("\n            ")}
          </div>`;
    }

    case "video":
      // YouTube's privacy-enhanced mode, loaded only when needed.
      return `<figure class="video">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${escape(b.youtube)}"
              title="${escape(b.title)}"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            ></iframe>${caption(b.caption)}
          </figure>`;
  }
}

/* ------------------------------------------------------------------
   Home
   ------------------------------------------------------------------ */
export function homeMain(root: string, home: Home, trips: Trip[]): string {
  const { hero, about, projects, adventures } = home;
  const heading = `${hero.greeting} ${hero.name} ${hero.greetingEnd}`;

  const skills = about.skills
    .map((s) => `<h3>${escape(s.title)}</h3>
            <ul>
              ${s.items.map((i) => `<li>${escape(i)}</li>`).join("\n              ")}
            </ul>`)
    .join("\n            ");

  const groups = projects.groups
    .map((g) => {
      const items = g.items
        .map((p) => {
          const parts = [`<h4>${escape(p.name)}</h4>`, `<p>${inline(p.description)}</p>`];
          if (p.note) parts.push(`<p class="note">${inline(p.note)}</p>`);
          if (p.tech) parts.push(`<p class="tech">${escape(p.tech)}</p>`);
          if (p.links.length) {
            const links = p.links
              .map((l) => `<li><a href="${escape(l.href)}">${l.icon ? icons[l.icon] : ""}${escape(l.label)}</a></li>`)
              .join("\n                ");
            parts.push(`<ul class="project-links">
                ${links}
              </ul>`);
          }
          return `<li class="project">
              ${parts.join("\n              ")}
            </li>`;
        })
        .join("\n            ");
      return `<div class="project-group${g.done ? " project-group--done" : ""}">
          <h3>${escape(g.title)}</h3>
          <ul class="projects">
            ${items}
          </ul>
        </div>`;
    })
    .join("\n\n        ");

  // The newest trips, as cards linking to their panel on /adventures/.
  const cards = trips
    .slice(0, adventures.cards)
    .map((t) => {
      const p = photo(root, t.card.photo.file, `${t.source} → card.photo`);
      const img = `<img src="${p.base}-800.jpg" srcset="${p.base}-800.jpg ${p.small.width}w, ${p.base}-1600.jpg ${p.large.width}w" sizes="(max-width: 800px) 92vw, 320px" width="${p.small.width}" height="${p.small.height}" alt="${escape(t.card.photo.alt)}" loading="lazy" decoding="async" />`;
      return `<li>
            <a class="trip" href="/adventures/#${t.id}">
              <span class="trip-photo frame">${img}</span>
              <h3>${inline(t.card.title)}</h3>
              <time class="note-label" datetime="${t.date}">${monthYear(t.date)}</time>
              <p>${inline(t.card.summary)}</p>
            </a>
          </li>`;
    })
    .join("\n          ");

  const allLink = projects.allLink
    ? `\n          <a href="${escape(projects.allLink.href)}">${escape(projects.allLink.label)}</a>`
    : "";

  return `<main id="main">
      <!-- Hero: the name is typed in by src/main.ts; the full text is in the
           HTML (and aria-label) for screen readers and no-JS visitors. -->
      <section class="intro" aria-label="Introduction">
        ${robotFigure(hero.robotLabel, hero.robotCaption, "robot-frame")}
        <div class="intro-text">
          <h1 class="intro-title" aria-label="${escape(heading)}">${escape(hero.greeting)} <span class="intro-name" aria-hidden="true">${escape(hero.name)}</span> ${escape(hero.greetingEnd)}<span class="cursor" aria-hidden="true">|</span></h1>
          <p class="intro-tagline">${escape(hero.tagline)}</p>
          <p class="intro-desc">${inline(hero.intro)}</p>
        </div>
      </section>

      <section class="section" id="about" aria-labelledby="about-title">
        <h2 class="section-title" id="about-title"><span><span class="slash">/</span>${escape(about.title)}</span></h2>
        <div class="about">
          <div class="about-text">
            ${about.paragraphs.map((p) => `<p>${inline(p)}</p>`).join("\n            ")}
          </div>
          <div class="skills">
            ${skills}
          </div>
        </div>
      </section>

      <section class="section" id="projects" aria-labelledby="projects-title">
        <div class="section-head">
          <h2 class="section-title" id="projects-title"><span><span class="slash">/</span>${escape(projects.title)}</span></h2>${allLink}
        </div>

        ${groups}
      </section>

      <section class="section" id="adventures" aria-labelledby="adventures-title">
        <h2 class="section-title" id="adventures-title"><span><span class="slash">/</span>${escape(adventures.title)}</span></h2>
        <p class="trips-intro">${inline(adventures.intro)}</p>
        <ol class="trips">
          ${cards}
        </ol>
        <p class="trips-more"><a href="/adventures/">${escape(adventures.moreLink)}</a></p>
      </section>
    </main>`;
}

/* ------------------------------------------------------------------
   Adventures
   ------------------------------------------------------------------ */
export function adventuresMain(root: string, page: AdventuresPage, trips: Trip[]): string {
  const total = pad2(trips.length);

  // The folded list: titles only. src/adventures.ts opens each as a panel.
  const list = trips
    .map((t, i) => `<li>
          <a class="trip-link" href="#${t.id}" aria-controls="${t.id}">
            <span class="trip-num note-label">${pad2(i + 1)}</span>
            <span class="trip-name">${inline(t.title)}</span>
            <time class="trip-date note-label" datetime="${t.date}">${monthYear(t.date)}</time>
          </a>
        </li>`)
    .join("\n        ");

  // One <article> per trip: the panel, with its back bar and content.
  const articles = trips
    .map((t, i) => {
      const blocks = t.content.map((b, j) => block(root, t, b, `content[${j}]`)).join("\n          ");
      return `<article class="trip-log" id="${t.id}" aria-labelledby="${t.id}-title" tabindex="-1">
        <div class="trip-log-bar">
          <button class="trip-back" type="button">${icons.back}<span>All adventures</span></button>
          <span class="note-label">sheet ${pad2(i + 1)} / ${total}</span>
        </div>
        <div class="trip-log-inner">
          <header class="trip-log-head">
            <h2 id="${t.id}-title">${inline(t.title)}</h2>
            <time class="note-label" datetime="${t.date}">trip ${pad2(i + 1)} · ${monthYear(t.date)}</time>
            <p>${inline(t.intro)}</p>
          </header>
          ${blocks}
        </div>
      </article>`;
    })
    .join("\n\n      ");

  return `<main id="main" class="adventures">
      <header class="adventures-head ruled" data-label="§ ${escape(page.label)} · ${total} trips">
        <h1 class="section-title"><span class="slash">/</span>${escape(page.title)}</h1>
        <p>${inline(page.intro)}</p>
      </header>

      <ol class="trip-list">
        ${list}
      </ol>

      <!-- Blurs the page behind an open trip. Clicking it closes the trip. -->
      <div class="trip-backdrop" aria-hidden="true"></div>

      ${articles}
    </main>`;
}

/* ------------------------------------------------------------------
   404
   ------------------------------------------------------------------ */
export function notFoundMain(page: NotFound): string {
  return `<main id="main" class="not-found">
      ${robotFigure(page.robotLabel, page.robotCaption)}
      <h1>${escape(page.title)}</h1>
      <p>${inline(page.text)}</p>
      <a class="button" href="${escape(page.button.href)}">${escape(page.button.label)}</a>
    </main>`;
}
