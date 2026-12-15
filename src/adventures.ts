// Entry point for the adventures page (adventures/index.html).
import "./styles/main.css";
import "./styles/adventures.css";
import { setupNav } from "./site";

setupNav();

// Lightbox: every photo is a link to its large version, so the page works
// without JS. With JS, clicking opens it in a <dialog> instead, and the
// arrow keys move through all photos on the page.
const shots = Array.from(document.querySelectorAll<HTMLAnchorElement>("a.shot"));
const dialog = document.querySelector<HTMLDialogElement>("dialog.lightbox");

if (dialog && shots.length) {
  // The dialog's parts, defined once in adventures/index.html.
  const img = dialog.querySelector("img")!;
  const caption = dialog.querySelector("p")!;
  const counter = dialog.querySelector<HTMLElement>(".lightbox-count")!;
  let current = 0;

  /** Shows photo `index` (wraps around at both ends) in the open dialog. */
  const show = (index: number) => {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    const thumb = shot.querySelector("img")!;
    img.src = shot.href; // the link points at the 1600px version
    img.alt = thumb.alt;
    // Real size from data-w/data-h, so the browser can lay it out before it loads.
    img.width = Number(shot.dataset.w) || thumb.width;
    img.height = Number(shot.dataset.h) || thumb.height;
    const figCaption = shot.closest("figure")?.querySelector("figcaption");
    caption.textContent = figCaption?.textContent?.trim() ?? "";
    counter.textContent = `${current + 1} of ${shots.length}`;
  };

  shots.forEach((shot, i) =>
    shot.addEventListener("click", (e) => {
      e.preventDefault();
      show(i);
      dialog.showModal();
    }),
  );
  dialog.querySelector(".lightbox-prev")!.addEventListener("click", () => show(current - 1));
  dialog.querySelector(".lightbox-next")!.addEventListener("click", () => show(current + 1));
  dialog.querySelector(".lightbox-close")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  // A click on the backdrop (the dialog element itself) closes it.
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  // Escape closes a <dialog> natively. Either way, return focus to the photo.
  dialog.addEventListener("close", () => shots[current].focus());
}
