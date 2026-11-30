// The world features: museum rules, sorting-wall privacy, and Mothball's email replies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guess } from '../public/assets/js/guesser.js';
import { exhibitFrom, placard } from '../src/museum.js';
import { cleanArrival, isNavigation } from '../src/wall.js';
import { addressFromSubject, composeReply, siteUrl, DEFAULT_SITE } from '../src/mail.js';
import { cleanItem } from '../public/assets/js/live.js';

const ledger = JSON.parse(readFileSync(new URL('../public/data/ledger.json', import.meta.url), 'utf8'));
const paths = new Set(ledger.pages.map((p) => p.path));
const g = (p) => guess(p, ledger);

test('museum: near misses become exhibits pointing at a real page', () => {
  for (const [typed, target, kind] of [['/prcing', '/pricing', 'dropped'], ['/abuot', '/about', 'swapped'], ['/contactt', '/contact', 'extra']]) {
    const ex = exhibitFrom(g(typed));
    assert.ok(ex, typed);
    assert.equal(ex.path, typed);
    assert.equal(ex.target, target);
    assert.equal(ex.kind, kind);
    assert.ok(paths.has(ex.target));
    assert.match(placard(ex), /\S/);
  }
});

test('museum: our own alias words count, as "right place, other name"', () => {
  const ex = exhibitFrom(g('/cost'));
  assert.equal(ex?.kind, 'alias');
  assert.equal(placard(ex), 'Right place, other name.');
});

test('museum: nothing else is ever kept', () => {
  for (const p of ['/', '/wp-admin', '/totally-unrelated-words-here', '/reset?token=abc123', '/pricing/abc123def456ghi789', '/🙂', '/a', '/.env']) {
    assert.equal(exhibitFrom(g(p)), null, p);
  }
  // A rude word next to a real page name stays out even if the guesser forwards it.
  assert.equal(exhibitFrom({ status: 'found', input: '/fuck', best: { path: '/faq' }, explanation: { kind: 'wrong' }, edits: [{ op: 'sub', ch: 'a' }] }), null);
  // Long or odd characters never hang.
  assert.equal(exhibitFrom({ status: 'found', input: `/${'a'.repeat(41)}`, best: { path: '/about' }, explanation: { kind: 'dropped' }, edits: [{ op: 'insert', ch: 'b' }] }), null);
});

test('sorting wall: only country, office and status ever leave the server', () => {
  const a = cleanArrival({ country: 'IN', office: 'Mumbai<script>', status: 'found', path: '/secret', city: 'Vadodara', ip: '1.2.3.4' });
  assert.deepEqual(Object.keys(a).sort(), ['at', 'country', 'office', 'status', 'via']);
  assert.equal(a.office, 'Mumbaiscript');
  assert.equal(cleanArrival({ country: 'india', status: 'weird' }).country, '');
  assert.equal(cleanArrival({ status: 'weird' }).status, 'none');
  assert.equal(cleanItem({ country: 'XX1', office: 'Paris', status: 'maybe', via: 'mail' }).via, 'mail');
  assert.equal(cleanItem(null), null);
});

test('sorting wall: only real navigations count, not curl, prefetch or prerender', () => {
  const req = (h, method = 'GET') => ({ method, headers: new Headers(h) });
  assert.equal(isNavigation(req({ 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document' })), true);
  assert.equal(isNavigation(req({})), false);
  assert.equal(isNavigation(req({ 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document', 'sec-purpose': 'prefetch;prerender' })), false);
  assert.equal(isNavigation(req({ 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document' }, 'HEAD')), false);
});

test('mail: the lost address is read from the subject', () => {
  assert.equal(addressFromSubject('/prcing'), '/prcing');
  assert.equal(addressFromSubject('Re: Fwd: https://bureau.example/abuot?x=1'), '/abuot');
  assert.equal(addressFromSubject('pricing page'), '/pricing-page');
  assert.equal(addressFromSubject(''), '/');
  assert.ok(addressFromSubject('x'.repeat(500)).length <= 120);
});

test('mail: the reply forwards to a real page and never invents one', () => {
  const site = 'https://bureau.example';
  const found = composeReply({ subject: '/prcing', address: '/prcing', g: g('/prcing'), site });
  assert.equal(found.status, 'found');
  assert.match(found.text, /https:\/\/bureau\.example\/pricing/);
  assert.match(found.subject, /^Returned to sender:/);
  assert.match(found.text, /Letter No\. 404-\d{4}/);
  const none = composeReply({ subject: 'zzqx', address: '/zzqx', g: g('/zzqx'), site });
  assert.match(none.text, /no forwarding address/);
  for (const r of [found, none]) {
    for (const [, url] of r.text.matchAll(/https:\/\/bureau\.example(\/[^\s]*)/g)) {
      const path = url.split('?')[0];
      assert.ok(paths.has(path) || path === '/prcing' || path === '/zzqx', path);
    }
  }
});

test('mail: HTML reply escapes whatever was in the subject', () => {
  const r = composeReply({ subject: '<img src=x onerror=alert(1)>', address: '/<b>', g: g('/<b>'), site: 'https://bureau.example' });
  assert.ok(!r.html.includes('<img'));
  assert.ok(!r.html.includes('<b>'));
});

test('mail: site URL falls back to the default live address', () => {
  assert.equal(siteUrl({}), DEFAULT_SITE);
  assert.equal(siteUrl({ SITE_URL: 'javascript:alert(1)' }), DEFAULT_SITE);
  assert.equal(siteUrl({ SITE_URL: 'https://lost.harshbhx.cv/' }), 'https://lost.harshbhx.cv');
});

test('commemorative stamp: escapes the address and says where it went', async () => {
  const { stampSvg } = await import('../public/assets/js/issue.js');
  const svg = stampSvg({ address: '/<script>alert(1)</script>', status: 'none' });
  assert.ok(!svg.includes('<script>'));
  assert.match(svg, /return to sender/);
  assert.match(stampSvg({ address: '/prcing', target: '/pricing', status: 'found' }), /forwarded to \/pricing/);
  assert.match(svg, /No\. 404-\d{4}/);
});
