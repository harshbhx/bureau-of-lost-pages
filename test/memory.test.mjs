// Local memory must survive missing, blocked and corrupted storage.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = async (stored, { throws = false } = {}) => {
  globalThis.localStorage = {
    getItem: () => { if (throws) throw new Error('denied'); return stored; },
    setItem: () => { if (throws) throw new Error('denied'); },
  };
  return (await import(`../public/assets/js/memory.js?case=${Math.random()}`)).memory;
};

test('garbage in storage becomes safe defaults', async () => {
  for (const junk of ['{"visits":"x","lost":"nope","stamps":5,"prefs":null}', 'null', '[]', '"hi"', '{not json', '{"lost":[1,{"a":1},"/ok"],"visits":-4}']) {
    const m = await load(junk);
    const d = m.get();
    assert.equal(typeof d.visits, 'number');
    assert.ok(d.visits >= 0);
    assert.ok(Array.isArray(d.lost) && d.lost.every((x) => typeof x === 'string'));
    assert.ok(Array.isArray(d.stamps));
    assert.equal(m.pref('lang', 'en'), 'en');
    assert.equal(m.recordVisit('/x').visits, d.visits);
  }
});

test('blocked storage still works for one visit', async () => {
  const m = await load(null, { throws: true });
  assert.equal(m.recordVisit('/a').visits, 1);
  m.setPref('muted', true);
  assert.equal(m.pref('muted'), true);
  assert.ok(m.addStamp('first'));
  assert.ok(!m.addStamp('first'));
});
