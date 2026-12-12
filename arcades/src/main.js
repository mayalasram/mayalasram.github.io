import '../../shared/characters/speech.js?v=say2';
import {brief} from '../../shared/shell/brief.mjs';
import {gfLabel} from '../../shared/locale/lang.mjs?v=flight1';
import {tr} from '../../shared/locale/lang.mjs?v=flight1';
import {cities as walkCities} from '../../shared/walk/routes.js?v=crate1';
import {placeCard} from '../../shared/places/card.js';
import {vignette} from '../../shared/render/vignettes.js';
import {atlasButton} from '../../shared/walk/atlas.js?v=say2';
import {activePlayer} from '../../gf-core-preview/storage.mjs?v=field1';
import { keycap } from '../../shared/shell/keycap.js';
import { updateSoundToggles } from '../../shared/shell/sound-toggle.js';
import { belgradeCast, belgradeTakes, createVoicePlayer } from '../../shared/audio/voices.js?v=flow1';
import { openMapRun } from '../../shared/encounters/map-run.js?v=flow1';
import { mapViewControls, mountOverview } from '../../shared/map/overview.js?v=flight1';
import { direction } from '../../assets/controls.js';
import { finishQuest, remember } from '../../shared/encounters/model.js';
import { deliverRecord } from './lost-record.js';
import { drawItem } from './sprites.js?v=field1';
import { createActor } from '../../shared/characters/sprites.js?v=field1';
import { createAudio } from './audio.js?v=flow1';
import { loadContent } from './content.js';
import { createInput } from './input.js?v=places1';
import { openEscape, openFrequency, openShopping } from './minigames.js?v=places1';
import { STORY_KEY, storySnapshot, clearStory, emptyState, give, loadStory, note, qty, take, writeStory } from './save.js?v=exit1';
import { mountWorld } from './world.js?v=walk1';
import { mountBoot } from '../../assets/gsb-boot.js?v=flow1';
import { mountStage } from '../../shared/gameplay/stage.js';
import { belgradeLevels } from '../../shared/gameplay/levels.js';
import { openCommunity } from '../../shared/shell/community.js?v=fr1';
import { bindPauseKey, configurePause, openPause as openShellPause } from '../../shared/shell/pause.js?v=exit1';
import { BELGRADE_CAST } from '../../shared/characters/cast.js';
import { mountCharacterSelect } from '../../shared/characters/select.js';
import { installModalGuard } from '../../shared/shell/modal-guard.js?v=exit1';
import { cleanName, shownName } from '../../shared/characters/names.js';
import { start, objectives, completeTask, advance, dialogue, choose, rename } from './studio-reunion.js';
import { mountSideStreet } from '../../shared/map/side-street.js?v=flight1';
import { CONTROL_LINE, mountPlatform } from '../../shared/gameplay/platform.js?v=field1';
import { towerLevel } from '../../shared/gameplay/lots-01c.js';

const demo = location.pathname.includes('/demo/');
const removeModalGuard = installModalGuard();
const byId = (id) => document.getElementById(id);
const say = (text) => { byId('status').textContent = text; };

let content;
let state;
let input;
let audio;
let world;
let mode = 'menu';
let patrolMusic = '';
const challengeThemes = { escape: 'escape', freq: 'puzzle', stage: 'underpass', tower: 'underpass' };
let cancelMode = () => {};
let selectStop = () => {};

function setMode(next, mapView) {
  mode = next;
  byId('panel').toggleAttribute('data-game-controls', next === 'escape');
  byId('act-e').hidden = next === 'escape';
  keycap(byId('act-space'), next === 'escape' ? 'SPACE' : 'L', next === 'escape' ? 'Jump' : 'Tool');
  playChallengeTheme();
  const guide = byId('play-guide');
  if (!guide) return;
  const lines = {
    world: 'Move: arrows or pad · Space / Enter: interact · M: map · Esc: pause.',
    talk: 'Dialogue: tap a choice, or Tab then Enter.',
    map: mapView === 'side'
      ? 'Walk with the arrows or touch buttons. Space opens a nearby door.'
      : 'Tap a district or select it with the arrows, then press Enter.',
    tower: CONTROL_LINE + ' M or MAP: leave.',
    stage: 'Move: arrows or pad · Jump: Space · Esc: pause.',
    panel: 'Choose an action: tap a button, or Tab then Enter.',
    shop: 'Choose an item or action: tap, or Tab then Enter.',
    freq: 'Adjust the controls by touch or keyboard. Choose Check the mix to validate.',
    escape: 'Move: Left / Right or pad · Jump: Space or tap Jump · Leave: exit.'
  };
  guide.textContent = lines[next] || '';
  guide.parentElement.hidden = !guide.textContent;
}

function hero(id) {
  return content.characters.playable.find((person) => person.id === id);
}

function itemName(id) {
  return content.items[id]?.name || id;
}

function persist() {
  if (!demo) writeStory(state);
}

function hud() {
  const person = hero(state.character);
  const place = content.scenes[state.room]?.name || 'City';
  const contact=byId('realPlace');
  if(contact && contact.dataset.room!==state.room){
    contact.dataset.room=state.room;
    const stop=[...walkCities.belgrade.places.values()].find(p=>p.game && p.game===state.room);
    contact.replaceChildren(...(stop?[placeCard('belgrade',stop)]:[]));
  }
  const hudHost = byId('hud');
  hudHost.replaceChildren();
  const name = document.createElement('span');
  name.textContent = state.character ? shownName(state) : '—';
  const where = document.createElement('span');
  where.textContent = place;
  const hearts = document.createElement('span');
  hearts.setAttribute('aria-label', `Hearts ${state.hearts} of ${state.maxHearts}`);
  for (let i = 0; i < state.maxHearts; i += 1) {
    const mark = document.createElement('i');
    mark.className = i < state.hearts ? 'heart on' : 'heart';
    mark.setAttribute('aria-hidden', 'true');
    hearts.append(mark);
  }
  const rakija = document.createElement('span');
  rakija.textContent = `Rakija ${state.rakijaCycle}/3`;
  const luck = document.createElement('span');
  luck.textContent = `Luck ${state.luck}`;
  const fragments = document.createElement('span');
  fragments.textContent = `Fragments ${state.fragments}/20`;
  const modeLabel = document.createElement('span');
  modeLabel.textContent = demo ? 'DEMO' : 'STORY';
  name.className='hud-player'; where.className='hud-location'; hearts.className='hud-health';
  hudHost.append(name, where, hearts, rakija, luck, fragments, modeLabel);
  document.body.classList.toggle('reduced', state.settings.reduced === true);
  const slots = byId('slots');
  slots.replaceChildren();
  quickItems().forEach((item) => {
    const slot=control(itemName(item.id)+' ×'+item.qty,()=>{if(mode==='world')useItem(item.id);});
    slot.prepend(itemIcon(item.id));slots.append(slot);
  });
  const tool = person ? person.tool : 'tool';
  slots.append(control(tool, () => { if (mode === 'world') onTool(); }));
}

function control(label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', action);
  return el;
}

function clearPanel() {
  byId('panel').replaceChildren();
}

