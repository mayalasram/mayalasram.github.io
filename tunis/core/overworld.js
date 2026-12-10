import { districts } from './data.js';
import { direction, isConfirm } from '../../assets/controls.js';
import { createActor } from '../../shared/characters/sprites.js';
import { remember } from '../../shared/encounters/model.js';

const W = 480;
const H = 270;

const SOLIDS = [
  { x: 0, y: 0, w: 74, h: H },
  { x: 190, y: 0, w: 290, h: 102 },
  { x: 190, y: 150, w: 150, h: 120 },
  { x: 400, y: 102, w: 80, h: 48 },
  { x: 350, y: 150, w: 130, h: 120 }
];

const GATES = [
  { id: 'T01', x: 168, y: 36, label: 'Gammarth' },
  { id: 'LMS', x: 168, y: 72, label: 'La Marsa' },
  { id: 'SBS', x: 168, y: 108, label: 'Sidi Bou Said' },
  { id: 'CAR', x: 168, y: 168, label: 'Carthage' },
  { id: 'KRM', x: 168, y: 204, label: 'Le Kram' },
  { id: 'GLT', x: 168, y: 240, label: 'La Goulette' },
  { id: 'T08', x: 360, y: 126, label: 'Relais' }
];

let parked = { x: 156, y: 80 };

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function bodyAt(x, y) {
  return { x: x - 6, y: y - 6, w: 12, h: 12 };
}

