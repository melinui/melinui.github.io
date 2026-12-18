// Build-time rendering: fills each HTML page with its content from content/.
//
// The HTML files (index.html, adventures/index.html, 404.html) are page
// skeletons: the <head> (fonts, styles, scripts) and these markers:
//
//   <!-- content:meta -->     <title> and description
//   <!-- content:header -->   skip link + corner nav       (render/partials.ts)
//   <!-- content:main -->     the page itself               (render/pages.ts)
//   <!-- content:footer -->   footer title block           (render/partials.ts)
//
// vite.config.ts calls renderPage() for every page, in `npm run dev` (on each
// request, so edits to content/ show on reload) and in `npm run build`. The
// output is plain static HTML: no JSON is loaded in the browser.
import { relative } from "node:path";
import { loadAdventuresPage, loadHome, loadNotFound, loadSite, loadTrips } from "./content.ts";
import { adventuresMain, homeMain, notFoundMain } from "./pages.ts";
import { footer, header, meta } from "./partials.ts";

export { ContentError } from "./content.ts";

interface Parts {
  meta: string;
  header: string;
  main: string;
  footer: string;
}

/** Builds the four parts for one page, named by its path from the project root. */
function partsFor(root: string, page: string): Parts {
  const site = loadSite(root);
  switch (page) {
    case "index.html": {
      const home = loadHome(root);
      return {
        meta: meta(home.meta),
        header: header(site, "/"),
        main: homeMain(root, home, loadTrips(root)),
        footer: footer(site, home.sheet),
      };
    }
    case "adventures/index.html": {
      const adv = loadAdventuresPage(root);
      return {
        meta: meta(adv.meta),
        header: header(site, "/adventures/"),
        main: adventuresMain(root, adv, loadTrips(root)),
        footer: footer(site, adv.sheet),
      };
    }
    case "404.html": {
      const nf = loadNotFound(root);
      return {
        meta: meta(nf.meta),
        header: header(site, ""),
        main: notFoundMain(nf),
        footer: footer(site, nf.sheet),
      };
    }
    default:
      throw new Error(`render: no content is defined for ${page}. Add it to partsFor() in render/index.ts.`);
  }
}

/**
 * Replaces the content markers in `html` (the page at absolute path
 * `file`). Every marker must be present exactly once, so a page can't
 * silently lose its nav or footer.
 */
export function renderPage(html: string, file: string, root: string): string {
  const page = relative(root, file).replace(/\\/g, "/");
  const parts = partsFor(root, page);
  let out = html;
  for (const [name, value] of Object.entries(parts)) {
    const marker = `<!-- content:${name} -->`;
    const count = out.split(marker).length - 1;
    if (count !== 1) throw new Error(`render: ${page} should contain ${marker} exactly once (found ${count}).`);
    // A function, so "$" in content is never read as a replacement pattern.
    out = out.replace(marker, () => value);
  }
  return out;
}
