// Rules for what strangers may add to the shared layer. Used by the browser and by the Worker,
// so both sides agree. Letters: one a-z/0-9/'-' character. Postcards: short, no links, kind words.

export const NOTE_MAX = 80;
const LETTER_RE = /^[a-z0-9-]$/;
const LINKISH_RE = /(https?:|www\.|\.(com|net|org|in|io|co|xyz|ru|cn|app|dev|link|ly|me|gg|tv)\b|\b(dot|punto)\s*(com|net|org|in|io)\b|@[a-z0-9_]{3,}|\b\d{7,}\b|[<>{}\[\]\\|`])/i;

// A moderation list, not a vocabulary: anything matching is stored hidden and never shown.
// STRONG words are caught anywhere, even spelled f.u.c.k, sh1t or fuuuck. WHOLE words only match
// as whole words, so "Essex", "grape" and "class" stay fine.
const STRONG = ['fuck', 'shit', 'bitch', 'bastard', 'cunt', 'asshole', 'dickhead', 'porn', 'nazi', 'hitler', 'nigger', 'nigga',
  'faggot', 'retard', 'whore', 'slut', 'killyourself', 'chutiya', 'bhenchod', 'behenchod', 'madarchod', 'bhosdike', 'gandu',
  'चूतिया', 'भेनचोद', 'बहनचोद', 'मादरचोद', 'भोसड़ी', 'गांडू', 'रंडी', 'हरामी',
  'mierda', 'pendejo', 'cabron', 'joder', 'maricon', 'gilipollas'];
const WHOLE = ['sex', 'sexy', 'nude', 'nudes', 'kill', 'die', 'rape', 'rapist', 'pedo', 'kys', 'ass', 'dick', 'cock', 'pussy', 'fag',
  'hate', 'stupid', 'idiot', 'dumb', 'ugly', 'loser', 'trash', 'suck', 'sucks', 'hell', 'damn', 'crap', 'randi', 'harami', 'kamina',
  'kutte', 'saala', 'bakwas', 'puta', 'puto', 'zorra', 'verga', 'polla', 'cono', 'culo', 'idiota', 'estupido', 'tonto'];

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
const foldText = (s) => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const unleet = (s) => s.replace(/[013457@$!]/g, (c) => LEET[c]);
const squeeze = (s) => s.replace(/(.)\1+/gu, '$1');
const cap2 = (s) => s.replace(/(.)\1{2,}/gu, '$1$1');
const STRONG_N = STRONG.map(foldText);
const WHOLE_N = new Set(WHOLE.map(foldText));

/** True when the text contains a blocked word, allowing for l33t, s.p.a.c.i.n.g and streeetching. */
export function hasBlockedWord(text) {
  const base = unleet(foldText(text));
  const words = base.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (words.some((w) => WHOLE_N.has(w) || WHOLE_N.has(squeeze(w)))) return true;
  // Single letters typed apart ("k y s") are joined and checked as one word too.
  if (WHOLE_N.has(words.filter((w) => w.length === 1).join(''))) return true;
  const joined = words.join('');
  const two = cap2(joined); // "niggger" → "nigger"
  const one = squeeze(joined); // "fuuuck" → "fuck"; only used for words without double letters ("Nigeria" stays fine)
  return STRONG_N.some((w) => two.includes(w) || (squeeze(w) === w && one.includes(w)));
}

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
  if (hasBlockedWord(text)) return { ok: false, text, reason: 'word' };
  return { ok: true, text, reason: '' };
}
