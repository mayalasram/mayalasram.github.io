import { defineItem } from './inventory.js';
import { createNpc } from './npc.js';

const coin = defineItem({
  id: 'cistern-coin',
  name: 'Cistern coin',
  text: 'A dull coin from under the street. It is not a shop token.',
  stack: 1,
  value: 0
});

const token = defineItem({
  id: 'underpass-token',
  name: 'Underpass token',
  text: 'A concrete token. It opens nothing in the street shops.',
  stack: 1,
  value: 0
});

function buildStreet(palette, passage, undergroundId) {
  return {
    id: passage.source,
    name: palette.name,
    level: 0,
    width: 860,
    kill: 340,
    spawn: { x: 48, y: 172 },
    background: palette.sky,
    ground: palette.ground,
    accent: palette.accent,
    solids: [
      { x: 0, y: 200, w: 520, h: 48 },
      { x: 600, y: 200, w: 260, h: 48 },
      { x: 300, y: 150, w: 150, h: 34, kind: 'ceiling' },
      { x: 470, y: 168, w: 28, h: 32 }
    ],
    waters: [],
    ladders: [],
    springs: [{ x: 548, y: 188, w: 22, h: 12 }],
    passages: [passage],
    checkpoints: [{ x: 250, y: 172, w: 8, h: 28 }],
    hazards: [],
    enemies: [{ id: 'patrol', x: 180, y: 184, w: 16, h: 16, min: 150, max: 250, dir: 1, wind: 0, alive: true }],
    pickup: null,
    npc: null,
    underground: undergroundId,
    palette
  };
}

export function tunisLevels() {
  const mouth = {
    id: 'tunis-cistern-mouth',
    source: 'tunis-street',
    dest: 'tunis-cistern',
    x: 400, y: 184, w: 22, h: 16,
    spawn: { x: 36, y: 172 },
    action: 'crouch',
    discover: 'tunis-cistern',
    level: -2
  };
  const back = {
    id: 'tunis-cistern-exit',
    source: 'tunis-cistern',
    dest: 'tunis-street',
    x: 560, y: 176, w: 22, h: 24,
    spawn: { x: 430, y: 172 },
    action: 'crouch',
    discover: 'tunis-cistern',
    level: 0
  };
  const street = buildStreet(
    { name: 'La Marsa grate', sky: '#C6D4CE', ground: '#C6BA9E', accent: '#39FF14' },
    mouth,
    'tunis-cistern'
  );
  const cistern = {
    id: 'tunis-cistern',
    name: 'Cistern',
    level: -2,
    width: 700,
    kill: 340,
    spawn: { x: 36, y: 172 },
    background: '#1C3338',
    ground: '#3E5558',
    accent: '#39FF14',
    solids: [
      { x: 0, y: 200, w: 700, h: 48 },
      { x: 0, y: 120, w: 16, h: 80 }
    ],
    waters: [{ x: 180, y: 188, w: 160, h: 20 }],
    ladders: [{ x: 500, y: 120, w: 16, h: 80 }],
    springs: [],
    passages: [back],
    checkpoints: [{ x: 120, y: 172, w: 8, h: 28 }],
    hazards: [],
    enemies: [],
    pickup: { ...coin, x: 240, y: 176, w: 10, h: 10 },
    npc: createNpc({
      id: 'keeper-tunis',
      name: 'Sami',
      x: 420,
      y: 172,
      color: '#D0D2CC',
      quest: 'heard-cistern',
      line: 'Sami: The water keeps its own time. The street does not need the coin.'
    }),
    palette: { name: 'Cistern' }
  };
  return { street, cistern, byId: { 'tunis-street': street, 'tunis-cistern': cistern } };
}

export function belgradeLevels() {
  const mouth = {
    id: 'bg-under-mouth',
    source: 'bg-street',
    dest: 'bg-under',
    x: 400, y: 184, w: 22, h: 16,
    spawn: { x: 36, y: 172 },
    action: 'crouch',
    discover: 'bg-under',
    level: -2
  };
  const back = {
    id: 'bg-under-exit',
    source: 'bg-under',
    dest: 'bg-street',
    x: 560, y: 176, w: 22, h: 24,
    spawn: { x: 430, y: 172 },
    action: 'crouch',
    discover: 'bg-under',
    level: 0
  };
  const street = buildStreet(
    { name: 'Trg grate', sky: '#B7B9B3', ground: '#777D77', accent: '#39FF14' },
    mouth,
    'bg-under'
  );
  const under = {
    id: 'bg-under',
    name: 'Underpass',
    level: -2,
    width: 700,
    kill: 340,
    spawn: { x: 36, y: 172 },
    background: '#2A312C',
    ground: '#454B47',
    accent: '#B6FF00',
    solids: [
      { x: 0, y: 200, w: 700, h: 48 },
      { x: 0, y: 120, w: 16, h: 80 }
    ],
    waters: [{ x: 180, y: 188, w: 140, h: 18 }],
    ladders: [{ x: 500, y: 120, w: 16, h: 80 }],
    springs: [],
    passages: [back],
    checkpoints: [{ x: 120, y: 172, w: 8, h: 28 }],
    hazards: [],
    enemies: [],
    pickup: { ...token, x: 250, y: 176, w: 10, h: 10 },
    npc: createNpc({
      id: 'keeper-bg',
      name: 'Mila',
      x: 420,
      y: 172,
      color: '#C6BA9E',
      quest: 'heard-underpass',
      line: 'Mila: The tram does not run down here. Keep the token if you like.'
    }),
    palette: { name: 'Underpass' }
  };
  return { street, under, byId: { 'bg-street': street, 'bg-under': under } };
}
