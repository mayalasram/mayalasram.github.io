const LOTS = ['T15', 'B34'];

export function readPlatform(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of LOTS) {
    const row = raw[id];
    if (!row || row.version !== 1) continue;
    out[id] = {
      version: 1,
      done: row.done === true,
      best: Number.isFinite(row.best) ? row.best : null,
      rewards: Array.isArray(row.rewards) ? row.rewards.filter((item) => typeof item === 'string').slice(0, 8) : [],
      sides: Array.isArray(row.sides) ? row.sides.filter((item) => typeof item === 'string').slice(0, 8) : [],
      collected: Array.isArray(row.collected) ? row.collected.filter((item) => typeof item === 'string').slice(0, 16) : [],
      journal: Array.isArray(row.journal) ? row.journal.filter((item) => typeof item === 'string').slice(0, 12) : []
    };
  }
  return out;
}
