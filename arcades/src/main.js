import { createAudio } from './audio.js';
import { loadContent } from './content.js';
import { createInput } from './input.js';
import { openEscape, openFrequency, openShopping } from './minigames.js';
import { clearStory, emptyState, give, loadStory, note, qty, take, writeStory } from './save.js';
import { mountWorld } from './world.js';

const demo = location.pathname.includes('/demo/');
const byId = (id) => document.getElementById(id);
const say = (text) => { byId('status').textContent = text; };

let content;
let state;
let input;
let audio;
let world;
let mode = 'menu';
let cancelMode = () => {};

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
  const hudHost = byId('hud');
  hudHost.replaceChildren();
  const name = document.createElement('span');
  name.textContent = person ? person.name : '—';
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
  hudHost.append(name, where, hearts, rakija, luck, fragments, modeLabel);
  document.body.classList.toggle('reduced', state.settings.reduced === true);
  const slots = byId('slots');
  slots.replaceChildren();
  state.items.slice(0, content.balance.quickSlots).forEach((item) => {
    slots.append(control(itemName(item.id), () => useItem(item.id)));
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

function resume(message) {
  if (input) input.setMode('world');
  if (talkKey) window.removeEventListener('keydown', talkKey);
  talkKey = null;
  const cancel = cancelMode;
  cancelMode = () => {};
  cancel();
  mode = 'world';
  clearPanel();
  const talk = byId('talk');
  if (talk) talk.hidden = true;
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
  mode = 'panel';
  say(title);
  const host = byId('panel');
  host.replaceChildren(...nodes, ...extra, control('Back', () => resume()));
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
  if (!def) return;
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

function onTalk(npc) {
  const talk = content.dialogues[npc.id];
  if (!talk) return;
  mode = 'talk';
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
      if (take(state, 'cigarette')) {
        state.flags.nedaTrade = true;
        state.photos.push('Neda’s photograph: a wall, a bicycle, and a light left on.');
        note(state, 'Neda traded a photograph for the cigarette.');
        persist();
        resume('The photograph is saved under Photos.');
      }
    }));
  }
  if (npc.id === 'marko') actions.push(control('Open Frequency Control', () => startFrequency()));
  persist();
  openDialogue(npc.name, lines, actions);
}

function openDialogue(speaker, lines, actions) {
  mode = 'talk';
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
    const full = lines[index];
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
    if (body.textContent !== lines[index]) {
      clearInterval(timer);
      body.textContent = lines[index];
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
  function onTalkKey(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target && event.target.closest && event.target.closest('button')) return;
    event.preventDefault();
    next.click();
  }
  if (talkKey) window.removeEventListener('keydown', talkKey);
  talkKey = onTalkKey;
  window.addEventListener('keydown', onTalkKey);
  box.append(name, body, next, ...actions);
}

function onExit(door) {
  if (door.needs === 'freqDone' && !state.flags['BL-FREQ']) {
    say('The booth is still too loud for the quiet echo.');
    return;
  }
  if (door.needs === 'has-key' && qty(state, 'key') < 1) {
    say('The alcove is locked.');
    return;
  }
  if (door.to === 'map') openMap();
  else if (door.to === 'shop') startShopping();
  else if (door.to === 'freq') startFrequency();
  else if (door.to === 'echo') showEcho();
  else if (door.to === 'escape') startEscape();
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
  panel(echo.name, paragraphs([echo.text]));
}

