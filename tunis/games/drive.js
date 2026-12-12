import {gfLabel} from '../../shared/locale/lang.mjs';
import { direction } from '../../assets/controls.js';
import { color, heart } from '../core/visual.js';

const FINISH = 660;
const SPEED = 29;
const LANES = [85, 160, 235];
const STAGES = [
  { start: 0, name: 'L’Aouina · avenue', shoulder: '#A5B79A', roadside: '#54785F' },
  { start: 220, name: 'Roadworks · merge ahead', shoulder: '#BAA17B', roadside: '#92704D' },
  { start: 440, name: 'Carrefour · last approach', shoulder: '#B4A8A0', roadside: '#7F6C77' }
];
const ROAD = [
  [78, 1, 'cone'], [111, 2, 'ticket'], [136, 0, 'car'], [177, 2, 'car'], [198, 2, 'cone'],
  [264, 1, 'cone'], [264, 2, 'cone'], [287, 0, 'ticket'], [327, 0, 'car'], [366, 1, 'cone'],
  [399, 0, 'cone'], [399, 2, 'cone'], [419, 1, 'ticket'],
  [484, 1, 'car'], [510, 2, 'ticket'], [542, 1, 'cone'], [542, 2, 'cone'],
  [587, 0, 'car'], [618, 0, 'cone'], [618, 1, 'cone'], [640, 2, 'ticket']
].map(([at, lane, kind]) => ({ at, lane, kind }));

