export const VERSION = '0.1.2';
export const SAVE_KEY = 'girvinia.tunis.v1';

export const characters = [
  { id: 'Zoufri', tool: 'camera', toolLabel: 'Camera' },
  { id: 'Zoufreya', tool: 'radio', toolLabel: 'Radio' }
];

/** Game-ready excerpts of A Walk in La Marsa. Not the 320 kb/s preview. */
export const clips = {
  gammarth: { src: 'audio/ambience/gammarth.mp3', offset: 12 },
  'la-marsa': { src: 'audio/ambience/la-marsa.mp3', offset: 52 },
  'sidi-bou-said': { src: 'audio/ambience/sidi-bou-said.mp3', offset: 96 },
  carthage: { src: 'audio/ambience/carthage.mp3', offset: 140 },
  'le-kram': { src: 'audio/ambience/le-kram.mp3', offset: 176 },
  'la-goulette': { src: 'audio/ambience/la-goulette.mp3', offset: 210 }
};

export const districts = [
  {
    id: 'T01',
    name: 'Gammarth',
    short: 'Gammarth',
    ally: 'Emine',
    item: 'club-ticket',
    itemName: 'club ticket',
    line: 'Ma fammech guest list rahou! Na77i chwaya mel bass, bech nti7ou el plafond!',
    revisit: 'The filters kept a little of you. The door is still open.',
    game: 'eq',
    clip: 'gammarth',
    map: { x: 236, y: 16 },
    blocks: [{ x: 200, y: 36, w: 104, h: 58, sign: 'SALLE' }, { x: 12, y: 40, w: 64, h: 36 }],
    kiosk: { x: 96, y: 128, w: 16, h: 18 },
    npc: { x: 132, y: 124 },
    door: { x: 236, y: 108 },
    spawn: { x: 36, y: 150 }
  },
  {
    id: 'LMS',
    name: 'La Marsa',
    short: 'La Marsa',
    ally: 'Neighbor',
    item: 'tea-glass',
    itemName: 'tea glass',
    line: 'The tea is still warm. The street can wait a minute.',
    revisit: 'You already have the glass. Rinse it when you get home.',
    game: null,
    clip: 'la-marsa',
    map: { x: 196, y: 46 },
    blocks: [{ x: 188, y: 36, w: 96, h: 54, sign: 'CAFE' }, { x: 18, y: 42, w: 70, h: 34 }],
    kiosk: { x: 118, y: 136, w: 18, h: 16 },
    npc: { x: 150, y: 118 },
    door: { x: 220, y: 104 },
    grate: { x: 96, y: 168 },
    spawn: { x: 40, y: 154 }
  },
  {
    id: 'SBS',
    name: 'Sidi Bou Said',
    short: 'Sidi B. Said',
    ally: 'Neighbor',
    item: 'radio-fuse',
    itemName: 'radio fuse',
    line: 'Postcards want the blue doors. This street wants a fuse.',
    revisit: 'The fuse is in your bag. The doors can stay on the postcard.',
    game: null,
    clip: 'sidi-bou-said',
    map: { x: 154, y: 62 },
    blocks: [{ x: 176, y: 34, w: 110, h: 56, sign: 'RADIO' }, { x: 20, y: 44, w: 58, h: 32 }],
    kiosk: { x: 78, y: 122, w: 16, h: 20 },
    npc: { x: 124, y: 130 },
    door: { x: 214, y: 106 },
    spawn: { x: 44, y: 156 }
  },
  {
    id: 'CAR',
    name: 'Carthage',
    short: 'Carthage',
    ally: 'Neighbor',
    item: 'pebble',
    itemName: 'pebble',
    line: 'Old stones, new scooters. Both are loud if you listen.',
    revisit: 'The pebble is enough. You do not need a monument.',
    game: null,
    clip: 'carthage',
    map: { x: 118, y: 90 },
    blocks: [{ x: 168, y: 36, w: 120, h: 52, sign: 'ATELIER' }, { x: 14, y: 46, w: 52, h: 30 }],
    kiosk: { x: 104, y: 124, w: 20, h: 16 },
    npc: { x: 146, y: 126 },
    door: { x: 210, y: 102 },
    spawn: { x: 32, y: 152 }
  },
  {
    id: 'KRM',
    name: 'Le Kram',
    short: 'Le Kram',
    ally: 'Neighbor',
    item: 'tram-ticket',
    itemName: 'tram ticket',
    line: 'The train sighs. You are not late.',
    revisit: 'Ticket already punched, in the gentlest way.',
    game: null,
    clip: 'le-kram',
    map: { x: 92, y: 122 },
    blocks: [{ x: 184, y: 38, w: 100, h: 54, sign: 'TGM' }, { x: 16, y: 40, w: 60, h: 36 }],
    kiosk: { x: 130, y: 140, w: 16, h: 16 },
    npc: { x: 108, y: 116 },
    door: { x: 222, y: 108 },
    spawn: { x: 36, y: 150 }
  },
  {
    id: 'GLT',
    name: 'La Goulette — Petite Sicile',
    short: 'Petite Sicile',
    ally: 'RAMBO & BORHEN',
    item: 'port-token',
    itemName: 'port token',
    line: 'RAMBO and BORHEN are setting up their darbuka and snare. The patrol has mistaken their street performance for a nuisance.',
    revisit: 'The drums are safe. RAMBO and BORHEN are still playing in Petite Sicile.',
    game: null,
    platform: 'T15',
    clip: 'la-goulette',
    map: { x: 156, y: 150 },
    blocks: [{ x: 192, y: 36, w: 108, h: 56, sign: 'PORT' }, { x: 12, y: 42, w: 66, h: 34 }],
    kiosk: { x: 88, y: 130, w: 18, h: 18 },
    npc: { x: 140, y: 120 },
    door: { x: 228, y: 106 },
    spawn: { x: 40, y: 156 }
  },
  {
    id: 'T08',
    name: 'Relais → Carrefour',
    short: 'Relais',
    ally: 'Driver',
    item: 'road-pass',
    itemName: 'road pass',
    line: 'L’Aouina? Taw? Rabbi m3ak.',
    revisit: 'Same road, same sun. Rabbi m3ak, still.',
    game: 'drive',
    clip: null,
    map: { x: 230, y: 108 },
    blocks: [{ x: 188, y: 34, w: 112, h: 58, sign: 'RELAIS' }, { x: 16, y: 44, w: 48, h: 28 }],
    kiosk: { x: 110, y: 126, w: 22, h: 16 },
    npc: { x: 154, y: 122 },
    door: { x: 224, y: 108 },
    spawn: { x: 34, y: 152 }
  }
];

export const playable = districts.filter((d) => d.game);

/** Proposed engines. Not implemented. Future demos must follow docs/DEMO_STANDARD.md. */
export const futureArcades = [
  { id: 'platform', status: 'proposed' },
  { id: 'maze', status: 'proposed' },
  { id: 'cycling', status: 'proposed' },
  { id: 'synth', status: 'proposed' },
  { id: 'scratch', status: 'proposed' },
  { id: 'dj', status: 'proposed' },
  { id: 'chkobba', status: 'proposed' },
  { id: 'rami', status: 'proposed' },
  { id: 'belote', status: 'proposed' }
];

export const echoes = [
  { id: 'E01', district: 'T01', status: 'proposed' },
  { id: 'E08', district: 'T08', status: 'proposed' }
];

export function defaultAudio() {
  return {
    volume: { music: 0.8, ambience: 0.7, sfx: 0.8 },
    mute: { music: false, ambience: false, sfx: false }
  };
}

export function defaultState() {
  return {
    character: 'Zoufri',
    names: {},
    items: [],
    done: [],
    audio: defaultAudio(),
    framework: { version: 1, passages: [], tutorials: {}, quests: {}, items: [], best: {}, assist: 'normal' },
    platform: {}
  };
}
