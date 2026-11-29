// The address guesser: works out which real page a broken address meant.
// Pure functions, no DOM, so Node tests can import it. It only ever returns pages from the ledger.
// Spec: docs/05-ARCHITECTURE.md §5 (Damerau-Levenshtein + aliases + token overlap, edit script).

const EXT_RE = /\.(html?|php|aspx?|jsp|cgi)$/i;
const BOT_RE = /(^|\/)(wp-admin|wp-login|wp-content|wp-includes|xmlrpc|\.env|\.git|\.aws|phpmyadmin|cgi-bin|admin\.php|config\.|vendor\/phpunit|\.ds_store|server-status)/i;
const PICTO_RE = /\p{Extended_Pictographic}/u;
const LETTER_RE = /[\p{L}\p{N}]/u;
const MAX_LEN = 120;

export const THRESHOLDS = { found: 0.78, maybe: 0.55, margin: 0.08 };

/** Lowercase Latin letters only; Devanagari has no case. */
const lower = (s) => s.toLowerCase();
/** Accent-folded copy so /precíos matches "precios". */
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');

/**
 * Normalise a raw path into comparable segments and record what changed.
 * @param {string} raw e.g. "/Pricing.HTML?x=1"
 */
export function normalise(raw) {
  let s = String(raw ?? '');
  const notes = { ext: '', caseChanged: false, queryDropped: false };
  const cut = s.search(/[?#]/);
  if (cut !== -1) {
    notes.queryDropped = true;
    s = s.slice(0, cut);
  }
  try {
    s = decodeURIComponent(s);
  } catch {
    /* malformed escapes: keep the raw text */
  }
  s = s.normalize('NFC');
  const lowered = lower(s);
  if (lowered !== s) notes.caseChanged = true;
  s = lowered.slice(0, MAX_LEN * 2);
  let segs = s.split('/').filter(Boolean);
  if (segs.length) {
    const last = segs[segs.length - 1];
    const m = last.match(EXT_RE);
    if (m) {
      notes.ext = m[0];
      segs[segs.length - 1] = last.slice(0, -m[0].length);
    }
  }
  segs = segs
    .map((x) => x.replace(/[\s_+.]+/g, '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, ''))
    .filter(Boolean);
  if (segs.length && ['index', 'default', 'home'].includes(segs[segs.length - 1]) && notes.ext) segs.pop();
  if (segs[0] === 'www') segs.shift();
  const path = segs.join('/').slice(0, MAX_LEN);
  return { raw: String(raw ?? ''), path, display: '/' + path, segs: path ? path.split('/') : [], folded: fold(path), notes };
}

/** Optimal string alignment distance (insert, delete, substitute, adjacent swap). */
export function osa(a, b) {
  const n = a.length;
  const m = b.length;
  if (!n) return m;
  if (!m) return n;
  let prev2 = new Uint16Array(m + 1);
  let prev = new Uint16Array(m + 1);
  let cur = new Uint16Array(m + 1);
  for (let j = 0; j <= m; j++) prev[j] = j;
  for (let i = 1; i <= n; i++) {
    cur[0] = i;
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
    }
    [prev2, prev, cur] = [prev, cur, prev2];
  }
  return prev[m];
}

const sim = (a, b) => {
  const len = Math.max(a.length, b.length);
  return len ? 1 - osa(a, b) / len : 1;
};

/**
 * Edit script that turns `typed` into `target`, as tiles the visitor can apply.
 * Indexes refer to positions in `typed`. Apply with applyEdits().
 */
export function editScript(typed, target) {
  const a = [...typed];
  const b = [...target];
  const n = a.length;
  const m = b.length;
  const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i][0] = i;
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  const edits = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) {
      i--; j--;
    } else if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && d[i][j] === d[i - 2][j - 2] + 1) {
      edits.push({ op: 'swap', index: i - 2, ch: a[i - 2], ch2: a[i - 1] });
      i -= 2; j -= 2;
    } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) {
      edits.push({ op: 'replace', index: i - 1, ch: b[j - 1], was: a[i - 1] });
      i--; j--;
    } else if (j > 0 && d[i][j] === d[i][j - 1] + 1) {
      edits.push({ op: 'insert', index: i, ch: b[j - 1] });
      j--;
    } else {
      edits.push({ op: 'delete', index: i - 1, ch: a[i - 1] });
      i--;
    }
  }
  return edits.reverse();
}

/** Apply edits (any subset) to `typed`. Works right-to-left so indexes stay valid. */
export function applyEdits(typed, edits) {
  const chars = [...typed];
  const order = [...edits].sort((x, y) => y.index - x.index || (x.op === 'insert') - (y.op === 'insert'));
  for (const e of order) {
    if (e.op === 'insert') chars.splice(e.index, 0, e.ch);
    else if (e.op === 'delete') chars.splice(e.index, 1);
    else if (e.op === 'replace') chars[e.index] = e.ch;
    else if (e.op === 'swap') [chars[e.index], chars[e.index + 1]] = [chars[e.index + 1], chars[e.index]];
  }
  return chars.join('');
}

