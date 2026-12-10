import { guard } from './guard.js';
import { createAudio } from './audio.js';
import { loadState, writeState, clearState } from './save.js';
import { mountMap } from './worldmap.js';
import { mountDistrict } from './explore.js';
import { eq } from '../games/eq.js';
import { drive } from '../games/drive.js';
import { playable, districts, clips } from './data.js';
import { mountDjerba } from '../worlds/djerba/play.js';
import { ensureDjerba } from '../worlds/djerba/logic.js';
import { mountRadio } from './radio.js';
import { mountBoot } from '../../assets/gsb-boot.js';
import { mountStage } from '../../shared/gameplay/stage.js';
import { tunisLevels } from '../../shared/gameplay/levels.js';
import { bindPauseKey, configurePause } from '../../shared/shell/pause.js';
import { TUNIS_CAST } from '../../shared/characters/cast.js';
import { mountCharacterSelect } from '../../shared/characters/select.js';
import { cleanName, shownName } from '../../shared/characters/names.js';
import { mountPlatform } from '../../shared/gameplay/platform.js';
import { harbourLevel } from '../../shared/gameplay/lots-01c.js';

const scene = document.querySelector('#scene');
const nav = document.querySelector('#nav');
const engines = { eq, drive };
const state = loadState();
let cleanup = () => {};
let armedReset = false;
let allowSound = false;

const audio = createAudio(() => ({ ...state.audio, mute: Object.fromEntries(['music','ambience','sfx'].map(bus => [bus, !allowSound || state.audio.mute[bus]])) }));

function save() {
  writeState(state);
}

let activeDistrict = null;
function clearScene() {
  activeDistrict = null;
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
  const nameInput = document.querySelector('#display-name');
  if (nameInput) nameInput.value = shownName(state);
  clearScene();
  cleanup = mountMap(scene, state, {
    save,
    audio,
    showMap,
    enter: (district) => showDistrict(district),
    openDjerba: () => showDjerba(),
    openRadio: () => radio.toggle()
  });
}

function showDjerba() {
  audio.stopAmbience(0.2);
  audio.unlock();
  clearScene();
  ensureDjerba(state);
  cleanup = mountDjerba(scene, state, {
    save,
    audio,
    showMap,
    openRadio: () => radio.toggle()
  });
}

function showDistrict(district) {
  audio.stopAmbience(0.25);
  audio.unlock();
  clearScene();
  activeDistrict = district;
  cleanup = mountDistrict(scene, district, state, {
    save,
    audio,
    launch: (place) => launch(place),
    launchPlatform: (place) => launchPlatform(place),
    openRadio: () => radio.toggle(),
    showMap,
    allowSound: () => allowSound
  });
}

function enterPassage() {
  audio.stopAmbience(0.2);
  clearScene();
  let run = { stop() {} };
  const host = document.createElement('canvas');
  host.width = 480;
  host.height = 256;
  host.setAttribute('aria-label', 'La Marsa cistern');
  scene.append(host);
  run = mountStage(host, tunisLevels(), {
    start: 'tunis-street',
    progress: state.framework,
    reduced: document.body.classList.contains('reduced'),
    onProgress(progress) {
      state.framework = progress;
      save();
    },
    onSound() { audio.blip(); },
    onLeave() {
      showDistrict(districts.find((place) => place.id === 'LMS'));
    }
  });
  cleanup = () => run.stop();
}

function launchPlatform(district) {
  audio.stopAmbience();
  clearScene();
  el('h2', 'HARBOUR HOPPER', scene);
  el('p', 'Five pieces of gear. Bring them back to the fisherman. L marks the next piece.', scene);
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  canvas.setAttribute('aria-label', 'Harbour Hopper');
  scene.append(canvas);
  const who = shownName(state);
  const run = mountPlatform(canvas, harbourLevel(), {
    saved: (state.platform && state.platform.T15) || {},
    muted: () => !allowSound || (state.audio.mute.ambience && state.audio.mute.sfx),
    intro: state.character === 'Zoufri'
      ? who + ' frames the port as a day of work. The gear is the proof.'
      : who + ' listens for the tide. Bringing the gear back is the point of the walk.',
    toolLine: state.character === 'Zoufri'
      ? 'The viewfinder sits on the next piece of gear.'
      : 'The dial sits on the next piece of gear.',
    onReward(id, snap) {
      state.platform = state.platform || {};
      state.platform.T15 = snap;
      save();
    },
    onWin(snap) {
      state.platform = state.platform || {};
      state.platform.T15 = { ...snap, done: true };
      state.focus = district.id;
      save();
      clearScene();
      el('h2', 'GEAR RETURNED', scene);
      el('p', 'The fisherman has the five pieces. La Goulette stays open.', scene);
      const letter = (state.platform.T15.journal || []).find((line) => line.includes('letter'));
      if (letter) el('p', letter, scene);
      const back = el('button', 'Return to map', scene);
      back.type = 'button';
      back.addEventListener('click', showMap);
    }
  });
  cleanup = () => run.stop();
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
    state.focus = district.id;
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
  const mix = document.querySelector('#mix');
  if (mix && !document.querySelector('#display-name')) {
    const label = document.createElement('label');
    label.textContent = 'Display name';
    label.htmlFor = 'display-name';
    const field = document.createElement('input');
    field.id = 'display-name';
    field.maxLength = 20;
    field.value = shownName(state);
    const resetName = document.createElement('button');
    resetName.type = 'button';
    resetName.textContent = 'Use default name';
    field.addEventListener('change', () => {
      state.names = state.names || {};
      state.names[state.character] = cleanName(field.value, state.character);
      field.value = shownName(state);
      save();
      showMap();
    });
    resetName.addEventListener('click', () => {
      if (state.names) delete state.names[state.character];
      field.value = state.character;
      save();
      showMap();
    });
    mix.append(label, field, resetName);
  }
}

