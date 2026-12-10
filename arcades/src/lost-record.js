import { direction } from '../../assets/controls.js';
import { openQuestDialog } from '../../shared/encounters/quest-dialog.js';

const ROUTE = [
  '#######',
  '#S.#.B#',
  '#..#..#',
  '#.....#',
  '#R.#..#',
  '#######'
];
const MOVES = { Up: [0, -1], Left: [-1, 0], Down: [0, 1], Right: [1, 0] };
const SECONDS = 30;

export function deliverRecord({ onWin, onClose }) {
  const view = openQuestDialog({
    title: 'The Lost Record',
    instructions: 'Pick up the record under the bench (R) and bring it to the sound booth (B) before soundcheck. Use the arrows or the direction buttons. Crates (#) block the way.',
    color: '#42A5FF',
    onClose() {
      clearInterval(timer);
      onClose();
    }
  });
  const map = document.createElement('div');
  map.setAttribute('aria-hidden', 'true');
  map.style.cssText = 'display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;max-width:280px';
  const tiles = ROUTE.map((row) => [...row].map(() => {
    const tile = document.createElement('span');
    tile.style.cssText = 'display:grid;place-items:center;aspect-ratio:1;font:bold 16px monospace';
    map.append(tile);
    return tile;
  }));
  const clock = document.createElement('p');
  view.board.append(map, clock);
  const start = view.button('Start delivery', reset);
  const buttons = Object.entries(MOVES).map(([key, [dx, dy]]) =>
    view.button(key, () => move(dx, dy)));
  let timer, x = 1, y = 1, record = false, deadline;
  view.status.textContent = 'Soundcheck starts 30 seconds after you begin. Bench: row 4, column 1. Booth: row 1, column 5.';

  function draw() {
    for (const [rowIndex, row] of tiles.entries()) {
      for (const [colIndex, tile] of row.entries()) {
        const cell = ROUTE[rowIndex][colIndex];
        const player = x === colIndex && y === rowIndex;
        const visible = player ? '●' : cell === 'S' || (record && cell === 'R') ? '.' : cell;
        tile.textContent = visible === '.' ? '' : visible;
        tile.style.backgroundColor = cell === '#' ? '#454B47' : '#263D2B';
        tile.style.color = player ? '#39FF14' : cell === 'B' || cell === 'R' ? '#42A5FF' : '#D0D2CC';
      }
    }
    for (const [index, [dx, dy]] of Object.values(MOVES).entries()) {
      buttons[index].disabled = !timer;
      buttons[index].setAttribute('aria-label', buttons[index].textContent +
        (ROUTE[y + dy][x + dx] === '#' ? ' (blocked)' : ''));
    }
  }

  function tick() {
    const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    clock.textContent = 'Time left: ' + remaining + ' s';
    if (!remaining) finish(false);
  }

  function reset() {
    x = 1;
    y = 1;
    record = false;
    deadline = performance.now() + SECONDS * 1000;
    timer = setInterval(tick, 150);
    start.hidden = true;
    view.status.textContent = 'Find the bench.';
    tick();
    draw();
    buttons[2].focus();
  }

  function finish(won) {
    clearInterval(timer);
    timer = undefined;
    view.status.textContent = won ? 'Record delivered. Soundcheck can begin.' : 'Soundcheck started before the record arrived.';
    start.hidden = won;
    start.textContent = 'Try again';
    draw();
    (won ? view.leave : start).focus();
    if (won) onWin();
  }

  function move(dx, dy) {
    if (!timer) return;
    tick();
    if (!timer) return;
    const next = ROUTE[y + dy][x + dx];
    if (next === '#') {
      view.status.textContent = 'Crates block that direction.';
      return;
    }
    x += dx;
    y += dy;
    if (next === 'R') record = true;
    if (next === 'B' && record) return finish(true);
    view.status.textContent = (record ? 'Record in hand. Find the booth.' : 'Find the bench.') +
      ' Row ' + y + ', column ' + x + '.';
    draw();
  }

  view.dialog.addEventListener('keydown', (event) => {
    const step = direction(event.key);
    if (!step || !timer) return;
    event.preventDefault();
    if (!event.repeat) move(...step);
  });
  draw();
  start.focus();
}
