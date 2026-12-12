import {gfLabel} from '../../shared/locale/lang.mjs';
import { arcadeSurface, stipple } from '../../shared/render/arcade-texture.js';
import { direction } from '../../assets/controls.js';
import { createActor } from '../../shared/characters/sprites.js?v=field1';
import { openQuestDialog } from '../../shared/encounters/quest-dialog.js';
import { keycap } from '../../shared/shell/keycap.js';

const STREET = [
  [null, 'fruit cart', null],
  ['puddles', null, 'delivery crates'],
  [null, 'market stall', null],
  [null, null, 'café chairs'],
  ['flower stand', 'market stall', null],
  [null, null, 'puddles'],
  [null, 'delivery crates', 'fruit cart'],
  ['roadworks', null, null],
  ['café tables', null, 'flower stand']
];
const LANES = ['Left', 'Middle', 'Right'];
const BEAT = 1160;
const VIGNETTES = [
  { name: 'Market arcade', verge: '#DAB190', road: '#5E6364', dash: '#F4DDAE', facade: '#9F6954' },
  { name: 'Courtyard', verge: '#82A385', road: '#627169', dash: '#E0D7A7', facade: '#516B5B' },
  { name: 'Café at dusk', verge: '#9E839B', road: '#4A5068', dash: '#CFB6DB', facade: '#684E70' }
];

