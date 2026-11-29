// Ledger sanity: unique paths, titles in three languages, lowercase aliases, no shared aliases.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ledger = JSON.parse(readFileSync(new URL('../public/data/ledger.json', import.meta.url), 'utf8'));

test('paths are unique and start with /', () => {
  const seen = new Set();
  for (const p of ledger.pages) {
    assert.ok(p.path.startsWith('/'), p.path);
    assert.ok(!seen.has(p.path), p.path);
    seen.add(p.path);
  }
});

test('every page has a title and blurb in en, hi and es', () => {
  for (const p of ledger.pages) for (const l of ['en', 'hi', 'es']) {
    assert.ok(p.title[l], `${p.path} title.${l}`);
    assert.ok(p.blurb[l], `${p.path} blurb.${l}`);
  }
});

test('aliases are lowercase and never shared by two pages', () => {
  const owner = new Map();
  for (const p of ledger.pages) for (const a of p.aliases) {
    assert.equal(a, a.toLowerCase(), a);
    assert.ok(!owner.has(a), `${a} on ${owner.get(a)} and ${p.path}`);
    owner.set(a, p.path);
  }
});
