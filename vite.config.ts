import { defineConfig, type Plugin } from "vite";
import { relative, resolve } from "node:path";
import { renderPage } from "./render/index.ts";

const root = import.meta.dirname;

/**
 * Fills each HTML page with its content from content/*.json (see
 * render/index.ts). Runs before Vite's own HTML processing, in dev and build.
 * In dev, editing a content file or adding a photo reloads the browser.
 */
function siteContent(): Plugin {
  return {
    name: "site-content",
    transformIndexHtml: {
      order: "pre",
      handler: (html, ctx) => renderPage(html, ctx.filename, root),
    },
    configureServer(server) {
      const reload = (file: string) => {
        const rel = relative(root, file).replace(/\\/g, "/");
        if (rel.startsWith("content/") || rel.startsWith("public/img/")) {
          server.ws.send({ type: "full-reload" });
        }
      };
      server.watcher.on("change", reload);
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
    },
  };
}

// melinui.github.io is a GitHub Pages *user* site, served from the domain
// root, so base stays "/". Every HTML page must be listed as an input.
export default defineConfig({
  base: "/",
  plugins: [siteContent()],
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        adventures: resolve(root, "adventures/index.html"),
        notFound: resolve(root, "404.html"),
      },
    },
  },
});
