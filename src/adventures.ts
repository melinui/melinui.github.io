// Entry point for the adventures page (adventures/index.html).
// Its CSS is linked in the HTML <head>, so it loads before the first paint.

const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ------------------------------------------------------------------
   Trip panels ("folded" list)

   The page lists only trip titles. Opening one blurs the page and unfolds
   its <article class="trip-log"> as a panel to the right of the title
   (styles and timing in adventures.css).

   The address is the source of truth: /adventures/#spain means "Spain is
   open". Clicking a title pushes #spain onto the history, so the browser's
   Back button closes it again, and home page links like /adventures/#spain
   open it on arrival. `route()` reads the address and makes the page match.

   It closes on: the back arrow, a click on the blurred page (backdrop) or
   on the open title, Escape, or the browser's Back button.
   ------------------------------------------------------------------ */
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("a.trip-link"));
const panels = new Map(
  Array.from(document.querySelectorAll<HTMLElement>("article.trip-log")).map((a) => [a.id, a]),
);
const backdrop = document.querySelector<HTMLElement>(".trip-backdrop");
const lightbox = document.querySelector<HTMLDialogElement>("dialog.lightbox");

/** How long the fold-away transition takes, so the panel is hidden after it. */
const closeDuration = () => (reducedMotion.matches ? 160 : 320);

let openPanel: HTMLElement | null = null;

/** The title link for a panel, and the list row it sits in. */
const linkFor = (panel: HTMLElement) => links.find((l) => l.hash === `#${panel.id}`);
const rowFor = (panel: HTMLElement) => linkFor(panel)?.closest("li") ?? null;

/**
 * While a trip is open, everything except its title row and its panel is
 * made inert: not clickable, not focusable, skipped by screen readers.
 * The panel behaves like a modal dialog.
 */
function setBackgroundInert(inert: boolean, activeRow: Element | null): void {
  const outside = [
    document.querySelector(".skip-link"),
    document.querySelector(".site-header"),
    document.querySelector(".adventures-head"),
    document.querySelector(".site-footer"),
    ...document.querySelectorAll(".trip-list > li"),
  ];
  for (const el of outside) {
    if (el instanceof HTMLElement) el.inert = inert && el !== activeRow;
  }
}

/** Shows `panel` folded, then unfolds it on the next frame. */
function open(panel: HTMLElement): void {
  if (openPanel === panel) return;
  if (openPanel) close({ instant: true }); // e.g. history jumped from one trip to another
  openPanel = panel;

  const row = rowFor(panel);
  root.classList.add("trip-open", "trip-blur");
  row?.classList.add("is-active");
  backdrop?.classList.add("is-shown");
  panel.classList.add("is-shown");
  panel.scrollTop = 0;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  linkFor(panel)?.setAttribute("aria-expanded", "true");
  setBackgroundInert(true, row);

  // Reading a layout value makes the browser apply the folded state first,
  // so adding .is-open next starts the transition instead of skipping it.
  void panel.offsetWidth;
  row?.classList.add("is-open");
  backdrop?.classList.add("is-open");
  panel.classList.add("is-open");

  // Focus the panel itself: screen readers announce its title, and the
  // arrow keys / Page Down scroll it.
  panel.focus({ preventScroll: true });
}

/** Folds the open panel away, then hides it. Focus goes back to its title. */
function close({ instant = false } = {}): void {
  const panel = openPanel;
  if (!panel) return;
  openPanel = null;

  const row = rowFor(panel);
  const link = linkFor(panel);
  row?.classList.remove("is-open");
  root.classList.remove("trip-blur");
  backdrop?.classList.remove("is-open");
  panel.classList.remove("is-open");
  link?.setAttribute("aria-expanded", "false");
  setBackgroundInert(false, null);

  const hide = () => {
    // If the same panel was reopened during the fold, leave it alone.
    if (openPanel === panel) return;
    panel.classList.remove("is-shown");
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
    row?.classList.remove("is-active");
    if (!openPanel) {
      backdrop?.classList.remove("is-shown");
      root.classList.remove("trip-open");
    }
  };
  if (instant) hide();
  else window.setTimeout(hide, closeDuration());

  link?.focus({ preventScroll: true });
}

