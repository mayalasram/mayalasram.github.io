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
console.log('PASS: Tunis urban history survives the save and unknown items do not');
