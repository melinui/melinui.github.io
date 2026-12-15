import { defineConfig } from "vite";
import { resolve } from "node:path";

// melinui.github.io is a GitHub Pages *user* site, served from the domain
// root, so base stays "/". Every HTML page must be listed as an input.
export default defineConfig({
  base: "/",
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        adventures: resolve(import.meta.dirname, "adventures/index.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
      },
    },
  },
});
