import { districts, playable } from './data.js';
import { environmentState, markerColor, markerLabel } from '../../shared/map/state.js';
import { paintTunisMap } from '../../shared/map/illustrated.js';
import { shownName } from '../../shared/characters/names.js';
import { direction } from '../../assets/controls.js';

export function mountMap(scene, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = 'WORLD MAP';
  scene.append(title);
  const mapHelp = document.createElement('p'); mapHelp.textContent = 'The coast, the medina, and the harbour are on the map. Click a place or use the buttons. The green outline is where you are headed.'; scene.append(mapHelp);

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
  canvas.setAttribute('aria-label', 'Stylized Tunis coast. Arrows choose a district. Space or Enter walks in. Buttons below do the same.');
  scene.append(canvas);
  const gfx = canvas.getContext('2d');
  let index = Math.max(0, districts.findIndex((d) => d.id === state.focus));
  if (index < 0) index = 0;

  function terrain(id) {
    if (id === 'GLT' || id === 'KRM') return 'harbour';
    if (id === 'T01' || id === 'CAR') return 'pine';
    if (id === 'SBS') return 'medina';
    if (id === 'T08') return 'inland';
    return 'coast';
  }

  function draw() {
    const nodes = districts.map((district, i) => {
      const lot = district.platform && state.platform ? state.platform[district.platform] : null;
      const mandatory = district.game || district.platform ? 1 : 0;
      const done = district.platform ? (lot && lot.done ? 1 : 0) : (state.done.includes(district.id) ? 1 : 0);
      const sideOpen = district.platform === 'T15' && done === 1 && !(lot && lot.sides && lot.sides.includes('T-SQ03'));
      const stateName = environmentState({ locked: false, mandatory, done, sideOpen });
      const badge = markerLabel(stateName, done, mandatory) || (district.id === 'T01' ? '♪' : '');
      return {
        x: district.map.x,
        y: district.map.y,
        name: district.short,
        color: markerColor(stateName),
        badge,
        badgeColor: stateName === 'SIDE_QUEST_AVAILABLE' ? '#42A5FF' : district.id === 'T01' && !badge ? '#39FF14' : '#FF69B4',
        selected: i === index,
        terrain: terrain(district.id)
      };
    });
    paintTunisMap(gfx, nodes, state.character);
    const side = state.urban && state.urban.quests && state.urban.quests.run !== 'done';
    if (side) {
      const marsa = districts.find((place) => place.id === 'LMS');
      gfx.fillStyle = '#42A5FF';
      gfx.font = 'bold 12px monospace';
      gfx.fillText('!', marsa.map.x + 16, marsa.map.y + 6);
    }
  }

  function choose(i) {
    index = (i + districts.length) % districts.length;
    state.focus = districts[index].id;
    draw();
  }

  function enter() {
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
    if(event.repeat || document.body.dataset.paused==='yes' || document.querySelector('dialog[open]')) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      choose(index + (step[0] > 0 || step[1] > 0 ? 1 : -1));
    } else if ((event.key === 'Enter' || event.key === ' ' || event.code === 'Space')) {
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

  const roam = document.createElement('button');
  roam.type = 'button';
  roam.textContent = 'Explore the city on foot';
  roam.addEventListener('click', () => hooks.openOverworld && hooks.openOverworld());
  list.prepend(roam);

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
  hint.textContent = 'Pink marks an arcade still to finish. A blue exclamation mark on La Marsa is Hamma Guediri, and it is optional. The green ring is only the selection.';
  scene.append(hint);

  draw();
  canvas.focus({preventScroll:true});
  return () => window.removeEventListener('keydown', onKey);
}