let talkKey = null;
let allowSound = false;
let holdQuiet = false;
let liveRun = null;
let startupQuiet = Promise.resolve();
const voice = createVoicePlayer(belgradeTakes, () => (
  allowSound && !holdQuiet && state && !state.settings.mute ? state.settings.sfx : 0
));

let mapKey = null;

function showPlace(view) {
  document.body.dataset.view = view;
  byId('realPlace').hidden=view==='map';
  const stage = document.querySelector('.stage');
  if (stage) stage.hidden = view === 'map';
}

let mapStreet = null;
function clearMapKeys() {
  if (mapKey) {
    window.removeEventListener('keydown', mapKey, true);
    if (mapKey.up) window.removeEventListener('keyup', mapKey.up);
  }
  mapStreet?.stop?.();
  mapKey = null;
  mapStreet = null;
}

function closeDialogue() {
  voice.stop();
  if (talkKey) window.removeEventListener('keydown', talkKey);
  talkKey = null;
  byId('talk').hidden = true;
}

function resume(message) {
  const leavingChallenge = Boolean(challengeThemes[mode]);
  clearMapKeys();
  showPlace('world');
  if (input) input.setMode('world');
  closeDialogue();
  const cancel = cancelMode;
  cancelMode = () => {};
  cancel();
  setMode('world');
  if (leavingChallenge) bed();
  clearPanel();
  if (message) say(message);
  hud();
  byId('screen').focus();
}

function grant(flag, echoId, passportId) {
  if (!state.flags[flag]) {
    state.flags[flag] = true;
    state.fragments = Math.min(content.balance.heartFragmentGoal, state.fragments + 1);
    note(state, `Fragment ${state.fragments} from ${flag}.`);
  }
  if (echoId && !state.echoes.includes(echoId)) {
    state.echoes.push(echoId);
    const echo = content.echoes.items.find((item) => item.id === echoId);
    if (echo) note(state, `${echo.name}: ${echo.text}`);
  }
  if (passportId && !state.passport.includes(passportId)) state.passport.push(passportId);
  persist();
  hud();
}

function panel(title, nodes, extra = []) {
  if (mode === 'escape' || mode === 'freq') return;
  setMode('panel');
  say(title);
  const host = byId('panel');
  host.replaceChildren(...nodes, ...extra, control('Back', () => resume()));
  host.querySelector('button')?.focus({ preventScroll: true });
}

function paragraphs(lines) {
  return lines.map((line) => {
    const el = document.createElement('p');
    el.textContent = line;
    return el;
  });
}

function useItem(id) {
  const def = content.items[id];
  if (!def || qty(state,id)<1) return;
  if(document.body.dataset.paused==='yes') return;
  if (def.use === 'heal') {
    if (state.hearts >= state.maxHearts) {
      say('Hearts are already full.');
      return;
    }
    if (take(state, id)) {
      state.hearts += 1;
      audio.chime();
      persist();
      hud();
      say('One heart restored.');
    }
    return;
  }
  say(def.note);
}

function onTool() {
  audio.tone('sfx', { type: 'sine', freq: state.character === 'vuk' ? 740 : 420, dur: 0.12, gain: 0.03 });
  const place = content.scenes[state.room]?.name || 'the city';
  const localClues={
    cukarica:{vuk:'Camera: a low rectangular shadow interrupts the concrete wall.',nika:'Radio: a faint signal seems to come from below street level.'},
    'cuka-service-room':{vuk:'Camera: a small metallic reflection catches the light.',nika:'Radio: the signal grows clearer near a small power source.'}
  };
  const clue=localClues[state.room]?.[state.character];
  if(clue){note(state,clue);if(state.character==='vuk'&&!state.photos.includes(clue))state.photos.push(clue);persist();say(clue);return;}

  if (state.character === 'vuk') {
    const line = `Photo, ${place}: concrete, a window, and something left in the frame.`;
    if (!state.photos.includes(line)) state.photos.push(line);
    say('Camera: the frame is saved under Photos.');
  } else {
    note(state, 'Radio: a faint signal points toward DIMM.');
    say('Radio: a faint signal points toward DIMM.');
  }
  persist();
}

function onPickup(result, itemId) {
  if (result === 'full') say('The bag is full.');
  else if (result === 'lucky') {
    audio.glass();
    audio.chime();
    say('Živeli! One luck token.');
  } else if (result === 'full-luck') {
    audio.glass();
    say('Živeli! Luck is already full, so the extra glass becomes a journal line.');
  } else if (itemId === 'rakija-glass') {
    audio.glass();
    say(`Rakija glass ${state.rakijaCycle} of 3.`);
  } else {
    audio.blip();
    say(`Collected ${itemName(itemId)}.`);
  }
  persist();
  hud();
}

function onUrban(spec) {
  setMode('talk');
  if (input) input.setMode('ui');
  audio.blip();
  const box = byId('talk');
  box.hidden = false;
  box.replaceChildren();
  const name = document.createElement('p');
  name.className = 'lcd-name';
  name.textContent = spec.title + ' — provisional';
  const body = document.createElement('p');
  body.textContent = spec.text;
  const portrait = document.createElement('canvas');
  portrait.width = 64;
  portrait.height = 80;
  portrait.style.cssText = 'float:left;width:48px;height:60px;image-rendering:pixelated;margin:0 12px 8px 0;background:#263D2B';
  const face = createActor(spec.id);
  face.set('talk');
  face.draw(portrait.getContext('2d'), 8, 4, 3);
  function saveEncounter(line) {
    if (state.quests) {
      for (const [id, value] of Object.entries(state.urban.quests)) state.quests['miki-' + id] = value;
    }
    note(state, line);
    persist();
  }

  const choices = spec.choices.map((choice) => control(choice.label, () => {
    if (choice.play === 'record') {
      let message = 'The record is still under the bench.';
      deliverRecord({
        onWin() {
          finishQuest(state.urban, 'record');
          remember(state.urban, state.room + ':record-delivered');
          message = 'The record is at the booth. Soundcheck can begin.';
          saveEncounter(message);
        },
        onClose: () => resume(message)
      });
    } else {
      const line = choice.apply();
      saveEncounter(line);
      resume(line);
    }
  }));
  box.append(name, portrait, body, ...choices);
  choices[0]?.focus({ preventScroll: true });
}

