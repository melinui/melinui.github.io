# Deployment and branches

## Branches

| Branch | Contents | Status |
| --- | --- | --- |
| `master` | The **old** Jekyll site (Beautiful Jekyll theme), with the original full-size photos. | Default branch. Kept as the archive. |
| `main` | A single "Under construction" page. | **Live**: GitHub Pages serves this branch while the redesign is in progress. |
| `design-1` | The **redesign** documented here (Vite + TypeScript). Created from `master`. | Not live yet. |

## How GitHub Pages serves the site

The repository is named `melinui.github.io`, which makes it a GitHub Pages **user site**, served at
`https://melinui.github.io/` (the domain root). That is why `vite.config.ts` has `base: "/"` and why
all links start with `/`.

GitHub Pages can publish in two ways (Settings → Pages → Build and deployment → Source):

- **Deploy from a branch**: serves the files of a branch as they are. This is how `main` (the
  under-construction page) is served now. It does not work for the redesign directly, because the
  redesign has to be built first (`npm run build` → `dist/`).
- **GitHub Actions**: a workflow builds the site and uploads the result. This is what the redesign
  uses.

## Publishing the redesign

The workflow `.github/workflows/deploy.yml` installs dependencies, runs `npm run build` and publishes
`dist/`. It runs **only when started by hand**, so pushing commits never changes the live site by
accident.

1. **Put the workflow file on `master`.** GitHub only shows hand-started workflows in the Actions tab
   if the file exists on the default branch. The simplest way: merge `design-1` into `master` once
   you're happy with it (the old site stays in git history), or copy just
   `.github/workflows/deploy.yml` onto `master`.
2. **Switch the Pages source:** Settings → Pages → Build and deployment → Source → **GitHub Actions**.
   From this moment the under-construction page stops being served, until step 3 finishes.
3. **Run the workflow:** Actions tab → *Deploy to GitHub Pages* → *Run workflow*, and pick the branch
   to build from (e.g. `design-1` or `master`). With the GitHub CLI:

   ```bash
   gh workflow run deploy.yml --ref design-1
   ```

4. After a minute or two the site is live at https://melinui.github.io/. The workflow run shows the
   URL.

To publish later changes, push them and run the workflow again.

### Going back to the under-construction page

Settings → Pages → Source → **Deploy from a branch** → branch `main`, folder `/ (root)`.

## Checking a build locally before publishing

```bash
npm run build     # must finish without errors
npm run preview   # look at http://localhost:4173 (and /404.html for the 404 page)
```

`dist/` is what gets published. It is ignored by git and rebuilt every time.

## What the old site's addresses do now

The old Jekyll site had pages such as `/aboutme`, `/projects` and `/adventures`. In the redesign:

| Old address | Now |
| --- | --- |
| `/` | Home page |
| `/adventures` | Redirected by GitHub Pages to `/adventures/`: the adventures page |
| `/aboutme`, `/projects`, `/tags`, `/feed.xml` | 404 page, which explains the site was rebuilt and links home |

About me and projects are now sections of the home page (`/#about`, `/#projects`).