/** Opens the trip named in the address (#id), or closes if there is none. */
function route(): void {
  const panel = panels.get(decodeURIComponent(location.hash.slice(1)));
  if (panel) open(panel);
  else close();
}

/**
 * Asks to close. If we added the history entry (by clicking a title), go
 * back, so Back/Forward stay in step; the popstate event then calls route().
 * If the page was loaded with the hash (e.g. from the home page), there is
 * nothing of ours to go back to, so just drop the hash.
 */
function requestClose(): void {
  if (history.state?.trip) {
    history.back();
  } else {
    history.replaceState(null, "", location.pathname + location.search);
    route();
  }
}

if (backdrop && panels.size) {
  links.forEach((link) => {
    link.setAttribute("aria-expanded", "false");
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const id = link.hash.slice(1);
      // The open title stays clickable above the blur: clicking it closes.
      if (openPanel?.id === id) {
        requestClose();
        return;
      }
      history.pushState({ trip: id }, "", `#${id}`);
      route();
    });
  });

  backdrop.addEventListener("click", requestClose);
  document.querySelectorAll(".trip-back").forEach((b) => b.addEventListener("click", requestClose));

  document.addEventListener("keydown", (e) => {
    // Escape inside the photo viewer only closes the viewer.
    if (e.key === "Escape" && openPanel && !lightbox?.open) {
      e.preventDefault();
      requestClose();
    }
  });

  // Back / Forward buttons, and edits to the hash in the address bar.
  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);
  route();
}

/* ------------------------------------------------------------------
   Lightbox

   Every photo is a link to its large version, so the page works without
   JS. With JS, clicking opens it in a <dialog> instead. The arrow keys and
   buttons move through the photos of the same trip.
   ------------------------------------------------------------------ */
if (lightbox) {
  // The dialog's parts, defined once in adventures/index.html.
  const img = lightbox.querySelector("img")!;
  const caption = lightbox.querySelector("p")!;
  const counter = lightbox.querySelector<HTMLElement>(".lightbox-count")!;
  let group: HTMLAnchorElement[] = [];
  let current = 0;

  /** Shows photo `index` of the current trip (wraps around at both ends). */
  const show = (index: number) => {
    current = (index + group.length) % group.length;
    const shot = group[current];
    const thumb = shot.querySelector("img")!;
    img.src = shot.href; // the link points at the 1600px version
    img.alt = thumb.alt;
    // Real size from data-w/data-h, so the browser can lay it out before it loads.
    img.width = Number(shot.dataset.w) || thumb.width;
    img.height = Number(shot.dataset.h) || thumb.height;
    const figCaption = shot.closest("figure")?.querySelector("figcaption");
    caption.textContent = figCaption?.textContent?.trim() ?? "";
    counter.textContent = `${current + 1} of ${group.length}`;
  };

  document.querySelectorAll<HTMLAnchorElement>("a.shot").forEach((shot) =>
    shot.addEventListener("click", (e) => {
      e.preventDefault();
      const trip = shot.closest(".trip-log") ?? document;
      group = Array.from(trip.querySelectorAll<HTMLAnchorElement>("a.shot"));
      show(group.indexOf(shot));
      lightbox.showModal();
    }),
  );
  lightbox.querySelector(".lightbox-prev")!.addEventListener("click", () => show(current - 1));
  lightbox.querySelector(".lightbox-next")!.addEventListener("click", () => show(current + 1));
  lightbox.querySelector(".lightbox-close")!.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  // A click on the backdrop (the dialog element itself) closes it.
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  // Escape closes a <dialog> natively. Either way, return focus to the photo.
  lightbox.addEventListener("close", () => group[current]?.focus());
}
