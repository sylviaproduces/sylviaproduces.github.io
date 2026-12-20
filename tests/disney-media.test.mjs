/**
 * Run from the project root: node --test tests/*.test.mjs
 * Uses Node built-ins only. Test builds run in disposable folders, never over
 * the authored site, so image replacement and repeated builds can be checked safely.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
// Explicit ES-module loading also works on Node 18 when package.json is absent.
const loadDataModule = (name) => import(`data:text/javascript;base64,${Buffer.from(readFileSync(join(root, name), 'utf8')).toString('base64')}`);
const { disneyMedia, renderDisneyMedia, renderDisneyPlaceholder } = await loadDataModule('disney-media.js');
const { caseStudies } = await loadDataModule('content.js');
const disneyPath = 'case-studies/media-operations-disney/index.html';
const scorePath = 'case-studies/feature-film-the-score/index.html';
const shepherdsPath = 'case-studies/operations-shepherds-media/index.html';
const keys = ['hero', 'journey', 'cohorts', 'trackers', 'documentation', 'automation', 'configuration', 'stakeholders', 'impact'];

// Remove only the generated media bodies, preserving surrounding story/comments.
function outsideMedia(source) {
  return source.replace(/(<!-- disney-media:[a-z]+:start -->)[\s\S]*?(<!-- disney-media:[a-z]+:end -->)/g, '$1$2');
}

// Copy only build inputs. Deliberately omit package.json to test fresh checkouts.
function fixture() {
  const folder = mkdtempSync(join(tmpdir(), 'sylvia-static-test-'));
  for (const relative of ['content.js', 'disney-media.js', 'scripts/build-pages.mjs', disneyPath, scorePath, shepherdsPath]) {
    mkdirSync(dirname(join(folder, relative)), { recursive: true });
    copyFileSync(join(root, relative), join(folder, relative));
  }
  return folder;
}
const build = (folder) => execFileSync(process.execPath, ['scripts/build-pages.mjs'], { cwd: folder, encoding: 'utf8' });

test('homepage Disney card delegates to the single hero slot', () => {
  const card = caseStudies.find((record) => record.slug === 'media-operations-disney');
  assert.deepEqual(card.media, { type: 'disney', slot: 'hero' });
  assert.match(readFileSync(join(root, 'main.js'), 'utf8'), /renderDisneyMedia\(slot, base/);
});

test('all nine documented slots render a placeholder when src is empty', () => {
  assert.deepEqual(Object.keys(disneyMedia), keys);
  for (const key of keys) {
    const saved = disneyMedia[key].src;
    try {
      disneyMedia[key].src = '';
      assert.equal(renderDisneyMedia(key), renderDisneyPlaceholder(key));
      assert.match(renderDisneyMedia(key), /role="img"/);
      assert.doesNotMatch(renderDisneyMedia(key), /<img /);
    } finally {
      disneyMedia[key].src = saved;
    }
  }
  assert.throws(() => renderDisneyMedia('missing'), /Unknown Disney media slot/);
});

test('every slot supports uploaded paths, alt text, eager/lazy loading and fit', () => {
  for (const key of keys) {
    const saved = { ...disneyMedia[key] };
    try {
      Object.assign(disneyMedia[key], { src: `assets/images/disney/${key}.png`, alt: 'Approved "diagram" & screenshot', fit: 'cover', position: 'center top' });
      const nested = renderDisneyMedia(key, '../../', { eager: key === 'hero' });
      assert.match(nested, new RegExp(`src="../../assets/images/disney/${key}\\.png"`));
      assert.match(nested, /alt="Approved &quot;diagram&quot; &amp; screenshot"/);
      assert.match(nested, /object-fit: cover; object-position: center top/);
      assert.match(nested, key === 'hero' ? /loading="eager"/ : /loading="lazy"/);
      assert.match(renderDisneyMedia(key), new RegExp(`src="assets/images/disney/${key}\\.png"`));
      disneyMedia[key].position = 'center; display: none';
      disneyMedia[key].fit = 'invalid';
      assert.match(renderDisneyMedia(key), /object-fit: contain; object-position: center/);
    } finally {
      Object.assign(disneyMedia[key], saved);
    }
  }
});

test('builds preserve the authored Disney page and comments, and are repeatable', () => {
  const folder = fixture();
  try {
    const before = readFileSync(join(folder, disneyPath), 'utf8');
    build(folder);
    const once = readFileSync(join(folder, disneyPath), 'utf8');
    assert.equal(outsideMedia(once), outsideMedia(before));
    assert.match(once, /data-page="disney-case"/);
    assert.doesNotMatch(once, /<main[^>]*data-detail-root/);
    assert.match(once, /The MVP System I Built/);
    assert.match(once, /<h3>Leading Without Authority<\/h3>/);
    assert.match(once, /TBD: start month and year/);
    build(folder);
    assert.equal(readFileSync(join(folder, disneyPath), 'utf8'), once);
    const routes = JSON.parse(readFileSync(join(folder, 'manus-routes.json'), 'utf8')).routes;
    assert.equal(routes.length, 5);
    for (const route of routes) {
      if (!route.path.endsWith('/') || route.path === '/') continue;
      const page = readFileSync(join(folder, route.path.slice(1), 'index.html'), 'utf8');
      assert.match(page, /<!--/);
      if (!/media-operations-disney|feature-film-the-score|operations-shepherds-media/.test(route.path)) assert.match(page, /GENERATED by scripts\/build-pages.mjs/);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('build writes an uploaded hero into static HTML without touching the story', () => {
  const folder = fixture();
  try {
    const before = readFileSync(join(folder, disneyPath), 'utf8');
    const manifest = join(folder, 'disney-media.js');
    writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('src: ""', 'src: "assets/images/disney/approved-hero.webp"'));
    build(folder);
    const after = readFileSync(join(folder, disneyPath), 'utf8');
    assert.match(after, /src="\.\.\/\.\.\/assets\/images\/disney\/approved-hero.webp"/);
    assert.match(after, /loading="eager"/);
    assert.equal(outsideMedia(after), outsideMedia(before));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
