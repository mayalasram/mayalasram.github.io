import {gfLabel} from '../locale/lang.mjs';
import {panorama} from '../render/district-art.js';
import { keycap } from '../shell/keycap.js';
import { overlaps } from './collision.js';
import { createActor } from '../characters/sprites.js?v=field1';
import { resumeInGesture } from '../audio/resume.js';

export const FEEL = Object.freeze({
  walk: 110,
  run: 154,
  crawl: 52,
  accel: 900,
  decel: 1400,
  jump: 260,
  jumpCut: 0.45,
  gravity: 700,
  coyote: 0.12,
  buffer: 0.12,
  slide: 180,
  ladder: 80,
  invuln: 0.85,
  standH: 28,
  crouchH: 14,
  width: 12
});

export const CONTROL_LINE = 'Move: arrows, ZQSD, or WASD. Jump: Space. Crouch: C or Down. Run: Shift. Tool: L.';

function approach(value, target, rate, dt) {
  if (value < target) return Math.min(target, value + rate * dt);
  if (value > target) return Math.max(target, value - rate * dt);
  return value;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function bodyRect(body) {
  return { x: body.x, y: body.y, w: body.w, h: body.h };
}

export function createSession(level, saved = {}) {
  const session = {
    level,
    roomId: 'main',
    room: null,
    body: null,
    collected: new Set(saved.done === true ? [] : (saved.collected || [])),
    sides: new Set(saved.sides || []),
    rewards: Array.isArray(saved.rewards) ? saved.rewards.slice() : [],
    tutorials: { ...(saved.tutorials || {}) },
    journal: Array.isArray(saved.journal) ? saved.journal.slice() : [],
    done: saved.done === true,
    best: Number.isFinite(saved.best) ? saved.best : null,
    time: 0,
    hint: '',
    holdTrap: 0,
    drop: 0,
    won: false,
    events: [],
    muted: false
  };
  enterRoom(session, 'main', false);
  return session;
}

function enterRoom(session, id, keepHp) {
  const source = session.level.rooms[id];
  const room = clone(source);
  room.solids = room.solids || [];
  room.movers = room.movers || [];
  room.enemies = room.enemies || [];
  room.falls = room.falls || [];
  room.crates = room.crates || [];
  room.ropes = room.ropes || [];
  room.ladders = room.ladders || [];
  room.winds = room.winds || [];
  room.pickups = room.pickups || [];
  room.exits = room.exits || [];
  room.checkpoints = room.checkpoints || [];
  room.trapdoors = room.trapdoors || [];
  room.tutorials = room.tutorials || [];
  room.waters = room.waters || [];
  room.pendulums = room.pendulums || [];
  room.rollers = room.rollers || [];
  for (const pendulum of room.pendulums) {
    pendulum.ox = pendulum.x;
    pendulum.oy = pendulum.y;
    pendulum.phase = pendulum.phase || 0;
  }
  for (const bird of room.birds || []) {
    bird.ox = bird.x;
    bird.phase = bird.phase || 0;
  }
  for (const mover of room.movers) {
    mover.ox = mover.x;
    mover.oy = mover.y;
    mover.phase = mover.phase || 0;
    mover.dx = 0;
    mover.dy = 0;
  }
  const hp = keepHp && session.body ? session.body.hp : 3;
  const body = {
    x: room.spawn.x,
    y: room.spawn.y,
    w: FEEL.width,
    h: FEEL.standH,
    standH: FEEL.standH,
    crouchH: FEEL.crouchH,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyote: FEEL.coyote,
    buffer: 0,
    crouching: false,
    sliding: 0,
    cut: false,
    invuln: 0,
    hp,
    ledge: false,
    rope: null,
    groundId: null,
    checkpoint: { x: room.spawn.x, y: room.spawn.y, room: id },
    oxygen: 10,
    sneakers: Boolean(session.body?.sneakers),
    umbrella: Boolean(session.body?.umbrella),
    lamp: Boolean(session.body?.lamp)
  };
  session.room = room;
  session.roomId = id;
  session.body = body;
  session.holdTrap = 0;
  session.drop = 0;
}

function blocked(x, y, w, h, solids) {
  const probe = { x, y, w, h };
  return solids.some((solid) => solid.kind !== 'oneway' && overlaps(probe, solid));
}

function supportUnder(session, x, y, w) {
  const probe = { x, y, w, h: 6 };
  const solids = session.room.solids.filter((solid) => solid.kind !== 'ceiling');
  const movers = session.room.movers;
  return [...solids, ...movers, ...session.room.crates].some((solid) => overlaps(probe, solid));
}

function respawn(session) {
  const flag = session.body.checkpoint;
  if (flag.room !== session.roomId) enterRoom(session, flag.room, false);
  session.body.x = flag.x;
  session.body.y = flag.y;
  session.body.vx = 0;
  session.body.vy = 0;
  session.body.hp = 3;
  session.body.invuln = FEEL.invuln;
  session.body.h = FEEL.standH;
  session.body.crouching = false;
  session.body.oxygen = 10;
  session.body.rope = null;
  session.body.ledge = false;
  session.body.groundId = null;
  session.body.grounded = false;
  session.body.buffer = 0;
  session.body.sliding = 0;
  session.drop = 0;
  session.holdTrap = 0;
  session.events.push('respawn');
}

function hurt(session, fromX) {
  const body = session.body;
  if (body.invuln > 0 || session.won) return;
  body.hp -= 1;
  body.invuln = FEEL.invuln;
  body.vx = body.x < fromX ? -90 : 90;
  body.vy = -120;
  session.events.push('hurt');
  if (body.hp <= 0) respawn(session);
}

function grant(session, id) {
  if (!id || session.rewards.includes(id)) return false;
  session.rewards.push(id);
  session.events.push('reward:' + id);
  return true;
}

function collect(session, pickup) {
  if (session.collected.has(pickup.id)) return;
  session.collected.add(pickup.id);
  session.events.push('collect:' + pickup.id);
  if (pickup.side) {
    session.sides.add(pickup.side);
    if (pickup.reward) grant(session, pickup.reward);
    if (pickup.reward2) grant(session, pickup.reward2);
  }
  if (pickup.journal && !session.journal.includes(pickup.journal)) {
    session.journal.push(pickup.journal);
    session.events.push('hint');
  }
  const powers=[];
  if(pickup.heal)powers.push('Potion: +1 heart (max 5)');
  if(pickup.speed)powers.push('Sneakers: +12% speed');
  if(pickup.float)powers.push('Umbrella: slower descent');
  if(pickup.lamp)powers.push('Lamp: illuminate dark rooms');
  if(powers.length){session.powerNotice={text:powers.join(' / '),until:session.time+3};for(const line of powers)if(!session.journal.includes(line)){session.journal.push(line);session.events.push('hint');}}
  if (pickup.heal) session.body.hp = Math.min(5, session.body.hp + 1);
  if (pickup.speed) session.body.sneakers = true;
  if (pickup.float) session.body.umbrella = true;
  if (pickup.lamp) session.body.lamp = true;
}

export function stepSession(session, wish, dt) {
  session.events = [];
  if (!Number.isFinite(dt) || dt <= 0) return session.events;
  dt = Math.min(dt, 1/30);
  session.inWater = false;
  if (session.intro && !session.journal.includes(session.intro)) {
    session.journal.push(session.intro);
    session.events.push('hint');
  }
  if (wish.tool && !session.toolHeld) {
    session.toolHeld = true;
    session.mark = true;
    if (session.toolLine && !session.journal.includes(session.toolLine)) {
      session.journal.push(session.toolLine);
      session.events.push('hint');
    }
  }
  if (!wish.tool) session.toolHeld = false;
  if (session.won) return session.events;
  const body = session.body;
  const room = session.room;
  session.time += dt;
  body.invuln = Math.max(0, body.invuln - dt);
  body.sliding = Math.max(0, body.sliding - dt);
  session.drop = Math.max(0, session.drop - dt);
  if (!body.grounded) body.coyote = Math.max(0, body.coyote - dt);
  else body.coyote = FEEL.coyote;
  if (wish.jump) body.buffer = FEEL.buffer;
  else body.buffer = Math.max(0, body.buffer - dt);

  for (const bird of room.birds || []) {
    bird.phase = (bird.phase || 0) + dt;
    bird.x = bird.ox + Math.sin(bird.phase * (bird.speed || 0.7)) * (bird.amp || 24);
  }
  for (const mover of room.movers) {
    const prevX = mover.x;
    const prevY = mover.y;
    mover.phase += dt;
    mover.x = mover.ox + Math.sin(mover.phase * (mover.speed || 1)) * (mover.amp || 0);
    mover.y = mover.oy + Math.cos(mover.phase * (mover.yspeed || 0)) * (mover.yamp || 0);
    mover.dx = mover.x - prevX;
    mover.dy = mover.y - prevY;
    if (body.groundId === mover.id) {
      const nx = body.x + mover.dx;
      const ny = body.y + mover.dy;
      const walls = [...room.solids.filter(solid => solid.kind !== 'oneway'), ...room.crates];
      if (!blocked(nx, body.y, body.w, body.h, walls) && !blocked(body.x, ny, body.w, body.h, walls) && !blocked(nx, ny, body.w, body.h, walls)) {
        body.x = nx;
        body.y = ny;
      } else {
        body.groundId = null;
      }
    }
  }
  for (const pendulum of room.pendulums || []) {
    pendulum.phase = (pendulum.phase || 0) + dt;
    const angle = Math.sin(pendulum.phase * (pendulum.speed || 1.2)) * (pendulum.amp || 0.8);
    pendulum.x = pendulum.ox + Math.sin(angle) * pendulum.length;
    pendulum.y = pendulum.oy + Math.cos(angle) * pendulum.length;
  }
  for (const roller of room.rollers || []) {
    roller.x += (roller.dir || 1) * (roller.speed || 60) * dt;
    if (roller.x < roller.min || roller.x > roller.max) {
      roller.dir = -(roller.dir || 1);
      roller.x = Math.max(roller.min, Math.min(roller.max, roller.x));
    }
  }

  const wantCrouch = Boolean(wish.crouch || (wish.y > 0 && body.grounded && !wish.jump));
  if (wantCrouch && !body.ledge && !body.rope) {
    if (!body.crouching) {
      body.y += body.h - body.crouchH;
      session.events.push('crouch');
    }
    body.h = body.crouchH;
    body.crouching = true;
  } else if (body.crouching) {
    const rise = body.standH - body.h;
    if (blocked(body.x, body.y - rise, body.w, body.standH, room.solids)) body.h = body.crouchH;
    else {
      body.y -= rise;
      body.h = body.standH;
      body.crouching = false;
    }
  }

  if (wish.x) body.facing = wish.x > 0 ? 1 : -1;
  let speed = body.crouching ? FEEL.crawl : (wish.sprint ? FEEL.run : FEEL.walk);
  if (body.sneakers) speed *= 1.12;
  if (body.sliding > 0) body.vx = body.facing * FEEL.slide;
  else body.vx = approach(body.vx, wish.x * speed, Math.abs(wish.x * speed) > Math.abs(body.vx) ? FEEL.accel : FEEL.decel, dt);
  if (wish.sprint && wish.crouch && body.grounded && body.sliding <= 0 && !body.crouching === false) {
    body.sliding = 0.18;
    body.vx = body.facing * FEEL.slide;
    session.events.push('slide');
  }
  for (const zone of room.winds) {
    if (overlaps(bodyRect(body), zone)) body.vx += zone.force * dt;
  }

  const ladder = room.ladders.find((zone) => overlaps(bodyRect(body), zone));
  const rope = room.ropes.find((zone) => overlaps(bodyRect(body), zone));
  if (rope && (wish.y < 0 || body.rope === rope.id)) {
    body.rope = rope.id;
    body.vy = 0;
    body.grounded = false;
    body.x = Math.max(rope.x - 36, Math.min(rope.x + rope.w + 24, body.x + wish.x * 120 * dt));
    session.events.push('rope');
    if (wish.jump) {
      body.rope = null;
      body.vy = -FEEL.jump;
      body.buffer = 0;
    }
  } else body.rope = null;

  if (!body.rope && ladder && wish.y) {
    body.vy = wish.y * FEEL.ladder;
    body.vx *= 0.45;
    body.ledge = false;
    session.events.push('climb');
  } else if (!body.rope && body.ledge) {
    body.vy = 0;
    body.vx = 0;
    if (wish.y < 0 || wish.jump) {
      body.ledge = false;
      body.y -= body.standH + 2;
      body.x += body.facing * 10;
      session.events.push('climb');
    }
  } else if (!body.rope && !ladder) {
    const swimming = (room.waters || []).some((zone) => overlaps(bodyRect(body), zone));
    session.inWater = swimming;
    if (swimming) {
      body.oxygen = Math.max(0, (body.oxygen ?? 10) - dt);
      body.vy += FEEL.gravity * 0.22 * dt;
      if (wish.jumpHeld || wish.y < 0) body.vy = -72;
      session.events.push('swim');
      if (body.oxygen <= 0) {
        body.oxygen = 10;
        respawn(session);
        return session.events;
      }
    } else {
      body.oxygen = 10;
      const gravity = body.umbrella && body.vy > 0 ? FEEL.gravity * 0.62 : FEEL.gravity;
      body.vy += gravity * dt;
    }
  }

  const canJump = body.buffer > 0 && (body.grounded || body.coyote > 0) && !body.crouching && !body.rope;
  const oneway = room.solids.find((solid) => solid.kind === 'oneway' && solid.id === body.groundId);
  if (wish.jump && wish.y > 0 && oneway) {
    session.drop = 0.22;
    body.grounded = false;
    body.groundId = null;
    body.buffer = 0;
    session.events.push('drop');
  } else if (canJump && !(wish.y > 0 && oneway)) {
    body.vy = -FEEL.jump;
    body.buffer = 0;
    body.coyote = 0;
    body.grounded = false;
    body.cut = false;
    body.ledge = false;
    session.events.push('jump');
  }
  if (!wish.jumpHeld && body.vy < 0 && !body.cut && !body.rope) {
    body.vy *= FEEL.jumpCut;
    body.cut = true;
  }

  if (!body.ledge && !body.rope) {
    body.x += body.vx * dt;
    for (const solid of room.solids) {
      if (solid.kind === 'oneway' || solid.kind === 'ceiling' || !overlaps(bodyRect(body), solid)) continue;
      if (body.vx > 0) body.x = solid.x - body.w;
      else if (body.vx < 0) body.x = solid.x + solid.w;
      body.vx = 0;
    }
    for (const crate of room.crates) {
      if (!overlaps(bodyRect(body), crate)) continue;
      const dir = body.x + body.w / 2 < crate.x + crate.w / 2 ? 1 : -1;
      const next = crate.x + dir * Math.max(1, Math.abs(body.vx) * dt + 1);
      if (!blocked(next, crate.y, crate.w, crate.h, room.solids)) {
        crate.x = next;
        session.events.push(dir === body.facing ? 'push' : 'pull');
      } else if (body.vx > 0) body.x = crate.x - body.w;
      else body.x = crate.x + crate.w;
    }
    const wasGrounded = body.grounded;
    const prevFeet = body.y + body.h;
    body.y += body.vy * dt;
    body.grounded = false;
    const previousGround = body.groundId;
    body.groundId = null;
    const surfaces = [
      ...room.solids,
      ...room.movers,
      ...room.crates
    ];
    for (const solid of surfaces) {
      if (!overlaps(bodyRect(body), solid)) continue;
      if (solid.kind === 'ceiling') {
        const bottom = solid.y + solid.h;
        if (body.y < bottom) {
          body.y = bottom;
          if (body.vy < 0) body.vy = 0;
        }
        continue;
      }
      if (solid.kind === 'oneway') {
        if (session.drop > 0) continue;
        if (body.vy < 0) continue;
        if (prevFeet > solid.y + 3) continue;
        body.y = solid.y - body.h;
        body.vy = 0;
        body.grounded = true;
        body.groundId = solid.id;
        continue;
      }
      if (body.vy >= 0 && body.y + body.h - solid.y < body.h) {
        body.y = solid.y - body.h;
        body.vy = 0;
        body.grounded = true;
        body.groundId = solid.id;
        if (solid.breakable) {
          solid.warn = (solid.warn || 0) + dt;
          if (solid.warn > 0.45) {
            room.solids = room.solids.filter((item) => item !== solid);
            session.events.push('break');
          }
        }
      } else if (body.vy < 0 && solid.kind !== 'crate') {
        body.y = solid.y + solid.h;
        body.vy = 0;
      }
    }
    if (body.grounded && !wasGrounded) session.events.push('land');
    if (!body.grounded && body.groundId == null) body.groundId = previousGround && session.drop > 0 ? null : body.groundId;

    if (!body.grounded && body.vy > 0 && wish.y < 0 && session.level.ledge) {
      const ahead = body.facing * 8;
      const chest = { x: body.x + ahead, y: body.y + 6, w: body.w, h: 8 };
      const above = { x: body.x + ahead, y: body.y - 12, w: body.w, h: 8 };
      const wall = room.solids.find((solid) => solid.kind !== 'oneway' && solid.kind !== 'ceiling' && overlaps(chest, solid));
      const clear = !room.solids.some((solid) => overlaps(above, solid));
      if (wall && clear) {
        body.ledge = true;
        body.vy = 0;
        body.y = wall.y - 8;
        session.events.push('ledge');
      }
    }
    if (session.level.wallJump && !body.grounded && !body.ledge && wish.jump && !ladder) {
      const side = body.facing > 0
        ? { x: body.x + body.w, y: body.y + 4, w: 3, h: body.h - 8 }
        : { x: body.x - 3, y: body.y + 4, w: 3, h: body.h - 8 };
      if (room.solids.some((solid) => solid.kind !== 'oneway' && overlaps(side, solid))) {
        body.vy = -FEEL.jump;
        body.vx = -body.facing * 140;
        body.facing *= -1;
        session.events.push('wall');
      }
    }
  }

  if (Math.abs(body.vx) > 8) session.events.push('move');

  for (const enemy of room.enemies) {
    if (!enemy.alive) continue;
    stepEnemy(enemy, dt, body);
    const hit = { x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h };
    if (!overlaps(bodyRect(body), hit)) continue;
    const stomp = body.vy > 40 && body.y + body.h - enemy.y < 12;
    if (stomp) {
      enemy.alive = false;
      body.vy = -180;
      session.events.push('stomp');
    } else hurt(session, enemy.x);
    if(session.events.includes('respawn')) return session.events;
  }

  for (const fall of room.falls) {
    const near = body.x > fall.x - 24 && body.x < fall.x + fall.w + 24 && body.y > fall.oy;
    if (!fall.falling && near) fall.falling = true;
    if (!fall.falling) continue;
    fall.vy = (fall.vy || 0) + FEEL.gravity * dt;
    fall.y += fall.vy * dt;
    if (overlaps(bodyRect(body), fall)) hurt(session, fall.x);
    if(session.events.includes('respawn')) return session.events;
    if (fall.y > room.kill) {
      fall.y = fall.oy;
      fall.vy = 0;
      fall.falling = false;
    }
  }

  for (const flag of room.checkpoints) {
    if (overlaps(bodyRect(body), flag) && flag.spawn && Number.isFinite(flag.spawn.x) && Number.isFinite(flag.spawn.y) && (!Number.isFinite(room.kill) || flag.spawn.y + FEEL.standH < room.kill) && !blocked(flag.spawn.x, flag.spawn.y, FEEL.width, FEEL.standH, [...room.solids, ...room.crates])) {
      body.checkpoint = { x: flag.spawn.x, y: flag.spawn.y, room: session.roomId };
    }
  }
  for (const pickup of room.pickups) {
    if (session.collected.has(pickup.id)) continue;
    if (overlaps(bodyRect(body), pickup)) collect(session, pickup);
  }

  const trap = room.trapdoors.find((door) => overlaps(bodyRect(body), door));
  if (trap && body.grounded && (wish.crouch || wish.y > 0) && !wish.jump) session.holdTrap += dt;
  else session.holdTrap = 0;
  if (trap && session.holdTrap > 0.35 && session.level.rooms[trap.to]) {
    enterRoom(session, trap.to, true);
    session.events.push('trap');
    return session.events;
  }

  const stair = room.exits.find((door) => door.to && overlaps(bodyRect(body), door));
  if (stair && session.level.rooms[stair.to] && ready(session, stair.need)) {
    enterRoom(session, stair.to, true);
    session.events.push('room');
    return session.events;
  }

  const goal = room.exits.find((door) => !door.to && overlaps(bodyRect(body), door));
  if (goal && ready(session, goal.need || session.level.need)) {
    session.won = true;
    if (session.best == null || session.time < session.best) session.best = session.time;
    session.done = true;
    session.events.push('win');
  }

    if (body.y > room.kill) {
      if (body.oxygen != null) body.oxygen = 10;
      respawn(session);
      return session.events;
    }
    for (const pendulum of room.pendulums || []) {
      if (overlaps(bodyRect(body), { x: pendulum.x, y: pendulum.y, w: pendulum.w || 14, h: pendulum.h || 14 })) {
        hurt(session, pendulum.x);
        if(session.events.includes('respawn')) return session.events;
      }
    }
    for (const roller of room.rollers || []) {
      if (overlaps(bodyRect(body), roller)) hurt(session, roller.x);
      if(session.events.includes('respawn')) return session.events;
    }

  session.hint = '';
  for (const zone of room.tutorials) {
    if (!overlaps(bodyRect(body), zone)) continue;
    if (!session.tutorials[zone.id]) {
      session.hint = zone.text;
      if (!session.journal.includes(zone.text)) {
        session.journal.push(zone.text);
        session.events.push('hint');
      }
    }
    if (session.events.includes(zone.on) || (zone.on === 'crouch' && wish.crouch && body.grounded)) session.tutorials[zone.id] = true;
  }
  return session.events;
}

function ready(session, need) {
  if (!need || !need.length) return true;
  return need.every((id) => session.collected.has(id));
}

function stepEnemy(enemy, dt, body) {
  if (enemy.kind === 'sleepy' && !enemy.awake) {
    if (Math.abs(enemy.x - body.x) < 64) enemy.awake = true;
    return;
  }
  if (enemy.kind === 'watcher') {
    const see = Math.abs(enemy.x - body.x) < 100 && Math.abs(enemy.y - body.y) < 36;
    enemy.wind = see ? (enemy.wind || 0) + dt : 0;
    if (enemy.wind > 0.4) enemy.x += Math.sign(body.x - enemy.x || 1) * 86 * dt;
    return;
  }
  if (enemy.kind === 'flying') {
    enemy.phase = (enemy.phase || 0) + dt * 3;
    enemy.x += (enemy.dir || 1) * 42 * dt;
    enemy.y = enemy.oy + Math.sin(enemy.phase) * 12;
    if (enemy.x < enemy.min || enemy.x > enemy.max) enemy.dir = -(enemy.dir || 1);
    return;
  }
  const speed = enemy.kind === 'rolling' ? 72 : enemy.kind === 'crawler' ? 32 : 36;
  enemy.x += (enemy.dir || 1) * speed * dt;
  if (enemy.x < enemy.min || enemy.x > enemy.max) {
    enemy.dir = -(enemy.dir || 1);
    enemy.x = Math.max(enemy.min, Math.min(enemy.max, enemy.x));
  }
  if (enemy.kind === 'bouncer') {
    enemy.hop = (enemy.hop || 1) - dt;
    enemy.vy = (enemy.vy || 0) + FEEL.gravity * dt;
    if (enemy.hop <= 0 && enemy.y >= enemy.oy - 1) {
      enemy.vy = -150;
      enemy.hop = 1.15;
    }
    enemy.y += enemy.vy * dt;
    if (enemy.y > enemy.oy) {
      enemy.y = enemy.oy;
      enemy.vy = 0;
    }
  }
}

export function playToWin(level, seconds = 50) {
  const session = createSession(level);
  let stuck = 0;
  let lastX = session.body.x;
  let lastY = session.body.y;
  const step = 1 / 60;
  for (let t = 0; t < seconds && !session.won; t += step) {
    const wish = pilot(session);
    stepSession(session, wish, step);
    if (Math.abs(session.body.x - lastX) < 0.2 && Math.abs(session.body.y - lastY) < 0.2) stuck += step;
    else {
      stuck = 0;
      lastX = session.body.x;
      lastY = session.body.y;
    }
    if (stuck > 1.2) {
      const above = (session.room.ladders || []).find((zone) => zone.y + zone.h > session.body.y);
      const toward = above && above.x + above.w / 2 < session.body.x ? -1 : 1;
      stepSession(session, { x: toward, y: above ? -1 : 0, jump: !above, jumpHeld: true, crouch: false, sprint: true }, step);
      stuck = 0;
    }
  }
  return session;
}

function pilot(session) {
  const body = session.body;
  const room = session.room;
  const pending = (room.pickups || []).filter((item) => !item.side && !session.collected.has(item.id));
  const goal = pending[0] || (room.exits || []).find((door) => !door.to) || { x: body.x + 40, y: body.y };
  const ladders = room.ladders || [];
  const reaches = (zone) => zone.y <= goal.y + 20 && zone.y + zone.h >= body.y - 4;
  const riding = ladders.find((zone) => overlaps(bodyRect(body), zone) && reaches(zone) && zone.y + 4 < body.y);
  const shaft = !riding
    ? ladders.filter((zone) => reaches(zone) && zone.y + zone.h > body.y)
      .sort((a, b) => Math.abs(a.x - body.x) - Math.abs(b.x - body.x))[0]
    : null;
  const aimX = shaft ? shaft.x + shaft.w / 2 : goal.x;
  const dir = aimX > body.x + 8 ? 1 : aimX < body.x - 8 ? -1 : 0;
  const wish = { x: dir, y: 0, jump: false, jumpHeld: false, crouch: false, sprint: false, tool: false };
  const stand = { x: body.x + dir * 10, y: body.y, w: body.w, h: body.standH };
  const low = { x: body.x + dir * 10, y: body.y + body.standH - body.crouchH, w: body.w, h: body.crouchH };
  const ceiling = room.solids.some((solid) => solid.kind === 'ceiling' && overlaps(stand, solid));
  const crawlFits = !room.solids.some((solid) => solid.kind !== 'oneway' && overlaps(low, solid));
  if (ceiling && crawlFits) wish.crouch = true;
  const feet = body.y + body.h + 1;
  if (body.grounded && !supportUnder(session, body.x + dir * 16, feet, body.w)) {
    wish.jump = true;
    wish.jumpHeld = true;
  }
  if (!body.grounded && body.vy < 0) wish.jumpHeld = true;
  if (session.inWater) wish.jumpHeld = true;
  const threat = room.enemies.some((enemy) => enemy.alive && Math.abs(enemy.x - body.x) < 26 && Math.abs(enemy.y - body.y) < 24);
  if (threat && !ceiling) wish.jump = true;
  if (riding) {
    wish.y = -1;
    wish.x = 0;
  }
  return wish;
}

export function snapshot(session) {
  return {
    version: 1,
    collected: [...session.collected],
    sides: [...session.sides],
    rewards: session.rewards.slice(),
    tutorials: { ...session.tutorials },
    journal: session.journal.slice(),
    done: session.done,
    best: session.best
  };
}

const PALETTES = {
  marsa: { sky: '#8FB8C9', sea: '#3D7A8C', wall: '#F4F1EA', door: '#2E6BFF', leaf: '#2F6B45', accent: '#FF69B4' },
  pine: { sky: '#9BB7A4', sea: '#1E3A32', wall: '#6E5344', door: '#C6BA9E', leaf: '#1B4D32', accent: '#FF69B4' },
  concrete: { sky: '#9AA0A4', sea: '#5E6668', wall: '#B7B9B3', door: '#454B47', leaf: '#00FF68', accent: '#FF69B4' },
  dorcol: { sky: '#8E97A3', sea: '#3E4650', wall: '#C4B8A8', door: '#6E4B3A', leaf: '#D0D2CC', accent: '#FF69B4' }
};

export function drawSession(g, session, width, height) {
  const room = session.room;
  const body = session.body;
  const palette = PALETTES[room.palette] || PALETTES.marsa;
  const targetX = Math.max(0, Math.min(room.w - width, body.x - width * 0.4));
  const targetY = Math.max(0, Math.min(room.h - height, body.y - height * 0.55));
  const previous = session.camera;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snap = reduced || !previous || previous.room !== session.roomId || Math.abs(previous.x-targetX)>width || Math.abs(previous.y-targetY)>height;
  const blend = 1-Math.exp(-12*(session.renderDt || 1/60));
  session.camera = {room:session.roomId,x:snap?targetX:previous.x+(targetX-previous.x)*blend,y:snap?targetY:previous.y+(targetY-previous.y)*blend};
  const camX = Math.round(session.camera.x), camY = Math.round(session.camera.y);
  g.imageSmoothingEnabled = false;
  g.fillStyle = palette.sky;
  g.fillRect(0, 0, width, height);
  if (!room.dark) {
    g.fillStyle = '#C5C8C0';
    const drift = Math.round((session.time * 8) % 48);
    for (let i = 0; i < 10; i += 1) {
      const bh = 16 + ((i * 19) % 28);
      g.fillRect(i * 48 - drift, 36, 34, bh);
      g.fillStyle = '#477E9B';
      g.fillRect(i * 48 - drift + 6, 42, 6, 6);
      g.fillStyle = '#E7F2F4';
      g.fillRect(i * 48 - drift + 18, 44, 5, 5);
      g.fillStyle = '#C5C8C0';
    }
  }
  g.fillStyle = palette.sea;
  g.fillRect(0, height - 48, width, 48);
  g.fillStyle = 'rgba(255,255,255,0.25)';
  const wave = Math.round(Math.sin(session.time * 2) * 3);
  g.fillRect(0, height - 48 + wave, width, 2);
  g.save();
  g.globalAlpha = 0.25;
  for (let i = -1; i < Math.ceil(width / 42) + 2; i += 1) {
    const x = i * 42 - (camX * 0.18 % 42);
    const bh = 24 + ((i + 20) * 17 % 43);
    g.fillStyle = palette.wall;
    g.fillRect(x, height - 48 - bh, 35, bh);
    g.fillStyle = palette.sky;
    for (let j = 5; j < bh - 4; j += 9) {
      g.fillRect(x + 5, height - 48 - bh + j, 5, 4);
      g.fillRect(x + 19, height - 48 - bh + j, 5, 4);
    }
  }
  g.restore();
  if(!room.dark && ['B34','T15'].includes(session.level.id)){
    panorama(g,session.level.id==='B34'?'belgrade':'tunis');
    g.fillStyle='#14182e42';g.fillRect(0,0,width,height);
  }
  const drawRect = (node, color) => {
    g.fillStyle = color;
    g.fillRect(node.x - camX, node.y - camY, node.w, node.h);
  };
  for (const solid of room.solids) {
    if (solid.kind === 'ceiling') drawRect(solid, '#D8D4CC');
    else if (solid.breakable) drawRect(solid, solid.warn ? '#C47A4A' : palette.wall);
    else drawRect(solid, palette.wall);
    g.strokeStyle = '#626862';
    g.strokeRect(solid.x - camX, solid.y - camY, solid.w, solid.h);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(solid.x - camX, solid.y - camY, solid.w, 2);
    g.fillStyle = 'rgba(16,36,22,0.18)';
    for (let row = 6; row < solid.h; row += 6) {
      g.fillRect(solid.x - camX, solid.y - camY + row, solid.w, 1);
    }
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = 8; x < solid.w - 3; x += 16) {
      g.fillRect(solid.x - camX + x, solid.y - camY + 4, 1, Math.max(0, Math.min(solid.h - 4, 8)));
    }
  }
  for (const water of room.waters || []) {
    g.fillStyle = 'rgba(61,122,140,0.55)';
    g.fillRect(water.x - camX, water.y - camY, water.w, water.h);
    g.strokeStyle = '#E7F2F4';
    g.beginPath();
    const crest = water.y - camY + 4 + Math.sin(session.time * 2) * 2;
    g.moveTo(water.x - camX, crest);
    g.lineTo(water.x + water.w - camX, crest);
    g.stroke();
  }
  for (const piece of room.decor || []) drawRect(piece, piece.color || '#6E5344');
  for (const bird of room.birds || []) {
    g.fillStyle = '#F4F1EA';
    g.fillRect(bird.x - camX, bird.y - camY, 6, 3);
  }
  for (const mover of room.movers) drawRect(mover, '#E7D27A');
  for (const roller of room.rollers || []) drawRect(roller, '#454B47');
  for (const pendulum of room.pendulums || []) {
    g.strokeStyle = '#6E5344';
    g.beginPath();
    g.moveTo(pendulum.ox - camX, pendulum.oy - camY);
    g.lineTo(pendulum.x - camX, pendulum.y - camY);
    g.stroke();
    g.fillStyle = '#C6BA9E';
    g.fillRect(pendulum.x - camX, pendulum.y - camY, pendulum.w || 14, pendulum.h || 14);
  }
  for (const crate of room.crates) {
    drawRect(crate,'#8C6239');g.strokeStyle='#6E5344';g.strokeRect(crate.x-camX,crate.y-camY,crate.w,crate.h);
    g.beginPath();g.moveTo(crate.x-camX+2,crate.y-camY+2);g.lineTo(crate.x-camX+crate.w-2,crate.y-camY+crate.h-2);g.stroke();
  }
  for(const flag of room.checkpoints){
    const x=flag.x-camX,y=flag.y-camY;
    g.fillStyle='#777D77';g.fillRect(x,y,2,flag.h);
    const active=body.checkpoint?.room===session.roomId&&body.checkpoint?.x===flag.spawn.x&&body.checkpoint?.y===flag.spawn.y;
    g.fillStyle=active?'#00FF68':'#D0D2CC';g.fillRect(x+2,y,Math.min(12,flag.w),7);
  }
  for (const rope of room.ropes) drawRect(rope, '#C6BA9E');
  for (const ladder of room.ladders) {
    g.strokeStyle = '#454B47';
    g.strokeRect(ladder.x - camX, ladder.y - camY, ladder.w, ladder.h);
    for(let y=5;y<ladder.h;y+=8)g.fillRect(ladder.x-camX,ladder.y-camY+y,ladder.w,2);
  }
  for (const zone of room.winds) {
    g.fillStyle = '#00FF68';
    g.fillRect(zone.x - camX, zone.y - camY + 8, 10, 3);
    g.fillRect(zone.x - camX + 8, zone.y - camY + 8, 10, 3);
  }
  for (const fall of room.falls) drawRect(fall, '#6E5344');
  for (const enemy of room.enemies) {
    if (!enemy.alive) continue;
    const ex=Math.round(enemy.x-camX),ey=Math.round(enemy.y-camY),ew=enemy.w,eh=enemy.h;
    const tick=reduced?0:Math.floor(session.time*8)%2;
    g.save();g.translate(ex,ey);
    g.fillStyle=enemy.kind==='watcher'?(enemy.wind>0.2?'#FF69B4':'#596A57'):enemy.kind==='flying'?'#75659B':enemy.kind==='rolling'?'#626862':enemy.kind==='bouncer'?'#B76D4D':'#47634C';
    g.fillRect(1,2,Math.max(1,ew-2),Math.max(1,eh-3));
    g.fillRect(3,0,Math.max(1,ew-6),3);
    if(enemy.kind==='flying'){
      g.fillStyle='#D0D2CC';g.fillRect(0,tick?0:3,4,3);g.fillRect(ew-4,tick?0:3,4,3);
    }else if(enemy.kind==='rolling'){
      g.fillStyle='#A4AAA2';g.fillRect(ew/2-1,2,2,Math.max(2,eh-4));g.fillRect(2,eh/2-1,Math.max(2,ew-4),2);
    }else{
      g.fillStyle='#454B47';g.fillRect(1,eh-3,3,2+tick);g.fillRect(ew-4,eh-3,3,3-tick);
    }
    g.fillStyle='#F4F1EA';g.fillRect(3,4,2,2);g.fillRect(ew-5,4,2,2);
    if(enemy.kind==='watcher'&&enemy.wind>0){g.fillStyle='#FF69B4';g.fillRect(0,-4,ew*Math.min(1,enemy.wind/0.4),2);}
    g.restore();
  }
  for (const pickup of room.pickups) {
    if (session.collected.has(pickup.id)) continue;
    g.fillStyle = pickup.side ? '#42A5FF' : palette.accent;
    const x=pickup.x-camX,y=pickup.y-camY,w=pickup.w,h=pickup.h;
    g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w,y+h/2);g.lineTo(x+w/2,y+h);g.lineTo(x,y+h/2);g.closePath();g.fill();
    g.fillStyle='#F4F1EA';g.fillRect(x+w/2-1,y+2,2,2);
  }
  for(const trap of room.trapdoors || []){
    const x=trap.x-camX,y=trap.y-camY;
    g.fillStyle='#454B47';g.fillRect(x,y,trap.w,Math.min(4,trap.h));
    g.fillStyle='#A4AAA2';for(let i=2;i<trap.w;i+=5)g.fillRect(x+i,y,1,Math.min(4,trap.h));
  }
  for (const door of room.exits) {
    g.strokeStyle = door.to ? '#42A5FF' : '#FF69B4';
    g.strokeRect(door.x - camX, door.y - camY, door.w, door.h);
  }
  if (session.actor) {
    const pose = body.crouching ? 'crouch' : !body.grounded ? (body.vy < 0 ? 'jump' : 'fall') : Math.abs(body.vx) > 120 ? 'run' : Math.abs(body.vx) > 4 ? 'walk' : 'idle';
    session.actor.set(pose);
    session.actor.face(body.facing || 1, 0);
    session.actor.step(session.renderDt || 0);
    g.save();
    g.translate(Math.round(body.x - camX + body.w / 2), Math.round(body.y - camY - 4));
    g.scale(body.facing < 0 ? -1 : 1, 1);
    if (body.invuln > 0) g.globalAlpha = 0.55;
    session.actor.draw(g, -8, 0, 1);
    g.restore();
  } else {
    const bx=Math.round(body.x-camX),by=Math.round(body.y-camY),bw=body.w,bh=body.h;
    const moving=Math.abs(body.vx||0)>8;
    const stride=moving&&body.grounded&&!reduced?Math.floor(session.time*10)%2:0;
    g.fillStyle='rgba(8,14,9,.2)';g.fillRect(bx-1,by+bh,bw+2,2);
    g.fillStyle=body.invuln>0?'#F4F1EA':'#102416';g.fillRect(bx+2,by,bw-4,Math.max(4,bh-2));
    g.fillStyle='#C6BA9E';g.fillRect(bx+3,by+2,Math.max(2,bw-6),Math.min(5,bh/3));
    g.fillStyle=palette.accent;g.fillRect(bx+2,by+Math.floor(bh/2),bw-4,Math.max(2,Math.floor(bh/3)));
    g.fillStyle='#454B47';g.fillRect(bx+1,by+bh-3,Math.max(2,bw/2-1),3-stride);g.fillRect(bx+Math.floor(bw/2),by+bh-3,Math.max(2,bw/2-1),2+stride);
  }
  g.strokeStyle = '#00FF68';
  g.strokeRect(body.x - camX - 1, body.y - camY - 1, body.w + 2, body.h + 2);
  if (!session.body.lamp && room.dark) {
    g.fillStyle = 'rgba(8,14,9,0.45)';
    const cx=body.x-camX+body.w/2,cy=body.y-camY+body.h/2;
    const shade=g.createRadialGradient(cx,cy,12,cx,cy,65);
    shade.addColorStop(0,'rgba(8,14,9,0)');shade.addColorStop(1,'rgba(8,14,9,0.65)');
    g.fillStyle=shade;g.fillRect(0,0,width,height);
  }
  if(!reduced)for(const p of session.fx||[]){
    g.save();g.globalAlpha=Math.min(1,p.life*4);g.fillStyle=p.color;g.fillRect(Math.round(p.x-camX),Math.round(p.y-camY),2,2);g.restore();
  }
  g.fillStyle = '#102416';
  g.fillRect(0, height - 36, width, 36);
  g.fillStyle = '#F4F1EA';
  g.font = '11px ui-monospace, monospace';
  if (session.mark) {
    const next = (room.pickups || []).find((item) => !item.side && !session.collected.has(item.id));
    if (next) {
      g.strokeStyle = '#00FF68';
      g.beginPath();
      g.moveTo(body.x + body.w / 2 - camX, body.y - camY);
      g.lineTo(next.x + 8 - camX, next.y + 8 - camY);
      g.stroke();
    }
  }
  const air = session.inWater ? ` air ${Math.ceil(body.oxygen)}` : '';
  const line = session.hint || `${session.level.title}  hearts ${body.hp}${air}  ${CONTROL_LINE}`;
  gfLabel(g, line.slice(0, 92), 8, height - 16);
  const active=[body.sneakers?'SHOES':'',body.umbrella?'GLIDE':'',body.lamp?'LIGHT':''].filter(Boolean);
  if(active.length){g.font='8px monospace';g.fillStyle='#102416';g.fillRect(4,22,active.join(' | ').length*5+10,12);g.fillStyle='#00FF68';gfLabel(g, active.join(' | '),8,31);}
  if(session.powerNotice&&session.time<session.powerNotice.until){
    const msg=session.powerNotice.text;g.font='9px monospace';const w=Math.min(width-12,g.measureText(msg).width+12);g.fillStyle='#102416';g.fillRect((width-w)/2,42,w,15);g.fillStyle='#00FF68';gfLabel(g, msg,(width-w)/2+6,53,w-12);
  }
}

