import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WISHES_FILE, readWishes } from './server/wishStore.js';
import { createWishesApi } from './server/wishApi.js';

/*
 * Pixel Christmas Wonderland with a tiny JSON database.
 *
 *   npm start                    → build + run this server (http://localhost:3000)
 *   npm run server               → run it without rebuilding
 *
 * It serves dist/ and uses the project-root wishes.json as its database:
 *   GET  /wishes.json  → live wishes.json (header X-Wish-DB: 1 tells the app it is writable)
 *   GET  /api/wishes   → clean wish list
 *   POST /api/wishes   → append one wish straight into wishes.json
 *
 * Environment: PORT (default 3000), HOST (default 0.0.0.0), WISHES_FILE,
 * WISHES_RATE_LIMIT (default 30 per window), WISHES_RATE_WINDOW_MS (default 60000).
 */

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function sendText(req, res, status, body, headers = {}) {
  const payload = body == null ? '' : String(body);
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(req.method === 'HEAD' ? undefined : payload);
}

function serveWishesDb(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(req, res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
    return;
  }
  try {
    const body = `${JSON.stringify(readWishes(WISHES_FILE), null, 2)}\n`;
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
      'X-Wish-DB': '1',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    console.error(`[wishes] ${error.message}`);
    res.writeHead(500, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(JSON.stringify({ error: error.message }));
  }
}

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(req, res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    sendText(req, res, 400, 'Bad request');
    return;
  }

  if (pathname === '/wishes.json') {
    serveWishesDb(req, res);
    return;
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.resolve(DIST, relative);
  if (file !== DIST && !file.startsWith(`${DIST}${path.sep}`)) {
    sendText(req, res, 403, 'Forbidden');
    return;
  }

  fs.stat(file, (error, stats) => {
    if (error || !stats.isFile()) {
      sendText(req, res, 404, 'Not found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stats.size,
      'Cache-Control': ext === '.html' || ext === '.json' ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const stream = fs.createReadStream(file);
    stream.on('error', () => {
      if (!res.headersSent) sendText(req, res, 500, 'Read error');
      else res.destroy();
    });
    stream.pipe(res);
  });
}

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found. Run "npm run build" first (or "npm start").');
  process.exit(1);
}

const api = createWishesApi({ file: WISHES_FILE });

const server = http.createServer((req, res) => {
  try {
    api(req, res, () => serveStatic(req, res));
  } catch (error) {
    console.error(error);
    if (!res.headersSent) sendText(req, res, 500, 'Server error');
    else res.end();
  }
});

server.on('clientError', (_error, socket) => {
  if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

server.listen(PORT, HOST, () => {
  console.log(`Pixel Christmas Wonderland → http://localhost:${PORT}`);
  console.log(`JSON wish DB → ${WISHES_FILE}`);
  console.log('Every "Send Wishes" now appends to wishes.json (POST /api/wishes).');
});
