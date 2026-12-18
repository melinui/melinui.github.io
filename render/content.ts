// Loads the JSON files in content/ and checks them.
//
// Every field is checked when it is read, so a typo or a missing field stops
// the build (or shows in the dev server) with a message naming the file and
// the field, instead of producing a page with a hole in it.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

/** A mistake in a content file. `where` is like `content/home.json → about.title`. */
export class ContentError extends Error {
  constructor(where: string, problem: string) {
    super(`${where}: ${problem}`);
    this.name = "ContentError";
  }
}

/* ------------------------------------------------------------------
   Shapes of the content files (see docs/editing-content.md)
   ------------------------------------------------------------------ */
export interface Link {
  label: string;
  href: string;
}

export interface PageMeta {
  title: string;
  description: string;
}

export interface Site {
  name: string;
  email: string;
  github: string;
  nav: Link[];
  footer: {
    builtByLabel: string;
    contactLabel: string;
    sheetLabel: string;
    revisionLabel: string;
    revision: string;
  };
}

export interface Project {
  name: string;
  description: string;
  note?: string;
  tech?: string;
  links: (Link & { icon?: "github" })[];
}

export interface Home {
  meta: PageMeta;
  sheet: string;
  hero: {
    greeting: string;
    name: string;
    greetingEnd: string;
    tagline: string;
    intro: string;
    robotLabel: string;
    robotCaption: string;
  };
  about: { title: string; paragraphs: string[]; skills: { title: string; items: string[] }[] };
  projects: {
    title: string;
    allLink?: Link;
    groups: { title: string; done: boolean; items: Project[] }[];
  };
  adventures: { title: string; intro: string; cards: number; moreLink: string };
}

export interface NotFound {
  meta: PageMeta;
  sheet: string;
  robotLabel: string;
  robotCaption: string;
  title: string;
  text: string;
  button: Link;
}

export interface AdventuresPage {
  meta: PageMeta;
  sheet: string;
  label: string;
  title: string;
  intro: string;
}

export interface PhotoRef {
  file: string;
  alt: string;
}

/** One piece of a trip, in the order it appears. */
export type Block =
  | { type: "stop"; title: string }
  | { type: "photos"; photos: PhotoRef[]; caption?: string }
  | { type: "pair"; photos: (PhotoRef & { caption?: string })[] }
  | { type: "video"; youtube: string; title: string; caption?: string };

export interface Trip {
  /** From the file name: trips/spain.json -> "spain" (its address: /adventures/#spain). */
  id: string;
  /** Where it came from, for error messages. */
  source: string;
  title: string;
  date: string; // "2024-07"
  intro: string;
  card: { title: string; summary: string; photo: PhotoRef };
  content: Block[];
}

/* ------------------------------------------------------------------
   Checked reading. `at` is the path to the value, for error messages.
   ------------------------------------------------------------------ */
type Json = unknown;

class Reader {
  // A plain field, not a `constructor(readonly file)` shorthand: Node's
  // built-in TypeScript support (Vite's upcoming native config loader)
  // can only strip types, not rewrite that shorthand.
  readonly file: string;
  constructor(file: string) {
    this.file = file;
  }

  fail(at: string, problem: string): never {
    throw new ContentError(at ? `${this.file} → ${at}` : this.file, problem);
  }

  obj(v: Json, at: string): Record<string, Json> {
    if (typeof v !== "object" || v === null || Array.isArray(v)) this.fail(at, "should be an object { … }");
    return v as Record<string, Json>;
  }

  str(o: Record<string, Json>, key: string, at: string): string {
    const v = o[key];
    if (typeof v !== "string" || v.trim() === "") this.fail(join2(at, key), "should be a non-empty text \"…\"");
    return v;
  }

  /**
   * Rejects fields that aren't allowed here, so a misspelt name
   * ("captoin") is reported instead of silently ignored.
   */
  only(o: Record<string, Json>, allowed: string[], at: string): void {
    for (const key of Object.keys(o)) {
      if (!allowed.includes(key)) {
        this.fail(join2(at, key), `unknown field. Allowed here: ${allowed.map((k) => `"${k}"`).join(", ")}`);
      }
    }
  }

  /** A list item that must be text. */
  text(v: Json, at: string): string {
    if (typeof v !== "string" || v.trim() === "") this.fail(at, "should be a non-empty text \"…\"");
    return v;
  }

  optStr(o: Record<string, Json>, key: string, at: string): string | undefined {
    return o[key] === undefined ? undefined : this.str(o, key, at);
  }

