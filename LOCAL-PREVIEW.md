# Local preview — Sylvia Produces

Use Node.js 18 or later. This site has no dependencies to install.

## From a GitHub clone or extracted project

Open a terminal in the project root (the folder containing `index.html`, `content.js`, and `scripts/`), then run:

```bash
node scripts/build-pages.mjs
node scripts/local-server.mjs
```

Open `http://localhost:3000`. Press Ctrl+C to stop. Using a web server is necessary for browser ES-module imports; don't preview by double-clicking HTML files.

If the local-only `package.json` is available, `npm run build` and `npm start` are equivalent. `npm run preview` builds and starts in one command. That package file is intentionally ignored by Git per the prior request, so the direct Node commands are the reliable option after a fresh clone. No `npm install` is needed either way.

## Host and port options

The development server listens on `0.0.0.0:3000` by default so the Manus preview can reach it. On your computer, use `HOST=127.0.0.1 node scripts/local-server.mjs` if you only want loopback access. Use this server for development only, never as a public production server.

If port 3000 is occupied, stop the other process or choose another port locally:

```bash
PORT=3001 node scripts/local-server.mjs
```

Then open `http://localhost:3001`. In Windows PowerShell, set the variable first with `$env:PORT = "3001"`, then run the server command.

## Images and builds

Disney image settings are in `disney-media.js`; uploads belong in `assets/images/disney/`. See `MEDIA-GUIDE.md` for every slot and source location. Run the build after changing image settings to update the static Disney HTML too. The authored story is protected from regeneration.

To run the persistent regression checks, use `node --test tests/*.test.mjs`.

## Before deployment

Commit the updated HTML, CSS, browser JavaScript, image files, and `.nojekyll` at the root of the GitHub Pages publishing branch. Include regenerated detail pages after content edits. GitHub Pages serves these files directly and does not need `package.json`, Node, or the development server.
