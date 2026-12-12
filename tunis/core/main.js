import {brief} from '../../shared/shell/brief.mjs';
import {activePlayer} from '../../gf-core-preview/storage.mjs?v=field1';
import { updateSoundToggles } from '../../shared/shell/sound-toggle.js';
import { createVoicePlayer, tunisTakes } from '../../shared/audio/voices.js?v=flow1';
import { finishQuest } from '../../shared/encounters/model.js';
import { openMapRun } from '../../shared/encounters/map-run.js?v=flow1';
import { guard } from './guard.js';
import { createAudio } from './audio.js?v=flow1';
import {SAVE_KEY} from './data.js?v=crate1';
import { tunisSnapshot, loadState, writeState, clearState } from './save.js?v=crate1';
import { mountMap } from './worldmap.js?v=flight1';
import { mountOverworld } from './overworld.js?v=walk1';
import { mountDistrict } from './explore.js?v=say2';
import { eq } from '../games/eq.js?v=crate1';
import { drive } from '../games/drive.js?v=walk1';
import { playable, districts, clips } from './data.js?v=crate1';
import { mountDjerba } from '../worlds/djerba/play.js?v=say2';
import { ensureDjerba } from '../worlds/djerba/logic.js';
import { mountRadio } from './radio.js';
import { mountBoot } from '../../assets/gsb-boot.js?v=flow1';
import { mountStage } from '../../shared/gameplay/stage.js';
import { tunisLevels } from '../../shared/gameplay/levels.js';
import { openCommunity } from '../../shared/shell/community.js?v=fr1';
import { bindPauseKey, configurePause } from '../../shared/shell/pause.js?v=exit1';
import { TUNIS_CAST } from '../../shared/characters/cast.js';
import { mountCharacterSelect } from '../../shared/characters/select.js';
import { installModalGuard } from '../../shared/shell/modal-guard.js?v=exit1';
import { cleanName, shownName } from '../../shared/characters/names.js';
import { CONTROL_LINE, mountPlatform } from '../../shared/gameplay/platform.js?v=field1';
import { harbourLevel } from '../../shared/gameplay/lots-01c.js';

const scene = document.querySelector('#scene');
const nav = document.querySelector('#nav');
document.querySelector('#leave-your-trace').addEventListener('click', openCommunity);
const engines = { eq, drive };
const state = loadState();
const removeModalGuard = installModalGuard();
let cleanup = () => {};
let armedReset = false;
let allowSound = false;
let holdQuiet = false;
let liveRun = null;
let startupQuiet = Promise.resolve();

const voice = createVoicePlayer(tunisTakes, () => (
  allowSound && !holdQuiet && !state.audio.mute.sfx ? state.audio.volume.sfx : 0
));

const audio = createAudio(() => ({ ...state.audio, mute: Object.fromEntries(['music','ambience','sfx'].map(bus => [bus, !allowSound || holdQuiet || state.audio.mute[bus]])) }));

function publishSound(options = {}) {
  const live = allowSound && !holdQuiet;
  document.body.dataset.sound = live ? 'on' : 'off';
  window.dispatchEvent(new CustomEvent('girvinia-sound', { detail: { on: live } }));
  if (live) audio.prime();
  audio.applyMix();
  if (liveRun && liveRun.armAudio) liveRun.armAudio(live);
  if (live) {
    const place = activeDistrict;
    if (!options.performance) startupQuiet.then(() => {
      if (!allowSound || holdQuiet || activeDistrict !== place) return;
      challengeMusic(gameTrack);
      if (!gameTrack && place && place.clip && clips[place.clip]) audio.playClip(clips[place.clip].src);
    });
    if (radio && radio.setAudible) radio.setAudible(true);
    if (options.blip) audio.blip();
  } else {
    voice.stop();
    audio.stopMusic();
    audio.stopAmbience(0.2);
    if (radio && radio.setAudible) radio.setAudible(false);
  }
  updateSoundToggles(allowSound);
}

function save() {
  writeState(state);
}

