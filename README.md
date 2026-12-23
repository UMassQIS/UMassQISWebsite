# Quantum Information Science at UMass Amherst

The [UMass QIS website](https://www.umass.edu/quantum/) is a static site built with React, TypeScript, Vite and Tailwind. The last Franklin sources are available in the Git history at `1823ccd`.

## Local review

Use Node.js 26 with npm, as specified in `.nvmrc` and the GitHub workflow. From this directory run

```sh
npm ci
npm run build:static
npm run preview
```

Open [the local preview](http://127.0.0.1:4173/quantum/). Vite prints the actual address if the port is occupied. Stop the server with Ctrl+C. To work without contacting arXiv, use `npm run build:offline` in place of the static build after installing dependencies.

For live editing, `npm run dev` uses the checked-in publication snapshot and serves the site at the root of the development server. The static preview under `/quantum/` is the final check for links, assets and direct page loads.

## Editing content

| Change | Source |
| --- | --- |
| Homepage and main introduction | `src/app/pages/HomePage.tsx` |
| Groups and faculty profiles | `src/app/faculty.tsx` feeds both About and People |
| Sponsors, campus links and navigation | `src/app/components/Sponsors.tsx`, `UMassHeader.tsx`, `Footer.tsx` and `Header.tsx` |
| Courses, opportunities and travel | `CurriculumPage.tsx`, `WorkPage.tsx` and `VisitPage.tsx` under `src/app/pages/` |
| Seminars and workshops | `SeminarsPage.tsx` and `WorkshopsPage.tsx` also supply `EventsPage.tsx` |
| Workshop programs | `QistWorkshopPage.tsx` (2024) and `QuantumEventPage.tsx` (2025) |
| Photos and university marks | `public/images/` |
| Typography, spacing and hero | `src/styles/`, `Hero.tsx` and `WaveCanvasBackground.tsx` |

To add a page, copy a small file such as `VisitPage.tsx` under `src/app/pages/`. Give it a unique path and title, set `prerender: true`, and default-export the page. The registry discovers files ending in `Page.tsx`. Set `navLabel` and `navOrder` to include a page in the header.

Use `toRelativePath(pathname, '/about#research-groups')` for internal links and `toRelativeAssetPath(pathname, 'images/name.jpg')` for public assets. The same file tree must work under both a production and a PR preview prefix. Preserve historic paths when reorganizing content. The old seminars, workshops, hiring, visit and individual workshop URLs each have their own HTML. The design proposal's `/work/` and `/events/quantum-networking-workshop/` redirect to their original UMass paths.

## Publication updates

`scripts/publications.mjs` requests the same seven public arXiv author Atom feeds as the Franklin site, one at a time. It validates each feed, merges records by unversioned arXiv ID and orders them by submission date. Journal references and DOI links are optional. The five most recent papers feature on the homepage. The full HTML archive has year links, individual article anchors and expandable abstracts.

- `npm run build:static` (also `npm run build`) refreshes the feeds and renders the site. If a feed is unavailable or malformed, it logs a warning and keeps the saved records for that feed.
- `npm run publications -- --strict` requires all seven feeds to succeed. Follow with `npm run render` to build exactly the retrieved data.
- `npm run publications -- --update-snapshot` updates the tracked `data/publications.json` after all feeds succeed. Review the diff and commit it when refreshing the offline baseline. A normal build leaves this file alone.
- `src/generated/publications.json` is temporary build input. Change the author list in the generator to update which feeds are followed. To retire an archived paper, review the snapshot as well as the feed sources.

## Build and checks

```sh
npm run lint
npm test
npm run build:static
```

The build runs TypeScript checks, bundles browser assets, creates a temporary React server bundle, and renders each page into `dist/`. It generates `404.html`, `sitemap.xml`, `robots.txt`, and canonical and social metadata. Only the animated header needs React in production. Browsing pages, menus and abstracts works without JavaScript.

`npm run check:site` also runs at the end of every build. It checks required pages, titles and metadata, local links and fragments, assets, placeholder content and the complete bibliography. Any failed check or render stops the build. External URLs are outside the automated link check.

For a local check of PR metadata and path handling, set the full URL with its trailing slash.

```sh
SITE_URL=https://quantumdraft.umass-amherst.org/previews/PR17/ npm run build:offline
```

## Publishing

Local builds never publish. The [GitHub workflow](.github/workflows/Deploy.yml) builds and validates a static artifact. Same-repository PRs publish into `previews/PR<number>/` on `gh-pages`. Scheduled and manually triggered runs only build. Pushes to `master` or `main` publish the contents of `dist/` to the root of `gh-pages`, preserving previews and including `CNAME`, `LICENSE` and [the Buildkite pipeline](.buildkite/pipeline.yml).

Buildkite copies the branch contents onto the UMass host. It updates both standby and active in place, so keep the previous release available in Git. UMass needs ordinary directory indexes with the entire generated tree intact. The host controls which error document is served for unknown URLs.