function startBed(levelId, sharedOutput) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let gain = null;
  let oscs = [];
  let owned = false;
  let wanted = null;

  function level(next) {
    if (!gain || !ctx || ctx.state === 'closed') return;
    if (wanted === next) return;
    wanted = next;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(next, now + 0.04);
  }

  function build(context, destination) {
    ctx = context;
    gain = ctx.createGain();
    gain.gain.value = 0;
    const split = ctx.createChannelMerger(2);
    const tones = levelId === 'B34' ? [[70, 0], [196, 1]] : [[96, 0], [140, 1]];
    for (const [freq, channel] of tones) {
      const osc = ctx.createOscillator();
      osc.type = levelId === 'B34' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const pan = ctx.createGain();
      pan.gain.value = 0.6;
      osc.connect(pan);
      pan.connect(split, 0, channel);
      osc.start();
      oscs.push(osc);
    }
    split.connect(gain);
    gain.connect(destination);
  }

  function ensure() {
    if (ctx && ctx.state !== 'closed' && gain) return true;
    const shared = typeof sharedOutput === 'function' ? sharedOutput() : null;
    if (shared && shared.ctx && shared.ctx.state !== 'closed' && shared.destination) {
      owned = false;
      build(shared.ctx, shared.destination);
      return true;
    }
    if (!Ctx) return false;
    owned = true;
    const created = new Ctx();
    build(created, created.destination);
    return true;
  }

  return {
    arm(audible) {
      try {
        if (!ensure()) return false;
        resumeInGesture(ctx);
        wanted = null;
        level(audible ? 0.08 : 0);
        return true;
      } catch {
        return false;
      }
    },
    effect(event, pan=0) {
      if(!ctx || ctx.state!=='running' || !gain || wanted!==0.08) return;
      const key=event.startsWith('collect:')?'collect':event;
      const notes={jump:[220,440,.09],land:[95,48,.055],hurt:[180,65,.16],stomp:[140,75,.09],break:[120,55,.08],collect:[660,990,.12],win:[440,880,.28]};
      const spec=notes[key];if(!spec)return;
      try {
        const t=ctx.currentTime,osc=ctx.createOscillator(),env=ctx.createGain();
        osc.type=key==='hurt'?'triangle':'sine';
        osc.frequency.setValueAtTime(spec[0],t);osc.frequency.exponentialRampToValueAtTime(spec[1],t+spec[2]);
        env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(.24,t+.008);env.gain.exponentialRampToValueAtTime(.001,t+spec[2]);
        osc.connect(env);const stereo=ctx.createStereoPanner?ctx.createStereoPanner():null;
        if(stereo){stereo.pan.value=Math.max(-.5,Math.min(.5,pan));env.connect(stereo);stereo.connect(gain);}else env.connect(gain);
        osc.onended=()=>{osc.disconnect();env.disconnect();if(stereo)stereo.disconnect();};
        osc.start(t);osc.stop(t+spec[2]+.01);
      }catch{/* Audio is optional. */}
    },
    muted(off) {
      try { level(off ? 0 : 0.08); } catch { /* A blocked audio device leaves the picture and the captions. */ }
    },
    stop() {
      for (const osc of oscs) {
        try { osc.stop(); } catch { /* ended */ }
      }
      oscs = [];
      if (gain) {
        try { gain.disconnect(); } catch { /* already disconnected */ }
      }
      gain = null;
      wanted = null;
      if (owned && ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
      ctx = null;
    }
  };
}