  bool(o: Record<string, Json>, key: string, at: string): boolean {
    if (typeof o[key] !== "boolean") this.fail(join2(at, key), "should be true or false");
    return o[key] as boolean;
  }

  int(o: Record<string, Json>, key: string, at: string): number {
    const v = o[key];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0) this.fail(join2(at, key), "should be a whole number");
    return v;
  }

  list<T>(o: Record<string, Json>, key: string, at: string, each: (v: Json, at: string) => T, optional = false): T[] {
    const v = o[key];
    if (v === undefined && optional) return [];
    if (!Array.isArray(v)) this.fail(join2(at, key), "should be a list [ … ]");
    return v.map((item, i) => each(item, `${join2(at, key)}[${i}]`));
  }

  link(v: Json, at: string): Link {
    const o = this.obj(v, at);
    return { label: this.str(o, "label", at), href: this.str(o, "href", at) };
  }

  meta(o: Record<string, Json>): PageMeta {
    const m = this.obj(o.meta, "meta");
    return { title: this.str(m, "title", "meta"), description: this.str(m, "description", "meta") };
  }

  photoRef(v: Json, at: string, allowed = ["file", "alt"]): PhotoRef {
    const o = this.obj(v, at);
    this.only(o, allowed, at);
    return { file: this.str(o, "file", at), alt: this.str(o, "alt", at) };
  }
}

const join2 = (at: string, key: string) => (at ? `${at}.${key}` : key);

/** Reads and parses one JSON file; `name` is relative to content/. */
function readJson(root: string, name: string): { r: Reader; data: Record<string, Json> } {
  const file = `content/${name}`;
  const r = new Reader(file);
  const path = join(root, file);
  if (!existsSync(path)) r.fail("", "file is missing");
  let data: Json;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    // JSON.parse says what and where ("Unexpected token } in JSON at position 512").
    r.fail("", `not valid JSON. ${(e as Error).message}. Look for a missing or extra comma or quote.`);
  }
  return { r, data: r.obj(data, "") };
}

/* ------------------------------------------------------------------
   Loaders, one per file
   ------------------------------------------------------------------ */
export function loadSite(root: string): Site {
  const { r, data } = readJson(root, "site.json");
  const f = r.obj(data.footer, "footer");
  return {
    name: r.str(data, "name", ""),
    email: r.str(data, "email", ""),
    github: r.str(data, "github", ""),
    nav: r.list(data, "nav", "", (v, at) => r.link(v, at)),
    footer: {
      builtByLabel: r.str(f, "builtByLabel", "footer"),
      contactLabel: r.str(f, "contactLabel", "footer"),
      sheetLabel: r.str(f, "sheetLabel", "footer"),
      revisionLabel: r.str(f, "revisionLabel", "footer"),
      revision: r.str(f, "revision", "footer"),
    },
  };
}

export function loadHome(root: string): Home {
  const { r, data } = readJson(root, "home.json");
  const h = r.obj(data.hero, "hero");
  const a = r.obj(data.about, "about");
  const p = r.obj(data.projects, "projects");
  const adv = r.obj(data.adventures, "adventures");
  return {
    meta: r.meta(data),
    sheet: r.str(data, "sheet", ""),
    hero: {
      greeting: r.str(h, "greeting", "hero"),
      name: r.str(h, "name", "hero"),
      greetingEnd: r.str(h, "greetingEnd", "hero"),
      tagline: r.str(h, "tagline", "hero"),
      intro: r.str(h, "intro", "hero"),
      robotLabel: r.str(h, "robotLabel", "hero"),
      robotCaption: r.str(h, "robotCaption", "hero"),
    },
    about: {
      title: r.str(a, "title", "about"),
      paragraphs: r.list(a, "paragraphs", "about", (v, at) => r.text(v, at)),
      skills: r.list(a, "skills", "about", (v, at) => {
        const s = r.obj(v, at);
        return {
          title: r.str(s, "title", at),
          items: r.list(s, "items", at, (item, at2) => r.text(item, at2)),
        };
      }),
    },
    projects: {
      title: r.str(p, "title", "projects"),
      allLink: p.allLink === undefined ? undefined : r.link(p.allLink, "projects.allLink"),
      groups: r.list(p, "groups", "projects", (v, at) => {
        const g = r.obj(v, at);
        return {
          title: r.str(g, "title", at),
          done: r.bool(g, "done", at),
          items: r.list(g, "items", at, (pv, pat) => {
            const o = r.obj(pv, pat);
            return {
              name: r.str(o, "name", pat),
              description: r.str(o, "description", pat),
              note: r.optStr(o, "note", pat),
              tech: r.optStr(o, "tech", pat),
              links: r.list(o, "links", pat, (lv, lat) => {
                const l = r.obj(lv, lat);
                const icon = r.optStr(l, "icon", lat);
                if (icon !== undefined && icon !== "github") r.fail(`${lat}.icon`, 'can only be "github" (or left out)');
                return { ...r.link(lv, lat), icon: icon as "github" | undefined };
              }, true),
            };
          }),
        };
      }),
    },
    adventures: {
      title: r.str(adv, "title", "adventures"),
      intro: r.str(adv, "intro", "adventures"),
      cards: r.int(adv, "cards", "adventures"),
      moreLink: r.str(adv, "moreLink", "adventures"),
    },
  };
}

