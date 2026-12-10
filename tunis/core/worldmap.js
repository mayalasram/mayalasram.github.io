import { districts, playable } from './data.js';
import { shownName } from '../../shared/characters/names.js';
import { mountCoast } from './overworld.js';

export function mountMap(scene, state, hooks) {
  const title = document.createElement('h2');
  title.textContent = 'WORLD MAP';
  scene.append(title);
  const mapHelp = document.createElement('p'); mapHelp.textContent = 'Walk the coast road. Gates open the districts. Buttons bring you to a gate; Space or Enter goes in.'; scene.append(mapHelp);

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

  const coast = mountCoast(scene, state, hooks);

  const list = document.createElement('div');
  list.className = 'controls';
  scene.append(list);
  districts.forEach((district) => {
    const button = document.createElement('button');
    button.type = 'button';
    const markDone = state.done.includes(district.id) ? ' ✓' : '';
    button.textContent = district.short + markDone;
    button.addEventListener('click', () => {
      state.focus = district.id;
      coast.focus(district.id);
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
  hint.textContent = 'Pink quest marks still live inside the districts. On this road, Space enters the gate in front of you. Djerba is the ferry.';
  scene.append(hint);

  return () => coast.destroy();
}
