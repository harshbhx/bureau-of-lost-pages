// The Dead Letter Office: a museum of addresses the internet got almost right.
// Only near misses of real pages are ever kept (at most three letters out, or one of our own
// alias words), so an exhibit can never hold a secret token, a name or a rude word.
// The edge records one when a real browser lands on a 404 that the guesser could forward.

import { hasBlockedWord } from '../public/assets/js/sanitize.js';

const PATH_RE = /^\/[a-z0-9-]{1,32}(\/[a-z0-9-]{1,32})?$/;
const TYPO_KINDS = new Set(['dropped', 'extra', 'swapped', 'wrong', 'several']);

/** Decide whether a guess is museum material. Returns { path, target, kind, detail } or null. */
export function exhibitFrom(g) {
  if (!g || g.status !== 'found' || !g.best || typeof g.input !== 'string') return null;
  const path = g.input.toLowerCase();
  if (path.length > 40 || !PATH_RE.test(path) || path === g.best.path) return null;
  if (hasBlockedWord(path.replace(/[/-]/g, ' '))) return null;
  const ex = g.explanation || {};
  if (TYPO_KINDS.has(ex.kind) && g.edits?.length >= 1 && g.edits.length <= 3) {
    const e = g.edits[0];
    const detail = ex.kind === 'several' ? String(g.edits.length) : ex.kind === 'swapped' ? `${e.ch}${e.ch2}` : String(e.ch || '');
    return { path, target: g.best.path, kind: ex.kind, detail: detail.replace(/[^a-z0-9-]/g, '').slice(0, 3) };
  }
  // "Right place, other name": the last segment is one of our own alias words for that page.
  if (ex.kind === 'alias' && ex.word && path.endsWith(`/${String(ex.word).toLowerCase()}`)) {
    return { path, target: g.best.path, kind: 'alias', detail: '' };
  }
  return null;
}

/** One line of curator's notes per exhibit, in English (the museum's placards). */
export function placard({ kind, detail }) {
  switch (kind) {
    case 'dropped': return `A “${detail}” fell out on the way.`;
    case 'extra': return `One “${detail}” too many.`;
    case 'swapped': return `The “${detail[0] || ''}” and “${detail[1] || ''}” swapped places.`;
    case 'wrong': return `A “${detail}” was written where another letter belonged.`;
    case 'several': return `${detail} letters out of place, all recovered.`;
    case 'alias': return 'Right place, other name.';
    default: return 'Recovered.';
  }
}

export async function recordExhibit(env, ex, office = '') {
  if (!env.DB || !ex) return;
  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO exhibits (path, target, kind, detail, seen, first, last, office) VALUES (?1, ?2, ?3, ?4, 1, ?5, ?5, ?6)
     ON CONFLICT (path) DO UPDATE SET seen = seen + 1, last = ?5`,
  ).bind(ex.path, ex.target, ex.kind, ex.detail, now, String(office).slice(0, 40)).run();
}

export async function getMuseum(env, limit = 48) {
  if (!env.DB) return { exhibits: [], total: 0, visits: 0 };
  const rows = await env.DB.prepare(
    `SELECT id, path, target, kind, detail, seen, first, last, office FROM exhibits ORDER BY last DESC LIMIT ?1`,
  ).bind(limit).all();
  const totals = await env.DB.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(seen), 0) AS visits FROM exhibits`).first();
  const star = await env.DB.prepare(`SELECT id, path, target, seen FROM exhibits ORDER BY seen DESC, id LIMIT 1`).first();
  return { exhibits: rows.results || [], total: totals?.total || 0, visits: totals?.visits || 0, star: star || null };
}

export async function getExhibit(env, path) {
  if (!env.DB || typeof path !== 'string' || !PATH_RE.test(path.toLowerCase())) return null;
  return env.DB.prepare(`SELECT id, path, target, seen FROM exhibits WHERE path = ?1`).bind(path.toLowerCase()).first();
}
