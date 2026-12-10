import { districts, playable } from './data.js';
import { color, heart, neon } from './visual.js';
import { environmentState, markerColor, markerLabel } from '../../shared/map/state.js';
import { shownName } from '../../shared/characters/names.js';

export function mountMap(scene, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = 'WORLD MAP';
  scene.append(title);
  const mapHelp = document.createElement('p'); mapHelp.textContent = 'Choose a district on the illustrated route or use the buttons below. Schematic map.'; scene.append(mapHelp);

  const summary = document.createElement('p');
  const who = state.character === 'Zoufreya' ? 'The radio is out.' : 'The camera is out.';
  summary.textContent = 'Playing as ' + shownName(state) + '. ' + who + ' ' + state.done.length + '/' + playable.length + ' arcades completed.';
  scene.append(summary);

  const hearts = document.createElement('div');
  hearts.className = 'heart-row';
  hearts.setAttribute('aria-hidden', 'true');
  const mark = document.createElement('span');
  mark.className = 'pixel-heart';
  hearts.append(mark, document.createTextNode(' ' + state.character));
  scene.append(hearts);

  const picker = document.createElement('div');
  picker.className = 'controls';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Character');
  scene.append(picker);
  for (const id of ['Zoufri', 'Zoufreya']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = shownName(state, id);
    button.setAttribute('aria-label', id + ', display name ' + shownName(state, id));
    button.setAttribute('aria-pressed', state.character === id ? 'true' : 'false');
    button.addEventListener('click', () => {
      state.character = id;
      hooks.save();
      hooks.audio.blip();
      hooks.showMap();
    });
    picker.append(button);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  canvas.tabIndex = 0;
  canvas.draggable = false;
  canvas.setAttribute('aria-label', 'Stylized Tunis coast. Arrows choose a district. Enter walks in. Buttons below do the same.');
  scene.append(canvas);
  const gfx = canvas.getContext('2d');
  let index = Math.max(0, districts.findIndex((d) => d.id === state.focus));
  if (index < 0) index = 0;

  function draw() {
    const dark = color('--dark');
    gfx.fillStyle = color('--concrete');
    gfx.fillRect(0, 0, 320, 180);
    gfx.fillStyle = '#739BA8';
    gfx.beginPath(); gfx.moveTo(220,0); gfx.lineTo(320,0); gfx.lineTo(320,180); gfx.lineTo(250,180); gfx.lineTo(235,145); gfx.lineTo(255,105); gfx.lineTo(205,65); gfx.closePath(); gfx.fill();
    gfx.strokeStyle='#E8D8B6'; gfx.lineWidth=4; gfx.stroke(); gfx.lineWidth=1;
    gfx.strokeStyle='#F4F1EA'; gfx.lineWidth=3;
    gfx.beginPath(); districts.forEach((d,i)=>{const x=d.map.x+7,y=d.map.y+7;if(i===0)gfx.moveTo(x,y);else gfx.lineTo(x,y);}); gfx.stroke(); gfx.lineWidth=1;
    gfx.fillStyle='#294F60'; gfx.font='10px monospace'; gfx.fillText('MEDITERRANEAN',225,16);
    gfx.fillStyle='#454B47'; gfx.fillText('TUNIS',8,12);
    districts.forEach((district, i) => {
      const lot = district.platform && state.platform ? state.platform[district.platform] : null;
      const mandatory = district.game || district.platform ? 1 : 0;
      const done = district.platform ? (lot && lot.done ? 1 : 0) : (state.done.includes(district.id) ? 1 : 0);
      const sideOpen = district.platform === 'T15' && done === 1 && !(lot && lot.sides && lot.sides.includes('T-SQ03'));
      const stateName = environmentState({ locked: false, mandatory, done, sideOpen });
      gfx.fillStyle = markerColor(stateName);
      gfx.fillRect(district.map.x, district.map.y, 14, 14);
      gfx.strokeStyle = dark;
      gfx.strokeRect(district.map.x, district.map.y, 14, 14);
      if (i === index) neon(gfx, district.map.x - 3, district.map.y - 3, 20, 20);
      const badge = markerLabel(stateName, done, mandatory);
      if (badge) {
        gfx.fillStyle = stateName === 'SIDE_QUEST_AVAILABLE' ? '#42A5FF' : '#FF69B4';
        gfx.font = '12px monospace';
        gfx.fillText(badge, district.map.x + 16, district.map.y + 10);
      }
      if (district.id === 'T01') {
        gfx.fillStyle = color('--electric');
        gfx.font = '12px monospace';
        gfx.fillText('♪', district.map.x + 16, district.map.y + 10);
      }
      gfx.fillStyle = dark;
      gfx.font = '10px monospace';
      gfx.fillText(district.short, district.map.x - 4, district.map.y + 26);
    });
  }

  function choose(i) {
    index = (i + districts.length) % districts.length;
    state.focus = districts[index].id;
    draw();
  }

  function enter() {
    hooks.audio.unlock();
    hooks.enter(districts[index]);
  }

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    const hit = districts.findIndex((d) => Math.hypot(d.map.x + 7 - x, d.map.y + 7 - y) < 22);
    if (hit >= 0) {
      choose(hit);
      enter();
    }
  });

  function onKey(event) {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'd' || event.key === 'D' || event.key === 's' || event.key === 'S') {
      event.preventDefault();
      choose(index + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'a' || event.key === 'A' || event.key === 'w' || event.key === 'W') {
      event.preventDefault();
      choose(index - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      enter();
    }
  }

  window.addEventListener('keydown', onKey);

  const list = document.createElement('div');
  list.className = 'controls';
  scene.append(list);
  districts.forEach((district, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const markDone = state.done.includes(district.id) ? ' ✓' : '';
    button.textContent = district.short + markDone;
    button.addEventListener('click', () => {
      choose(i);
      enter();
    });
    list.append(button);
  });

  const island = document.createElement('button');
  island.type = 'button';
  island.textContent = 'Djerba island';
  island.addEventListener('click', () => hooks.openDjerba && hooks.openDjerba());
  list.append(island);
  const tuner = document.createElement('button');
  tuner.type = 'button';
  tuner.textContent = 'Radio';
  tuner.addEventListener('click', () => hooks.openRadio && hooks.openRadio());
  list.append(tuner);

  const bag = document.createElement('p');
  const names = state.items.map((id) => {
    const found = districts.find((d) => d.item === id);
    return found ? found.itemName : id;
  });
  bag.textContent = 'Bag: ' + (names.join(', ') || 'empty');
  scene.append(bag);

  const hint = document.createElement('p');
  hint.textContent = 'Pink with an exclamation mark has an arcade still to finish. Sand means it can be walked again. The green ring is only the selection.';
  scene.append(hint);

  draw();
  return () => window.removeEventListener('keydown', onKey);
}
