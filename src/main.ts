// Entry point for the home page (index.html). Its CSS is linked in the
// HTML <head> (not imported here), so it loads before the first paint.
import { setupRobot } from "./site";

setupRobot();

// Types the name in the hero once. The full text is already in the HTML,
// so without JS (or with reduced motion) it simply shows.
const name = document.querySelector<HTMLElement>(".intro-name");
if (name && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const text = name.textContent ?? "";
  name.textContent = "";
  let i = 0;
  const type = () => {
    name.textContent = text.slice(0, ++i);
    if (i < text.length) window.setTimeout(type, 110);
  };
  window.setTimeout(type, 450);
}
