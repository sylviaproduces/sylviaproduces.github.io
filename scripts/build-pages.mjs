/**
 * Dependency-free static build: run `node scripts/build-pages.mjs` from the root.
 * content.js is the source for ordinary project/case-study/blog pages. This file
 * owns their HTML templates, including comments (do not edit generated HTML).
 *
 * Disney is DIFFERENT: its long-form story is authored in
 * case-studies/media-operations-disney/index.html. Never generate over that page.
 * Only its marked media blocks are refreshed from disney-media.js, keeping the
 * static fallback in sync with the browser and the homepage's shared hero slot.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// These browser data modules are standalone (no relative imports). Load them as
// ES modules so Node 18+ can build even without the ignored root package.json.
const loadDataModule = (name) => import(`data:text/javascript;base64,${Buffer.from(readFileSync(join(process.cwd(), name), 'utf8')).toString('base64')}`);
const { projects, caseStudies, posts } = await loadDataModule('content.js');
const { disneyMedia, renderDisneyMedia } = await loadDataModule('disney-media.js');

// Escape editable text/attributes. Trusted embedHtml is deliberately not escaped.
const html = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]));
// Generated detail folders are two levels below the site's root.
const base = '../../';
const disneySlug = 'media-operations-disney';

/** Render media for the initial HTML, even when browser JavaScript is disabled.
 * Images/GIFs use the record's root-relative src; .artboard* lives in styles.css.
 */
function staticMedia(media) {
  if (media?.type === 'disney') return `<div class="disney-card-media detail-media" data-disney-media="${html(media.slot || 'hero')}">${renderDisneyMedia(media.slot || 'hero', base)}</div>`;
  if (media?.type === 'art') return `<div class="artboard artboard--${html(media.theme || 'score')} detail-media" role="img" aria-label="${html(media.label || 'Editorial placeholder artwork')}"><span class="artboard__sun"></span><span class="artboard__bar"></span><span class="artboard__disc"></span><span class="artboard__caption">${html(media.label || 'Replace with image, GIF, or embed')}</span></div>`;
  if (media?.type === 'embed') return `<div class="media-embed detail-media">${media.embedHtml || ''}</div>`;
  return `<figure class="media-image detail-media"><img src="${base}${html(media?.src || 'assets/images/hero-production.svg')}" alt="${html(media?.alt || 'Portfolio media')}"></figure>`;
}

// Build a readable detail article. main.js enhances this same record in-browser.
function staticDetail(record, kind) {
  const isPost = kind === 'post';
  const intro = html(record.intro || record.deck || record.summary || '');
  const sections = isPost
    ? `<div class="article-body">${record.body.map((paragraph) => `<p>${html(paragraph)}</p>`).join('\n')}</div>`
    : `<div class="detail-sections">${record.sections.map((section, index) => `<section class="detail-section"><span class="detail-section__number">0${index + 1}</span><div><h2>${html(section.heading)}</h2><p>${html(section.body)}</p></div></section>`).join('\n')}</div>`;
  return `<article class="detail">
  <!-- Title, summary and metadata: this record in content.js. -->
  <a class="back-link" href="${base}${isPost ? 'index.html#writing' : 'index.html#work'}">← Back to ${isPost ? 'writing' : 'portfolio'}</a>
  <header class="detail-hero">
    <p class="eyebrow">${html(record.eyebrow || record.category || 'Writing')}</p>
    <h1>${html(record.title)}</h1>
    <p class="detail-hero__deck">${html(record.deck || record.summary || record.intro || '')}</p>
    <div class="detail-hero__meta"><span>${html(record.role || record.category || 'Sylvia Produces')}</span><span>${html(record.year || record.date || '')}</span><span>${html(record.readTime || (record.tags || []).join(' · '))}</span></div>
  </header>
  <!-- Media source: record.media in content.js. Image/GIF files go in assets/images/;
       art media is drawn by .artboard* in styles.css and has no image file.
       For Disney slots, use disney-media.js instead. See MEDIA-GUIDE.md. -->
  ${staticMedia(record.media)}
  <!-- Facts sidebar and ${isPost ? 'body paragraphs' : 'numbered sections'}: edit content.js, then rebuild. -->
  <div class="detail-layout">
    <aside><dl class="facts"><div><dt>Role</dt><dd>${html(record.role || record.category || 'Sylvia Produces')}</dd></div><div><dt>${isPost ? 'Published' : 'Year'}</dt><dd>${html(record.year || record.date || '')}</dd></div></dl></aside>
    <div><p class="detail-intro">${intro}</p>${sections}</div>
  </div>
</article>`;
}

