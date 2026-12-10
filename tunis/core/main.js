import { guard } from './guard.js';
import { createAudio } from './audio.js';
import { loadState, writeState, clearState } from './save.js';
import { mountMap } from './worldmap.js';
import { mountDistrict } from './explore.js';
import { eq } from '../games/eq.js';
import { drive } from '../games/drive.js';
import { playable } from './data.js';

const scene = document.querySelector('#scene');
const nav = document.querySelector('#nav');
const engines = { eq, drive };
const state = loadState();
let cleanup = () => {};
let armedReset = false;

const audio = createAudio(() => state.audio);

function save() {
  writeState(state);
}

function clearScene() {
  cleanup();
  cleanup = () => {};
  scene.replaceChildren();
}

function el(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

function showMap() {
  audio.stopAmbience();
  clearScene();
  cleanup = mountMap(scene, state, {
    save,
    audio,
    showMap,
    enter: (district) => showDistrict(district)
  });
}

function showDistrict(district) {
  audio.stopAmbience(0.25);
  audio.unlock();
  clearScene();
  cleanup = mountDistrict(scene, district, state, {
    save,
    audio,
    launch: (place) => launch(place)
  });
}

function launch(district) {
  const engine = engines[district.game];
  if (!engine) return;
  audio.stopAmbience();
  clearScene();
  el('h2', district.name + ' / ARCADE', scene);
  const finish = () => {
    clearScene();
    if (!state.done.includes(district.id)) state.done.push(district.id);
    save();
    const heading = el('h2', 'MISSION COMPLETE', scene);
    const mark = document.createElement('span');
    mark.className = 'pixel-heart mission-heart';
    mark.setAttribute('aria-hidden', 'true');
    heading.append(mark);
    el('p', 'Echo: reserved for a future narrative update.', scene);
    el('p', state.done.length + '/' + playable.length + ' arcades completed. Districts can be walked again.', scene);
    const back = el('button', 'Return to map', scene);
    back.type = 'button';
    back.addEventListener('click', showMap);
  };
  cleanup = engine(scene, finish);
}

function bindMix() {
  const buses = ['music', 'ambience', 'sfx'];
  for (const bus of buses) {
    const slider = document.querySelector('#vol-' + bus);
    const mute = document.querySelector('#mute-' + bus);
    if (!slider || !mute) continue;
    slider.value = String(state.audio.volume[bus]);
    mute.setAttribute('aria-pressed', state.audio.mute[bus] ? 'true' : 'false');
    slider.addEventListener('input', () => {
      audio.unlock();
      state.audio.volume[bus] = Number(slider.value);
      save();
      audio.applyMix();
    });
    mute.addEventListener('click', () => {
      audio.unlock();
      state.audio.mute[bus] = !state.audio.mute[bus];
      mute.setAttribute('aria-pressed', state.audio.mute[bus] ? 'true' : 'false');
      save();
      audio.applyMix();
    });
  }
}

const mapButton = el('button', 'World map', nav);
mapButton.type = 'button';
mapButton.addEventListener('click', showMap);

const reset = el('button', 'Reset local progress', nav);
reset.type = 'button';
reset.addEventListener('click', () => {
  if (!armedReset) {
    armedReset = true;
    reset.textContent = 'Click again to reset';
    setTimeout(() => {
      armedReset = false;
      reset.textContent = 'Reset local progress';
    }, 4000);
    return;
  }
  armedReset = false;
  reset.textContent = 'Reset local progress';
  audio.stopAmbience();
  clearState();
  state.character = 'Zoufri';
  state.items = [];
  state.done = [];
  state.audio = { volume: { music: 0.8, ambience: 0.7, sfx: 0.8 }, mute: { music: false, ambience: false, sfx: false } };
  for (const bus of ['music', 'ambience', 'sfx']) {
    const slider = document.querySelector('#vol-' + bus);
    const mute = document.querySelector('#mute-' + bus);
    if (slider) slider.value = String(state.audio.volume[bus]);
    if (mute) mute.setAttribute('aria-pressed', 'false');
  }
  audio.applyMix();
  showMap();
});

guard(document.querySelector('#arcade'));
bindMix();
window.addEventListener('pagehide', () => {
  cleanup();
  audio.dispose();
});
showMap();
