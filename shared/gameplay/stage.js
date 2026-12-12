import {gfLabel} from '../locale/lang.mjs';
import { keycap } from '../shell/keycap.js';
import { FEEL } from './params.js';
import { createBody, stepActor } from './movement.js';
import { overlaps } from './collision.js';
import { findPassage, canUse, remember } from './transition.js';
import { createTutorials } from './tutorial.js';
import { grant } from './inventory.js';
import { talkTo } from './npc.js';
import { createInputManager } from './input-manager.js';

const tutorials = createTutorials();

export function emptyProgress() {
  return { version: 1, passages: [], tutorials: {}, quests: {}, items: [], best: {}, assist: 'normal', dialogue: 1, attempts: 0 };
}

function readProgress(raw) {
  const next = emptyProgress();
  if (!raw || raw.version !== 1) return next;
  if (Array.isArray(raw.passages)) next.passages = raw.passages.filter((id) => typeof id === 'string').slice(0, 32);
  if (raw.tutorials && typeof raw.tutorials === 'object') {
    for (const [key, value] of Object.entries(raw.tutorials)) {
      if (value === true && key.length < 40) next.tutorials[key] = true;
    }
  }
  if (raw.quests && typeof raw.quests === 'object') {
    for (const [key, value] of Object.entries(raw.quests)) {
      if (value === true) next.quests[key] = true;
    }
  }
  if (Array.isArray(raw.items)) {
    next.items = raw.items.filter((item) => item && typeof item.id === 'string').map((item) => ({
      id: item.id, name: String(item.name || item.id), text: String(item.text || ''), qty: 1, stack: 1, use: 'keep', value: 0
    })).slice(0, 16);
  }
  if (raw.best && typeof raw.best === 'object') next.best = { ...raw.best };
  if (raw.assist === 'off' || raw.assist === 'normal') next.assist = raw.assist;
  return next;
}

function stepEnemy(enemy, dt) {
  if (!enemy.alive) return;
  if (enemy.wind > 0) {
    enemy.wind -= dt;
    return;
  }
  enemy.x += enemy.dir * 36 * dt;
  if (enemy.x < enemy.min || enemy.x > enemy.max) {
    enemy.x = Math.max(enemy.min, Math.min(enemy.max, enemy.x));
    enemy.wind = 0.4;
    enemy.dir *= -1;
  }
}

