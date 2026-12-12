import {brief} from '../../../shared/shell/brief.mjs';
import { eq } from '../../games/eq.js?v=crate1';

const root = document.querySelector('#scene');
let cleanup = () => {};

function stop() {
  cleanup();
  cleanup = () => {};
}

function start() {
  stop();
  root.replaceChildren();
  cleanup = eq(root, () => {
    stop();
    root.textContent = 'MISSION COMPLETE — restart to play again.';
  });
}

document.querySelector('#reset').addEventListener('click', start);
window.addEventListener('pagehide', stop);
brief('Help Emine balance the music. Match the three sliders to the pink targets and check each mix.',start);