const guide = document.querySelector('#play-guide');
function guideControls(text) {
  guide.textContent = text;
  guide.parentElement.hidden = !text;
}

let activeDistrict = null;
let gameTrack = null;

function challengeMusic(track) {
  gameTrack = track;
  if (!allowSound || holdQuiet) return;
  const next = track || activeDistrict?.id;
  if (next && next !== 'silent') audio.startMusic(next);
  else audio.stopMusic();
}
function clearScene() {
  voice.stop();
  gameTrack = null;
  audio.stopMusic();
  guideControls('');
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

function showOverworld() {
  audio.stopMusic();
  audio.stopAmbience(0.2);
  if (allowSound && !holdQuiet) {
    audio.startMusic('T08');
    if (clips['la-goulette']) audio.playClip(clips['la-goulette'].src);
  }
  clearScene();
  guideControls('Move: arrows or pad · Near a marker: Space, Enter or tap Enter district.');
  cleanup = mountOverworld(scene, state, { save, showMap, enter: (district) => showDistrict(district) });
}

import {island as islandStops} from '../../shared/walk/island.js';
let islandArrival=new URLSearchParams(location.search).get('island');
function showMap(view = 'overview', startId = state.focus) {
  if(islandStops.has(islandArrival)){
    const start=islandArrival;islandArrival=null;
    return showDjerba(start);
  }
  view = view === 'side' ? 'side' : 'overview';
  audio.stopMusic();
  audio.stopAmbience();
  const nameInput = document.querySelector('#display-name');
  if (nameInput) nameInput.value = shownName(state);
  clearScene();
  activeDistrict = { id: 'T08' };
  if (allowSound && !holdQuiet) audio.startMusic('T08');
  guideControls(view === 'side' ? 'Walk with the arrows or pad. Space enters a nearby door.'
    : 'Walk with arrows or tap a point. Enter when close.');
  cleanup = mountMap(scene, state, {
    voiceVolume:()=>allowSound&&!holdQuiet&&!state.audio.mute.sfx?state.audio.volume.sfx:0,
    save,
    audio,
    showMap: () => showMap(view),
    changeView: showMap,
    enter: (district) => showDistrict(district),
    openDjerba: showDjerba,
    showFinale,
    openPatrol() {
      openMapRun({
        title: 'Petite Sicile Patrol', character: state.character, color: '#E4659C', sound: () => allowSound && audio.blip(),
        onPhase: (phase) => challengeMusic(phase === 2 ? 'SPRINT' : 'CHASE'),
        onWin() { finishQuest(state.urban, 'coastal-patrol'); save(); },
        onClose() { challengeMusic(null); scene.querySelector('canvas')?.focus(); }
      });
    },
    openRadio: () => radio.toggle(),
    openOverworld: () => showOverworld()
  }, view, startId);
}

function showDjerba(start,shop=false) {
  audio.stopMusic();
  audio.stopAmbience(0.2);
  if (allowSound && !holdQuiet) audio.prime();
  clearScene();
  activeDistrict = { id: 'DJB' };
  if (allowSound && !holdQuiet) audio.startMusic('DJB');
  guideControls('Choose an action: tap a button, or Tab then Enter · Mainland map: return to Tunis.');
  ensureDjerba(state);
  cleanup = mountDjerba(scene, state, {
    start:typeof start==='string'?start:null,shop,openIsland:showDjerba,
    visit:id=>showDistrict(districts.find(d=>d.id===id)),
    save,
    audio,
    voice,
    showMap,
    allowSound: () => allowSound,
    volume:()=>allowSound&&!holdQuiet&&!state.audio.mute.sfx?state.audio.volume.sfx:0,
    openRadio: () => radio.toggle()
  });
}

function showDistrict(district) {
  audio.stopMusic();
  audio.stopAmbience(0.05);
  if (allowSound && !holdQuiet) audio.prime();
  clearScene();
  guideControls('Move: arrows or pad · Space / Enter: interact · City map button or the left edge: leave · Esc: pause.');
  activeDistrict = district;
  if (allowSound && !holdQuiet) {
    audio.startMusic(district.id);
    if (district.clip && clips[district.clip]) audio.playClip(clips[district.clip].src);
  }
  cleanup = mountDistrict(scene, district, state, {
    save,
    audio,
    voice,
    challengeMusic,
    launch: (place) => launch(place),
    launchPlatform: (place) => launchPlatform(place),
    openRadio: () => radio.toggle(),
    showMap,
    allowSound: () => allowSound,
    enablePerformanceSound() {
      allowSound = true;
      restoreBus('sfx', 0.8);
      publishSound({ performance: true });
      save();
    }
  });
}

function enterPassage() {
  brief('Explore below the street. Jump gaps, crouch under obstacles and find the exit.',()=>beginPassage());
}
function beginPassage() {
  audio.stopAmbience(0.2);
  clearScene();
  guideControls('Move: arrows or pad · Jump: Space · Esc: pause.');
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

function showFinale() {
  clearScene();
  audio.stopAmbience();
  audio.stopMusic();
  if (allowSound && !holdQuiet) audio.startMusic('GLT');
  activeDistrict = { id: 'GLT' };
  guideControls('Choose a destination to keep playing.');
  const title = el('h2', 'THE COAST AT DUSK', scene);
  title.tabIndex = -1;
  el('p', state.character === 'Zoufreya'
    ? 'Zoufreya turns the dial one last time. The club mix gives way to the fisherman closing his toolbox, then to the sea.'
    : 'Zoufri takes the last picture from the quay. In one frame, the road lights, the club sign and the fisherman’s gear all catch the sunset.', scene);
  el('p', 'Gammarth’s soundcheck, the Relais drive and Harbour Hopper are complete. The coast stays open for the people and places you missed.', scene);
  el('button', 'Return to map', scene).addEventListener('click', showMap);
  el('button', 'Explore Djerba', scene).addEventListener('click', showDjerba);
  title.focus();
}

function launchPlatform(district) {
  brief('Recover five pieces of fishing gear. Jump with Space, duck with Down and hold Space to swim.',()=>beginPlatform(district));
}
function beginPlatform(district) {
  audio.stopAmbience();
  clearScene();
  challengeMusic('HOPPER');
  guideControls(CONTROL_LINE);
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
    output: () => audio.output('ambience'),
    actorId: state.character,
    audible: () => allowSound && !holdQuiet && !state.audio.mute.ambience,
    muted: () => !allowSound || holdQuiet || state.audio.mute.ambience,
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
      guideControls('Tap Play again or Return to map, or choose with Tab then Enter.');
      el('h2', 'GEAR RETURNED', scene);
      el('p', 'The fisherman has the five pieces. La Goulette stays open.', scene);
      const letter = (state.platform.T15.journal || []).find((line) => line.includes('letter'));
      if (letter) el('p', letter, scene);
      const again = el('button', 'Play again', scene);
      again.type = 'button';
      again.addEventListener('click', () => launchPlatform(district));
      const back = el('button', 'Return to map', scene);
      back.type = 'button';
      back.addEventListener('click', showMap);
    }
  });
  liveRun = run;
  cleanup = () => {
    if (liveRun === run) liveRun = null;
    run.stop();
  };
  const leave = el('button', 'City map', scene);
  leave.type = 'button';
  leave.addEventListener('click', showMap);
}

