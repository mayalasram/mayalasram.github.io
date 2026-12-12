import {stamped} from '../../shared/walk/island.js';
import {storyButton} from '../../journal/story/player.mjs?v=flight1';
import {atlasButton} from '../../shared/walk/atlas.js?v=say2';
import {activePlayer} from '../../gf-core-preview/storage.mjs?v=field1';
import { mapViewControls, mountOverview } from '../../shared/map/overview.js?v=flight1';
import { districts, playable } from './data.js';
import { shownName } from '../../shared/characters/names.js';
import { direction } from '../../assets/controls.js';
import { mountSideStreet } from '../../shared/map/side-street.js?v=flight1';

export function mountMap(scene, state, hooks, view = 'overview', startId = state.focus) {
  const side = view === 'side';
  const title = document.createElement('h2');
  title.textContent = 'WORLD MAP';
  const views=mapViewControls(view, next => hooks.changeView(next, street.nearest()?.id));
  const launchStreetStatus=p=>p.island?stamped(p.id,state.djerba,state.items):p.id==='eddisco'?state.items.includes('ryder-vinyl'):p.id==='manar'?state.items.includes('manar-vinyl'):p.id==='hafsia'?state.items.includes('zou-windscreen'):Boolean(p.game&&missions.find(m=>m.id===p.game)?.mark==='done');
  const launchStreet=start=>atlasButton('tunis',state.character,id=>enterPlace({id}),start,{
    won:launchStreetStatus,openIsland:hooks.openDjerba,
    state,save:hooks.save,volume:hooks.voiceVolume,quiet(){hooks.audio.stopMusic();hooks.audio.stopAmbience()}
  });
  views.append(storyButton('Tunis',state,activePlayer(),()=>{hooks.audio.stopMusic();hooks.audio.stopAmbience()}));
  views.prepend(launchStreet(()=>street.nearest()?.street||street.nearest()?.id||startId||'bhar'));
  scene.append(title,views);
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  canvas.tabIndex = 0;
  canvas.draggable = false;
  canvas.setAttribute('aria-label', side ? 'Side-view Tunis coast map' : 'Top-down Tunis coast map');
  if (side) canvas.dataset.mapView = 'side';
  scene.append(canvas);
  const location = document.createElement('p');
  location.setAttribute('role', 'status');
  const index = Math.max(0, districts.findIndex((district) => district.id === startId));
  const sideOpen = state.urban && state.urban.quests && state.urban.quests.run !== 'done';
  const missions = districts.map((district) => {
      const lot = district.platform && state.platform ? state.platform[district.platform] : null;
      const done = district.platform ? Boolean(lot && lot.done) : state.done.includes(district.id);
      return { id: district.id, label: district.short, ...district.map,
        mark: done ? 'done' : district.id === 'LMS' && sideOpen ? 'side' : '',
        terrain: district.id === 'GLT' || district.id === 'KRM' ? 'harbour'
          : district.id === 'T01' ? 'pine' : district.id === 'SBS' ? 'medina' : 'coast' };
    });
  const street = (side ? mountSideStreet : mountOverview)(canvas, {
    theme: 'tunis',won:launchStreetStatus,openStreet:id=>launchStreet(id).click(),
    actorId: state.character || 'Zoufri',
    startId: districts[index].id,
    onNear(_place, description) { location.textContent = description; },
    places: missions
  });

  function enterPlace(place) {
    if (!place) return;
    if(place.walk){launchStreet(place.street).click();return}
    state.focus = place.id;
    hooks.enter(districts.find((district) => district.id === place.id));
  }

  function enter() { enterPlace(street.nearest()); }

  scene.append(location);
  scene.append(street.controls(enter));
  canvas.addEventListener('click', (event) => enterPlace(street.placeAt(event)));

  function onKey(event) {
    if (document.body.dataset.paused === 'yes' || document.querySelector('dialog[open]')) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') return;
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      const offset = Math.sign(step[0]) || Math.sign(step[1]);
      if (side) street.setAxis(offset);
      else street.selectDirection(step,event.code||event.key);
      return;
    }
    if (event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      enter();
    }
  }
  function onKeyUp(event) {
    if (!side) street?.release(event.code||event.key);
    if (side && direction(event.key)) street.setAxis(0);
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);

  const patrol = document.createElement('button');
  patrol.type = 'button';
  patrol.textContent = 'Coastal Patrol';
  patrol.addEventListener('click', hooks.openPatrol);
  scene.append(patrol);

  const summary = document.createElement('p');
  const completed = playable.filter((district) => state.done.includes(district.id)).length + Number(state.platform?.T15?.done === true);
  summary.textContent = shownName(state) + ' · ' + completed + '/' + (playable.length + 1) + ' arcades completed.';
  scene.append(summary);

  const harbourFinished = state.platform?.T15?.done === true;
  const next = playable.find((district) => !state.done.includes(district.id));
  if (!next && harbourFinished) {
    const ending = document.createElement('button');
    ending.type = 'button';
    ending.textContent = 'Watch the coast at dusk';
    ending.addEventListener('click', hooks.showFinale);
    scene.append(ending);
  } else {
    const objective = document.createElement('p');
    objective.textContent = next
      ? 'Next arcade: ' + next.short + '. Talk to ' + next.ally + ' to get into the arcade.'
      : 'Next arcade: Harbour Hopper. Recover the fisherman’s gear in Petite Sicile.';
    scene.append(objective);
  }

  if(!activePlayer()){
  const picker = document.createElement('div');
  picker.className = 'controls';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Character');
  scene.append(picker);
  for (const id of ['Zoufri', 'Zoufreya']) {
    const button = document.createElement('button');
    button.type = 'button';
    const name = shownName(state, id);
    button.textContent = name === id ? id : name + ' (' + id + ')';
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
  }

  const list = document.createElement('div');
  list.className = 'controls';
  scene.append(list);
  districts.forEach((district) => {
    const button = document.createElement('button');
    button.type = 'button';
    const markDone = (district.platform ? harbourFinished : state.done.includes(district.id)) ? ' ✓' : '';
    button.textContent = '🔓 '+district.short + markDone;
    button.addEventListener('click', () => enterPlace(district));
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
  views.prepend(island);
  const tuner = document.createElement('button');
  tuner.type = 'button';
  tuner.textContent = 'Radio';
  tuner.addEventListener('click', () => hooks.openRadio && hooks.openRadio());
  list.append(tuner);

  const bag = document.createElement('p');
  const names = state.items.map((id) => {
    const found = districts.find((d) => d.item === id);
    return found ? found.itemName : id==='ryder-vinyl'?'Ryder · Brique Beats Session 10':id;
  });
  bag.textContent = 'Bag: ' + (names.join(', ') || 'empty');
  scene.append(bag);

  const hint = document.createElement('p');
  hint.textContent = 'Green marks a finished arcade. Blue marks an optional encounter.';
  scene.append(hint);

  canvas.focus({preventScroll:true});
  return () => {
    street.stop?.();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKeyUp);
  };
}
