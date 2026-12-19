import { WISHES_FILE, addWish, publicWishes } from './wishStore.js';

const MAX_BODY_BYTES = 8 * 1024;
const DEFAULT_RATE_WINDOW_MS = 60_000;
const DEFAULT_RATE_LIMIT = 30;

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;

    req.on('data', (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        reject(Object.assign(new Error('Wish payload is too large'), { status: 413 }));
        return;
      }
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', (error) => reject(Object.assign(error, { status: 400 })));
  });
}

/*
 * Tiny JSON API in front of wishes.json:
 *   GET  /api/wishes  → the clean public list
 *   POST /api/wishes  → validate + append one wish to wishes.json
 *
 * Works as connect middleware (Node server or anything with (req, res, next)).
 * POSTs are rate-limited per IP (env: WISHES_RATE_LIMIT / WISHES_RATE_WINDOW_MS).
 */
export function createWishesApi({
  file = WISHES_FILE,
  windowMs = Number(process.env.WISHES_RATE_WINDOW_MS) || DEFAULT_RATE_WINDOW_MS,
  maxPerWindow = Number(process.env.WISHES_RATE_LIMIT) || DEFAULT_RATE_LIMIT,
  logger = console,
} = {}) {
  const hits = new Map();

  function isAllowed(ip, now) {
    const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
    if (recent.length >= maxPerWindow) {
      hits.set(ip, recent);
      return false;
    }
    recent.push(now);
    hits.set(ip, recent);

    /* Keep the in-memory map from growing forever on a busy server. */
    if (hits.size > 2000) {
      for (const [key, times] of hits) {
        if (!times.some((time) => now - time < windowMs)) hits.delete(key);
      }
    }
    return true;
  }

  return function wishesApi(req, res, next) {
    let pathname;
    try {
      pathname = new URL(req.url || '/', 'http://localhost').pathname;
    } catch {
      if (next) next();
      return;
    }
    if (pathname !== '/api/wishes') {
      if (next) next();
      return;
    }

    const method = req.method || 'GET';

    if (method === 'OPTIONS') {
      res.writeHead(204, { Allow: 'GET, HEAD, POST, OPTIONS' });
      res.end();
      return;
    }

    if (method === 'GET' || method === 'HEAD') {
      try {
        const data = publicWishes(file);
        if (method === 'HEAD') {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Wish-DB': '1',
          });
          res.end();
          return;
        }
        sendJson(res, 200, data, { 'X-Wish-DB': '1' });
      } catch (error) {
        logger.error?.(`[wishes] ${error.message}`);
        sendJson(res, 500, { error: error.message });
      }
      return;
    }

    if (method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, HEAD, POST, OPTIONS' });
      return;
    }

    const ip = req.socket?.remoteAddress || 'unknown';
    if (!isAllowed(ip, Date.now())) {
      sendJson(
        res,
        429,
        { error: 'Too many wishes — please wait a moment and try again.' },
        { 'Retry-After': String(Math.max(1, Math.ceil(windowMs / 1000))) },
      );
      return;
    }

    readJsonBody(req)
      .then((raw) => {
        let payload;
        try {
          payload = JSON.parse(raw);
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body' });
          return;
        }
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
          sendJson(res, 400, { error: 'Expected a wish object' });
          return;
        }

        let result;
        try {
          result = addWish(payload, file);
        } catch (error) {
          logger.error?.(`[wishes] ${error.message}`);
          sendJson(res, 500, { error: error.message });
          return;
        }
        if (!result) {
          sendJson(res, 400, { error: 'A message is required' });
          return;
        }
        sendJson(res, 201, { wish: result.wish, wishes: result.wishes }, { 'X-Wish-DB': '1' });
      })
      .catch((error) => {
        sendJson(res, error.status || 400, { error: error.message || 'Bad request' });
      });
  };
}