function launch(district) {
  brief(district.game==='drive'?'Reach Carrefour. Steer around obstacles and collect blue tickets to repair the car.':'Help Emine balance the music. Match the three sliders to the pink targets and check each mix.',()=>beginArcade(district));
}
function beginArcade(district) {
  const engine = engines[district.game];
  if (!engine) return;
  audio.stopAmbience();
  clearScene();
  challengeMusic(district.game === 'drive' ? 'RACE' : 'MIX');
  guideControls(district.game === 'drive'
    ? 'Steer: Left / Right or tap the arrows · Start / retry: tap or Tab then Enter.'
    : 'Adjust the sliders by touch or with Tab and arrows · Choose Check to validate.');
  el('h2', district.name + ' / ARCADE', scene);
  const finish = () => {
    clearScene();
    guideControls('Tap Play again or Return to map, or choose with Tab then Enter.');
    if (!state.done.includes(district.id)) state.done.push(district.id);
    state.focus = district.id;
    save();
    const heading = el('h2', 'MISSION COMPLETE', scene);
    const mark = document.createElement('span');
    mark.className = 'pixel-heart mission-heart';
    mark.setAttribute('aria-hidden', 'true');
    heading.append(mark);
    el('p', district.game === 'drive' ? 'The route is clear and the delivery has arrived.' : 'Emine brings the finished mix up on the speakers.', scene);
    el('p', state.done.length + '/' + playable.length + ' arcades completed. Districts can be walked again.', scene);
    const again = el('button', 'Play again', scene);
    again.type = 'button';
    again.addEventListener('click', () => launch(district));
    const back = el('button', 'Return to map', scene);
    back.type = 'button';
    back.addEventListener('click', showMap);
  };
  cleanup = engine(scene, finish, { context: () => audio.output('sfx') });
  const leave = el('button', 'City map', scene);
  leave.type = 'button';
  leave.addEventListener('click', showMap);
}

