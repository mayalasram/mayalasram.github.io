import assert from 'node:assert/strict';
import { start, objectives, completeTask, advance, dialogue, choose, rename, readStudio } from './studio-reunion.js';

for (const id of ['nika', 'vuk']) {
  let s = start(id, 'Čar');
  assert.equal(advance(s), s);
  for (const t of objectives(s)) s = completeTask(s, t.id);
  assert.equal(s.done.length, 4);
  s = completeTask(s, s.done[0]);
  assert.equal(s.done.length, 4);
  assert(dialogue(s).some((l) => l[0] === 'Čar'));
  for (let i = 0; i < 7; i += 1) s = advance(s);
  assert(s.finished);
  s = choose(s, 'space');
  assert.equal(s.choice, 'space');
  assert.equal(rename(s, '').id, id);
  const restored = readStudio(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.choice, 'space');
  assert.equal(restored.finished, true);
  assert.equal(restored.done.length, 4);
}
console.log('Both perspectives: studio save round-trip passed');