export function mountPlatform(canvas, level, options = {}) {
  const g = canvas.getContext('2d');
  const session = createSession(level, options.saved || {});
  session.toolLine = options.toolLine || '';
  session.intro = options.intro || '';
  const bed = startBed(level.id, options.output || null);
  if (options.actorId) session.actor = createActor(options.actorId, true);
  if (bed && options.audible && options.audible()) bed.arm(true);
  let last = performance.now();
  let raf = 0;
  let gone = false;
  const keys = new Set();
  const pads = {};

  function wish() {
    const left = keys.has('left') || pads.left;
    const right = keys.has('right') || pads.right;
    const up = keys.has('up') || pads.up;
    const down = keys.has('down') || pads.down || keys.has('crouch') || pads.crouch;
    const jumpDown = keys.has('jump') || pads.jump;
    return {
      x: (right ? 1 : 0) - (left ? 1 : 0),
      y: (down ? 1 : 0) - (up ? 1 : 0),
      jump: jumpEdge(),
      jumpHeld: jumpDown,
      crouch: down || keys.has('crouch'),
      sprint: keys.has('sprint') || pads.sprint,
      tool: keys.has('tool')
    };
  }

  let jumpWas = false;
  let jumpTap = false;
  function jumpEdge() {
    const down = keys.has('jump') || pads.jump;
    const edge = jumpTap || (down && !jumpWas);
    jumpTap = false;
    jumpWas = down;
    return edge;
  }

  function onKey(event) {
    const map = {
      ArrowLeft: 'left', a: 'left', A: 'left', q: 'left', Q: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
      ArrowUp: 'up', w: 'up', W: 'up', z: 'up', Z: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ' ': 'jump', Enter: 'jump', Shift: 'sprint', c: 'crouch', C: 'crouch', l: 'tool', L: 'tool'
    };
    const name = map[event.key];
    if (!name) return;
    if(event.type==='keydown' && (document.body.dataset.paused==='yes' || event.target?.closest?.('input,textarea,select,[contenteditable=true]'))) return;
    event.preventDefault();
    if (event.type === 'keydown') keys.add(name);
    else keys.delete(name);
  }

  function tick(now) {
    if (gone) return;
    const paused = document.body.dataset.paused === 'yes' || document.hidden || Boolean(document.querySelector('dialog[open]'));
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (bed) bed.muted(paused || document.hidden || !options.muted || options.muted());
    if (paused) releaseAll();
    if (!paused && !session.won) {
      stepSession(session, wish(), dt);
      const fx=session.fx||(session.fx=[]);
      if(session.fxRoom!==session.roomId){fx.length=0;session.fxRoom=session.roomId;}
      for(const p of fx){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;}
      session.fx=fx.filter(p=>p.life>0);
      const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!reduced)for(const event of session.events){
        const collect=event.startsWith('collect:');
        if(!collect&&!['land','hurt','stomp','break','jump'].includes(event))continue;
        const color=collect?'#00FF68':event==='hurt'?'#FF69B4':'#D0D2CC';
        for(let i=0;i<6&&session.fx.length<48;i++)session.fx.push({x:session.body.x+session.body.w/2,y:session.body.y+session.body.h,vx:(i-2.5)*22,vy:-20-(i%3)*18,life:.28+i*.025,color});
      }
      if(bed && !document.hidden && options.muted && !options.muted() && options.audible && options.audible()){
        const pan=session.camera?(session.body.x-session.camera.x)/canvas.width-.5:0;
        for(const event of new Set(session.events))bed.effect(event,pan);
      }
      const wonNow = session.events.includes('win');
      if (session.events.includes('hint') && options.onJournal) options.onJournal(session.journal[session.journal.length - 1]);
      for (const reward of session.events.filter(event=>event.startsWith('reward:'))) {
        if(options.onReward) options.onReward(reward.slice(7),snapshot(session));
      }
      if (options.onProgress) options.onProgress(snapshot(session));
      if (wonNow && options.onWin) options.onWin(snapshot(session));
      if (gone) return;
    }
    if (options.muted) session.muted = options.muted();
    session.renderDt = dt;
    drawSession(g, session, canvas.width, canvas.height);
    canvas.dataset.x = String(Math.round(session.body.x));
    canvas.dataset.y = String(Math.round(session.body.y));
    canvas.dataset.won = session.won ? 'yes' : 'no';
    canvas.dataset.room = session.roomId;
    raf = requestAnimationFrame(tick);
  }

  function releaseAll() { keys.clear(); for (const name of Object.keys(pads)) pads[name] = false; jumpWas = false; jumpTap = false; }
  window.addEventListener('blur', releaseAll);
  window.addEventListener('focus', releaseAll);
  document.addEventListener('visibilitychange', releaseAll);
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  const pad = document.createElement('div');
  pad.className = 'controls';
  for (const [label, name, symbol] of [['Left', 'left', '←'], ['Right', 'right', '→'], ['Up', 'up', '↑'], ['Jump', 'jump', 'SPACE'], ['Down', 'down', '↓'], ['Run', 'sprint', 'SHIFT']]) {
    const button = document.createElement('button');
    button.type = 'button';
    keycap(button, symbol, label);
    const on = (event) => {
      event.preventDefault();
      pads[name] = true;
      if (name === 'jump') jumpTap = true;
    };
    const off = () => { pads[name] = false; };
    button.style.touchAction = 'none';
    button.addEventListener('pointerdown', (event) => { on(event); button.setPointerCapture(event.pointerId); });
    button.addEventListener('pointerup', off);
    button.addEventListener('pointerleave', off);
    button.addEventListener('pointercancel', off);
    button.addEventListener('lostpointercapture', off);
    pad.append(button);
  }
  canvas.insertAdjacentElement('afterend', pad);
  raf = requestAnimationFrame(tick);

  return {
    session,
    armAudio(audible) { if (bed) bed.arm(Boolean(audible)); },
    stop() {
      gone = true;
      if (bed) bed.stop();
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', releaseAll);
      window.removeEventListener('focus', releaseAll);
      document.removeEventListener('visibilitychange', releaseAll);
      pad.remove();
      releaseAll();
    }
  };
}
