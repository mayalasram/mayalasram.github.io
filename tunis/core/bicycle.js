import { direction } from '../../assets/controls.js';
import { createActor } from '../../shared/characters/sprites.js';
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

export function rideBicycle({ character, onStart, onWin, onClose }) {
  const view = openQuestDialog({
    title: "Hamma's Bicycle",
    instructions: 'Read the road ahead and steer with ← or →. Use SPACE or ↑ to pedal. You can change one lane between stretches. Two bumps end the ride.',
    color: '#FF69B4',
    onClose() { dispose(); }
  });
  view.dialog.style.width = 'min(94vw, 600px)';
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 112;
  canvas.style.cssText = 'display:block;width:100%;height:auto;image-rendering:pixelated';
  canvas.setAttribute('aria-label', 'Three-lane bicycle route to the café');
  view.board.append(canvas);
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
  const actor = createActor(character);
  let lane, stretch, bumps, finished, origin, frame, rolling;
  let disposed = false;

  function render(shift = 0) {
    g.fillStyle = '#DEBC95';
    g.fillRect(0, 0, 300, 112);
    g.fillStyle = '#586063';
    g.fillRect(20, 0, 260, 112);
    for (const x of [103, 197]) {
      g.fillStyle = '#F4DDAE';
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
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function roll(now) {
      if (!reduced && now - started < 240) {
        render(Math.floor((now - started) / 12) % 20);
        frame = requestAnimationFrame(roll);
        return;
      }
      rolling = false;
      if (obstacle) bumps += 1;
      if (bumps >= 2) return finish(false);
      stretch += 1;
      if (stretch === STREET.length) return finish(true);
      origin = lane;
      view.status.textContent = (obstacle ? 'You bumped into ' + obstacle + '. ' : '') +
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
    view.dialog.remove();
    onClose();
  }

  reset();
  return { dispose };
}
