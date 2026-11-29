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

function prepare(ledger) {
  if (ledger._prepared) return ledger._prepared;
  const pages = ledger.pages.map((p, order) => {
    const path = p.path.replace(/^\//, '');
    const segs = path ? path.split('/') : [];
    const children = ledger.pages.some((q) => path && q.path.startsWith('/' + path + '/'));
    const words = new Set([...(p.aliases || []), ...Object.values(p.keywords || {}).flat()].map((w) => fold(lower(w))));
    return { page: p, order, path, children, segs, last: segs[segs.length - 1] || '', tokens: path.split(/[/-]/).filter(Boolean), words };
  });
  Object.defineProperty(ledger, '_prepared', { value: pages, enumerable: false });
  return pages;
}

const near = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && osa(a, b) <= 1);

function aliasScore(input, entry) {
  const last = fold(input.segs[input.segs.length - 1] || '');
  const whole = input.folded;
  let best = 0;
  let word = '';
  for (const w of entry.words) {
    if (w === whole || w === last) return { score: 1, word: w, exact: true };
    if (w.length >= 4 && (osa(w, last) <= 1 || osa(w, whole) <= 1) && best < 0.9) { best = 0.9; word = w; }
  }
  if (best < 0.9 && input.segs.length === 1) {
    for (const t of last.split('-')) {
      if (t.length < 3) continue;
      for (const w of entry.words) {
        if (w === t && best < 0.84) { best = 0.84; word = w; }
      }
    }
  }
  return { score: best, word, exact: best === 0.84 };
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
  if (inPath === entry.path) return { score: 1, how: 'exact' };
  const simPath = sim(inPath, entry.path);
  const simLast = sim(inSegs[inSegs.length - 1] || '', entry.last);
  const tokens = inPath.split(/[/-]/).filter(Boolean);
  const overlap = tokenOverlap(tokens, entry.tokens);
  let score = 0.55 * simPath + 0.3 * simLast + 0.15 * overlap;
  let how = 'path';
  if (entry.segs.length && inSegs.length > entry.segs.length) {
    const trimmed = inSegs.slice(0, entry.segs.length).join('/');
    const sp = sim(trimmed, entry.path) * (entry.children ? 0.6 : 0.95);
    if (sp > score) { score = sp; how = trimmed === entry.path ? 'extraSegment' : 'prefixPath'; }
  }
  const al = aliasScore({ segs: inSegs, folded: inPath }, entry);
  if (al.score > score) return { score: al.score, how: al.exact ? 'alias' : 'nearAlias', word: al.word };
  return { score, how };
}

function explain(input, best, how, word) {
  const notes = input.notes;
  const target = best.path;
  if (how === 'exact') {
    if (notes.ext) return { kind: 'ext', ext: notes.ext };
    if (notes.caseChanged) return { kind: 'case' };
    return { kind: 'exact' };
  }
  if (how === 'alias') return { kind: 'alias', word, title: best.page.title };
  if (how === 'extraSegment') return { kind: 'extraSegment', extra: '/' + input.segs.slice(best.segs.length).join('/') };
  return null;
}

/** Find the single differing segment between input and page, and its edit script (1-3 edits). */
function segmentEdits(input, entry) {
  const a = input.segs.map(fold);
  const b = entry.segs;
  if (a.length !== b.length) return null;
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
    const home = entries.find((e) => e.path === '');
    if (home) return { ...base, status: 'found', best: home.page, candidates: [home.page], score: 1, explanation: { kind: input.notes.ext ? 'ext' : 'exact', ext: input.notes.ext } };
  }
  if (PICTO_RE.test(input.path) && !LETTER_RE.test(input.path.replace(PICTO_RE, ''))) {
    return { ...base, status: 'none', explanation: { kind: 'emoji' } };
  }

  // Very short inputs: only prefix suggestions, never a confident answer.
  if (input.folded.replace(/[/-]/g, '').length <= 2) {
    const pre = input.folded;
    const hits = entries.filter((e) => e.path && (e.path.startsWith(pre) || e.last.startsWith(pre))).slice(0, 3);
    return hits.length
      ? { ...base, status: 'maybe', candidates: hits.map((e) => e.page), score: 0.6, explanation: { kind: 'prefix', typed: pre } }
      : { ...base, status: 'none', explanation: { kind: 'nonsense' } };
  }

  const scored = entries
    .filter((e) => e.path)
    .map((e) => ({ e, ...scorePage(input, e) }))
    .sort((x, y) => y.score - x.score || x.e.path.length - y.e.path.length || x.e.order - y.e.order);

  const [first, second] = scored;
  const strong = scored.filter((s) => s.score >= 0.6).length;
  const clear = !second || second.score <= first.score - THRESHOLDS.margin + 1e-9 || strong <= 1;
  const firstSeg = first.score >= 0.7 ? segmentEdits(input, first.e) : null;
  if ((first.score >= THRESHOLDS.found || firstSeg) && clear) {
    const seg = firstSeg || segmentEdits(input, first.e);
    let explanation = first.how === 'nearAlias' && !seg ? { kind: 'alias', word: first.word, title: first.e.page.title } : explain(input, first.e, first.how, first.word);
    if (!explanation) explanation = seg ? kindFromEdits(seg.edits) : { kind: 'several', count: osa(input.folded, first.e.path) };
    return {
      ...base,
      status: 'found',
      best: first.e.page,
      candidates: scored.slice(0, 3).filter((s) => s.score >= THRESHOLDS.maybe).map((s) => s.e.page),
      score: Math.round(first.score * 1000) / 1000,
      explanation,
      ...(seg && first.how !== 'alias' ? seg : {}),
    };
  }
  const maybes = scored.filter((s) => s.score >= THRESHOLDS.maybe).slice(0, 3);
  if (maybes.length) {
    return { ...base, status: 'maybe', candidates: maybes.map((s) => s.e.page), score: Math.round(first.score * 1000) / 1000, explanation: { kind: 'maybe' } };
  }
  return { ...base, status: 'none', score: Math.round(first.score * 1000) / 1000, explanation: { kind: 'nonsense' } };
}
