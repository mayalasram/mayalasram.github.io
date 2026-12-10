const LIMIT = 20;

export function cleanName(value, fallback) {
  const safeFallback = String(fallback || 'Player');
  const raw = String(value ?? '').normalize('NFC').replace(/[\u0000-\u001F\u007F<>]/g, '').trim();
  const cut = Array.from(raw).slice(0, LIMIT).join('');
  return cut || safeFallback;
}

export function readNames(raw, ids) {
  const names = {};
  if (!raw || typeof raw !== 'object') return names;
  for (const id of ids) {
    if (typeof raw[id] === 'string') names[id] = cleanName(raw[id], id);
  }
  return names;
}

export function shownName(state, id) {
  const who = id || (state && state.character) || '';
  const custom = state && state.names && typeof state.names[who] === 'string' ? state.names[who] : '';
  return cleanName(custom || who, who || 'Player');
}
