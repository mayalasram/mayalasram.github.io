// Proposed catalogue ids are aliases. Save keys stay on the stable id.
// A row is playable only when that build can be finished in the browser.

export const ENGINES = Object.freeze([
  'platforming', 'maze', 'transport', 'rhythm', 'puzzle', 'shop',
  'action', 'exploration', 'photography', 'memory', 'audio', 'physics'
]);

export const GAMES = Object.freeze([
  {
    catalogueId: 'T01',
    stableId: 'eq',
    saveId: 'T01',
    world: 'tunis',
    environment: 'gammarth',
    title: 'Frequency Control',
    family: 'audio',
    status: 'playable',
    tested: 'existing demo',
    mandatory: true
  },
  {
    catalogueId: 'T08',
    stableId: 'drive',
    saveId: 'T08',
    world: 'tunis',
    environment: 'relais',
    title: 'Relais Run',
    family: 'transport',
    status: 'playable',
    tested: 'existing demo',
    mandatory: true
  },
  {
    catalogueId: 'T42',
    stableId: 'DJ01',
    saveId: 'djerba.flags.dj01',
    world: 'tunis',
    environment: 'djerba',
    title: 'Hands & Petals',
    family: 'puzzle',
    status: 'playable',
    tested: 'existing Djerba scene',
    mandatory: true,
    note: 'Catalogue id T42 is an alias. The save still uses DJ01.'
  },
  {
    catalogueId: 'T15',
    stableId: 'T15',
    saveId: 'platform.T15',
    world: 'tunis',
    environment: 'la-goulette',
    title: 'Harbour Hopper',
    family: 'platforming',
    status: 'playable',
    tested: 'playToWin',
    mandatory: true,
    note: 'District GLT stays the map id. Completion is platform.T15, not state.done.'
  },
  {
    catalogueId: 'T43',
    stableId: 'DJ02',
    saveId: 'djerba.flags.dj02',
    world: 'tunis',
    environment: 'djerba',
    title: 'Bloom Delivery',
    family: 'transport',
    status: 'playable',
    tested: 'existing Djerba scene',
    mandatory: true,
    note: 'Catalogue id T43 is an alias. The save still uses DJ02.'
  },
  {
    catalogueId: 'T02',
    stableId: null,
    saveId: null,
    world: 'tunis',
    environment: 'unassigned',
    title: 'Rooftop Cats',
    family: 'platforming',
    status: 'not-started',
    tested: 'not run',
    mandatory: false
  },
  {
    catalogueId: 'T22',
    stableId: null,
    saveId: null,
    world: 'tunis',
    environment: 'unassigned',
    title: 'Medina Maze',
    family: 'maze',
    status: 'not-started',
    tested: 'not run',
    mandatory: false
  },
  {
    catalogueId: 'B01',
    stableId: 'shopping',
    saveId: 'quests.shopping',
    world: 'belgrade',
    environment: 'trg',
    title: "Grandma's Shopping List",
    family: 'shop',
    status: 'playable',
    tested: 'existing kiosk',
    mandatory: true
  },
  {
    catalogueId: 'B26',
    stableId: 'escape',
    saveId: 'quests.escape',
    world: 'belgrade',
    environment: 'drugstore',
    title: 'Concrete Escape',
    family: 'platforming',
    status: 'playable',
    tested: 'existing challenge',
    mandatory: true,
    note: 'Catalogue id B26 is an alias. The save still uses quests.escape and BL-ESCAPE.'
  },
  {
    catalogueId: 'B34',
    stableId: 'B34',
    saveId: 'platform.B34',
    world: 'belgrade',
    environment: 'gardos',
    title: 'Tower Climb',
    family: 'platforming',
    status: 'playable',
    tested: 'playToWin',
    mandatory: true,
    note: 'Gardoš stays the location id gardos. Completion is platform.B34.'
  },
  {
    catalogueId: 'B08',
    stableId: null,
    saveId: null,
    world: 'belgrade',
    environment: 'unassigned',
    title: 'Bicycle Messenger',
    family: 'transport',
    status: 'not-started',
    tested: 'not run',
    mandatory: false
  },
  {
    catalogueId: 'B10',
    stableId: null,
    saveId: null,
    world: 'belgrade',
    environment: 'unassigned',
    title: 'The Forgotten Tunnel',
    family: 'platforming',
    status: 'not-started',
    tested: 'not run',
    mandatory: false,
    note: 'A shared platform experiment exists in shared/gameplay and is not this catalogue entry.'
  },
  {
    catalogueId: 'B39',
    stableId: null,
    saveId: null,
    world: 'belgrade',
    environment: 'unassigned',
    title: 'Keep the Groove',
    family: 'rhythm',
    status: 'not-started',
    tested: 'not run',
    mandatory: false,
    note: 'Belgrade already has Frequency Control under flag BL-FREQ. That game was not renamed.'
  }
]);

export function playableGames(world) {
  return GAMES.filter((game) => game.world === world && game.status === 'playable');
}

export function byCatalogue(id) {
  return GAMES.find((game) => game.catalogueId === id) || null;
}