export function rideBicycle({ character, onStart, onBeat, onWin, onClose }) {
  const view = openQuestDialog({
    wide: true,
    title: "Hamma's Bicycle",
    instructions: 'Read the road ahead and steer with ← or →. Use SPACE or ↑ to pedal. You can change one lane between stretches. Two bumps end the ride. Pedal as the beat light turns gold to earn a spare heart for the route.',
    color: '#FF69B4',
    onClose() { dispose(); }
  });
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 112;
  canvas.style.cssText = 'display:block;width:100%;height:auto;image-rendering:pixelated';
  canvas.setAttribute('aria-label', 'Three-lane bicycle route to the café');
  view.board.append(canvas);
  const beat = document.createElement('progress');
  beat.max = BEAT;
  beat.setAttribute('aria-label', 'Pedal rhythm');
  beat.style.width = '100%';
  const flow = document.createElement('p');
  view.board.append(beat, flow);
  const road = document.createElement('div');
  road.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px';
  view.board.append(road);
  const cells = LANES.map(() => {
    const cell = document.createElement('div');
    cell.style.cssText = 'padding:6px;border:2px solid;overflow-wrap:anywhere';
    road.append(cell);
    return cell;
  });
  const left = keycap(view.button('Left', () => steer(-1)), '←');
  const right = keycap(view.button('Right', () => steer(1)), '→');
  const pedal = keycap(view.button('Pedal', advance), 'SPACE', 'Pedal');
  const retry = view.button('Try again', reset);
  const g = canvas.getContext('2d');
  const actor = createActor(character, true);
  let lane, stretch, bumps, finished, origin, frame, rolling;
  let disposed = false;
  let beatFrame, beatStart, beatCount, lastBeat, spare;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenery = VIGNETTES.map(({ verge, road, facade }) => arcadeSurface(300, 112, (surface) => {
    surface.fillStyle = verge;
    surface.fillRect(0, 0, 300, 112);
    surface.fillStyle = road;
    surface.fillRect(20, 0, 260, 112);
    stipple(surface, 20, 0, 260, 112, '#EEF2D344', 8);
    surface.fillStyle = facade;
    for (let y = 0; y < 112; y += 28) {
      surface.fillRect(1, y, 15, 22);
      surface.fillRect(284, y + 9, 15, 18);
    }
    stipple(surface, 0, 0, 18, 112, '#FFF3DD66', 5);
    stipple(surface, 282, 0, 18, 112, '#FFF3DD66', 5);
  }));

  function updateBeat(now) {
    const part = (now - beatStart) % BEAT;
    beat.value = part;
    beat.style.accentColor = inTime(part) ? '#F6C06B' : '#85A98D';
    beatFrame = requestAnimationFrame(updateBeat);
  }

  function inTime(part) { return part <= 190 || part >= BEAT - 190; }

  function updateFlow() {
    flow.textContent = spare ? 'Spare heart ready.' : 'Rhythm ' + beatCount + '/3';
  }

  function render(shift = 0) {
    const section = Math.min(2, Math.floor(stretch / 3));
    g.drawImage(scenery[section], 0, 0);
    g.fillStyle = '#F8EDD2';
    g.font = 'bold 10px monospace';
    gfLabel(g, VIGNETTES[section].name, 24, 14);
    for (const x of [103, 197]) {
      g.fillStyle = VIGNETTES[section].dash;
      for (let y = -20 + shift; y < 112; y += 20) g.fillRect(x, y, 2, 10);
    }
    STREET[Math.min(stretch, STREET.length - 1)].forEach((obstacle, index) => {
      if (!obstacle) return;
      g.fillStyle = obstacle === 'puddles' ? '#729BC2' : '#D99B68';
      g.fillRect(50 + index * 94 - 12, 32 + shift, 24, 12);
      g.fillStyle = '#46363A';
      g.fillRect(50 + index * 94 - 12, 42 + shift, 24, 2);
    });
    g.fillStyle = '#F8DC8E';
    g.fillRect(50 + lane * 94 - 8, 99, 16, 3);
    actor.set('cycle');
    actor.step(rolling ? 0.02 : 0);
    actor.draw(g, 50 + lane * 94 - 13, 61, 1.6);
  }

  function draw() {
    const obstacles = STREET[stretch];
    for (const [index, cell] of cells.entries()) {
      cell.textContent = (index === lane ? 'Bicycle · ' : '') + LANES[index] + ': ' + (obstacles[index] || 'clear');
      cell.style.borderColor = index === lane ? '#39FF14' : '#777D77';
    }
    left.disabled = lane === 0 || Math.abs(lane - 1 - origin) > 1;
    right.disabled = lane === 2 || Math.abs(lane + 1 - origin) > 1;
    render();
  }

  function steer(offset) {
    const next = lane + offset;
    if (finished || rolling || next < 0 || next > 2 || Math.abs(next - origin) > 1) return;
    lane = next;
    draw();
  }

  function finish(won) {
    finished = true;
    cancelAnimationFrame(beatFrame);
    left.disabled = right.disabled = pedal.disabled = true;
    road.hidden = true;
    road.style.display = 'none';
    view.status.textContent = won
      ? 'Bicycle returned. Hamma rings the bell outside the café.'
      : 'Two bumps. The bicycle is safe, but the ride is over.';
    retry.hidden = won;
    (won ? view.leave : retry).focus();
    if (won) onWin({ bumps });
  }

  function advance() {
    if (finished || rolling) return;
    rolling = true;
    view.status.textContent = 'Pedaling through stretch ' + (stretch + 1) + '…';
    const obstacle = STREET[stretch][lane];
    const started = performance.now();
    const pulse = (started - beatStart) / BEAT;
    const count = Math.round(pulse);
    if (!obstacle && !spare && inTime((started - beatStart) % BEAT) && count !== lastBeat) {
      lastBeat = count;
      beatCount += 1;
      spare = beatCount >= 3;
      onBeat?.();
      updateFlow();
    }
    function roll(now) {
      if (!reduced && now - started < 240) {
        render(Math.floor((now - started) / 12) % 20);
        frame = requestAnimationFrame(roll);
        return;
      }
      rolling = false;
      const absorbed = obstacle && spare;
      if (absorbed) { spare = false; beatCount = 0; updateFlow(); }
      else if (obstacle) bumps += 1;
      if (bumps >= 2) return finish(false);
      stretch += 1;
      if (stretch === STREET.length) return finish(true);
      origin = lane;
      view.status.textContent = (absorbed ? 'Spare heart absorbed the bump. ' : obstacle ? 'You bumped into ' + obstacle + '. ' : '') +
        'Stretch ' + (stretch + 1) + ' of ' + STREET.length + '. Bumps: ' + bumps + ' of 2.';
      draw();
    }
    frame = requestAnimationFrame(roll);
  }

  function reset() {
    lane = origin = 1;
    stretch = bumps = 0;
    finished = rolling = false;
    pedal.disabled = false;
    retry.hidden = true;
    road.hidden = false;
    road.style.display = 'grid';
    view.status.textContent = 'Stretch 1 of ' + STREET.length + '. Bumps: 0 of 2.';
    draw();
    pedal.focus();
    cancelAnimationFrame(beatFrame);
    beatStart = performance.now();
    beatCount = 0;
    lastBeat = -1;
    spare = false;
    updateFlow();
    beatFrame = requestAnimationFrame(updateBeat);
    onStart?.();
  }

  view.dialog.addEventListener('keydown', (event) => {
    if (finished || event.target.closest('.game-sound, button:not(.game-keycap)')) return;
    const step = direction(event.key);
    if (!step && event.code !== 'Space') return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space' || step[1] < 0) advance();
    else if (step[0]) steer(step[0]);
  });

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(beatFrame);
    view.dialog.remove();
    onClose();
  }

  reset();
  return { dispose };
}
