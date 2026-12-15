// Behaviour shared by every page: the mobile menu and the ASCII robot.
// Each page's entry file (main.ts, adventures.ts, notfound.ts) calls what it needs.
import { mountRobot } from "./robot";

/**
 * Mobile menu. Below 800px the nav links collapse behind the burger button
 * (`.nav-toggle`); CSS shows the panel when <body> has the `menu-open` class.
 * The button's aria-expanded/aria-label are kept in sync for screen readers.
 * The menu closes on: clicking a link, Escape, or widening past the breakpoint.
 */
export function setupNav(): void {
  const toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () =>
    setOpen(toggle.getAttribute("aria-expanded") !== "true"),
  );
  // Clicking a link (e.g. "/#about") jumps there, so close the panel.
  menu.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  });
  // Escape closes and returns focus to the button that opened it.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  // On desktop widths the panel does not exist, so drop the open state.
  window.matchMedia("(min-width: 801px)").addEventListener("change", (e) => {
    if (e.matches) setOpen(false);
  });
}

/**
 * Mounts the ASCII robot on the page's `canvas.robot`, if it has one.
 * Colours come from the CSS custom properties in main.css, so the palette
 * is defined in one place. If the image fails to load, the canvas is hidden.
 */
export function setupRobot(): void {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas.robot");
  if (!canvas) return;
  const styles = getComputedStyle(document.documentElement);
  mountRobot(canvas, "/robot.svg", {
    light: styles.getPropertyValue("--neon-light").trim() || "#dd9cff",
    neon: styles.getPropertyValue("--neon").trim() || "#c45cff",
  }).catch(() => canvas.classList.add("robot--failed"));
}
