import { guard } from './guard.js';
import { createAudio } from './audio.js';
import { loadState, writeState, clearState } from './save.js';
import { mountMap } from './worldmap.js';
import { mountDistrict } from './explore.js';
import { eq } from '../games/eq.js';
import { drive } from '../games/drive.js';
import { playable } from './data.js';
import { mountDjerba } from '../worlds/djerba/play.js';
import { ensureDjerba } from '../worlds/djerba/logic.js';
import { mountRadio } from './radio.js';
import { createWelcomeSound } from './welcome-sound.js';

const scene = document.querySelector('#scene');
const nav = document.querySelector('#nav');
const engines = { eq, drive };
const state = loadState();
let cleanup = () => {};
let armedReset = false;
let allowSound = false;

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
  cleanup = mountDistrict(scene, district, state, {
    save,
    audio,
    launch: (place) => launch(place),
    openRadio: () => radio.toggle(),
    showMap,
    allowSound: () => allowSound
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
  const box = document.createElement('div');
  box.className = 'welcome';
  const heart = document.createElement('span');
  heart.className = 'pixel-heart welcome-heart';
  const heading = document.createElement('h2');
  heading.textContent = "GIRVINIA'S WORLD";
  const gsb = document.createElement('p');
  gsb.className = 'gsb';
  gsb.setAttribute('aria-hidden', 'true');
  gsb.append(document.createTextNode('GSB-01 '), Object.assign(document.createElement('span'), { textContent: '48101' }));
  const sub = document.createElement('p');
  sub.textContent = 'Love Tunis';
  const row = document.createElement('div');
  row.className = 'controls';
  const clip = createWelcomeSound();
  let muted = false;
  row.append(make('Start with sound', async () => {
    allowSound = true;
    audio.unlock();
    await clip.play({ muted });
    sub.textContent = 'Love Tunis';
    setTimeout(showSelect, muted ? 200 : 4200);
  }), make('Start silent', () => {
    allowSound = false;
    clip.stop();
    showSelect();
  }), make('Skip', () => { allowSound = false; clip.stop(); showSelect(); }), make('Replay', () => { if (allowSound) clip.play({ muted }); }), make('Mute intro', () => { muted = !muted; clip.stop(); }));
  box.append(heart, heading, gsb, sub, row);
  scene.append(box);
}

function make(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

function showSelect() {
  if (state.introSeen) {
    showMap();
    return;
  }
  clearScene();
  const heading = document.createElement('h2');
  heading.textContent = 'Choose a perspective';
  const text = document.createElement('p');
  text.textContent = 'Meet both of them. Zoufri carries a camera. Zoufreya carries a radio. The story underneath is the same.';
  const seen = { Zoufri: false, Zoufreya: false };
  const row = document.createElement('div');
  row.className = 'controls';
  scene.append(heading, text, row);
  for (const id of ['Zoufri', 'Zoufreya']) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = 'Meet ' + id;
    el.addEventListener('click', () => {
      seen[id] = true;
      text.textContent = id === 'Zoufreya'
        ? 'Zoufreya listens. The radio is hers.'
        : 'Zoufri frames the street. The camera is his.';
      el.setAttribute('aria-pressed', 'true');
      if (seen.Zoufri && seen.Zoufreya) {
        for (const who of ['Zoufri', 'Zoufreya']) {
          const play = document.createElement('button');
          play.type = 'button';
          play.textContent = 'Play as ' + who;
          play.addEventListener('click', () => {
            state.character = who;
            state.introSeen = true;
            save();
            showMap();
          });
          row.append(play);
        }
      }
    });
    row.append(el);
  }
}
window.addEventListener('pagehide', () => {
  cleanup();
  audio.dispose();
});
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('reduced');
showWelcome();
