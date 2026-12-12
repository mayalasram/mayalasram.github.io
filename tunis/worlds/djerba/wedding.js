import { openQuestDialog } from '../../../shared/encounters/quest-dialog.js';

const FLOWERS = {
  jasmine: ['#FFF4D1', '#E1BC59', 5],
  rose: ['#EB778D', '#9F415E', 7],
  bougainvillea: ['#CA64BD', '#F7C7E1', 3]
};
const OPTIONS = {
  flower: ['jasmine', 'rose', 'bougainvillea'],
  foliage: ['olive', 'rosemary'],
  wrap: ['paper', 'cloth'],
  ribbon: ['mint', 'pink', 'gold']
};
const RIBBONS = { mint: '#89C9AA', pink: '#E583A6', gold: '#E3B456' };
const ORDERS = [
  { flower: 'jasmine', foliage: 'olive', wrap: 'cloth', ribbon: 'gold' },
  { flower: 'rose', foliage: 'rosemary', wrap: 'paper', ribbon: 'mint' },
  { flower: 'bougainvillea', foliage: 'olive', wrap: 'paper', ribbon: 'pink' }
];
const OUTCOMES = {
  discount: 'The discount wins a repeat customer. She asks for your card for the next wedding.',
  double: 'She pays double with a tight smile. The order is paid, and she leaves without your card.',
  free: 'You give her the bouquet. She leaves surprised, and the shop earns nothing on this order.'
};

function drawBouquet(canvas, selection) {
  const g = canvas.getContext('2d');
  g.fillStyle = '#26352E';
  g.fillRect(0, 0, 280, 150);
  const stems = [[93, 49], [111, 34], [140, 28], [166, 37], [188, 48], [126, 61], [155, 59]];
  if (selection.flower || selection.foliage) {
    g.strokeStyle = '#8BAC77';
    g.lineWidth = 3;
    for (const [x, y] of stems) {
      g.beginPath();
      g.moveTo(x, y + 7);
      g.lineTo(140, 138);
      g.stroke();
      if (selection.foliage) {
        g.fillStyle = selection.foliage === 'olive' ? '#A5B27C' : '#6F9E81';
        for (let leaf = 0; leaf < (selection.foliage === 'olive' ? 3 : 5); leaf += 1) {
          g.fillRect(x - 7 + leaf * 3, y + 14 + leaf * 4, selection.foliage === 'olive' ? 11 : 6, 3);
        }
      }
    }
  }
  if (selection.flower) {
    const [petal, center, count] = FLOWERS[selection.flower];
    for (const [x, y] of stems) {
      g.fillStyle = petal;
      for (let i = 0; i < count; i += 1) {
        const angle = i * Math.PI * 2 / count;
        g.fillRect(Math.round(x + Math.cos(angle) * 7) - 4, Math.round(y + Math.sin(angle) * 7) - 4, 9, 9);
      }
      g.fillStyle = center;
      g.fillRect(x - 3, y - 3, 6, 6);
    }
  }
  if (selection.wrap) {
    g.fillStyle = selection.wrap === 'paper' ? '#D5AE80' : '#AEB3D0';
    g.beginPath();
    g.moveTo(91, 72); g.lineTo(187, 72); g.lineTo(158, 139); g.lineTo(123, 139);
    g.closePath(); g.fill();
    g.fillStyle = selection.wrap === 'paper' ? '#E3C7A3' : '#CBC9E0';
    g.fillRect(116, 87, 48, 4);
  }
  if (selection.ribbon) {
    g.fillStyle = RIBBONS[selection.ribbon];
    g.fillRect(115, 119, 51, 7);
    g.fillRect(126, 125, 8, 13);
    g.fillRect(147, 125, 8, 13);
  }
  canvas.setAttribute('aria-label', 'Bouquet preview: ' + (Object.values(selection).join(', ') || 'empty workbench'));
}

import {brief} from '../../../shared/shell/brief.mjs';
export function openWeddingBouquet(options){brief('Read the order, then build the bouquet in 30 seconds. Present it to the bride.',()=>begin(options))}
function begin({ orderIndex, voice, onFinish, onClose }) {
  const order = ORDERS[orderIndex % ORDERS.length];
  const greeting = 'I’m already late. I hope you know what you’re doing.';
  const view = openQuestDialog({
    title: 'Thirty seconds to the wedding',
    instructions: '“' + greeting + '” The bride wants ' + Object.values(order).join(', ') + '.',
    color: '#E98CB1',
    onClose() { clearInterval(timer); voice?.stop(); onClose(); }
  });
  view.dialog.style.width = 'min(94vw, 620px)';
  view.leave.textContent = 'Back to the flower shop';
  const meter = document.createElement('p');
  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 150;
  canvas.style.cssText = 'display:block;width:100%;height:auto;image-rendering:pixelated';
  view.board.append(meter, canvas);
  let selection = {};
  let timer;
  let deadline = 0;
  let phase = 'ready';
  const fields = [];

  function tick() {
    const remaining = Math.max(0, deadline - performance.now());
    meter.textContent = Math.ceil(remaining / 1000) + ' seconds';
    if (remaining > 0) return true;
    clearInterval(timer);
    phase = 'ready';
    form.hidden = true;
    start.hidden = false;
    start.textContent = 'Retry the wedding order';
    view.status.textContent = 'Time is up. The bride is still waiting.';
    start.focus();
    return false;
  }

  const start = view.button('Start the 30-second timer', () => {
    selection = {};
    fields.forEach((field) => { field.selectedIndex = 0; });
    phase = 'building';
    deadline = performance.now() + 30000;
    drawBouquet(canvas, selection);
    start.hidden = true;
    form.hidden = false;
    view.status.textContent = '';
    tick();
    timer = setInterval(tick, 100);
    fields[0].focus();
  });

  const form = document.createElement('div');
  form.hidden = true;
  for (const [part, choices] of Object.entries(OPTIONS)) {
    const label = document.createElement('label');
    const field = document.createElement('select');
    field.style.minHeight = '44px';
    for (const choice of ['', ...choices]) field.add(new Option(choice || 'Choose', choice));
    field.addEventListener('change', () => {
      if (field.value) selection[part] = field.value;
      else delete selection[part];
      drawBouquet(canvas, selection);
    });
    label.append(part[0].toUpperCase() + part.slice(1) + ' ', field);
    form.append(label, document.createElement('br'));
    fields.push(field);
  }
  const submit = document.createElement('button');
  submit.type = 'button';
  submit.textContent = 'Present the bouquet';
  submit.addEventListener('click', () => {
    if (phase !== 'building' || !tick()) return;
    if (Object.keys(order).some((part) => selection[part] !== order[part])) {
      view.status.textContent = '“That is not what I ordered.” Check the recipe and try again.';
      return;
    }
    phase = 'price';
    clearInterval(timer);
    form.hidden = true;
    const question = 'Finally. What do I owe you?';
    view.status.textContent = '“' + question + '”';
    voice?.play('bride', question);
    const prices = [['discount', 'Offer a discount'], ['double', 'Charge double'], ['free', 'Make it free']];
    for (const [id, label] of prices) {
      view.button(label, () => {
        if (phase !== 'price') return;
        phase = 'done';
        view.status.textContent = OUTCOMES[id];
        for (const control of view.controls.querySelectorAll('button')) control.disabled = true;
        onFinish(id);
        view.leave.focus();
      });
    }
    view.controls.querySelector('button:not([hidden])')?.focus();
  });
  form.append(submit);
  view.board.append(form);
  meter.textContent = '30 seconds';
  drawBouquet(canvas, selection);
  start.focus();
  voice?.play('bride', greeting);
}
