// Every string exists in English, Hindi and Spanish, with the same {placeholders}.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS } from '../public/assets/js/strings.js';

const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('three languages', () => assert.deepEqual(Object.keys(STRINGS).sort(), ['en', 'es', 'hi']));

for (const lang of ['hi', 'es']) {
  test(`${lang} has every English key with the same placeholders`, () => {
    for (const [k, v] of Object.entries(STRINGS.en)) {
      assert.ok(k in STRINGS[lang], `${lang} missing ${k}`);
      assert.equal(vars(STRINGS[lang][k]), vars(v), `${lang} ${k}`);
    }
    for (const k of Object.keys(STRINGS[lang])) assert.ok(k in STRINGS.en, `${lang} has extra key ${k}`);
  });
}