function onTalk(npc) {
  if (npc.id === 'director') {
    openStudioCall();
    return;
  }
  const talk = content.dialogues[npc.id];
  if (!talk) return;
  setMode('talk');
  audio.blip();
  const greet = content.greetings[talk.greeting] || content.greetings.hello;
  const first = !state.flags[`met-${npc.id}`];
  state.flags[`met-${npc.id}`] = true;
  const lines = first
    ? [`${npc.name}: ${greet['sr-Latn']} — ${greet.en}`, ...talk.lines]
    : [`${npc.name} is still here.`, ...talk.lines];
  if (talk.clue) note(state, talk.clue);
  if (npc.id === 'ana') state.quests.clubs = state.flags['BL-FREQ'] && state.flags['BL-ESCAPE'] ? 'done' : 'active';
  if (npc.id === 'baka') {
    state.quests.shopping = 'active';
    state.flags.bakaLeft = true;
    world.depart('baka');
  }
  if (npc.id === 'luka') {
    state.quests.river = 'done';
    state.flags.lukaLeft = true;
    world.depart('luka');
  }
  if (npc.id === 'mila' && qty(state, 'key') < 1) {
    give(state, 'key', content.balance);
    note(state, 'Mila left a key in your pocket.');
  }
  if (npc.id === 'petar' && qty(state, 'battery') > 0) note(state, 'Petar saw the battery and told you to keep it.');
  const actions = [];
  if (npc.id === 'neda' && qty(state, 'cigarette') > 0 && !state.flags.nedaTrade) {
    actions.push(control('Trade the cigarette', () => {
      if (!state.flags.nedaTrade && document.body.dataset.paused!=='yes' && take(state, 'cigarette')) {
        state.flags.nedaTrade = true;
        state.photos.push('Neda’s photograph: a wall, a bicycle, and a light left on.');
        note(state, 'Neda traded a photograph for the cigarette.');
        persist();
        resume('The photograph is saved under Photos.');
      }
    }));
  }
  const gifts=[
    {npc:'ana',item:'flower',flag:'anaFlower',label:'Offer a flower',line:'Ana accepts the flower. A small kindness, without a debt.'},
    {npc:'marko',item:'earplugs',flag:'markoEarplugs',label:'Offer earplugs',line:'Marko thanks you for thinking about hearing protection.'}
  ];
  for(const gift of gifts){
    if(npc.id!==gift.npc||state.flags[gift.flag]||qty(state,gift.item)<1)continue;
    if(gift.item==='flower'&&!state.flags['BL-SHOP'])continue;
    actions.push(control(gift.label,()=>{
      if(state.flags[gift.flag]||document.body.dataset.paused==='yes'||!take(state,gift.item))return;
      state.flags[gift.flag]=true;note(state,gift.line);persist();hud();resume(gift.line);
    }));
  }
  if (npc.id === 'marko') actions.push(control('Open Frequency Control', () => startFrequency()));
  persist();
  openDialogue(npc.name, lines, actions);
}

function openDialogue(speaker, lines, actions, actor = belgradeCast[speaker]) {
  setMode('talk');
  if (input) input.setMode('ui');
  const box = byId('talk');
  box.hidden = false;
  box.replaceChildren();
  const name = document.createElement('p');
  name.className = 'lcd-name';
  name.textContent = speaker;
  const body = document.createElement('p');
  body.setAttribute('aria-live', 'polite');
  let index = 0;
  let timer = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || state.settings.reduced;
  function reveal() {
    const full = tr(lines[index]);
    voice.play(actor, full);
    if (reduced) {
      body.textContent = full;
      return;
    }
    let n = 0;
    clearInterval(timer);
    timer = setInterval(() => {
      n += 1;
      body.textContent = full.slice(0, n);
      if (n >= full.length) clearInterval(timer);
    }, 18);
  }
  reveal();
  const next = control('Next', () => {
    if (body.textContent !== tr(lines[index])) {
      clearInterval(timer);
      body.textContent = tr(lines[index]);
      return;
    }
    if (index < lines.length - 1) {
      index += 1;
      reveal();
      return;
    }
    clearInterval(timer);
    box.hidden = true;
    resume();
  });
  const leaveTalk=()=>{clearInterval(timer);resume();byId('screen').focus({preventScroll:true})};
  function onTalkKey(event) {
    if(document.querySelector('dialog[open]'))return;
    if(event.key==='Escape'){event.preventDefault();leaveTalk();return}
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target && event.target.closest && event.target.closest('button')) return;
    event.preventDefault();
    next.click();
  }
  if (talkKey) window.removeEventListener('keydown', talkKey);
  talkKey = onTalkKey;
  window.addEventListener('keydown', onTalkKey);
  const portrait = document.createElement('canvas');
  portrait.width = 64; portrait.height = 80;
  portrait.style.cssText = 'float:left;width:48px;height:60px;image-rendering:pixelated;margin:0 12px 8px 0;background:#263D2B';
  portrait.setAttribute('aria-hidden','true');
  const id = String(speaker).toLowerCase();
  const face = createActor(id === 'nika' || id === 'vuk' ? id : 'npc:'+speaker);
  face.set('talk'); face.draw(portrait.getContext('2d'), 8, 4, 3);
  const dismiss=control('×',leaveTalk);dismiss.className='speech-dismiss';
  dismiss.setAttribute('aria-label',document.documentElement.lang==='fr'?'Fermer le dialogue':'Close dialogue');
  box.append(name, portrait, body, next, ...actions,dismiss);
  box.scrollTop=0;next.focus({preventScroll:true});
}

function onExit(door) {
  if (door.needs === 'freqDone' && !state.flags['BL-FREQ']) {
    say('The booth is still too loud for the quiet echo.');
    return;
  }
  if (door.needs === 'has-key' && qty(state, 'key') < 1) {
    say('The alcove is locked. Someone in the city may know this door.');
    return;
  }
  if (door.to === 'studio-task') {
    runStudioTask(door.id);
    return;
  }
  if (door.to === 'studio-side') {
    runStudioSide(door.id);
    return;
  }
  if(door.to==='cuka-service-room'&&!state.flags.cukaServiceDiscovered){
    state.flags.cukaServiceDiscovered=true;
    note(state,'Discovered a hidden service room beneath Čukarica.');
    persist();
  }
  if (content.scenes[door.to] && door.to !== 'map') {
    travel(door.to);
    return;
  }
  if (door.to === 'map') openMap();
  else if (door.to === 'shop') startShopping();
  else if (door.to === 'freq') startFrequency();
  else if (door.to === 'echo') showEcho();
  else if (door.to === 'escape') startEscape();
  else if (door.to === 'underpass') startUnderpass();
  else if (door.to === 'alcove') openAlcove();
}

function openAlcove() {
  if (!state.flags.candleTaken) {
    state.flags.candleTaken = true;
    give(state, 'candle', content.balance);
    note(state, 'The alcove held a candle. No second ending is written here.');
  }
  persist();
  say('A candle and a quiet corner. The story does not end in this room.');
  hud();
}

function showEcho() {
  const echo = content.echoes.items.find((item) => item.id === 'E-DIMM-01');
  if (!state.echoes.includes(echo.id)) {
    state.echoes.push(echo.id);
    note(state, `${echo.name}: ${echo.text}`);
    persist();
  }
  panel(echo.name, [vignette('tone'),...paragraphs([echo.text])]);
}

function startShopping() {
  if (!state.flags.bakaLeft) {
    say('Baka Zora has the list. Talk to her before the kiosk.');
    return;
  }
  if (input) input.setMode('ui');
  brief('Remember the list and pick the correct item in each of three rounds.',beginShopping);
}
function beginShopping(){
  setMode('shop');
  cancelMode = openShopping({
    state,
    panel: byId('panel'),
    say,
    audio,
    persist,
    hud,
    done(won) {
      cancelMode = () => {};
      if (won) {
        take(state, 'bread');
        take(state, 'cherries');
        take(state, 'flower');
        state.quests.shopping = 'done';
        grant('BL-SHOP');
        resume('The list is delivered. Baka Zora is already on her bicycle.');
      } else resume('The kiosk can wait.');
    }
  });
}