export function mountStage(canvas, pack, options) {
  const g = canvas.getContext('2d');
  const input = createInputManager(options.binds);
  const progress = readProgress(options.progress);
  let scene = pack.byId[options.start || pack.street.id];
  let body = createBody(scene.spawn.x, scene.spawn.y);
  let line = '';
  let journal = false;
  let bag = false;
  let paused = false;
  let cam = 0;
  let shake = 0;
  let particles = [];
  let acc = 0;
  let last = performance.now();
  let raf = 0;
  let gone = false;
  const started = performance.now();
  const reduced = Boolean(options.reduced);

  function save() {
    if (options.onProgress) options.onProgress(progress);
  }

  function say(text) {
    line = text;
  }

  function enter(passage) {
    if (!canUse(passage, progress)) {
      say('That opening stays shut.');
      return;
    }
    if (body.latch > 0) return;
    remember(progress, passage);
    tutorials.complete('passage', progress);
    const next = pack.byId[passage.dest];
    if (!next) return;
    scene = next;
    const hp = body.hp;
    body = createBody(passage.spawn.x, passage.spawn.y);
    body.hp = hp;
    body.latch = 0.45;
    say(next.level < 0 ? 'Under the street.' : 'Back on the street.');
    if (options.onSound) options.onSound('descend');
    save();
  }

  function tick(dt) {
    const wish = paused ? { x: 0, y: 0, jump: false, jumpHeld: false, crouch: false, sprint: false, dodge: false } : input.wish();
    if (wish.pause) paused = !paused;
    if (wish.journal) journal = !journal;
    if (wish.inventory) bag = !bag;
    if (paused) return;
    if (line && wish.interact) {
      line = '';
      return;
    }
    const before = body.grounded;
    const events = stepActor(body, wish, dt, scene, FEEL);
    if (events.includes('jump')) tutorials.complete('jump', progress);
    if (events.includes('land') && !reduced) particles.push({ x: body.x, y: body.y + body.h, life: 0.25 });
    if (Math.abs(body.vx) > 8) tutorials.complete('move', progress);
    if (body.crouching) tutorials.complete('crouch', progress);
    if (events.includes('respawn')) {
      progress.attempts += 1;
      shake = reduced ? 0 : 0.25;
      const hint = tutorials.hint('pit', progress.attempts, ['The drop sends you back to the flag.']);
      if (hint) say(hint);
      if (options.onSound) options.onSound('hurt');
    }
    for (const enemy of scene.enemies) {
      stepEnemy(enemy, dt);
      if (!enemy.alive || body.invuln > 0) continue;
      const hurt = { x: body.x + 2, y: body.y + 4, w: body.w - 4, h: body.h - 6 };
      if (!overlaps(hurt, enemy)) continue;
      if (body.vy > 0 && body.y + body.h < enemy.y + 10) {
        enemy.alive = false;
        body.vy = -FEEL.stomp;
        tutorials.complete('stomp', progress);
        if (options.onSound) options.onSound('stomp');
      } else if (enemy.wind <= 0) {
        body.vx = enemy.dir * FEEL.knock;
        body.vy = -120;
        body.invuln = FEEL.invuln;
        body.hp -= 1;
        shake = reduced ? 0 : 0.2;
        if (options.onSound) options.onSound('hurt');
      }
    }
    for (const flag of scene.checkpoints) {
      if (overlaps(body, flag)) body.checkpoint = { x: flag.x, y: flag.y - 8 };
    }
    if (scene.pickup && !progress.items.some((item) => item.id === scene.pickup.id) && overlaps(body, scene.pickup)) {
      grant(progress, scene.pickup);
      const elapsed = (performance.now() - started) / 1000;
      if (!progress.best[scene.id] || elapsed < progress.best[scene.id]) progress.best[scene.id] = Math.round(elapsed * 10) / 10;
      tutorials.complete('item', progress);
      say('Picked up. It stays in this save.');
      save();
    }
    if (scene.npc && wish.interact && Math.abs(body.x - scene.npc.x) < 28) {
      say(talkTo(scene.npc, progress));
      tutorials.complete('talk', progress);
      save();
    }
    const passage = findPassage(body, scene.passages, wish);
    if (passage) enter(passage);
    if (!before && events.includes('jump') && options.onSound) options.onSound('jump');
    particles = particles.filter((speck) => {
      speck.life -= dt;
      speck.y -= 18 * dt;
      return speck.life > 0;
    });
    shake = Math.max(0, shake - dt);
    const view = Math.max(0, Math.min(scene.width - 480, body.x - 200));
    cam += (view - cam) * Math.min(1, dt * 8);
  }

  function prompt() {
    if (line) return line;
    if (!progress.tutorials.move) return tutorials.show('move', 'Move with arrows, WASD, or ZQSD. The pad works too.', progress);
    if (!progress.tutorials.jump && body.x > 90) return tutorials.show('jump', 'Space jumps. Let go early for a short hop.', progress);
    if (!progress.tutorials.crouch && body.x > 250) return tutorials.show('crouch', 'Hold C or Down where the ceiling is low.', progress);
    if (!progress.tutorials.passage && body.x > 360 && scene.level === 0) return tutorials.show('passage', 'Hold Down at a dark mouth. The map learns it after you do.', progress);
    return '';
  }

  function draw() {
    const ox = Math.round(cam + (shake > 0 ? (Math.random() - 0.5) * 4 : 0));
    g.fillStyle = scene.background;
    g.fillRect(0, 0, 480, 256);
    g.fillStyle = scene.ground;
    for (const solid of scene.solids) g.fillRect(solid.x - ox, solid.y, solid.w, solid.h);
    g.fillStyle = '#42A5FF';
    for (const zone of scene.waters || []) g.fillRect(zone.x - ox, zone.y, zone.w, zone.h);
    g.fillStyle = '#C6BA9E';
    for (const zone of scene.ladders || []) g.fillRect(zone.x - ox, zone.y, zone.w, zone.h);
    g.fillStyle = '#B6FF00';
    for (const zone of scene.springs || []) g.fillRect(zone.x - ox, zone.y, zone.w, zone.h);
    g.fillStyle = '#102416';
    for (const zone of scene.passages) g.fillRect(zone.x - ox, zone.y, zone.w, zone.h);
    for (const enemy of scene.enemies) {
      if (!enemy.alive) continue;
      g.fillStyle = enemy.wind > 0 ? '#FF69B4' : '#454B47';
      g.fillRect(enemy.x - ox, enemy.y, enemy.w, enemy.h);
    }
    if (scene.pickup && !progress.items.some((item) => item.id === scene.pickup.id)) {
      g.fillStyle = scene.accent;
      g.fillRect(scene.pickup.x - ox, scene.pickup.y, scene.pickup.w, scene.pickup.h);
    }
    if (scene.npc) {
      g.fillStyle = scene.npc.color;
      g.fillRect(scene.npc.x - ox, scene.npc.y, 12, 28);
    }
    g.fillStyle = body.invuln > 0 && Math.floor(performance.now() / 80) % 2 ? '#F4F1EA' : scene.accent;
    g.fillRect(body.x - ox, body.y, body.w, body.h);
    g.fillStyle = scene.accent;
    for (const speck of particles) g.fillRect(speck.x - ox, speck.y, 2, 2);
    const text = prompt();
    if (text) {
      g.fillStyle = '#080E09';
      g.fillRect(8, 8, Math.min(460, text.length * 7 + 12), 28);
      g.strokeStyle = '#39FF14';
      g.strokeRect(8, 8, Math.min(460, text.length * 7 + 12), 28);
      g.fillStyle = '#39FF14';
      g.font = '12px ui-monospace, monospace';
      gfLabel(g, text.slice(0, 62), 14, 26);
    }
    g.fillStyle = '#D0D2CC';
    g.font = '11px ui-monospace, monospace';
    gfLabel(g, `${scene.name}  L${scene.level}  hearts ${body.hp}`, 12, 250);
    if (paused) {
      g.fillStyle = 'rgba(8,14,9,0.72)';
      g.fillRect(0, 0, 480, 256);
      g.fillStyle = '#39FF14';
      gfLabel(g, 'Paused. Esc resumes. Restart returns to the flag.', 16, 120);
    }
    canvas.dataset.scene = scene.id;
    canvas.dataset.x = String(Math.round(body.x));
    canvas.dataset.y = String(Math.round(body.y));
    canvas.dataset.crouch = body.crouching ? '1' : '0';
    canvas.dataset.level = String(scene.level);
  }

  function frame(now) {
    if (gone) return;
    const delta = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    acc += delta;
    while (acc >= FEEL.step) {
      tick(FEEL.step);
      acc -= FEEL.step;
    }
    draw();
    raf = requestAnimationFrame(frame);
  }

  function onKey(event) {
    if (event.repeat) return;
    if (input.onKeyDown(event)) event.stopPropagation();
  }
  function onUp(event) { input.onKeyUp(event); }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onUp);
  const clearInput = () => input.clear();
  window.addEventListener('blur', clearInput);
  window.addEventListener('focus', clearInput);
  document.addEventListener('visibilitychange', clearInput);

  const pad = document.createElement('div');
  pad.className = 'controls';
  const buttons = [
    ['left', 'Left', '←'], ['right', 'Right', '→'], ['jump', 'Jump', 'SPACE'], ['crouch', 'Down', '↓'], ['sprint', 'Run', 'SHIFT']
  ];
  for (const [name, label, symbol] of buttons) {
    const el = document.createElement('button');
    el.type = 'button';
    keycap(el, symbol, label);
    const on = (event) => {
      event.preventDefault();
      input.holdPad(name, true);
    };
    const off = () => input.holdPad(name, false);
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (event) => { on(event); el.setPointerCapture(event.pointerId); });
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('lostpointercapture', off);
    pad.append(el);
  }
  const leave = document.createElement('button');
  leave.type = 'button';
  leave.textContent = 'Leave';
  leave.addEventListener('click', () => stop());
  const resetTut = document.createElement('button');
  resetTut.type = 'button';
  resetTut.textContent = 'Reset tutorials';
  resetTut.addEventListener('click', () => {
    tutorials.reset(progress);
    save();
  });
  pad.append(leave, resetTut);
  canvas.insertAdjacentElement('afterend', pad);

  raf = requestAnimationFrame(frame);

  function stop() {
    if (gone) return;
    gone = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('keyup', onUp);
    window.removeEventListener('blur', clearInput);
    window.removeEventListener('focus', clearInput);
    document.removeEventListener('visibilitychange', clearInput);
    pad.remove();
    save();
    if (options.onLeave) options.onLeave(progress);
  }

  return { stop, progress };
}