// Full page shell. Keep explanatory HTML comments here so they survive rebuilds.
function page(record, kind) {
  const description = record.deck || record.summary || record.intro || 'Sylvia Produces portfolio detail.';
  const collection = kind === 'post' ? 'posts' : kind === 'project' ? 'projects' : 'caseStudies';
  return `<!doctype html>
<!-- GENERATED by scripts/build-pages.mjs. Edit content.js ${collection}, slug "${html(record.slug)}",
     then run node scripts/build-pages.mjs. Hand edits to this file will be replaced. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${html(description)}">
  <meta name="theme-color" content="#A69BFF">
  <title>${html(record.title)} — Sylvia Produces</title>
  <!-- Logo/favicon source: assets/logo.svg. Shared layout/artwork: styles.css. -->
  <link rel="icon" href="${base}assets/logo.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${base}styles.css">
</head>
<!-- data-base resolves root-relative files; type + slug select the content.js record. -->
<body id="top" data-base="${base}" data-detail-type="${kind}" data-slug="${html(record.slug)}">
  <!-- Shared navigation/logo are inserted by main.js chrome(). -->
  <header class="site-header" data-site-header></header>
  <!-- Readable static content below; main.js renderDetail() enhances this hook. -->
  <main data-detail-root>
${staticDetail(record, kind)}
  </main>
  <!-- Shared footer uses content.js site email, location and social links. -->
  <footer class="site-footer" data-site-footer></footer>
  <!-- Browser behavior, media rendering, menus and reveals; no backend required. -->
  <script type="module" src="${base}main.js"></script>
</body>
</html>
`;
}

// One index.html per content.js route; URLs work directly on GitHub Pages.
function writeRoute(record, kind) {
  const target = join(process.cwd(), record.path, 'index.html');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, page(record, kind));
}

/** Replace only explicitly marked Disney media blocks, never its story text.
 * Missing/duplicate markers fail loudly instead of silently discarding content.
 * Comments and original hidden visual briefs outside these blocks are preserved.
 */
function refreshDisneyMedia() {
  const target = join(process.cwd(), 'case-studies', disneySlug, 'index.html');
  let source = readFileSync(target, 'utf8');
  if (!source.includes('data-page="disney-case"') || source.includes('data-detail-root')) {
    throw new Error('Disney must remain an authored case-study page, not a generated detail page.');
  }
  for (const slot of Object.keys(disneyMedia)) {
    const start = `<!-- disney-media:${slot}:start -->`;
    const end = `<!-- disney-media:${slot}:end -->`;
    if (source.split(start).length !== 2 || source.split(end).length !== 2 || source.indexOf(end) < source.indexOf(start)) {
      throw new Error(`Disney media slot ${slot} needs exactly one matching start/end marker.`);
    }
    const before = source.slice(0, source.indexOf(start) + start.length);
    const after = source.slice(source.indexOf(end));
    source = `${before}\n${renderDisneyMedia(slot, base, { eager: slot === 'hero' })}\n${after}`;
  }
  writeFileSync(target, source);
}

// Protect/refresh the custom Disney page BEFORE generating any other files.
refreshDisneyMedia();
projects.forEach((record) => writeRoute(record, 'project'));
// The Score is also authored by hand; never generate over it.
const authoredSlugs = [disneySlug, 'feature-film-the-score'];
const generatedCases = caseStudies.filter((record) => !authoredSlugs.includes(record.slug));
generatedCases.forEach((record) => writeRoute(record, 'case'));
posts.forEach((record) => writeRoute(record, 'post'));

// Preview route index only; not a client router and not needed by GitHub Pages.
// Include the authored Disney route even though its body is not generated.
const routes = [
  { path: '/', title: 'Home' },
  { path: '/about.html', title: 'About' },
  ...projects.map(({ path, title }) => ({ path: `/${path}`, title })),
  ...caseStudies.map(({ path, title }) => ({ path: `/${path}`, title })),
  ...posts.map(({ path, title }) => ({ path: `/${path}`, title }))
];
writeFileSync(join(process.cwd(), 'manus-routes.json'), `${JSON.stringify({ routes }, null, 2)}\n`);
console.log(`Generated ${projects.length + generatedCases.length + posts.length} detail pages, refreshed ${Object.keys(disneyMedia).length} Disney media slots, and wrote manus-routes.json.`);
