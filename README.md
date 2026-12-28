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
| Research groups, faculty profiles and UMass years | [data/faculty.json](data/faculty.json) supplies About, Past Members and the bibliography |
| Sponsors, campus links and navigation | `src/app/components/Sponsors.tsx`, `UMassHeader.tsx`, `Footer.tsx` and `Header.tsx` |
| Courses, opportunities and travel | `CurriculumPage.tsx`, `WorkPage.tsx` and `VisitPage.tsx` under `src/app/pages/` |
| Seminars and workshops | `SeminarsPage.tsx` and `WorkshopsPage.tsx` also supply `EventsPage.tsx` |
| Workshop programs | `QistWorkshopPage.tsx` (2024) and `QuantumEventPage.tsx` (2025) |
| Photos and university marks | `public/images/` |
| Typography, spacing and hero | `src/styles/`, `Hero.tsx` and `WaveCanvasBackground.tsx` |

To add a page, copy a small file such as `VisitPage.tsx` under `src/app/pages/`. Give it a unique path and title, set `prerender: true`, and default-export the page. The registry discovers files ending in `Page.tsx`. Set `navLabel` and `navOrder` to include a page in the header.

Use `toRelativePath(pathname, '/about#research-groups')` for internal links and `toRelativeAssetPath(pathname, 'images/name.jpg')` for public assets. The same file tree must work under both a production and a PR preview prefix. Preserve historic paths when reorganizing content. The old seminars, workshops, hiring, visit and individual workshop URLs each have their own HTML. The design proposal's `/work/` and `/events/quantum-networking-workshop/` redirect to their original UMass paths.

## Faculty appointments

Keep one record per person in `data/faculty.json`. The array order determines the order on each page. The `id` serves as a stable HTML anchor. The record holds a portrait, department, arXiv author ID, and a `group` with its name, website and description. Keep the evidence for appointment dates in `yearSources`.

Use the top-level `startYear` and `endYear` for regular UMass service. Set `endYear` to `null` while the appointment is active. Once the final year is reached, the group moves to Past Members even if an adjunct appointment continues. About links to that page outside the main navigation.

List each adjunct appointment in `adjunctAppointments` with its department and years. Use an empty array for someone with no adjunct appointments. For example, Gayane Vardoyan's CS adjunct term ran from 2021 to 2023, when her regular appointment began. If a directory confirms an appointment but omits the start date, use `confirmedYear` in place of `startYear`. This year is the earliest verified year used for filtering and is never displayed as a start date.

## Publication updates

`scripts/publications.mjs` requests the public arXiv author Atom feed for each `arxivId` in the faculty records. Coverage depends on what the authors list on arXiv. Each paper retains its source feeds so the same rules apply during offline builds.

The importer merges revisions and shared papers by unversioned arXiv ID. It checks the original arXiv submission year against each regular and adjunct appointment separately, including the entire year before and after each term. Open appointments have no upper cutoff. A paper qualifies if any faculty coauthor is eligible. A full name on another member's feed can also establish coauthorship, even if the paper is missing from the coauthor's own feed. The five most recent papers appear on the homepage.

- `npm run build:static` (also `npm run build`) refreshes the feeds and renders the site. If a feed is unavailable or malformed, it logs a warning and keeps the saved records for that feed.
- `npm run publications -- --strict` requires every feed to succeed. Follow with `npm run render` to build exactly the retrieved data.
- `npm run publications -- --update-snapshot` updates the tracked `data/publications.json` after all feeds succeed. Review the diff and commit it when refreshing the offline baseline. A normal build leaves this file alone.
- `src/generated/publications.json` is temporary build input. After changing appointment years or adding faculty, refresh the snapshot to capture newly eligible papers for offline use.

## Build and checks

```sh
npm run lint
npm test
python3 -B -m unittest discover -s tests
npm run build:static
```

The build runs TypeScript checks, bundles browser assets, creates a temporary React server bundle, and renders each page into `dist/`. It generates `404.html`, `sitemap.xml`, `robots.txt`, and canonical and social metadata. Only the animated header needs React in production. Browsing pages, menus and abstracts works without JavaScript.

`npm run check:site` also runs at the end of every build. It checks required pages, titles and metadata, local links and fragments, assets, placeholder content and the complete bibliography. Any failed check or render stops the build. External URLs are outside the automated link check.

For a local check of PR metadata and path handling, set the full URL with its trailing slash.

```sh
SITE_URL=https://quantumdraft.umass-amherst.org/previews/PR17/ npm run build:offline
```

## Publishing

The [GitHub workflow](.github/workflows/Deploy.yml) publishes on pushes to `master` or `main` and daily at 00:00 UTC. The daily build refreshes every arXiv feed. If any feed fails, the run stops before publication so the live bibliography keeps its most recent papers. Unchanged output needs no new deployment.

Production releases publish `dist/`, `CNAME`, `LICENSE`, the deployment scripts and a SHA-256 manifest to the root of `gh-pages`, preserving previews. Same-repository PRs publish only to `previews/PR<number>/`. Local builds and manual workflow runs do not publish.

The GitHub push webhook starts the [UMass QIS Website pipeline](https://buildkite.com/quantumsavory/umass-qis-website) for `gh-pages`. Its dedicated Amherst worker skips superseded releases and preview-only changes. The worker checks deployment code against `master` before executing it. The Buildkite steps are configured directly from [pipeline.yml](.buildkite/pipeline.yml). If those steps change, update the pipeline settings too. Buildkite supplies `UMASS_QIS_SSH_KEY` to the deploy step. The worker loads it into a temporary SSH agent for that job.

The [release script](.buildkite/deploy.py) verifies the manifest and sends only public files over SSH with a pinned host key. The [installer](.buildkite/install.py) stages files under each site's setgid root to inherit the Apache group. It checks both trees before publishing, verifies standby before updating active and replaces individual files with assets first. Host dotfiles, symlinks and preview directories are preserved. Both trees receive the same release.

Each deployment checks the public response body for every file and verifies the MIME types of scripts, styles, fonts and HTML. To repeat the public checks from a checkout of the deployed `gh-pages` commit, run `python3 -I .buildkite/deploy.py verify` with Python 3.10 or later. On the worker, `check` stages files and reports proposed changes without replacing anything. If deployment fails, review the Buildkite log before retrying the same release or reverting the source change on `master`.