function startFrequency() {
  brief('Soften the mix for Marko. Adjust the three EQ bands, then check your mix.',()=>beginFrequency());
}
function beginFrequency() {
  setMode('freq');
  if (input) input.setMode('ui');
  cancelMode = openFrequency({
    state,
    panel: byId('panel'),
    say,
    audio,
    done(won) {
      cancelMode = () => {};
      if (won) {
        state.quests.clubs = state.flags['BL-ESCAPE'] ? 'done' : 'active';
        grant('BL-FREQ', 'E-DIMM-01', 'detroit');
        if (!state.passport.includes('chicago')) state.passport.push('chicago');
        audio.chime();
        resume('The booth settles. Echo unlocked: The tone that stays. The quiet door is beside the panel.');
      } else resume('You step away from the panel.');
    }
  }) || (() => {});
}

function startUnderpass() {
  brief('Explore below the street. Jump gaps, crouch under obstacles and find the exit.',()=>beginUnderpass());
}
function beginUnderpass() {
  clearMapKeys();
  showPlace('world');
  setMode('stage');
  input.setMode('ui');
  world?.stop();
  let run = { stop() {} };
  run = mountStage(byId('screen'), belgradeLevels(), {
    start: 'bg-street',
    progress: state.framework,
    reduced: state.settings.reduced,
    onProgress(progress) { state.framework = progress; persist(); },
    onSound() { audio.blip(); },
    onLeave() {
      run.stop = () => {};
      enterWorld();
    }
  });
  cancelMode = () => run.stop();
}

function startEscape() {
  brief('Run and jump over the gap and two blocks. Reach the green exit.',()=>beginEscape());
}
function beginEscape() {
  clearMapKeys();
  showPlace('world');
  setMode('escape');
  input.setMode('platform');
  cancelMode = openEscape({
    state,
    canvas: byId('screen'),
    input,
    panel: byId('panel'),
    say,
    audio,
    persist,
    done(won, hp, bolts) {
      cancelMode = () => {};
      if (won) {
        state.hearts = hp;
        state.quests.escape = 'done';
        if (state.flags['BL-FREQ']) state.quests.clubs = 'done';
        grant('BL-ESCAPE', null, 'french');
        if (!state.passport.includes('machines')) state.passport.push('machines');
        if (bolts === 3 && !state.flags['escape-brass']) {
          state.flags['escape-brass'] = true;
          note(state, 'Concrete Escape: all three brass bolts collected.');
          persist();
        }
        resume('Concrete Escape complete. Brass bolts: ' + bolts + '/3.');
      } else resume('You leave the route. Story hearts and quests stay as they were.');
    }
  });
}

function bed() {
  if (!allowSound || state.settings.mute || holdQuiet) return;
  audio.prime();
  const club = state.room === 'dimm' || state.room === 'drugstore';
  audio.ambience(club ? 'club' : 'street');
  audio.startMusic(club ? 'club' : 'street');
}

function paintSoundButton() {
  const button = byId('btn-sound');
  if (!button) return;
  updateSoundToggles(allowSound);
}

function playChallengeTheme() {
  const theme = patrolMusic || challengeThemes[mode];
  if (!theme || !allowSound || holdQuiet || state?.settings.mute || !audio) return false;
  audio.startMusic(theme);
  return true;
}

function publishSound(options = {}) {
  const live = allowSound && !holdQuiet && !(state && state.settings.mute);
  document.body.dataset.sound = live ? 'on' : 'off';
  window.dispatchEvent(new CustomEvent('girvinia-sound', { detail: { on: live } }));
  if (live) audio.prime();
  if (audio) audio.apply();
  if (liveRun && liveRun.armAudio) liveRun.armAudio(live);
  if (live) {
    startupQuiet.then(() => {
      if (!allowSound || holdQuiet || (state && state.settings.mute)) return;
      if (!playChallengeTheme()) {
        if (['world', 'talk', 'panel'].includes(mode)) bed();
        if (mode === 'map') audio.startMusic('map');
      }
      if (options.blip) audio.blip();
    });
  }
  if (!live) { audio.stopMusic(); voice.stop(); }
  paintSoundButton();
}

function setAudible(on, options = {}) {
  allowSound = Boolean(on);
  if (state) state.settings.mute = !allowSound;
  publishSound(options);
  if (options.persist !== false && state) persist();
}

function enterWorld() {
  selectStop();
  selectStop = () => {};
  clearMapKeys();
  showPlace('world');
  setMode('world');
  input.setMode('world');
  clearPanel();
  world?.stop();
  const beginAudio = () => {
    if (!allowSound || holdQuiet || state.settings.mute) return;
    audio.prime();
    if (mode === 'world') { audio.motif(); bed(); }
  };
  startupQuiet.then(beginAudio);
  world = mountWorld({
    canvas: byId('screen'),
    content,
    state,
    input,
    active: () => mode === 'world' && !document.querySelector('dialog:modal'),
    visible: () => mode === 'world' || mode === 'talk' || mode === 'panel' || mode === 'shop' || mode === 'freq',
    onPickup,
    onTalk,
    onExit,
    onTool,
    onStatus: say,
    onUrban,
    audio,
    allowSound: () => allowSound && !holdQuiet
  });
  if (!state.passport.includes('belgrade') && (state.room === 'dimm' || state.room === 'drugstore')) {
    state.passport.push('belgrade');
  }
  say('Arrows, WASD, or ZQSD move. Space, Enter, or K talks, opens, or takes. L uses the radio or the camera.');
  hud();
  persist();
  document.body.dataset.live = 'yes';
  byId('screen').focus();
}

function ensureStudio() {
  if (!state.character) return;
  if (!state.studio || state.studio.id !== state.character) state.studio = start(state.character, shownName(state));
  else state.studio = rename(state.studio, shownName(state));
}

function finishStudioTask(id, line) {
  state.studio = completeTask(state.studio, id);
  state.quests.studio = 'active';
  if (id === 'room-tone' && !state.flags.studioHeard) {
    state.flags.studioHeard = true;
    note(state, 'Talkback: a voice you know. The rest of the story is not in the headphones.');
    line += ' A familiar voice is on the talkback.';
  }
  if (id === 'focus' && !state.flags.studioSeen) {
    state.flags.studioSeen = true;
    note(state, 'Monitor: a face you know. The slate does not explain it.');
    line += ' A familiar face is on the monitor.';
  }
  if (state.settings.mute && (id === 'room-tone' || id === 'noise-check' || id === 'exposure')) {
    line += ' The meter showed it while the sound was off.';
  }
  persist();
  resume(line);
}

