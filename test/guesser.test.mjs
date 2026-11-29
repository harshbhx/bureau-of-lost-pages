// Guesser tests: docs/08-TESTING.md §1, adapted to the post office ledger.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guess, normalise, applyEdits, editScript } from '../public/assets/js/guesser.js';

const ledger = JSON.parse(readFileSync(new URL('../public/data/ledger.json', import.meta.url), 'utf8'));
const paths = new Set(ledger.pages.map((p) => p.path));

const FOUND = [
  ['/prcing', '/pricing', 'dropped'],
  ['/pricng', '/pricing', 'dropped'],
  ['/prcing-plans', '/pricing'],
  ['/abuot', '/about', 'swapped'],
  ['/abot', '/about', 'dropped'],
  ['/about-us', '/about', 'alias'],
  ['/contcat', '/contact', 'swapped'],
  ['/contact-us', '/contact', 'alias'],
  ['/contactt', '/contact', 'extra'],
  ['/pricing.php', '/pricing', 'ext'],
  ['/PRICING', '/pricing', 'case'],
  ['/Pricing.HTML', '/pricing', 'ext'],
  ['/cost', '/pricing', 'alias'],
  ['/blog/moth-cair', '/blog/moth-care'],
  ['/blog/moth-care/comments', '/blog/moth-care', 'extraSegment'],
  ['/teem', '/about/team', 'nearAlias'],
  ['/about/teem', '/about/team', 'wrong'],
  ['/कीमत', '/pricing', 'alias'],
  ['/precios', '/pricing', 'alias'],
  ['/contcat?ref=x#top', '/contact', 'swapped'],
  ['/parcel', '/parcels'],
  ['/dead-leters', '/dead-letters', 'dropped'],
  ['/horus', '/hours', 'swapped'],
  ['/faqs', '/faq'],
  ['/a11y', '/accessibility', 'alias'],
  ['/privcy', '/privacy', 'dropped'],
  ['/index.html', '/', 'ext'],
  ['/mothbal', '/about/mothball', 'nearAlias'],
  ['//pricing//', '/pricing'],
  ['/blog', '/blog', 'exact'],
  ['/stmaps', '/stamps', 'swapped'],
  ['/trak', '/track', 'dropped'],
  ['/postcrads', '/postcards', 'swapped'],
  ['/carrers', '/careers', 'wrong'],
  // Red-team additions
  ['/home', '/', 'alias'],
  ['/index', '/', 'alias'],
  ['/index.php', '/', 'ext'],
  ['/संपर्क', '/contact', 'alias'],
  ['/postage-rates', '/pricing', 'alias'],
  ['/blog/moth', '/blog/moth-care', 'short'],
  ['/dead', '/dead-letters', 'short'],
  ['/blog/how-to', '/blog/how-to-address-a-letter', 'short'],
  ['/track-a-letter', '/track', 'alias'],
  ['/track-my-parcel', '/track', 'extraSegment'],
  ['/track/12345', '/track', 'extraSegment'],
  ['/stamps/rare', '/stamps', 'extraSegment'],
  ['/faqs', '/faq', 'extra'],
  ['/stamp', '/stamps', 'dropped'],
  ['/price', '/pricing', 'alias'],
  ['/prcing-plans', '/pricing', 'nearAlias'],
  ['/moth', '/about/mothball', 'alias'],
];

for (const [input, best, kind] of FOUND) {
  test(`found: ${input} → ${best}`, () => {
    const g = guess(input, ledger);
    assert.equal(g.status, 'found', JSON.stringify({ status: g.status, score: g.score, c: g.candidates.map((c) => c.path) }));
    assert.equal(g.best.path, best);
    if (kind) assert.equal(g.explanation.kind, kind);
  });
}

test('short prefix /pr suggests pricing, press and privacy', () => {
  const g = guess('/pr', ledger);
  assert.equal(g.status, 'maybe');
  const c = g.candidates.map((p) => p.path);
  assert.ok(c.length <= 3);
  for (const p of ['/pricing', '/press', '/privacy']) assert.ok(c.includes(p), c.join());
});

test('/a is never found', () => assert.notEqual(guess('/a', ledger).status, 'found'));

for (const input of ['/asdfghjk', '/this-does-not-exist', '/qwzx/vbnm/plok']) {
  test(`none: ${input}`, () => assert.equal(guess(input, ledger).status, 'none'));
}