function restoreBus(bus, fallback) {
  state.audio.mute[bus] = false;
  if (!state.audio.volume[bus]) state.audio.volume[bus] = fallback;
  document.querySelector('#mute-' + bus)?.setAttribute('aria-pressed', 'false');
  const slider = document.querySelector('#vol-' + bus);
  if (slider) slider.value = String(state.audio.volume[bus]);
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
      if (allowSound) audio.prime();
      state.audio.volume[bus] = Number(slider.value);
      save();
      audio.applyMix();
    });
    mute.addEventListener('click', () => {
      if (allowSound) audio.prime();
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

const soundButton = el('button', '', document.body);
soundButton.className = 'game-sound game-sound-fixed';
soundButton.dataset.gameSoundToggle = '';
soundButton.hidden = true;
el('span', 'Sound: off', soundButton);
soundButton.type = 'button';
soundButton.id = 'sound-toggle';
function toggleSound() {
  if (document.querySelector('.gsb-boot') && !document.querySelector('.gsb-boot').hidden) return;
  allowSound = !allowSound;
  if (allowSound && ['music', 'ambience', 'sfx'].every((bus) => state.audio.mute[bus] || !state.audio.volume[bus])) {
    restoreBus('music', 0.8);
    save();
  }
  publishSound({ blip: true });
}
soundButton.addEventListener('click', toggleSound);
soundButton.addEventListener('game-sound-toggle', toggleSound);

const mapButton = el('button', 'MAP [M]', nav);
mapButton.id = 'world-map-button';
mapButton.type = 'button';
mapButton.addEventListener('click', showMap);

const bagButton=el('button','Inventory',nav);bagButton.type='button';
const bagPanel=document.createElement('details');bagPanel.className='inventory-panel';
const bagSummary=document.createElement('summary');bagSummary.textContent='Collected objects';bagPanel.append(bagSummary);
const bagList=document.createElement('div');bagList.className='inventory-grid';bagPanel.append(bagList);nav.after(bagPanel);
const keptNotes={
  'ryder-vinyl':['◉ Ryder · Brique Beats Session 10','Eddisco · Secret Vibes · Virtual vinyl.'],
  'manar-vinyl':['El Manar vinyl','El Padre Del Pluma · Listen between tracks.'],
  'bamboo-swatch':['Bamboo swatch','Gigi · Look beneath the woven seat.'],
  'zou-windscreen':['Microphone windscreen','Zou · Visit La Marsa on the full map. Listen before 00:17.'],
  'hamma-card':['Hamma card','A café card from Hamma. Looking at it does not spend it.'],
  'sea-glass':['sea glass','A piece of sea glass from the La Marsa cellar. It stays in the bag.'],
  'dj-bouquet':['bouquet','Flowers for the Djerba terrace. The island keeps the count.'],
  'dj-extra-flower':['extra flower','One flower left after the terrace opened.']
};
function refreshBag(){bagList.replaceChildren();const items=Array.isArray(state.items)?state.items:[];
  for(const id of items){
    const district=districts.find((entry)=>entry.item===id);
    const [label,detail]=district?[district.itemName,district.itemName+' from '+district.short+'. It is a keepsake.']:keptNotes[id]||[String(id).replace(/[-_]/g,' '),'This object stays in the bag.'];
    const card=document.createElement('button');card.type='button';card.className='inventory-card';
    const title=document.createElement('strong');title.textContent=label;
    const note=document.createElement('small');note.textContent='In the bag. ×1';
    card.append(title,note);
    card.addEventListener('click',()=>{note.textContent=detail+' Still in the bag. ×1';card.setAttribute('aria-pressed','true');});
    bagList.append(card);
    if(id==='ryder-vinyl'){
      const a=document.createElement('a');a.textContent='Hamdi Ryder · SoundCloud ↗';
      a.href='https://soundcloud.com/hamdiryder/brique-beats-session-10-hamdi-ryder';a.target='_blank';a.rel='noopener noreferrer';bagList.append(a);
    }
  }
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
  state.character = activePlayer()?.role || 'Zoufri';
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
    onPlay({ sound, audioContext, startupDone }) {
      allowSound = Boolean(sound);
      startupQuiet = startupDone || Promise.resolve();
      if (audioContext) audio.adopt(audioContext);
      host.remove();
      soundButton.hidden = false;
      publishSound();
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

let openedStory=false;
function startStory(){
 const travel=islandStops.has(islandArrival);
 showMap();
 if(!travel&&!openedStory){
  openedStory=true;scene.querySelector('[data-story]')?.click();
 }
}
function showSelect() {
  const profile=activePlayer();
  if(profile){
    state.character=profile.role;
    state.names=state.names||{};
    state.names[profile.role] ||= 'Player';
    state.introSeen=true;
    save();
    startStory();
    return;
  }
  clearScene();
  cleanup = mountCharacterSelect(scene, {
    title: 'LOVE TUNIS — CHOOSE YOUR PERSPECTIVE',
    cast: TUNIS_CAST,
    names: state.names,
    continueId: state.introSeen ? state.character : '',
    continueLabel: state.introSeen ? shownName(state) : '',
    onContinue: startStory,
    onPlay({ id, displayName }) {
      state.character = id;
      state.names = state.names || {};
      state.names[id] = cleanName(displayName, id);
      state.introSeen = true;
      save();
      startStory();
    }
  });
}
window.addEventListener('pagehide', () => {
  cleanup();
  removeModalGuard();
  audio.dispose();
});
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('reduced');
configurePause({
  enabled: () => {
    const boot = document.querySelector('.gsb-boot');
    return !boot || boot.hidden;
  },
  onFreeze() {
    holdQuiet = true;
    publishSound();
  },
  onResume() {
    holdQuiet = false;
    publishSound();
  },
  onSettings() {
    const mix = document.querySelector('#mix');
    if (mix) mix.open = true;
  },
  onMap: showMap,
  onSave: save,
  onExit: showMap
});
bindPauseKey();
window.__girviniaAudio = () => ({
  ...audio.snapshot(),
  allowSound,
  holdQuiet,
  label: soundButton.textContent,
  platform: Boolean(liveRun)
});
showWelcome();

import {bindCampaign} from '../../shared/shell/travel.mjs?v=duet1';
bindCampaign({
 session:activePlayer(),key:SAVE_KEY,
 snapshot:()=>state.introSeen?JSON.stringify(tunisSnapshot(state)):null,
 current:()=>(activePlayer()||localStorage).getItem(SAVE_KEY),
 commit(raw){
  const target=activePlayer()||localStorage;
  target.setItem(SAVE_KEY,raw);
  if(target.getItem(SAVE_KEY)!==raw)throw Error('Save failed');
 }
});
