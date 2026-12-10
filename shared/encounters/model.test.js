import assert from 'node:assert/strict';
import { chaseStep, emptyUrban, finishQuest, freshChase, readUrban, remember } from './model.js';

const bag = readUrban({ met: 2, quests: { run: 'open', biography: 'done', id: 'nope' }, history: ['LMS:walk', 4] }, 'tunis');
assert.equal(bag.met, 2);
assert.equal(bag.quests.run, 'open');
assert.equal(bag.quests.biography, undefined);
assert.equal(bag.quests.id, undefined);
assert.deepEqual(bag.history, ['LMS:walk']);

const blank = readUrban(null, 'belgrade');
assert.deepEqual(blank, emptyUrban());
finishQuest(blank, 'late');
remember(blank, 'trg:ask');
assert.equal(blank.quests.late, 'done');
assert.equal(blank.history[0], 'trg:ask');

let chase = freshChase();
for (let i = 0; i < 100; i += 1) chase = chaseStep(chase, 0.05, 1);
assert.equal(chase.done, true);
assert.equal(chase.caught, false);

let fail = freshChase();
for (let i = 0; i < 600; i += 1) fail = chaseStep(fail, 0.05, -1);
assert.equal(fail.caught, true);
assert.equal(fail.done, false);

console.log('PASS: urban bag sanitizes history and the cartoon chase ends on the kiosk or the paper icon');
