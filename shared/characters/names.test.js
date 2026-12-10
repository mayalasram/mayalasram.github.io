import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, readNames, shownName } from './names.js';
import { createActor, POSES } from './sprites.js';
import { BELGRADE_CAST, TUNIS_CAST } from './cast.js';

test('display names keep accents and stop at 20 characters', () => {
  assert.equal(cleanName('Zoé', 'Zoufri'), 'Zoé');
  assert.equal(cleanName('Miloš', 'Vuk'), 'Miloš');
  assert.equal(Array.from(cleanName('ČĆŽŠĐ'.repeat(8), 'Nika')).length, 20);
  assert.equal(cleanName('  Ana  ', 'Nika'), 'Ana');
  assert.equal(cleanName('', 'Nika'), 'Nika');
  assert.equal(cleanName('<Zoé>', 'Zoufri'), 'Zoé');
});

test('a custom name does not replace the character id', () => {
  const state = { character: 'Zoufreya', names: { Zoufreya: 'Lina' } };
  assert.equal(shownName(state), 'Lina');
  assert.equal(state.character, 'Zoufreya');
  assert.equal(readNames({ Zoufri: 'Sami', extra: 'no' }, ['Zoufri', 'Zoufreya']).Zoufri, 'Sami');
});

test('every pose can be drawn for both casts', () => {
  const canvas = { calls: 0 };
  const g = {
    fillStyle: '',
    fillRect() { canvas.calls += 1; }
  };
  for (const person of [...TUNIS_CAST, ...BELGRADE_CAST]) {
    const actor = createActor(person.id);
    for (const pose of POSES) {
      actor.set(pose);
      actor.step(0.2);
      actor.draw(g, 0, 0, 2);
    }
    assert.equal(actor.pose(), 'dance');
  }
  assert.ok(canvas.calls > 100);
});
