import assert from 'node:assert/strict';
import { emptyState, collectPickup, loadStory, writeStory, clearStory, STORY_KEY, CORE_KEY, validate } from './save.js';

const balance = { maxHearts: 5, inventorySlots: 20, rakijaPerLuck: 3, luckStackMax: 1, echoGoal: 20, heartFragmentGoal: 20 };
const store = new Map();
globalThis.localStorage = {
  setItem: (key, value) => store.set(key, value),
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  removeItem: (key) => store.delete(key)
};

const state = emptyState();
assert.equal(collectPickup(state, 'a', 'rakija-glass', balance), true);
assert.equal(collectPickup(state, 'a', 'rakija-glass', balance), false);
assert.equal(collectPickup(state, 'b', 'rakija-glass', balance), true);
assert.equal(collectPickup(state, 'c', 'rakija-glass', balance), 'lucky');
assert.equal(state.luck, 1);
assert.equal(state.rakijaCycle, 0);
assert.equal(collectPickup(state, 'd', 'bread', balance), true);
assert.equal(state.items.find((item) => item.id === 'bread').qty, 1);
assert.equal(collectPickup(state, 'e', 'rakija-glass', balance), true);
assert.equal(collectPickup(state, 'f', 'rakija-glass', balance), true);
assert.equal(collectPickup(state, 'g', 'rakija-glass', balance), 'full-luck');
assert.equal(state.luck, 1);

state.urban.met = 3;
state.urban.quests.late = 'done';
writeStory(state);
const loaded = loadStory(balance);
assert.equal(loaded.luck, 1);
assert.equal(loaded.urban.met, 3);
assert.equal(loaded.urban.quests.late, 'done');
assert.equal(loaded.items.find((item) => item.id === 'bread').qty, 1);
clearStory();
store.set(CORE_KEY, JSON.stringify({ version: 1, hero: 'Vuk', room: 'cuk', hp: 4, luck: 2, tokens: 1, bag: { vinyl: 1 }, picked: [], done: [], notes: ['River clue'], echoes: [] }));
const migrated = loadStory(balance);
assert.equal(migrated.character, 'vuk');
assert.equal(migrated.room, 'cukarica');
assert.equal(store.get(CORE_KEY).includes('Vuk'), true);
assert.equal(store.has(STORY_KEY), false);
writeStory(emptyState());
store.set(CORE_KEY, JSON.stringify({ version: 1, hero: 'Nika', room: 'trg', hp: 1, luck: 0, tokens: 0, bag: {}, notes: [], echoes: [] }));
assert.equal(loadStory(balance).character, null);

const hostile = JSON.parse('{"schema":1,"character":"nika","flags":{"__proto__":true,"prototype":true,"constructor":true,"safeFlag":true},"quests":{"__proto__":"done","prototype":"done","constructor":"done","safeQuest":"done"},"echoes":["echo-a","echo-a"],"photos":["photo-a","photo-a"],"passport":["belgrade","belgrade"],"fragments":2.8,"rakijaCycle":1.9,"rakijaTotal":3.7,"luck":0.6}');
const sanitized = validate(hostile, balance);
assert.equal(Object.hasOwn(sanitized.flags, '__proto__'), false);
assert.equal(Object.hasOwn(sanitized.flags, 'prototype'), false);
assert.equal(Object.hasOwn(sanitized.flags, 'constructor'), false);
assert.equal(sanitized.flags.safeFlag, true);
assert.equal(Object.hasOwn(sanitized.quests, '__proto__'), false);
assert.equal(sanitized.quests.safeQuest, 'done');
assert.deepEqual(sanitized.echoes, ['echo-a']);
assert.deepEqual(sanitized.photos, ['photo-a']);
assert.deepEqual(sanitized.passport, ['belgrade']);
assert.equal(Number.isInteger(sanitized.fragments), true);
assert.equal(Number.isInteger(sanitized.rakijaCycle), true);
assert.equal(Number.isInteger(sanitized.rakijaTotal), true);
assert.equal(Number.isInteger(sanitized.luck), true);

console.log('PASS: rakija cycle, inventory cap on luck, story save, core migration, core key preserved');