function startShopping() {
  if (input) input.setMode('ui');
  if (!state.flags.bakaLeft) {
    say('Baka Zora has the list. Talk to her before the kiosk.');
    return;
  }
  mode = 'shop';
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
  mode = 'freq';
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

function startEscape() {
  mode = 'escape';
  input.setMode('platform');
  cancelMode = openEscape({
    state,
    canvas: byId('screen'),
    input,
    panel: byId('panel'),
    say,
    audio,
    persist,
    done(won, hp) {
      cancelMode = () => {};
      if (won) {
        state.hearts = hp;
        state.quests.escape = 'done';
        if (state.flags['BL-FREQ']) state.quests.clubs = 'done';
        grant('BL-ESCAPE', null, 'french');
        if (!state.passport.includes('machines')) state.passport.push('machines');
        resume('Concrete Escape complete. Your other progress is still here.');
      } else resume('You leave the route. Story hearts and quests stay as they were.');
    }
  });
}

function bed() {
  audio.ambience(state.room === 'dimm' || state.room === 'drugstore' ? 'club' : 'street');
}

function enterWorld() {
  mode = 'world';
  input.setMode('world');
  clearPanel();
  world?.stop();
  audio.unlock();
  if (allowSound) {
    audio.motif();
    bed();
  }
  world = mountWorld({
    canvas: byId('screen'),
    content,
    state,
    input,
    active: () => mode === 'world',
    visible: () => mode !== 'escape',
    onPickup,
    onTalk,
    onExit,
    onTool,
    onStatus: say
  });
  if (!state.passport.includes('belgrade') && (state.room === 'dimm' || state.room === 'drugstore')) {
    state.passport.push('belgrade');
  }
  say('Arrows or WASD move. E talks or uses a door. Space uses the radio or the camera.');
  hud();
  persist();
  document.body.dataset.live = 'yes';
  byId('screen').focus();
}

function travel(id) {
  world.place(id);
  if ((id === 'dimm' || id === 'drugstore') && !state.passport.includes('belgrade')) state.passport.push('belgrade');
  bed();
  persist();
  resume(`Arrived: ${content.scenes[id].name}.`);
}

function openMap() {
  mode = 'map';
  const board = document.createElement('canvas');
  board.width = 480;
  board.height = 200;
  board.setAttribute('aria-hidden', 'true');
  const g = board.getContext('2d');
  g.fillStyle = '#CDD0C7';
  g.fillRect(0, 0, 480, 200);
  g.fillStyle = '#778D9E';
  g.fillRect(0, 0, 480, 26);
  g.fillStyle = '#00C853';
  g.fillRect(12, 8, 10, 10);
  g.fillStyle = '#454B47';
  g.font = '11px monospace';
  g.fillText('open', 26, 17);
  g.fillStyle = '#9BA19A';
  g.fillRect(70, 8, 10, 10);
  g.fillStyle = '#454B47';
  g.fillText('under development', 84, 17);
  for (const loc of content.world.locations) {
    const x = (loc.x / 100) * 440 + 16;
    const y = (loc.y / 100) * 150 + 36;
    g.fillStyle = loc.status === 'playable' ? '#7EBB89' : '#9BA19A';
    g.fillRect(x, y, 8, 8);
    g.fillStyle = '#454B47';
    g.fillText(loc.status === 'playable' ? loc.name : '', x + 12, y + 8);
  }
  const openPlaces = content.world.locations.filter((loc) => loc.status === 'playable');
  const later = content.world.locations.filter((loc) => loc.status !== 'playable');
  const buttons = openPlaces.map((loc) => control(loc.name, () => travel(loc.id)));
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Later districts';
  details.append(summary);
  later.forEach((loc) => {
    const el = control(`${loc.name} — under development`, () => {});
    el.disabled = true;
    details.append(el);
  });
  say('Open districts are on the map. The rest are folded away.');
  byId('panel').replaceChildren(board, ...buttons, details, control('Back', () => resume()));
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
  panel('Inventory', paragraphs(lines), [...potion, ...drops]);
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
    `Character: ${state.character || 'none'}`,
    `Hearts ${state.hearts} of ${state.maxHearts}`,
    `Fragments ${state.fragments} of 20`,
    `Echoes ${state.echoes.length} of 20`,
    `Rakija collected ${state.rakijaTotal}`,
    `Luck ${state.luck}`
  ]));
}

function openSettings() {
  mode = 'panel';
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
    state.settings.mute = !state.settings.mute;
    audio.apply();
    persist();
    openSettings();
  }));
  host.append(control(state.settings.reduced ? 'Motion: reduced' : 'Motion: full', () => {
    state.settings.reduced = !state.settings.reduced;
    persist();
    hud();
    openSettings();
  }));
  host.append(control('Back', () => resume()));
}

function openPause() {
  panel('Paused', paragraphs(['The city waits.']), [
    control('Main menu', showMenu),
    control('Restart this save', () => {
      if (!demo) clearStory();
      state = emptyState();
      showMenu();
    })
  ]);
}

