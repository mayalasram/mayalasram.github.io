import assert from 'node:assert/strict';
import { createSession, stepSession, playToWin } from './platform.js';
import { harbourLevel, towerLevel } from './lots-01c.js';

const wish = { x: 0, y: 0, jump: false, jumpHeld: false, crouch: false, sprint: false };

test('a moving platform does not push the player through a wall', () => {
  const level = harbourLevel();
  const session = createSession(level);
  session.body.x = 200;
  session.body.y = 220;
  session.body.groundId = 'boat';
  session.room.movers[0].dx = 400;
  session.room.movers[0].dy = 0;
  stepSession(session, wish, 1 / 60);
  assert.ok(session.body.x < 220);
});

test('oxygen returns in the air and empties in the water', () => {
  const session = createSession(harbourLevel());
  session.body.x = 460;
  session.body.y = 250;
  session.body.oxygen = 10;
  stepSession(session, { ...wish, jumpHeld: true }, 1);
  assert.ok(session.body.oxygen < 10);
  session.body.y = 40;
  stepSession(session, wish, 1 / 60);
  assert.equal(session.body.oxygen, 10);
});

test('Harbour Hopper and Tower Climb can be finished', () => {
  for (const level of [harbourLevel(), towerLevel()]) {
    const session = playToWin(level, 90);
    assert.equal(session.won, true, level.id + ' x=' + session.body.x + ' y=' + session.body.y + ' got=' + [...session.collected].join(','));
  }
});

test('a pendulum hits and a roller turns around', () => {
  const session = createSession(towerLevel());
  const bell = session.room.pendulums[0];
  session.body.x = bell.x;
  session.body.y = bell.y + bell.length;
  stepSession(session, wish, 1 / 60);
  assert.ok(session.body.hp < 3);
  const harbour = createSession(harbourLevel());
  const roller = harbour.room.rollers[0];
  const start = roller.x;
  stepSession(harbour, wish, 1 / 10);
  assert.notEqual(roller.x, start);
});

test('the bottle and the old photograph are granted once', () => {
  const harbour = createSession(harbourLevel());
  harbour.body.x = 488;
  harbour.body.y = 260;
  stepSession(harbour, wish, 1 / 60);
  assert.ok(harbour.rewards.includes('harbour-letter'));
  const again = createSession(harbourLevel(), { rewards: ['harbour-letter'], collected: ['bottle'] });
  again.body.x = 488;
  again.body.y = 260;
  stepSession(again, wish, 1 / 60);
  assert.equal(again.rewards.filter((id) => id === 'harbour-letter').length, 1);
});

function test(name, fn) {
  try {
    fn();
    console.log('ok', name);
  } catch (error) {
    console.error('FAIL', name, error);
    process.exitCode = 1;
  }
}