for (const input of ['/wp-admin', '/.env', '/wp-login.php', '/.git/config']) {
  test(`bot: ${input}`, () => assert.equal(guess(input, ledger).status, 'bot'));
}

for (const input of ['/-', '/---', '/.', '/a.b.c', '/über', '/gnicirp', '/login', '/user/profile']) {
  test(`noise is not mistaken for a page: ${input}`, () => assert.notEqual(guess(input, ledger).status, 'found'));
}

test('asking for the 404 page itself gets its own answer', () => {
  for (const p of ['/404', '/404.html', '/not-found']) {
    const g = guess(p, ledger);
    assert.equal(g.status, 'none');
    assert.equal(g.explanation.kind, 'meta');
  }
});

test('tiles are only offered together with a tile explanation', () => {
  for (const [input] of FOUND) {
    const g = guess(input, ledger);
    const tileKind = ['dropped', 'extra', 'swapped', 'wrong', 'several'].includes(g.explanation.kind);
    assert.equal(g.edits.length > 0, tileKind, `${input}: ${g.explanation.kind} with ${g.edits.length} edits`);
  }
});

test('a near-alias quotes what was typed, not only the alias', () => {
  const g = guess('/teem', ledger);
  assert.equal(g.explanation.typed, 'teem');
  assert.equal(g.explanation.word, 'team');
});

test('emoji path is none with the emoji kind', () => {
  const g = guess('/%F0%9F%99%82', ledger);
  assert.equal(g.status, 'none');
  assert.equal(g.explanation.kind, 'emoji');
});

test('malformed escape does not throw', () => assert.equal(guess('/%E0%A4', ledger).status, 'none'));

test('300-char random path is fast and safe', () => {
  const long = '/' + Array.from({ length: 300 }, (_, i) => 'abcdefghijklmnopqrstuvwxyz'[(i * 7) % 26]).join('');
  const t = performance.now();
  const g = guess(long, ledger);
  assert.ok(performance.now() - t < 50);
  assert.ok(['none', 'maybe'].includes(g.status));
});

test('never returns a path outside the ledger (500 random strings)', () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const abc = 'abcdefghijklmnopqrstuvwxyz-/0123456789';
  for (let k = 0; k < 500; k++) {
    const s = '/' + Array.from({ length: 1 + Math.floor(rnd() * 20) }, () => abc[Math.floor(rnd() * abc.length)]).join('');
    const g = guess(s, ledger);
    if (g.best) assert.ok(paths.has(g.best.path), s);
    for (const c of g.candidates) assert.ok(paths.has(c.path), s);
  }
});

test('deterministic', () => assert.deepEqual(guess('/prcing', ledger), guess('/prcing', ledger)));

test('normalise records ext and case', () => {
  const n = normalise('/Pricing.HTML');
  assert.equal(n.notes.ext, '.HTML'.toLowerCase());
  assert.equal(n.notes.caseChanged, true);
  assert.equal(n.display, '/pricing');
});

test('applying the edit script yields the page segment, for every found case with edits', () => {
  let checked = 0;
  for (const [input] of FOUND) {
    const g = guess(input, ledger);
    if (!g.edits.length) continue;
    assert.equal(applyEdits(g.typedSeg, g.edits), g.targetSeg, input);
    checked++;
  }
  assert.ok(checked >= 10, `only ${checked} cases had edits`);
});

test('edit script handles every single-edit kind and partial application', () => {
  const pairs = [['prcing', 'pricing'], ['contactt', 'contact'], ['abuot', 'about'], ['teem', 'team'], ['carrers', 'careers'], ['xyz', 'xyzw'], ['ab', 'ba']];
  for (const [a, b] of pairs) {
    const e = editScript(a, b);
    assert.equal(applyEdits(a, e), b, `${a}→${b}`);
    // Applying edits one at a time, in any order, still ends at the target.
    let s = a;
    let rest = [...e];
    while (rest.length) {
      const one = rest.pop();
      s = applyEdits(s, [one]);
      const shift = one.op === 'insert' ? 1 : one.op === 'delete' ? -1 : 0;
      rest = rest.map((x) => (x.index > one.index || (x.index === one.index && one.op === 'insert' && x.op !== 'insert') ? { ...x, index: x.index + shift } : x));
    }
    assert.equal(s, b, `stepwise ${a}→${b}`);
  }
});
