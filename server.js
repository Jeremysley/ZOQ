/*
 * Zoq local development server
 * Zero dependencies. Serves the static prototype on http://localhost:8080
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function send(res, status, body, contentType) {
  res.writeHead(status, {
    'Content-Type': contentType || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache'
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let pathname;

  try {
    const url = new URL(req.url, `http://${HOST}:${PORT}`);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return send(res, 400, 'Bad request');
  }

  if (pathname.endsWith('/')) pathname += 'index.html';

  const relativePath = path.normalize(pathname).replace(/^([/\\]|\.\.[/\\])+/, '');
  const filePath = path.resolve(ROOT, relativePath);
  const rootWithSep = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;

  if (filePath !== ROOT && !filePath.startsWith(rootWithSep)) {
    return send(res, 403, 'Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      return send(
        res,
        404,
        `<!doctype html><meta charset="utf-8"><title>404 — Zoq</title><h1>404</h1><p>Not found: ${escapeHtml(pathname)}</p><a href="/">Back to Zoq</a>`,
        'text/html; charset=utf-8'
      );
    }

    const ext = path.extname(filePath).toLowerCase();
    const baseType = MIME_TYPES[ext] || 'application/octet-stream';
    const isText = baseType.startsWith('text/') || baseType.includes('json') || baseType.includes('javascript');
    const contentType = isText ? `${baseType}; charset=utf-8` : baseType;

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });

    fs.createReadStream(filePath).pipe(res);
  });
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    // VS Code may start this task while the server is already running.
    console.log(`Zoq dev server running at http://localhost:${PORT}`);
    process.exit(0);
    return;
  }

  console.error(err);
  process.exit(1);
});

console.log('Starting Zoq dev server...');
server.listen(PORT, HOST, () => {
  console.log(`Zoq dev server running at http://localhost:${PORT}`);
  console.log(`Serving: ${ROOT}`);
  console.log('Press Ctrl+C to stop.');
});
