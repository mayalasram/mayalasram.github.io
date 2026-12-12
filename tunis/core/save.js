import {storage} from '../../gf-core-preview/storage.mjs';
import { SAVE_KEY, characters, districts, playable, defaultState, defaultAudio } from './data.js';
import { readNames } from '../../shared/characters/names.js';
import { readPlatform } from '../../shared/gameplay/records.js';
// framework is an optional version 1 bag. Older saves load without it.
import references from '../data/references.json' with { type: 'json' };
import { readUrban } from '../../shared/encounters/model.js';

const NAMES = characters.map((c) => c.id);
const ITEM_IDS = new Set([...districts.map((d) => d.item), 'dj-bouquet', 'dj-extra-flower', 'hamma-card', 'sea-glass', 'zou-windscreen','ryder-vinyl','manar-vinyl','bamboo-swatch']);
const DONE_IDS = new Set(playable.map((d) => d.id));
const PASSPORT = new Set(references.entries.flatMap((entry) => entry.passport || []));
const BUSES = ['music', 'ambience', 'sfx'];

function clamp01(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
}

function readAudio(raw) {
  const audio = defaultAudio();
  if (!raw || typeof raw !== 'object') return audio;
  for (const bus of BUSES) {
    if (raw.volume && typeof raw.volume === 'object') {
      audio.volume[bus] = clamp01(raw.volume[bus], audio.volume[bus]);
    }
    if (raw.mute && typeof raw.mute === 'object') {
      audio.mute[bus] = raw.mute[bus] === true;
    }
  }
  return audio;
}

function readDjerba(raw) {
  const bag = { journal: [], flags: {}, quests: {}, bouquet: 0, echo: '', passport: [], orders: 0 };
  if (!raw || typeof raw !== 'object') return bag;
  if (Array.isArray(raw.journal)) bag.journal = raw.journal.filter((line) => typeof line === 'string').slice(0, 40);
  if (raw.flags && typeof raw.flags === 'object') {
    for (const [key, value] of Object.entries(raw.flags)) {
      if (typeof key === 'string' && key.length < 40 && !['__proto__','prototype','constructor'].includes(key)) bag.flags[key] = value === true;
    }
  }
  if (raw.quests && typeof raw.quests === 'object') {
    for (const [key, value] of Object.entries(raw.quests)) {
      if (typeof key === 'string' && key.length < 40 && !['__proto__','prototype','constructor'].includes(key) && typeof value === 'string' && value.length < 16) bag.quests[key] = value;
    }
  }
  const bouquet = Number(raw.bouquet);
  bag.bouquet = Number.isFinite(bouquet) ? Math.floor(Math.max(0, Math.min(9, bouquet))) : 0;
  bag.echo = raw.echo === 'kept' || raw.echo === 'offered-nour' ? raw.echo : '';
  if (Array.isArray(raw.passport)) bag.passport = [...new Set(raw.passport.filter((id) => PASSPORT.has(id)))];
  const orders = Number(raw.orders);
  bag.orders = Number.isFinite(orders) ? Math.floor(Math.max(0, Math.min(3, orders))) : 0;
  return bag;
}

export function loadState() {
  const state = defaultState();
  state.introSeen = false;
  state.djerba = readDjerba(null);
  state.urban = readUrban(null, 'tunis');
  try {
    const raw = storage().getItem(SAVE_KEY);
    if (!raw) return state;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return state;
    if (NAMES.includes(parsed.character)) state.character = parsed.character;
    if (typeof parsed.focus === 'string' && districts.some((d) => d.id === parsed.focus)) state.focus = parsed.focus;
    if (parsed.worldPosition && Number.isFinite(parsed.worldPosition.x) && Number.isFinite(parsed.worldPosition.y)) {
      state.worldPosition = { x: Math.max(8, Math.min(470, parsed.worldPosition.x)), y: Math.max(8, Math.min(226, parsed.worldPosition.y)) };
    }
    if (Array.isArray(parsed.items)) {
      state.items = [...new Set(parsed.items.filter((id) => typeof id === 'string' && ITEM_IDS.has(id)))].slice(0, 32);
    }
    if (Array.isArray(parsed.done)) {
      state.done = [...new Set(parsed.done.filter((id) => typeof id === 'string' && DONE_IDS.has(id)))].slice(0, 32);
    }
    state.audio = readAudio(parsed.audio);
    state.djerba = readDjerba(parsed.djerba);
    state.introSeen = parsed.introSeen === true || !Object.prototype.hasOwnProperty.call(parsed, 'introSeen');
    if (parsed.framework && parsed.framework.version === 1) state.framework = parsed.framework;
    state.names = readNames(parsed.names, NAMES);
    state.platform = readPlatform(parsed.platform);
    state.urban = readUrban(parsed.urban, 'tunis');
  } catch {
    const fresh = defaultState();
    fresh.urban = readUrban(null, 'tunis');
    return fresh;
  }
  return state;
}

export function tunisSnapshot(state) {
  return {
    character: NAMES.includes(state.character) ? state.character : 'Zoufri',
    focus: typeof state.focus === 'string' && districts.some((d) => d.id === state.focus) ? state.focus : 'T01',
    worldPosition: state.worldPosition && Number.isFinite(state.worldPosition.x) && Number.isFinite(state.worldPosition.y)
      ? { x: Math.max(8, Math.min(470, state.worldPosition.x)), y: Math.max(8, Math.min(226, state.worldPosition.y)) }
      : { x: 42, y: 80 },
    items: [...new Set((state.items || []).filter((id) => ITEM_IDS.has(id)))].slice(0, 32),
    done: [...new Set((state.done || []).filter((id) => DONE_IDS.has(id)))].slice(0, 32),
    audio: readAudio(state.audio),
    introSeen: state.introSeen === true,
    names: readNames(state.names, NAMES),
    framework: state.framework && state.framework.version === 1 ? state.framework : defaultState().framework,
    djerba: readDjerba(state.djerba),
    platform: readPlatform(state.platform),
    urban: readUrban(state.urban, 'tunis')
  };
}
export function writeState(state) {
  const clean=tunisSnapshot(state);
  state.character = clean.character;
  state.focus = clean.focus;
  state.worldPosition = clean.worldPosition;
  state.items = clean.items;
  state.done = clean.done;
  state.audio = clean.audio;
  state.introSeen = clean.introSeen;
  const nextBag = clean.djerba;
  if (state.djerba && typeof state.djerba === 'object') {
    for (const key of Object.keys(state.djerba)) {
      if (!Object.prototype.hasOwnProperty.call(nextBag, key)) delete state.djerba[key];
    }
    Object.assign(state.djerba, nextBag);
  } else {
    state.djerba = nextBag;
  }
  clean.djerba = state.djerba;
  try {
    storage().setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    /* Private mode or a full disk: play continues without persistence. */
  }
}

export function clearState() {
  try { storage().removeItem(SAVE_KEY); } catch { /* ignore */ }
}