const soundButton = el('button', 'Sound: off', nav);
soundButton.type = 'button';
soundButton.addEventListener('click', () => {
  allowSound = !allowSound;
  if (allowSound) {
    audio.unlock();
    if (activeDistrict?.clip && clips[activeDistrict.clip]) audio.playClip(clips[activeDistrict.clip].src);
    audio.blip();
  } else {
    audio.stopAmbience(0.1);
    radio.close();
  }
  audio.applyMix();
  soundButton.textContent = allowSound ? 'Sound: on' : 'Sound: off';
  soundButton.setAttribute('aria-pressed', String(allowSound));
});

const mapButton = el('button', 'MAP [M]', nav);
mapButton.id = 'world-map-button';
mapButton.type = 'button';
mapButton.addEventListener('click', showMap);

const bagButton=el('button','Inventory',nav);bagButton.type='button';
const bagPanel=document.createElement('details');bagPanel.className='inventory-panel';
const bagSummary=document.createElement('summary');bagSummary.textContent='Collected objects';bagPanel.append(bagSummary);
const bagList=document.createElement('div');bagList.className='inventory-grid';bagPanel.append(bagList);nav.after(bagPanel);
function refreshBag(){bagList.replaceChildren();const items=Array.isArray(state.items)?state.items:[];
  for(const id of items){const card=document.createElement('div');card.className='inventory-card';card.textContent=String(id).replace(/[-_]/g,' ');bagList.append(card);}
  if(!items.length)bagList.textContent='The bag is empty.';
}
bagButton.addEventListener('click',()=>{refreshBag();bagPanel.open=!bagPanel.open;bagButton.setAttribute('aria-expanded',String(bagPanel.open));});
bagPanel.addEventListener('toggle',()=>{if(bagPanel.open)refreshBag();bagButton.setAttribute('aria-expanded',String(bagPanel.open));});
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
  state.names = {};
  state.items = [];
  state.done = [];
  state.introSeen = false;
  state.djerba = { journal: [], flags: {}, quests: {}, bouquet: 0, echo: '', passport: [], orders: 0 };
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
const radio = mountRadio(document.querySelector('#radio-host'), {
  passport: () => ensureDjerba(state).passport,
  onDiscover: (artist) => {
    const bag = ensureDjerba(state);
    const id = artist && artist.id;
    if (!id || bag.passport.includes(id)) return;
    bag.passport.push(id);
    const line = 'Music Passport: ' + artist.displayName + '. ' + (artist.card || '');
    if (!bag.journal.includes(line)) bag.journal.push(line.trim());
    save();
  },
  duckMusic: (on) => {
    if (on) {
      radio.musicWas = state.audio.mute.music;
      state.audio.mute.music = true;
    } else if (radio.musicWas !== undefined) {
      state.audio.mute.music = radio.musicWas;
    }
    const mute = document.querySelector('#mute-music');
    if (mute) mute.setAttribute('aria-pressed', state.audio.mute.music ? 'true' : 'false');
    audio.applyMix();
  }
});

function showWelcome() {
  clearScene();
  const host = document.createElement('div');
  host.id = 'welcome';
  document.body.append(host);
  cleanup = mountBoot(host, {
    title: 'LOVE TUNIS',
    async validate() {
      return Array.isArray(playable) && playable.length >= 2 && typeof save === 'function';
    },
    onPlay({ sound }) {
      allowSound = Boolean(sound);
      soundButton.textContent = allowSound ? 'Sound: on' : 'Sound: off';
      soundButton.setAttribute('aria-pressed', String(allowSound));
      if (allowSound) audio.unlock();
      audio.applyMix();
      host.remove();
      showSelect();
    }
  });
}

function make(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

function showSelect() {
  clearScene();
  const heading = document.createElement('h2');
  heading.textContent = 'Choose a perspective';
  scene.append(heading);
  cleanup = mountCharacterSelect(scene, {
    cast: TUNIS_CAST,
    names: state.names,
    continueId: state.introSeen ? state.character : '',
    continueLabel: state.introSeen ? shownName(state) : '',
    onContinue: showMap,
    onPlay({ id, displayName }) {
      state.character = id;
      state.names = state.names || {};
      state.names[id] = cleanName(displayName, id);
      state.introSeen = true;
      save();
      showMap();
    }
  });
}
window.addEventListener('pagehide', () => {
  cleanup();
  audio.dispose();
});
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('reduced');
configurePause({
  enabled: () => {
    const boot = document.querySelector('.gsb-boot');
    return !boot || boot.hidden;
  },
  onFreeze() {},
  onSettings() {
    const mix = document.querySelector('#mix');
    if (mix) mix.open = true;
  },
  onMap: showMap,
  onSave: save,
  onExit: showMap
});
bindPauseKey();
showWelcome();
