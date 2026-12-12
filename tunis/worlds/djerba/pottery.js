import { openQuestDialog } from '../../../shared/encounters/quest-dialog.js';

const profiles = [
  { part: 'foot', width: 44 },
  { part: 'belly', width: 92 },
  { part: 'rim', width: 60 }
];

import {brief} from '../../../shared/shell/brief.mjs';
export function openPottery(options){brief('Match the clay to the outline with the slider. Confirm each section before the clay dries.',()=>begin(options))}
function begin({ onWin, onClose }) {
  const view = openQuestDialog({
    title: 'Guellala pottery workshop',
    instructions: 'Shape the foot, belly and rim. Use the slider or Left and Right. Match the pale outline before pressing Set shape.',
    color: '#D99769', onClose
  });
  view.leave.textContent = 'Back to Guellala';
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 145;
  canvas.style.cssText = 'display:block;width:100%;height:auto;image-rendering:pixelated';
  canvas.setAttribute('aria-label', 'Clay shape and the potter’s outline');
  const g = canvas.getContext('2d');
  const label = document.createElement('label');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '28';
  slider.max = '108';
  slider.step = '2';
  slider.value = '68';
  slider.style.cssText = 'width:100%;min-height:44px';
  label.append('Clay width', slider);
  const caption = document.createElement('p');
  view.board.append(canvas, caption, label);
  const formed = [];
  let mistakes = 0;

  function display() {
    const stage = formed.length;
    const widths = profiles.map(({ width }, index) => formed[index] ?? (index === stage ? Number(slider.value) : width / 2));
    g.fillStyle = '#282C29';
    g.fillRect(0, 0, 240, 145);
    g.fillStyle = '#6C7870';
    g.fillRect(49, 123, 142, 9);
    profiles.forEach(({ width }, index) => {
      const y = 99 - index * 29;
      g.fillStyle = index === stage ? '#DE9A65' : '#9C5E45';
      g.fillRect(120 - widths[index] / 2, y, widths[index], 28);
      g.strokeStyle = '#F4D3A8';
      g.setLineDash([3, 3]);
      g.strokeRect(120 - width / 2, y, width, 28);
      g.setLineDash([]);
    });
    if (stage < profiles.length) caption.textContent = 'Shape the ' + profiles[stage].part + '. ' + (3 - mistakes) + ' attempts before the clay dries.';
  }

  function restart() {
    formed.length = 0;
    mistakes = 0;
    slider.value = '68';
    slider.disabled = false;
    confirm.disabled = false;
    retry.hidden = true;
    view.status.textContent = '';
    display();
    slider.focus();
  }

  const confirm = view.button('Set shape', () => {
    const target = profiles[formed.length].width;
    const current = Number(slider.value);
    if (Math.abs(target - current) > 6) {
      mistakes += 1;
      view.status.textContent = current < target ? 'Give the clay more width.' : 'Bring the clay in a little.';
      if (mistakes >= 3) {
        view.status.textContent = 'The clay dried. Start with a fresh lump.';
        slider.disabled = true;
        confirm.disabled = true;
        retry.hidden = false;
        retry.focus();
      }
    } else {
      formed.push(current);
      if (formed.length === profiles.length) {
        caption.textContent = 'The finished pot is ready for the kiln.';
        view.status.textContent = 'Pot finished. Guellala stamp saved.';
        slider.disabled = true;
        confirm.disabled = true;
        retry.hidden = false;
        onWin();
        view.leave.focus();
      } else {
        view.status.textContent = 'Shape holds.';
        slider.focus();
      }
    }
    display();
  });
  const retry = view.button('Try fresh clay', restart);
  slider.addEventListener('input', display);
  restart();
}