/** The story and standalone demo share the same route. The caller owns completion and saving. */
export function drive(root, finish) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  canvas.draggable = false;
  canvas.setAttribute('aria-label', 'Three-lane road from L’Aouina to Carrefour. Avoid cars and cones and collect blue tickets.');
  const buttons = document.createElement('div');
  buttons.className = 'controls';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  root.append(canvas, status, buttons);
  const g = canvas.getContext('2d');
  let distance = 0;
  let checkpoint = 0;
  let lane = 1;
  let hearts = 3;
  let tickets = 0;
  let frame = 0;
  let last = 0;
  let active = false;
  let won = false;
  const seen = new Set();
  const collected = new Set();

  function drawCar(x, y, body, windscreen) {
    g.fillStyle = '#2A3030';
    g.fillRect(x - 15, y + 5, 30, 28);
    g.fillStyle = body;
    g.fillRect(x - 12, y, 24, 39);
    g.fillStyle = windscreen;
    g.fillRect(x - 9, y + 8, 18, 9);
    g.fillStyle = '#FFE4AA';
    g.fillRect(x - 10, y + 2, 4, 3);
    g.fillRect(x + 6, y + 2, 4, 3);
  }

  function draw() {
    const stage = STAGES.findLast((entry) => entry.start <= distance);
    g.fillStyle = stage.shoulder;
    g.fillRect(0, 0, 320, 320);
    g.fillStyle = stage.roadside;
    for (let y = -45 + (distance * 2.6) % 45; y < 320; y += 45) {
      for(const [x,t] of [[12,y],[287,y+19]]){
        g.fillStyle='#56445266';g.fillRect(x+3,t+4,20,19);
        g.fillStyle=stage.roadside;g.fillRect(x,t,20,18);
        if(stage.start===0){
          g.fillStyle='#315950';g.fillRect(x-3,t+4,26,9);
          g.fillStyle='#739369';g.fillRect(x+4,t-4,9,25);
          g.fillStyle='#cfd395';g.fillRect(x+7,t+6,4,4);
        }else if(stage.start===220){
          g.fillStyle='#ffc183';for(let j=0;j<4;j++)g.fillRect(x+2,t+j*5,16,2);
        }else{
          g.fillStyle='#f7dcbb';g.fillRect(x,t,20,12);
          g.fillStyle='#316090';g.fillRect(x+3,t+4,6,5);g.fillRect(x+12,t+4,5,5);
        }
      }
    }
    g.fillStyle = '#535B59';
    g.fillRect(45, 0, 230, 320);
    g.fillStyle = '#D0D2CC';
    for (let y = -40 + (distance * 2.6) % 40; y < 320; y += 40) {
      for (const x of [122, 197]) g.fillRect(x, y, 2, 19);
    }
    for (const marker of [...STAGES.slice(1).map(stage => stage.start), FINISH]) {
      const y = 280 + (distance - marker) * 2.6;
      if (y < -12 || y > 320) continue;
      g.fillStyle = marker === FINISH ? '#F1E6CB' : '#42A5FF';
      for (let x = 46; x < 265; x += 20) g.fillRect(x, y, 10, 7);
    }
    for (const [id, item] of ROAD.entries()) {
      if (seen.has(id)) continue;
      const x = LANES[item.lane];
      const y = 280 + (distance - item.at) * 2.6;
      if (y < -45 || y > 330) continue;
      if (item.kind === 'car') drawCar(x, y - 18, '#9F736E', '#C9D6CA');
      else if (item.kind === 'ticket') {
        g.fillStyle = '#42A5FF'; g.fillRect(x - 7, y - 8, 14, 11);
        g.fillStyle = '#ECF5F6'; g.fillRect(x - 4, y - 5, 8, 2);
      } else {
        g.fillStyle = '#DB8C4E';
        g.beginPath();
        g.moveTo(x, y - 11); g.lineTo(x - 8, y + 8); g.lineTo(x + 8, y + 8);
        g.fill();
        g.fillStyle = '#F1E6CB'; g.fillRect(x - 4, y, 8, 2);
      }
    }
    drawCar(LANES[lane], 260, '#AEC183', '#263C36');
    g.strokeStyle = color('--electric');
    g.strokeRect(LANES[lane] - 12, 260, 24, 39);
    g.fillStyle = '#102416';
    g.fillRect(0, 0, 320, 35);
    for (let index = 0; index < hearts; index += 1) heart(g, 8 + index * 17, 7, 2);
    g.fillStyle = '#F0EEE5'; g.font = '11px monospace';
    gfLabel(g, stage.name, 76, 15);
    gfLabel(g, Math.floor(distance) + ' / ' + FINISH + ' m · Tickets ' + tickets, 76, 29);
    canvas.dataset.distance = String(distance);
  }

  function message(text) { status.textContent = text; }

  function tick(now) {
    if (!active) return;
    const dt = Math.min(0.045, (now - last) / 1000);
    last = now;
    if (document.hidden || document.body.dataset.paused === 'yes' || document.querySelector('dialog:modal')) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const previous = distance;
    distance = Math.min(FINISH, distance + dt * SPEED);
    for (const stage of STAGES.slice(1)) {
      if (previous < stage.start && distance >= stage.start) {
        checkpoint = stage.start;
        message('Checkpoint saved. ' + stage.name + '.');
      }
    }
    for (const [index, item] of ROAD.entries()) {
      if (seen.has(index)) continue;
      const gap = item.at - distance;
      if (gap < -8) seen.add(index);
      if (Math.abs(gap) > 7 || item.lane !== lane) continue;
      seen.add(index);
      if (item.kind === 'ticket') {
        if (!collected.has(index)) {
          collected.add(index);
          tickets += 1;
          hearts = Math.min(3, hearts + 1);
          message('Blue ticket collected. ' + hearts + ' car hearts left.');
        }
      } else {
        hearts -= 1;
        message(hearts ? 'Bump! ' + hearts + ' car hearts left.' : 'The car stopped. Retry from the latest checkpoint.');
        if (hearts === 0) {
          active = false;
          start.disabled = false;
          start.textContent = checkpoint ? 'Retry from checkpoint' : 'Start / retry';
          start.focus({ preventScroll: true });
          draw();
          return;
        }
      }
    }
    draw();
    if (distance === FINISH) {
      active = false;
      won = true;
      finish();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function move(step) {
    if (won || document.body.dataset.paused === 'yes' || document.querySelector('dialog:modal')) return;
    lane = Math.max(0, Math.min(2, lane + step));
    draw();
  }

  function button(label, onClick) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.addEventListener('click', onClick);
    buttons.append(control);
    return control;
  }

  button('←', () => move(-1)).setAttribute('aria-label', 'Steer left');
  const start = button('Start / retry', () => {
    if (active || won) return;
    distance = checkpoint;
    hearts = 3;
    lane = 1;
    seen.clear();
    for (const id of collected) seen.add(id);
    active = true;
    start.disabled = true;
    last = performance.now();
    message(checkpoint ? 'Back on the road from the saved checkpoint.' : 'Look ahead for traffic and steer with the arrows or buttons.');
    draw();
    frame = requestAnimationFrame(tick);
  });
  button('→', () => move(1)).setAttribute('aria-label', 'Steer right');

  function onKey(event) {
    if (event.target?.closest?.('input, textarea, select') || document.querySelector('dialog:modal')) return;
    const step = direction(event.key)?.[0];
    if (!step) return;
    event.preventDefault();
    if (!event.repeat) move(step);
  }

  window.addEventListener('keydown', onKey);
  message('Reach Carrefour. Blue tickets repair a heart. Checkpoints let you retry the last stretch.');
  draw();

  return () => {
    active = false;
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', onKey);
  };
}
