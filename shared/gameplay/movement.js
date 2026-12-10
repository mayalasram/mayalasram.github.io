import { blockedAt, resolveX, resolveY, overlaps } from './collision.js';
import { FEEL } from './params.js';

export function createBody(x, y, params = FEEL) {
  return {
    x, y,
    w: params.width,
    h: params.standH,
    standH: params.standH,
    crouchH: params.crouchH,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyote: 0,
    buffer: 0,
    crouching: false,
    sliding: 0,
    dodge: 0,
    cut: false,
    invuln: 0,
    hp: 3,
    latch: 0,
    checkpoint: { x, y }
  };
}

function approach(value, target, rate, dt) {
  if (value < target) return Math.min(target, value + rate * dt);
  if (value > target) return Math.max(target, value - rate * dt);
  return value;
}

export function stepActor(body, wish, dt, world, params = FEEL) {
  const events = [];
  body.latch = Math.max(0, body.latch - dt);
  body.invuln = Math.max(0, body.invuln - dt);
  body.dodge = Math.max(0, body.dodge - dt);
  if (!body.grounded) body.coyote = Math.max(0, body.coyote - dt);
  else body.coyote = params.coyote;
  if (wish.jump) body.buffer = params.buffer;
  else body.buffer = Math.max(0, body.buffer - dt);

  const wantCrouch = Boolean(wish.crouch || (wish.y > 0 && body.grounded));
  if (wantCrouch) {
    if (!body.crouching) body.y += body.h - body.crouchH;
    body.h = body.crouchH;
    body.crouching = true;
  } else if (body.crouching) {
    const rise = body.standH - body.h;
    if (blockedAt(body.x, body.y - rise, body.w, body.standH, world.solids)) {
      body.h = body.crouchH;
    } else {
      body.y -= rise;
      body.h = body.standH;
      body.crouching = false;
    }
  }

  if (wish.x) body.facing = wish.x > 0 ? 1 : -1;
  const speed = body.crouching ? params.crawl : (wish.sprint ? params.run : params.walk);
  const target = wish.x * speed;
  const rate = Math.abs(target) > Math.abs(body.vx) ? params.accel : params.decel;
  if (body.dodge <= 0) body.vx = approach(body.vx, target, rate, dt);
  if (wish.dodge && body.grounded && body.dodge <= 0 && !body.crouching) {
    body.dodge = params.dodgeTime;
    body.vx = body.facing * params.dodgeSpeed;
    body.sliding = 0.16;
    events.push('dodge');
  }
  body.sliding = Math.max(0, body.sliding - dt);

  const inWater = (world.waters || []).some((zone) => overlaps(body, zone));
  const ladder = (world.ladders || []).find((zone) => overlaps(body, zone));
  if (body.buffer > 0 && (body.grounded || body.coyote > 0) && !body.crouching && !ladder) {
    body.vy = -params.jump;
    body.buffer = 0;
    body.coyote = 0;
    body.grounded = false;
    body.cut = false;
    events.push('jump');
  }
  if (!wish.jumpHeld && body.vy < 0 && !body.cut) {
    body.vy *= params.jumpCut;
    body.cut = true;
  }
  if (ladder && wish.y) {
    body.vy = wish.y * params.ladder;
    body.vx *= 0.4;
    events.push('climb');
  } else if (inWater) {
    body.vy += params.gravity * 0.28 * dt;
    if (wish.jumpHeld) body.vy = -params.swim;
    events.push('swim');
  } else if (!ladder) {
    body.vy += params.gravity * dt;
  }

  body.x += body.vx * dt;
  resolveX(body, world.solids);
  body.y += body.vy * dt;
  const wasGround = body.grounded;
  body.grounded = resolveY(body, world.solids);
  if (body.grounded && !wasGround) events.push('land');
  if (body.grounded) {
    const spring = (world.springs || []).find((zone) => overlaps(body, zone));
    if (spring) {
      body.vy = -params.jump * 1.15;
      body.grounded = false;
      events.push('spring');
    }
  }

  if (body.y > world.kill) {
    body.x = body.checkpoint.x;
    body.y = body.checkpoint.y;
    body.vx = 0;
    body.vy = 0;
    body.hp = Math.max(0, body.hp - 1);
    body.invuln = params.invuln;
    events.push('respawn');
  }
  return events;
}
