import {brief} from '../../shared/shell/brief.mjs';
import {gfLabel} from '../../shared/locale/lang.mjs';
import { keycap } from '../../shared/shell/keycap.js';
import { direction } from '../../assets/controls.js';
import { createActor } from '../../shared/characters/sprites.js?v=field1';
import { freshChase, stepChase } from '../../shared/encounters/chase.js';
import { openQuestDialog } from '../../shared/encounters/quest-dialog.js';
import { drawInstrument } from './percussion-duo.js';

const WIDTH = 480;
const GROUND = 145;

function paintStreet(g, route, camera) {
  const colors = route.palette;
  g.fillStyle = colors.sky;
  g.fillRect(0, 0, WIDTH, GROUND);
  const start = Math.floor(camera / 88) * 88;
  for (let world = start; world < camera + WIDTH; world += 88) {
    const x = Math.round(world - camera);
    const height = 72 + (world % 176 === 0 ? 12 : 0);
    g.fillStyle = colors.facade;
    g.fillRect(x, GROUND - height, 81, height);
    g.fillStyle = colors.roof;
    g.fillRect(x - 2, GROUND - height - 4, 85, 5);
    for (const windowX of [12, 34, 56]) {
      g.fillRect(x + windowX, GROUND - height + 13, 12, 16);
    }
    g.fillStyle = colors.accent;
    g.fillRect(x + 29, GROUND - 31, 24, 31);
    g.fillRect(x + 16, GROUND - 38, 52, 5);
  }
  g.fillStyle = '#686E6C';
  g.fillRect(0, GROUND, WIDTH, 35);
  g.fillStyle = '#D0D2CC';
  for (let x = -Math.round(camera % 24); x < WIDTH; x += 24) g.fillRect(x, 163, 13, 2);
}

function paintObstacle(g, x, obstacle) {
  const y = GROUND - obstacle.height;
  g.fillStyle = { cart: '#7E5652', crate: '#92664B', cone: '#BD642D' }[obstacle.prop];
  if (obstacle.prop === 'cone') {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 9, GROUND);
    g.lineTo(x - 9, GROUND);
    g.fill();
    g.fillStyle = '#FFF0CA';
    g.fillRect(x - 5, GROUND - 7, 10, 2);
  } else {
    g.fillRect(x - 11, y, 22, obstacle.height);
    g.fillStyle = '#E0B98F';
    g.fillRect(x - 8, y + 4, 16, 3);
    if (obstacle.prop === 'cart') {
      g.fillStyle = '#242D30';
      g.fillRect(x - 10, GROUND - 4, 6, 4);
      g.fillRect(x + 4, GROUND - 4, 6, 4);
    }
  }
}

