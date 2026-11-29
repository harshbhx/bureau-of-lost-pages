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

test('notes: blocked words in three languages, however they are dressed up', () => {
  for (const bad of ['this is shit', 'sh1t happens', 'f.u.c.k this', 'fuuuuck', 'fu ck', 'S H I T', 'k y s', 'i hate you all', 'n1gger', 'niggger',
    'p0rn', 'पूरा चूतिया', 'qué mierda', 'eres una puta', 'you are stupid']) {
    assert.equal(cleanNote(bad).reason, 'word', bad);
  }
});

test('notes: ordinary words that merely contain a blocked one are fine', () => {
  for (const ok of ['great skills, Essex sends love', 'classic assassin bass', 'grapes and drapes', 'my therapist says hi', 'Nigeria says hello',
    'la computadora y la disputa', 'a grandiose torpedo', 'Dickens wrote letters', 'hello from the shell station', 'analysis class',
    'Try the stamp album!', 'मॉथबॉल बहुत प्यारा है', '¡Mothball es un encanto!', 'I got lost 3 times today 😀']) {
    assert.ok(cleanNote(ok).ok, `${ok} → ${cleanNote(ok).reason}`);
  }
});

test('notes: links in disguise and markup are refused', () => {
  for (const bad of ['go to evil dot com now', 'evil[.]com', '<script>alert(1)</script> hi', 'bit.ly/x', 'telegram @spammer99', 'whatsapp 9876543210']) {
    assert.equal(cleanNote(bad).reason, 'link', bad);
  }
});

test('notes: control and bidi characters are removed', () => {
  assert.equal(cleanNote('hi‮there\u0007').text, 'hithere');
});
