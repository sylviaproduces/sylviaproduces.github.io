import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

// Map common static asset extensions to browser-readable response content types.
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

// Translate a URL into a file under the project root; `/` and directory URLs resolve to index.html.
// Reject paths that resolve outside the root to prevent traversal into unrelated local files.
function resolveRequestPath(requestUrl = '/') {
  const url = new URL(requestUrl, `http://localhost:${port}`);
  const pathname = decodeURIComponent(url.pathname);
  const sitePath = pathname === '/' ? '/index.html' : pathname;
  const requestedPath = sitePath.endsWith('/') ? `${sitePath}index.html` : sitePath;
  const filePath = resolve(root, `.${requestedPath}`);

  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    return null;
  }

  return filePath;
}

// Serve static files from the project root with explicit MIME types and no-cache previews.
const server = createServer(async (request, response) => {
  const filePath = resolveRequestPath(request.url);

  if (!filePath) {
    // Invalid or out-of-root paths are forbidden rather than treated as missing files.
    response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Forbidden');
    return;
  }

  try {
    const fileInfo = await stat(filePath);
    if (!fileInfo.isFile()) throw new Error('Not a file');

    const body = await readFile(filePath);
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    response.end(body);
  } catch {
    // Missing paths, directories, and unreadable/non-file targets receive a plain 404 response.
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});

// Give the common occupied-port case an actionable message; surface unexpected server failures.
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the other server or run: PORT=3001 npm start`);
    process.exitCode = 1;
    return;
  }

  throw error;
});

// Bind on all interfaces by default so cloud preview proxies can reach the server; HOST can narrow it.
server.listen(port, host, () => {
  console.log(`Sylvia Produces is running at http://localhost:${port}`);
  console.log('Press Ctrl+C to stop the local preview server.');
});