function runStudioTask(id) {
  ensureStudio();
  if (!objectives(state.studio).some((task) => task.id === id)) {
    say(state.character === 'nika' ? 'That bench belongs to camera. Your work is the sound.' : 'That bench belongs to sound. Your work is the image.');
    return;
  }
  if (state.studio.done.includes(id)) {
    say('That check is already on the call sheet.');
    return;
  }
  if (id === 'exposure' || id === 'focus') {
    openMeter(id);
    return;
  }
  if (id === 'room-tone') {
    panel('Room tone', paragraphs(['The line on the meter is flat. Mark it when the room is quiet.']), [
      control('Mark room tone', () => finishStudioTask('room-tone', 'Room tone is on the sheet.'))
    ]);
    return;
  }
  if (id === 'noise-check') {
    panel('Noise check', paragraphs(['A fan rattles in the corner. The meter jumps with it.']), [
      control('Switch the fan off', () => finishStudioTask('noise-check', 'The fan is off. The meter sits still.'))
    ]);
    return;
  }
  finishStudioTask(id, id === 'microphones' ? 'The microphones are seated.' : id === 'camera' ? 'The body is on your shoulder.' : 'The case is checked out.');
}

function openMeter(id) {
  setMode('panel');
  let mark = 0;
  const zone = 2;
  say(id === 'exposure' ? 'Exposure. Move the mark onto the bright band.' : 'Focus. Move the mark onto the sharp band.');
  const bar = document.createElement('p');
  const paint = () => {
    bar.textContent = [0, 1, 2, 3, 4].map((step) => (step === mark ? '●' : step === zone ? '│' : '·')).join(' ');
  };
  paint();
  const host = byId('panel');
  const shift = (dir) => {
    mark = Math.max(0, Math.min(4, mark + dir));
    paint();
  };
  host.replaceChildren(
    bar,
    control('Left', () => shift(-1)),
    control('Right', () => shift(1)),
    control('Check', () => {
      if (mark !== zone) {
        say('Not yet. The mark and the band are still apart.');
        return;
      }
      finishStudioTask(id, id === 'exposure' ? 'Exposure holds.' : 'Focus holds.');
    }),
    control('Back', () => resume())
  );
}

function runStudioSide(id) {
  if (id === 'battery' && !state.flags.studioSideBattery) {
    state.flags.studioSideBattery = true;
    note(state, 'Break room: a battery, returned to the drawer. The call sheet did not ask for it.');
  }
  if (id === 'tape' && !state.flags.studioSideTape) {
    state.flags.studioSideTape = true;
    note(state, 'Editing: the tape now has a label. It is not a decision.');
  }
  persist();
  say(id === 'battery' ? 'The battery is back in the drawer.' : 'The tape has a label.');
}

const STUDIO_ENDINGS = {
  professional: ['The take goes on', 'The red light comes on. The crew counts in the room, and the two of you get the take down cleanly. The conversation can wait.'],
  'talk-later': ['After the last take', 'You leave a note by the sound desk. One coffee after the last take, if there is time. The note stays there as the room clears.'],
  space: ['An open door', 'The session wraps. You put the headphones back on their hook and leave the studio door ajar as you head for the tram.']
};

function showStudioEnding() {
  const [title, text] = STUDIO_ENDINGS[state.studio.choice];
  panel(title, paragraphs([text, 'Studio chapter complete. Your choice is saved.']), [
    control('Return to city map', () => { openMap(); }),
    control('Back to the studio', () => { bed(); resume(); }),
    control('Revisit the decision', () => {
      openChoices(true);
    })
  ]);
}

function openChoices(revisit = false) {
  closeDialogue();
  if (state.studio.choice && !revisit) {
    showStudioEnding();
    return;
  }
  const labels = { professional: 'Stay professional', 'talk-later': 'Talk later', space: 'Give it space' };
  panel('The last take', paragraphs(['The room is ready. Decide what happens after the session.']), Object.keys(labels).map((id) => control(labels[id], () => {
    state.studio = choose(state.studio, id);
    persist();
    showStudioEnding();
  })));
}

function openStudioCall() {
  ensureStudio();
  const waiting = objectives(state.studio).filter((task) => !task.done);
  if (waiting.length) {
    say('The call sheet is still open: ' + waiting.map((task) => task.id).join(', '));
    return;
  }
  if (state.studio.finished) {
    openChoices();
    return;
  }
  const line = dialogue(state.studio)[state.studio.line];
  const studioSpeaker = state.studio.line === 1 || state.studio.line === 2
    ? (line[1] === 'Sound ready.' ? 'nika' : 'vuk')
    : state.studio.line === 4 ? 'vuk' : state.studio.line === 5 ? 'nika' : belgradeCast[line[0]];
  openDialogue(line[0] || 'Stage', [line[1]], [
    control('Next line', () => {
      const before = state.studio.finished;
      state.studio = advance(state.studio);
      if (!before && state.studio.finished && !state.flags.studioCallNoted) {
        state.flags.studioCallNoted = true;
        state.quests.studio = 'done';
        note(state, 'The call was made. Nothing between them is decided.');
      }
      persist();
      openStudioCall();
    }),
    control('Run the call again', () => {
      state.studio = { ...state.studio, line: 0, finished: false };
      persist();
      openStudioCall();
    })
  ], studioSpeaker);
}

function startTower() {
  brief('Collect five photo fragments and climb past the swinging bell. Use your tool to locate the next fragment.',()=>beginTower());
}
function beginTower() {
  clearMapKeys();
  showPlace('world');
  setMode('tower');
  if (input) input.setMode('ui');
  world?.stop();
  clearPanel();
  const canvas = byId('screen');
  const who = shownName(state);
  let run = { stop() {} };
  run = mountPlatform(canvas, towerLevel(), {
    saved: (state.platform && state.platform.B34) || {},
    output: () => audio.output('ambience'),
    actorId: state.character,
    audible: () => allowSound && !holdQuiet && !state.settings.mute,
    muted: () => !allowSound || holdQuiet || state.settings.mute,
    intro: state.character === 'vuk'
      ? who + ' climbs to have something that holds. The photograph is the proof.'
      : who + ' climbs because the question is at the top, not on the street.',
    toolLine: state.character === 'vuk'
      ? 'The frame holds the next fragment.'
      : 'The tone sits on the next fragment.',
    onReward(id, snap) {
      state.platform = state.platform || {};
      state.platform.B34 = snap;
      if (id === 'gardos-view' && !state.photos.includes('The Forgotten View')) {
        state.photos.push('The Forgotten View');
        note(state, 'The Forgotten View. The old photograph matches the stair landing.');
      }
      persist();
    },
    onWin(snap) {
      state.platform = state.platform || {};
      state.platform.B34 = { ...snap, done: true };
      state.quests.b34 = 'done';
      persist();
      cancelMode = () => {};
      if (liveRun === run) liveRun = null;
      run.stop();
      resume('The photograph is assembled. Gardoš stays on the map.');
      openMap();
    }
  });
  liveRun = run;
  cancelMode = () => {
    if (liveRun === run) liveRun = null;
    run.stop();
  };
  say('Tower Climb. Five fragments, then the summit. L marks the next one.');
}

let mapReturnPlace = '';

function travel(id) {
  if (id === 'gardos') {
    mapReturnPlace = id;
    startTower();
    return;
  }
  if (String(id).startsWith('studio-')) ensureStudio();
  world.place(id);
  if ((id === 'dimm' || id === 'drugstore') && !state.passport.includes('belgrade')) state.passport.push('belgrade');
  bed();
  persist();
  resume(`Arrived: ${content.scenes[id].name}.`);
}

