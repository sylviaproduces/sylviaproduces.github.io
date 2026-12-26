# Media guide — Sylvia Produces

## Replace a Disney visual

All nine Disney visual slots are controlled in **`disney-media.js`**, at the project root. The **`hero`** entry controls both the homepage Disney card and the hero at the top of the Disney case study. Change it once to update both places. The other eight entries control the in-story visuals.

Upload your image files to **`assets/images/disney/`**. In GitHub, open that folder and choose **Add file → Upload files**; locally, copy the files into the same folder. Use simple lowercase names such as `guest-journey.png`. PNG or WebP works well for readable screenshots; JPG/WebP suits photos, and GIF supports animation. Only publish images you have permission to share, and redact confidential details before uploading.

Open `disney-media.js` and edit the matching entry. For example:

```js
journey: {
  src: "assets/images/disney/guest-journey.png",
  alt: "A guest hits a second sign-in screen when moving from one Disney experience to another",
  fit: "contain",
  position: "center"
},
```

Keep paths relative to the **project root**, without `/` or `../../` at the beginning. Match the filename's capitalization and extension exactly; GitHub Pages is case-sensitive. Write alternative text describing your actual image, not the old placeholder.

Use `fit: "contain"` to keep the whole image visible inside the homepage card's fixed frame. Use `fit: "cover"` to crop that card image to fill its frame. `position` chooses the alignment within the cropped card, such as `"center top"` or `"40% 50%"`. All uploads on the dedicated case-study page, including its hero, keep their natural aspect ratio rather than cropping; fit/position do not visibly change those natural-height images. Both placements use the same source, but the homepage card may frame it differently on different screen sizes.

Run this from the project root after editing:

```bash
node scripts/build-pages.mjs
```

This requires Node.js 18 or later but no dependencies and no `package.json`. If the local-only package file is present, `npm run build` does the same thing. The build writes the configured images into the Disney page's static HTML; it never replaces the story. Preview with `node scripts/local-server.mjs` (or `npm start`) and open `http://localhost:3000`.

Commit the uploaded image files, `disney-media.js`, and the updated `case-studies/media-operations-disney/index.html`, then deploy through your existing GitHub Pages setup. Browser JavaScript picks up manifest edits even before rebuilding, but rebuilding also updates the static, no-JavaScript version of the case-study images.

An empty `src: ""` keeps the original placeholder. If an image fails to load, the browser shows that placeholder and logs a warning. Check the path and filename when this happens. This is a static-file workflow, not a public upload form: selecting a file on your computer alone cannot permanently update GitHub Pages.

### Disney slot map

| Entry in `disney-media.js` | Location | Suggested filename |
| --- | --- | --- |
| `hero` | Homepage Disney card **and** top of Disney case study | `identity-hero.webp` |
| `journey` | The Challenge: guest hits another login wall | `guest-journey.png` |
| `cohorts` | Defining the Problem: three migration cohorts | `migration-cohorts.png` |
| `trackers` | The MVP: management and feature-parity trackers | `migration-trackers.png` |
| `documentation` | The MVP: documentation hub before/after | `documentation-hub.png` |
| `automation` | The MVP: intake-to-launch automation | `automation-flow.png` |
| `configuration` | The MVP: configuration flow before/after | `configuration-flow.png` |
| `stakeholders` | The MVP / Leading Without Authority: stakeholder map | `stakeholder-map.png` |
| `impact` | Impact: results banner | `impact-results.png` |

These filenames are suggestions, not files already supplied. All slots initially retain the existing HTML/CSS illustrations. Their source markup is the `placeholders` object in `disney-media.js`; their colors, shapes and layout are `.case-placeholder*` rules in `styles.css`. **There is no separate image file for the current Disney hero.** Both hero placements now share its renderer and settings.

## Other media throughout the site

| Visible media | Source file or setting |
| --- | --- |
| Homepage portrait | `content.js` → `site.heroMedia` → `assets/images/sylvia.webp`; initial fallback in `index.html` |
| About top-left portrait | `about.html` → `assets/images/sylvia.webp` |
| About top-right portrait | `about.html` → `assets/images/Syl-Selfie.jpg` |
| Eight square About gallery photos | `content.js` → `aboutGallery` → `assets/images/about-gallery/about-1.jpg` through `about-8.jpg` |
| Site header logo and favicon | `assets/logo.svg`; header markup in `main.js`, favicon link in each HTML file |
| Other case-study/project/blog artwork | Respective record's `media` in `content.js`; current `type: "art"` illustrations are drawn by `.artboard*` CSS in `styles.css` |
| Embedded videos, animations or external HTML | Respective record's `media.embedHtml` in `content.js`, when `type: "embed"`; paste only trusted embed code |
| Disney CTA LinkedIn / Instagram icons | Inline SVG markup near the bottom of `case-studies/media-operations-disney/index.html` |
| Decorative portrait frame and footer orbit | CSS in `styles.css`, not image files |
| Manus project/dashboard branding | `app.config.ts` → `logoUrl`; separate from the website's own logo |

`assets/images/Sylvia (1).jpg`, `hero-production.svg`, `about-collage.svg`, and `about-gallery/photo-01.svg` through `photo-08.svg` are retained legacy/spare assets, not the current visible portraits/gallery. `hero-production.svg` is also the build generator's fallback if an ordinary media descriptor has no source. `assets/logo-mark.png` is retained but is not the current site-header logo. They are preserved so existing user files are not silently deleted.

To replace an ordinary card/detail image, edit its `media` object in `content.js`:

```js
media: {
  type: "image", // or "gif"
  src: "assets/images/my-project.webp",
  alt: "Describe your approved project image"
},
```

Run the build and commit the generated HTML alongside the updated data and image. Do not change the Disney card to an independent image object: its `type: "disney", slot: "hero"` setting deliberately keeps it synchronized with the case study.

## Where to edit code and copy

`index.html`, `about.html`, and `404.html` are authored page shells. Visible homepage hero text lives in `index.html`; `site.heroTitle` / `site.heroSubtitle` in `content.js` are retained reference values, not live text bindings. About copy and its two top photos are edited in `about.html`.

The Disney story is authored directly in `case-studies/media-operations-disney/index.html`. Its homepage title/summary/date are in the Disney record in `content.js`. Keep the `disney-media:...:start/end` comments and `data-disney-media` wrappers in the Disney HTML: the build and browser use them to target only the visuals. Original image briefs remain in hidden figure captions.

Other detail pages under `case-studies/` are generated from `content.js`. Change their text/data there, not in generated HTML. Explanatory HTML comments are part of `scripts/build-pages.mjs`, so they survive rebuilding. `main.js` handles shared navigation/footer, cards, media, menus, reveals, and section highlighting. `scripts/local-server.mjs` serves files for development only; GitHub Pages needs no Node server.

## Smaller copies of large photos

The portrait (`sylvia.webp`), selfie (`Syl-Selfie.jpg`) and The Score banner (`the-score/banner.jpg`) have smaller copies beside them (for example `sylvia-360.webp`), listed in each image's `srcset`. Browsers usually load those copies instead of the original. When you replace one of these photos, replace its copies too, or delete its `srcset` and `sizes` (in the HTML, and in `content.js` → `site.heroMedia` for the portrait).
