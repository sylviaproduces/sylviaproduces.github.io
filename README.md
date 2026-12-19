# Sylvia Produces

A dependency-free portfolio using plain HTML, CSS, ES-module JavaScript, and committed assets. Production is static on GitHub Pages: no framework, database, runtime upload service, or Node server is required.

## Start a local preview

With Node.js 18 or later, run these commands from the project root. No dependency install is needed, and these direct commands work even when the local-only `package.json` is absent:

```bash
node scripts/build-pages.mjs
node scripts/local-server.mjs
```

Open `http://localhost:3000`. Press Ctrl+C to stop. If `package.json` is present, `npm run build` and `npm start` are equivalent. See `LOCAL-PREVIEW.md` for setup and port options. Use an HTTP server rather than opening HTML with `file://`, because browsers restrict ES-module imports from local files.

## Edit copy and media

**For Disney images, start with [MEDIA-GUIDE.md](MEDIA-GUIDE.md).** Upload images to `assets/images/disney/`, then set the matching `src` and `alt` in `disney-media.js`. Its `hero` slot controls both the homepage card and case-study hero. Empty sources retain the existing illustrated placeholders. There is no separate source-image file for the current hero: it is HTML/CSS artwork.

`content.js` controls homepage cards and ordinary project/case-study/blog detail records. Add a unique `slug` and `path` when creating a record, update its copy and `media`, then rebuild. Ordinary media supports `image`, `gif`, trusted HTML `embed`, or CSS `art`. Paths are project-root-relative, such as `assets/images/my-photo.webp`. Keep the Disney card's special `type: "disney", slot: "hero"` setting to preserve synchronization.

The dedicated Disney story is authored in `case-studies/media-operations-disney/index.html`, not generated from its older `content.js` sections. The build only refreshes marked media blocks in this page. Keep their start/end comments and `data-disney-media` hooks intact. All supplied story copy, TBDs, hidden visual briefs, and section navigation remain in the authored HTML.

Homepage hero text lives in `index.html`; its portrait is selected by `content.js` → `site.heroMedia`. About copy and both top photos (`sylvia.webp` and `Syl-Selfie.jpg`) live in `about.html`. The eight square gallery photos are configured in `content.js` → `aboutGallery`, pointing to `assets/images/about-gallery/about-1.jpg` through `about-8.jpg`. `site` also supplies shared footer location/social links. Comments in each HTML/JavaScript file explain these boundaries.

After changing source data or media, rebuild and commit the updated HTML with the data and assets. Browser JavaScript reflects data edits immediately; the build also refreshes readable static detail-page content. To run the media/build regression checks:

```bash
node --test tests/*.test.mjs
```

## Source map

| File or folder | Purpose |
| --- | --- |
| `index.html` | Authored homepage shell, hero copy/portrait fallback, collection hooks; writing section currently commented out as supplied |
| `about.html` | Authored biography, experience, education, two top photos, gallery hook |
| `404.html` | Standalone not-found page |
| `content.js` | Card/detail records, homepage portrait, gallery and shared site settings |
| `disney-media.js` | All nine Disney image slots and original fallback illustrations |
| `case-studies/media-operations-disney/index.html` | Authored long-form Disney story and marked static media blocks |
| Other `case-studies/` pages | Generated HTML: edit their records in `content.js`, then rebuild |
| Homepage writing cards | External links only (`posts` in `content.js`, each with a `url`); no pages are generated for them |
| Homepage "See The Results" projects | External links only (`projects` in `content.js`, each with a `url`); no pages are generated for them |
| `main.js` | Shared header/footer, cards, detail enhancement, media, menus, gallery, reveals and Disney TOC |
| `styles.css` | Shared/responsive styles and code-drawn artwork |
| `scripts/build-pages.mjs` | Generates ordinary detail pages; protects Disney story and refreshes its media |
| `scripts/build-static.mjs` | Optional managed-hosting export to ignored `dist/`; GitHub Pages still uses root files |
| `scripts/local-server.mjs` | Development-only static HTTP server |
| `tests/` | Node built-in regression tests for shared media and build preservation |
| `assets/` | Committed logos and photos; `assets/images/disney/` accepts replacement uploads |
| `MEDIA-GUIDE.md` | Complete image-source inventory and GitHub upload/edit instructions |
| `manus-routes.json` | Generated route index for the Manus preview, not a GitHub Pages router |
| `app.config.ts` | Manus project branding, separate from site logo `assets/logo.svg` |

## GitHub Pages deployment

Commit the static site at the root of your publishing branch, usually `main`. In GitHub, open **Settings → Pages → Deploy from a branch**, select that branch and **/(root)**, then save. Relative links support repository subpaths as well as user sites/custom domains. `.nojekyll` keeps the plain static deployment predictable.

No build needs to run on GitHub Pages because generated HTML is committed. When editing locally, run the build before committing. The local `package.json` remains ignored as previously requested; the direct Node commands above still work from a fresh clone. See `README-GITHUB-PAGES.md` for the deployment checklist.