function requestMap() {
  if (mode === 'menu' || mode === 'map' || document.body.dataset.paused === 'yes') return;
  closeDialogue();
  if (mode !== 'world') cancelMode();
  openMap();
}

import {storyButton} from '../../journal/story/player.mjs?v=flight1';
function openMap(view = 'overview', preferredId, resumeSaved = false) {
  const side = view === 'side';
  clearMapKeys();
  setMode('map', view);
  if (input) input.setMode('ui');
  showPlace('map');
  if (allowSound && !holdQuiet && !state.settings.mute) audio.startMusic('map');
  const board = document.createElement('canvas');
  board.width = 480;
  board.height = 200;
  board.tabIndex = 0;
  board.setAttribute('aria-label', side ? 'Side-view Belgrade map' : 'Top-down Belgrade city map');
  if (side) board.dataset.mapView = 'side';
  board.style.cssText = 'width:100%;height:auto;image-rendering:pixelated;cursor:pointer;display:block';
  const openPlaces = content.world.locations.filter((loc) => loc.status === 'playable');
  const later = content.world.locations.filter((loc) => loc.status !== 'playable');
  const position = (loc) => ({ x: loc.x * 4.4 + 16, y: loc.y * 1.5 + 36 });
  const donePlace = {
    trg: state.quests.shopping === 'done',
    dimm: state.flags['BL-FREQ'] === true,
    drugstore: state.quests.escape === 'done',
    gardos: state.platform && state.platform.B34 && state.platform.B34.done === true,
    'studio-reception': Boolean(state.studio && state.studio.finished)
  };
  const startId = preferredId || mapReturnPlace || state.room;
  mapReturnPlace = '';
  function visit(id) {
    if (resumeSaved && id === state.room) {
      bed();
      resume('Arrived: ' + content.scenes[id].name + '.');
    }
    else travel(id);
  }
  const walkAt=id=>atlasButton('belgrade',state.character,visit,id,{volume:()=>0,won:p=>donePlace[p.game]});
  const buttons = openPlaces.map((loc) => control('🔓 '+loc.name+(donePlace[loc.id]?' ✓':''), () => visit(loc.id)));
  const selection = document.createElement('p');
  selection.setAttribute('aria-live', 'polite');
  mapStreet = (side ? mountSideStreet : mountOverview)(board, {
    theme: 'belgrade',openStreet:id=>walkAt(id).click(),
    actorId: state.character || 'nika',
    startId,
    landmarks: later.map(position),
    places: openPlaces.map((loc) => ({ id: loc.id, label: loc.name, ...position(loc),
      mark: donePlace[loc.id] ? 'done' : '' })),
    onNear(place, description) {
      selection.textContent = description;
      buttons.forEach((button, index) => button.setAttribute('aria-current', String(openPlaces[index].id === place?.id)));
    }
  });

  function enterNearby() {
    const place = mapStreet?.nearest();
    if(place?.walk)walkAt(place.street).click();
    else if (place) visit(place.id);
  }
  const views = mapViewControls(view, next => openMap(next, mapStreet.nearest()?.id, resumeSaved));
  views.append(storyButton('Belgrade',state,activePlayer(),()=>{audio.stopMusic();audio.stopBed(.05)}));
  views.prepend(walkAt(()=>mapStreet.nearest()?.street||mapStreet.nearest()?.id||startId||'trg'));
  const mapControls = [mapStreet.controls(enterNearby)];
  board.addEventListener('click', (event) => {
    const hit = mapStreet.placeAt(event);
    if(hit?.walk)walkAt(hit.street).click();
    else if (hit) visit(hit.id);
  });
  mapKey = (event) => {
    if (mode !== 'map' || document.body.dataset.paused === 'yes' || document.querySelector('dialog[open]')) return;
    if (event.target?.closest?.('button, a, summary, input, textarea, select')) return;
    const step = direction(event.key);
    if (step) {
      event.preventDefault();
      const offset = Math.sign(step[0]) || Math.sign(step[1]);
      if (side) mapStreet.setAxis(offset);
      else mapStreet.selectDirection(step,event.code||event.key);
    } else if (!event.repeat && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      event.stopPropagation();
      enterNearby();
    }
  };
  window.addEventListener('keydown', mapKey, true);
  const mapKeyUp = (event) => {
    if (!side) mapStreet?.release(event.code||event.key);
    if (side && direction(event.key)) mapStreet?.setAxis(0);
  };
  window.addEventListener('keyup', mapKeyUp);
  mapKey.up = mapKeyUp;
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Walk more districts · story missions in development';
  details.append(summary);
  later.forEach((loc) => {
    const el = walkAt(loc.id);
    el.textContent='Walk · '+loc.name;
    details.append(el);
  });
  say(side ? 'You are on the city map. Walk to an entrance or choose a destination below.'
    : 'You are on the city map. Choose a district on the map or from the buttons below.');
  const patrol = control('Sava Patrol', () => {
    openMapRun({
      title: 'Sava Patrol', character: state.character, color: '#729DDD', token: 'tram passes',
      reverse: true, walls: '#514B62', seconds: 50,
      sound: () => allowSound && !state.settings.mute && audio.blip(),
      onPhase(phase) { patrolMusic = phase === 2 ? 'sprint' : 'escape'; playChallengeTheme(); },
      onWin() { finishQuest(state.urban, 'sava-patrol'); persist(); },
      onClose() {
        patrolMusic = '';
        if (allowSound && !holdQuiet && !state.settings.mute) audio.startMusic('map');
        board.focus();
      }
    });
  });
  const back = control(resumeSaved && !openPlaces.some((place) => place.id === state.room) ? 'Resume saved location' : 'Back', () => { bed(); resume(); });
  byId('panel').replaceChildren(views, board, selection, ...mapControls, patrol, ...buttons, details, back);
  board.focus({preventScroll:true});
}

function itemIcon(id) {
  const canvas=document.createElement('canvas');canvas.width=24;canvas.height=24;
  canvas.className='item-icon';canvas.setAttribute('aria-hidden','true');
  drawItem(canvas.getContext('2d'),id,12,20);return canvas;
}

function quickItems(){
  const ids=[...new Set([...(state.quickItems||[]),...state.items.map(item=>item.id)])];
  return ids.map(id=>state.items.find(item=>item.id===id)).filter(Boolean).slice(0,content.balance.quickSlots);
}

