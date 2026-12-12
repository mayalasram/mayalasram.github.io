import {storage} from '../../gf-core-preview/storage.mjs';
import { readNames } from '../../shared/characters/names.js';
import { readStudio } from './studio-reunion.js';
import { readPlatform } from '../../shared/gameplay/records.js';
import { readUrban } from '../../shared/encounters/model.js';

const STORY_KEY = 'girvinia.belgrade.v1';
const CORE_KEY = 'girvinia.belgrade.core.v1';
const ROOMS = ['trg','dimm','drugstore','zemun','cukarica','cuka-service-room','studio-reception','studio-corridor','studio-storage','studio-sound','studio-camera','studio-stage','studio-edit','studio-break'];

export function emptyState() {
  return {
    schema: 1,
    character: null,
    room: 'trg',
    px: -1,
    py: -1,
    hearts: 5,
    maxHearts: 5,
    items: [],
    quickItems: [],
    collected: [],
    flags: {},
    journal: [],
    quests: {},
    echoes: [],
    fragments: 0,
    photos: [],
    passport: [],
    rakijaCycle: 0,
    rakijaTotal: 0,
    luck: 0,
    seenIntro: { nika: false, vuk: false },
    settings: { music: 0.7, ambience: 0.5, sfx: 0.8, mute: false, reduced: false },
    framework: { version: 1, passages: [], tutorials: {}, quests: {}, items: [], best: {}, assist: 'normal' },
    names: {},
    studio: null,
    platform: {},
    urban: readUrban(null, 'belgrade')
  };
}

function clamp(n, min, max, fallback) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

export function validate(raw, balance) {
  const next = emptyState();
  next.maxHearts = balance.maxHearts;
  next.hearts = balance.maxHearts;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return next;
  if (raw.schema !== 1) return next;
  if (raw.character === 'nika' || raw.character === 'vuk') next.character = raw.character;
  if (ROOMS.includes(raw.room)) next.room = raw.room;
  next.px = raw.px == null || Number(raw.px)<0 ? -1 : clamp(raw.px, 0, 480, -1);
  next.py = raw.py == null || Number(raw.py)<0 ? -1 : clamp(raw.py, 0, 256, -1);
  next.hearts = clamp(raw.hearts, 0, balance.maxHearts, balance.maxHearts);
  next.maxHearts = balance.maxHearts;
  if (Array.isArray(raw.items)) {
    const stacks = new Map();
    for (const item of raw.items) {
      if (!item || typeof item.id !== 'string' || !item.id.trim()) continue;
      const qty = Math.floor(clamp(item.qty, 1, 99, 1));
      if (stacks.has(item.id)) stacks.set(item.id, Math.min(99, stacks.get(item.id) + qty));
      else if (stacks.size < balance.inventorySlots) stacks.set(item.id, qty);
    }
    next.items = Array.from(stacks, ([id, qty]) => ({ id, qty }));
  }
  if(Array.isArray(raw.quickItems)) next.quickItems=[...new Set(raw.quickItems.filter(id=>typeof id==='string'&&next.items.some(item=>item.id===id)))].slice(0,balance.quickSlots);
  if (Array.isArray(raw.collected)) next.collected = raw.collected.filter((id) => typeof id === 'string').slice(0, 80);
  if (raw.flags && typeof raw.flags === 'object') {
    for (const [key, value] of Object.entries(raw.flags)) {
      if (typeof key === 'string' && key.length < 40 && !['__proto__','prototype','constructor'].includes(key)) next.flags[key] = value === true;
    }
  }
  if (Array.isArray(raw.journal)) next.journal = raw.journal.filter((line) => typeof line === 'string').slice(0, 40);
  if (raw.quests && typeof raw.quests === 'object') {
    for (const [key, value] of Object.entries(raw.quests)) {
      if (typeof key === 'string' && key.length < 40 && !['__proto__','prototype','constructor'].includes(key) && typeof value === 'string' && value.length < 24) next.quests[key] = value;
    }
  }
  if (Array.isArray(raw.echoes)) next.echoes = [...new Set(raw.echoes.filter((id) => typeof id === 'string'))].slice(0, balance.echoGoal);
  next.fragments = Math.floor(clamp(raw.fragments, 0, balance.heartFragmentGoal, 0));
  if (Array.isArray(raw.photos)) next.photos = [...new Set(raw.photos.filter((line) => typeof line === 'string'))].slice(0, 20);
  if (Array.isArray(raw.passport)) next.passport = [...new Set(raw.passport.filter((id) => typeof id === 'string'))].slice(0, 20);
  next.rakijaCycle = Math.floor(clamp(raw.rakijaCycle, 0, balance.rakijaPerLuck - 1, 0));
  next.rakijaTotal = Math.floor(clamp(raw.rakijaTotal, 0, 99, 0));
  next.luck = Math.floor(clamp(raw.luck, 0, balance.luckStackMax, 0));
  if (raw.seenIntro && typeof raw.seenIntro === 'object') {
    next.seenIntro.nika = raw.seenIntro.nika === true;
    next.seenIntro.vuk = raw.seenIntro.vuk === true;
  }
  if (raw.settings && typeof raw.settings === 'object') {
    const vol = (n, fallback) => {
      const value = Number(n);
      return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
    };
    next.settings.music = vol(raw.settings.music, 0.7);
    next.settings.ambience = vol(raw.settings.ambience, 0.5);
    next.settings.sfx = vol(raw.settings.sfx, 0.8);
    next.settings.mute = raw.settings.mute === true;
    next.settings.reduced = raw.settings.reduced === true;
  }
  if (raw.framework && raw.framework.version === 1) next.framework = raw.framework;
  next.names = readNames(raw.names, ['nika', 'vuk']);
  next.studio = readStudio(raw.studio);
  next.platform = readPlatform(raw.platform);
  next.urban = readUrban(raw.urban, 'belgrade');
  if (next.studio && next.character && next.studio.id !== next.character) next.studio = null;
  return next;
}

