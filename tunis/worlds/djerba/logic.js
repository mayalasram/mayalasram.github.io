export const ORDERS = [
  {
    id: 'jasmine',
    words: 'White jasmine, olive leaves, paper wrap, mint ribbon.',
    flower: 'jasmine',
    foliage: 'olive',
    wrap: 'paper',
    ribbon: 'mint',
    fact: 'Jasmine (Jasminum) is a genus of shrubs. Several species have white, fragrant flowers used in perfume.'
  },
  {
    id: 'rose',
    words: 'Pink rose, olive leaves, paper wrap, pink ribbon.',
    flower: 'rose',
    foliage: 'olive',
    wrap: 'paper',
    ribbon: 'pink',
    fact: 'The olive (Olea europaea) is an evergreen tree. Its leaves are narrow and grey-green.'
  },
  {
    id: 'mixed',
    words: 'Bougainvillea, rosemary, cloth wrap, gold ribbon.',
    flower: 'bougainvillea',
    foliage: 'rosemary',
    wrap: 'cloth',
    ribbon: 'gold',
    fact: 'The bright parts of bougainvillea are bracts. The flowers themselves are small.'
  }
];

export function orderMatches(order, pick) {
  return order.flower === pick.flower && order.foliage === pick.foliage && order.wrap === pick.wrap && order.ribbon === pick.ribbon;
}

export function project(lat, lon, bounds, width, height) {
  const x = ((lon - bounds.lon0) / (bounds.lon1 - bounds.lon0)) * (width - 40) + 20;
  const y = ((bounds.lat1 - lat) / (bounds.lat1 - bounds.lat0)) * (height - 36) + 16;
  return { x, y };
}

export function ensureDjerba(state) {
  if (!state.djerba || typeof state.djerba !== 'object') {
    state.djerba = { journal: [], flags: {}, quests: {}, bouquet: 0, echo: '', passport: [] };
  }
  const bag = state.djerba;
  if (!Array.isArray(bag.journal)) bag.journal = [];
  if (!bag.flags || typeof bag.flags !== 'object') bag.flags = {};
  if (!bag.quests || typeof bag.quests !== 'object') bag.quests = {};
  if (!Number.isFinite(bag.bouquet)) bag.bouquet = 0;
  if (typeof bag.echo !== 'string') bag.echo = '';
  if (!Array.isArray(bag.passport)) bag.passport = [];
  return bag;
}

export const TERRACE_BEATS = [1, 0, 1, 0, 1, 1, 0, 1];

export function terraceBeat(elapsed, beatMs = 480) {
  if (elapsed < 0) return { index: -1, accent: false, done: false };
  const index = Math.floor(elapsed / beatMs);
  if (index >= TERRACE_BEATS.length) return { index, accent: false, done: true };
  return { index, accent: TERRACE_BEATS[index] === 1, done: false };
}

export function judgeTap(index, hits) {
  if (index < 0 || index >= TERRACE_BEATS.length) return 'late';
  if (hits.includes(index)) return 'repeat';
  if (TERRACE_BEATS[index] !== 1) return 'rest';
  return 'good';
}

export function remember(state, line) {
  const bag = ensureDjerba(state);
  if (!bag.journal.includes(line)) bag.journal.push(line);
}
