// JSON API for the shared layer: the Dead Letter Jar (single letters) and postcards (short notes).
// Same-origin only. Writes are rate-limited and validated with the same rules as the browser.

import { cleanEdits, cleanNote } from '../public/assets/js/sanitize.js';
import { getExhibit, getMuseum } from './museum.js';

export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
      ...extra,
    },
  });
}

const night = (d = new Date()) => d.toISOString().slice(0, 10);
const LANGS = new Set(['en', 'hi', 'es']);

const MAX_BODY = 2000;

async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json')) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function limited(request, env) {
  if (!env.SHELF_LIMITER) return false;
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const bytes = new TextEncoder().encode(`${ip}|${night()}|bolp`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const key = [...new Uint8Array(digest).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const { success } = await env.SHELF_LIMITER.limit({ key });
  return !success;
}

/** Browsers always send Origin on a POST. Requiring our own origin keeps other sites and lazy scripts out. */
function sameOrigin(request) {
  return request.headers.get('origin') === new URL(request.url).origin;
}

const reviewMode = (env) => env.NOTES_MODE !== 'open';

async function getJar(env) {
  const today = night();
  const top = await env.DB.prepare(
    `SELECT ch,
            SUM(CASE WHEN kind = 'dropped' THEN count ELSE 0 END) AS dropped,
            SUM(CASE WHEN kind = 'extra' THEN count ELSE 0 END) AS extra
       FROM letters WHERE night = ?1 GROUP BY ch ORDER BY (dropped + extra) DESC, ch LIMIT 10`,
  ).bind(today).all();
  const totals = await env.DB.prepare(
    `SELECT COALESCE(SUM(CASE WHEN night = ?1 THEN count END), 0) AS total, COALESCE(SUM(count), 0) AS allTime FROM letters`,
  ).bind(today).first();
  return { night: today, total: totals?.total || 0, allTime: totals?.allTime || 0, top: top.results || [] };
}

async function postJar(request, env, ctx) {
  const body = await readBody(request);
  const edits = cleanEdits(body && body.edits);
  if (!edits.length) return json({ error: 'nothing to add' }, 422);
  const today = night();
  const stmt = env.DB.prepare(
    `INSERT INTO letters (night, ch, kind, count) VALUES (?1, ?2, ?3, 1)
     ON CONFLICT (night, ch, kind) DO UPDATE SET count = count + 1`,
  );
  await env.DB.batch(edits.map((e) => stmt.bind(today, e.ch, e.kind)));
  // Pass the letters on to everyone at the counter right now (the sender ignores its own id).
  if (env.LIVE) {
    const from = typeof body.from === 'string' && /^[a-z0-9]{6,16}$/.test(body.from) ? body.from : '';
    const stub = env.LIVE.get(env.LIVE.idFromName('counter'));
    ctx?.waitUntil(stub.broadcast(edits, from).catch(() => {}));
  }
  const jar = await getJar(env);
  return json({ total: jar.total }, 201);
}

async function getNotes(env) {
  // In review mode only approved postcards are public. Authors see their own from their own browser.
  const rows = await env.DB.prepare(
    `SELECT id, text, lang, created FROM notes WHERE hidden = 0 AND (approved = 1 OR ?1 = 0) ORDER BY created DESC LIMIT 12`,
  ).bind(reviewMode(env) ? 1 : 0).all();
  return { notes: rows.results || [], review: reviewMode(env) };
}

async function postNote(request, env) {
  const body = await readBody(request);
  const lang = body && LANGS.has(body.lang) ? body.lang : 'en';
  const note = cleanNote(body && typeof body.text === 'string' ? body.text : '');
  if (!note.text) return json({ error: 'empty' }, 422);
  if (note.reason === 'long') return json({ filtered: true, reason: 'long' }, 422);
  const text = note.text.slice(0, 80);
  // The same words twice in a row are one postcard, not two.
  const twin = await env.DB.prepare(`SELECT id FROM notes WHERE text = ?1 AND created > ?2 LIMIT 1`).bind(text, Date.now() - 864e5).first();
  if (!twin) {
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO notes (text, lang, created, hidden, approved) VALUES (?1, ?2, ?3, ?4, 0)`).bind(text, lang, Date.now(), note.ok ? 0 : 1),
      // Keep the table small whatever happens: only the newest 2,000 rows survive.
      env.DB.prepare(`DELETE FROM notes WHERE id <= (SELECT MAX(id) FROM notes) - 2000`),
    ]);
  }
  return note.ok ? json({ ok: true, review: reviewMode(env) }, 201) : json({ filtered: true, reason: note.reason }, 422);
}

export async function handleApi(request, env, ctx) {
  const { pathname } = new URL(request.url);
  const method = request.method;
  try {
    if (pathname === '/api/live') {
      // WebSocket to the live counter. Browsers always send Origin on a WebSocket handshake.
      if (request.headers.get('upgrade') !== 'websocket') return json({ error: 'expected a websocket' }, 426);
      if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
      if (!env.LIVE) return json({ error: 'the live counter is closed' }, 503);
      return env.LIVE.get(env.LIVE.idFromName('counter')).fetch(request);
    }
    if (pathname === '/api/exhibit' || pathname === '/api/museum') {
      if (!env.DB) return json({ error: 'storage unavailable' }, 503);
      if (method !== 'GET' && method !== 'HEAD') return json({ error: 'method not allowed' }, 405, { allow: 'GET, HEAD' });
      if (pathname === '/api/museum') return json(await getMuseum(env), 200, { 'cache-control': 'public, max-age=15' });
      const found = await getExhibit(env, new URL(request.url).searchParams.get('path') || '');
      return found ? json(found) : json({ error: 'not on display' }, 404);
    }
    if (pathname === '/api/jar' || pathname === '/api/notes') {
      if (!env.DB) return json({ error: 'storage unavailable' }, 503);
      if (method === 'GET' || method === 'HEAD') {
        const data = pathname === '/api/jar' ? await getJar(env) : await getNotes(env);
        return json(data, 200, { 'cache-control': 'public, max-age=10' });
      }
      if (method === 'POST') {
        if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
        if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return json({ error: 'too large' }, 413);
        if (env.SHELF_READONLY === 'true') return json({ readonly: true }, 503);
        if (await limited(request, env)) return json({ error: 'slow down' }, 429);
        return pathname === '/api/jar' ? postJar(request, env, ctx) : postNote(request, env);
      }
      return json({ error: 'method not allowed' }, 405, { allow: 'GET, HEAD, POST' });
    }
    return json({ error: 'not found' }, 404);
  } catch {
    return json({ error: 'the counter is closed for a moment' }, 500);
  }
}

/** Everything the engine room shows, gathered in parallel. Any part that fails just shows zero. */
export async function engineData(env) {
  const live = env.LIVE ? env.LIVE.get(env.LIVE.idFromName('counter')).stats().catch(() => null) : null;
  const db = env.DB;
  const [jar, museum, postcards, tidy, liveStats] = await Promise.all([
    db ? getJar(env).catch(() => null) : null,
    db ? db.prepare(`SELECT COUNT(*) AS total FROM exhibits`).first().catch(() => null) : null,
    db ? db.prepare(`SELECT COUNT(*) AS n FROM notes WHERE hidden = 0 AND approved = 1`).first().catch(() => null) : null,
    db ? db.prepare(`SELECT value FROM meta WHERE key = 'tidy'`).first().catch(() => null) : null,
    live,
  ]);
  return { jar, museum, postcards: postcards?.n ?? 0, tidy: tidy?.value || '', live: liveStats, mail: env.MAIL_ADDRESS || '' };
}

/**
 * Nightly tidy-up (cron, 00:17 UTC): forget hidden postcards after a week, jar nights after 60 days,
 * and keep the museum to its 500 most recently seen exhibits. Notes the time for the engine room.
 */
export async function prune(env) {
  if (!env.DB) return;
  const weekAgo = Date.now() - 7 * 864e5;
  const cutoff = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM notes WHERE hidden = 1 AND created < ?1`).bind(weekAgo),
    env.DB.prepare(`DELETE FROM letters WHERE night < ?1`).bind(cutoff),
    env.DB.prepare(`DELETE FROM exhibits WHERE id NOT IN (SELECT id FROM exhibits ORDER BY last DESC LIMIT 500)`),
    env.DB.prepare(`INSERT INTO meta (key, value) VALUES ('tidy', ?1) ON CONFLICT (key) DO UPDATE SET value = ?1`).bind(String(Date.now())),
  ]);
}