const slug = (w) => fold(lower(String(w))).replace(/[\s_+.]+/g, '-');

function prepare(ledger) {
  if (ledger._prepared) return ledger._prepared;
  const pages = ledger.pages.map((p, order) => {
    const path = p.path.replace(/^\//, '');
    const segs = path ? path.split('/') : [];
    const children = ledger.pages.some((q) => path && q.path.startsWith('/' + path + '/'));
    // Everything a person might call this page: aliases, keywords and its titles in every language.
    const words = new Set([...(p.aliases || []), ...Object.values(p.keywords || {}).flat(), ...Object.values(p.title || {})].map(slug));
    words.delete(path);
    return { page: p, order, path, children, segs, last: segs[segs.length - 1] || '', tokens: path.split(/[/-]/).filter(Boolean), words };
  });
  Object.defineProperty(ledger, '_prepared', { value: pages, enumerable: false });
  return pages;
}

const near = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && osa(a, b) <= 1);
/** One slip away from a known word. The first letter must match ("rare" is not "care", "hello" is not "sello"). */
const nearWord = (w, x) => w.length >= 4 && x.length >= 4 && w[0] === x[0] && osa(w, x) <= 1;

const META = new Set(['404', 'not-found', 'notfound', 'page-not-found', 'error', 'error-404', '404-page']);

function aliasScore(inSegs, entry) {
  const last = inSegs[inSegs.length - 1] || '';
  const whole = inSegs.join('-');
  const single = inSegs.length === 1;
  let best = { score: 0 };
  const consider = (score, word, how) => {
    if (score > best.score) best = { score, word, how };
  };
  for (const w of entry.words) {
    if (w === whole) consider(1, w, 'alias');
    else if (w === last) consider(single ? 1 : 0.75, w, 'alias');
    else if (nearWord(w, whole) || nearWord(w, last)) consider(single ? 0.9 : 0.7, w, 'nearAlias');
  }
  if (single && best.score < 0.8) {
    for (const t of last.split('-')) if (t.length >= 3 && entry.words.has(t)) consider(0.8, t, 'alias');
  }
  return best;
}

function tokenOverlap(a, b) {
  if (!a.length || !b.length) return 0;
  let hit = 0;
  for (const t of a) if (b.some((u) => near(t, u))) hit++;
  const union = a.length + b.length - hit;
  return union ? hit / union : 0;
}

function scorePage(input, entry) {
  const inPath = input.folded;
  const inSegs = inPath ? inPath.split('/') : [];
  const al = aliasScore(inSegs, entry);
  if (!entry.path) return { score: al.score, how: al.how, word: al.word }; // the front counter: by name only
  if (inPath === entry.path) return { score: 1, how: 'exact' };
  const last = inSegs[inSegs.length - 1] || '';
  let score = 0.55 * sim(inPath, entry.path) + 0.3 * sim(last, entry.last) + 0.15 * tokenOverlap(inPath.split(/[/-]/).filter(Boolean), entry.tokens);
  let out = { score, how: 'path' };
  const better = (sc, how, extra = {}) => {
    if (sc > out.score) out = { score: sc, how, ...extra };
  };
  // Right page, extra rooms: /track/12345, /blog/moth-care/comments
  if (entry.segs.length && inSegs.length > entry.segs.length) {
    const trimmed = inSegs.slice(0, entry.segs.length).join('/');
    const sp = sim(trimmed, entry.path) * (entry.children ? 0.6 : 0.95);
    better(sp, trimmed === entry.path ? 'extraSegment' : 'prefixPath', { extra: '/' + input.segs.slice(entry.segs.length).join('/') });
  }
  // Right page, extra words: /track-a-letter, /contact-form
  if (inPath.startsWith(entry.path + '-')) better(0.9, 'extraSegment', { extra: inPath.slice(entry.path.length) });
  // Stopped too early: /blog/moth → /blog/moth-care, /dead → /dead-letters
  if (inPath.length >= 3 && entry.path.startsWith(inPath + '-')) better(0.86, 'short', { rest: entry.path.slice(inPath.length) });
  else if (inSegs.length === 1 && last.length >= 3 && entry.last.startsWith(last + '-')) better(0.8, 'short', { rest: entry.last.slice(last.length) });
  if (al.score > out.score) out = { score: al.score, how: al.how, word: al.word };
  return out;
}

/** Find the single differing segment between input and page, and its edit script (1-3 edits). */
function segmentEdits(input, entry) {
  const a = input.segs.map(fold);
  const b = entry.segs;
  if (!b.length || a.length !== b.length) return null;
  let diff = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (diff !== -1) return null;
      diff = i;
    }
  }
  if (diff === -1) return null;
  const typedSeg = input.segs[diff];
  if (fold(typedSeg) !== typedSeg) return null;
  const edits = editScript(typedSeg, b[diff]);
  if (!edits.length || edits.length > 3) return null;
  return { segIndex: diff, typedSeg, targetSeg: b[diff], edits };
}

