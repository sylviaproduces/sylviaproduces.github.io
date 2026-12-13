# Deploy Sylvia Produces on GitHub Pages

This is a complete plain HTML/CSS/JavaScript website. GitHub Pages serves its committed static files; no dependency install, production server, or build running on GitHub is required.

## Update and deploy

When changing `content.js` or `disney-media.js`, run `node scripts/build-pages.mjs` locally first. This generates ordinary detail HTML and refreshes Disney's media blocks without replacing its authored story. The command needs Node.js 18 or later but no package file or dependencies. Skip rebuilding only when deploying an already-built copy unchanged.

Copy/commit the website at the root of the Pages publishing branch, usually `main`. Keep these files together: `index.html`, `about.html`, `404.html`, `styles.css`, `main.js`, `content.js`, **`disney-media.js`**, `assets/`, the detail-page folders, and `.nojekyll`. Do not omit the new Disney module: `main.js` imports it.

In GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose the publishing branch and **/(root)**, then save. Wait for GitHub to finish its deployment before checking the live site. If using a ZIP, copy the folder's contents, not an extra outer directory, into the repository root.

## Media editing

All nine Disney visuals are configured in `disney-media.js`; images belong in `assets/images/disney/`. The `hero` entry automatically updates both the homepage Disney card and Disney case-study hero. Empty sources retain the original code-drawn placeholders. The eight About gallery photos are real JPGs in `assets/images/about-gallery/`, selected by `content.js`.

See `MEDIA-GUIDE.md` for upload instructions and the complete media-source map. Commit uploaded images, the edited media settings, and rebuilt Disney HTML together. GitHub Pages cannot permanently save a file chosen through a visitor's browser; replacement images are repository files.

## Development-only files

`scripts/`, `tests/`, and documentation help you maintain the site but are not needed by visitors. `package.json` remains locally available when supplied but is ignored by Git per the prior request. A fresh clone can still build/preview with the direct Node commands in `LOCAL-PREVIEW.md`. `manus-routes.json` indexes the Manus preview; it does not replace GitHub Pages static routing.