function fromCore(raw, balance) {
  if (!raw || raw.version !== 1) return null;
  if (raw.hero !== 'Nika' && raw.hero !== 'Vuk') return null;
  const rooms = { trg: 'trg', dimm: 'dimm', drug: 'drugstore', zemun: 'zemun', cuk: 'cukarica' };
  const draft = emptyState();
  draft.character = raw.hero === 'Nika' ? 'nika' : 'vuk';
  draft.room = rooms[raw.room] || 'trg';
  draft.hearts = clamp(raw.hp, 0, balance.maxHearts, balance.maxHearts);
  draft.rakijaCycle = clamp(raw.luck, 0, balance.rakijaPerLuck - 1, 0);
  draft.luck = clamp(raw.tokens, 0, balance.luckStackMax, 0);
  draft.journal = Array.isArray(raw.notes) ? raw.notes.filter((line) => typeof line === 'string').slice(0, 40) : [];
  draft.echoes = Array.isArray(raw.echoes) ? [...new Set(raw.echoes.filter((id) => typeof id === 'string'))].slice(0, balance.echoGoal) : [];
  if (raw.bag && typeof raw.bag === 'object') {
    for (const [id, qty] of Object.entries(raw.bag)) {
      if (typeof id === 'string' && Number.isFinite(Number(qty))) draft.items.push({ id, qty: clamp(qty, 1, 99, 1) });
    }
  }
  draft.flags.migratedCore = true;
  return validate(draft, balance);
}

export function loadStory(balance) {
  try {
    const raw = storage().getItem(STORY_KEY);
    if (raw) return validate(JSON.parse(raw), balance);
  } catch { /* unreadable story save */ }
  try {
    const core = storage().getItem(CORE_KEY);
    if (core) {
      const migrated = fromCore(JSON.parse(core), balance);
      if (migrated && migrated.character) return migrated;
    }
  } catch { /* supplement save left untouched */ }
  return emptyState();
}

export function writeStory(state) {
  storage().setItem(STORY_KEY, storySnapshot(state));
}
export function storySnapshot(state) {
  return JSON.stringify({
    schema: 1,
    character: state.character,
    room: state.room,
    px: state.px,
    py: state.py,
    hearts: state.hearts,
    items: state.items,
    quickItems: state.quickItems || [],
    collected: state.collected,
    flags: state.flags,
    journal: state.journal,
    quests: state.quests,
    echoes: state.echoes,
    fragments: state.fragments,
    photos: state.photos,
    passport: state.passport,
    rakijaCycle: state.rakijaCycle,
    rakijaTotal: state.rakijaTotal,
    luck: state.luck,
    seenIntro: state.seenIntro,
    names: readNames(state.names, ['nika', 'vuk']),
    studio: readStudio(state.studio),
    platform: readPlatform(state.platform),
    urban: readUrban(state.urban, 'belgrade'),
    settings: state.settings,
    framework: state.framework && state.framework.version === 1 ? state.framework : emptyState().framework
  });
}

export function clearStory() {
  storage().removeItem(STORY_KEY);
}

export function note(state, line) {
  if (!state.journal.includes(line)) state.journal.push(line);
}

export function qty(state, id) {
  return state.items.find((item) => item.id === id)?.qty || 0;
}

export function give(state, id, balance, amount = 1) {
  if(typeof id !== 'string' || !id.trim() || !Number.isSafeInteger(amount) || amount <= 0) return false;
  const found = state.items.find((item) => item.id === id);
  if (found) {
    found.qty = Math.min(99, found.qty + amount);
    return true;
  }
  if (state.items.length >= balance.inventorySlots) return false;
  state.items.push({ id, qty: Math.min(99, amount) });
  return true;
}

export function take(state, id, amount = 1) {
  if(!Number.isSafeInteger(amount) || amount <= 0) return false;
  const found = state.items.find((item) => item.id === id);
  if (!found || found.qty < amount) return false;
  found.qty -= amount;
  if (found.qty <= 0) state.items = state.items.filter((item) => item.id !== id);
  return true;
}

export function collectPickup(state, pickupId, itemId, balance) {
  if (state.collected.includes(pickupId)) return false;
  const held = state.items.some((item) => item.id === itemId);
  if (!held && state.items.length >= balance.inventorySlots) return 'full';
  state.collected.push(pickupId);
  give(state, itemId, balance);
  if (itemId === 'rakija-glass') {
    state.rakijaTotal += 1;
    state.rakijaCycle += 1;
    if (state.rakijaCycle >= balance.rakijaPerLuck) {
      state.rakijaCycle = 0;
      if (state.luck < balance.luckStackMax) {
        state.luck += 1;
        return 'lucky';
      }
      note(state, 'Another Živeli. Luck is already full, so this glass stays a memory.');
      return 'full-luck';
    }
  }
  return true;
}

export { STORY_KEY, CORE_KEY };
