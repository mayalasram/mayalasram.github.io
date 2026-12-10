/** Local time and weather. No network. A state cannot close a door or a quest. */

export const TIMES = ['dawn', 'morning', 'afternoon', 'sunset', 'night'];
export const WEATHERS = ['clear', 'cloudy', 'rain', 'heavy', 'wind', 'fog'];

const SPAN = 90000;

const WEIGHTS = {
  tunis: {
    LMS: { clear: 3, cloudy: 2, rain: 2, heavy: 1, wind: 3, fog: 1 },
    T01: { clear: 3, cloudy: 2, rain: 1, heavy: 1, wind: 3, fog: 1 },
    SBS: { clear: 4, cloudy: 2, rain: 1, heavy: 0, wind: 2, fog: 1 },
    CAR: { clear: 3, cloudy: 2, rain: 1, heavy: 1, wind: 2, fog: 2 },
    GLT: { clear: 2, cloudy: 2, rain: 2, heavy: 1, wind: 3, fog: 2 },
    KRM: { clear: 2, cloudy: 2, rain: 2, heavy: 1, wind: 3, fog: 1 },
    T08: { clear: 4, cloudy: 3, rain: 1, heavy: 0, wind: 2, fog: 0 }
  },
  belgrade: {
    trg: { clear: 3, cloudy: 3, rain: 2, heavy: 1, wind: 2, fog: 1 },
    dimm: { clear: 2, cloudy: 3, rain: 2, heavy: 2, wind: 1, fog: 2 },
    drugstore: { clear: 2, cloudy: 3, rain: 2, heavy: 2, wind: 1, fog: 2 },
    zemun: { clear: 3, cloudy: 2, rain: 2, heavy: 1, wind: 2, fog: 2 },
    cukarica: { clear: 3, cloudy: 3, rain: 2, heavy: 1, wind: 2, fog: 1 }
  }
};

let forced = null;

export function forceClimate(next) {
  forced = next && typeof next === 'object' ? { ...next } : null;
  return forced;
}

function hash(text) {
  let value = 2166136261;
  for (const char of String(text)) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

function pick(weights, seed) {
  const entries = Object.entries(weights).filter(([, weight]) => weight > 0);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let cursor = seed % total;
  for (const [name, weight] of entries) {
    if (cursor < weight) return name;
    cursor -= weight;
  }
  return 'clear';
}

export function sampleClimate(now, place, world) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (forced) {
    return {
      time: TIMES.includes(forced.time) ? forced.time : 'afternoon',
      next: TIMES.includes(forced.next) ? forced.next : 'afternoon',
      blend: Number.isFinite(forced.blend) ? forced.blend : 0,
      weather: WEATHERS.includes(forced.weather) ? forced.weather : 'clear',
      reduced: forced.reduced === true || reduced,
      seed: Number.isFinite(forced.seed) ? forced.seed : 1,
      place,
      world
    };
  }
  const stamp = Math.max(0, Number(now) || 0);
  const index = Math.floor(stamp / SPAN) % TIMES.length;
  const into = (stamp % SPAN) / SPAN;
  const weights = (WEIGHTS[world] && WEIGHTS[world][place]) || { clear: 4, cloudy: 2, rain: 2, heavy: 1, wind: 2, fog: 1 };
  const day = Math.floor(stamp / (SPAN * TIMES.length));
  return {
    time: TIMES[index],
    next: TIMES[(index + 1) % TIMES.length],
    blend: into > 0.9 ? (into - 0.9) / 0.1 : 0,
    weather: pick(weights, hash(world + ':' + place + ':' + day)),
    reduced,
    seed: hash(world + ':' + place + ':' + day),
    place,
    world
  };
}

export function publishClimate() {
  const api = { sample: sampleClimate, force: forceClimate, times: TIMES, weathers: WEATHERS };
  if (typeof window !== 'undefined') window.__girviniaClimate = api;
  return api;
}