export function mountCoast(scene, state, hooks) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  canvas.tabIndex = 0;
  canvas.draggable = false;
  canvas.dataset.mode = 'overworld';
  canvas.setAttribute('aria-label', 'Walkable Tunis coast. Arrows move. Space or Enter uses a gate, a person, or the ferry. Click or touch the ground to walk there.');
  scene.append(canvas);
  const gfx = canvas.getContext('2d');
  const status = document.createElement('p');
  status.textContent = 'The coast road is open. Walk to a gate, then Space to go in. The ferry at the bottom opens Djerba.';
  scene.append(status);

  const controls = document.createElement('div');
  controls.className = 'controls';
  scene.append(controls);

  const actor = createActor(state.character || 'Zoufreya');
  const walker = createActor('npc:organizer');
  const harbour = createActor('npc:officer');
  const player = { x: parked.x, y: parked.y };
  let facing = 1;
  let posed = 'idle';
  let target = null;
  let vx = 0;
  let vy = 0;
  const held = new Map();
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cars = [
    { x: 104, y: 24, w: 16, h: 24, vx: 0, vy: 32, color: '#E7C48A' },
    { x: 210, y: 120, w: 26, h: 14, vx: 34, vy: 0, color: '#F4F1EA' }
  ];
  const people = [
    { id: 'hill', x: 160, y: 112, actor: walker, line: 'Coast: the blue doors are up the hill in Sidi Bou Said.' },
    { id: 'port', x: 156, y: 236, actor: harbour, line: 'Coast: the ferry below still runs to Djerba.' }
  ];
  const ferry = { x: 96, y: 250, w: 48, h: 16 };
  let last = 0;
  let raf = 0;
  let disposed = false;
  let stepAt = 0;

  function blocked(x, y) {
    const body = bodyAt(x, y);
    if (x < 8 || y < 8 || x > W - 8 || y > H - 8) return true;
    if (SOLIDS.some((solid) => overlaps(body, solid))) return true;
    if (cars.some((car) => overlaps(body, car))) return true;
    if (people.some((person) => overlaps(body, { x: person.x - 6, y: person.y - 8, w: 12, h: 14 }))) return true;
    return false;
  }

  function gateNear() {
    return GATES.find((gate) => Math.hypot(player.x - gate.x, player.y - gate.y) < 22);
  }

  function personNear() {
    return people.find((person) => Math.hypot(player.x - person.x, player.y - person.y) < 22);
  }

  function paintRoad() {
    gfx.fillStyle = '#3E6F86';
    gfx.fillRect(0, 0, 74, H);
    gfx.fillStyle = '#8EC0D0';
    gfx.fillRect(62, 0, 6, H);
    gfx.fillStyle = '#E7C48A';
    gfx.fillRect(74, 0, 22, H);
    gfx.fillStyle = '#2C3330';
    gfx.fillRect(96, 8, 52, 254);
    gfx.fillRect(148, 112, 252, 36);
    gfx.fillStyle = '#D0D2CC';
    for (let y = 16; y < 250; y += 16) gfx.fillRect(120, y, 2, 6);
    for (let x = 160; x < 390; x += 16) gfx.fillRect(x, 128, 6, 2);
    gfx.fillStyle = '#F4F1EA';
    gfx.fillRect(96, 150, 52, 4);
    gfx.fillRect(144, 150, 4, 4);
    gfx.fillRect(148, 150, 4, 4);
    gfx.fillStyle = '#2F74B5';
    gfx.fillRect(100, 152, 4, 2);
    gfx.fillStyle = '#C45B78';
    gfx.fillRect(108, 152, 4, 2);
  }

  function paintBlocks() {
    gfx.fillStyle = '#2F6B3A';
    gfx.fillRect(200, 8, 70, 28);
    gfx.fillStyle = '#1E4A28';
    gfx.fillRect(214, 4, 4, 30);
    gfx.fillStyle = '#F7F4EE';
    gfx.fillRect(200, 40, 260, 58);
    gfx.fillRect(200, 156, 140, 100);
    gfx.fillRect(360, 156, 110, 100);
    gfx.fillStyle = '#2F74B5';
    for (let y = 48; y < 90; y += 12) {
      for (let x = 214; x < 440; x += 18) gfx.fillRect(x, y, 8, 6);
    }
    gfx.fillStyle = '#C45B78';
    gfx.fillRect(214, 84, 22, 4);
    gfx.fillStyle = '#2F6B3A';
    gfx.fillRect(78, 18, 14, 4);
    gfx.fillRect(82, 14, 6, 6);
    gfx.fillStyle = '#1E4A28';
    gfx.fillRect(84, 22, 2, 16);
    gfx.fillStyle = '#C9B48A';
    gfx.fillRect(210, 168, 80, 36);
    gfx.fillStyle = '#8C6239';
    gfx.fillRect(214, 176, 16, 10);
    gfx.fillStyle = '#6E7C88';
    gfx.fillRect(206, 214, 40, 16);
    gfx.fillStyle = '#454B47';
    gfx.fillRect(210, 236, 28, 18);
    gfx.fillRect(230, 228, 4, 26);
    gfx.fillStyle = '#E7A15A';
    gfx.fillRect(300, 108, 56, 8);
    gfx.fillStyle = '#F4F1EA';
    gfx.fillRect(312, 96, 28, 12);
    gfx.fillStyle = '#39FF14';
    gfx.font = '8px monospace';
    GATES.forEach((gate) => gfx.fillText(gate.label, gate.x + 16, gate.y + 4));
  }

  function draw() {
    gfx.imageSmoothingEnabled = false;
    paintRoad();
    paintBlocks();
    cars.forEach((car) => {
      gfx.fillStyle = car.color;
      gfx.fillRect(car.x, car.y, car.w, car.h);
      gfx.fillStyle = '#42A5FF';
      gfx.fillRect(car.x + 2, car.y + 2, 4, 3);
    });
    people.forEach((person) => person.actor.draw(gfx, person.x - 8, person.y - 16, 1));
    gfx.fillStyle = '#3E6F86';
    gfx.fillRect(ferry.x, ferry.y, ferry.w, ferry.h);
    gfx.fillStyle = '#F4F1EA';
    gfx.font = '8px monospace';
    gfx.fillText('FERRY', ferry.x + 4, ferry.y + 11);
    actor.set(posed);
    gfx.save();
    gfx.translate(Math.round(player.x), Math.round(player.y - 16));
    gfx.scale(facing, 1);
    actor.draw(gfx, -8, 0, 1);
    gfx.restore();
    const gate = gateNear();
    const person = personNear();
    const atFerry = overlaps(bodyAt(player.x, player.y), ferry);
    const cue = gate ? 'Space: enter ' + gate.label : person ? 'Space: talk' : atFerry ? 'Space: Djerba ferry' : '';
    canvas.dataset.x = String(Math.round(player.x));
    canvas.dataset.y = String(Math.round(player.y));
    canvas.dataset.cue = cue;
    canvas.dataset.gate = gate ? gate.id : '';
    if (cue) {
      gfx.fillStyle = '#080E09';
      gfx.fillRect(8, 6, cue.length * 6 + 8, 14);
      gfx.fillStyle = '#39FF14';
      gfx.font = '10px monospace';
      gfx.fillText(cue, 12, 16);
    }
  }

  function moveToward(dx, dy, dt) {
    const length = Math.hypot(dx, dy) || 1;
    const speed = 78;
    vx += (dx / length * speed - vx) * Math.min(1, dt * 10);
    vy += (dy / length * speed - vy) * Math.min(1, dt * 10);
    const nx = player.x + vx * dt;
    const ny = player.y + vy * dt;
    if (!blocked(nx, player.y)) player.x = nx;
    else vx = 0;
    if (!blocked(player.x, ny)) player.y = ny;
    else vy = 0;
    if (Math.abs(dx) > 0.2) facing = dx < 0 ? -1 : 1;
    actor.face(dx, dy);
    posed = 'walk';
    parked = { x: player.x, y: player.y };
    if (hooks.audio && hooks.audio.step && performance.now() - stepAt > 320) {
      stepAt = performance.now();
      hooks.audio.step();
    }
  }

  function interact() {
    const gate = gateNear();
    if (gate) {
      const district = districts.find((place) => place.id === gate.id);
      parked = { x: player.x, y: player.y };
      if (district && hooks.enter) hooks.enter(district);
      return;
    }
    const person = personNear();
    if (person) {
      status.textContent = person.line;
      if (hooks.audio) hooks.audio.blip();
      if (state.urban && !state.urban.history.includes(person.line)) {
        remember(state.urban, person.line);
        if (hooks.save) hooks.save();
      }
      return;
    }
    if (overlaps(bodyAt(player.x, player.y), ferry) && hooks.openDjerba) {
      parked = { x: player.x, y: player.y };
      hooks.openDjerba();
    }
  }

  function frame(now) {
    if (disposed) return;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (!reduced) {
      cars.forEach((car) => {
        car.x += car.vx * dt;
        car.y += car.vy * dt;
        if (car.y > 250) car.y = 12;
        if (car.y < 8) car.y = 240;
        if (car.x > 370) car.x = 200;
        if (car.x < 190) car.x = 360;
      });
    }
    const paused = document.body.dataset.paused === 'yes' || document.querySelector('dialog[open]');
    let dx = 0;
    let dy = 0;
    if (!paused) {
      for (const step of held.values()) {
        dx += step[0];
        dy += step[1];
      }
      if (dx || dy) target = null;
      else if (target) {
        dx = target.x - player.x;
        dy = target.y - player.y;
        if (Math.hypot(dx, dy) < 4) {
          target = null;
          dx = 0;
          dy = 0;
        }
      }
    }
    posed = 'idle';
    if (!paused && (dx || dy)) moveToward(dx, dy, dt);
    else {
      vx = 0;
      vy = 0;
    }
    actor.step(dt);
    people.forEach((person) => person.actor.step(dt));
    draw();
    raf = requestAnimationFrame(frame);
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.target !== canvas) return;
    canvas.focus();
    const at = point(event);
    const gate = GATES.find((item) => Math.hypot(at.x - item.x, at.y - item.y) < 16);
    if (gate && Math.hypot(player.x - gate.x, player.y - gate.y) < 22) {
      interact();
      return;
    }
    target = at;
  });

  function onKey(event) {
    if (document.body.dataset.paused === 'yes' || document.querySelector('dialog[open]')) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
    const step = direction(event.key);
    if (event.type === 'keydown' && step) {
      event.preventDefault();
      held.set(event.key, step);
    } else if (event.type === 'keyup' && step) {
      held.delete(event.key);
    } else if (event.type === 'keydown' && isConfirm(event.key)) {
      event.preventDefault();
      interact();
    }
  }

  function pad(label, name, vector) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.style.touchAction = 'none';
    node.setAttribute('aria-label', 'Move ' + name);
    node.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      try { node.setPointerCapture(event.pointerId); } catch { /* already released */ }
      held.set('pad-' + name, vector);
    });
    const release = () => held.delete('pad-' + name);
    node.addEventListener('pointerup', release);
    node.addEventListener('pointercancel', release);
    node.addEventListener('lostpointercapture', release);
    controls.append(node);
  }
  pad('←', 'left', [-1, 0]);
  pad('↑', 'up', [0, -1]);
  pad('↓', 'down', [0, 1]);
  pad('→', 'right', [1, 0]);

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  raf = requestAnimationFrame(frame);
  canvas.focus({ preventScroll: true });

  return {
    focus(id) {
      const gate = GATES.find((item) => item.id === id);
      if (!gate) return;
      player.x = gate.x - 18;
      player.y = gate.y;
      parked = { x: player.x, y: player.y };
      target = null;
      canvas.focus();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      parked = { x: player.x, y: player.y };
    }
  };
}