function kindFromEdits(edits) {
  if (edits.length > 1) return { kind: 'several', count: edits.length };
  const e = edits[0];
  if (e.op === 'insert') return { kind: 'dropped', char: e.ch };
  if (e.op === 'delete') return { kind: 'extra', char: e.ch };
  if (e.op === 'swap') return { kind: 'swapped', a: e.ch, b: e.ch2 };
  return { kind: 'wrong', typed: e.was, meant: e.ch };
}

/** Why we think so, in a form the copy can turn into one of Mothball's lines. Tiles win when they exist. */
function explain(input, hit, seg) {
  const { e, how } = hit;
  const title = e.page.title;
  if (how === 'exact') {
    if (input.notes.ext) return { kind: 'ext', ext: input.notes.ext };
    return { kind: input.notes.caseChanged ? 'case' : 'exact' };
  }
  if (how === 'alias') return seg && seg.edits.length === 1 ? kindFromEdits(seg.edits) : { kind: 'alias', word: hit.word, title };
  if (seg) return kindFromEdits(seg.edits);
  if (how === 'extraSegment') return { kind: 'extraSegment', extra: hit.extra };
  if (how === 'nearAlias') return { kind: 'nearAlias', typed: input.segs[input.segs.length - 1], word: hit.word, title };
  if (how === 'short') return { kind: 'short', rest: hit.rest };
  return { kind: 'smudged', title };
}

/**
 * Guess what the visitor meant.
 * @returns {{status:'found'|'maybe'|'none'|'bot', input:string, raw:string, best?:object, candidates:object[],
 *   score:number, explanation:object, edits:object[], segIndex?:number, typedSeg?:string, targetSeg?:string}}
 */
export function guess(rawPath, ledger) {
  const input = normalise(rawPath);
  const base = { input: input.display, raw: input.raw, candidates: [], score: 0, edits: [] };
  if (BOT_RE.test(input.raw) || BOT_RE.test(input.display)) {
    return { ...base, status: 'bot', explanation: { kind: 'bot' } };
  }
  const entries = prepare(ledger);
  if (!input.path) {
    // Only a bare "/" or an index file means the front counter; "/-" or "/." is just noise.
    const home = entries.find((e) => e.path === '');
    const bare = /^\/*$/.test(input.raw.split(/[?#]/)[0]);
    if (home && (bare || input.notes.ext)) {
      return { ...base, status: 'found', best: home.page, candidates: [home.page], score: 1, explanation: input.notes.ext ? { kind: 'ext', ext: input.notes.ext } : { kind: 'exact' } };
    }
    return { ...base, status: 'none', explanation: { kind: 'nonsense' } };
  }
  if (PICTO_RE.test(input.path) && !LETTER_RE.test(input.path.replace(PICTO_RE, ''))) {
    return { ...base, status: 'none', explanation: { kind: 'emoji' } };
  }
  if (META.has(input.folded)) return { ...base, status: 'none', explanation: { kind: 'meta' } };

  // Very short inputs: only prefix suggestions, never a confident answer.
  if (input.folded.replace(/[/-]/g, '').length <= 2) {
    const pre = input.folded;
    const hits = entries.filter((e) => e.path && (e.path.startsWith(pre) || e.last.startsWith(pre))).slice(0, 3);
    return hits.length
      ? { ...base, status: 'maybe', candidates: hits.map((e) => e.page), score: 0.6, explanation: { kind: 'prefix', typed: pre } }
      : { ...base, status: 'none', explanation: { kind: 'nonsense' } };
  }

  const scored = entries
    .map((e) => ({ e, ...scorePage(input, e) }))
    .sort((x, y) => y.score - x.score || x.e.path.length - y.e.path.length || x.e.order - y.e.order);

  const [first, second] = scored;
  const strong = scored.filter((s) => s.score >= 0.6).length;
  const clear = !second || second.score <= first.score - THRESHOLDS.margin + 1e-9 || strong <= 1;
  const seg = first.score >= 0.7 && first.how !== 'exact' ? segmentEdits(input, first.e) : null;
  if ((first.score >= THRESHOLDS.found || seg) && clear) {
    const explanation = explain(input, first, seg);
    const tiles = seg && ['dropped', 'extra', 'swapped', 'wrong', 'several'].includes(explanation.kind);
    return {
      ...base,
      status: 'found',
      best: first.e.page,
      candidates: scored.slice(0, 3).filter((s) => s.score >= THRESHOLDS.maybe).map((s) => s.e.page),
      score: Math.round(first.score * 1000) / 1000,
      explanation,
      ...(tiles ? seg : {}),
    };
  }
  const maybes = scored.filter((s) => s.score >= THRESHOLDS.maybe).slice(0, 3);
  if (maybes.length) {
    return { ...base, status: 'maybe', candidates: maybes.map((s) => s.e.page), score: Math.round(first.score * 1000) / 1000, explanation: { kind: 'maybe' } };
  }
  return { ...base, status: 'none', score: Math.round(first.score * 1000) / 1000, explanation: { kind: 'nonsense' } };
}
