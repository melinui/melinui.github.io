# Documentation

Documentation for **melinui.github.io**, the personal website of Melina Palampouiki.

| Document | What it covers |
| --- | --- |
| [Stack](stack.md) | The tools the site is built with, and the npm commands |
| [Project structure](project-structure.md) | Where every file lives and what it is for |
| [Components](components.md) | Each part of the pages (nav, hero, robot, projects, photo log, lightbox…) and how it works |
| [Design decisions](design-decisions.md) | Why the site looks and behaves the way it does |
| [Editing content](editing-content.md) | Where the content JSON files are, and how to change text, add a project, **add an adventures post** or photos |
| [Deployment and branches](deployment.md) | What each git branch holds and how to publish to GitHub Pages |

## Quick start

```bash
npm install       # once, after cloning
npm run dev       # open http://localhost:5173 (reloads as you edit)
npm run build     # type-check and build the site into dist/
npm run preview   # serve the built site at http://localhost:4173
```

## In one paragraph

The site is three static HTML pages (home, adventures, 404) styled with plain CSS and given a little
behaviour with TypeScript, bundled by Vite. There is no framework and no runtime dependency. The home
page opens with a robot drawn in text characters that scatter away from your pointer; below it are
*about me*, *projects*, and a preview of *adventures*. The adventures page lists three trips; opening
one blurs the page and unfolds its photo log in a panel beside the title, with a full-screen photo
viewer. The look is a dark purple blueprint: faint grid and grain, flat (unglowing) lavender and neon
lines, rulers, corner marks and mono annotations. It started from Gazi Jarin's portfolio, and the
folded adventures list is inspired by Damián Panes's site.