export function openChase({ route, character, onStart, onResult, onClose }) {
  const view = openQuestDialog({
    wide: true,
    defer: true,
    title: route.title,
    instructions: 'Hold Right to sprint or Left to brake. Jump with Space, Up, or the Jump button. Grab the blue tickets and reach the ' +
      route.destination.toLowerCase() + '.',
    color: '#42A5FF',
    onClose: dispose
  });
  view.dialog.classList.add('chase-dialog');
  view.dialog.style.maxHeight = '94dvh';
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = 180;
  canvas.setAttribute('aria-label', 'Side-scrolling street with visible patrol officers, hurdles and blue tickets');
  view.board.append(canvas);
  const g = canvas.getContext('2d');
  const runner = createActor(character, true);
  const partners = (route.kind === 'duo' ? ['npc:rambo', 'npc:borhen'] : ['npc:hamma']).map(createActor);
  const officers = [createActor('npc:officer'), createActor('npc:officer')];
  const held = new Map();
  let run = freshChase();
  let jump = false;
  let pulse = null;
  let frame = 0;
  let last = 0;
  let started = false;
  let closed = false;

  const start = view.button('Start chase', startRun);
  const brake = keycap(holdButton('Left', 'brake'), '←');
  const sprint = keycap(holdButton('Right', 'sprint'), '→');
  const hop = keycap(view.button('Jump', (event) => { if (event.detail === 0) jump = true; }), 'SPACE');
  hop.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    jump = true;
  });
  let lastStatus = '';

  function holdButton(label, action) {
    const button = view.button(label, (event) => {
      if (event.detail === 0) pulse = { action, until: performance.now() + 350 };
    });
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      held.set(event.pointerId, action);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, (event) => held.delete(event.pointerId));
    }
    return button;
  }

  function keys(event) {
    if (!started || run.result || event.altKey || event.metaKey || event.ctrlKey) return;
    const step = direction(event.key);
    const isJump = step?.[1] < 0 || event.code === 'Space';
    if (!step && !isJump) return;
    if (event.code === 'Space' && event.target.closest('button')) return;
    event.preventDefault();
    if (isJump && !event.repeat) jump = true;
    else if (step?.[0]) held.set(event.code, step[0] > 0 ? 'sprint' : 'brake');
  }

  function release(event) { held.delete(event.code); }
  function clearInput() { held.clear(); jump = false; pulse = null; }

  function status(text) {
    if (text !== lastStatus) {
      view.status.textContent = text;
      lastStatus = text;
    }
  }

  function paint(dt = 0) {
    const camera = Math.max(0, run.x - 154);
    paintStreet(g, route, camera);
    g.font = 'bold 10px monospace';
    const finish = route.finish - camera;
    if (finish < WIDTH + 85) {
      g.fillStyle = '#2F6B3A'; g.fillRect(finish - 28, 96, 67, 49);
      g.fillStyle = '#B6FF00'; gfLabel(g, route.destination, finish - 26, 91);
    }
    for (const obstacle of route.obstacles.slice(run.nextObstacle)) {
      const x = obstacle.x - camera;
      if (x > WIDTH + 20) break;
      paintObstacle(g, x, obstacle);
    }
    for (const token of route.tokens.slice(run.nextToken)) {
      const x = token.x - camera;
      if (x > WIDTH + 12) break;
      g.fillStyle = '#137DB8'; g.fillRect(x - 5, GROUND - token.height - 9, 11, 8);
      g.fillStyle = '#F4F1EA'; g.fillRect(x - 2, GROUND - token.height - 6, 5, 2);
    }
    function drawRunner(actor, x, feet, pose) {
      actor.set(pose);
      actor.step(dt);
      actor.draw(g, Math.round(x - 14), Math.round(feet - 33), 2);
    }
    const x = run.x - camera;
    for (const [index, officer] of officers.entries()) {
      const position = x - run.gap - index * 17;
      drawRunner(officer, position, GROUND, started ? 'run' : 'idle');
      g.fillStyle = '#1D3049'; g.fillRect(position - 7, GROUND - 33, 15, 4);
      g.fillStyle = '#F6CD65'; g.fillRect(position + 2, GROUND - 17, 3, 3);
    }
    g.fillStyle = '#102416'; gfLabel(g, 'POLICE', x - run.gap - 22, 96);
    drawRunner(runner, x, GROUND - run.lift, run.stumble ? 'hurt' : run.lift ? 'jump' : started ? 'run' : 'idle');
    for (const [index, partner] of partners.entries()) {
      const position = x + 30 + index * 24;
      const feet = GROUND - run.lift;
      drawRunner(partner, position, feet, started ? 'run' : 'idle');
      if (route.kind === 'duo') drawInstrument(g, index ? 'snare' : 'darbuka', position + 2, feet - 19);
    }
    g.fillStyle = '#102416'; gfLabel(g, route.partner, x + 18, 90 - run.lift);
    g.fillStyle = '#102416'; g.fillRect(0, 0, WIDTH, 31);
    g.fillStyle = '#D0D2CC';
    gfLabel(g, 'TICKETS ' + run.tokens + '   BUMPS ' + run.hits + '/3', 10, 13);
    const time = Math.max(0, Math.ceil(route.timeLimit - run.time));
    gfLabel(g, time + 's', WIDTH - 36, 13);
    g.fillStyle = '#777D77'; g.fillRect(10, 20, WIDTH - 20, 4);
    g.fillStyle = '#39FF14'; g.fillRect(10, 20, Math.min(1, (run.x - 140) / (route.finish - 140)) * (WIDTH - 20), 4);
    canvas.dataset.x = String(run.x);
    canvas.dataset.nextObstacle = String(route.obstacles[run.nextObstacle]?.x || '');
  }

  function controls(running) {
    start.hidden = running;
    for (const button of [brake, sprint, hop]) button.disabled = !running;
  }

  function end() {
    controls(false);
    clearInput();
    const won = run.result === 'won';
    start.textContent = 'Try again';
    status(won ? 'Safe at the ' + route.destination.toLowerCase() + '! Tickets: ' + run.tokens + '.'
      : 'The patrol caught up. Jump earlier and use blue tickets to gain ground.');
    onResult(won);
    (won ? view.leave : start).focus();
  }

  function tick(now) {
    const dt = Math.min(0.04, last ? (now - last) / 1000 : 0);
    last = now;
    if (!document.hidden) {
      const actions = [...held.values()];
      if (pulse && pulse.until > now) actions.push(pulse.action);
      stepChase(run, route, dt, { sprint: actions.includes('sprint'), brake: actions.includes('brake'), jump });
      jump = false;
      paint(dt);
      status(run.gap < 40 ? 'Patrol close! Sprint or jump for a ticket.' : 'Keep going. Jump over the obstacles.');
      if (run.result) { end(); return; }
    }
    frame = requestAnimationFrame(tick);
  }

  function startRun() {
    run = freshChase();
    clearInput();
    last = 0;
    started = true;
    controls(true);
    canvas.tabIndex = -1;
    canvas.focus({ preventScroll: true });
    onStart();
    frame = requestAnimationFrame(tick);
  }

  function dispose() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('blur', clearInput);
    document.removeEventListener('visibilitychange', clearInput);
    view.dialog.remove();
    onClose();
  }

  view.dialog.addEventListener('keydown', keys);
  view.dialog.addEventListener('keyup', release);
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);
  controls(false);
  status('Ready? The patrol starts just behind you.');
  paint();
  brief('Collect blue tickets and outrun the patrol. Right to sprint, Left to brake, Space to jump.',() => {
    if (!view.dialog.open) view.dialog.showModal();
    start.focus();
  });
  return { dispose };
}