function openInventory() {
  const lines = state.items.length
    ? state.items.map((item) => {
      const def = content.items[item.id];
      return `${def?.name || item.id} ×${item.qty} — ${def?.note || ''}`;
    })
    : ['The bag is empty.'];
  const drops = state.items.filter((item) => {
    const def = content.items[item.id];
    if (!def || def.protected) return false;
    if (item.id === 'flower' && !state.flags['BL-SHOP']) return false;
    return true;
  }).map((item) => control(`Drop ${itemName(item.id)}`, () => {
    take(state, item.id);
    persist();
    resume(`${itemName(item.id)} dropped.`);
  }));
  const potion = qty(state, 'potion') > 0 ? [control('Use potion', () => { useItem('potion'); openInventory(); })] : [];
  const grid=document.createElement('div');grid.className='inventory-grid';
  state.items.forEach((item,index)=>{
    const card=document.createElement('div');card.className='inventory-card';
    const label=document.createElement('strong');label.textContent=itemName(item.id)+' ×'+item.qty;
    const desc=document.createElement('small');desc.textContent=content.items[item.id]?.note||'';
    card.append(itemIcon(item.id),label,desc);
    const quickIndex=quickItems().findIndex(entry=>entry.id===item.id);
    if(quickIndex>=0){const quick=document.createElement('small');quick.textContent='QUICK '+(quickIndex+1);card.append(quick);}
    card.append(control('Pin first',()=>{if(document.body.dataset.paused==='yes'||!qty(state,item.id))return;state.quickItems=[item.id,...quickItems().map(entry=>entry.id).filter(id=>id!==item.id)].slice(0,content.balance.quickSlots);persist();hud();openInventory();}));
    const action=control(content.items[item.id]?.use==='heal'?'Use':'Inspect',()=>{useItem(item.id);if(content.items[item.id]?.use==='heal')openInventory();});
    card.append(action);
    grid.append(card);
  });
  const combinations=[];
  if(qty(state,'battery')&&qty(state,'cable')&&!state.flags.signalKitChecked){
    combinations.push(control('Inspect battery + audio cable',()=>{
      if(document.body.dataset.paused==='yes'||!qty(state,'battery')||!qty(state,'cable')||state.flags.signalKitChecked)return;
      state.flags.signalKitChecked=true;
      note(state,'Signal kit check: a battery supplies power; an audio cable carries a signal. They are not interchangeable.');
      persist();resume('Signal kit checked. Both objects remain in your bag.');
    }));
  }
  if(qty(state,'cassette')&&qty(state,'earplugs')&&!state.flags.listeningKitChecked){
    combinations.push(control('Inspect cassette + earplugs',()=>{
      if(document.body.dataset.paused==='yes'||!qty(state,'cassette')||!qty(state,'earplugs')||state.flags.listeningKitChecked)return;
      state.flags.listeningKitChecked=true;
      note(state,'Listening kit: a cassette stores recorded audio; earplugs reduce sound exposure.');
      persist();resume('Listening kit checked. Both objects remain in your bag.');
    }));
  }
  panel('Inventory',state.items.length?[grid]:paragraphs(lines),[...potion,...combinations,...drops]);
}

function openJournal() {
  panel('Journal', paragraphs(state.journal.length ? state.journal : ['No notes yet.']));
}

function openQuests() {
  const lines = Object.keys(state.quests).length
    ? Object.entries(state.quests).map(([id, status]) => `${id}: ${status}`)
    : ['No quests yet. Pink tall ! marks a main lead. A shorter green ! with a bar marks a side lead.'];
  panel('Quests', paragraphs(lines));
}

function openPhotos() {
  panel('Photos', paragraphs(state.photos.length ? state.photos : ['No photographs yet.']));
}

function openEchoes() {
  const lines = state.echoes.length
    ? state.echoes.map((id) => {
      const echo = content.echoes.items.find((item) => item.id === id);
      return echo ? `${echo.name}. ${echo.text}` : id;
    })
    : ['No Echoes yet. One is hidden after Frequency Control, behind the quiet booth door.'];
  panel('Echoes', paragraphs(lines));
}

function openPassport() {
  const lines = content['music-passport'].entries.map((entry) => {
    const stamped = state.passport.includes(entry.id) ? 'Stamped. ' : 'Not stamped yet. ';
    return `${stamped}${entry.title}: ${entry.fact}`;
  });
  panel('Music Passport', paragraphs(lines));
}

function openStats() {
  panel('Stats', paragraphs([
    `Character: ${state.character ? shownName(state) : 'none'}`,
    `Hearts ${state.hearts} of ${state.maxHearts}`,
    `Fragments ${state.fragments} of 20`,
    `Echoes ${state.echoes.length} of 20`,
    `Rakija collected ${state.rakijaTotal}`,
    `Luck ${state.luck}`
  ]));
}

function openSettings() {
  setMode('panel');
  say('Sound and motion');
  const host = byId('panel');
  host.replaceChildren();
  for (const name of ['music', 'ambience', 'sfx']) {
    const label = document.createElement('label');
    label.textContent = `${name} volume`;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '1';
    input.step = '0.05';
    input.value = String(state.settings[name]);
    input.addEventListener('input', () => {
      state.settings[name] = Number(input.value);
      audio.apply();
      persist();
    });
    label.append(input);
    host.append(label);
  }
  host.append(control(state.settings.mute ? 'Unmute' : 'Mute', () => {
    setAudible(Boolean(state.settings.mute), { blip: true });
    openSettings();
  }));
  host.append(control(state.settings.reduced ? 'Motion: reduced' : 'Motion: full', () => {
    state.settings.reduced = !state.settings.reduced;
    persist();
    hud();
    openSettings();
  }));
  const nameLabel = document.createElement('label');
  nameLabel.textContent = 'Display name';
  const nameField = document.createElement('input');
  nameField.maxLength = 20;
  nameField.value = state.character ? shownName(state) : '';
  nameField.addEventListener('change', () => {
    if (!state.character) return;
    state.names = state.names || {};
    state.names[state.character] = cleanName(nameField.value, hero(state.character).name);
    if (state.studio && state.studio.id === state.character) state.studio = rename(state.studio, shownName(state));
    nameField.value = shownName(state);
    persist();
    hud();
  });
  nameLabel.append(nameField);
  host.append(nameLabel);
  host.append(control('Use default name', () => {
    if (state.names) delete state.names[state.character];
    persist();
    openSettings();
  }));
  host.append(control('Back', () => resume()));
}

function installPause() {
  configurePause({
    enabled: () => mode !== 'menu',
    onFreeze() {
      if (input) input.clear();
      holdQuiet = true;
      publishSound();
    },
    onResume() {
      holdQuiet = false;
      publishSound();
      if (mode === 'world' && input) input.setMode('world');
    },
    onSettings: openSettings,
    onMap() {
      cancelMode();
      openMap();
    },
    onSave: persist,
    onExit() {
      cancelMode();
      showMenu('Saved. The street is still there when you come back.');
    }
  });
}

function openPause() {
  if (!state) return;
  installPause();
  openShellPause();
}

function showMenu(message) {
  const profile=activePlayer();
  if(profile){
    if(message){profile.leave();return}
    byId('welcome').hidden=true;
    state.character=profile.role;
    state.names=state.names||{};
    state.names[profile.role] ||= 'Player';
    state.seenIntro={nika:true,vuk:true};
    enterWorld();
    startStory();
    return;
  }
  setMode('menu');
  if (input) input.setMode('ui');
  delete document.body.dataset.live;
  const welcome = byId('welcome');
  if (welcome) welcome.hidden = true;
  world?.stop();
  world = null;
  audio.stopBed(0.2);
  audio.stopMusic();
  clearPanel();
  hud();
  say(message || 'Meet Nika and meet Vuk before you choose. The story underneath is the same.');
  selectStop();
  const host = document.createElement('div');
  byId('panel').replaceChildren(host);
  selectStop = mountCharacterSelect(host, {
    title: 'LOVE BELGRADE — CHOOSE YOUR PERSPECTIVE',
    cast: BELGRADE_CAST,
    names: state.names,
    continueId: !demo && state.character ? state.character : '',
    continueLabel: state.character ? shownName(state) : '',
    onContinue: () => {
      selectStop();
      clearPanel();
      enterWorld();
      if (!demo) startStory();
    },
    onPlay({ id, displayName }) {
      if (location.hash === "#gf" && state.character && !confirm(tr("Start over in this Belgrade slot? Choose Cancel and Continue to keep your journey."))) return;
      selectStop();
      clearPanel();
      begin(id, displayName);
    }
  });
  paintTitle();
}