export function loadNotFound(root: string): NotFound {
  const { r, data } = readJson(root, "not-found.json");
  return {
    meta: r.meta(data),
    sheet: r.str(data, "sheet", ""),
    robotLabel: r.str(data, "robotLabel", ""),
    robotCaption: r.str(data, "robotCaption", ""),
    title: r.str(data, "title", ""),
    text: r.str(data, "text", ""),
    button: r.link(data.button, "button"),
  };
}

export function loadAdventuresPage(root: string): AdventuresPage {
  const { r, data } = readJson(root, "adventures/page.json");
  return {
    meta: r.meta(data),
    sheet: r.str(data, "sheet", ""),
    label: r.str(data, "label", ""),
    title: r.str(data, "title", ""),
    intro: r.str(data, "intro", ""),
  };
}

/** One block of a trip's content, checked by its "type". */
function readBlock(r: Reader, v: Json, at: string): Block {
  const o = r.obj(v, at);
  switch (o.type) {
    case "stop":
      r.only(o, ["type", "title"], at);
      return { type: "stop", title: r.str(o, "title", at) };
    case "photos": {
      r.only(o, ["type", "photos", "caption"], at);
      const photos = r.list(o, "photos", at, (pv, pat) => r.photoRef(pv, pat));
      if (photos.length < 1 || photos.length > 3) r.fail(`${at}.photos`, "should have 1 to 3 photos");
      return { type: "photos", photos, caption: r.optStr(o, "caption", at) };
    }
    case "pair": {
      r.only(o, ["type", "photos"], at);
      const photos = r.list(o, "photos", at, (pv, pat) => ({
        ...r.photoRef(pv, pat, ["file", "alt", "caption"]),
        caption: r.optStr(r.obj(pv, pat), "caption", pat),
      }));
      if (photos.length !== 2) r.fail(`${at}.photos`, "a pair should have exactly 2 photos");
      return { type: "pair", photos };
    }
    case "video": {
      r.only(o, ["type", "youtube", "title", "caption"], at);
      const youtube = r.str(o, "youtube", at);
      if (!/^[\w-]{6,20}$/.test(youtube)) {
        r.fail(`${at}.youtube`, 'should be the video\'s id only, e.g. "eQWOe6c6hn0" from youtube.com/watch?v=eQWOe6c6hn0');
      }
      return { type: "video", youtube, title: r.str(o, "title", at), caption: r.optStr(o, "caption", at) };
    }
    default:
      return r.fail(`${at}.type`, 'should be "stop", "photos", "pair" or "video"');
  }
}

/**
 * All trips in content/adventures/trips/, newest first.
 * Each file is one trip; its name (without .json) is the trip's id.
 */
export function loadTrips(root: string): Trip[] {
  const dir = join(root, "content", "adventures", "trips");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  const trips = files.map((f) => {
    const id = basename(f, ".json");
    const { r, data } = readJson(root, `adventures/trips/${f}`);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
      r.fail("", "the file name becomes the trip's web address, so use only lowercase letters, digits and dashes (e.g. crete-2025.json)");
    }
    r.only(data, ["$schema", "title", "date", "intro", "card", "content"], "");
    const date = r.str(data, "date", "");
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date)) r.fail("date", 'should be year-month, e.g. "2024-08"');
    const title = r.str(data, "title", "");
    const c = r.obj(data.card, "card");
    r.only(c, ["title", "summary", "photo"], "card");
    const content = r.list(data, "content", "", (v, at) => readBlock(r, v, at));
    if (!content.length) r.fail("content", "should list at least one block");
    return {
      id,
      source: r.file,
      title,
      date,
      intro: r.str(data, "intro", ""),
      card: {
        title: r.optStr(c, "title", "card") ?? title,
        summary: r.str(c, "summary", "card"),
        photo: r.photoRef(c.photo, "card.photo"),
      },
      content,
    };
  });
  // Newest first; same month: by id, so the order never depends on the file system.
  return trips.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}
