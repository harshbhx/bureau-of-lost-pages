import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanNote, cleanEdits, isLetter } from '../public/assets/js/sanitize.js';

test('letters: one a-z/0-9/- character only', () => {
  for (const ok of ['a', 'z', '0', '-']) assert.ok(isLetter(ok));
  for (const bad of ['', 'ab', 'A', '/', 'é', 'क', ' ', null]) assert.ok(!isLetter(bad), String(bad));
});

test('jar edits are capped at 3 and validated', () => {
  const out = cleanEdits([{ kind: 'dropped', ch: 'I' }, { kind: 'extra', ch: 't' }, { kind: 'swap', ch: 'a' }, { kind: 'dropped', ch: '??' }, { kind: 'dropped', ch: 'x' }]);
  assert.deepEqual(out, [{ kind: 'dropped', ch: 'i' }, { kind: 'extra', ch: 't' }]);
  assert.deepEqual(cleanEdits('nope'), []);
});

test('notes: kind short notes pass, links and long notes do not', () => {
  assert.equal(cleanNote('  Try the stamp album, it is lovely  ').text, 'Try the stamp album, it is lovely');
  assert.ok(cleanNote('Try the stamp album').ok);
  assert.ok(cleanNote('मॉथबॉल बहुत प्यारा है').ok);
  assert.ok(cleanNote('¡Mothball es un encanto!').ok);
  assert.equal(cleanNote('').reason, 'empty');
  assert.equal(cleanNote('x'.repeat(81)).reason, 'long');
  assert.equal(cleanNote('visit www.example.com').reason, 'link');
  assert.equal(cleanNote('https://evil.test').reason, 'link');
  assert.equal(cleanNote('call 98765432101').reason, 'link');
});

test('notes: blocked words in three languages, without false alarms on longer words', () => {
  assert.equal(cleanNote('this is shit').reason, 'word');
  assert.equal(cleanNote('S H I T').ok, true); // spaced single letters are not words; acceptable
  assert.equal(cleanNote('पूरा चूतिया').reason, 'word');
  assert.equal(cleanNote('qué mierda').reason, 'word');
  assert.ok(cleanNote('great skills, Essex sends love').ok);
});

test('notes: control and bidi characters are removed', () => {
  assert.equal(cleanNote('hi‮there\u0007').text, 'hithere');
});