function paintTitle() {
  const canvas = byId('screen');
  const g = canvas.getContext('2d');
  g.fillStyle = '#CDD0C7';
  g.fillRect(0, 0, 480, 256);
  g.fillStyle = '#454B47';
  g.font = 'bold 28px ui-monospace, monospace';
  gfLabel(g, 'LOVE BELGRADE', 78, 112);
  g.font = '14px ui-monospace, monospace';
  gfLabel(g, 'The city remembers.', 148, 142);
}

function begin(character, displayName) {
  const settings = state.settings;
  const seen = { nika: true, vuk: true };
  const names = { ...(state.names || {}) };
  names[character] = cleanName(displayName, character === 'vuk' ? 'Vuk' : 'Nika');
  state = emptyState();
  state.character = character;
  state.seenIntro = seen;
  state.settings = settings;
  state.names = names;
  enterWorld();
  if (!demo) startStory();
}


let openedStory=false;
function startStory(){
 openMap('overview',state.room,true);
 if(!openedStory&&!demo){
  openedStory=true;document.querySelector('[data-story]')?.click();
 }
}
function bind() {
  byId('leave-your-trace')?.addEventListener('click', () => {
    input.clear();
    openCommunity();
  });
  input = createInput();
  audio = createAudio(() => {
    if (!state) {
      return {
        volume: { music: 0, ambience: 0, sfx: 0 },
        mute: { music: true, ambience: true, sfx: true }
      };
    }
    return {
      volume: {
        music: state.settings.music,
        ambience: state.settings.ambience,
        sfx: state.settings.sfx
      },
      mute: {
        music: !allowSound || holdQuiet || state.settings.mute,
        ambience: !allowSound || holdQuiet || state.settings.mute,
        sfx: !allowSound || holdQuiet || state.settings.mute
      }
    };
  });
  const arrows = { l: '←', u: '↑', d: '↓', r: '→' };
  document.querySelectorAll('[data-dir]').forEach((el) => {
    keycap(el, arrows[el.dataset.dir]);
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      el.setPointerCapture(event.pointerId);
      input.hold(el.dataset.dir, true);
    });
    const release = () => input.hold(el.dataset.dir, false);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
  });
  function bindAction(id, action) {
    const button = byId(id);
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      action();
    });
    button.addEventListener('click', (event) => {
      if (event.detail === 0) action();
    });
  }
  keycap(byId('act-e'), 'SPACE', 'Interact');
  bindAction('act-e', () => input.press('interact'));
  bindAction('act-space', () => {
    input.press('tool');
    input.press('jump');
  });
  byId('btn-bag').addEventListener('click', () => { if (mode === 'world') openInventory(); });
  byId('btn-journal').addEventListener('click', () => { if (mode === 'world') openJournal(); });
  byId('btn-quests').addEventListener('click', () => { if (mode === 'world') openQuests(); });
  byId('btn-photos').addEventListener('click', () => { if (mode === 'world') openPhotos(); });
  byId('btn-echoes').addEventListener('click', () => { if (mode === 'world') openEchoes(); });
  byId('btn-passport').addEventListener('click', () => { if (mode === 'world') openPassport(); });
  byId('btn-stats').addEventListener('click', () => { if (mode === 'world') openStats(); });
  byId('btn-settings').addEventListener('click', () => { if (mode === 'world') openSettings(); });
  function toggleSound() {
    if (document.querySelector('.gsb-boot') && !document.querySelector('.gsb-boot').hidden) return;
    setAudible(!allowSound, { blip: true });
  }
  byId('btn-sound').addEventListener('click', toggleSound);
  byId('btn-sound').addEventListener('game-sound-toggle', toggleSound);
  byId('btn-map').addEventListener('click', requestMap);
  const actMap = byId('act-map');
  if (actMap) actMap.addEventListener('click', requestMap);
  byId('btn-pause').addEventListener('click', () => { if (mode === 'world' || mode === 'escape') openPause(); });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') return;
    if ((event.key === 'm' || event.key === 'M') && (mode === 'world' || mode === 'tower')) {
      event.preventDefault();
      requestMap();
      return;
    }
    if ((event.key === ' ' || event.key === 'Enter' || event.key === 'k' || event.key === 'K') && (mode === 'shop' || mode === 'freq')) {
      if (event.target && event.target.tagName === 'BUTTON') return;
      const primary = [...byId('panel').querySelectorAll('button')].find((node) => !/leave|back/i.test(node.textContent));
      if (primary) {
        event.preventDefault();
        primary.click();
      }
    }
  });
  installPause();
  window.__girviniaAudio = () => ({
    ...(audio ? audio.snapshot() : {}),
    allowSound,
    holdQuiet,
    label: byId('btn-sound') ? byId('btn-sound').textContent : '',
    platform: Boolean(liveRun)
  });
}

window.addEventListener('pagehide', () => {
  removeModalGuard();
  selectStop();
  world?.stop();
  input?.destroy();
  voice.stop();
  audio?.dispose();
});

async function boot() {
  bind();
  bindPauseKey();
  mountBoot(byId('welcome'), {
    title: 'LOVE BELGRADE',
    accent: '#F6B9D3',
    async validate() {
      content = await loadContent();
      state = demo ? emptyState() : loadStory(content.balance);
      state.maxHearts = content.balance.maxHearts;
      return Boolean(content.scenes && Object.keys(content.scenes).length > 0 && state.maxHearts > 0);
    },
    onPlay({ sound, audioContext, startupDone }) {
      startupQuiet = startupDone || Promise.resolve();
      if (audioContext) audio.adopt(audioContext);
      allowSound = Boolean(sound);
      state.settings.mute = !allowSound;
      if (!audioContext && allowSound) audio.prime();
      audio.apply();
      byId('btn-sound').hidden = false;
      paintSoundButton();
      document.body.dataset.sound = allowSound ? 'on' : 'off';
      showMenu();
    }
  });
}

boot().catch((error) => {
  say(error.message || 'The game data did not load.');
});

import {bindCampaign} from '../../shared/shell/travel.mjs?v=duet1';
bindCampaign({
 demo,session:activePlayer(),key:STORY_KEY,
 snapshot:()=>!demo&&state?.character?storySnapshot(state):null,
 current:()=>(activePlayer()||localStorage).getItem(STORY_KEY),
 commit(raw){
  const target=activePlayer()||localStorage;
  target.setItem(STORY_KEY,raw);
  if(target.getItem(STORY_KEY)!==raw)throw Error('Save failed');
 }
});
