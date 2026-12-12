import {brief} from '../shell/brief.mjs';
import { arcadeSurface, stipple } from '../render/arcade-texture.js';
import { keycap } from '../shell/keycap.js';
import { direction } from '../../assets/controls.js';
import { createActor } from '../characters/sprites.js?v=field1';
import { openQuestDialog } from './quest-dialog.js';

const MAP = [
  '###############',
  '#             #',
  '# ### ### ### #',
  '# #         # #',
  '#   ## ##    ##',
  '###         # #',
  '#   ## ##     #',
  '# #       ### #',
  '#             #',
  '###############'
];
const CELL = 20;
const GATES = [[2, 1], [12, 1], [7, 3], [2, 6], [11, 8]];
const REVERSE_GATES = [[3, 3], [7, 5], [3, 7], [10, 6], [12, 1]];
const EXIT = [13, 8];
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const walkable = ([x, y]) => MAP[y]?.[x] === ' ';
const advance = ([x, y], [dx, dy]) => [x + dx, y + dy];

function nextStep(start, target) {
  const queue = [{ at: start, step: start }];
  const seen = new Set([start.join()]);
  for (const { at, step } of queue) {
    if (same(at, target)) return step;
    for (const direction of STEPS) {
      const next = advance(at, direction);
      const key = next.join();
      if (!walkable(next) || seen.has(key)) continue;
      seen.add(key);
      queue.push({ at: next, step: same(at, start) ? next : step });
    }
  }
  return start;
}

