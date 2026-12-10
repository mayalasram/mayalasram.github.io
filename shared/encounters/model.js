/** Fictional arcade encounters. No real biography and no real-world procedure. */

export const TUNIS_QUESTS = [
  { id: 'run', title: 'Run, Hamma, Run!' },
  { id: 'id', title: 'The Missing ID' },
  { id: 'again', title: 'Not Again!' },
  { id: 'place', title: 'Wrong Place, Wrong Time' },
  { id: 'bike', title: "Hamma's Bicycle" },
  { id: 'favor', title: 'One More Favor' },
  { id: 'duo-run', title: 'Save the Drums!' }
];

export const BELGRADE_QUESTS = [
  { id: 'late', title: 'Late Again' },
  { id: 'record', title: 'The Lost Record' },
  { id: 'tram', title: 'Missed the Tram' },
  { id: 'check', title: 'One More Soundcheck' }
];

const TUNIS_IDS = new Set(TUNIS_QUESTS.map((quest) => quest.id));
const BELGRADE_IDS = new Set(BELGRADE_QUESTS.map((quest) => quest.id));

function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function emptyUrban() {
  return { version: 1, met: 0, helped: 0, asked: 0, declined: 0, hint: false, favor: false, quests: {}, history: [] };
}

export function readUrban(raw, world) {
  const bag = emptyUrban();
  const allowed = world === 'belgrade' ? BELGRADE_IDS : TUNIS_IDS;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return bag;
  bag.met = clamp(raw.met, 0, 99, 0);
  bag.helped = clamp(raw.helped, 0, 99, 0);
  bag.asked = clamp(raw.asked, 0, 99, 0);
  bag.declined = clamp(raw.declined, 0, 99, 0);
  bag.hint = raw.hint === true;
  bag.favor = raw.favor === true;
  if (raw.quests && typeof raw.quests === 'object') {
    for (const [id, value] of Object.entries(raw.quests)) {
      if (allowed.has(id) && (value === 'open' || value === 'done')) bag.quests[id] = value;
    }
  }
  if (Array.isArray(raw.history)) {
    bag.history = raw.history.filter((line) => typeof line === 'string' && line.length < 80).slice(-24);
  }
  return bag;
}

export function remember(bag, line) {
  bag.history = bag.history.concat(line).slice(-24);
}

export function openQuest(bag, id) {
  if (bag.quests[id] !== 'done') bag.quests[id] = 'open';
}

export function finishQuest(bag, id) {
  bag.quests[id] = 'done';
}

/** Arcade chase on a straight cartoon street. The officer is a paper-icon sprite. */
export function chaseStep(body, dt, input) {
  const next = { ...body };
  if (next.done || next.caught) return next;
  const dir = input < 0 ? -1 : input > 0 ? 1 : 0;
  next.playerX = Math.max(8, Math.min(300, next.playerX + (10 + dir * 54) * dt));
  next.hammaX = Math.min(308, next.hammaX + 18 * dt);
  next.officerX = Math.min(300, next.officerX + 3 * dt);
  next.time += dt;
  if (next.playerX >= 286) next.done = true;
  else if (next.officerX >= next.playerX - 6) next.caught = true;
  else if (next.time >= 30) next.caught = true;
  return next;
}

export function freshChase() {
  return { playerX: 24, hammaX: 70, officerX: -96, time: 0, done: false, caught: false };
}
