// Pieces shared by every page: icons, the nav, the footer and the framed
// robot. Written once here, so the nav and footer are no longer copied
// into each HTML file.
import type { Site } from "./content.ts";
import { escape } from "./markup.ts";

export const icons = {
  /** Envelope, drawn for this site (stroke icon). */
  mail: '<svg class="icon icon--stroke" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
  /** GitHub mark, from GitHub's Octicons (MIT licence). */
  github: '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>',
  /** Left arrow for the trip panel's back button (stroke icon). */
  back: '<svg class="icon icon--stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
};

/** <title> and description, from the page's content file. */
export function meta(m: { title: string; description: string }): string {
  return `<title>${escape(m.title)}</title>
    <meta name="description" content="${escape(m.description)}" />`;
}

/**
 * Skip link + the corner nav (styles: main.css → Navigation).
 * `current` is the href of the page being shown; its link gets aria-current.
 */
export function header(site: Site, current: string): string {
  const links = site.nav
    .map((l) => {
      const cur = l.href === current ? ' aria-current="page"' : "";
      return `<li><a href="${escape(l.href)}"${cur}>${escape(l.label)}</a></li>`;
    })
    .join("\n          ");
  return `<a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <nav class="nav" aria-label="Main">
        <ul class="nav-social">
          <li><a href="mailto:${escape(site.email)}" aria-label="Email me">${icons.mail}</a></li>
          <li><a href="${escape(site.github)}" aria-label="My GitHub profile">${icons.github}</a></li>
        </ul>
        <a class="brand" href="/">${escape(site.name)}</a>
        <ul class="nav-links">
          ${links}
        </ul>
      </nav>
    </header>`;
}

/** The footer's drawing "title block" (styles: main.css → Footer). */
export function footer(site: Site, sheet: string): string {
  const f = site.footer;
  return `<footer class="site-footer">
      <dl class="title-block">
        <div><dt>${escape(f.builtByLabel)}</dt><dd>${escape(site.name)}</dd></div>
        <div><dt>${escape(f.contactLabel)}</dt><dd><a href="mailto:${escape(site.email)}">${icons.mail}Email</a><a href="${escape(site.github)}">${icons.github}GitHub</a></dd></div>
        <div><dt>${escape(f.sheetLabel)}</dt><dd>${escape(sheet)}</dd></div>
        <div><dt>${escape(f.revisionLabel)}</dt><dd>${escape(f.revision)}</dd></div>
      </dl>
    </footer>`;
}

/**
 * The robot canvas in a drawing frame with a dimension-line caption
 * (src/robot.ts draws it; robot.svg is the no-JS fallback).
 */
export function robotFigure(label: string, caption: string, extraClass = ""): string {
  return `<figure class="frame${extraClass ? ` ${extraClass}` : ""}">
          <canvas class="robot" role="img" aria-label="${escape(label)}"></canvas>
          <noscript><img class="robot" src="/robot.svg" alt="A small robot waving" /></noscript>
          <figcaption class="dimension note-label" aria-hidden="true">${escape(caption)}</figcaption>
        </figure>`;
}