function showMenu(message) {
  mode = 'menu';
  if (input) input.setMode('ui');
  delete document.body.dataset.live;
  const welcome = byId('welcome');
  if (welcome) welcome.hidden = true;
  world?.stop();
  world = null;
  audio.stopBed(0.2);
  clearPanel();
  hud();
  const ready = state.seenIntro.nika && state.seenIntro.vuk;
  const people = content.characters.playable.map((person) => control(`Meet ${person.name}`, () => {
    state.seenIntro[person.id] = true;
    persist();
    showMenu(`${person.name}, ${person.title}. ${person.blurb}`);
  }));
  const start = content.characters.playable.map((person) => {
    const el = control(demo ? `Demo as ${person.name}` : `New game as ${person.name}`, () => begin(person.id));
    el.disabled = !ready;
    return el;
  });
  const extra = [];
  if (!demo && state.character) extra.push(control(`Continue as ${hero(state.character).name}`, enterWorld));
  extra.push(control('How to play', () => {
    say('Meet both people before a new game. Movement is four directions, never diagonal. E interacts. Space uses the radio or the camera. Esc pauses.');
  }));
  say(message || (ready
    ? 'Both introductions are open. Choose a perspective. The story underneath is the same.'
    : 'Meet Nika and meet Vuk before you choose.'));
  byId('panel').replaceChildren(...people, ...start, ...extra);
  paintTitle();
}

function paintTitle() {
  const canvas = byId('screen');
  const g = canvas.getContext('2d');
  g.fillStyle = '#CDD0C7';
  g.fillRect(0, 0, 480, 256);
  g.fillStyle = '#454B47';
  g.font = 'bold 28px ui-monospace, monospace';
  g.fillText('LOVE BELGRADE', 78, 112);
  g.font = '14px ui-monospace, monospace';
  g.fillText('The city remembers.', 148, 142);
}

function begin(character) {
  const settings = state.settings;
  const seen = { nika: true, vuk: true };
  state = emptyState();
  state.character = character;
  state.seenIntro = seen;
  state.settings = settings;
  enterWorld();
}

function bind() {
  input = createInput();
  audio = createAudio(() => ({
    volume: {
      music: state.settings.music,
      ambience: state.settings.ambience,
      sfx: state.settings.sfx
    },
    mute: {
      music: state.settings.mute,
      ambience: state.settings.mute,
      sfx: state.settings.mute
    }
  }));
  document.querySelectorAll('[data-dir]').forEach((el) => {
    el.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      el.setPointerCapture(event.pointerId);
      input.hold(el.dataset.dir, true);
    });
    const release = () => input.hold(el.dataset.dir, false);
    el.addEventListener('pointerup', release);
    el.addEventListener('lostpointercapture', release);
  });
  byId('act-e').addEventListener('pointerdown', (event) => {
    event.preventDefault();
    input.press('interact');
  });
  byId('act-space').addEventListener('pointerdown', (event) => {
    event.preventDefault();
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
  byId('btn-map').addEventListener('click', () => { if (mode === 'world') openMap(); });
  byId('btn-pause').addEventListener('click', () => { if (mode === 'world') openPause(); });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (mode === 'world') openPause();
      else if (mode !== 'menu') resume();
      return;
    }
    if ((event.key === 'm' || event.key === 'M') && mode === 'world') {
      event.preventDefault();
      openMap();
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
  const unlock = () => audio.unlock();
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
}

async function boot() {
  content = await loadContent();
  state = demo ? emptyState() : loadStory(content.balance);
  state.maxHearts = content.balance.maxHearts;
  bind();
  const clip = new Audio(new URL('../assets/audio/WELCOME_SOUND.wav', import.meta.url));
  clip.preload = 'auto';
  let introMuted = false;
  const welcome = byId('welcome');
  welcome.hidden = false;
  byId('welcome-start').addEventListener('click', async () => {
    allowSound = true;
    audio.unlock();
    if (!introMuted) {
      try { clip.currentTime = 0; await clip.play(); } catch { /* the click still counts */ }
    }
    setTimeout(showMenu, introMuted ? 200 : 4200);
  });
  byId('welcome-silent').addEventListener('click', () => {
    allowSound = false;
    clip.pause();
    showMenu();
  });
  byId('welcome-skip').addEventListener('click', () => { clip.pause(); showMenu(); });
  byId('welcome-replay').addEventListener('click', () => {
    if (introMuted) return;
    clip.currentTime = 0;
    clip.play().catch(() => {});
  });
  byId('welcome-mute').addEventListener('click', () => { introMuted = !introMuted; clip.pause(); });
}

boot().catch((error) => {
  say(error.message || 'The game data did not load.');
});
