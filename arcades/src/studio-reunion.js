export const characters = Object.freeze({
  nika: {
    name: 'Nika',
    age: 30,
    tool: 'radio',
    intro: 'Thirty years in a world she still does not quite understand. Perhaps the only way to understand life is to live it.',
    quest: 'Find a purpose.'
  },
  vuk: {
    name: 'Vuk',
    tool: 'camera',
    intro: 'A house. A 4×4. A life he could be proud of. He wants to become someone his father can admire and others can rely on.',
    quest: 'Build the life you always imagined.'
  }
});

export const canon = Object.freeze({
  past: 'Vuk ignored Nika. She left Tunisia after the heartbreak to begin a new life in Belgrade, carrying an unfinished story.',
  reunion: 'Years later Vuk arrives from Tunis for a film production by coincidence. They unexpectedly meet inside a production studio in Belgrade.',
  ending: null
});

const tasks = {
  nika: ['equipment', 'microphones', 'room-tone', 'noise-check'],
  vuk: ['equipment', 'camera', 'exposure', 'focus']
};

export function displayName(id, value = '') {
  if (!characters[id]) throw Error('Unknown character');
  return Array.from(String(value).trim().replace(/[\p{Cc}\p{Cf}]/gu, '')).slice(0, 20).join('') || characters[id].name;
}

export function start(id, name) {
  return { version: 1, id, name: displayName(id, name), done: [], line: 0, choice: null, finished: false };
}

export function objectives(s) {
  return tasks[s.id].map((id) => ({ id, done: s.done.includes(id) }));
}

export function completeTask(s, id) {
  if (!tasks[s.id].includes(id)) throw Error('Unknown task');
  return { ...s, done: [...new Set([...s.done, id])] };
}

export function dialogue(s) {
  const n = s.id === 'nika' ? s.name : 'Nika';
  const v = s.id === 'vuk' ? s.name : 'Vuk';
  return s.id === 'nika'
    ? [['Director', 'Quiet on set. Sound ready?'], [n, 'Sound ready.'], [v, 'Camera ready.'], ['', 'You recognize that voice.'], [v, `…${n}?`], [n, `${v}?`], ['Director', 'Alright, everyone. Let’s take it from the top.']]
    : [['Director', 'Camera ready?'], [v, 'Camera ready.'], [n, 'Sound ready.'], ['', 'You look up from the monitor.'], [v, `…${n}?`], [n, `${v}?`], ['Director', 'Alright, everyone. Let’s take it from the top.']];
}

export function advance(s) {
  if (!objectives(s).every((t) => t.done)) return s;
  return s.line < dialogue(s).length - 1 ? { ...s, line: s.line + 1 } : { ...s, finished: true };
}

export function choose(s, choice) {
  if (!s.finished || !['professional', 'talk-later', 'space'].includes(choice)) return s;
  return { ...s, choice };
}

export function rename(s, name) {
  return { ...s, name: displayName(s.id, name) };
}

export function readStudio(raw) {
  if (!raw || raw.version !== 1 || (raw.id !== 'nika' && raw.id !== 'vuk')) return null;
  let next = start(raw.id, typeof raw.name === 'string' ? raw.name : '');
  if (Array.isArray(raw.done)) {
    for (const id of raw.done) {
      if (tasks[raw.id].includes(id)) next = completeTask(next, id);
    }
  }
  const last = dialogue(next).length - 1;
  const line = Number.isFinite(Number(raw.line)) ? Math.max(0, Math.min(last, Math.floor(Number(raw.line)))) : 0;
  const ready = objectives(next).every((task) => task.done);
  const choice = ready && raw.finished === true && ['professional', 'talk-later', 'space'].includes(raw.choice) ? raw.choice : null;
  return { ...next, line: ready ? line : 0, finished: ready && raw.finished === true, choice };
}
