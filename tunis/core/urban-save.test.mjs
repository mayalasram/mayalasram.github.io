import assert from 'node:assert/strict';
import { SAVE_KEY } from './data.js';
import { loadState, writeState } from './save.js';

const store = new Map();
globalThis.localStorage = {
  setItem: (key, value) => store.set(key, value),
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  removeItem: (key) => store.delete(key)
};

const state = loadState();
assert.equal(state.urban.met, 0);
state.urban.met = 2;
state.urban.quests.run = 'done';
state.urban.history.push('LMS:ask');
state.items.push('hamma-card');
writeState(state);
store.set(SAVE_KEY, store.get(SAVE_KEY).replace('hamma-card', 'not-a-real-item') );
const loaded = loadState();
assert.equal(loaded.urban.met, 2);
assert.equal(loaded.urban.quests.run, 'done');
assert.equal(loaded.urban.history[0], 'LMS:ask');
assert.equal(loaded.items.includes('hamma-card'), false);

const polluted = JSON.parse('{"character":"Zoufri","djerba":{"flags":{"__proto__":true,"prototype":true,"constructor":true,"safeFlag":true},"quests":{"__proto__":"done","prototype":"done","constructor":"done","safeQuest":"done"},"passport":["djerba","djerba"],"bouquet":2.8,"orders":1.7}}');
store.set(SAVE_KEY, JSON.stringify(polluted));
const cleaned = loadState();
assert.equal(Object.hasOwn(cleaned.djerba.flags, '__proto__'), false);
assert.equal(Object.hasOwn(cleaned.djerba.flags, 'prototype'), false);
assert.equal(Object.hasOwn(cleaned.djerba.flags, 'constructor'), false);
assert.equal(cleaned.djerba.flags.safeFlag, true);
assert.equal(Object.hasOwn(cleaned.djerba.quests, '__proto__'), false);
assert.equal(cleaned.djerba.quests.safeQuest, 'done');
assert.deepEqual(cleaned.djerba.passport, ['djerba']);
assert.equal(Number.isInteger(cleaned.djerba.bouquet), true);
assert.equal(Number.isInteger(cleaned.djerba.orders), true);

console.log('PASS: Tunis urban history survives the save and unknown items do not');
