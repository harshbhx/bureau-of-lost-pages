// Rules for what strangers may add to the shared layer. Used by the browser and by the Worker,
// so both sides agree. Letters: one a-z/0-9/'-' character. Postcards: short, no links, kind words.

export const NOTE_MAX = 80;
const LETTER_RE = /^[a-z0-9-]$/;
const LINKISH_RE = /(https?:|www\.|\.(com|net|org|in|io|co|xyz|ru|cn|app|dev|link|ly)\b|@[a-z0-9_]{3,}|\b\d{7,}\b)/i;
// A short, deliberately mild list; anything matching is stored hidden, never shown.
const BLOCK = ['fuck', 'shit', 'bitch', 'bastard', 'cunt', 'dick', 'porn', 'sex', 'nude', 'kill', 'rape', 'nazi',
  'chutiya', 'bhenchod', 'madarchod', 'gandu', 'randi', 'चूतिया', 'भेनचोद', 'मादरचोद', 'गांडू', 'रंडी',
  'puta', 'mierda', 'pendejo', 'cabron', 'cabrón', 'joder', 'coño'];

export function isLetter(ch) {
  return typeof ch === 'string' && LETTER_RE.test(ch);
}

/** Validate jar edits: at most 3, each { kind: 'dropped'|'extra', ch }. Returns the clean list. */
export function cleanEdits(edits) {
  if (!Array.isArray(edits)) return [];
  return edits
    .slice(0, 3)
    .map((e) => ({ kind: e && e.kind, ch: String((e && e.ch) || '').toLowerCase() }))
    .filter((e) => (e.kind === 'dropped' || e.kind === 'extra') && isLetter(e.ch));
}

/**
 * Clean a postcard. Returns { ok, text, reason }. reason: 'empty' | 'long' | 'link' | 'word'.
 * Whitespace is collapsed and control characters removed before any check.
 */
export function cleanNote(raw) {
  const text = String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return { ok: false, text, reason: 'empty' };
  if ([...text].length > NOTE_MAX) return { ok: false, text, reason: 'long' };
  if (LINKISH_RE.test(text)) return { ok: false, text, reason: 'link' };
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const folded = fold(text);
  const words = folded.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const squashed = words.join('');
  const hit = BLOCK.map(fold).some((w) => words.includes(w) || (w.length >= 5 && squashed.includes(w)));
  if (hit) return { ok: false, text, reason: 'word' };
  return { ok: true, text, reason: '' };
}
