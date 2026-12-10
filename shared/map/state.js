// Natural colors mean the place can be walked. Green is not a completion color.
export const NATURAL = '#C6BA9E';
export const PINK = '#FF69B4';
export const BLUE = '#42A5FF';
export const LOCKED = '#9BA19A';

export function environmentState({ locked, secret, discovered, mandatory, done, sideOpen }) {
  if (secret && !discovered) return 'SECRET';
  if (locked) return 'LOCKED';
  if (!mandatory) return sideOpen ? 'SIDE_QUEST_AVAILABLE' : 'OPEN';
  if (done <= 0) return 'AVAILABLE';
  if (done < mandatory) return 'IN_PROGRESS';
  return sideOpen ? 'SIDE_QUEST_AVAILABLE' : 'COMPLETED';
}

export function markerColor(state) {
  if (state === 'LOCKED' || state === 'SECRET') return LOCKED;
  if (state === 'AVAILABLE' || state === 'IN_PROGRESS') return PINK;
  if (state === 'SIDE_QUEST_AVAILABLE') return BLUE;
  return NATURAL;
}

export function markerLabel(state, done, mandatory) {
  if (state === 'SECRET' || state === 'LOCKED') return '';
  if (state === 'AVAILABLE') return '!';
  if (state === 'IN_PROGRESS') return `${done}/${mandatory}`;
  if (state === 'SIDE_QUEST_AVAILABLE') return '!';
  return '';
}
