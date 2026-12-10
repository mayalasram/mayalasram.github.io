import assert from 'node:assert/strict';
import { emptyUrban, finishQuest, readUrban, remember } from './model.js';
import { freshChase, stepChase } from './chase.js';
import { chaseRoute } from '../../tunis/core/chase-routes.js';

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

for (const [district, kind] of [['T01', 'hamma'], ['LMS', 'hamma'], ['CAR', 'hamma'], ['GLT', 'hamma'], ['GLT', 'duo']]) {
  const route = chaseRoute(district, kind);
  const run = freshChase();
  for (let i = 0; i < 1800 && !run.result; i += 1) {
    const obstacle = route.obstacles[run.nextObstacle];
    const jump = Boolean(obstacle && obstacle.x >= run.x && obstacle.x - run.x < 43);
    stepChase(run, route, 1 / 60, { sprint: true, jump });
  }
  assert.equal(run.result, 'won', district + ' ' + kind);
  assert.equal(run.hits, 0);
  assert.ok(run.tokens > 0);
  assert.ok(run.time > 12);

  const fail = freshChase();
  for (let i = 0; i < 1800 && !fail.result; i += 1) {
    stepChase(fail, route, 1 / 60, { sprint: true, jump: false });
  }
  assert.equal(fail.result, 'caught', district + ' ' + kind);
}

console.log('PASS: encounter saves and every chase route support jumping, tickets, wins and losses');
