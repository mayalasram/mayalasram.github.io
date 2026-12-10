import { SAVE_KEY, characters, districts, playable, defaultState, defaultAudio } from './data.js';

const NAMES = characters.map((c) => c.id);
const ITEM_IDS = new Set(districts.map((d) => d.item));
const DONE_IDS = new Set(playable.map((d) => d.id));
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

export function loadState() {
  const state = defaultState();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return state;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return state;
    if (NAMES.includes(parsed.character)) state.character = parsed.character;
    if (Array.isArray(parsed.items)) {
      state.items = parsed.items.filter((id) => typeof id === 'string' && ITEM_IDS.has(id)).slice(0, 32);
    }
    if (Array.isArray(parsed.done)) {
      state.done = parsed.done.filter((id) => typeof id === 'string' && DONE_IDS.has(id)).slice(0, 32);
    }
    state.audio = readAudio(parsed.audio);
  } catch {
    return defaultState();
  }
  return state;
}

export function writeState(state) {
  const clean = {
    character: NAMES.includes(state.character) ? state.character : 'Zoufri',
    items: (state.items || []).filter((id) => ITEM_IDS.has(id)).slice(0, 32),
    done: (state.done || []).filter((id) => DONE_IDS.has(id)).slice(0, 32),
    audio: readAudio(state.audio)
  };
  state.character = clean.character;
  state.items = clean.items;
  state.done = clean.done;
  state.audio = clean.audio;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    /* Private mode or a full disk: play continues without persistence. */
  }
}

export function clearState() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}
