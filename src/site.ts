// Behaviour shared by pages: the ASCII robot. (The nav is plain HTML and
// CSS since the redesign, so it needs no script.)
// Each page's entry file (main.ts, notfound.ts) calls what it needs.
import { mountRobot } from "./robot";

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
