import { direction } from '../../assets/controls.js';
import { openQuestDialog } from '../../shared/encounters/quest-dialog.js';

const STREET = [
  [null, 'fruit cart', null],
  ['puddles', null, 'delivery crates'],
  [null, null, 'café chairs'],
  ['market stall', 'market stall', null],
  [null, 'flower stand', null],
  ['café tables', null, 'café tables']
];
const LANES = ['Left', 'Middle', 'Right'];

export function rideBicycle({ onWin, onClose }) {
  const view = openQuestDialog({
    title: "Hamma's Bicycle",
    instructions: 'Return the bicycle to the café. Choose a lane before each stretch, then pedal. You can move one lane at a time. Use Left and Right to steer and Up to pedal, or use the buttons. Two bumps end the ride.',
    color: '#FF69B4',
    onClose
  });
  view.board.style.cssText = 'grid-template-columns:repeat(3,minmax(0,1fr));gap:4px';
  const cells = LANES.map(() => {
    const cell = document.createElement('div');
    cell.style.cssText = 'padding:8px;border:2px solid;overflow-wrap:anywhere';
    view.board.append(cell);
    return cell;
  });
  const laneButtons = LANES.map((name, index) => view.button(name, () => steer(index)));
  const pedal = view.button('Pedal', advance);
  const retry = view.button('Try again', reset);
  let lane, stretch, bumps, finished;

  function draw() {
    for (const [index, cell] of cells.entries()) {
      cell.textContent = (index === lane ? 'Bicycle · ' : '') +
        LANES[index] + ': ' + (STREET[stretch][index] || 'clear');
      cell.style.borderColor = index === lane ? '#39FF14' : '#777D77';
    }
    for (const [index, button] of laneButtons.entries()) {
      button.disabled = Math.abs(lane - index) > 1;
      button.setAttribute('aria-pressed', String(lane === index));
    }
  }

  function steer(index) {
    if (finished || Math.abs(lane - index) > 1) return;
    lane = index;
    draw();
    laneButtons[lane].focus();
  }

  function finish(won) {
    finished = true;
    pedal.disabled = true;
    for (const button of laneButtons) button.disabled = true;
    view.board.style.display = 'none';
    view.status.textContent = won
      ? 'Bicycle returned. Hamma rings the bell outside the café.'
      : 'Two bumps. The bicycle is safe, but the ride is over.';
    retry.hidden = won;
    (won ? view.leave : retry).focus();
    if (won) onWin();
  }

  function advance() {
    if (finished) return;
    const obstacle = STREET[stretch][lane];
    if (obstacle) bumps += 1;
    if (bumps >= 2) return finish(false);
    stretch += 1;
    if (stretch === STREET.length) return finish(true);
    view.status.textContent = (obstacle ? 'You bumped into ' + obstacle + '. ' : '') +
      'Stretch ' + (stretch + 1) + ' of ' + STREET.length + '. Bumps: ' + bumps + ' of 2.';
    draw();
  }

  function reset() {
    lane = 1;
    stretch = 0;
    bumps = 0;
    finished = false;
    pedal.disabled = false;
    retry.hidden = true;
    view.board.style.display = 'grid';
    view.status.textContent = 'Stretch 1 of ' + STREET.length + '. Bumps: 0 of 2.';
    draw();
    pedal.focus();
  }

  view.dialog.addEventListener('keydown', (event) => {
    const step = direction(event.key);
    if (!step || finished) return;
    const [dx, dy] = step;
    if (dy > 0) return;
    event.preventDefault();
    if (event.repeat) return;
    if (dy < 0) {
      advance();
      return;
    }
    const nextLane = lane + dx;
    if (nextLane >= 0 && nextLane < LANES.length) steer(nextLane);
  });

  reset();
}
