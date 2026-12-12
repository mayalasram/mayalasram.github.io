import {brief} from '../../../shared/shell/brief.mjs';
import { drive } from '../../games/drive.js';

const root = document.querySelector('#scene');
let cleanup = () => {};

function stop() {
  cleanup();
  cleanup = () => {};
}

function start() {
  stop();
  root.replaceChildren();
  cleanup = drive(root, () => {
    stop();
    root.textContent = 'MISSION COMPLETE — restart to play again.';
  });
}

document.querySelector('#reset').addEventListener('click', start);
window.addEventListener('pagehide', stop);
brief('Reach Carrefour. Steer around obstacles and collect blue tickets to repair the car.',start);