export function openMapRun({ title, character, color, token = 'tickets', patrol = true, seconds = 45, reverse = false, walls = '#36535C', onWin, onClose, sound, onPhase }) {
  const view = openQuestDialog({
    wide: true,
    defer: true,
    title, color,
    instructions: `Collect five ${token} and reach the marked exit before time runs out. Arrows or touch to move.`
      + (patrol ? ' Space: throw a decoy. F: sweep a nearby patrol. Dodge flashing baton lanes.' : ''),
    onClose() {
      cancelAnimationFrame(frame);
      onClose?.();
    }
  });
  view.leave.textContent = 'Back to the map';
  const canvas = document.createElement('canvas');
  canvas.width = MAP[0].length * CELL;
  canvas.height = MAP.length * CELL;
  canvas.tabIndex = 0;
  canvas.style.cssText = 'display:block;width:100%;height:auto;image-rendering:pixelated';
  canvas.setAttribute('aria-label', title + ' playfield');
  const meter = document.createElement('p');
  view.board.append(canvas, meter);
  const g = canvas.getContext('2d');
  const hero = createActor(character, true);
  const cops = [createActor('npc:officer'), createActor('npc:officer')];
  let frame = 0;
  let held = null;
  const keys = new Map();
  let game;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const districtPaint = [
    { floor: ['#DFCFA7', '#D8C59E'], brick: walls, ledge: '#6D8C8C' },
    { floor: ['#CEBBAC', '#C4AFA2'], brick: reverse ? '#514B62' : '#405B57', ledge: '#B29A91' },
    { floor: ['#A8B4A6', '#9DAA9D'], brick: reverse ? '#392F4F' : '#31464F', ledge: '#CF9D72' }
  ];
  const surfaces = districtPaint.map(({ floor, brick, ledge }) => arcadeSurface(canvas.width, canvas.height, (surface) => {
    MAP.forEach((row, y) => [...row].forEach((tile, x) => {
      const left = x * CELL;
      const top = y * CELL;
      surface.fillStyle = tile === '#' ? brick : floor[(x + y) % 2];
      surface.fillRect(left, top, CELL, CELL);
      stipple(surface, left, top, CELL, CELL, tile === '#' ? '#0E282755' : '#FFF0C966', 6);
      surface.fillStyle = tile === '#' ? ledge : '#8B807044';
      if (tile === '#') {
        surface.fillRect(left + 2, top + 2, 16, 2);
        surface.fillRect(left + (y % 2 ? 6 : 12), top + 3, 2, 7);
        surface.fillRect(left + 2, top + 10, 16, 1);
      } else if ((x + 3 * y) % 4 === 0) surface.fillRect(left + 5, top + 15, 11, 1);
    }));
  }));
  const checkpoints = reverse ? REVERSE_GATES : GATES;
  const destination = reverse ? [1, 1] : EXIT;

  function start() {
    game = {
      player: reverse ? [13, 8] : [1, 8], guards: [[13, 1], [7, 5]], gates: checkpoints.slice(), direction: [1, 0],
      decoys: [], charges: 2, lane: null, elapsed: 0, last: 0, moveAt: 0, patrolAt: 1.4,
      laneAt: 5, hitUntil: 0, hits: 0, ended: false, swerve: null,
      sweepAt: 0, sweepUntil: 0, downUntil: [0, 0], contactAt: null, phase: 0
    };
    held = null;
    keys.clear();
    retry.hidden = true;
    onPhase?.(0);
    view.status.textContent = 'Go! The green exit opens after the last pickup.';
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
    canvas.focus({ preventScroll: true });
  }

  function finish(won) {
    game.ended = true;
    held = null;
    view.status.textContent = won ? 'Exit reached! Your result was saved.'
      : game.hits >= 3 ? 'The patrol caught up. Try again.' : 'Time is up. Try again.';
    if (won) onWin?.(Math.ceil(seconds - game.elapsed));
    retry.hidden = false;
  }

  function move(step) {
    if (game.ended || game.elapsed < game.moveAt) return;
    game.moveAt = game.elapsed + 0.115;
    const next = advance(game.player, step);
    if (!walkable(next)) return;
    game.direction = step;
    game.player = next;
    hero.face(...step);
    const gate = game.gates.findIndex((spot) => same(spot, next));
    if (gate !== -1) {
      game.gates.splice(gate, 1);
      if (patrol && game.gates.length % 2 === 1) {
        game.charges = Math.min(3, game.charges + 1);
        game.phase = game.gates.length === 3 ? 1 : 2;
        onPhase?.(game.phase);
        view.status.textContent = game.phase === 1 ? 'Patrol alert. Decoy restocked.'
          : 'Final pickup. Expect shorter gaps between throws.';
      }
      sound?.();
    }
    if (!game.gates.length && same(next, destination)) finish(true);
  }

  function throwDecoy() {
    if (game.ended || !game.charges) return;
    game.charges -= 1;
    const behind = advance(game.player, game.direction.map((value) => -value));
    const at = walkable(behind) ? behind : game.player;
    game.decoys.push({ at, until: game.elapsed + 2.8 });
    sound?.();
  }

  function withinReach([gx, gy], index) {
    const [x, y] = game.player;
    return game.elapsed >= game.downUntil[index] && Math.abs(gx - x) + Math.abs(gy - y) <= 1;
  }

  function sweep() {
    if (game.ended || game.elapsed < game.sweepAt) return;
    game.sweepAt = game.elapsed + 3.2;
    game.sweepUntil = game.elapsed + 0.25;
    let hit = false;
    game.guards.forEach((guard, index) => {
      if (!withinReach(guard, index)) return;
      game.downUntil[index] = game.elapsed + 2.4;
      hit = true;
      if (index === 0 && game.lane && game.elapsed < game.lane.fire) game.lane = null;
    });
    view.status.textContent = hit ? 'Patrol down. Keep running!' : 'Sweep missed. Keep moving while it recharges.';
    if (hit) sound?.();
  }

  function update() {
    const { elapsed } = game;
    if (game.ended) return;
    if (elapsed >= seconds) { finish(false); return; }
    const movement = held || [...keys.values()].at(-1);
    if (movement) move(movement);
    if (!patrol || game.ended) return;
    game.decoys = game.decoys.filter(({ until }) => until > elapsed);
    if (elapsed >= game.patrolAt) {
      game.patrolAt = elapsed + [0.33, 0.28, 0.24][game.phase];
      const bait = game.decoys.at(-1);
      game.guards = game.guards.map((guard, index) => elapsed < game.downUntil[index] ? guard : nextStep(guard, bait?.at
        || (index && game.gates.length ? game.gates[Math.floor(elapsed / 4) % game.gates.length] : game.player)));
    }
    if (elapsed >= game.laneAt) {
      const guard = game.guards[0];
      const axis = guard[1] === game.player[1] ? 1 : guard[0] === game.player[0] ? 0 : -1;
      if (axis !== -1 && elapsed >= game.downUntil[0] && !same(guard, game.player)) {
        const step = game.player.map((value, index) => index === axis ? 0 : Math.sign(value - guard[index]));
        const cells = [];
        for (let cell = advance(guard, step); walkable(cell); cell = advance(cell, step)) cells.push(cell);
        game.lane = { cells, fire: elapsed + 0.68 };
      }
      game.laneAt = elapsed + [2.8, 2.3, 1.85][game.phase];
    }
    const lane = game.lane;
    game.swerve = null;
    if (lane && elapsed >= lane.fire) {
      game.swerve = lane.cells[Math.floor((elapsed - lane.fire) / 0.085)] || null;
      if (!game.swerve) game.lane = null;
    }
    const touching = game.guards.some((guard, index) => elapsed >= game.downUntil[index] && same(guard, game.player));
    game.contactAt = touching ? (game.contactAt ?? elapsed) : null;
    const caught = game.contactAt !== null && elapsed - game.contactAt >= 0.24;
    if (elapsed >= game.hitUntil && (caught || (game.swerve && same(game.swerve, game.player)))) {
      game.hits += 1;
      game.hitUntil = elapsed + 1.8;
      if (game.hits >= 3) finish(false);
      else {
        game.guards = [[13, 1], [7, 5]];
        game.downUntil = [0, 0];
        game.contactAt = null;
      }
    }
  }

  function draw(now) {
    if (game.last && !document.hidden) game.elapsed += Math.min(0.05, (now - game.last) / 1000);
    game.last = now;
    update();
    g.drawImage(surfaces[game.phase], 0, 0);
    function mark([x, y], fill, size) {
      g.fillStyle = fill;
      g.fillRect(x * CELL + (CELL - size) / 2, y * CELL + (CELL - size) / 2, size, size);
    }
    const pulse = reduced ? 0 : Math.round(2 * (1 + Math.sin(game.elapsed * Math.PI * 4)));
    game.gates.forEach((gate) => { mark(gate, '#253732', 11 + pulse); mark(gate, color, 7 + pulse); });
    mark(destination, game.gates.length ? '#777D77' : '#39FF14', 16);
    game.decoys.forEach(({ at }) => mark(at, '#ECECF0', 8));
    if (game.swerve) mark(game.swerve, '#9C4130', 13);
    else game.lane?.cells.forEach((cell) => mark(cell, '#FF9554', 6));
    function actor(sprite, [x, y]) {
      sprite.set('walk'); sprite.step(0.016);
      sprite.draw(g, x * CELL + 3, y * CELL + 1, 1);
    }
    if (patrol) game.guards.forEach((at, index) => {
      mark(at, '#426CAC', 18);
      if (game.elapsed < game.downUntil[index]) {
        g.save();
        g.translate(at[0] * CELL + 10, at[1] * CELL + 10);
        g.rotate(Math.PI / 2);
        cops[index].set('hurt');
        cops[index].draw(g, -7, -8, 1);
        g.restore();
        g.fillStyle = '#FFF178';
        g.fillRect(at[0] * CELL + 5 + Math.floor(game.elapsed * 10) % 10, at[1] * CELL + 2, 4, 3);
      } else actor(cops[index], at);
    });
    if (game.elapsed >= game.hitUntil || Math.floor(game.elapsed * 12) % 2 === 0) actor(hero, game.player);
    if (game.elapsed < game.sweepUntil) {
      g.strokeStyle = '#FFF178';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(game.player[0] * CELL + 10, game.player[1] * CELL + 10, 17, 0, Math.PI * 2);
      g.stroke();
    }
    canvas.dataset.phase = String(game.phase);
    canvas.dataset.x = String(game.player[0]);
    canvas.dataset.y = String(game.player[1]);
    const label = `${Math.max(0, Math.ceil(seconds - game.elapsed))}s · ${5 - game.gates.length}/5 ${token}`
      + (patrol ? ` · ${3 - game.hits} hearts · ${game.charges} decoys` : '');
    if (sweepButton) {
      sweepButton.disabled = game.ended || game.elapsed < game.sweepAt;
      const sweepLabel = !sweepButton.disabled && game.guards.some(withinReach) ? 'Sweep now [F]' : 'Sweep [F]';
      if (sweepButton.textContent !== sweepLabel) sweepButton.textContent = sweepLabel;
    }
    if (meter.textContent !== label) meter.textContent = label;
    if (!game.ended) frame = requestAnimationFrame(draw);
  }

  const labels = ['Right', 'Left', 'Down', 'Up'];
  const arrows = ['→', '←', '↓', '↑'];
  STEPS.forEach((step, index) => {
    const button = keycap(view.button(labels[index], (event) => {
      if (event.detail === 0) move(step);
    }), arrows[index]);
    button.style.cssText = 'min-height:44px;touch-action:none';
    button.onpointerdown = (event) => {
      button.setPointerCapture(event.pointerId);
      held = step;
      move(step);
    };
    button.onlostpointercapture = () => { if (held === step) held = null; };
  });
  if (patrol) keycap(view.button('Throw decoy', throwDecoy), 'SPACE');
  const sweepButton = patrol ? view.button('Sweep [F]', sweep) : null;
  if (sweepButton) sweepButton.style.minHeight = '44px';
  const retry = view.button('Play again', start);
  view.dialog.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = direction(event.key);
    if (patrol && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      if (!event.repeat) sweep();
    } else if (step) {
      event.preventDefault();
      keys.set(event.code, step);
      move(step);
    } else if (patrol && event.code === 'Space' && event.target !== retry && event.target !== view.leave && !event.target.closest('.game-sound')) {
      event.preventDefault();
      if (!event.repeat) throwDecoy();
    }
  });
  view.dialog.addEventListener('keyup', (event) => keys.delete(event.code));
  view.dialog.addEventListener('focusout', (event) => {
    if (!view.dialog.contains(event.relatedTarget)) { held = null; keys.clear(); }
  });
  brief('Collect five items and reach the exit before time runs out. Move with the arrows or touch controls.',() => {
    if (!view.dialog.open) view.dialog.showModal();
    start();
  });
  return view.dialog;
}
