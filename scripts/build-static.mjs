/**
 * Optional Manus static export: node scripts/build-static.mjs
 * GitHub Pages still uses the committed root files; it does NOT need dist/.
 * This produces a clean, browser-only folder for hosts that require a separate
 * output directory. No dependency install, framework, or backend is involved.
 */
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// First rebuild ordinary detail HTML and refresh only Disney's media markers.
await import('./build-pages.mjs');

// dist is generated output, ignored by Git. Never copy .git, local settings,
// documentation, scripts, or tests into the browser-only deployment folder.
const root = process.cwd();
const output = join(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const entry of [
  'index.html', 'about.html', '404.html', 'styles.css',
  'content.js', 'disney-media.js', 'main.js', '.nojekyll',
  'manus-routes.json', 'assets', 'case-studies', 'projects', 'blog'
]) {
  cpSync(join(root, entry), join(output, entry), { recursive: true });
}
console.log('Exported static browser files to dist/. GitHub Pages root files are unchanged.');
