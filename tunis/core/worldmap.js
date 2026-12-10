import { districts, playable } from './data.js';
import { shownName } from '../../shared/characters/names.js';
import { direction } from '../../assets/controls.js';
import { mountSideStreet } from '../../shared/map/side-street.js';

export function mountMap(scene, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = 'WORLD MAP';
  scene.append(title);
  const mapHelp = document.createElement('p'); mapHelp.textContent = 'Walk the coast in side view. Stand at a pink door and press Space, or tap a district below.'; scene.append(mapHelp);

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
  canvas.setAttribute('aria-label', 'Side-view Tunis coast. Arrows walk the street. Space or Enter opens the door in front of you. Buttons below do the same.');
  scene.append(canvas);
  let index = Math.max(0, districts.findIndex((d) => d.id === state.focus));
  if (index < 0) index = 0;
  const sideOpen = state.urban && state.urban.quests && state.urban.quests.run !== 'done';
  const street = mountSideStreet(canvas, {
    theme: 'tunis',
    actorId: state.character || 'Zoufri',
    startId: districts[index].id,
    places: districts.map((district) => {
      const lot = district.platform && state.platform ? state.platform[district.platform] : null;
      const done = district.platform ? Boolean(lot && lot.done) : state.done.includes(district.id);
      return { id: district.id, label: district.short, mark: done ? 'done' : district.id === 'LMS' && sideOpen ? 'side' : '' };
    })
  });

  function choose(i) {
    index = (i + districts.length) % districts.length;
    state.focus = districts[index].id;
    street.focus(districts[index].id);
  }

  function enter() {
    const here = street.nearest();
    const district = districts.find((place) => place.id === (here ? here.id : districts[index].id));
    state.focus = district.id;
    hooks.enter(district);
  }

  canvas.addEventListener('click', (event) => {
    const hit = street.placeAt(event);
    if (!hit) return;
    state.focus = hit.id;
    hooks.enter(districts.find((place) => place.id === hit.id));
  });

  function onKey(event) {
    if (document.body.dataset.paused === 'yes' || document.querySelector('dialog[open]')) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      street.setAxis(Math.sign(step[0]) || (step[1] > 0 ? 1 : -1));
      return;
    }
    if (event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      enter();
    }
  }
  function onKeyUp(event) {
    if (direction(event.key)) street.setAxis(0);
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);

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
  hint.textContent = 'A green square marks a finished arcade. A blue exclamation mark on La Marsa is Hamma Guediri, and it is optional. Walk to a pink door to go in.';
  scene.append(hint);

  canvas.focus({preventScroll:true});
  return () => {
    street.stop();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKeyUp);
  };
}
